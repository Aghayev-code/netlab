/** Models behind the figures of module 9: one spanning tree, a learning table, bundles and their hash, MST regions, the protection chain of an access switch. */

// ---- Spanning Tree for the small networks of the figure. No parallel links, so the bridge ID always breaks a tie.
export interface StpNet { title: string; sw: [id: string, x: number, y: number][]; age: string[]; links: [a: string, b: string, cost: number][] }
/** `age`: from the lowest to the highest MAC address. */
export const STP_NETS: Record<string, StpNet> = {
  campus: { title: 'Two cores, three floors', sw: [['CORE1', 260, 50], ['CORE2', 540, 50], ['ACC1', 110, 210], ['ACC2', 400, 210], ['ACC3', 690, 210]], age: ['ACC2', 'ACC1', 'ACC3', 'CORE1', 'CORE2'],
    links: [['CORE1', 'CORE2', 2], ['CORE1', 'ACC1', 4], ['CORE1', 'ACC2', 4], ['CORE1', 'ACC3', 4], ['CORE2', 'ACC1', 4], ['CORE2', 'ACC2', 4], ['CORE2', 'ACC3', 4]] },
  triangle: { title: 'Three switches', sw: [['S1', 400, 50], ['S2', 180, 210], ['S3', 620, 210]], age: ['S1', 'S2', 'S3'], links: [['S1', 'S2', 4], ['S1', 'S3', 4], ['S2', 'S3', 4]] },
  mixed: { title: 'Five switches, two speeds', sw: [['S1', 120, 60], ['S2', 400, 60], ['S3', 120, 210], ['S4', 400, 210], ['S5', 680, 130]], age: ['S1', 'S2', 'S3', 'S4', 'S5'],
    links: [['S1', 'S2', 4], ['S1', 'S3', 19], ['S2', 'S4', 4], ['S3', 'S4', 4], ['S2', 'S5', 19], ['S4', 'S5', 19]] },
}
export type Role = 'root' | 'designated' | 'blocked'
export interface Tree { root: string; cost: Record<string, number>; rootPort: Record<string, string | undefined>; role: (sw: string, towards: string) => Role | undefined; blocked: [sw: string, towards: string][]; lost: string[] }
export function tree(net: StpNet, first = '', cut = ''): Tree {
  const order = first ? [first, ...net.age.filter((x) => x !== first)] : net.age, rank = (s: string) => order.indexOf(s), root = order[0]
  const links = net.links.filter(([a, b]) => `${a}–${b}` !== cut), peers = (s: string) => links.flatMap(([a, b, c]) => (a === s ? [{ p: b, c }] : b === s ? [{ p: a, c }] : []))
  const cost: Record<string, number> = { [root]: 0 }
  for (const _ of net.sw) for (const [s] of net.sw) for (const { p, c } of peers(s)) if (cost[p] !== undefined && cost[p] + c < (cost[s] ?? Infinity)) cost[s] = cost[p] + c
  const rootPort = Object.fromEntries(net.sw.map(([s]) => [s, s === root || cost[s] === undefined ? undefined : peers(s).sort((x, y) => cost[x.p] + x.c - cost[y.p] - y.c || rank(x.p) - rank(y.p))[0].p]))
  const role = (s: string, t: string): Role | undefined => (!peers(s).some((x) => x.p === t) || cost[s] === undefined ? undefined : rootPort[s] === t ? 'root' : rootPort[t] === s || (cost[s] - cost[t] || rank(s) - rank(t)) < 0 ? 'designated' : 'blocked')
  return { root, cost, rootPort, role, blocked: links.flatMap(([a, b]) => ([[a, b], [b, a]] as [string, string][]).filter(([s, t]) => role(s, t) === 'blocked')), lost: net.sw.map(([s]) => s).filter((s) => cost[s] === undefined) }
}

