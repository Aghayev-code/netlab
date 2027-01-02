/** Question model shared by every assessment. Answers stay on the server; the browser receives PublicQuestion only. */
import { parseIp } from './ip.ts'
import { parse6, short6 } from './ip6.ts'

export type Question = { id: string; prompt: string; code?: string; explain: string } & (
  | { type: 'single' | 'multi'; options: { text: string; correct: boolean; why?: string }[] }
  | { type: 'match'; pairs: [string, string][] }
  | { type: 'order'; items: string[] }                     // authored in the correct order
  | { type: 'sort'; groups: { name: string; items: string[] }[] }
  | { type: 'input'; accept: string[]; unit?: string; placeholder?: string }
)
export type Opt = { id: string; text: string }
export type PublicQuestion = { id: string; prompt: string; code?: string } & (
  | { type: 'single' | 'multi'; options: Opt[]; pick?: number }
  | { type: 'match'; left: Opt[]; right: Opt[] }
  | { type: 'order'; items: Opt[] }
  | { type: 'sort'; groups: Opt[]; items: Opt[] }
  | { type: 'input'; unit?: string; placeholder?: string }
)
export type Answer = string | string[] | Record<string, string>
export interface QuestionResult { id: string; correct: boolean; explain: string; notes: string[]; solution: string; held?: { wrong: number; of: number } }

export function hash(s: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193)
  return (h >>> 0).toString(36)
}
export function shuffled<T>(xs: T[], seed: string): T[] {
  let s = parseInt(hash(seed), 36) || 1
  const rnd = () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const a = [...xs]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}
const opt = (q: Question, text: string): Opt => ({ id: hash(`${q.id}|${text}`), text })

export function toPublic(q: Question, seed: string): PublicQuestion {
  const base = { id: q.id, prompt: q.prompt, code: q.code }, mix = (t: string[], k = '') => shuffled(t.map((x) => opt(q, x)), seed + q.id + k)
  switch (q.type) {
    case 'single': return { ...base, type: 'single', options: mix(q.options.map((o) => o.text)) }
    case 'multi': return { ...base, type: 'multi', options: mix(q.options.map((o) => o.text)), pick: q.options.filter((o) => o.correct).length }
    case 'match': return { ...base, type: 'match', left: q.pairs.map(([l]) => opt(q, l)), right: mix([...new Set(q.pairs.map(([, r]) => r))], 'r') }
    case 'order': { let items = mix(q.items); if (items.every((o, i) => o.text === q.items[i])) items = [...items.slice(1), items[0]]; return { ...base, type: 'order', items } }
    case 'sort': return { ...base, type: 'sort', groups: q.groups.map((g) => opt(q, g.name)), items: mix(q.groups.flatMap((g) => g.items)) }
    case 'input': return { ...base, type: 'input', unit: q.unit, placeholder: q.placeholder }
  }
}

const norm = (s: string) => {
  const t = s.trim().toLowerCase().replace(/\s+/g, ' ').replace(/[.]$/, '').replace(/ ?(\/|[=!<>]=|=|\|\||&&|,|→) ?/g, '$1') // a space beside a sign carries no meaning
  const [six, len] = t.split('/'), v6 = six.includes(':') && !/^([0-9a-f]{2}:){5}[0-9a-f]{2}$/.test(six) ? parse6(six) : null
  if (v6) return short6(v6) + (len === undefined ? '' : `/${len}`)
  if (parseIp(t) !== null) return t
  const bin = t.replace(/[ .]/g, '')
  if (/^[01]{4,}$/.test(bin)) return bin
  if (/^([0-9a-f]{2}[:-]){5}[0-9a-f]{2}$/.test(t)) return t.replaceAll('-', ':')
  return t.replace(/^0x/, '').replace(/(\d),(?=\d{3}\b)/g, '$1').replace(/(\d),(\d{1,2})$/, '$1.$2').replace(/^\/(\d+)$/, '$1')
}

