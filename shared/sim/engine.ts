/**
 * Deterministic educational network simulator.
 *
 * It models link state, hubs, VLAN-aware learning switches, access points, ARP, IPv4 forwarding with longest-prefix
 * match, TTL, MTU, ICMP errors, DHCP with relay, DNS, a one-shot TCP exchange, a stateful firewall, NAT/PAT, router
 * sub-interfaces, and the converged result of Spanning Tree and OSPF. It is NOT an emulator: there is no timing, no
 * protocol convergence and no real operating system behind it. The same code runs in the browser
 * (what the learner sees) and on the server (what a lab submission is graded against).
 */
import { speedsDiffer } from './phy.ts'
import { fmtIp, networkOf, parseCidr, parseIp, sameSubnet, notAHost } from '../ip.ts'
import { isBridge, isHost, isRouter, inVlanList } from './build.ts'
import { ospfRoutes, stpTree, type StpTree } from './control.ts'
import { cidr6, isV6, sameNet6, Six } from './six.ts'
import { parse6 } from '../ip6.ts'
import type { AclRule, AppData, Device, Frame, Iface, IpPacket, OpResult, Topology, TraceStep } from './types.ts'

export const BROADCAST = 'FF:FF:FF:FF:FF:FF'
const MAX_EVENTS = 4000
interface Lease { ip: string; prefix: number; gateway?: string; dns?: string; server?: string }
interface QueueItem { dev: Device; iface: Iface; frame: Frame; t: number }
interface Pending { dev: Device; iface: Iface; nextHop: string; pkt: IpPacket; t: number }
export interface RouteEntry { dest: string; net: number; prefix: number; nextHop?: string; iface: Iface; source: 'C' | 'S' | 'O'; metric?: number; distance?: number }
const NULL0: Iface = { id: 'Null0', mac: '', up: true }
const vmac = (ip: string) => `00:00:5E:00:01:${(parseIp(ip)! & 255).toString(16).padStart(2, '0').toUpperCase()}`
export interface NatEntry { dev: string; proto: string; inside: string; global: string; remote: string; port?: number; gport?: number }

/** Index of the first rule that matches; -1 means that only the implicit deny is left. */
export const firstRule = (acl: AclRule[] | undefined, proto: string, src: number, dst: number, port?: number) => {
  const within = (ip: number, r: string) => { if (r === 'any') return true; const c = parseCidr(r.includes('/') ? r : `${r}/32`); return !!c && sameSubnet(ip, c.ip, c.prefix) }
  return (acl ?? []).findIndex((r) => (r.proto === 'any' || r.proto.toUpperCase() === proto.toUpperCase()) && within(src, r.src) && within(dst, r.dst) && (r.port === undefined || r.port === port))
}
export class Net {
  readonly topo: Topology
  private byId = new Map<string, Device>()
  mac = new Map<string, Map<string, { iface: string; vlan: number; mac: string }>>()
  arp = new Map<string, Map<string, string>>()
  leases = new Map<string, Lease>()
  private handed = new Map<string, Map<string, string>>() // server → ip → client mac
  private flows = new Set<string>()
  private queue: QueueItem[] = []
  private pending: Pending[] = []
  private seen = new Map<string, number>()
  /** What reached an application or the ICMP layer; shared with the IPv6 part. */
  inbox: { dev: string; pkt: IpPacket; t: number }[] = []
  private trace: TraceStep[] = []
  private uid = 1
  private now = 0
  private seq = 1
  private events = 0
  loopDetected = false
  nat: NatEntry[] = []
  readonly six = new Six(this)
  readonly stp: StpTree
  private ospf?: Map<string, RouteEntry[]>

  constructor(topo: Topology) {
    this.topo = topo
    for (const d of topo.devices) { this.byId.set(d.id, d); this.mac.set(d.id, new Map()); this.arp.set(d.id, new Map()) }
    this.stp = stpTree(this)
    for (const d of topo.devices) if (isHost(d) && d.dhcp) this.dhcp(d.id)
    for (const d of topo.devices) if (isHost(d) && d.v6?.auto) { this.begin(); this.six.solicit(d); this.drain() }
    this.trace = []
  }

  device(id: string): Device | undefined { return this.byId.get(id) }
  find(ref: string): Device | undefined { return this.byId.get(ref) ?? this.topo.devices.find((d) => d.name === ref) }

  // ---------------------------------------------------------------- addressing

  addr(d: Device, i: Iface = d.ifaces[0]): { ip: string; prefix: number } | null {
    if (isHost(d) && d.dhcp) { const l = this.leases.get(d.id); return l ? { ip: l.ip, prefix: l.prefix } : null }
    const n = i.prefix === undefined ? null : parseIp(i.ip) // like a real system, an interface refuses a network or broadcast address
    return n !== null && !notAHost(n, i.prefix!) ? { ip: fmtIp(n), prefix: i.prefix! } : null
  }
  gatewayOf(d: Device) { return d.dhcp ? this.leases.get(d.id)?.gateway : d.gateway }
  /** A name server entered by hand wins over the one from DHCP, as on a real computer. */
  dnsOf(d: Device) { return d.dns ?? (d.dhcp ? this.leases.get(d.id)?.dns : undefined) }
  owns(d: Device, ip: string): boolean { return ip.includes(':') ? this.six.owns(d, ip) : d.ifaces.some((i) => this.addr(d, i)?.ip === ip || this.vrrpActive(d, i) === ip) }
  vrrpPriority(d: Device, i: Iface) { const tr = i.vrrp?.track && d.ifaces.find((x) => x.id === i.vrrp!.track); return (i.vrrp?.priority ?? 0) - (tr && !this.linkState(d, tr).up ? 30 : 0) }
  /** The virtual address this interface currently answers for. The router with the highest priority wins, then the higher address. */
  vrrpActive(d: Device, i: Iface): string | undefined {
    if (!i.vrrp || !this.addr(d, i) || !this.linkState(d, i).up) return undefined
    const mine = this.vrrpPriority(d, i), rank = (x: Iface) => parseIp(x.ip ?? '0.0.0.0')!
    const better = this.topo.devices.some((o) => isRouter(o) && o.ifaces.some((x) => x !== i && x.vrrp?.ip === i.vrrp!.ip && this.addr(o, x) && this.linkState(o, x).up && (this.vrrpPriority(o, x) > mine || (this.vrrpPriority(o, x) === mine && rank(x) > rank(i)))))
    return better ? undefined : i.vrrp.ip
  }

