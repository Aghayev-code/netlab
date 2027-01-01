/**
 * IPv6 for the simulator: link-local addresses, neighbour discovery, router advertisements with stateless autoconfiguration,
 * static routes, hop limit and "packet too big". Interface identifiers are formed with EUI-64, so that a learner can recognise
 * the device in an address. Not modelled: DHCPv6, privacy addresses, duplicate address detection, fragmentation at the sender.
 */
import { eui64, network6, parse6, short6, solicited6 } from '../ip6.ts'
import { isHost, isRouter } from './build.ts'
import type { Net } from './engine.ts'
import type { Device, Frame, Iface, IpPacket } from './types.ts'

export interface Cidr6 { ip: number[]; prefix: number }
export const cidr6 = (s: string | undefined): Cidr6 | null => { const [a, p, x] = (s ?? '').split('/'), ip = parse6(a), n = Number(p); return ip && x === undefined && /^\d+$/.test(p ?? '') && n <= 128 ? { ip, prefix: n } : null }
export const isV6 = (s: string) => parse6(s.split('%')[0]) !== null
export const sameNet6 = (a: number[], b: number[], prefix: number) => network6(a, prefix).join() === network6(b, prefix).join()
const local = (g: number[]) => (g[0] & 0xffc0) === 0xfe80, multi = (g: number[]) => g[0] >> 8 === 0xff
const groupMac = (g: number[]) => ['33', '33', ...[g[6] >> 8, g[6] & 255, g[7] >> 8, g[7] & 255].map((x) => x.toString(16).padStart(2, '0').toUpperCase())].join(':')
const ALL_NODES = 'ff02::1', ALL_ROUTERS = 'ff02::2'
export interface Route6 { dest: string; net: number[]; prefix: number; nextHop?: string; iface: Iface; source: 'C' | 'S' | 'ND' }
interface Learned { addrs: Cidr6[]; routers: { ip: string; high: boolean }[] }

export class Six {
  neigh = new Map<string, Map<string, string>>()
  learned = new Map<string, Learned>()
  private waiting: { dev: Device; iface: Iface; nextHop: string; pkt: IpPacket }[] = []
  constructor(private net: Net) {}
  reset() { this.waiting = [] }
  /** Whether this network uses IPv6 at all; older labs do not show any of it. */
  get active() { return this.net.topo.devices.some((d) => d.v6) }

  linkLocal(i: Iface) { const own = cidr6(i.ip6); return own && local(own.ip) ? own.ip : [0xfe80, 0, 0, 0, ...eui64(i.mac)!] }
  /** Addresses of an interface: link-local first, then global and unique local ones. */
  addrs(d: Device, i: Iface = d.ifaces[0]): Cidr6[] {
    if (!d.v6 || (!isHost(d) && !isRouter(d)) || (isRouter(d) && !i.ip6)) return []
    const own = isHost(d) && d.v6.auto ? this.learned.get(d.id)?.addrs ?? [] : [cidr6(i.ip6)].filter((x) => x !== null)
    // a link-local address entered by hand replaces the one made from the MAC address
    return own[0] && local(own[0].ip) ? own : [{ ip: this.linkLocal(i), prefix: 64 }, ...own]
  }
  /** First address that is not link-local. */
  global(d: Device): string | undefined { const a = d.ifaces.flatMap((i) => this.addrs(d, i)).find((x) => !local(x.ip)); return a && short6(a.ip) }
  gateway(d: Device): string | undefined { if (!d.v6?.auto) return d.v6?.gateway; const r = this.learned.get(d.id)?.routers ?? []; return (r.find((x) => x.high) ?? r[0])?.ip }
  owns(d: Device, ip: string) { return d.ifaces.some((i) => this.addrs(d, i).some((a) => short6(a.ip) === ip)) }
  private joined(d: Device, i: Iface, mac: string) { const a = this.addrs(d, i); return a.length > 0 && [parse6(ALL_NODES)!, ...(isRouter(d) ? [parse6(ALL_ROUTERS)!] : []), ...a.map((x) => parse6(solicited6(x.ip))!)].some((g) => groupMac(g) === mac) }
  accepts(d: Device, i: Iface, mac: string) { return mac.startsWith('33:33') && this.joined(d, i, mac) }