// ---- a switch that learns
export interface Learner { at: Record<string, number>; table: Record<string, number> }
export const startLearner = (): Learner => ({ at: { A: 1, B: 2, C: 3, D: 4 }, table: {} })
export interface Sent { from: string; to: string; ports: number[]; how: 'flood' | 'one' | 'same'; arrived: boolean; learned: 'new' | 'moved' | 'known' }
export const PORT_COUNT = 5
export function send(s: Learner, from: string, to: string): { next: Learner; sent: Sent } {
  const port = s.at[from], was = s.table[from], table = { ...s.table, [from]: port }, known = to === 'all' ? undefined : table[to]
  const used = Object.values(s.at), ports = known === undefined ? used.filter((p) => p !== port).sort() : known === port ? [] : [known]
  return { next: { ...s, table }, sent: { from, to, ports, how: known === undefined ? 'flood' : known === port ? 'same' : 'one', arrived: to === 'all' || ports.includes(s.at[to]), learned: was === undefined ? 'new' : was === port ? 'known' : 'moved' } }
}

// ---- which cable of a bundle does a conversation use?
export interface Flow { name: string; src: number; dst: number; sport: number; dport: number; want: number }
export const TRAFFIC: Record<string, Flow[]> = {
  office: Array.from({ length: 8 }, (_, i) => ({ name: `10.1.20.${11 + i}`, src: 11 + i, dst: 5, sport: 50000 + i * 37, dport: 443, want: 400 })),
  streams: [50001, 50002, 50004, 50006, 50007, 50010, 50013, 50016].map((p) => ({ name: `10.1.30.5:${p}`, src: 5, dst: 9, sport: p, dport: 445, want: 400 })),
  single: [{ name: '10.1.30.5:50001', src: 5, dst: 9, sport: 50001, dport: 445, want: 4000 }],
}
export type HashKind = 'mac' | 'ip' | 'port'
export const member = (f: Flow, h: HashKind, n: number) => (h === 'mac' ? 2 : h === 'ip' ? f.src ^ f.dst : f.src ^ f.dst ^ f.sport ^ f.dport) % n
export function spread(kind: string, h: HashKind, n: number) {
  const links = Array.from({ length: n }, (_, i) => { const flows = TRAFFIC[kind].filter((f) => member(f, h, n) === i), want = flows.reduce((a, f) => a + f.want, 0); return { flows, want, got: Math.min(1000, want) } })
  return { links, total: links.reduce((a, l) => a + l.got, 0), want: TRAFFIC[kind].reduce((a, f) => a + f.want, 0) }
}

// ---- do both ends agree on a bundle?
export type Mode = 'active' | 'passive' | 'on' | 'off'
export type Bundle = 'up' | 'partly' | 'unchecked' | 'single' | 'loop'
export function bundle(a: Mode, b: Mode, wrongCable = false): Bundle {
  if (a === 'on' || b === 'on') return a === b && !wrongCable ? 'unchecked' : 'loop'
  const lacp = a !== 'off' && b !== 'off' && (a === 'active' || b === 'active')
  return !lacp ? 'single' : wrongCable ? 'partly' : 'up'
}

// ---- MST: three switches in a ring belong together only if all three values are equal
export interface MstConf { name: string; rev: number; map: 'all' | 'gap' }
export function regions(c: MstConf[]): number[][] {
  const out: number[][] = []
  c.forEach((x, i) => { const r = out.find((g) => { const y = c[g[0]]; return y.name === x.name && y.rev === x.rev && y.map === x.map }); if (r) r.push(i); else out.push([i]) })
  return out
}

// ---- snooping, ARP inspection and source guard share one table
export interface Guard { trust: boolean; snoop: boolean; arp: boolean; src: boolean; manual: boolean }
export const GUARD_EVENTS = ['lease', 'rogue', 'pc', 'printer', 'gateway', 'spoof', 'forged'] as const
export type GuardEvent = (typeof GUARD_EVENTS)[number]
export function guard(g: Guard): { id: GuardEvent; pass: boolean; good: boolean }[] {
  const bound = g.snoop && g.trust, checked = g.arp || g.src
  const pass: Record<GuardEvent, boolean> = { lease: !g.snoop || g.trust, rogue: !g.snoop, pc: (!checked || bound) && (!g.snoop || g.trust), printer: !checked || g.manual, gateway: !g.arp || g.trust, spoof: !g.arp, forged: !g.src }
  return GUARD_EVENTS.map((id) => ({ id, pass: pass[id], good: pass[id] !== ['rogue', 'spoof', 'forged'].includes(id) }))
}
