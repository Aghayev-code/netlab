/** Connects content, the progression engine, grading and the database. No lesson is ever mentioned by name here. */
import type { Course, FieldLab, Stage, Step } from '../content/load.ts'
import { LABS } from '../content/labs.ts'
import { earlierOrders } from '../content/earlier-orders.ts'
import { EXAM_DRAW } from '../content/policy.ts'
import { checkCounts, checkText } from '../shared/proof.ts'
import type { FieldLink, FieldView, HistoryRow, PathView, StageLink, StageView, StepView, SubmitResult, SubView } from '../shared/api.ts'
import { gradeLab, publicLab, type Lab, type LabSubmission } from '../shared/labs.ts'
import { deriveProgress, passMark, rollUp, type StageState } from '../shared/progress.ts'
import { answered, grade, hold, shuffled, toPublic, type Answer, type Question } from '../shared/questions.ts'
import type { Db } from './db.ts'

/** `openAll`: every stage and step is open (administrators). */
export interface Learner { id: string; openAll?: boolean }
export class ApiError extends Error { constructor(public status: number, public code: string, message: string) { super(message) } }

const unlocked = (stages: Map<string, StageState>) => [...stages.values()].filter((s) => s.state !== 'locked')

export class Learning {
  constructor(private db: Db, private course: Course) {}

  private async passes(user: string) { return new Set((await this.db.q<{ step_id: string }>('SELECT step_id FROM step_passes WHERE user_id = $1', [user])).map((r) => r.step_id)) }
  private async opened(user: string) { return new Map((await this.db.q<{ stage_id: string; done: boolean }>('SELECT stage_id, done FROM stage_opens WHERE user_id = $1', [user])).map((r) => [r.stage_id, r.done])) }
  private async progress(user: Learner) { const [passed, opened] = await Promise.all([this.passes(user.id), this.opened(user.id)]); return deriveProgress(this.course.stages, passed, user.openAll, opened) }
  /** Notes stages that are open or completed now, so that they stay so when the course changes. */
  private async remember(db: Db, user: string, open: string[], done: string[]) { await db.q('INSERT INTO stage_opens(user_id, stage_id, done) SELECT $1, x, x = ANY($3::text[]) FROM unnest($2::text[]) AS x ON CONFLICT (user_id, stage_id) DO UPDATE SET done = true WHERE excluded.done AND NOT stage_opens.done', [user, [...new Set([...open, ...done])], done]) }
  /** Once per learner, at start-up: fills the record for everyone who made progress before it existed. */
  async rememberEarlier() {
    const rows = await this.db.q<{ user_id: string; steps: string[] }>('SELECT user_id, array_agg(step_id) AS steps FROM step_passes p WHERE NOT EXISTS (SELECT 1 FROM stage_opens o WHERE o.user_id = p.user_id) GROUP BY user_id')
    const orders = [this.course.stages, ...earlierOrders(this.course.stages)]
    for (const r of rows) {
      const passed = new Set(r.steps), all = orders.flatMap((o) => unlocked(deriveProgress(o, passed).stages)).filter((s) => this.course.byStage.has(s.id))
      await this.remember(this.db, r.user_id, all.map((s) => s.id), all.filter((s) => s.state === 'done').map((s) => s.id))
    }
    return rows.length
  }
  /** Number of completed stages and passed final assessments for a set of passed steps. */
  summary(steps: string[], finished: string[] = []) { const p = deriveProgress(this.course.stages, new Set(steps), false, new Map(finished.map((id) => [id, true]))); return { completed: p.completed, field: steps.filter((s) => s.endsWith('#field') && this.course.fields.has(s.split('#')[0])).length, exams: this.course.modules.filter((m) => m.exam && p.stages.get(m.exam.id)!.state === 'done').length } }
  private link(s: Stage, st: Map<string, StageState>): StageLink { return { id: s.id, title: s.title, kind: s.kind, state: st.get(s.id)!.state, minutes: s.minutes, ...(s.steps.some((x) => x.kind === 'lab') ? { lab: true } : {}) } }

  private fieldLink(f: FieldLab, passed: Set<string>): FieldLink { return { id: f.id, title: f.title, minutes: f.minutes, tools: f.tools, capture: f.capture, done: passed.has(f.step.id), proven: passed.has(`${f.id}#proof`) } }
  private fieldsOf(module: string, passed: Set<string>) { return [...this.course.fields.values()].filter((f) => f.module === module).map((f) => this.fieldLink(f, passed)) }

