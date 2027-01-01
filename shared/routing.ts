/** Small models of routing protocols for the figures of module 12. Each one is a pure function of its settings; none of them knows about time beyond the rounds or phases it returns. */
import { parseIp } from './ip.ts'

// ---- Link state: flooding and Dijkstra
export interface Edge { a: string; b: string; cost: number }
export interface Graph { title: string; nodes: [id: string, x: number, y: number][]; edges: Edge[] }
export const GRAPHS: Record<string, Graph> = {
  triangle: { title: 'Three routers', nodes: [['R1', 120, 190], ['R2', 400, 50], ['R3', 680, 190]], edges: [{ a: 'R1', b: 'R2', cost: 1 }, { a: 'R2', b: 'R3', cost: 1 }, { a: 'R1', b: 'R3', cost: 10 }] },
  five: { title: 'Five routers', nodes: [['A', 90, 130], ['B', 300, 45], ['C', 300, 215], ['D', 520, 45], ['E', 710, 130]], edges: [{ a: 'A', b: 'B', cost: 4 }, { a: 'A', b: 'C', cost: 2 }, { a: 'B', b: 'C', cost: 1 }, { a: 'B', b: 'D', cost: 5 }, { a: 'C', b: 'D', cost: 8 }, { a: 'C', b: 'E', cost: 10 }, { a: 'D', b: 'E', cost: 2 }] },
}
const around = (edges: Edge[], id: string) => edges.flatMap((e) => (e.a === id ? [{ id: e.b, cost: e.cost }] : e.b === id ? [{ id: e.a, cost: e.cost }] : []))
export interface Reach { id: string; cost: number; via?: string }
/** One entry per step: what is fixed so far, and the candidates from which the next one is taken. */
export function spf(edges: Edge[], src: string): { fixed: Reach[]; candidates: Reach[] }[] {
  const fixed: Reach[] = [], cand = new Map<string, Reach>([[src, { id: src, cost: 0 }]]), out: { fixed: Reach[]; candidates: Reach[] }[] = []
  while (cand.size) {
    const next = [...cand.values()].sort((x, y) => x.cost - y.cost || x.id.localeCompare(y.id))[0]
    cand.delete(next.id); fixed.push(next)
    for (const n of around(edges, next.id)) if (!fixed.some((f) => f.id === n.id) && next.cost + n.cost < (cand.get(n.id)?.cost ?? Infinity)) cand.set(n.id, { id: n.id, cost: next.cost + n.cost, via: next.id })
    out.push({ fixed: [...fixed], candidates: [...cand.values()].sort((x, y) => x.cost - y.cost || x.id.localeCompare(y.id)) })
  }
  return out
}
/** The way from the start router to `to` in a finished calculation. */
export function wayTo(fixed: Reach[], to: string): string[] { const at = fixed.find((f) => f.id === to); return !at ? [] : at.via ? [...wayTo(fixed, at.via), to] : [to] }
/** An LSA on its way: every router passes on a copy it sees for the first time, over all links except the one it came from. */
export function flood(edges: Edge[], src: string): { have: string[]; sent: [from: string, to: string, fresh: boolean][] }[] {
  const have = new Set([src]), out: { have: string[]; sent: [string, string, boolean][] }[] = [{ have: [src], sent: [] }]
  let wave = [{ id: src, from: '' }]
  while (wave.length) {
    const sent: [string, string, boolean][] = [], next: typeof wave = []
    for (const r of wave) for (const n of around(edges, r.id)) if (n.id !== r.from) { const fresh = !have.has(n.id); if (fresh) { have.add(n.id); next.push({ id: n.id, from: r.id }) } sent.push([r.id, n.id, fresh]) }
    if (sent.length) out.push({ have: [...have], sent })
    wave = next
  }
  return out
}

// ---- Distance vector: RIP in rounds
export const RIP_NETS: Record<string, { title: string; routers: string[]; links: [string, string][] }> = {
  chain: { title: 'Chain of four', routers: ['A', 'B', 'C', 'D'], links: [['A', 'B'], ['B', 'C'], ['C', 'D']] },
  ring: { title: 'Ring of three', routers: ['A', 'B', 'C'], links: [['A', 'B'], ['B', 'C'], ['A', 'C']] },
}
export interface RipCell { metric: number; via?: string }
export const INFINITY = 16
/**
 * Network N is connected to A. In each round all routers send their table at the same moment. `split` is split horizon with poison
 * reverse. After the tables have settled, N fails when `fail` is set. `failAt` is the row in which A has just lost the network.
 */
