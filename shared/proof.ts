import type { CapPacket } from './capture-types.ts'
import { filterPackets } from './captures.ts'

/**
 * Evidence of a real-tool lab. `text`: pasted output, compared with patterns on the server and then forgotten.
 * `capture`: a recording the learner made. It is read in the browser; only the number of packets per filter is sent.
 */
export interface ProofRule { label: string; pattern?: string; absent?: boolean; filter?: string; min?: number }
export interface Proof { kind: 'text' | 'capture'; ask: string; rules: ProofRule[] }
export interface PublicProof { kind: Proof['kind']; ask: string; rules: { label: string; filter?: string }[]; done: boolean }
export const MAX_PROOF = 20_000

/** What differs between terminals but means nothing: colours, line ends, column widths, typographic quotes. */
// eslint-disable-next-line no-control-regex
export const tidy = (s: string) => s.replace(/\u001b\[[0-9;]*[A-Za-z]/g, '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').split('\n').map((l) => l.replace(/[^\S\n]+/g, ' ').trim()).join('\n')

export function checkText(proof: Proof, raw: string): boolean[] {
  const text = tidy(raw), hit = proof.rules.map((r) => new RegExp(r.pattern!, 'im').test(text)), some = proof.rules.some((r, i) => !r.absent && hit[i])
  // "Something is missing from the output" says nothing about a text that is not an output at all.
  return proof.rules.map((r, i) => (r.absent ? some && !hit[i] : hit[i]))
}
export const countPackets = (rules: { filter?: string }[], packets: CapPacket[]) => rules.map((r) => { const f = filterPackets(packets, r.filter ?? ''); if (f.error) throw new Error(`filter ${r.filter}`); return f.packets.length })
/** `min` 0 asks for a recording without such packets, `min` n for at least n of them. */
export const checkCounts = (proof: Proof, counts: number[]) => { const some = proof.rules.some((r, i) => r.min! > 0 && counts[i] >= r.min!); return proof.rules.map((r, i) => (r.min === 0 ? some && counts[i] === 0 : counts[i] >= r.min!)) }

/** `* label ~~ pattern`, `* label ~~ !pattern` (must not appear) or, for a capture, `* label ~~ 4 ~~ filter`. */
export function parseProof(lines: string[], where: string): Proof | undefined {
  const at = lines.findIndex((l) => /^@(proof|record) /.test(l))
  if (at < 0) return undefined
  const kind = lines[at].startsWith('@proof ') ? 'text' : 'capture', rules: ProofRule[] = []
  for (const l of lines.slice(at + 1)) {
    if (!l.startsWith('* ')) break
    const [label, a, b] = l.slice(2).split(' ~~ ')
    if (!a || (kind === 'capture') !== (b !== undefined)) throw new Error(`${where}: evidence rule not understood: ${l}`)
    if (kind === 'text') { const absent = a.startsWith('!'), pattern = absent ? a.slice(1) : a; new RegExp(pattern, 'im'); rules.push({ label, pattern, ...(absent ? { absent } : {}) }) } else { if (filterPackets([], b).error || !/^\d+$/.test(a)) throw new Error(`${where}: filter not understood: ${b}`); rules.push({ label, min: +a, filter: b }) }
  }
  if (rules.length < 2) throw new Error(`${where}: evidence needs at least two rules`)
  return { kind, ask: lines[at].replace(/^@\w+ /, ''), rules }
}