  linkOf(dev: string, iface: string) { return this.topo.links.find((l) => (l.a[0] === dev && l.a[1] === iface) || (l.b[0] === dev && l.b[1] === iface)) }
  /** Is the link usable, and if not, why? */
  linkState(dev: Device, iface: Iface): { up: boolean; why?: string; peer?: Device; peerIf?: Iface; link?: string } {
    const port = iface.parent ?? iface.id, l = this.linkOf(dev.id, port)
    if (iface.parent && !dev.ifaces.find((x) => x.id === port)?.up) return { up: false, why: `${dev.name} ${port} is administratively down` }
    if (!l) return { up: false, why: 'nothing is connected to this port' }
    const [pd, pi] = l.a[0] === dev.id && l.a[1] === port ? l.b : l.a
    const peer = this.byId.get(pd), peerIf = peer?.ifaces.find((x) => x.id === pi)
    if (!peer || !peerIf) return { up: false, why: 'the far end is missing' }
    if (!iface.up) return { up: false, why: `${dev.name} ${iface.id} is administratively down`, peer, peerIf, link: l.id }
    if (!peerIf.up) return { up: false, why: `${peer.name} ${peerIf.id} is down`, peer, peerIf, link: l.id }
    if (speedsDiffer(iface, peerIf)) return { up: false, why: 'the two ports are set to different speeds', peer, peerIf, link: l.id }
    if (iface.radio || peerIf.radio) {
      const a = dev.wifi, b = peer.wifi
      if (!a || !b || a.ssid !== b.ssid) return { up: false, why: 'the Wi-Fi network names (SSID) do not match', peer, peerIf, link: l.id }
      if (a.key !== b.key) return { up: false, why: 'the Wi-Fi passphrases do not match', peer, peerIf, link: l.id }
    }
    return { up: true, peer, peerIf, link: l.id }
  }

  routes(d: Device): RouteEntry[] {
    const out: RouteEntry[] = []
    for (const i of d.ifaces) {
      const a = this.addr(d, i)
      if (a && this.linkState(d, i).up) { const n = networkOf(parseIp(a.ip)!, a.prefix); out.push({ dest: `${fmtIp(n)}/${a.prefix}`, net: n, prefix: a.prefix, iface: i, source: 'C' }) }
    }
    const statics = isHost(d) ? (this.gatewayOf(d) ? [{ dest: '0.0.0.0/0', nextHop: this.gatewayOf(d)! }] : []) : (d.routes ?? [])
    const connected = [...out]
    for (const r of statics) {
      const c = parseCidr(r.dest), nh = parseIp(r.nextHop), distance = ('distance' in r ? (r.distance as number | undefined) : undefined) ?? 1
      if (c && r.nextHop === 'null0') out.push({ dest: `${fmtIp(networkOf(c.ip, c.prefix))}/${c.prefix}`, net: networkOf(c.ip, c.prefix), prefix: c.prefix, nextHop: 'null0', iface: NULL0, source: 'S', distance })
      if (!c || nh === null) continue
      const via = connected.find((x) => sameSubnet(nh, x.net, x.prefix)) // a route is only usable if its next hop is directly reachable
      if (via) out.push({ dest: `${fmtIp(networkOf(c.ip, c.prefix))}/${c.prefix}`, net: networkOf(c.ip, c.prefix), prefix: c.prefix, nextHop: r.nextHop, iface: via.iface, source: 'S', distance })
    }
    if (d.ospf) { this.ospf ??= ospfRoutes(this); for (const r of this.ospf.get(d.id) ?? []) out.push({ ...r, distance: 110 }) }
    // per destination only the source with the lowest administrative distance enters the table
    return out.filter((r) => !out.some((x) => x.dest === r.dest && (x.distance ?? 0) < (r.distance ?? 0))).sort((a, b) => b.prefix - a.prefix || a.net - b.net)
  }
  connectedOf(d: Device): RouteEntry[] { return d.ifaces.flatMap((i): RouteEntry[] => { const a = this.addr(d, i); if (!a || !this.linkState(d, i).up) return []; const n = networkOf(parseIp(a.ip)!, a.prefix); return [{ dest: `${fmtIp(n)}/${a.prefix}`, net: n, prefix: a.prefix, iface: i, source: 'C' }] }) }
  lookup(d: Device, dst: string): RouteEntry | undefined { const n = parseIp(dst)!; return this.routes(d).find((r) => sameSubnet(n, r.net, r.prefix)) }

  // ---------------------------------------------------------------- tracing

  log(t: number, dev: Device, layer: TraceStep['layer'], kind: TraceStep['kind'], text: string, extra: Partial<TraceStep> = {}) {
    this.now = Math.max(this.now, t)
    if (this.trace.length < MAX_EVENTS) this.trace.push({ t, dev: dev.id, layer, kind, text, ...extra })
  }
  nextId() { return this.uid++ }
  private begin() { this.six.reset(); this.trace = []; this.queue = []; this.pending = []; this.inbox = []; this.seen.clear(); this.now = 0; this.events = 0 }

  // ---------------------------------------------------------------- layer 1 and 2

  transmit(d: Device, i: Iface, frame: Frame, t: number) {
    const s = this.linkState(d, i)
    if (!s.up) { this.log(t, d, 1, 'drop', `${d.name} cannot send on ${i.id}: ${s.why}.`, { frame }); return }
    const f = structuredClone(frame)
    if (i.parent) f.vlan = i.vlan
    this.log(t, d, 1, 'hop', `${d.name} → ${s.peer!.name}: ${describe(f)}`, { link: s.link, to: s.peer!.id, frame: f })
    this.queue.push({ dev: s.peer!, iface: s.peerIf!, frame: f, t: t + 1 })
  }

