/** Practical lab engine: declarative checks evaluated against a learner's topology by the simulator. */
import { broadcastOf, fmtIp, networkOf, parseCidr, parseIp, sameSubnet } from './ip.ts'
import { same, shuffled } from './questions.ts'
import { inVlanList } from './sim/build.ts'
import { ospfNeighbors } from './sim/control.ts'
import { firstRule, Net } from './sim/engine.ts'
import { cli, hasCli, isSaved, runningConfig } from './sim/ios.ts'
import { phyOf } from './sim/phy.ts'
import { cidr6, isV6, sameNet6 } from './sim/six.ts'
import { exec, fullCommand, refused } from './sim/terminal.ts'
import { https } from './sim/tls.ts'
import type { Device, DeviceType, Topology } from './sim/types.ts'

export type Check =
  | { is: 'ping'; from: string; to: string; ok?: boolean }          // `to` is a device name; pings its first address
  | { is: 'pingIp'; from: string; ip: string; ok?: boolean }
  | { is: 'http'; from: string; target: string; port?: number; ok?: boolean }
  | { is: 'resolve'; from: string; name: string; answer: string }
  | { is: 'nxdomain'; from: string; name: string }                  // the name server answers, and the name does not exist
  | { is: 'asks'; dev: string; server: string }                    // name server in use
  | { is: 'leased'; dev: string; cidr?: string; ip?: string }
  | { is: 'addressIn'; dev: string; cidr: string }
  | { is: 'address'; dev: string; ip: string }                      // exactly this address with this prefix, on any interface
  | { is: 'range'; dev: string; start: string; end: string; gateway?: string; dns?: string } // DHCP server with exactly this range
  | { is: 'switched'; devs: string[] }                              // each of these is cabled straight to a switch
  | { is: 'uniqueIps' }
  | { is: 'pingSize'; from: string; to: string; size: number }      // whole IP packet of this size, don’t fragment
  | { is: 'path'; from: string; to: string; via: string[] }         // traceroute hops (device names) in order
  | { is: 'root'; dev: string; without?: string }                   // Spanning Tree root, or the root once `without` has failed
  | { is: 'stp'; devs: string[] }                                   // Spanning Tree runs on all of these
  | { is: 'rootPort'; dev: string; via: string }                    // the root port of this switch leads to that one
  | { is: 'uplink'; dev: string; to: string }                       // the cable between these two switches is up at both ends
  | { is: 'noLoop' }
  | { is: 'natted'; from: string; to: string; as: string }          // `to` sees traffic of `from` coming from address `as`
  | { is: 'routeCount'; dev: string; max: number }                  // static routes used
  | { is: 'noSpare'; dev: string }                                  // firewall has no rule that permits everything, however it is written
  | { is: 'closed'; dev: string; from: string; to: string; except?: { proto?: string; port?: number; src?: string; dst?: string }[] } // the rules let nothing else pass; `src`/`dst` may be a device name
  | { is: 'count'; type: DeviceType; min: number }
  | { is: 'linked'; a: string; b: string }
  | { is: 'vlan'; dev: string; vlan: number }                       // the switch port this host is plugged into
  | { is: 'trunk'; a: string; b: string; vlans: number[]; not?: number[] } // both ends of the link between two switches agree and carry these VLANs
  | { is: 'adjacent'; a: string; b: string; not?: boolean }         // OSPF neighbours, or with `not` explicitly no neighbours
  | { is: 'snooping'; dev: string }                               // DHCP snooping active and not every port trusted
  | { is: 'survives'; down?: string; cut?: [string, string]; from: string; to: string } // still reachable after a device or link fails
  | { is: 'static'; dev: string }                                   // address set by hand, not leased
  | { is: 'ping6'; from: string; to: string; ok?: boolean }         // `to`: an IPv6 address, or a device name for its first address beyond the link
  | { is: 'addr6'; dev: string; cidr: string; not?: boolean }       // has (or, with `not`, has no) IPv6 address in this network
  | { is: 'router6'; dev: string; via: string }                     // the default router of this host is that device
  | { is: 'raGuard'; dev: string }                                  // on, and not every connected port trusted
  | { is: 'cleanLink'; dev: string }                                // both ends of this host's cable negotiate, full duplex, no errors
  | { is: 'uniqueMacs' }                                            // and every address of a host is an individual one
  | { is: 'inTurn'; from: string; to: string[] }                    // pings one after the other in the same network, so learned addresses matter
  | { is: 'ran'; dev: string; cmd: string; works?: boolean }        // a command matching this pattern was run on the device; with `works` it also succeeds now
  | { is: 'config'; dev: string; line: string; not?: boolean; say: string } // the running configuration has (or has not) a line matching this pattern; `say` is the message otherwise
  | { is: 'saved'; dev: string }                                    // the running configuration would survive a restart
  | { is: 'https'; from: string; host: string; ok?: boolean }       // connection on port 443 with a certificate the client accepts
  | { is: 'answer'; accept: string[] }                              // typed answer, see LabTask.input
  | { is: 'choice'; answer: string }                                // written diagnosis, see LabTask.options

