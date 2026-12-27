import type { LabTaskResult, PublicLab } from './labs.ts'
import type { State, StepKind } from './progress.ts'
import type { PublicQuestion, QuestionResult } from './questions.ts'

export interface User { id: string; email: string; name: string; createdAt: string; admin?: boolean }
export type Fig = { name: string; opts: Record<string, string>; caption?: string }
export interface StageLink { id: string; title: string; kind: 'lesson' | 'challenge' | 'exam'; state: State; minutes: number; lab?: boolean }
export interface OutlineLesson { title: string; goal: string }
export interface SubView { id: string; title: string; summary: string; state: State; stages: StageLink[]; outline?: { lessons: OutlineLesson[]; practice: string } }
export interface ModuleView { id: string; num: number; title: string; level: string; summary: string; ready: boolean; state: State; done: number; total: number; subs: SubView[]; exam?: StageLink }
export interface PathView { modules: ModuleView[]; current?: { id: string; title: string; module: string; sub: string; kind: string }; completed: number; available: number }
export interface TheorySection { id: string; title: string; body: string }
export type StepView = { id: string; kind: StepKind; title: string; state: State; best?: { score: number; total: number }; attempts: number } & {
  sections?: TheorySection[]; goals?: string[]; terms?: [string, string][]
  intro?: string; fig?: Fig; questions?: PublicQuestion[]; passMark?: number; lab?: PublicLab
}
export interface StageView { id: string; title: string; kind: 'lesson' | 'challenge' | 'exam'; minutes: number; module: { id: string; num: number; title: string }; sub?: { id: string; title: string }; state: State; steps: StepView[]; prev?: string; next?: { id: string; title: string; state: State }; siblings: StageLink[] }
export interface SubmitResult { passed: boolean; score: number; total: number; passMark: number; results?: QuestionResult[]; lab?: LabTaskResult[]; debrief?: string; review?: { id: string; title: string }[]; stageDone: boolean; next?: { id: string; title: string } }
export interface HistoryRow { id: string; stage: string; title: string; module: string; kind: StepKind; score: number; total: number; passed: boolean; at: string }
export interface AdminUser { id: string; name: string; email: string; createdAt: string; lastActive: string; completed: number; attempts: number; exams: number; admin: boolean }
export interface AdminUsers { total: number; active: number; fresh: number; matches: number; stages: number; modules: number; users: AdminUser[] }
export interface AdminDetail { user: AdminUser; path: PathView; history: HistoryRow[] }
