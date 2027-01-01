/** Speed, duplex and error counters of a copper link. A model: the counters follow from the present settings and stand for one hour at normal load. */
import type { Net } from './engine.ts'
import type { Device, Iface, Phy } from './types.ts'

export interface PhyEnd { speed: 10 | 100 | 1000; duplex: 'full' | 'half'; auto: boolean; crc: number; runts: number; collisions: number; late: number }
const SET: Record<Phy, { speed: 10 | 100; duplex: 'full' | 'half' }> = { '100full': { speed: 100, duplex: 'full' }, '100half': { speed: 100, duplex: 'half' }, '10half': { speed: 10, duplex: 'half' } }
export const PHYS = Object.keys(SET) as Phy[]
/** Two ports with different fixed speeds never get a link. */
export const speedsDiffer = (a: Iface, b: Iface) => !!a.phy && !!b.phy && SET[a.phy].speed !== SET[b.phy].speed

/** The mode of this end of the link, as auto-negotiation and parallel detection produce it, and what the port counts. */
export function phyOf(net: Net, d: Device, i: Iface): PhyEnd | null {
  const s = net.linkState(d, i); if (!s.up || !s.peerIf || i.radio || s.peerIf.radio) return null
  const p = s.peerIf, top = [i, p].some((x) => x.id.startsWith('fa')) ? 100 : 1000, l = net.linkOf(d.id, i.parent ?? i.id)!, zero = { crc: 0, runts: 0, collisions: 0, late: 0 }
  const mode = (me: Iface, other: Iface) => (me.phy ? SET[me.phy] : other.phy ? { speed: SET[other.phy].speed, duplex: 'half' as const } : { speed: top as 100 | 1000, duplex: 'full' as const }) // parallel detection finds the speed only, and the standard prescribes half duplex
  const me = mode(i, p), you = mode(p, i), noisy = l.noise !== undefined && (l.noise === 'a') === (l.a[0] === d.id)
  const c = me.duplex === 'half' ? (you.duplex === 'full' ? { collisions: 1843, late: 1841 } : { collisions: 5310 }) : you.duplex === 'half' ? { crc: 1902, runts: 308 } : {}
  const e = { ...zero, ...c }; if (noisy) e.crc += 48112
  return { ...me, auto: !i.phy, ...e }
}

/** What iperf3 would roughly report for the slowest link of a path, in Mbit/s, with retransmitted segments. */
export function rateOf(e: PhyEnd, other: PhyEnd): { mbit: number; retr: number } {
  const base = e.speed === 1000 ? 941 : e.duplex === 'half' && other.duplex === 'half' ? e.speed * 0.68 : e.speed * 0.941
  return e.duplex !== other.duplex ? { mbit: e.speed * 0.039, retr: 412 } : e.crc + other.crc > 0 ? { mbit: base * 0.34, retr: 188 } : { mbit: base, retr: 0 }
}
export function iperf(net: Net, from: string, ip: string): { ok: boolean; reason: string; mbit: number; retr: number } {
  const r = net.ping(from, ip); let out = { mbit: 941, retr: 0 }
  if (!r.ok) return { ok: false, reason: r.reason, ...out }
  for (const id of new Set(r.trace.filter((x) => x.kind === 'hop' && x.frame?.ip?.icmp).map((x) => x.link!))) {
    const l = net.topo.links.find((x) => x.id === id)!, [a, b] = [l.a, l.b].map(([d, i]) => { const dev = net.device(d)!; return phyOf(net, dev, dev.ifaces.find((x) => x.id === i)!) })
    if (a && b) { const x = rateOf(a, b); if (x.mbit < out.mbit) out = x }
  }
  return { ok: true, reason: '', ...out }
}