  async path(user: Learner): Promise<PathView> {
    const [passed, opened] = await Promise.all([this.passes(user.id), this.opened(user.id)]), p = deriveProgress(this.course.stages, passed, user.openAll, opened)
    let open = true
    const modules = this.course.modules.map((m) => {
      const subs = m.subs.map((s): SubView => { const stages = s.stages.map((x) => this.link(x, p.stages)); return { id: s.id, title: s.title, summary: s.summary, stages, outline: s.outline, state: m.ready ? rollUp(stages.map((x) => x.state)) : 'locked' } })
      const all = [...subs.flatMap((s) => s.stages), ...(m.exam ? [this.link(m.exam, p.stages)] : [])]
      const state = m.ready ? rollUp(all.map((x) => x.state)) : open ? 'open' : 'locked'
      open = open && state === 'done'
      return { id: m.id, num: m.num, title: m.title, level: m.level, summary: m.summary, ready: m.ready, english: m.english, state, done: all.filter((x) => x.state === 'done').length, total: all.length, field: this.fieldsOf(m.id, passed), subs, exam: m.exam && this.link(m.exam, p.stages) }
    })
    const cur = p.current ? this.course.byStage.get(p.current) : undefined, mod = cur && this.course.modules.find((m) => m.id === cur.module)
    return { modules, completed: p.completed, available: this.course.stages.length, current: cur && { id: cur.id, title: cur.title, kind: cur.kind, module: mod!.title, sub: mod!.subs.find((s) => s.id === cur.sub)?.title ?? 'Final assessment' } }
  }

  /** The exam draws extra questions from the module's checks; the draw is a function of user and attempt number, so it can be recomputed when grading. */
  private questions(step: Step, module: string, seed: string): Question[] {
    if (step.kind !== 'exam') return step.questions ?? []
    const pool = this.course.stages.filter((s) => s.module === module && s.kind === 'lesson').flatMap((s) => s.steps.filter((x) => x.kind === 'check').flatMap((x) => x.questions!))
    return shuffled([...step.questions!, ...shuffled(pool, `${seed}pool`).slice(0, EXAM_DRAW)], seed)
  }
  private seed(user: string, step: string, attempts: number) { return `${user}|${step}|${attempts}` }
  private async tally(user: string, steps: string[]) {
    const rows = await this.db.q<{ step_id: string; n: number; score: number; total: number }>('SELECT step_id, count(*)::int AS n, max(score)::int AS score, max(total)::int AS total FROM attempts WHERE user_id = $1 AND step_id = ANY($2) GROUP BY step_id', [user, steps])
    return new Map(rows.map((r) => [r.step_id, r]))
  }

  async stage(user: Learner, id: string): Promise<StageView> {
    const s = this.course.byStage.get(id)
    if (!s) throw new ApiError(404, 'not_found', 'This lesson does not exist.')
    const p = await this.progress(user), st = p.stages.get(id)!
    if (st.state === 'locked') throw new ApiError(403, 'locked', 'Complete the earlier stages first.')
    const tally = await this.tally(user.id, s.steps.map((x) => x.id))
    const steps = s.steps.map((x, i): StepView => {
      const state = st.steps[i].state, t = tally.get(x.id)
      const base: StepView = { id: x.id, kind: x.kind, title: x.title, state, attempts: t?.n ?? 0, best: t && x.kind !== 'theory' ? { score: t.score, total: t.total } : undefined }
      if (state === 'locked') return base
      const qs = this.questions(x, s.module, this.seed(user.id, x.id, t?.n ?? 0))
      return { ...base, sections: x.sections, goals: x.goals, terms: x.terms, intro: x.intro, fig: x.fig,
        ...(qs.length ? { questions: qs.map((q) => toPublic(q, this.seed(user.id, x.id, t?.n ?? 0))), passMark: passMark(qs.length, x.threshold) } : {}), ...(x.lab ? { lab: publicLab(LABS[x.lab], user.id) } : {}) }
    })
    const i = this.course.stages.indexOf(s), nx = this.course.stages[i + 1], m = this.course.modules.find((y) => y.id === s.module)!, sub = m.subs.find((y) => y.id === s.sub)
    return { id, title: s.title, kind: s.kind, minutes: s.minutes, state: st.state, steps, module: { id: m.id, num: m.num, title: m.title, english: m.english }, sub: sub && { id: sub.id, title: sub.title }, prev: this.course.stages[i - 1] && { id: this.course.stages[i - 1].id, title: this.course.stages[i - 1].title }, next: nx && { id: nx.id, title: nx.title, state: p.stages.get(nx.id)!.state }, siblings: (sub?.stages ?? [s]).map((y) => this.link(y, p.stages)) }
  }

