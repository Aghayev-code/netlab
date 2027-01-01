/** Models behind the figures of module 11: longest match, a packet on its way, a shared gateway, two routers in one, reserve routes and faults seen from both ends. */
import { fmtIp, parseIp } from './ip.ts'

const bits = (n: number) => (n >>> 0).toString(2).padStart(32, '0')
// ---- longest match
export interface Entry { dest: string; via: string; src: string }
export const TABLE: Entry[] = [
  { dest: '0.0.0.0/0', via: 'g0/3', src: 'S' }, { dest: '10.0.0.0/8', via: 'g0/1', src: 'S' }, { dest: '10.2.0.0/16', via: 'g0/2', src: 'O' },
  { dest: '10.2.8.0/21', via: 'g0/3', src: 'O' }, { dest: '10.2.9.0/24', via: 'g0/2', src: 'O' }, { dest: '10.2.9.40/32', via: 'g0/1', src: 'S' },
]
export function match(dest: string, table: Entry[]) {
  const ip = parseIp(dest); if (ip === null) return null
  const rows = table.map((e) => { const [a, p] = e.dest.split('/'), n = +p, x = bits(ip), y = bits(parseIp(a)!); let same = 0; while (same < n && x[same] === y[same]) same++; return { ...e, prefix: n, bits: y, same, hit: same === n } })
  const best = rows.filter((r) => r.hit).sort((a, b) => b.prefix - a.prefix)[0]
  return { bits: bits(ip), rows, best }
}

// ---- one packet, section by section: H – R1 – R2 – R3 – S
export const FIELDS = ['smac', 'dmac', 'sip', 'dip', 'ttl'] as const
export type Field = (typeof FIELDS)[number]
export type Section = Record<Field, string>
export const NODES = ['H', 'R1', 'R2', 'R3', 'S']
export const IPS = { H: '10.1.1.10', NAT: '203.0.113.9', S: '198.51.100.7' }
/** Sections in the order of the journey. MAC addresses are named after the port: "R1 left", "R1 right". */
export function walk(nat: boolean, reply: boolean): Section[] {
  const way = reply ? [...NODES].reverse() : NODES, port = (n: string, other: string) => (n === 'H' || n === 'S' ? n : NODES.indexOf(other) < NODES.indexOf(n) ? `${n} left` : `${n} right`)
  return way.slice(1).map((to, i) => {
    const from = way[i], inside = [from, to].includes('H'), me = nat && !inside ? IPS.NAT : IPS.H
    return { smac: port(from, to), dmac: port(to, from), sip: reply ? IPS.S : me, dip: reply ? me : IPS.S, ttl: String((reply ? 128 : 64) - i) }
  })
}

// ---- two routers, one gateway address
export interface Gate { p1: number; p2: number; dec: number; preempt: boolean; on1: boolean; up1: boolean; on2: boolean }
/** `was` is the router that is master before the change; without pre-emption it keeps the role as long as it lives. */
export function master(g: Gate, was: 'R1' | 'R2' | null): { master: 'R1' | 'R2' | null; prio1: number; prio2: number; works: boolean } {
  const prio1 = Math.max(1, g.p1 - (g.up1 ? 0 : g.dec)), prio2 = g.p2, alive = { R1: g.on1, R2: g.on2 }
  const better = prio1 > prio2 ? 'R1' : 'R2' // R2 has the higher address and wins a tie
  const m = !g.on1 && !g.on2 ? null : !g.on1 ? 'R2' : !g.on2 ? 'R1' : !g.preempt && was && alive[was] ? was : better
  return { master: m, prio1, prio2, works: m === 'R2' || (m === 'R1' && g.up1) }
}

// ---- two customers with the same addresses on one router
export interface Vrf { split: boolean; leak: boolean; nat: boolean }
export const VRF_TESTS = ['second', 'own', 'other', 'plain', 'time', 'answer'] as const
export function vrf(v: Vrf): Record<(typeof VRF_TESTS)[number], boolean> {
  return { second: v.split, own: true, other: false, plain: !v.split, time: !v.split || v.leak, answer: v.split ? v.leak && v.nat : true }
}

// ---- a route in reserve
export interface Reserve { main: 'static' | 'ospf'; distance: number; fail: 'none' | 'near' | 'far'; track: boolean; both: boolean }
export type Line = 'main' | 'reserve' | 'both'
/** OSPF notices a failure further away by itself, a static route only with tracking. */
export function reserve(r: Reserve): { uses: Line; works: boolean; why: 'ok' | 'early' | 'shared' | 'blind' | 'oneway' } {
  const own = r.main === 'ospf' ? 110 : 1, gone = r.fail === 'near' || (r.fail === 'far' && (r.track || r.main === 'ospf'))
  const uses: Line = gone ? 'reserve' : r.distance < own ? 'reserve' : r.distance === own && r.main === 'static' ? 'both' : 'main'
  if (r.fail === 'none') return { uses, works: true, why: uses === 'main' ? 'ok' : uses === 'both' ? 'shared' : 'early' }
  if (!r.both) return { uses, works: false, why: uses === 'reserve' ? 'oneway' : 'blind' }
  return uses === 'reserve' ? { uses, works: true, why: r.distance < own ? 'early' : 'ok' } : { uses, works: false, why: 'blind' }
}