  routes(d: Device): Route6[] {
    const out: Route6[] = []
    for (const i of d.ifaces) if (this.net.linkState(d, i).up) for (const a of this.addrs(d, i)) if (!local(a.ip)) { const n = network6(a.ip, a.prefix); out.push({ dest: `${short6(n)}/${a.prefix}`, net: n, prefix: a.prefix, iface: i, source: 'C' }) }
    const gw = isHost(d) ? this.gateway(d) : undefined, connected = [...out]
    for (const r of isHost(d) ? (gw ? [{ dest: '::/0', nextHop: gw }] : []) : d.v6?.routes ?? []) {
      const c = cidr6(r.dest), [at, zone] = r.nextHop.split('%'), nh = parse6(at); if (!c || !nh) continue
      // a link-local next hop is only unambiguous together with the interface
      const iface = local(nh) ? (isHost(d) ? d.ifaces[0] : d.ifaces.find((i) => i.id === zone)) : connected.find((x) => sameNet6(x.net, nh, x.prefix))?.iface
      if (!iface || !this.net.linkState(d, iface).up) continue
      const n = network6(c.ip, c.prefix); out.push({ dest: `${short6(n)}/${c.prefix}`, net: n, prefix: c.prefix, nextHop: short6(nh), iface, source: isHost(d) && d.v6?.auto ? 'ND' : 'S' })
    }
    return out.sort((a, b) => b.prefix - a.prefix)
  }
  private lookup(d: Device, dst: string): { iface: Iface; nextHop?: string; dest: string; source: string } | undefined {
    const [at, zone] = dst.split('%'), g = parse6(at)!
    if (local(g) || multi(g)) { const iface = isHost(d) ? d.ifaces[0] : d.ifaces.find((i) => i.id === zone); return iface && this.net.linkState(d, iface).up && this.addrs(d, iface).length ? { iface, dest: 'fe80::/10', source: 'L' } : undefined }
    return this.routes(d).find((r) => sameNet6(g, r.net, r.prefix))
  }
  /** Source address selection, shortened: same scope first, then the longest common prefix. */
  source(d: Device, dst: string): string {
    const g = parse6(dst.split('%')[0])!, r = this.lookup(d, dst), all = (r ? this.addrs(d, r.iface) : []), near = local(g) || (multi(g) && (g[0] & 15) === 2)
    const common = (a: number[]) => { let n = 0; while (n < 128 && sameNet6(a, g, n + 1)) n++; return n }
    const pick = near ? all[0] : all.filter((a) => !local(a.ip)).sort((a, b) => common(b.ip) - common(a.ip))[0] ?? d.ifaces.flatMap((i) => this.addrs(d, i)).find((a) => !local(a.ip)) ?? all[0]
    return pick ? short6(pick.ip) : '::'
  }

  private frame(d: Device, i: Iface, mac: string, ip: IpPacket, t: number) { this.net.transmit(d, i, { uid: this.net.nextId(), src: i.mac, dst: mac, ip }, t) }
  private cache(d: Device) { if (!this.neigh.has(d.id)) this.neigh.set(d.id, new Map()); return this.neigh.get(d.id)! }

