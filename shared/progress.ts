/**
 * Progression engine. It knows nothing about networking or about any particular lesson: it receives an ordered list of
 * stages, each with an ordered list of steps, plus the set of steps the learner has passed, and derives everything else.
 *
 *   stage unlocked   = it has been open before, the learner has already come this far, or every earlier stage completed
 *   step available   = stage unlocked and every earlier step of that stage passed (passed steps stay open for review)
 *   stage completed  = every step passed, or completed before further steps were added to it
 *
 * `openAll` lifts the locks for administrators; it never marks anything as completed.
 *
 * "This far" is the last stage in which at least one step was passed. Because of it, a lesson that is published before the
 * learner's place is offered as open and never closes the lesson they are working on. `opened` lists the stages that
 * were open once, with true for those that were completed: a lesson somebody has been able to read must not be locked
 * again when the order changes, and a completed one stays completed when it gets a new exercise. Everything else is derived, so content can be inserted or reordered without migrations and can never contradict itself.
 */
export type StepKind = 'theory' | 'check' | 'practice' | 'lab' | 'challenge' | 'exam' | 'field'
export interface StepRef { id: string; kind: StepKind }
export interface StageRef { id: string; module: string; sub: string; steps: StepRef[] }
export type State = 'locked' | 'open' | 'started' | 'done'
export interface StepState { id: string; kind: StepKind; state: State }
export interface StageState { id: string; module: string; sub: string; state: State; steps: StepState[] }

export function deriveProgress(stages: StageRef[], passed: ReadonlySet<string>, openAll = false, opened: ReadonlyMap<string, boolean> = new Map()): { stages: Map<string, StageState>; current?: string; completed: number } {
  const out = new Map<string, StageState>()
  const isDone = (s: StageRef) => s.steps.length > 0 && (opened.get(s.id) === true || s.steps.every((x) => passed.has(x.id))), reach = stages.findLastIndex((s) => opened.get(s.id) === true || s.steps.some((x) => passed.has(x.id)))
  let chainOpen = true, skipped: string | undefined, current: string | undefined, completed = 0
  for (const [i, s] of stages.entries()) {
    const done = isDone(s), unlocked = done || opened.has(s.id) || i <= reach || chainOpen || openAll
    let chain = unlocked
    const steps = s.steps.map((x): StepState => {
      const ok = passed.has(x.id), state: State = ok ? 'done' : chain ? 'open' : 'locked'
      chain = chain && (ok || openAll)
      return { id: x.id, kind: x.kind, state }
    })
    const some = steps.some((x) => x.state === 'done')
    out.set(s.id, { id: s.id, module: s.module, sub: s.sub, steps, state: done ? 'done' : !unlocked ? 'locked' : some ? 'started' : 'open' })
    if (done) { completed++; if (i >= reach) chainOpen = true }
    else { if (i < reach) skipped ??= s.id; else if (!current) current = s.id; chainOpen = false }
  }
  return { stages: out, current: current ?? skipped, completed }
}
export function rollUp(states: State[]): State {
  if (!states.length || states.every((s) => s === 'locked')) return 'locked'
  if (states.every((s) => s === 'done')) return 'done'
  return states.some((s) => s === 'done' || s === 'started') ? 'started' : 'open'
}
/** How many correct answers are needed for a threshold between 0 and 1. */
export const passMark = (total: number, threshold: number) => Math.ceil(total * threshold - 1e-9)