export function rip(net: string, split: boolean, fail: boolean): { rows: RipCell[][]; failAt?: number; settled: number } {
  const { routers, links } = RIP_NETS[net], rows: RipCell[][] = [routers.map((r) => (r === 'A' ? { metric: 0 } : { metric: INFINITY }))]
  const step = (t: RipCell[], up: boolean) => routers.map((r, i): RipCell => {
    if (r === 'A' && up) return { metric: 0 }
    const offers = links.flatMap(([x, y]) => (x === r ? [y] : y === r ? [x] : [])).map((n) => { const c = t[routers.indexOf(n)]; return { via: n, metric: split && c.via === r ? INFINITY : Math.min(INFINITY, c.metric + 1) } })
    // The present next hop is always believed, also when its news is worse; another neighbour must be better.
    const now = offers.find((o) => o.via === t[i].via)?.metric ?? INFINITY, best = offers.reduce((a, b) => (b.metric < a.metric ? b : a))
    return now < INFINITY && now <= best.metric ? { metric: now, via: t[i].via } : best.metric < INFINITY ? best : { metric: INFINITY }
  })
  const same = (a: RipCell[], b: RipCell[]) => a.every((x, i) => x.metric === b[i].metric && x.via === b[i].via)
  const settle = (up: boolean) => { for (;;) { const n = step(rows.at(-1)!, up); if (same(n, rows.at(-1)!)) return; rows.push(n) } }
  settle(true)
  if (!fail) return { rows, settled: rows.length - 1 }
  const failAt = rows.length
  rows.push(rows.at(-1)!.map((c, i) => (i === 0 ? { metric: INFINITY } : c))); settle(false)
  return { rows, failAt, settled: rows.length - 1 - failAt }
}

// ---- OSPF: designated router on a shared segment
export interface Seg { id: string; rid: string; priority: number; on: boolean }
export interface Roles { dr?: string; bdr?: string }
const rank = (rs: Seg[]) => [...rs].sort((a, b) => b.priority - a.priority || parseIp(b.rid)! - parseIp(a.rid)!)
/** Roles after a change: whoever holds one keeps it; only an empty place is filled, and a deputy moves up first. */
export function elect(routers: Seg[], was: Roles): Roles {
  const can = routers.filter((r) => r.on && r.priority > 0), still = (id?: string) => (can.some((r) => r.id === id) ? id : undefined)
  let dr = still(was.dr), bdr = still(was.bdr)
  if (!dr && bdr) { dr = bdr; bdr = undefined }
  dr ??= rank(can)[0]?.id
  bdr ??= rank(can.filter((r) => r.id !== dr))[0]?.id
  return { dr, bdr }
}
/** Pairs of routers that exchange their databases (Full) and pairs that stay in 2-Way. */
export function adjacencies(routers: Seg[], r: Roles) { const n = routers.filter((x) => x.on).length, lead = [r.dr, r.bdr].filter(Boolean).length, others = n - lead, pairs = (n * (n - 1)) / 2, two = lead ? (others * (others - 1)) / 2 : pairs; return { full: pairs - two, two } }

// ---- BGP: best path
export interface BgpPath { id: string; reachable: boolean; lp: number; as: number[]; origin: 'i' | 'e' | '?'; med: number; ebgp: boolean; cost: number; rid: string }
export const BGP_STEPS = ['Next hop reachable', 'Local preference', 'AS path length', 'Origin', 'MED', 'eBGP before iBGP', 'Cost to the next hop', 'Router ID'] as const
/** The common core of the order; vendors add steps of their own (weight, own origin, age). MED counts only between paths from the same neighbouring AS. */
export function bestPath(paths: BgpPath[]): { steps: { name: (typeof BGP_STEPS)[number]; values: string[]; left: string[] }[]; best?: string; decided?: (typeof BGP_STEPS)[number] } {
  let left = paths, decided: (typeof BGP_STEPS)[number] | undefined
  const rate = (ps: BgpPath[], f: (p: BgpPath) => number) => { const m = Math.min(...ps.map(f)); return ps.filter((p) => f(p) === m) }
  const rules: [show: (p: BgpPath) => string, keep: (ps: BgpPath[]) => BgpPath[]][] = [
    [(p) => (p.reachable ? '✓' : '✗'), (ps) => ps.filter((p) => p.reachable)], [(p) => `${p.lp}`, (ps) => rate(ps, (p) => -p.lp)], [(p) => `${p.as.length}`, (ps) => rate(ps, (p) => p.as.length)], [(p) => p.origin, (ps) => rate(ps, (p) => 'ie?'.indexOf(p.origin))],
    [(p) => `${p.med}`, (ps) => ps.filter((p) => !ps.some((q) => q.as[0] === p.as[0] && q.med < p.med))], [(p) => (p.ebgp ? 'eBGP' : 'iBGP'), (ps) => rate(ps, (p) => (p.ebgp ? 0 : 1))], [(p) => `${p.cost}`, (ps) => rate(ps, (p) => p.cost)], [(p) => p.rid, (ps) => rate(ps, (p) => parseIp(p.rid)!)],
  ]
  const steps = rules.map(([show, keep], i) => { const before = left.length; if (left.length) left = keep(left); if (before > 1 && left.length === 1) decided ??= BGP_STEPS[i]; return { name: BGP_STEPS[i], values: paths.map(show), left: left.map((p) => p.id) } })
  return { steps, best: left[0]?.id, decided }
}