export interface LabTask { id: string; text: string; hint?: string; checks: Check[]; options?: string[]; input?: string; explain?: string } // input: what the field for a typed answer expects
export interface Lab {
  id: string; title: string; minutes: number; scenario: string; objectives: string[]; start: Topology
  palette: DeviceType[]                // device types the learner may add; empty = the inventory is fixed
  locked: string[]                     // devices whose configuration must stay as delivered
  cli?: boolean                        // routers and switches are configured in the terminal only
  tools: string[]; tasks: LabTask[]; quietFeedback?: boolean // troubleshooting labs do not reveal the cause
  debrief: string
}
export type PublicLab = Omit<Lab, 'tasks' | 'debrief'> & { tasks: { id: string; text: string; hint?: string; options?: string[]; input?: string; keep?: boolean }[] }
export interface LabSubmission { net: Topology; log: { dev: string; cmd: string }[]; answers: Record<string, string> }
export interface LabTaskResult { id: string; ok: boolean; message: string }

const atStart = new WeakMap<Lab, Set<string>>()
/** Tasks that are already fulfilled before the learner begins: something that works, or is closed, and has to stay so. */
export function keeps(lab: Lab): Set<string> {
  let k = atStart.get(lab)
  if (!k) atStart.set(lab, (k = new Set(gradeLab(lab, { net: structuredClone(lab.start), log: [], answers: {} }).results.filter((r) => r.ok).map((r) => r.id))))
  return k
}
/** What the browser may see. The order of the options depends on `seed`, so that their position says nothing. */
export const publicLab = (lab: Lab, seed = ''): PublicLab => {
  const { tasks, debrief: _d, ...rest } = lab, keep = keeps(lab)
  return { ...rest, tasks: tasks.map(({ id, text, hint, options, input }) => ({ id, text, hint, ...(input ? { input } : {}), options: options && shuffled(options, `${seed}|${lab.id}|${id}`), ...(keep.has(id) ? { keep: true } : {}) })) }
}

const firstAddr = (net: Net, d: Device) => d.ifaces.map((i) => net.addr(d, i)?.ip).find(Boolean)