  private bridge({ dev, iface, frame, t }: QueueItem) {
    if (this.stp.blocked.has(`${dev.id}|${iface.id}`)) { this.log(t, dev, 2, 'drop', `${dev.name} ignores the frame: Spanning Tree blocks port ${iface.id}.`, { frame }); return }
    if ((frame.ip?.size ?? 0) > (iface.mtu ?? 1500)) { this.log(t, dev, 2, 'drop', `${dev.name} discards a frame with a ${frame.ip!.size}-byte packet on ${iface.id}: larger than its MTU of ${iface.mtu ?? 1500}. A switch sends no error message.`, { frame }); return }
    const portVlan = iface.vlan ?? 1
    let vlan = portVlan
    if (iface.mode === 'trunk') {
      vlan = frame.vlan ?? iface.native ?? 1
      if (!inVlanList(iface.allowed, vlan)) { this.log(t, dev, 2, 'drop', `${dev.name} discards a frame of VLAN ${vlan} on trunk ${iface.id}: this VLAN is not in the allowed list (${iface.allowed}).`, { frame }); return }
    }
    else if (frame.vlan !== undefined && frame.vlan !== portVlan) { this.log(t, dev, 2, 'drop', `${dev.name} drops a frame tagged VLAN ${frame.vlan} arriving on access port ${iface.id} (VLAN ${portVlan}).`, { frame }); return }
    if (dev.snooping && !iface.trusted && frame.ip?.data && 'dhcp' in frame.ip.data && (frame.ip.data.dhcp.op === 'OFFER' || frame.ip.data.dhcp.op === 'ACK')) { this.log(t, dev, 2, 'drop', `${dev.name} discards a DHCP ${frame.ip.data.dhcp.op}: port ${iface.id} is not trusted (DHCP snooping).`, { frame }); return }
    if (dev.v6?.raGuard && !iface.trusted && frame.ip?.nd?.op === 'RA') { this.log(t, dev, 2, 'drop', `${dev.name} discards a router advertisement: port ${iface.id} is not trusted (RA Guard).`, { frame }); return }
    const table = this.mac.get(dev.id)!, key = `${vlan}|${frame.src}`
    if (table.get(key)?.iface !== iface.id) this.log(t, dev, 2, 'learn', `${dev.name} learns ${frame.src} on port ${iface.id}${dev.type === 'switch' ? ` (VLAN ${vlan})` : ''}.`, { frame })
    table.set(key, { iface: iface.id, vlan, mac: frame.src })
    const seenKey = `${dev.id}|${frame.uid}`, times = (this.seen.get(seenKey) ?? 0) + 1
    this.seen.set(seenKey, times)
    if (times > 1) {
      this.loopDetected = true
      this.log(t, dev, 2, 'drop', `${dev.name} sees the same frame again: the switches form a loop. Without Spanning Tree this would become a broadcast storm; the simulator stops it here.`, { frame })
      return
    }
    const group = frame.dst.startsWith('33:33')
    const hit = frame.dst === BROADCAST || group ? undefined : table.get(`${vlan}|${frame.dst}`)
    const carries = (p: Iface) => (p.mode === 'trunk' ? inVlanList(p.allowed, vlan) : (p.vlan ?? 1) === vlan) && !(iface.isolated && p.isolated)
    const send = (p: Iface) => this.transmit(dev, p, { ...frame, vlan: p.mode === 'trunk' && vlan !== (p.native ?? 1) ? vlan : undefined }, t)
    if (hit) {
      if (hit.iface === iface.id) { this.log(t, dev, 2, 'drop', `${dev.name} filters the frame: the destination is on the port it came from.`, { frame }); return }
      if (iface.isolated && dev.ifaces.find((p) => p.id === hit.iface)?.isolated) { this.log(t, dev, 2, 'drop', `${dev.name} discards the frame: ${iface.id} and ${hit.iface} are isolated from each other.`, { frame }); return }
      this.log(t, dev, 2, 'forward', `${dev.name} finds ${frame.dst} in its MAC table and forwards out of ${hit.iface} only.`, { frame })
      send(dev.ifaces.find((p) => p.id === hit.iface)!)
      return
    }
    const outs = dev.ifaces.filter((p) => p.id !== iface.id && carries(p) && this.linkState(dev, p).up && !this.stp.blocked.has(`${dev.id}|${p.id}`))
    this.log(t, dev, 2, 'flood', group ? `${dev.name} passes the multicast frame on to every other active port${dev.type === 'switch' ? ` in VLAN ${vlan}` : ''} (${outs.length}).` : frame.dst === BROADCAST
      ? `${dev.name} floods the broadcast to every other active port${dev.type === 'switch' ? ` in VLAN ${vlan}` : ''} (${outs.length}).`
      : `${dev.name} does not know ${frame.dst} yet (unknown unicast) and floods to ${outs.length} port(s).`, { frame })
    outs.forEach(send)
  }

  private receive(item: QueueItem) {
    const { dev, frame, t } = item
    let { iface } = item
    if (dev.type === 'hub') {
      const outs = dev.ifaces.filter((p) => p.id !== iface.id && this.linkState(dev, p).up)
      const k = `${dev.id}|${frame.uid}`; if (this.seen.has(k)) { this.loopDetected = true; return } this.seen.set(k, 1)
      this.log(t, dev, 1, 'flood', `${dev.name} repeats the signal out of every other port (${outs.length}). A hub never looks at addresses.`, { frame })
      outs.forEach((p) => this.transmit(dev, p, frame, t))
      return
    }
    if (isBridge(dev)) return this.bridge(item)
    const sub = frame.vlan === undefined ? undefined : dev.ifaces.find((x) => x.parent === iface.id && x.vlan === frame.vlan && x.up)
    if (sub) { this.log(t, dev, 2, 'info', `${dev.name} reads VLAN tag ${frame.vlan} and hands the frame to sub-interface ${sub.id}.`, { frame }); iface = sub }
    else if (frame.vlan !== undefined) { this.log(t, dev, 2, 'drop', `${dev.name} does not expect a VLAN tag on this port and discards the frame.`, { frame }); return }
    const vip = this.vrrpActive(dev, iface)
    if (frame.dst !== iface.mac && frame.dst !== BROADCAST && !(vip && frame.dst === vmac(vip)) && !this.six.accepts(dev, iface, frame.dst)) { this.log(t, dev, 2, 'ignore', `${dev.name} ignores the frame: destination MAC is not its own.`, { frame }); return }
    if (frame.arp) return this.onArp(dev, iface, frame, t)
    if (frame.ip?.dst.includes(':')) return this.six.receive(dev, iface, frame, t)
    if (frame.ip) return this.onIp(dev, iface, frame.ip, t)
  }

  // ---------------------------------------------------------------- ARP and IP

  private onArp(d: Device, i: Iface, frame: Frame, t: number) {
    const a = frame.arp!, own = this.addr(d, i), mapped = own && d.nat?.outside === i.id && d.nat.statics.some((x) => x.ext === a.tip), shared = own && this.vrrpActive(d, i) === a.tip, mine = mapped || shared ? { ...own, ip: a.tip } : own, mac = shared ? vmac(a.tip) : i.mac
    if (!mine || a.tip !== mine.ip) { this.log(t, d, 2, 'ignore', `${d.name} reads the ARP request for ${a.tip}: not its address, so it stays silent.`, { frame }); return }
    if (a.sip !== '0.0.0.0') this.arp.get(d.id)!.set(a.sip, a.smac)
    if (a.op === 'request') {
      this.log(t, d, 2, 'arp', `${d.name} owns ${a.tip}. It remembers ${a.sip} = ${a.smac} and answers with ${shared ? `the virtual MAC ${mac}` : 'its MAC'}.`, { frame })
      this.transmit(d, i, { uid: this.uid++, src: mac, dst: a.smac, arp: { op: 'reply', sip: mine.ip, smac: mac, tip: a.sip, tmac: a.smac } }, t)
    } else {
      this.log(t, d, 2, 'arp', `${d.name} stores ${a.sip} = ${a.smac} in its ARP cache.`, { frame })
      const ready = this.pending.filter((p) => p.dev === d && p.nextHop === a.sip)
      this.pending = this.pending.filter((p) => !ready.includes(p))
      for (const p of ready) this.frameOut(d, p.iface, a.smac, p.pkt, t)
    }
  }
  private frameOut(d: Device, i: Iface, dstMac: string, pkt: IpPacket, t: number) { this.transmit(d, i, { uid: this.uid++, src: i.mac, dst: dstMac, ip: pkt }, t) }

