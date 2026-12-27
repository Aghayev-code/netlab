/** Converged results of control protocols. No hello packets and no timers: the simulator computes what the protocol would settle on. */
import { sameSubnet, parseIp } from '../ip.ts'
import { isRouter } from './build.ts'
import type { Net, RouteEntry } from './engine.ts'
import type { Device, Iface } from './types.ts'

// ---- Spanning Tree (one common tree for all VLANs)
export type StpRole = 'root' | 'designated' | 'blocked'
export interface StpTree { root?: string; blocked: Set<string>; info: Map<string, { cost: number; rootPort?: string; ports: Map<string, { role: StpRole; cost: number }> }> }
const STP_COST = 19

export function stpTree(net: Net): StpTree {
  const tree: StpTree = { blocked: new Set(), info: new Map() }
  const sw = net.topo.devices.filter((d) => d.type === 'switch' && d.stp !== undefined)
  if (!sw.length) return tree
  const less = (a: Device, b: Device) => a.stp! - b.stp! || a.ifaces[0].mac.localeCompare(b.ifaces[0].mac), num = (d: Device, i: string) => d.ifaces.findIndex((x) => x.id === i)
  const root = [...sw].sort(less)[0]
  tree.root = root.id
  const peers = (d: Device) => d.ifaces.flatMap((i) => { const s = net.linkState(d, i); return s.up && s.peer!.type === 'switch' && s.peer!.stp !== undefined ? [{ i, peer: s.peer!, pi: s.peerIf! }] : [] })
  const cost = new Map<string, number>([[root.id, 0]])
  for (let n = 0; n < sw.length; n++) for (const d of sw) for (const p of peers(d)) { const c = cost.get(p.peer.id); if (c !== undefined && c + (p.i.cost ?? STP_COST) < (cost.get(d.id) ?? Infinity)) cost.set(d.id, c + (p.i.cost ?? STP_COST)) }
  for (const d of sw) {
    if (!cost.has(d.id)) { cost.set(d.id, 0) } // a separate island elects its own root; kept simple: treated as loop-free
    const best = d === root ? undefined : peers(d).filter((p) => cost.has(p.peer.id)).sort((a, b) => cost.get(a.peer.id)! + (a.i.cost ?? STP_COST) - cost.get(b.peer.id)! - (b.i.cost ?? STP_COST) || less(a.peer, b.peer) || num(a.peer, a.pi.id) - num(b.peer, b.pi.id))[0]
    tree.info.set(d.id, { cost: cost.get(d.id)!, rootPort: best?.i.id, ports: new Map() })
  }
  for (const d of sw) {
    const me = tree.info.get(d.id)!
    for (const i of d.ifaces) {
      if (!net.linkState(d, i).up) continue
      const p = peers(d).find((x) => x.i.id === i.id)
      const wins = !p || (cost.get(d.id)! - cost.get(p.peer.id)! || less(d, p.peer)) < 0
      const role: StpRole = me.rootPort === i.id ? 'root' : wins ? 'designated' : 'blocked'
      me.ports.set(i.id, { role, cost: i.cost ?? STP_COST })
      if (role === 'blocked') tree.blocked.add(`${d.id}|${i.id}`)
    }
  }
  return tree
}

// ---- OSPF: neighbours must share a cable, a subnet and an area
export interface OspfNeighbor { peer: Device; iface: Iface; ip: string }
export function ospfNeighbors(net: Net, d: Device): OspfNeighbor[] {
  if (!d.ospf) return []
  return d.ifaces.flatMap((i) => {
    const s = net.linkState(d, i), a = net.addr(d, i)
    if (!s.up || !a || i.passive || i.parent || !isRouter(s.peer!) || !s.peer!.ospf || s.peerIf!.passive) return []
    const b = net.addr(s.peer!, s.peerIf!)
    return b && b.prefix === a.prefix && sameSubnet(parseIp(a.ip)!, parseIp(b.ip)!, a.prefix) && (i.area ?? 0) === (s.peerIf!.area ?? 0) && (i.mtu ?? 1500) === (s.peerIf!.mtu ?? 1500) ? [{ peer: s.peer!, iface: i, ip: b.ip }] : []
  })
}
export function ospfRoutes(net: Net): Map<string, RouteEntry[]> {
  const all = net.topo.devices.filter((d) => isRouter(d) && d.ospf), nb = new Map(all.map((d) => [d.id, ospfNeighbors(net, d)])), out = new Map<string, RouteEntry[]>()
  for (const src of all) {
    const dist = new Map<string, { c: number; via?: OspfNeighbor }>([[src.id, { c: 0 }]]), open = new Set([src.id]), done = new Set<string>()
    while (open.size) {
      const u = [...open].sort((a, b) => dist.get(a)!.c - dist.get(b)!.c)[0], du = dist.get(u)!
      open.delete(u); done.add(u)
      for (const n of nb.get(u) ?? []) { const c = du.c + (n.iface.cost ?? 1); if (!done.has(n.peer.id) && c < (dist.get(n.peer.id)?.c ?? Infinity)) { dist.set(n.peer.id, { c, via: du.via ?? n }); open.add(n.peer.id) } }
    }
    const best = new Map<string, RouteEntry>()
    for (const [id, { c, via }] of dist) {
      if (!via) continue
      const r = net.device(id)!, offer = (dest: string, n: number, prefix: number, metric: number) => { if (metric < (best.get(dest)?.metric ?? Infinity)) best.set(dest, { dest, net: n, prefix, nextHop: via.ip, iface: via.iface, source: 'O', metric }) }
      for (const x of net.connectedOf(r)) offer(x.dest, x.net, x.prefix, c + (x.iface.cost ?? 1))
      if (r.ospf!.originate && r.routes?.some((x) => x.dest === '0.0.0.0/0')) offer('0.0.0.0/0', 0, 0, c + 1)
    }
    out.set(src.id, [...best.values()])
  }
  return out
}