function run(c: Check, topo: Topology, sub: LabSubmission, taskId: string, lab: Lab): string | null {
  const net = new Net(structuredClone(topo)) // a fresh network per check: no learned state leaks between tasks
  const dev = (n: string) => net.find(n)
  const missing = (n: string) => `${n} is not in the topology.`
  switch (c.is) {
    case 'ping': case 'pingIp': {
      const f = dev(c.from); if (!f) return missing(c.from)
      let ip: string | undefined
      if (c.is === 'ping') { const t = dev(c.to); if (!t) return missing(c.to); ip = firstAddr(net, t); if (!ip) return `${c.to} has no IP address.` } else ip = c.ip
      const r = net.ping(f.id, ip), label = c.is === 'ping' ? c.to : c.ip
      if ((c.ok ?? true) === r.ok) return null
      return r.ok ? `${c.from} can still reach ${label}, but it should not.` : `${c.from} cannot reach ${label}. ${r.reason}`
    }
    case 'http': {
      const f = dev(c.from); if (!f) return missing(c.from)
      const t = parseIp(c.target) === null && dev(c.target) ? firstAddr(net, dev(c.target)!) ?? c.target : c.target
      const r = net.tcp(f.id, t, c.port ?? 80)
      if ((c.ok ?? true) === r.ok) return null
      return r.ok ? `${c.from} can still open ${c.target}${c.port ? ` on port ${c.port}` : ''}, but it should not.` : `${c.from} cannot open ${c.target}. ${r.reason}`
    }
    case 'nxdomain': { const f = dev(c.from); if (!f) return missing(c.from); const r = net.resolve(f.id, c.name); return r.code === 'nxdomain' ? null : r.ok ? `${c.from} still finds ${c.name}.` : `${c.from} gets no answer about ${c.name}. ${r.reason}` }
    case 'asks': { const f = dev(c.dev); return !f ? missing(c.dev) : net.dnsOf(f) === c.server ? null : `${c.dev} uses another name server.` }
    case 'resolve': { const f = dev(c.from); if (!f) return missing(c.from); const r = net.resolve(f.id, c.name); return r.answer === c.answer ? null : r.ok ? `${c.name} resolves to ${r.answer}, which is not the right server.` : `${c.from} cannot resolve ${c.name}. ${r.reason}` }
    case 'leased': { const d = dev(c.dev); return !d ? missing(c.dev) : !d.dhcp ? `${c.dev} is not set to obtain its address automatically.` : !net.leases.has(d.id) ? `${c.dev} did not receive a DHCP lease.` : c.ip && net.leases.get(d.id)!.ip !== c.ip ? `${c.dev} received ${net.leases.get(d.id)!.ip}, not ${c.ip}.` : c.cidr && !sameSubnet(parseIp(net.leases.get(d.id)!.ip)!, parseIp(c.cidr.split('/')[0])!, +c.cidr.split('/')[1]) ? `${c.dev} received ${net.leases.get(d.id)!.ip}, which is not in ${c.cidr}.` : null }
    case 'addressIn': { const d = dev(c.dev), [n, p] = c.cidr.split('/'); if (!d) return missing(c.dev); const a = d.ifaces.map((i) => net.addr(d, i)).find((x) => x && sameSubnet(parseIp(x.ip)!, parseIp(n)!, +p)); return !a ? `${c.dev} has no address in ${c.cidr}.` : a.prefix !== +p ? `${c.dev} uses /${a.prefix}, but the plan calls for /${p}.` : null }
    case 'address': { const d = dev(c.dev); if (!d) return missing(c.dev); return d.ifaces.some((i) => { const a = net.addr(d, i); return a && `${a.ip}/${a.prefix}` === c.ip }) ? null : `${c.dev} does not have the address from the plan, ${c.ip}.` }
    case 'range': {
      const d = dev(c.dev); if (!d) return missing(c.dev)
      const p = [d.services?.dhcp, ...(d.services?.pools ?? [])].find((x) => x && parseIp(x.start) !== null && sameSubnet(parseIp(x.start)!, parseIp(c.start)!, 24))
      return !p ? `${c.dev} has no DHCP range for the network of ${c.start}.` : p.start !== c.start || p.end !== c.end ? `The DHCP range on ${c.dev} is ${p.start} to ${p.end}; the plan says ${c.start} to ${c.end}.` : c.gateway && p.gateway !== c.gateway ? `The DHCP range from ${c.start} does not hand out the gateway ${c.gateway}.` : c.dns && p.dns !== c.dns ? `The DHCP range from ${c.start} does not hand out the DNS server ${c.dns}.` : null
    }
    case 'switched': { for (const n of c.devs) { const d = dev(n); if (!d) return missing(n); if (!topo.links.some((l) => [l.a[0], l.b[0]].includes(d.id) && topo.devices.some((x) => x.type === 'switch' && x.id !== d.id && [l.a[0], l.b[0]].includes(x.id)))) return `${n} is not cabled to a switch.` } return null }
    case 'stp': { for (const n of c.devs) { const d = dev(n); if (!d) return missing(n); if (d.stp === undefined) return `Spanning Tree is off on ${n}.` } return null }
    case 'uniqueIps': { const all = topo.devices.flatMap((d) => d.ifaces.map((i) => net.addr(d, i)?.ip).filter((x): x is string => !!x)); const dup = all.find((x, i) => all.indexOf(x) !== i); return dup ? `${dup} is used by more than one device.` : null }
    case 'pingSize': { const a = dev(c.from), b = dev(c.to); if (!a || !b) return missing(!a ? c.from : c.to); const ip = firstAddr(net, b); if (!ip) return `${c.to} has no IP address.`; const r = net.ping(a.id, ip, undefined, c.size, true); return r.ok ? null : `A ${c.size}-byte packet from ${c.from} does not reach ${c.to}. ${r.reason}` }
    case 'path': { const a = dev(c.from), b = dev(c.to); if (!a || !b) return missing(!a ? c.from : c.to); const ip = firstAddr(net, b); if (!ip) return `${c.to} has no IP address.`; const r = net.traceroute(a.id, ip), names = r.hops.map((h) => (h ? topo.devices.find((d) => net.owns(d, h))?.name ?? h : '*')); return r.ok && names.slice(0, -1).join() === c.via.join() ? null : `The path from ${c.from} to ${c.to} is ${names.join(' → ') || 'broken'}.` }
    case 'root': {
      const d = dev(c.dev), gone = c.without && dev(c.without); if (gone && d) {
        const t = { devices: topo.devices.filter((x) => x.id !== gone.id), links: topo.links.filter((l) => l.a[0] !== gone.id && l.b[0] !== gone.id) }, r = new Net(structuredClone(t)).stp.root
        return r === d.id ? null : `If ${c.without} fails, ${topo.devices.find((x) => x.id === r)?.name ?? 'nobody'} becomes the root, not ${c.dev}.`
      }
      return !d ? missing(c.dev) : net.stp.root === d.id ? null : `The root bridge is ${(net.stp.root && net.device(net.stp.root)?.name) || 'not elected'}.` }
    case 'rootPort': { const d = dev(c.dev), v = dev(c.via); if (!d || !v) return missing(!d ? c.dev : c.via); const p = d.ifaces.find((i) => i.id === net.stp.info.get(d.id)?.rootPort), peer = p && net.linkState(d, p).peer; return peer === v ? null : peer ? `The root port of ${c.dev} leads to ${peer.name}, not to ${c.via}.` : `${c.dev} has no root port.` }
    case 'uplink': { const d = dev(c.dev), v = dev(c.to); if (!d || !v) return missing(!d ? c.dev : c.to); return d.ifaces.some((i) => { const l = net.linkState(d, i); return l.up && l.peer === v }) ? null : `The link between ${c.dev} and ${c.to} is not up.` }
    case 'noLoop': { for (const d of topo.devices.filter((x) => ['pc', 'laptop', 'server'].includes(x.type))) { const ip = firstAddr(net, d); if (ip) net.ping(d.id, ip.replace(/\d+$/, '253')) } return net.loopDetected ? 'A broadcast still circulates: there is an active loop.' : null }
    case 'natted': { const a = dev(c.from), b = dev(c.to); if (!a || !b) return missing(!a ? c.from : c.to); const ip = firstAddr(net, b); if (!ip) return `${c.to} has no IP address.`; const r = net.ping(a.id, ip), seen = r.trace.find((s) => s.dev === b.id && s.kind === 'deliver')?.text; const hop = [...r.trace].reverse().find((s) => s.to === b.id && s.frame?.ip?.icmp?.type === 'echo-request')?.frame?.ip?.src; return !seen || !hop ? `${c.from} does not reach ${c.to}. ${r.reason}` : hop === c.as ? null : `${c.to} sees ${c.from} as ${hop}, expected ${c.as}.` }
    case 'routeCount': { const d = dev(c.dev); if (!d) return missing(c.dev); const n = d.routes?.length ?? 0; return n <= c.max ? null : `${c.dev} still has ${n} static routes; at most ${c.max} are allowed.` }
    case 'noSpare': {
      const d = dev(c.dev); if (!d) return missing(c.dev)
      // Two documentation addresses that occur in no lab: whoever lets them talk permits everything.
      const open = d.acl?.some((r) => r.action === 'permit' && r.src === 'any' && r.dst === 'any' && r.port === undefined) || ['tcp', 'udp', 'icmp'].some((p) => d.acl?.[firstRule(d.acl, p, parseIp('192.0.2.77')!, parseIp('192.0.2.99')!, 3389)]?.action === 'permit')
      return open ? `${c.dev} contains a rule that permits everything.` : null
    }
    case 'closed': {
      const d = dev(c.dev); if (!d) return missing(c.dev)
      const range = (s: string) => { const at = s === 'any' ? '0.0.0.0/0' : parseIp(s.split('/')[0]) === null ? (dev(s) && firstAddr(net, dev(s)!)) ?? '0.0.0.0/32' : s, x = parseCidr(at.includes('/') ? at : `${at}/32`); return x ? [networkOf(x.ip, x.prefix), broadcastOf(x.ip, x.prefix)] : [0, 0] }
      const inside = (ip: number, s?: string) => { if (!s) return true; const [a, b] = range(s); return ip >= a && ip <= b }, acl = d.acl ?? [], ex = c.except ?? []
      // Rules and exceptions divide the addresses into intervals. Within one interval every address is treated alike, so its first address speaks for all.
      const marks = (area: string, all: (string | undefined)[]) => { const [lo, hi] = range(area); return [...new Set([lo, ...all.filter((x): x is string => !!x).flatMap((x) => { const [a, b] = range(x); return [a, b + 1] })])].filter((x) => x >= lo && x <= hi).sort((x, y) => x - y).map((x, i, m) => (x + 1 < (m[i + 1] ?? hi) ? x + 1 : x)) } // .1 rather than .0: a host, not the network
      const src = marks(c.from, [...acl.map((r) => r.src), ...ex.map((e) => e.src)]), dst = marks(c.to, [...acl.map((r) => r.dst), ...ex.map((e) => e.dst)]), named = [...new Set([...acl, ...ex].map((r) => r.port).filter((x): x is number => x !== undefined))], other = [3389, 3390, 3391, 3392].find((p) => !named.includes(p))!
      for (const proto of ['tcp', 'udp', 'icmp']) for (const port of proto === 'icmp' ? [undefined] : [...named, other]) for (const s of src) for (const t of dst) {
        if (ex.some((e) => (!e.proto || e.proto === proto) && (e.port === undefined || e.port === port) && inside(s, e.src) && inside(t, e.dst))) continue
        const n = firstRule(acl, proto, s, t, port)
        if (n >= 0 && acl[n].action === 'permit') return `Rule ${n + 1} of ${c.dev} permits more than necessary, for example ${proto.toUpperCase()}${port ? ` port ${port}` : ''} from ${fmtIp(s)} to ${fmtIp(t)}.`
      }
      return null
    }
    case 'count': { const n = topo.devices.filter((d) => d.type === c.type).length; return n >= c.min ? null : `The topology has ${n} of at least ${c.min} required devices of type "${c.type}".` }
    case 'linked': { const a = dev(c.a), b = dev(c.b); if (!a || !b) return missing(!a ? c.a : c.b); return topo.links.some((l) => [l.a[0], l.b[0]].includes(a.id) && [l.a[0], l.b[0]].includes(b.id)) ? null : `${c.a} is not connected to ${c.b}.` }
    case 'vlan': { const d = dev(c.dev); if (!d) return missing(c.dev); const s = net.linkState(d, d.ifaces[0]); return s.peerIf && (s.peerIf.vlan ?? 1) === c.vlan && s.peerIf.mode !== 'trunk' ? null : `${c.dev}'s switch port is not an access port in VLAN ${c.vlan}.` }
    case 'trunk': {
      const a = dev(c.a), b = dev(c.b); if (!a || !b) return missing(!a ? c.a : c.b)
      const l = topo.links.find((x) => [x.a[0], x.b[0]].includes(a.id) && [x.a[0], x.b[0]].includes(b.id)); if (!l) return `${c.a} is not connected to ${c.b}.`
      const ends = [l.a, l.b].map(([d, i]) => ({ d: topo.devices.find((x) => x.id === d)!, i: topo.devices.find((x) => x.id === d)!.ifaces.find((x) => x.id === i)! }))
      if (ends[0].d.type === 'switch' && ends[1].d.type === 'switch' && (ends[0].i.native ?? 1) !== (ends[1].i.native ?? 1)) return `The native VLAN differs between ${c.a} and ${c.b}.`
      for (const e of ends.filter((x) => x.d.type === 'switch')) {
        if (e.i.mode !== 'trunk') return `${e.d.name} ${e.i.id} is not a trunk.`
        const no = c.vlans.find((v) => !inVlanList(e.i.allowed, v)), yes = c.not?.find((v) => inVlanList(e.i.allowed, v))
        if (no) return `${e.d.name} ${e.i.id} does not carry VLAN ${no}.`
        if (yes) return `${e.d.name} ${e.i.id} still carries VLAN ${yes}.`
      }
      return null
    }
    case 'adjacent': {
      const a = dev(c.a), b = dev(c.b); if (!a || !b) return missing(!a ? c.a : c.b)
      const on = ospfNeighbors(net, a).some((n) => n.peer.id === b.id); return on !== !!c.not ? null : on ? `${c.a} and ${c.b} are still OSPF neighbours.` : `${c.a} and ${c.b} are not OSPF neighbours.`
    }
    case 'snooping': { const d = dev(c.dev); if (!d) return missing(c.dev); const open = d.ifaces.filter((i) => i.trusted && net.linkState(d, i).up).length; return !d.snooping ? `DHCP snooping is off on ${c.dev}.` : open > 1 ? `${c.dev} trusts ${open} connected ports; only the one towards the DHCP server should be trusted.` : null }
    case 'survives': {
      const t = structuredClone(topo), gone = c.down && dev(c.down)?.id, [x, y] = c.cut?.map((n) => dev(n)?.id) ?? []
      t.links = t.links.filter((l) => { const e = [l.a[0], l.b[0]]; return !(gone && e.includes(gone)) && !(x && y && e.includes(x) && e.includes(y)) })
      const n = new Net(t), a = dev(c.from), b = dev(c.to); if (!a || !b) return missing(!a ? c.from : c.to)
      const ip = firstAddr(n, n.device(b.id)!); if (!ip) return `${c.to} has no IP address.`
      const r = n.ping(a.id, ip); return r.ok ? null : `If ${c.down ?? `the link ${c.cut!.join('–')}`} fails, ${c.from} no longer reaches ${c.to}. ${r.reason}`
    }
    case 'ping6': { const f = dev(c.from), t = isV6(c.to) ? undefined : dev(c.to); if (!f || (!t && !isV6(c.to))) return missing(!f ? c.from : c.to); const ip = t ? net.six.global(t) : c.to; if (!ip) return `${c.to} has no global IPv6 address.`; const r = net.ping(f.id, ip); return (c.ok ?? true) === r.ok ? null : r.ok ? `${c.from} can still reach ${c.to}, but it should not.` : `${c.from} cannot reach ${c.to}. ${r.reason}` }
    case 'addr6': { const d = dev(c.dev), n = cidr6(c.cidr)!; if (!d) return missing(c.dev); const a = d.ifaces.flatMap((i) => net.six.addrs(d, i)).find((x) => sameNet6(x.ip, n.ip, n.prefix)); return c.not ? (a ? `${c.dev} still has an address in ${c.cidr}.` : null) : !a ? `${c.dev} has no address in ${c.cidr}.` : a.prefix !== n.prefix ? `${c.dev} uses /${a.prefix}, but the plan calls for /${n.prefix}.` : null }
    case 'router6': { const d = dev(c.dev), v = dev(c.via); if (!d || !v) return missing(!d ? c.dev : c.via); const g = net.six.gateway(d); return !g ? `${c.dev} has no default router for IPv6.` : net.six.owns(v, g) ? null : `The default router of ${c.dev} is ${g}, which is not ${c.via}.` }
    case 'raGuard': { const d = dev(c.dev); if (!d) return missing(c.dev); const open = d.ifaces.filter((i) => i.trusted && net.linkState(d, i).up).length; return !d.v6?.raGuard ? `RA Guard is off on ${c.dev}.` : open > 1 ? `${c.dev} trusts ${open} connected ports; only the one towards the router should be trusted.` : null }
    case 'cleanLink': {
      const d = dev(c.dev); if (!d) return missing(c.dev); const s = net.linkState(d, d.ifaces[0]); if (!s.up) return `${c.dev} has no link: ${s.why}.`
      const ends = [phyOf(net, d, d.ifaces[0]), phyOf(net, s.peer!, s.peerIf!)], fixed = [[d, d.ifaces[0]] as const, [s.peer!, s.peerIf!] as const].find(([, i]) => i.phy)
      return ends.some((e) => e!.crc + e!.runts + e!.late > 0) ? `The link of ${c.dev} still counts errors.` : fixed ? `${fixed[0].name} ${fixed[1].id} is still set to a fixed mode.` : null
    }
    case 'uniqueMacs': { const all = topo.devices.filter((d) => ['pc', 'laptop', 'server'].includes(d.type)).flatMap((d) => d.ifaces.map((i) => ({ d, m: i.mac }))), dup = all.find((x, i) => all.findIndex((y) => y.m === x.m) !== i), group = all.find((x) => parseInt(x.m.slice(0, 2), 16) & 1); return dup ? `${dup.m} is used by more than one device.` : group ? `${group.d.name} has a group address as its own address.` : null }
    case 'inTurn': { const f = dev(c.from); if (!f) return missing(c.from); for (const n of c.to) { const t = dev(n); if (!t) return missing(n); const ip = firstAddr(net, t); if (!ip) return `${n} has no IP address.`; const r = net.ping(f.id, ip); if (!r.ok) return `${c.from} cannot reach ${n}. ${r.reason}` } return null }
    case 'static': { const d = dev(c.dev); return !d ? missing(c.dev) : d.dhcp ? `${c.dev} still takes its address from DHCP.` : null }
    case 'ran': {
      const d = dev(c.dev), re = new RegExp(c.cmd, 'i'); if (!d) return missing(c.dev)
      // The browser reports what was typed. Here it is typed once more, so a command that the device does not understand earns nothing.
      const typed = sub.log.filter((l) => l.dev === d.id && (re.test(l.cmd) || re.test(fullCommand(net, d, l.cmd)))).slice(-20).map((l) => (hasCli(d) ? cli(new Net(structuredClone(topo)), d.id, l.cmd, { mode: 'exec' }, lab.locked.includes(d.id)) : exec(new Net(structuredClone(topo)), d.id, l.cmd)))
      return !typed.some((r) => !refused(r)) ? `Run the command from ${c.dev}'s terminal first.` : c.works && !typed.some((r) => r.op?.ok) ? `The command was run on ${c.dev}, but it did not reach its target.` : null
    }
    case 'config': { const d = dev(c.dev); if (!d) return missing(c.dev); return runningConfig(d).some((l) => new RegExp(c.line, 'i').test(l)) === !c.not ? null : c.say }
    case 'saved': { const d = dev(c.dev); return !d ? missing(c.dev) : isSaved(d) ? null : `The configuration of ${c.dev} is not saved: a restart would undo it.` }
    case 'https': { const f = dev(c.from); if (!f) return missing(c.from); const r = https(net, f.id, c.host); return (c.ok ?? true) === r.ok ? null : r.ok ? `${c.from} can still open ${c.host} over HTTPS, but it should not.` : `${c.from} cannot open https://${c.host}. ${r.reason}` }
    case 'answer': { const a = sub.answers[taskId]?.trim(); return !a ? 'Type your answer.' : c.accept.some((x) => same({ prompt: '' }, x, a)) ? null : 'That is not right. Look again and compare.' }
    case 'choice': { const a = sub.answers[taskId]; return !a ? 'Choose your diagnosis.' : a === c.answer ? null : 'That does not match the evidence. Collect more facts and compare them.' }
  }
}