  send(d: Device, pkt: IpPacket, t: number, quiet = false): { code: string; reason: string } | null {
    const [dst] = pkt.dst.split('%'), g = parse6(dst)!, r = this.lookup(d, pkt.dst), log = this.net.log.bind(this.net)
    pkt = { ...pkt, dst }
    if (!r) {
      const s = this.net.linkState(d, d.ifaces[0]), any = d.ifaces.some((i) => this.addrs(d, i).length)
      const code = !any ? 'no-ip' : isHost(d) && !s.up ? 'link-down' : 'no-route'
      const reason = code === 'no-ip' ? `${d.name} has no IPv6 address.` : code === 'link-down' ? `${d.name}'s link is down: ${s.why}.` : local(g) || multi(g) ? `${d.name} must be told the interface for ${dst}, for example ${dst}%g0/0.` : `${d.name} has no IPv6 route to ${dst}.`
      log(t, d, 3, 'drop', reason); return { code, reason }
    }
    const nh = r.nextHop ?? dst
    if (!quiet && !multi(g)) log(t, d, 3, 'route', r.nextHop ? `${d.name}: ${dst} matches ${r.dest}, so the packet goes to ${nh} on ${r.iface.id}.` : `${d.name}: ${dst} is on the link at ${r.iface.id}, so it can be delivered directly.`)
    const mtu = r.iface.mtu ?? 1500
    if ((pkt.size ?? 0) > mtu) { const reason = `The packet has ${pkt.size} bytes, but ${r.iface.id} of ${d.name} carries only ${mtu}. An IPv6 router never fragments.`; log(t, d, 3, 'drop', reason); return { code: 'frag', reason } }
    if (multi(g)) { this.frame(d, r.iface, groupMac(g), pkt, t); return null }
    const mac = this.cache(d).get(nh); if (mac) { this.frame(d, r.iface, mac, pkt, t); return null }
    const asked = this.waiting.some((w) => w.dev === d && w.nextHop === nh); this.waiting.push({ dev: d, iface: r.iface, nextHop: nh, pkt })
    if (!asked) {
      const sol = solicited6(parse6(nh)!)
      log(t, d, 2, 'arp', `${d.name} does not know the MAC address of ${nh}, so it sends a neighbour solicitation to ${sol}.`)
      this.frame(d, r.iface, groupMac(parse6(sol)!), { src: this.source(d, `${nh}%${r.iface.id}`), dst: sol, ttl: 255, proto: 'ICMP', nd: { op: 'NS', target: nh, mac: r.iface.mac } }, t)
    }
    return null
  }

  private error(d: Device, i: Iface, orig: IpPacket, type: 'time-exceeded' | 'unreachable', code: NonNullable<IpPacket['icmp']>['code'], t: number) {
    if (orig.icmp && orig.icmp.type !== 'echo-request') return
    const me = this.addrs(d, i).at(-1); if (!me) return
    this.net.log(t, d, 3, 'info', `${d.name} reports back to ${orig.src}: ICMPv6 ${type === 'time-exceeded' ? 'time exceeded' : code === 'frag' ? 'packet too big' : 'destination unreachable'}.`)
    this.send(d, { src: short6(me.ip), dst: orig.src, ttl: 64, proto: 'ICMP', icmp: { type, code, seq: orig.icmp?.seq ?? 0 } }, t, true)
  }

  receive(d: Device, i: Iface, frame: Frame, t: number) {
    const p = frame.ip!, log = this.net.log.bind(this.net)
    if (!this.addrs(d, i).length) { log(t, d, 3, 'ignore', `${d.name} does not use IPv6 on ${i.id} and ignores the packet.`, { frame }); return }
    if (p.nd) return this.discovery(d, i, frame, t)
    const g = parse6(p.dst)!
    if (multi(g) || this.owns(d, p.dst)) return this.net.deliver(d, i, p, t)
    if (!isRouter(d)) { log(t, d, 3, 'drop', `${d.name} is not a router and discards a packet for ${p.dst}.`); return }
    if (local(g) || local(parse6(p.src)!)) { log(t, d, 3, 'drop', `${d.name} never forwards link-local addresses and discards the packet.`); return }
    if (d.type === 'firewall') { log(t, d, 4, 'drop', `${d.name} has no rules for IPv6 and discards the packet.`); return }
    if (p.ttl <= 1) { log(t, d, 3, 'drop', `${d.name}: the hop limit reached 0, the packet is discarded.`); this.error(d, i, p, 'time-exceeded', undefined, t); return }
    const err = this.send(d, { ...p, ttl: p.ttl - 1 }, t)
    if (err?.code === 'frag') this.error(d, i, p, 'unreachable', 'frag', t)
    else if (err) this.error(d, i, p, 'unreachable', 'net', t)
  }

