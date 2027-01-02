/**
 * Reads the curriculum from plain-text files (format: docs/CONTENT.md) into an ordered list of stages.
 * Any authoring mistake (missing answer, unknown lab, duplicate id …) throws here, so it is caught at start-up and in tests.
 */
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { hash, type Question } from '../shared/questions.ts'
import type { Fig, OutlineLesson, Plain, TheorySection, TryIt } from '../shared/api.ts'
import type { StepKind } from '../shared/progress.ts'
import { CURRICULUM, type ModuleMeta } from './curriculum.ts'
import { LABS } from './labs.ts'
import { PASS } from './policy.ts'
import { FIELD_CAPTURES } from '../shared/field-captures.ts'
import type { Dict, Lang } from '../shared/i18n.ts'
import { parseProof, type Proof } from '../shared/proof.ts'
import { translate } from './translate.ts'
import { REAL_TOOLS } from '../shared/realtools.ts'

export interface Step { id: string; kind: StepKind; title: string; threshold: number; sections?: TheorySection[]; goals?: string[]; terms?: [string, string][]; intro?: string; fig?: Fig; questions?: Question[]; lab?: string }
export interface Stage { id: string; kind: 'lesson' | 'challenge' | 'exam'; title: string; minutes: number; module: string; sub: string; steps: Step[] }
export interface Sub { id: string; title: string; summary: string; stages: Stage[]; outline?: { lessons: OutlineLesson[]; practice: string } }
/** `english`: the module has no translation into the language of this course yet. */
export interface Module extends ModuleMeta { ready: boolean; english?: boolean; subs: Sub[]; exam?: Stage }
export interface FieldLab { id: string; module: string; title: string; minutes: number; tools: string[]; capture?: string; intro: string; how: string; plain: Plain; proof?: Proof; /** Reference configuration to compare one's own result with. */ compare?: string; step: Step }
export interface Course { fields: Map<string, FieldLab>; modules: Module[]; stages: Stage[]; byStage: Map<string, Stage>; byStep: Map<string, { stage: Stage; step: Step }> }

const STEP_TITLE: Record<StepKind, string> = { theory: 'Learn', check: 'Knowledge check', practice: 'Practise', lab: 'Lab', challenge: 'Challenge', exam: 'Final assessment', field: 'What did you find?' }

export function parseFig(s: string, caption?: string): Fig {
  const [name, ...rest] = s.trim().split(/\s+/)
  return { name, opts: Object.fromEntries(rest.map((r) => { const i = r.indexOf('='); return [r.slice(0, i), r.slice(i + 1)] })), caption }
}

export function parseQuestions(lines: string[], scope: string): Question[] {
  const out: Question[] = []
  let cur: { type: string; prompt: string; code: string[]; items: { ok: boolean; text: string }[]; explain: string[]; hint?: string } | null = null
  let inCode = false
  const flush = () => {
    if (!cur) return
    const c = cur, fail = (m: string): never => { throw new Error(`${scope}: ${m} in question “${c.prompt}”`) }
    const base = { id: `${scope}?${hash(c.prompt + c.code.join())}`, prompt: c.prompt, ...(c.code.length ? { code: c.code.join('\n') } : {}), explain: c.explain.join(' ') || fail('no explanation') }
    const good = c.items.filter((i) => i.ok).map((i) => i.text)
    if (!good.length) fail('no correct answer')
    if (c.type === '') {
      const options = c.items.map((i) => { const [text, why] = i.text.split(' :: '); return { text: text.trim(), correct: i.ok, why: why?.trim() } })
      if (options.length < 3) fail('fewer than three options')
      if (good.length === options.length) fail('every option is correct')
      if (new Set(options.map((o) => o.text)).size !== options.length) fail('duplicate options')
      out.push({ ...base, type: good.length > 1 ? 'multi' : 'single', options })
    } else if (c.type === 'match') out.push({ ...base, type: 'match', pairs: good.map((g) => { const p = g.split(' -> '); if (p.length !== 2) fail(`bad pair “${g}”`); return [p[0].trim(), p[1].trim()] }) })
    else if (c.type === 'order') out.push({ ...base, type: 'order', items: good })
    else if (c.type === 'sort') out.push({ ...base, type: 'sort', groups: good.map((g) => { const i = g.indexOf(': '); if (i < 0) fail(`bad group “${g}”`); return { name: g.slice(0, i), items: g.slice(i + 2).split(';').map((x) => x.trim()) } }) })
    else if (c.type === 'input') out.push({ ...base, type: 'input', accept: good, placeholder: c.hint })
    else fail(`unknown type ${c.type}`)
    cur = null
  }
  for (const l of lines) {
    if (l.startsWith('```')) { inCode = !inCode; continue }
    if (inCode) { cur?.code.push(l); continue }
    const q = /^\?(\w*) (.*)$/.exec(l)
    if (q) { flush(); cur = { type: q[1], prompt: q[2].trim(), code: [], items: [], explain: [] }; continue }
    if (!cur) { if (l.trim()) throw new Error(`${scope}: stray line “${l}”`); continue }
    if (l.startsWith('+ ')) cur.items.push({ ok: true, text: l.slice(2).trim() })
    else if (l.startsWith('- ')) cur.items.push({ ok: false, text: l.slice(2).trim() })
    else if (l.startsWith('= ')) cur.explain.push(l.slice(2).trim())
    else if (l.startsWith('~ ')) cur.hint = l.slice(2).trim()
    else if (l.trim()) throw new Error(`${scope}: stray line “${l}”`)
  }
  flush()
  return out
}