// ---- faults seen from both ends: PC 10.1.0.10 – R1 – R2 – R3 – SRV 10.9.0.5
const A = '10.1.0.0/24', B = '10.9.0.0/24', HOPS: Record<string, string> = { '10.0.12.1': 'R1', '10.0.12.2': 'R2', '10.0.23.2': 'R2', '10.0.23.3': 'R3' }
type Tab = Record<'R1' | 'R2' | 'R3', [dest: string, via: string][]>
export const LINKS: Record<string, string[]> = { R1: [A, '10.0.12.0/24'], R2: ['10.0.12.0/24', '10.0.23.0/24'], R3: ['10.0.23.0/24', B] }
const good = (): Tab => ({ R1: [[B, '10.0.12.2']], R2: [[A, '10.0.12.1'], [B, '10.0.23.3']], R3: [[A, '10.0.23.2']] })
const change = (f: (t: Tab) => void) => { const t = good(); f(t); return t }
export const CASES: { id: string; fault: 'none' | 'noroute' | 'loop' | 'noreturn' | 'nexthop' | 'special'; where: string; tab: Tab }[] = [
  { id: 'A', fault: 'noroute', where: 'R2', tab: change((t) => { t.R2 = [[A, '10.0.12.1']] }) },
  { id: 'B', fault: 'noreturn', where: 'R3', tab: change((t) => { t.R3 = [] }) },
  { id: 'C', fault: 'loop', where: 'R2', tab: change((t) => { t.R2 = [[A, '10.0.12.1'], ['0.0.0.0/0', '10.0.12.1']] }) },
  { id: 'D', fault: 'special', where: 'R2', tab: change((t) => { t.R2.push(['10.9.0.5/32', 'Null0']) }) },
  { id: 'E', fault: 'nexthop', where: 'R1', tab: change((t) => { t.R1 = [[B, '10.0.21.2']] }) },
  { id: 'F', fault: 'none', where: '', tab: good() },
]
const within = (ip: string, net: string) => { const [a, p] = net.split('/'); return bits(parseIp(ip)!).slice(0, +p) === bits(parseIp(a)!).slice(0, +p) }
/** The line a router uses for this address: connected, a route, or nothing. Routes whose next hop is unknown are not in the table. */
export function lookup(tab: Tab, r: string, ip: string): [dest: string, via: string] | null {
  const all: [string, string][] = [...LINKS[r].map((d): [string, string] => [d, '']), ...tab[r as 'R1'].filter(([, v]) => v === 'Null0' || LINKS[r].some((l) => within(v, l)))]
  return all.filter(([d]) => within(ip, d)).sort((x, y) => +y[0].split('/')[1] - +x[0].split('/')[1])[0] ?? null
}
/** Where a packet from router `at` to `ip` ends. */
export function follow(tab: Tab, at: string, ip: string): { path: string[]; end: 'arrived' | 'noroute' | 'null' | 'loop' } {
  const path = [at]
  for (let n = 0; n < 8; n++) { const r = lookup(tab, path.at(-1)!, ip); if (!r) return { path, end: 'noroute' }; if (!r[1]) return { path, end: 'arrived' }; if (r[1] === 'Null0') return { path, end: 'null' }; path.push(HOPS[r[1]]) }
  return { path, end: 'loop' }
}
export const PC = '10.1.0.10', SRV = '10.9.0.5'
export const check = (tab: Tab) => { const there = follow(tab, 'R1', SRV), back = there.end === 'arrived' ? follow(tab, 'R3', PC) : null; return { there, back, ping: back?.end === 'arrived' } }
export const validIp = (s: string) => parseIp(s) !== null && fmtIp(parseIp(s)!) === s
/** What traceroute prints on the PC. A router only appears if it knows the way back to the PC. */
export function trace(tab: Tab): string[] {
  const { path, end } = follow(tab, 'R1', SRV), out: string[] = [], back = (r: string) => follow(tab, r, PC).end === 'arrived'
  path.slice(0, 5).forEach((r) => out.push(back(r) ? r : '*'))
  if (end === 'arrived') out.push(...(back('R3') ? ['SRV'] : ['*'])); else if (end === 'null') out.push('*', '*'); else if (end === 'noroute') out.push(back(path.at(-1)!) ? `${path.at(-1)} !N` : '*')
  return out
}