  /** Send an IP packet from a device. Returns a failure reason when it cannot even leave. */
  private sendIp(d: Device, pkt: IpPacket, t: number, quiet = false): { code: string; reason: string } | null {
    if (pkt.dst.includes(':')) return this.six.send(d, pkt, t, quiet)
    const r = this.lookup(d, pkt.dst)
    if (!r) {
      const has = d.ifaces.some((i) => this.addr(d, i))
      const phys = isHost(d) ? this.linkState(d, d.ifaces[0]) : null
      const code = !has ? 'no-ip' : phys && !phys.up ? 'link-down' : 'no-route'
      const reason = code === 'no-ip' ? `${d.name} has no IP address.` : code === 'link-down' ? `${d.name}'s link is down: ${phys!.why}.`
        : isHost(d) ? (this.gatewayOf(d) ? `${d.name}'s default gateway ${this.gatewayOf(d)} is not inside its own subnet.` : `${pkt.dst} is on another network and ${d.name} has no default gateway.`)
          : `${d.name} has no route to ${pkt.dst}.`
      this.log(t, d, 3, 'drop', reason)
      return { code, reason }
    }
    if (r.nextHop === 'null0') { const reason = `${d.name}: the best match for ${pkt.dst} is ${r.dest} to Null0, so the packet is discarded on purpose.`; this.log(t, d, 3, 'drop', reason); return { code: 'null', reason } }
    const nh = r.nextHop ?? pkt.dst
    if (!quiet) this.log(t, d, 3, 'route', isHost(d)
      ? (r.nextHop ? `${d.name}: ${pkt.dst} is outside ${this.routes(d).find((x) => x.source === 'C')?.dest}, so the packet goes to the default gateway ${nh}.` : `${d.name}: ${pkt.dst} is in the local subnet ${r.dest}, so it can be delivered directly.`)
      : `${d.name}: best match for ${pkt.dst} is ${r.dest} (${r.source === 'C' ? 'connected' : `${r.source === 'O' ? 'OSPF' : 'static'}, via ${nh}`}), out of ${r.iface.id}.`)
    const mtu = r.iface.mtu ?? 1500
    if ((pkt.size ?? 0) > mtu) {
      if (pkt.df) { const reason = `The packet has ${pkt.size} bytes, ${r.iface.id} of ${d.name} carries ${mtu}, and “don’t fragment” is set.`; this.log(t, d, 3, 'drop', reason); return { code: 'frag', reason } }
      this.log(t, d, 3, 'info', `${d.name} splits the ${pkt.size}-byte packet into fragments of at most ${mtu} bytes.`)
      pkt = { ...pkt, size: mtu }
    }
    const mac = this.arp.get(d.id)!.get(nh)
    if (mac) { this.frameOut(d, r.iface, mac, pkt, t); return null }
    const already = this.pending.some((p) => p.dev === d && p.nextHop === nh)
    this.pending.push({ dev: d, iface: r.iface, nextHop: nh, pkt, t })
    if (!already) {
      const me = this.addr(d, r.iface)!
      this.log(t, d, 2, 'arp', `${d.name} does not know the MAC address of ${nh}, so it broadcasts an ARP request first.`)
      this.transmit(d, r.iface, { uid: this.uid++, src: r.iface.mac, dst: BROADCAST, arp: { op: 'request', sip: me.ip, smac: r.iface.mac, tip: nh } }, t)
    }
    return null
  }

  private icmpError(d: Device, i: Iface, orig: IpPacket, type: 'time-exceeded' | 'unreachable', code: NonNullable<IpPacket['icmp']>['code'], t: number) {
    if (orig.icmp && orig.icmp.type !== 'echo-request') return // never answer an error with an error
    const me = this.addr(d, i)
    if (!me) return
    this.log(t, d, 3, 'info', `${d.name} reports back to ${orig.src}: ICMP ${type === 'time-exceeded' ? 'time exceeded' : code === 'frag' ? 'fragmentation needed' : `destination ${code} unreachable`}.`)
    this.sendIp(d, { src: me.ip, dst: orig.src, ttl: 64, proto: 'ICMP', icmp: { type, code, seq: orig.icmp?.seq ?? 0, about: { proto: orig.proto, dst: orig.dst } } }, t, true)
  }

  private onIp(d: Device, i: Iface, pkt: IpPacket, t: number) {
    if (pkt.data && 'dhcp' in pkt.data && (pkt.dst === '255.255.255.255' || this.owns(d, pkt.dst))) return this.onDhcp(d, i, pkt, t)
    if (d.nat?.outside === i.id) pkt = this.natIn(d, pkt, t)
    if (this.owns(d, pkt.dst)) return this.deliver(d, i, pkt, t)
    if (!isRouter(d)) { this.log(t, d, 3, 'drop', `${d.name} is not a router and discards a packet for ${pkt.dst}.`); return }
    if (pkt.ttl <= 1) { this.log(t, d, 3, 'drop', `${d.name}: TTL reached 0, the packet is discarded.`); this.icmpError(d, i, pkt, 'time-exceeded', undefined, t); return }
    if (d.type === 'firewall' && !this.permits(d, pkt, t)) return
    const next = { ...pkt, ttl: pkt.ttl - 1 }
    const out = this.lookup(d, pkt.dst)
    if (!out) { this.log(t, d, 3, 'drop', `${d.name} has no route to ${pkt.dst} and discards the packet.`); this.icmpError(d, i, pkt, 'unreachable', 'net', t); return }
    const err = this.sendIp(d, d.nat && out.iface.id === d.nat.outside && i.id !== d.nat.outside ? this.natOut(d, next, t) : next, t)
    if (err?.code === 'null') this.icmpError(d, i, pkt, 'unreachable', 'net', t)
    if (err?.code === 'frag') this.icmpError(d, i, pkt, 'unreachable', 'frag', t)
  }

  // ---------------------------------------------------------------- NAT