const NOUNS = /^(hosts?|address(es)?|packets?|ports?|subnets?|networks?|vlans?|hops?|devices?|ünvan|paket|altşəbəkə|şəbəkə|cihaz)$/
/** Typed answers: what counts is the meaning, not the spelling. */
export function same(q: { prompt: string; placeholder?: string; unit?: string }, want: string, got: string): boolean {
  const w = want.trim().toLowerCase(), g = got.trim().toLowerCase()
  const hex = /^0/.test(w) || /[a-f]/.test(w) || /hex|0x|onaltılıq/i.test(`${q.prompt} ${q.placeholder ?? ''} ${q.unit ?? ''}`)
  if (/^0x/.test(g) && !hex) return false // 0x10 is 16, not 10
  if (norm(want) === norm(got)) return true
  const [, num, word] = /^([\d.,]+) ?([^\d\s]+)$/.exec(g) ?? []
  return !!num && (NOUNS.test(word) || word === q.unit?.toLowerCase()) && norm(want) === norm(num)
}

export function grade(q: Question, answer: Answer | undefined): QuestionResult {
  const id = (t: string) => opt(q, t).id, notes: string[] = []
  let correct = false, solution = ''
  switch (q.type) {
    case 'single': case 'multi': {
      const picked = new Set(Array.isArray(answer) ? answer : typeof answer === 'string' ? [answer] : [])
      correct = q.options.every((o) => o.correct === picked.has(id(o.text)))
      for (const o of q.options) if (!o.correct && picked.has(id(o.text)) && o.why) notes.push(`“${o.text}”: ${o.why}`)
      solution = q.options.filter((o) => o.correct).map((o) => o.text).join(' · ')
      break
    }
    case 'match': case 'sort': {
      const a = answer && typeof answer === 'object' && !Array.isArray(answer) ? answer : {}
      const want: [string, string][] = q.type === 'match' ? q.pairs : q.groups.flatMap((g) => g.items.map((i): [string, string] => [i, g.name]))
      const bad = want.filter(([l, r]) => a[id(l)] !== id(r))
      correct = bad.length === 0
      notes.push(...bad.map(([l, r]) => `${l} → ${r}`))
      solution = want.map(([l, r]) => `${l} → ${r}`).join(' · ')
      break
    }
    case 'order': {
      correct = Array.isArray(answer) && answer.length === q.items.length && q.items.every((t, i) => answer[i] === id(t))
      solution = q.items.map((t, i) => `${i + 1}. ${t}`).join('  ')
      break
    }
    case 'input': {
      correct = typeof answer === 'string' && q.accept.some((x) => same(q, x, answer))
      solution = q.accept[0]
      break
    }
  }
  return { id: q.id, correct, explain: q.explain, notes, solution }
}
/** A result without anything that gives the answer away: what was wrong stays visible, the right answer does not. */
export function hold(q: Question, r: QuestionResult): QuestionResult {
  if (r.correct) return r
  const pairs = q.type === 'match' ? q.pairs.length : q.type === 'sort' ? q.groups.reduce((n, g) => n + g.items.length, 0) : 0
  return { id: r.id, correct: false, explain: '', solution: '', notes: pairs ? [] : r.notes, held: { wrong: pairs ? r.notes.length : 0, of: pairs } }
}
export const answered = (q: PublicQuestion, a: Answer | undefined): boolean => {
  if (a === undefined) return false
  switch (q.type) {
    case 'single': return typeof a === 'string'
    case 'multi': return Array.isArray(a) && a.length > 0
    case 'match': return typeof a === 'object' && q.left.every((l) => !!(a as Record<string, string>)[l.id])
    case 'sort': return typeof a === 'object' && q.items.every((l) => !!(a as Record<string, string>)[l.id])
    case 'order': return Array.isArray(a) && a.length === q.items.length
    case 'input': return typeof a === 'string' && a.trim() !== ''
  }
}
