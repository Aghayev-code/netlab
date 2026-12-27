/**
 * Progression engine. It knows nothing about networking or about any particular lesson: it receives an ordered list of
 * stages, each with an ordered list of steps, plus the set of steps the learner has passed, and derives everything else.
 *
 *   stage unlocked   = stage already completed, or every earlier stage completed
 *   step available   = stage unlocked and every earlier step of that stage passed (passed steps stay open for review)
 *   stage completed  = every step passed
 *
 * `openAll` lifts the locks for administrators; it never marks anything as completed.
 *
 * Because state is derived, content can be inserted or reordered without migrations and can never contradict itself.
 */
export type StepKind = 'theory' | 'check' | 'practice' | 'lab' | 'challenge' | 'exam' | 'field'
export interface StepRef { id: string; kind: StepKind }
export interface StageRef { id: string; module: string; sub: string; steps: StepRef[] }
export type State = 'locked' | 'open' | 'started' | 'done'
export interface StepState { id: string; kind: StepKind; state: State }
export interface StageState { id: string; module: string; sub: string; state: State; steps: StepState[] }

export function deriveProgress(stages: StageRef[], passed: ReadonlySet<string>, openAll = false): { stages: Map<string, StageState>; current?: string; completed: number } {
  const out = new Map<string, StageState>()
  let frontier = true, current: string | undefined, completed = 0
  for (const s of stages) {
    const done = s.steps.length > 0 && s.steps.every((x) => passed.has(x.id)), unlocked = done || frontier || openAll
    let chain = unlocked
    const steps = s.steps.map((x): StepState => {
      const ok = passed.has(x.id), state: State = ok ? 'done' : chain ? 'open' : 'locked'
      chain = chain && (ok || openAll)
      return { id: x.id, kind: x.kind, state }
    })
    const some = steps.some((x) => x.state === 'done')
    out.set(s.id, { id: s.id, module: s.module, sub: s.sub, steps, state: done ? 'done' : !unlocked ? 'locked' : some ? 'started' : 'open' })
    if (done) completed++
    else { if (frontier) current = s.id; frontier = false }
  }
  return { stages: out, current, completed }
}
export function rollUp(states: State[]): State {
  if (!states.length || states.every((s) => s === 'locked')) return 'locked'
  if (states.every((s) => s === 'done')) return 'done'
  return states.some((s) => s === 'done' || s === 'started') ? 'started' : 'open'
}
/** How many correct answers are needed for a threshold between 0 and 1. */
export const passMark = (total: number, threshold: number) => Math.ceil(total * threshold - 1e-9)