  private natOut(d: Device, p: IpPacket, t: number): IpPacket {
    const n = d.nat!, fixed = n.statics.find((x) => x.int === p.src && (x.extPort === undefined || (x.intPort ?? x.extPort) === p.sport))
    const base = { dev: d.id, proto: p.proto, inside: p.src, port: p.sport ?? p.icmp?.seq, remote: `${p.dst}${p.dport ? `:${p.dport}` : ''}` }
    if (fixed) {
      this.log(t, d, 3, 'info', `${d.name}: static NAT rewrites source ${p.src} to ${fixed.ext}.`)
      const gport = fixed.extPort ?? base.port
      if (!this.nat.some((e) => e.dev === d.id && e.global === fixed.ext && e.gport === gport && e.proto === p.proto)) this.nat.push({ ...base, global: fixed.ext, gport })
      return { ...p, src: fixed.ext, sport: fixed.extPort ?? p.sport }
    }
    const me = this.addr(d, d.ifaces.find((x) => x.id === n.outside))
    if (!n.overload || !me) return p
    let e = this.nat.find((x) => x.dev === d.id && x.proto === p.proto && x.inside === p.src && x.port === base.port && x.global === me.ip)
    if (!e) {
      let gport = base.port ?? 0
      while (this.nat.some((x) => x.dev === d.id && x.proto === p.proto && x.global === me.ip && x.gport === gport)) gport++
      e = { ...base, global: me.ip, gport }; this.nat.push(e)
    }
    this.log(t, d, 4, 'info', `${d.name}: PAT rewrites source ${p.src}${p.sport ? `:${p.sport}` : ''} to ${me.ip}${p.sport ? `:${e.gport}` : ''} and remembers it.`)
    return { ...p, src: me.ip, ...(p.sport ? { sport: e.gport } : {}) }
  }
  private natIn(d: Device, p: IpPacket, t: number): IpPacket {
    const fixed = d.nat!.statics.find((x) => x.ext === p.dst && (x.extPort === undefined || x.extPort === p.dport))
    if (fixed) { this.log(t, d, 3, 'info', `${d.name}: static NAT rewrites destination ${p.dst}${fixed.extPort ? `:${p.dport}` : ''} to ${fixed.int}${fixed.extPort ? `:${fixed.intPort ?? fixed.extPort}` : ''}.`); return { ...p, dst: fixed.int, dport: fixed.extPort ? fixed.intPort ?? fixed.extPort : p.dport } }
    const port = p.icmp ? (p.icmp.type === 'echo-request' ? undefined : p.icmp.seq) : p.dport
    const e = port === undefined ? undefined : this.nat.find((x) => x.dev === d.id && x.proto === p.proto && x.global === p.dst && x.gport === port)
    if (!e) return p
    this.log(t, d, 4, 'info', `${d.name}: translation table maps ${p.dst}${p.dport ? `:${p.dport}` : ''} back to ${e.inside}${p.dport ? `:${e.port}` : ''}.`)
    return { ...p, dst: e.inside, ...(p.dport ? { dport: e.port } : {}) }
  }

  private permits(d: Device, p: IpPacket, t: number): boolean {
    const key = (a: string, b: string, sp?: number, dp?: number) => `${d.id}|${p.proto}|${a}|${b}|${sp ?? ''}|${dp ?? ''}`
    // An ICMP error belongs to the session it reports about, an echo reply to a ping that went out. A new ping always needs a rule.
    const about = p.icmp?.about
    const known = about ? [...this.flows].some((k) => k.startsWith(`${d.id}|${about.proto}|${p.dst}|${about.dst}|`)) : p.icmp?.type !== 'echo-request' && this.flows.has(key(p.dst, p.src, p.dport, p.sport))
    if (!known && p.icmp && p.icmp.type !== 'echo-request') { this.log(t, d, 4, 'drop', `${d.name}: ${describeIp(p)} belongs to no session this firewall has seen, so it is dropped.`); return false }
    if (known) { this.log(t, d, 4, 'info', `${d.name}: packet belongs to an already permitted session.`); return true }
    const n = firstRule(d.acl, p.proto, parseIp(p.src)!, parseIp(p.dst)!, p.dport)
    const rule = d.acl?.[n]
    const what = `${p.proto}${p.dport ? ` port ${p.dport}` : ''} from ${p.src} to ${p.dst}`
    if (rule?.action === 'permit') { this.flows.add(key(p.src, p.dst, p.sport, p.dport)); this.log(t, d, 4, 'info', `${d.name}: rule ${n + 1} permits ${what}.`); return true }
    this.log(t, d, 4, 'drop', rule ? `${d.name}: rule ${n + 1} denies ${what}.` : `${d.name}: no rule permits ${what}; the implicit deny at the end drops it.`)
    return false
  }

  /** Host firewall: new connections to this computer only. Answers to its own questions and pings pass, as with ufw. */
  private hostAdmits(d: Device, p: IpPacket, t: number): boolean {
    const proto = p.proto.toLowerCase(), fresh = p.flags === 'SYN' || (p.proto === 'UDP' && this.listening(d).some((x) => x.proto === 'udp' && x.port === p.dport))
    if (!d.hostfw?.on || !fresh) return true
    const from = (s: string) => { if (s === 'any') return true; if (s.includes(':') !== p.src.includes(':')) return false; if (s.includes(':')) { const n = cidr6(s.includes('/') ? s : `${s}/128`); return !!n && sameNet6(n.ip, parse6(p.src)!, n.prefix) } const n = parseCidr(s.includes('/') ? s : `${s}/32`); return !!n && sameSubnet(n.ip, parseIp(p.src)!, n.prefix) }
    const n = d.hostfw.rules.findIndex((r) => r.port === p.dport && (!r.proto || r.proto === proto) && from(r.src)), ok = d.hostfw.rules[n]?.action === 'allow'
    this.log(t, d, 4, ok ? 'info' : 'drop', n < 0 ? `The firewall on ${d.name} itself drops ${p.proto} port ${p.dport} from ${p.src}: no rule fits.` : ok ? `The firewall on ${d.name} itself allows ${p.proto} port ${p.dport} from ${p.src} (rule ${n + 1}).` : `The firewall on ${d.name} itself drops ${p.proto} port ${p.dport} from ${p.src} (rule ${n + 1}).`)
    return ok
  }
  deliver(d: Device, i: Iface, p: IpPacket, t: number) {
    if (!this.hostAdmits(d, p, t)) return
    this.log(t, d, p.proto === 'ICMP' ? 3 : 4, 'deliver', `${d.name} accepts the packet: ${describeIp(p)}.`)
    if (p.icmp) {
      if (p.icmp.type === 'echo-request') { this.sendIp(d, { src: p.dst.startsWith('ff') ? this.six.source(d, p.src) : p.dst, dst: p.src.startsWith('fe80') ? `${p.src}%${i.id}` : p.src, ttl: d.os === 'windows' ? 128 : 64, proto: 'ICMP', size: p.size, df: p.df, icmp: { type: 'echo-reply', seq: p.icmp.seq } }, t); return }
      this.inbox.push({ dev: d.id, pkt: p, t }); return
    }
    const reply = (extra: Partial<IpPacket>) => this.sendIp(d, { src: p.dst, dst: p.src.startsWith('fe80') ? `${p.src}%${i.id}` : p.src, ttl: 64, proto: p.proto, sport: p.dport, dport: p.sport, ...extra }, t)
    if (p.proto === 'UDP') {
      if (p.data && 'dns' in p.data && p.dport === 53) {
        const zone = d.services?.dns
        if (!zone) { this.log(t, d, 7, 'drop', `${d.name} has no DNS service listening on UDP 53.`); this.icmpError(d, i, p, 'unreachable', 'port', t); return }
        const name = p.data.dns.name.toLowerCase(), hit = Object.entries(zone).find(([k]) => k.toLowerCase() === name)?.[1]
        this.log(t, d, 7, 'info', hit ? `${d.name} finds the A record ${name} → ${hit}.` : `${d.name} has no record for ${name} (NXDOMAIN).`)
        reply({ data: { dns: { name, answer: hit, rcode: hit ? 'NOERROR' : 'NXDOMAIN' } } }); return
      }
      this.inbox.push({ dev: d.id, pkt: p, t }); return
    }
    if (p.flags === 'SYN') {
      const open = this.listening(d).some((x) => x.proto === 'tcp' && x.port === p.dport)
      this.log(t, d, 4, 'info', open ? `${d.name} listens on TCP ${p.dport} and accepts the connection request.` : `${d.name} has nothing listening on TCP ${p.dport} and refuses.`)
      reply({ flags: open ? 'SYN, ACK' : 'RST, ACK' }); return
    }
    if (p.data && 'http' in p.data && p.data.http.startsWith('GET')) { reply({ flags: 'PSH, ACK', data: { http: `200 OK <h1>Welcome to ${d.name}</h1>` } }); return }
    this.inbox.push({ dev: d.id, pkt: p, t })
  }