function parseStage(moduleId: string, sub: string, head: string, body: string[]): Stage {
  const [slug, title, min] = head.split('|').map((x) => x.trim())
  // A lesson that has moved to another submodule is written with its first one, `old-submodule/slug`, so that its id never changes.
  const id = slug.includes('/') ? `${moduleId}/${slug}` : `${moduleId}/${sub}/${slug}`, isChallenge = slug === 'challenge'
  const stage: Stage = { id, kind: isChallenge ? 'challenge' : 'lesson', title, minutes: +min || 10, module: moduleId, sub, steps: [] }
  const blocks: { tag: string; arg: string; lines: string[] }[] = []
  for (const l of body) {
    const t = /^@(\w+)\s*(.*)$/.exec(l)
    if (t) blocks.push({ tag: t[1], arg: t[2], lines: [] })
    else if (blocks.length) blocks.at(-1)!.lines.push(l)
    else if (l.trim()) throw new Error(`${id}: text before the first @block`)
  }
  const theory: Step = { id: `${id}#theory`, kind: 'theory', title: STEP_TITLE.theory, threshold: 1, sections: [], goals: [], terms: [] }
  const tested = (kind: StepKind, arg: string, lines: string[], heading?: string): Step => {
    // A lesson may have more than one exercise: the first keeps the short id, so that progress is not lost when another one is added after it.
    const same = stage.steps.filter((s) => s.kind === kind).length, sid = `${id}#${kind}${same ? `-${same + 1}` : ''}`
    const over = /pass=([\d.]+)/.exec(arg), at = lines.findIndex((l) => l.startsWith('?')), questions = at < 0 ? [] : parseQuestions(lines.slice(at), sid)
    const intro = lines.slice(0, at < 0 ? undefined : at).join('\n').trim()
    if (!questions.length) throw new Error(`${id}: @${kind} has no questions`)
    return { id: sid, kind, title: heading || STEP_TITLE[kind], threshold: over ? +over[1] : kind === 'check' && questions.length <= 3 ? 1 : PASS[kind], questions, intro: intro || undefined }
  }
  const lab = (arg: string): Step => { const l = LABS[arg.trim()]; if (!l) throw new Error(`${id}: unknown lab ${arg}`); return { id: `${id}#lab`, kind: 'lab', title: l.title, threshold: 1, lab: l.id } }
  let tool: Fig | undefined, text = ''
  for (const b of blocks) {
    const list = b.lines.filter((l) => l.startsWith('- ')).map((l) => l.slice(2).trim())
    switch (b.tag) {
      case 'goals': theory.goals = list; break
      case 'terms': theory.terms = list.map((l) => { const i = l.indexOf(': '); if (i < 0) throw new Error(`${id}: bad term “${l}”`); return [l.slice(0, i), l.slice(i + 2)] }); break
      case 'theory': case 'example': {
        const src = b.tag === 'example' ? [`### In practice: ${b.arg}`, ...b.lines] : b.lines
        for (const l of src) {
          if (l.startsWith('### ')) theory.sections!.push({ id: `s${theory.sections!.length + 1}`, title: l.slice(4).trim(), body: '' })
          else if (theory.sections!.length) theory.sections!.at(-1)!.body += `${l}\n`
          else if (l.trim()) throw new Error(`${id}: theory must start with a ### heading`)
        }
        break
      }
      case 'check': stage.steps.push(tested('check', b.arg, b.lines)); break
      case 'practice': { const [t, f] = b.arg.split('|').map((x) => x.trim()); stage.steps.push({ ...tested('practice', b.arg, b.lines, t), fig: parseFig(f.replace(/pass=\S+/, '')) }); break }
      case 'lab': stage.steps.push(lab(b.arg)); break
      case 'text': text = b.lines.join('\n').trim(); break
      case 'tool': tool = parseFig(b.arg); break
      case 'quiz': stage.steps.push({ ...tested('challenge', b.arg, b.lines), intro: text, fig: tool }); break
      default: throw new Error(`${id}: unknown block @${b.tag}`)
    }
  }
  if (!isChallenge) {
    if (theory.sections!.length < 2) throw new Error(`${id}: a lesson needs at least two theory sections`)
    if (!theory.goals!.length || !theory.terms!.length) throw new Error(`${id}: goals and terms are required`)
    if (!stage.steps.some((s) => s.kind === 'check')) throw new Error(`${id}: a lesson needs a knowledge check`)
    for (const s of theory.sections!) s.body = s.body.trim()
    stage.steps.unshift(theory)
  }
  if (!stage.steps.length) throw new Error(`${id}: empty stage`)
  return stage
}