/** Makes JSON comparable: the order in which an object’s fields were written carries no meaning. */
const sorted = (_: string, v: unknown) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v)

export function gradeLab(lab: Lab, sub: LabSubmission): { results: LabTaskResult[]; correct: number; total: number; passed: boolean; tampered?: string } {
  // Start devices must still exist, and locked ones must be unchanged (position and name do not matter).
  const strip = (d: Device) => JSON.stringify({ i: d.ifaces, g: d.gateway, n: d.dns, h: d.dhcp, r: d.routes, a: d.acl, s: d.services, w: d.wifi, t: d.nat, o: d.ospf, p: d.stp, m: d.snooping, v: d.v6, f: d.hostfw, x: d.admin, l: d.vlans }, sorted)
  let tampered: string | undefined
  for (const d of lab.start.devices) {
    const now = sub.net.devices.find((x) => x.id === d.id)
    if (!now || now.type !== d.type || now.name !== d.name) tampered ??= `${d.name} must stay in the topology with its original name.`
    else if (lab.locked.includes(d.id) && strip(now) !== strip(structuredClone(d))) tampered ??= `${d.name} is not yours to change in this scenario. Reset it to its original configuration.`
  }
  const extra = sub.net.devices.find((x) => !lab.start.devices.some((d) => d.id === x.id) && !lab.palette.includes(x.type))
  if (extra) tampered ??= `${extra.name} is not part of the available inventory.`
  const results = lab.tasks.map((t) => {
    if (tampered) return { id: t.id, ok: false, message: tampered }
    const fail = t.checks.map((c) => run(c, sub.net, sub, t.id, lab)).find((m) => m !== null)
    if (!fail) return { id: t.id, ok: true, message: t.explain ?? 'Verified by simulation.' }
    const hide = lab.quietFeedback && !t.checks.some((c) => ['ran', 'choice', 'answer', 'saved', 'config'].includes(c.is))
    return { id: t.id, ok: false, message: hide ? 'This does not work yet. Test it from the terminal and narrow down where it breaks.' : fail }
  })
  const correct = results.filter((r) => r.ok).length
  return { results, correct, total: results.length, passed: correct === results.length, tampered }
}