  listening(d: Device): { proto: 'tcp' | 'udp'; port: number; name: string }[] {
    const s = d.services ?? {}, out: { proto: 'tcp' | 'udp'; port: number; name: string }[] = []
    if (s.ssh) out.push({ proto: 'tcp', port: 22, name: 'sshd' })
    if (s.http) out.push({ proto: 'tcp', port: 80, name: 'httpd' })
    if (s.https) out.push({ proto: 'tcp', port: 443, name: 'httpd' })
    const a = d.admin, v = a?.vty, entry = v?.login === 'local' ? !!a!.users?.length : v ? !v.login || !!v.password : false // without a password or a user nobody is let in
    if (entry && v!.input !== 'none') {
      if (v!.input !== 'telnet' && a!.rsa && v!.login === 'local') out.push({ proto: 'tcp', port: 22, name: 'ssh' })
      if (v!.input !== 'ssh') out.push({ proto: 'tcp', port: 23, name: 'telnet' })
    }
    if (s.dns) out.push({ proto: 'udp', port: 53, name: 'named' })
    if (s.dhcp) out.push({ proto: 'udp', port: 67, name: 'dhcpd' })
    return out
  }

  // ---------------------------------------------------------------- DHCP

  private onDhcp(d: Device, i: Iface, p: IpPacket, t: number) {
    const m = (p.data as Extract<AppData, { dhcp: unknown }>).dhcp
    const lan = m.giaddr && isRouter(d) ? d.ifaces.find((x) => this.addr(d, x)?.ip === m.giaddr) : undefined
    if ((m.op === 'OFFER' || m.op === 'ACK') && lan) {
      this.log(t, d, 7, 'info', `${d.name} relays the ${m.op} to the client’s network on ${lan.id}.`)
      this.transmit(d, lan, { uid: this.uid++, src: lan.mac, dst: BROADCAST, ip: { ...p, src: m.giaddr!, dst: '255.255.255.255', dport: 68 } }, t); return
    }
    if (m.op === 'OFFER' || m.op === 'ACK') { if (m.mac === i.mac) { this.log(t, d, 7, 'deliver', `${d.name} receives DHCP ${m.op}: ${m.yiaddr}/${m.prefix}.`); this.inbox.push({ dev: d.id, pkt: p, t }) } return }
    const me = this.addr(d, i)
    if (isRouter(d) && i.helper && me && !m.giaddr) { this.log(t, d, 7, 'info', `${d.name} acts as DHCP relay: it forwards the ${m.op} to ${i.helper} and writes ${me.ip} into it (giaddr).`); this.sendIp(d, { ...p, src: me.ip, dst: i.helper, ttl: 64, sport: 67, data: { dhcp: { ...m, giaddr: me.ip } } }, t); return }
    const from = m.giaddr ?? me?.ip, all = d.services?.dhcp ? [d.services.dhcp, ...(d.services.pools ?? [])] : []
    const pool = all.find((x) => from && parseIp(x.start) !== null && sameSubnet(parseIp(x.start)!, parseIp(from)!, m.giaddr ? x.prefix : me!.prefix)) ?? all[0]
    if (!pool) { this.log(t, d, 7, 'ignore', `${d.name} runs no DHCP server and ignores the ${m.op}.`); return }
    const s = parseIp(pool.start), e = parseIp(pool.end)
    if (!me || s === null || e === null || !sameSubnet(s, parseIp(from!)!, m.giaddr ? pool.prefix : me.prefix)) { this.log(t, d, 7, 'drop', `${d.name} has no address pool that matches ${m.giaddr ? `the relay address ${m.giaddr}` : `the subnet of ${i.id}`}.`); return }
    if (m.op === 'REQUEST' && m.server !== me.ip) return
    if (!this.handed.has(d.id)) this.handed.set(d.id, new Map())
    const given = this.handed.get(d.id)!
    const fixed = d.services?.reserved ?? {}, kept = new Set(Object.values(fixed)), mine = Object.entries(fixed).find(([k, v]) => k.toUpperCase() === m.mac && sameSubnet(parseIp(v)!, s, pool.prefix))?.[1]
    let ip = mine ?? [...given].find(([x, mac]) => mac === m.mac && sameSubnet(parseIp(x)!, s, pool.prefix))?.[0]
    for (let n = s; !ip && n <= e && n - s < 4096; n++) { const c = fmtIp(n); if (!notAHost(n, pool.prefix) && !given.has(c) && !kept.has(c) && c !== me.ip && c !== m.giaddr) ip = c }
    if (!ip) { this.log(t, d, 7, 'drop', `${d.name}: the address pool is exhausted, no offer is made.`); return }
    if (m.op === 'REQUEST') given.set(ip, m.mac)
    this.log(t, d, 7, 'info', m.op === 'DISCOVER' ? `${d.name} offers ${ip}.` : `${d.name} confirms the lease of ${ip}.`)
    const data: AppData = { dhcp: { op: m.op === 'DISCOVER' ? 'OFFER' : 'ACK', mac: m.mac, yiaddr: ip, prefix: pool.prefix, gateway: pool.gateway, dns: pool.dns, server: me.ip, giaddr: m.giaddr } }
    if (m.giaddr) { this.sendIp(d, { src: me.ip, dst: m.giaddr, ttl: 64, proto: 'UDP', sport: 67, dport: 67, data }, t); return }
    this.transmit(d, i, { uid: this.uid++, src: i.mac, dst: BROADCAST, ip: { src: me.ip, dst: '255.255.255.255', ttl: 64, proto: 'UDP', sport: 67, dport: 68, data } }, t)
  }