function parseModule(meta: ModuleMeta, src: string): Module {
  const mod: Module = { ...meta, ready: true, subs: [] }
  for (const chunk of src.split(/^%% /m).slice(1)) {
    const [head, ...lines] = chunk.split('\n'), [id, title, summary] = head.split('|').map((x) => x.trim())
    if (id === 'exam') {
      const sid = `${meta.id}/exam`
      mod.exam = { id: sid, kind: 'exam', title: title || 'Final assessment', minutes: 25, module: meta.id, sub: 'exam', steps: [{ id: `${sid}#exam`, kind: 'exam', title: STEP_TITLE.exam, threshold: PASS.exam, questions: parseQuestions(lines, `${sid}#exam`) }] }
      continue
    }
    const sub: Sub = { id, title, summary, stages: [] }
    for (const part of lines.join('\n').split(/^== /m).slice(1)) { const [h, ...b] = part.split('\n'); sub.stages.push(parseStage(meta.id, id, h, b)) }
    if (sub.stages.filter((s) => s.kind === 'lesson').length < 2) throw new Error(`${meta.id}/${id}: at least two lessons expected`)
    if (sub.stages.at(-1)?.kind !== 'challenge') throw new Error(`${meta.id}/${id}: must end with a challenge`)
    mod.subs.push(sub)
  }
  if (!mod.exam) throw new Error(`${meta.id}: no final assessment`)
  return mod
}
function parseOutline(meta: ModuleMeta, src: string): Module {
  const subs = src.split(/^%% /m).slice(1).map((chunk): Sub => {
    const [head, ...lines] = chunk.split('\n'), [id, title, summary] = head.split('|').map((x) => x.trim())
    const lessons = lines.filter((l) => l.startsWith('- ')).map((l) => { const [t, g] = l.slice(2).split(' :: '); if (!g) throw new Error(`${meta.id}/${id}: lesson without a goal: ${l}`); return { title: t.trim(), goal: g.trim() } })
    const practice = lines.find((l) => l.startsWith('! '))?.slice(2).trim()
    if (!practice || lessons.length < 2 || !summary) throw new Error(`${meta.id}/${id}: outline incomplete`)
    return { id, title, summary, stages: [], outline: { lessons, practice } }
  })
  return { ...meta, ready: false, subs }
}

