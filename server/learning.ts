/** Connects content, the progression engine, grading and the database. No lesson is ever mentioned by name here. */
import type { Course, Stage, Step } from '../content/load.ts'
import { LABS } from '../content/labs.ts'
import { EXAM_DRAW } from '../content/policy.ts'
import type { HistoryRow, PathView, StageLink, StageView, StepView, SubmitResult, SubView } from '../shared/api.ts'
import { gradeLab, publicLab, type LabSubmission } from '../shared/labs.ts'
import { deriveProgress, passMark, rollUp, type StageState } from '../shared/progress.ts'
import { answered, grade, shuffled, toPublic, type Answer, type Question } from '../shared/questions.ts'
import type { Db } from './db.ts'

/** `openAll`: every stage and step is open (administrators). */
export interface Learner { id: string; openAll?: boolean }
export class ApiError extends Error { constructor(public status: number, public code: string, message: string) { super(message) } }

export class Learning {
  constructor(private db: Db, private course: Course) {}

  private async passes(user: string) { return new Set((await this.db.q<{ step_id: string }>('SELECT step_id FROM step_passes WHERE user_id = $1', [user])).map((r) => r.step_id)) }
  private async progress(user: Learner) { return deriveProgress(this.course.stages, await this.passes(user.id), user.openAll) }
  /** Number of completed stages and passed final assessments for a set of passed steps. */
  summary(steps: string[]) { const p = deriveProgress(this.course.stages, new Set(steps)); return { completed: p.completed, exams: this.course.modules.filter((m) => m.exam && p.stages.get(m.exam.id)!.state === 'done').length } }
  private link(s: Stage, st: Map<string, StageState>): StageLink { return { id: s.id, title: s.title, kind: s.kind, state: st.get(s.id)!.state, minutes: s.minutes, ...(s.steps.some((x) => x.kind === 'lab') ? { lab: true } : {}) } }

  async path(user: Learner): Promise<PathView> {
    const p = await this.progress(user)
    let open = true
    const modules = this.course.modules.map((m) => {
      const subs = m.subs.map((s): SubView => { const stages = s.stages.map((x) => this.link(x, p.stages)); return { id: s.id, title: s.title, summary: s.summary, stages, outline: s.outline, state: m.ready ? rollUp(stages.map((x) => x.state)) : 'locked' } })
      const all = [...subs.flatMap((s) => s.stages), ...(m.exam ? [this.link(m.exam, p.stages)] : [])]
      const state = m.ready ? rollUp(all.map((x) => x.state)) : open ? 'open' : 'locked'
      open = open && state === 'done'
      return { id: m.id, num: m.num, title: m.title, level: m.level, summary: m.summary, ready: m.ready, state, done: all.filter((x) => x.state === 'done').length, total: all.length, subs, exam: m.exam && this.link(m.exam, p.stages) }
    })
    const cur = p.current ? this.course.byStage.get(p.current) : undefined, mod = cur && this.course.modules.find((m) => m.id === cur.module)
    return { modules, completed: p.completed, available: this.course.stages.length, current: cur && { id: cur.id, title: cur.title, kind: cur.kind, module: mod!.title, sub: mod!.subs.find((s) => s.id === cur.sub)?.title ?? 'Final assessment' } }
  }