  private discovery(d: Device, i: Iface, frame: Frame, t: number) {
    const p = frame.ip!, n = p.nd!, log = this.net.log.bind(this.net)
    if (n.op === 'RS') { if (isRouter(d) && i.ra) { log(t, d, 3, 'info', `${d.name} answers the router solicitation with its advertisement.`, { frame }); this.advertise(d, i, t) } else log(t, d, 3, 'ignore', `${d.name} does not advertise itself on ${i.id} and stays silent.`, { frame }); return }
    if (n.op === 'RA') {
      if (!isHost(d) || !d.v6?.auto) { log(t, d, 3, 'ignore', `${d.name} does not configure itself from router advertisements.`, { frame }); return }
      const l = this.learned.get(d.id) ?? { addrs: [], routers: [] }; this.learned.set(d.id, l); this.cache(d).set(p.src, frame.src)
      const known = l.routers.find((x) => x.ip === p.src); if (known) known.high = !!n.high; else l.routers.push({ ip: p.src, high: !!n.high })
      const c = cidr6(n.prefix)
      if (c && c.prefix !== 64) { log(t, d, 3, 'info', `${d.name} cannot form an address from ${n.prefix}: autoconfiguration needs a /64.`, { frame }); return }
      if (c && !l.addrs.some((a) => sameNet6(a.ip, c.ip, 64))) l.addrs.push({ ip: [...c.ip.slice(0, 4), ...eui64(i.mac)!], prefix: 64 })
      log(t, d, 3, 'info', `${d.name} learns from the advertisement: default router ${p.src}, prefix ${n.prefix ?? 'none'}.`, { frame }); return
    }
    if (n.op === 'NS') {
      if (!this.addrs(d, i).some((a) => short6(a.ip) === n.target)) { log(t, d, 2, 'ignore', `${d.name} is in the same multicast group, but ${n.target} is not its address.`, { frame }); return }
      this.cache(d).set(p.src, n.mac!)
      log(t, d, 2, 'arp', `${d.name} owns ${n.target} and answers with a neighbour advertisement.`, { frame })
      this.frame(d, i, n.mac!, { src: n.target!, dst: p.src, ttl: 255, proto: 'ICMP', nd: { op: 'NA', target: n.target, mac: i.mac } }, t); return
    }
    this.cache(d).set(n.target!, n.mac!)
    log(t, d, 2, 'arp', `${d.name} stores ${n.target} = ${n.mac} in its neighbour cache.`, { frame })
    const ready = this.waiting.filter((w) => w.dev === d && w.nextHop === n.target); this.waiting = this.waiting.filter((w) => !ready.includes(w))
    for (const w of ready) this.frame(d, w.iface, n.mac!, w.pkt, t)
  }
  private advertise(d: Device, i: Iface, t: number) {
    const own = cidr6(i.ip6), c = own && !local(own.ip) ? own : null
    this.frame(d, i, groupMac(parse6(ALL_NODES)!), { src: short6(this.linkLocal(i)), dst: ALL_NODES, ttl: 255, proto: 'ICMP', nd: { op: 'RA', mac: i.mac, prefix: c ? `${short6(network6(c.ip, c.prefix))}/${c.prefix}` : undefined, high: i.ra === 'high' || undefined } }, t)
  }
  /** Router solicitation of a host that configures itself. */
  solicit(d: Device) {
    const i = d.ifaces[0]; this.learned.delete(d.id)
    this.net.log(0, d, 3, 'info', `${d.name} gives itself the link-local address ${short6(this.linkLocal(i))} and asks for routers at ${ALL_ROUTERS}.`)
    this.frame(d, i, groupMac(parse6(ALL_ROUTERS)!), { src: short6(this.linkLocal(i)), dst: ALL_ROUTERS, ttl: 255, proto: 'ICMP', nd: { op: 'RS', mac: i.mac } }, 0)
  }
  /** Nothing is on the wires any more: whoever still waits for a neighbour gives up. Returns whether new traffic arose. */
  giveUp(t: number): boolean {
    const lost = this.waiting; this.waiting = []
    for (const w of lost) {
      this.net.log(t, w.dev, 2, 'drop', `Nobody answered the neighbour solicitation for ${w.nextHop}: ${w.dev.name} gives up on the packet.`)
      if (this.owns(w.dev, w.pkt.src)) this.net.inbox.push({ dev: w.dev.id, t, pkt: { ...w.pkt, proto: 'ICMP', icmp: { type: 'unreachable', code: 'host', seq: -1 }, dst: w.pkt.src } })
      else this.error(w.dev, this.lookup(w.dev, w.pkt.src)?.iface ?? w.iface, w.pkt, 'unreachable', 'host', t)
    }
    return lost.length > 0
  }
}