const plainText = (s: string, where: string): Plain => { const [simple, example, ...more] = s.split('||').map((x) => x.trim()); if (!simple || !example || more.length) throw new Error(`${where}: expected “plain words || everyday example”, got “${s.slice(0, 60)}”`); return { simple, example } }
/** content/plain/<module>.md: one line per theory section, in the order of the sections. */
function addPlain(mod: Module, src: string) {
  const lessons = new Map(mod.subs.flatMap((s) => s.stages.filter((x) => x.kind === 'lesson').map((x) => [x.id.slice(mod.id.length + 1), x] as const)))
  for (const part of src.split(/^== /m).slice(1)) {
    const [id, ...rest] = part.split('\n').map((x) => x.trim()), lines = rest.filter(Boolean), l = lessons.get(id)
    if (!l) throw new Error(`plain/${mod.id}: unknown or repeated lesson ${id}`)
    const secs = l.steps[0].sections!.filter((s) => !s.title.startsWith('In practice'))
    if (secs.length !== lines.length) throw new Error(`plain/${mod.id}: ${id} has ${secs.length} sections, but ${lines.length} explanations`)
    secs.forEach((s, i) => { s.plain = plainText(lines[i], `plain/${id}`) }); lessons.delete(id)
  }
  if (lessons.size) throw new Error(`plain/${mod.id}: missing ${[...lessons.keys()].join(', ')}`)
}
/** content/try/<module>.md: short Wireshark and PowerShell exercises under single theory sections. */
function addTries(mod: Module, src: string) {
  const lessons = new Map(mod.subs.flatMap((s) => s.stages.filter((x) => x.kind === 'lesson').map((x) => [x.id.slice(mod.id.length + 1), x] as const)))
  for (const part of src.split(/^== /m).slice(1)) {
    const [head, ...lines] = part.split('\n').map((x) => x.trim()).filter(Boolean), [at, how, title] = head.split('|').map((x) => x.trim()), [id, n] = at.split(' '), [tool, capture] = how.split(':'), where = `try/${mod.id}: ${at}`
    const sec = lessons.get(id)?.steps[0].sections!.filter((s) => !s.title.startsWith('In practice'))[+n - 1]
    if (!sec) throw new Error(`${where}: unknown lesson or section`)
    if (tool !== 'wireshark' && tool !== 'powershell') throw new Error(`${where}: unknown tool ${tool}`)
    if (capture && (tool !== 'wireshark' || !FIELD_CAPTURES[capture])) throw new Error(`${where}: unknown capture ${capture}`)
    const t: TryIt = { tool, title, commands: [], note: '', capture }, output: string[] = [], intro: string[] = []
    for (const l of lines) {
      const text = l.slice(2)
      if (l.startsWith('> ')) t.commands.push({ text })
      else if (l.startsWith('! ')) t.note = text
      else if (!l.startsWith('= ')) intro.push(l)
      else if (tool === 'powershell') output.push(text)
      else { const c = t.commands.at(-1); if (!c || !capture || !/^\d+$/.test(text)) throw new Error(`${where}: packet count without filter or capture`); c.count = +text }
    }
    if (!title || !t.commands.length || !t.note) throw new Error(`${where}: title, command or explanation missing`)
    if (capture && t.commands.some((c) => c.count === undefined)) throw new Error(`${where}: packet count missing`)
    if (intro.length) t.intro = intro.join(' ')
    if (output.length) t.output = output.join('\n')
    ;(sec.tries ??= []).push(t)
  }
}
/** content/field/<module>.md: labs with real programs. */
function parseField(module: string, src: string): FieldLab[] {
  return src.split(/^%% /m).slice(1).map((chunk) => {
    const [head, ...lines] = chunk.split('\n'), [slug, title, min, tools, capture] = head.split('|').map((x) => x.trim()), id = `field/${module}/${slug}`, part = (a: string, b?: string) => { const i = a ? lines.indexOf(a) + 1 : 0, j = b ? lines.findIndex((l) => l.startsWith(b)) : lines.length; if ((a && !i) || j < i) throw new Error(`${id}: ${a || b} missing`); return lines.slice(i, j) }
    const list = tools.split(',').map((x) => x.trim()), plain = lines.find((l) => l.startsWith('@plain '))
    for (const t of list) if (!REAL_TOOLS[t]) throw new Error(`${id}: unknown tool ${t}`)
    if (capture && FIELD_CAPTURES[capture]?.module !== module) throw new Error(`${id}: unknown capture ${capture}`)
    if (!plain) throw new Error(`${id}: @plain missing`)
    const questions = parseQuestions(part('@quiz'), `${id}#field`), between = part('@plain ' + plain.slice(7), '@quiz'), c = between.indexOf('@compare')
    return { id, module, title, minutes: +min, tools: list, capture: capture || undefined, intro: part('', '@steps').join('\n').trim(), how: part('@steps', '@plain').join('\n').trim(), plain: plainText(plain.slice(7), id), proof: parseProof(between, id), compare: c < 0 ? undefined : between.slice(c + 1).join('\n').trim(), step: { id: `${id}#field`, kind: 'field', title: STEP_TITLE.field, threshold: PASS.field, questions } }
  })
}

