/** Logic behind the figures of module 7: block ruler, explained mistakes, and a plan with one fault. */
import { broadcastOf, fmtIp, networkOf, parseIp } from './ip.ts'

export function ruler(ip: number, prefix: number) {
  const size = 2 ** (32 - prefix), net = networkOf(ip, prefix), from = Math.max(0, net - size)
  return { size, blocks: [0, 1, 2, 3].map((i) => from + i * size).filter((n) => n <= 0xffffffff).map((n) => ({ first: fmtIp(n), last: fmtIp(n + size - 1), mine: n === net })), at: (ip - net) / size }
}

export type Kind = 'network' | 'broadcast' | 'last'
export type Slip = 'right' | 'format' | 'fill' | 'next' | 'before' | 'swapped' | 'host' | 'double' | 'half' | 'itself' | 'other'
const answer = (k: Kind, ip: number, p: number) => (k === 'network' ? networkOf(ip, p) : broadcastOf(ip, p) - (k === 'last' ? 1 : 0))
export const solution = (k: Kind, ip: number, p: number) => fmtIp(answer(k, ip, p))
/** Names the typical mistake that leads to exactly this answer. */
export function slip(k: Kind, ip: number, p: number, text: string): Slip {
  const g = parseIp(text.trim()); if (g === null) return 'format'
  const right = answer(k, ip, p), net = networkOf(ip, p), bc = broadcastOf(ip, p), size = 2 ** (32 - p)
  if (g === right) return 'right'
  if (k !== 'network' && g === net) return 'swapped'
  if (k === 'network' && g === bc) return 'swapped'
  if (k === 'last' ? g === bc : k === 'broadcast' ? g === bc - 1 : g === net + 1) return 'host'
  if (g === net + size || (k !== 'network' && g === right + 1)) return 'next'
  if (g === right - size) return 'before'
  if (g === ip) return 'itself'
  if (p < 24 && (g >>> 8 === right >>> 8 || (k !== 'network' && g >>> 8 === net >>> 8))) return 'fill'
  if (p > 1 && g === answer(k, ip, p - 1)) return 'double'
  if (p < 30 && g === answer(k, ip, p + 1)) return 'half'
  return 'other'
}
export function subnetTask(level: number, rnd: () => number): { kind: Kind; ip: number; prefix: number } {
  const pick = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1)), [lo, hi] = [[25, 28], [18, 23], [10, 30]][level - 1]
  const prefix = pick(lo, hi), ip = ((10 << 24) >>> 0) + (pick(1, 254) << 16) + (pick(1, 254) << 8) + pick(1, 254), kinds: Kind[] = ['network', 'broadcast', 'last']
  return { kind: kinds[pick(0, level === 1 ? 1 : 2)], ip, prefix }
}

export interface Row { name: string; need: number; net: string; prefix: number }
export type Flaw = 'align' | 'overlap' | 'small' | 'outside'
export const BLOCK = { net: '10.20.0.0', prefix: 23 }
export const PLANS: Row[][] = [
  [['Wi-Fi', 200, '10.20.0.0', 24], ['Office', 100, '10.20.1.0', 25], ['Servers', 25, '10.20.1.96', 27]],
  [['Office', 100, '10.20.0.0', 25], ['Phones', 50, '10.20.0.128', 26], ['Guests', 60, '10.20.0.224', 26], ['Link', 2, '10.20.1.64', 30]],
  [['Wi-Fi', 200, '10.20.0.0', 24], ['Office', 127, '10.20.1.0', 25], ['Cameras', 28, '10.20.1.128', 27], ['Link', 2, '10.20.1.160', 30]],
  [['Office', 100, '10.20.0.0', 25], ['Phones', 50, '10.20.0.128', 26], ['Cameras', 28, '10.20.0.192', 27], ['Link', 2, '10.20.0.224', 30]],
  [['Wi-Fi', 250, '10.20.0.0', 24], ['Office', 100, '10.20.1.0', 25], ['Servers', 50, '10.20.1.192', 26], ['Guests', 100, '10.20.2.0', 25]],
].map((p) => p.map(([name, need, net, prefix]) => ({ name, need, net, prefix }) as Row))
/** First row of a plan that breaks a rule; `need` includes the gateway. */
export function flaw(rows: Row[]): { row: number; why: Flaw } | null {
  const b = parseIp(BLOCK.net)!, end = b + 2 ** (32 - BLOCK.prefix) - 1
  for (const [i, r] of rows.entries()) {
    const a = parseIp(r.net)!, size = 2 ** (32 - r.prefix)
    if (a % size) return { row: i, why: 'align' }
    if (a < b || a + size - 1 > end) return { row: i, why: 'outside' }
    if (size - 2 < r.need) return { row: i, why: 'small' }
    if (rows.slice(0, i).some((o) => { const c = parseIp(o.net)!; return a < c + 2 ** (32 - o.prefix) && c < a + size })) return { row: i, why: 'overlap' }
  }
  return null
}
export const spot = (r: Row) => { const total = 2 ** (32 - BLOCK.prefix); return { left: ((parseIp(r.net)! - parseIp(BLOCK.net)!) / total) * 100, width: (2 ** (32 - r.prefix) / total) * 100 } }