  /** The exam draws extra questions from the module's checks; the draw is a function of user and attempt number, so it can be recomputed when grading. */
  private questions(step: Step, stage: Stage, seed: string): Question[] {
    if (step.kind !== 'exam') return step.questions ?? []
    const pool = this.course.stages.filter((s) => s.module === stage.module && s.kind === 'lesson').flatMap((s) => s.steps.filter((x) => x.kind === 'check').flatMap((x) => x.questions!))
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
      const qs = this.questions(x, s, this.seed(user.id, x.id, t?.n ?? 0))
      return { ...base, sections: x.sections, goals: x.goals, terms: x.terms, intro: x.intro, fig: x.fig,
        ...(qs.length ? { questions: qs.map((q) => toPublic(q, this.seed(user.id, x.id, t?.n ?? 0))), passMark: passMark(qs.length, x.threshold) } : {}), ...(x.lab ? { lab: publicLab(LABS[x.lab]) } : {}) }
    })
    const i = this.course.stages.indexOf(s), nx = this.course.stages[i + 1], m = this.course.modules.find((y) => y.id === s.module)!, sub = m.subs.find((y) => y.id === s.sub)
    return { id, title: s.title, kind: s.kind, minutes: s.minutes, state: st.state, steps, module: { id: m.id, num: m.num, title: m.title }, sub: sub && { id: sub.id, title: sub.title }, prev: this.course.stages[i - 1]?.id, next: nx && { id: nx.id, title: nx.title, state: p.stages.get(nx.id)!.state }, siblings: (sub?.stages ?? [s]).map((y) => this.link(y, p.stages)) }
  }

  private async openStep(user: Learner, stepId: string, kinds: string[]) {
    const hit = this.course.byStep.get(stepId)
    if (!hit || !kinds.includes(hit.step.kind)) throw new ApiError(404, 'not_found', 'This step does not exist.')
    const st = (await this.progress(user)).stages.get(hit.stage.id)!.steps.find((x) => x.id === stepId)!
    if (st.state === 'locked') throw new ApiError(403, 'locked', 'Complete the previous steps first.')
    return hit
  }
  private async record(user: Learner, stage: Stage, step: Step, score: number, total: number, passed: boolean, submission: unknown): Promise<Pick<SubmitResult, 'stageDone' | 'next'>> {
    await this.db.tx(async (t) => {
      if (step.kind !== 'theory') await t.q('INSERT INTO attempts(user_id, step_id, stage_id, kind, score, total, passed, submission) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)', [user.id, step.id, stage.id, step.kind, score, total, passed, JSON.stringify(submission)])
      if (passed) await t.q('INSERT INTO step_passes(user_id, step_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [user.id, step.id])
    })
    const p = await this.progress(user), nx = this.course.stages[this.course.stages.indexOf(stage) + 1], done = p.stages.get(stage.id)!.state === 'done'
    return { stageDone: done, next: done && nx ? { id: nx.id, title: nx.title } : undefined }
  }

  async readTheory(user: Learner, stepId: string, sections: string[]): Promise<SubmitResult> {
    const { stage, step } = await this.openStep(user, stepId, ['theory']), total = step.sections!.length
    const seen = step.sections!.filter((s) => sections.includes(s.id)).length
    if (seen < total) throw new ApiError(422, 'incomplete', `Read all ${total} sections first.`)
    return { passed: true, score: total, total, passMark: total, ...(await this.record(user, stage, step, total, total, true, {})) }
  }

  async submitAnswers(user: Learner, stepId: string, answers: Record<string, Answer>, attempt: number): Promise<SubmitResult> {
    const { stage, step } = await this.openStep(user, stepId, ['check', 'practice', 'challenge', 'exam'])
    const n = (await this.tally(user.id, [stepId])).get(stepId)?.n ?? 0
    if (attempt !== n) throw new ApiError(409, 'stale', 'This attempt was already submitted in another window. Reload to get the current questions.')
    const seed = this.seed(user.id, stepId, n), qs = this.questions(step, stage, seed)
    if (qs.some((q) => !answered(toPublic(q, seed), answers[q.id]))) throw new ApiError(422, 'incomplete', 'Answer every question before submitting.')
    const results = qs.map((q) => grade(q, answers[q.id])), score = results.filter((r) => r.correct).length, need = passMark(qs.length, step.threshold), passed = score >= need
    const review = step.kind === 'exam' ? this.review(results.filter((r) => !r.correct).map((r) => r.id)) : undefined
    return { passed, score, total: qs.length, passMark: need, results, review, ...(await this.record(user, stage, step, score, qs.length, passed, answers)) }
  }
  /** Lessons behind the questions that went wrong (exam-only questions belong to no single lesson). */
  private review(ids: string[]) {
    const out = new Map<string, string>()
    for (const id of ids) { const s = this.course.byStage.get(id.split('#')[0]); if (s && s.kind === 'lesson') out.set(s.id, s.title) }
    return [...out].map(([id, title]) => ({ id, title }))
  }

  async submitLab(user: Learner, stepId: string, sub: LabSubmission): Promise<SubmitResult> {
    const { stage, step } = await this.openStep(user, stepId, ['lab']), lab = LABS[step.lab!], r = gradeLab(lab, sub)
    return { passed: r.passed, score: r.correct, total: r.total, passMark: r.total, lab: r.results, debrief: r.passed ? lab.debrief : undefined, ...(await this.record(user, stage, step, r.correct, r.total, r.passed, sub)) }
  }

  async history(user: string): Promise<HistoryRow[]> {
    const rows = await this.db.q<{ id: string; step_id: string; stage_id: string; kind: HistoryRow['kind']; score: number; total: number; passed: boolean; created_at: string | Date }>('SELECT id::text, step_id, stage_id, kind, score, total, passed, created_at FROM attempts WHERE user_id = $1 ORDER BY id DESC LIMIT 200', [user])
    return rows.map((r) => { const s = this.course.byStage.get(r.stage_id), st = this.course.byStep.get(r.step_id)?.step; return { id: r.id, stage: r.stage_id, title: s ? (r.kind === 'lab' && st ? st.title : s.title) : 'Removed lesson', module: this.course.modules.find((m) => m.id === s?.module)?.title ?? '', kind: r.kind, score: r.score, total: r.total, passed: r.passed, at: new Date(r.created_at).toISOString() } })
  }
}