  // ---------------------------------------------------------------- event loop

  private drain() {
    for (;;) {
      while (this.queue.length) {
        if (++this.events > MAX_EVENTS) { this.queue = []; this.pending = []; return }
        this.receive(this.queue.shift()!)
      }
      if (this.six.giveUp(this.now + 1)) continue
      if (!this.pending.length) return
      const lost = this.pending; this.pending = []
      const told = new Set<string>()
      for (const p of lost) {
        this.log(this.now + 1, p.dev, 2, 'drop', `Nobody answered the ARP request for ${p.nextHop}: ${p.dev.name} gives up on the packet.`)
        const k = p.dev.id + p.nextHop
        if (p.pkt.src && this.owns(p.dev, p.pkt.src)) { if (!told.has(k)) this.inbox.push({ dev: p.dev.id, t: this.now, pkt: { ...p.pkt, proto: 'ICMP', icmp: { type: 'unreachable', code: 'host', seq: -1 }, dst: p.pkt.src } }) }
        else {
          const back = this.lookup(p.dev, p.pkt.src)
          if (back) this.icmpError(p.dev, back.iface, p.pkt, 'unreachable', 'host', this.now + 1)
        }
        told.add(k)
      }
    }
  }
  private result(ok: boolean, code: string, reason: string, extra: Partial<OpResult> = {}): OpResult { return { ok, code, reason, ...extra, trace: this.trace } }
  private take(dev: string, f: (p: IpPacket) => boolean) { return this.inbox.find((x) => x.dev === dev && f(x.pkt)) }
  private failure(dev: string, dst: string): OpResult {
    const e = this.take(dev, (p) => p.icmp?.type === 'unreachable' || p.icmp?.type === 'time-exceeded')?.pkt
    if (!e) return this.result(false, 'timeout', `No reply from ${dst}: the request or the reply was lost on the way.`)
    if (e.icmp!.type === 'time-exceeded') return this.result(false, 'ttl', `TTL expired in transit at ${e.src}.`, { from: e.src })
    if (e.icmp!.seq === -1) return this.result(false, 'arp-timeout', dst.includes(':') ? `No neighbour answered on the local network while trying to reach ${dst}.` : `No ARP answer on the local network while trying to reach ${dst}.`, { from: dst.includes(':') ? e.src : this.addr(this.byId.get(dev)!)?.ip })
    if (e.icmp!.code === 'frag') return this.result(false, 'frag', dst.includes(':') ? `${e.src} reports: packet too big.` : `${e.src} reports: fragmentation needed, but “don’t fragment” is set.`, { from: e.src })
    return this.result(false, `unreach-${e.icmp!.code}`, `${e.src} reports: destination ${e.icmp!.code} unreachable.`, { from: e.src })
  }

  // ---------------------------------------------------------------- operations

  ping(from: string, dst: string, ttl?: number, size?: number, df?: boolean): OpResult {
    this.begin()
    const d = this.byId.get(from)!
    if (parseIp(dst) === null && !isV6(dst)) return this.result(false, 'bad-address', `${dst} is not a valid IP address.`)
    if (dst.startsWith('127.') || dst === '::1' || this.owns(d, dst)) return this.result(true, 'ok', 'Loopback: the packet never leaves the device.', { from: dst, ttl: 128, hops: 0 })
    const src = this.sourceFor(d, dst), seq = this.seq++
    const err = this.sendIp(d, { src, dst, ttl: ttl ?? (d.os === 'windows' ? 128 : 64), proto: 'ICMP', size, df, icmp: { type: 'echo-request', seq } }, 0)
    if (err) return this.result(false, err.code, err.reason)
    this.drain()
    const all = this.inbox.filter((x) => x.dev === from && x.pkt.icmp?.type === 'echo-reply' && x.pkt.icmp.seq === seq).map((x) => x.pkt), r = all[0]
    if (r) { const start = r.ttl > 64 ? 128 : 64; return this.result(true, 'ok', `Reply from ${r.src}.`, { from: r.src, ttl: r.ttl, hops: start - r.ttl, answers: [...new Set(all.map((x) => x.src))] }) }
    return this.failure(from, dst)
  }
  private sourceFor(d: Device, dst: string): string {
    if (dst.includes(':')) return this.six.source(d, dst)
    const r = this.lookup(d, dst)
    return (r && this.addr(d, r.iface)?.ip) ?? d.ifaces.map((i) => this.addr(d, i)?.ip).find(Boolean) ?? '0.0.0.0'
  }

  traceroute(from: string, dst: string, max = 15): { hops: (string | null)[]; ok: boolean; reason: string } {
    const hops: (string | null)[] = []
    for (let ttl = 1; ttl <= max; ttl++) {
      const r = this.ping(from, dst, ttl)
      if (r.ok) { hops.push(r.from!); return { hops, ok: true, reason: 'Trace complete.' } }
      if (r.code === 'ttl') { hops.push(r.from!); continue }
      if (['no-ip', 'no-route', 'link-down', 'arp-timeout'].includes(r.code)) return { hops, ok: false, reason: r.reason }
      if (r.code.startsWith('unreach')) { hops.push(r.from ?? null); return { hops, ok: false, reason: r.reason } }
      hops.push(null)
      if (hops.length >= 4 && hops.slice(-4).every((h) => h === null)) return { hops, ok: false, reason: 'No further replies.' }
    }
    return { hops, ok: false, reason: 'Maximum number of hops reached.' }
  }

