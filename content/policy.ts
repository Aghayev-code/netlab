import type { StepKind } from '../shared/progress.ts'
/** Share of correct answers needed to pass each kind of step. A lesson file can override it with `pass=0.9`. A knowledge check with three questions or fewer needs all of them, or guessing would be enough. */
export const PASS: Record<StepKind, number> = { theory: 1, check: 0.66, practice: 0.75, lab: 1, challenge: 0.7, exam: 0.8, field: 0.75 }
/** A final assessment mixes its own questions with this many drawn from the module's knowledge checks. */
export const EXAM_DRAW = 8