  async field(user: Learner, id: string): Promise<FieldView> {
    const f = this.course.fields.get(id)
    if (!f) throw new ApiError(404, 'not_found', 'This lab does not exist.')
    const passed = await this.passes(user.id), t = (await this.tally(user.id, [f.step.id])).get(f.step.id), seed = this.seed(user.id, f.step.id, t?.n ?? 0), m = this.course.modules.find((x) => x.id === f.module)!, qs = f.step.questions!
    return { ...this.fieldLink(f, passed), intro: f.intro, how: f.how, plain: f.plain, compare: f.compare, proof: f.proof && { kind: f.proof.kind, ask: f.proof.ask, done: passed.has(`${f.id}#proof`), rules: f.proof.rules.map((r) => ({ label: r.label, filter: r.filter })) }, module: { id: m.id, num: m.num, title: m.title, english: m.english }, others: this.fieldsOf(m.id, passed),
      step: { id: f.step.id, kind: 'field', title: f.step.title, state: passed.has(f.step.id) ? 'done' : 'open', attempts: t?.n ?? 0, best: t && { score: t.score, total: t.total }, questions: qs.map((q) => toPublic(q, seed)), passMark: passMark(qs.length, f.step.threshold) } }
  }

  /** Evidence of a real-tool lab. Only the fact that it was accepted is stored, never the text or the counts. */
  async submitProof(user: Learner, id: string, sent: { text?: string; counts?: number[] }): Promise<{ passed: boolean; results: boolean[] }> {
    const proof = this.course.fields.get(id)?.proof
    if (!proof) throw new ApiError(404, 'not_found', 'This lab asks for no evidence.')
    if (proof.kind === 'text' ? !sent.text?.trim() : sent.counts?.length !== proof.rules.length) throw new ApiError(422, 'incomplete', proof.kind === 'text' ? 'Paste your output first.' : 'Choose your recording first.')
    const results = proof.kind === 'text' ? checkText(proof, sent.text!) : checkCounts(proof, sent.counts!), passed = results.every(Boolean)
    if (passed) await this.db.q('INSERT INTO step_passes(user_id, step_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [user.id, `${id}#proof`])
    return { passed, results }
  }

  private async openStep(user: Learner, stepId: string, kinds: string[]) {
    const hit = this.course.byStep.get(stepId)
    if (!hit || !kinds.includes(hit.step.kind)) throw new ApiError(404, 'not_found', 'This step does not exist.')
    const st = (await this.progress(user)).stages.get(hit.stage.id)!.steps.find((x) => x.id === stepId)!
    if (st.state === 'locked') throw new ApiError(403, 'locked', 'Complete the previous steps first.')
    return hit
  }
  private async record(user: Learner, stage: { id: string }, step: Step, score: number, total: number, passed: boolean, submission: unknown): Promise<Pick<SubmitResult, 'stageDone' | 'next'>> {
    await this.db.tx(async (t) => {
      if (step.kind !== 'theory') await t.q('INSERT INTO attempts(user_id, step_id, stage_id, kind, score, total, passed, submission) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)', [user.id, step.id, stage.id, step.kind, score, total, passed, JSON.stringify(submission)])
      if (!passed) return
      await t.q('INSERT INTO step_passes(user_id, step_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [user.id, step.id])
      const have = (await t.q<{ step_id: string }>('SELECT step_id FROM step_passes WHERE user_id = $1', [user.id])).map((r) => r.step_id)
      const st = unlocked(deriveProgress(this.course.stages, new Set(have)).stages)
      await this.remember(t, user.id, st.filter((s) => s.state !== 'done').map((s) => s.id), st.filter((s) => s.id === stage.id && s.state === 'done').map((s) => s.id))
    })
    const p = await this.progress(user), at = this.course.stages.findIndex((x) => x.id === stage.id), nx = this.course.stages[at + 1], done = p.stages.get(stage.id)?.state === 'done'
    return { stageDone: done, next: done && nx ? { id: nx.id, title: nx.title } : undefined }
  }

  async readTheory(user: Learner, stepId: string, sections: string[]): Promise<SubmitResult> {
    const { stage, step } = await this.openStep(user, stepId, ['theory']), total = step.sections!.length
    const seen = step.sections!.filter((s) => sections.includes(s.id)).length
    if (seen < total) throw new ApiError(422, 'incomplete', `Read all ${total} sections first.`)
    return { passed: true, score: total, total, passMark: total, ...(await this.record(user, stage, step, total, total, true, {})) }
  }

  async submitAnswers(user: Learner, stepId: string, answers: Record<string, Answer>, attempt: number): Promise<SubmitResult> {
    const f = this.course.fields.get(stepId.split('#')[0]), field = f?.step.id === stepId ? f : undefined
    const { stage, step } = field ? { stage: field, step: field.step } : await this.openStep(user, stepId, ['check', 'practice', 'challenge', 'exam'])
    const n = (await this.tally(user.id, [stepId])).get(stepId)?.n ?? 0
    if (attempt !== n) throw new ApiError(409, 'stale', 'This attempt was already submitted in another window. Reload to get the current questions.')
    const seed = this.seed(user.id, stepId, n), qs = this.questions(step, stage.module, seed)
    if (qs.some((q) => !answered(toPublic(q, seed), answers[q.id]))) throw new ApiError(422, 'incomplete', 'Answer every question before submitting.')
    const results = qs.map((q) => grade(q, answers[q.id])), score = results.filter((r) => r.correct).length, need = passMark(qs.length, step.threshold), passed = score >= need
    const review = step.kind === 'exam' ? this.review(results.filter((r) => !r.correct).map((r) => r.id)) : undefined
    // Short formative steps show the answers from the second try on, challenges and exams only once they are passed. Otherwise the next try would be a copy. A failed exam does not even say which answers were right: whoever knows that only has to vary the rest.
    const strict = step.kind === 'challenge' || step.kind === 'exam', open = passed || (!strict && n > 0)
    return { passed, score, total: qs.length, passMark: need, results: open ? results : step.kind === 'exam' ? undefined : results.map((r, i) => hold(qs[i], r)), review, ...(open ? {} : { answersAfter: strict ? 'passed' as const : 'second' as const }), ...(await this.record(user, stage, step, score, qs.length, passed, answers)) }
  }
  /** Lessons behind the questions that went wrong (exam-only questions belong to no single lesson). */
  private review(ids: string[]) {
    const out = new Map<string, string>()
    for (const id of ids) { const s = this.course.byStage.get(id.split('#')[0]); if (s && s.kind === 'lesson') out.set(s.id, s.title) }
    return [...out].map(([id, title]) => ({ id, title }))
  }

  /** Two wrong diagnoses with the same evidence are guessing: the third counts only after another command. */
  private async slowGuessing(user: Learner, step: Step, lab: Lab, sub: LabSubmission, r: ReturnType<typeof gradeLab>) {
    const choices = lab.tasks.flatMap((t) => t.checks.flatMap((c) => (c.is === 'choice' ? [{ id: t.id, answer: c.answer }] : [])))
    if (!choices.length || r.tampered) return r
    const typed = (s: LabSubmission) => (s.log ?? []).map((l) => `${l.dev} ${l.cmd}`).join('\n')
    const before = (await this.db.q<{ submission: LabSubmission }>('SELECT submission FROM attempts WHERE user_id = $1 AND step_id = $2 ORDER BY id DESC LIMIT 12', [user.id, step.id])).map((x) => x.submission)
    const results = r.results.map((t) => {
      const c = choices.find((x) => x.id === t.id), wrong = c ? before.filter((b) => b.answers?.[c.id] && b.answers[c.id] !== c.answer) : []
      if (new Set(wrong.map((b) => b.answers[t.id])).size < 2 || typed(wrong[0]) !== typed(sub)) return t
      return { id: t.id, ok: false, message: 'Two diagnoses were wrong. Look for more evidence first: run another command, then choose again.' }
    })
    const correct = results.filter((x) => x.ok).length
    return { ...r, results, correct, passed: correct === results.length }
  }

  async submitLab(user: Learner, stepId: string, sub: LabSubmission): Promise<SubmitResult> {
    const { stage, step } = await this.openStep(user, stepId, ['lab']), lab = LABS[step.lab!], r = await this.slowGuessing(user, step, lab, sub, gradeLab(lab, sub))
    return { passed: r.passed, score: r.correct, total: r.total, passMark: r.total, lab: r.results, debrief: r.passed ? lab.debrief : undefined, ...(await this.record(user, stage, step, r.correct, r.total, r.passed, sub)) }
  }

  async history(user: string): Promise<HistoryRow[]> {
    const rows = await this.db.q<{ id: string; step_id: string; stage_id: string; kind: HistoryRow['kind']; score: number; total: number; passed: boolean; created_at: string | Date }>('SELECT id::text, step_id, stage_id, kind, score, total, passed, created_at FROM attempts WHERE user_id = $1 ORDER BY id DESC LIMIT 200', [user])
    return rows.map((r) => { const s = this.course.byStage.get(r.stage_id), st = this.course.byStep.get(r.step_id)?.step, f = this.course.fields.get(r.stage_id); return { id: r.id, stage: r.stage_id, title: f ? f.title : s ? (r.kind === 'lab' && st ? st.title : s.title) : 'Removed lesson', module: this.course.modules.find((m) => m.id === (f ?? s)?.module)?.title ?? '', kind: r.kind, step: r.step_id.split('#')[1], score: r.score, total: r.total, passed: r.passed, at: new Date(r.created_at).toISOString() } })
  }
}