// ---- RPKI: origin validation (RFC 6811)
export interface Roa { prefix: string; max: number; as: number }
const cidr = (s: string) => { const m = /^([\d.]+)\/(\d{1,2})$/.exec(s.trim()), ip = m && parseIp(m[1]), len = m ? +m[2] : 33; return ip === null || ip === undefined || len > 32 ? null : { ip, len } }
const inside = (big: { ip: number; len: number }, small: { ip: number; len: number }) => small.len >= big.len && (big.len === 0 || small.ip >>> (32 - big.len) === big.ip >>> (32 - big.len))
export interface Validity { state: 'valid' | 'notfound' | 'error' | 'invalid'; why?: 'origin' | 'length' }
export function validate(roas: Roa[], prefix: string, as: number): Validity {
  const p = cidr(prefix), all = roas.map((r) => ({ ...r, net: cidr(r.prefix) }))
  if (!p || all.some((r) => !r.net || r.max < r.net.len || r.max > 32)) return { state: 'error' }
  const cover = all.filter((r) => inside(r.net!, p))
  if (!cover.length) return { state: 'notfound' }
  if (cover.some((r) => r.as === as && p.len <= r.max)) return { state: 'valid' }
  return { state: 'invalid', why: cover.some((r) => r.as === as) ? 'length' : 'origin' }
}

// ---- Interruption after a failure
export interface Outage { detect: 'link' | 'hello' | 'bfd'; dead: number; interval: number; mult: number; hops: number; prefixes: number; spare: boolean }
/** Milliseconds per phase. The values for linkdown, flooding per hop, waiting before SPF and writing one prefix are round example values. */
export function outage(o: Outage): { phases: [name: 'Detect' | 'Announce' | 'Calculate' | 'Install', ms: number][]; total: number; lost: number } {
  const detect = o.detect === 'link' ? 20 : o.detect === 'hello' ? o.dead * 1000 : o.interval * o.mult
  const phases: [name: 'Detect' | 'Announce' | 'Calculate' | 'Install', ms: number][] = o.spare ? [['Detect', detect], ['Announce', 0], ['Calculate', 0], ['Install', 10]] : [['Detect', detect], ['Announce', 10 * o.hops], ['Calculate', 60], ['Install', o.prefixes * 0.2]]
  const total = phases.reduce((a, p) => a + p[1], 0)
  return { phases, total, lost: Math.round(total / 20) }
}

// ---- Multicast trees
export const MCAST: Graph & { source: string; rp: string; hosts: string[] } = { title: '', source: 'R1', rp: 'R3', hosts: ['R4', 'R5', 'R6'],
  nodes: [['R1', 110, 130], ['R2', 300, 45], ['R3', 300, 215], ['R4', 500, 45], ['R5', 500, 215], ['R6', 690, 130]],
  edges: [{ a: 'R1', b: 'R2', cost: 1 }, { a: 'R1', b: 'R3', cost: 1 }, { a: 'R2', b: 'R4', cost: 1 }, { a: 'R3', b: 'R5', cost: 1 }, { a: 'R4', b: 'R5', cost: 1 }, { a: 'R4', b: 'R6', cost: 1 }] }
export type TreeKind = 'unicast' | 'shared' | 'source'
/** Copies per link (`from>to`), and for each receiver the number of links a packet crosses. */
export function mtree(kind: TreeKind, receivers: string[]): { copies: Map<string, number>; total: number; length: Record<string, number> } {
  const tree = (root: string) => spf(MCAST.edges, root).at(-1)!.fixed, hop = (w: string[]) => w.slice(1).map((x, i) => `${w[i]}>${x}`), copies = new Map<string, number>(), length: Record<string, number> = {}
  const head = kind === 'shared' ? hop(wayTo(tree(MCAST.source), MCAST.rp)) : [], from = tree(kind === 'shared' ? MCAST.rp : MCAST.source)
  const add = (l: string) => copies.set(l, kind === 'unicast' ? (copies.get(l) ?? 0) + 1 : 1)
  if (receivers.length) { head.forEach(add); for (const r of receivers) { const w = hop(wayTo(from, r)); w.forEach(add); length[r] = head.length + w.length } }
  return { copies, total: [...copies.values()].reduce((a, b) => a + b, 0), length }
}
