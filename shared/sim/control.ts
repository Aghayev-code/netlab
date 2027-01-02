/** Converged results of control protocols. No hello packets and no timers: the simulator computes what the protocol would settle on. */
import { sameSubnet, parseIp } from '../ip.ts'
import { inVlanList, isBridge, isRouter } from './build.ts'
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

// ---- who else is in the same layer 2 segment (across switches, hubs and access points)
export function onSegment(net: Net, d: Device, i: Iface): { dev: Device; iface: Iface }[] {
  const out: { dev: Device; iface: Iface }[] = [], seen = new Set<string>(), first = net.linkState(d, i)
  if (!first.up) return out
  const queue: { dev: Device; iface: Iface; tag?: number }[] = [{ dev: first.peer!, iface: first.peerIf!, tag: i.parent ? i.vlan : undefined }]
  for (let q = queue.shift(); q; q = queue.shift()) {
    const { dev, iface, tag } = q
    if (dev.type !== 'hub' && !isBridge(dev)) {
      const mine = tag === undefined ? iface : dev.ifaces.find((x) => x.parent === iface.id && x.vlan === tag && x.up)
      if (mine && !(dev === d && mine === i)) out.push({ dev, iface: mine })
      continue
    }
    const trunk = iface.mode === 'trunk', vlan = dev.type === 'hub' ? tag ?? 0 : trunk ? tag ?? iface.native ?? 1 : iface.vlan ?? 1, key = `${dev.id}|${vlan}`
    if (dev.type !== 'hub' && (net.stp.blocked.has(`${dev.id}|${iface.id}`) || (trunk ? !inVlanList(iface.allowed, vlan) : tag !== undefined && tag !== vlan))) continue
    if (seen.has(key)) continue
    seen.add(key)
    for (const p of dev.ifaces) {
      const s = p === iface ? undefined : net.linkState(dev, p)
      if (!s?.up || (iface.isolated && p.isolated) || net.stp.blocked.has(`${dev.id}|${p.id}`)) continue
      if (dev.type === 'hub') { queue.push({ dev: s.peer!, iface: s.peerIf!, tag }); continue }
      if (p.mode === 'trunk' ? inVlanList(p.allowed, vlan) : (p.vlan ?? 1) === vlan) queue.push({ dev: s.peer!, iface: s.peerIf!, tag: p.mode === 'trunk' && vlan !== (p.native ?? 1) ? vlan : undefined })
    }
  }
  return out
}

// ---- OSPF: neighbours must share a segment, a subnet, an area and the MTU
/** Area of this interface, or null if no network statement covers it. */
export function ospfArea(net: Net, d: Device, i: Iface): number | null {
  const a = net.addr(d, i), list = d.ospf?.networks; if (!list) return i.area ?? 0
  const hit = a && list.find((n) => ((parseIp(a.ip)! ^ parseIp(n.net)!) & ~parseIp(n.wild)!) === 0)
  return hit ? hit.area : null
}
export interface OspfNeighbor { peer: Device; iface: Iface; ip: string }
export function ospfNeighbors(net: Net, d: Device): OspfNeighbor[] {
  if (!d.ospf) return []
  return d.ifaces.flatMap((i) => {
    const a = net.addr(d, i)
    const area = ospfArea(net, d, i); if (!a || i.passive || area === null) return []
    return onSegment(net, d, i).flatMap(({ dev, iface }) => {
      const b = isRouter(dev) && dev !== d && dev.ospf && !iface.passive ? net.addr(dev, iface) : null
      return b && b.prefix === a.prefix && b.ip !== a.ip && sameSubnet(parseIp(a.ip)!, parseIp(b.ip)!, a.prefix) && area === ospfArea(net, dev, iface) && (i.mtu ?? 1500) === (iface.mtu ?? 1500) ? [{ peer: dev, iface: i, ip: b.ip }] : []
    })
  })
}
/** A default route is only announced while the router can use its own static one. */
const usableDefault = (net: Net, r: Device) => !!r.routes?.some((x) => { if (x.dest !== '0.0.0.0/0') return false; const nh = parseIp(x.nextHop); return x.nextHop === 'null0' || (nh !== null && net.connectedOf(r).some((c) => sameSubnet(nh, c.net, c.prefix))) })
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
      for (const x of net.connectedOf(r)) if (ospfArea(net, r, x.iface) !== null) offer(x.dest, x.net, x.prefix, c + (x.iface.cost ?? 1))
      if (r.ospf!.originate && usableDefault(net, r)) offer('0.0.0.0/0', 0, 0, c + 1)
    }
    out.set(src.id, [...best.values()])
  }
  return out
}
