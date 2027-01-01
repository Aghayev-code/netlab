/** One packet, both sides of a NAT router. A small translation engine, so that the table, the two captures and the verdict always agree. */
export const PC = '192.168.50.11', PC2 = '192.168.50.12', NAS = '192.168.50.80', RT = '192.168.50.1', PUB = '203.0.113.2', WEB = '198.51.100.7', GUEST = '192.0.2.44'
export const NAT_CASES = ['surf', 'clash', 'stranger', 'publish', 'list', 'hairpin', 'hairfix'] as const
export type NatCase = (typeof NAT_CASES)[number]
export type Entry = { inner: string; outer: string; peer: string }
export type Side = 'in' | 'out'
export type Pass = { arrives: string; on: Side; leaves: string | null; to: Side | null; bypass?: boolean; table: Entry[] }
type Cfg = { list: boolean; dnat?: { port: number; to: string }; anySide?: boolean; snatHair?: boolean }
const host = (a: string) => a.split(':')[0], port = (a: string) => +a.split(':')[1]

export class Nat {
  table: Entry[] = []; passes: Pass[] = []
  cfg: Cfg
  constructor(cfg: Cfg) { this.cfg = cfg }
  free(want: number) { const used = (p: number) => this.table.some((e) => port(e.outer) === p); let p = want; if (used(p)) for (p = 1024; used(p); p++); return p }
  private note(src: string, dst: string, on: Side, out: [string, string] | null, to: Side | null) { this.passes.push({ arrives: `${src} → ${dst}`, on, leaves: out && `${out[0]} → ${out[1]}`, to, table: this.table.map((e) => ({ ...e })) }); return out }
  fromInside(src: string, dst: string) {
    const { dnat, anySide, snatHair, list } = this.cfg
    // a reply that belongs to an entry made by an earlier packet
    const hair = this.table.find((e) => e.inner === src && e.outer === dst)
    if (hair) return this.note(src, dst, 'in', [`${PUB}:${dnat!.port}`, hair.peer], 'in')
    const back = this.table.find((e) => e.inner === src && e.peer === dst)
    if (back) return this.note(src, dst, 'in', [back.outer, dst], 'out')
    if (host(dst) === PUB) {
      if (!dnat || !anySide || port(dst) !== dnat.port) return this.note(src, dst, 'in', null, null)
      const as = snatHair ? `${RT}:${port(src)}` : src
      this.table.push({ inner: dnat.to, outer: snatHair ? as : dst, peer: src })
      return this.note(src, dst, 'in', [as, dnat.to], 'in')
    }
    if (!list) return this.note(src, dst, 'in', [src, dst], 'out')
    const outer = `${PUB}:${this.free(port(src))}`; this.table.push({ inner: src, outer, peer: dst })
    return this.note(src, dst, 'in', [outer, dst], 'out')
  }
  fromOutside(src: string, dst: string) {
    const e = this.table.find((x) => x.outer === dst && x.peer === src), { dnat } = this.cfg
    if (e) return this.note(src, dst, 'out', [src, e.inner], 'in')
    if (dnat && dst === `${PUB}:${dnat.port}`) { this.table.push({ inner: dnat.to, outer: dst, peer: src }); return this.note(src, dst, 'out', [src, dnat.to], 'in') }
    return this.note(src, dst, 'out', null, null)
  }
  /** Two hosts in the same network talk past the router. */
  direct(src: string, dst: string) { this.passes.push({ arrives: `${src} → ${dst}`, on: 'in', leaves: null, to: null, bypass: true, table: this.table.map((e) => ({ ...e })) }) }
}
export function natCase(c: NatCase): { passes: Pass[]; works: boolean } {
  const n = new Nat({ list: c !== 'list', dnat: ['publish', 'hairpin', 'hairfix'].includes(c) ? { port: 8443, to: `${NAS}:80` } : undefined, anySide: c === 'hairpin' || c === 'hairfix', snatHair: c === 'hairfix' })
  const reply = (o: [string, string] | null) => o && n.fromOutside(o[1], o[0])
  if (c === 'surf') { reply(n.fromInside(`${PC}:50000`, `${WEB}:80`)); return { passes: n.passes, works: true } }
  if (c === 'clash') { const a = n.fromInside(`${PC}:50000`, `${WEB}:80`), b = n.fromInside(`${PC2}:50000`, `${WEB}:80`); reply(b); reply(a); return { passes: n.passes, works: true } }
  if (c === 'stranger') { n.fromOutside(`${GUEST}:41000`, `${PUB}:3389`); return { passes: n.passes, works: false } }
  if (c === 'publish') { const o = n.fromOutside(`${GUEST}:41000`, `${PUB}:8443`)!; n.fromInside(o[1], o[0]); return { passes: n.passes, works: true } }
  if (c === 'list') { n.fromInside(`${PC}:50000`, `${WEB}:80`); return { passes: n.passes, works: false } }
  const o = n.fromInside(`${PC}:50000`, `${PUB}:8443`)!
  if (c === 'hairpin') { n.direct(o[1], o[0]); return { passes: n.passes, works: false } }
  n.fromInside(o[1], o[0]); return { passes: n.passes, works: true }
}

/** Two people behind NAT. Mapping: which outside port a destination gets. Filtering: who may come back in through it (both as in RFC 4787). */
export type Mapping = 'same' | 'each'
export type Filtering = 'any' | 'host' | 'port'
export type Box = { map: Mapping; filter: Filtering }
export type Try = { from: 0 | 1; src: string; dst: string; passed: boolean }
const STUN = '192.0.2.10:3478'
export function punch(boxes: [Box, Box]): { seen: [string, string]; tries: Try[]; direct: boolean } {
  const ip = ['203.0.113.9', '198.51.100.4'], base = [40100, 51200], maps = [new Map<string, number>(), new Map<string, number>()], sent = new Set<string>()
  const send = (i: 0 | 1, dst: string) => { const key = boxes[i].map === 'same' ? '*' : dst; if (!maps[i].has(key)) maps[i].set(key, base[i] + maps[i].size); const src = `${ip[i]}:${maps[i].get(key)}`; sent.add(`${src} ${dst}`).add(`${src} ${host(dst)}`); return src }
  const enters = (i: 0 | 1, at: string, src: string) => [...maps[i].values()].some((p) => at === `${ip[i]}:${p}`) && (boxes[i].filter === 'any' || sent.has(`${at} ${boxes[i].filter === 'host' ? host(src) : src}`))
  const seen: [string, string] = [send(0, STUN), send(1, STUN)], knows: [string, string] = [seen[1], seen[0]], got = [false, false], tries: Try[] = []
  for (let round = 0; round < 3 && !(got[0] && got[1]); round++) for (const i of [0, 1] as const) {
    const o = i ? 0 : 1, src = send(i, knows[i]), passed = enters(o, knows[i], src)
    tries.push({ from: i, src, dst: knows[i], passed })
    if (passed) { got[o] = true; knows[o] = src } // the other side answers where the packet really came from
  }
  return { seen, tries, direct: got[0] && got[1] }
}