  dhcp(from: string): OpResult {
    this.begin()
    this.leases.delete(from)
    const d = this.byId.get(from)!, i = d.ifaces[0]
    const send = (data: AppData, t: number) => this.transmit(d, i, { uid: this.uid++, src: i.mac, dst: BROADCAST, ip: { src: '0.0.0.0', dst: '255.255.255.255', ttl: 128, proto: 'UDP', sport: 68, dport: 67, data } }, t)
    const got = (op: string) => this.take(from, (p) => !!p.data && 'dhcp' in p.data && p.data.dhcp.op === op)
    this.log(0, d, 7, 'info', `${d.name} has no address yet, so it broadcasts a DHCP DISCOVER from 0.0.0.0.`)
    send({ dhcp: { op: 'DISCOVER', mac: i.mac } }, 0); this.drain()
    const offer = got('OFFER')
    if (!offer) return this.result(false, 'dhcp-timeout', 'No DHCP server answered.')
    const o = (offer.pkt.data as { dhcp: { yiaddr: string; server: string } }).dhcp
    send({ dhcp: { op: 'REQUEST', mac: i.mac, yiaddr: o.yiaddr, server: o.server } }, offer.t); this.drain()
    const ack = got('ACK')
    if (!ack) return this.result(false, 'dhcp-timeout', 'The DHCP request was not acknowledged.')
    const a = (ack.pkt.data as Extract<AppData, { dhcp: unknown }>).dhcp
    this.leases.set(from, { ip: a.yiaddr!, prefix: a.prefix!, gateway: a.gateway, dns: a.dns, server: a.server })
    return this.result(true, 'ok', `Leased ${a.yiaddr}/${a.prefix}.`, { answer: a.yiaddr })
  }

  resolve(from: string, name: string, server?: string): OpResult {
    this.begin()
    const d = this.byId.get(from)!, dns = server ?? this.dnsOf(d)
    if (!dns || parseIp(dns) === null) return this.result(false, 'no-dns', `${d.name} has no DNS server configured.`)
    const q: IpPacket = { src: this.sourceFor(d, dns), dst: dns, ttl: 64, proto: 'UDP', sport: 49152 + this.seq++, dport: 53, data: { dns: { name } } }
    if (this.owns(d, dns)) { // asking yourself: no packets on the wire
      const hit = Object.entries(d.services?.dns ?? {}).find(([k]) => k.toLowerCase() === name.toLowerCase())?.[1]
      return hit ? this.result(true, 'ok', `${name} → ${hit}`, { answer: hit, from: dns }) : this.result(false, 'nxdomain', `${name} does not exist.`, { from: dns })
    }
    const err = this.sendIp(d, q, 0)
    if (err) return this.result(false, err.code, err.reason)
    this.drain()
    const a = this.take(from, (p) => !!p.data && 'dns' in p.data)?.pkt.data as Extract<AppData, { dns: unknown }> | undefined
    if (!a) return this.failure(from, dns)
    return a.dns.answer ? this.result(true, 'ok', `${name} → ${a.dns.answer}`, { answer: a.dns.answer, from: dns }) : this.result(false, 'nxdomain', `${name} does not exist (NXDOMAIN).`, { from: dns })
  }

  /** TCP connect and, for port 80, fetch a page. Accepts a name or an address. */
  tcp(from: string, target: string, port = 80): OpResult {
    let dst = target, pre: TraceStep[] = [], base = 0
    if (parseIp(target) === null && !isV6(target)) {
      const r = this.resolve(from, target)
      if (!r.ok) return { ...r, code: r.code === 'ok' ? 'dns' : `dns-${r.code}`, reason: `Could not resolve ${target}: ${r.reason}` }
      dst = r.answer!; pre = r.trace; base = this.now + 1
    }
    this.begin()
    const d = this.byId.get(from)!, src = this.sourceFor(d, dst), sport = 49152 + this.seq++
    const seg = (flags: string, t: number, data?: AppData) => this.sendIp(d, { src, dst, ttl: d.os === 'windows' ? 128 : 64, proto: 'TCP', sport, dport: port, flags, data }, t)
    const err = seg('SYN', base)
    const wrap = (r: OpResult): OpResult => ({ ...r, trace: [...pre, ...r.trace] })
    if (err) return wrap(this.result(false, err.code, err.reason))
    this.drain()
    const sa = this.take(from, (p) => p.proto === 'TCP' && p.dport === sport)
    if (!sa) return wrap(this.failure(from, dst))
    if (sa.pkt.flags?.includes('RST')) return wrap(this.result(false, 'refused', `${dst} refused the connection on port ${port}.`, { from: dst }))
    seg('ACK', sa.t); this.drain()
    if (port !== 80) return wrap(this.result(true, 'ok', `Connected to ${dst}:${port}.`, { from: dst }))
    seg('PSH, ACK', this.now + 1, { http: 'GET / HTTP/1.1' }); this.drain()
    const h = this.take(from, (p) => !!p.data && 'http' in p.data)
    return h ? wrap(this.result(true, 'ok', 'HTTP 200 OK', { from: dst, answer: (h.pkt.data as { http: string }).http })) : wrap(this.failure(from, dst))
  }
}

const ND = { RS: 'router solicitation', RA: 'router advertisement', NS: 'neighbour solicitation', NA: 'neighbour advertisement' }
export function describeIp(p: IpPacket): string {
  if (p.nd) return p.nd.op === 'NS' ? `ICMPv6 ${ND.NS}: who has ${p.nd.target}?` : p.nd.op === 'NA' ? `ICMPv6 ${ND.NA}: ${p.nd.target} is at ${p.nd.mac}` : `ICMPv6 ${ND[p.nd.op]} from ${p.src}`
  if (p.icmp && p.dst.includes(':')) return `ICMPv6 ${p.icmp.code === 'frag' ? 'packet too big' : p.icmp.type.replace('-', ' ')} ${p.src} → ${p.dst}`
  if (p.icmp) return `ICMP ${p.icmp.type.replace('-', ' ')}${p.icmp.code ? ` (${p.icmp.code})` : ''} ${p.src} → ${p.dst}`
  if (p.data && 'dhcp' in p.data) return `DHCP ${p.data.dhcp.op}`
  if (p.data && 'dns' in p.data) return p.data.dns.rcode ? `DNS answer ${p.data.dns.answer ?? 'NXDOMAIN'}` : `DNS query ${p.data.dns.name}`
  if (p.data && 'http' in p.data) return `HTTP ${p.data.http.startsWith('GET') ? 'GET /' : '200 OK'}`
  const at = (a: string, n?: number) => (a.includes(':') ? `[${a}]:${n}` : `${a}:${n}`)
  return `${p.proto} ${p.flags ? `[${p.flags}] ` : ''}${at(p.src, p.sport)} → ${at(p.dst, p.dport)}`
}
export function describe(f: Frame): string {
  if (f.arp) return f.arp.op === 'request' ? `ARP: who has ${f.arp.tip}? Tell ${f.arp.sip}` : `ARP: ${f.arp.sip} is at ${f.arp.smac}`
  return f.ip ? describeIp(f.ip) : 'frame'
}