/** The course in English or, with `lang`, translated. A module counts as translated when its dictionary exists. */
export function loadCourse(dir: string, lang: Lang = 'en'): Course {
  const dict = (name: string): Dict => { const f = join(dir, lang, `${name}.json`); return lang !== 'en' && existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) as Dict : {} }
  const titles = dict('course'), read = (area: string, id: string) => { const src = readFileSync(join(dir, area, `${id}.md`), 'utf8'); return lang === 'en' ? src : translate(src, area, dict(id)) }
  const course = build(dir, read, CURRICULUM.map((m) => ({ ...m, title: titles[m.title] ?? m.title, summary: titles[m.summary] ?? m.summary })))
  if (lang !== 'en') { adoptIds(course, loadCourse(dir)); for (const m of course.modules) if (!existsSync(join(dir, lang, `${m.id}.json`))) m.english = true }
  return course
}
/** Progress and drafts must not depend on the language: questions keep the ids of the original. */
function adoptIds(to: Course, from: Course) {
  const pairs = [...to.byStep].map(([id, x]) => [x.step, from.byStep.get(id)?.step] as const), all = [...pairs, ...[...to.fields].map(([id, f]) => [f.step, from.fields.get(id)?.step] as const)]
  for (const [a, b] of all) { if (a.questions?.length !== b?.questions?.length) throw new Error(`translation of ${a.id} has another number of questions`); a.questions?.forEach((q, i) => { q.id = b!.questions![i].id }) }
}
function build(dir: string, read: (area: string, id: string) => string, curriculum: ModuleMeta[]): Course {
  const modules = curriculum.map((meta) => {
    const full = join(dir, 'modules', `${meta.id}.md`), out = join(dir, 'outline', `${meta.id}.md`)
    if (!existsSync(full)) return parseOutline(meta, readFileSync(out, 'utf8'))
    const mod = parseModule(meta, read('modules', meta.id))
    addPlain(mod, read('plain', meta.id))
    addTries(mod, read('try', meta.id))
    return mod
  })
  const stages = modules.flatMap((m) => [...m.subs.flatMap((s) => s.stages), ...(m.exam ? [m.exam] : [])])
  const byStage = new Map<string, Stage>(), byStep = new Map<string, { stage: Stage; step: Step }>(), qs = new Set<string>()
  for (const stage of stages) {
    if (byStage.has(stage.id)) throw new Error(`duplicate stage ${stage.id}`)
    byStage.set(stage.id, stage)
    for (const step of stage.steps) {
      if (byStep.has(step.id)) throw new Error(`duplicate step ${step.id}`)
      byStep.set(step.id, { stage, step })
      for (const q of step.questions ?? []) { if (qs.has(q.id)) throw new Error(`duplicate question ${q.prompt}`); qs.add(q.id) }
    }
  }
  const fields = new Map(modules.filter((m) => m.ready).flatMap((m) => parseField(m.id, read('field', m.id))).map((f) => [f.id, f]))
  return { modules, stages, byStage, byStep, fields }
}
