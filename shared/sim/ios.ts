/**
 * Command line of routers and switches, in the style of Cisco IOS: modes, abbreviations, "?" and the difference between running and
 * saved configuration. It changes the same Device that the settings form changes. What it does not know it names as not supported.
 */
import { fmtIp, maskOf, maskToPrefix, networkOf, notAHost, parseIp, sameSubnet } from '../ip.ts'
import { short6 } from '../ip6.ts'
import { subIface, validVlanList } from './build.ts'
import type { Net } from './engine.ts'
import { cidr6, isV6 } from './six.ts'
import { commandsOf, exec, type TermResult } from './terminal.ts'
import type { Device, Iface } from './types.ts'

export type Mode = 'user' | 'exec' | 'config' | 'if' | 'vlan' | 'line' | 'router'
export interface Session { mode: Mode; at?: string[]; vlan?: string; ask?: 'enable' | 'save' | 'reload' }
export interface CliResult extends TermResult { session: Session; device?: Device; log: string }
export const hasCli = (d: Device) => d.type === 'router' || d.type === 'switch'
export const firstSession = (d: Device): Session => ({ mode: hasCli(d) ? 'user' : 'exec' })
export const promptIn = (d: Device, s: Session) => s.ask === 'enable' ? 'Password:' : s.ask === 'save' ? 'Save? [yes/no]:' : s.ask === 'reload' ? 'Proceed with reload? [confirm]' : `${d.name}${{ user: '>', exec: '#', config: '(config)#', if: s.at?.[0]?.includes('.') ? '(config-subif)#' : '(config-if)#', vlan: '(config-vlan)#', line: '(config-line)#', router: '(config-router)#' }[s.mode]}`

// ---- configuration as text and as a saved copy
const PARTS = ['ifaces', 'routes', 'nat', 'ospf', 'stp', 'snooping', 'v6', 'vlans', 'admin'] as const
const tidy = (_: string, v: unknown) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).sort(([a], [b]) => (a < b ? -1 : 1))) : v)
export const snapshot = (d: Device) => JSON.stringify(Object.fromEntries(PARTS.map((k) => [k, d[k]])), tidy)
/** Would the present configuration survive a restart? */
export const isSaved = (d: Device) => d.startup !== undefined && d.startup === snapshot(d)
function restore(d: Device, text: string) {
  const was = JSON.parse(text) as Partial<Device>
  for (const k of PARTS) { delete d[k]; if (was[k] !== undefined) Object.assign(d, { [k]: was[k] }) }
}
/** The device as it would come back after a restart. */
export function afterRestart(d: Device): Device { const x = structuredClone(d); if (x.startup !== undefined) restore(x, x.startup); return x }
const sum = (t: string) => { let h = 2166136261, out = ''; for (let n = 0; n < 4; n++) { for (const c of `${n}${t}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619); out += (h >>> 0).toString(36) } return `$9$${out.slice(0, 22)}` }
const LONG: Record<string, string> = { g: 'GigabitEthernet', fa: 'FastEthernet' }
const long = (id: string) => id.replace(/^(g|fa)(?=\d)/, (x) => LONG[x])

export function runningConfig(d: Device): string[] {
  const out: string[] = ['!', `hostname ${d.name}`], a = d.admin, block = (...l: string[]) => { out.push('!', ...l) }
  if (a?.enable) out.push(a.enable.kind === 'secret' ? `enable secret 9 ${a.enable.value}` : `enable password ${a.enable.value}`)
  for (const u of a?.users ?? []) out.push(`username ${u.name} ${u.kind === 'secret' ? 'secret 9' : 'password'} ${u.value}`)
  if (a?.domain) out.push(`ip domain-name ${a.domain}`)
  if (d.v6?.routing) out.push('ipv6 unicast-routing')
  if (d.type === 'switch') {
    out.push(d.stp === undefined ? 'no spanning-tree vlan 1-4094' : `spanning-tree vlan 1-4094 priority ${d.stp}`)
    if (d.snooping) out.push('ip dhcp snooping')
    for (const [n, name] of Object.entries(d.vlans ?? {}).sort(([x], [y]) => +x - +y)) block(`vlan ${n}`, ...(name ? [` name ${name}`] : []))
  }
  for (const i of d.ifaces) {
    const l = [`interface ${long(i.id)}`]
    if (i.desc) l.push(` description ${i.desc}`)
    if (i.parent && i.vlan !== undefined) l.push(` encapsulation dot1Q ${i.vlan}`)
    if (d.type === 'switch') {
      if (i.mode !== 'trunk' || (i.vlan ?? 1) !== 1) l.push(` switchport access vlan ${i.vlan ?? 1}`)
      l.push(` switchport mode ${i.mode ?? 'access'}`)
      if (i.allowed) l.push(` switchport trunk allowed vlan ${i.allowed}`)
      if ((i.native ?? 1) !== 1) l.push(` switchport trunk native vlan ${i.native}`)
      if (i.isolated) l.push(' switchport protected')
      if (i.trusted) l.push(' ip dhcp snooping trust')
      if (i.cost) l.push(` spanning-tree cost ${i.cost}`)
    } else {
      l.push(i.ip && i.prefix !== undefined ? ` ip address ${i.ip} ${fmtIp(maskOf(i.prefix))}` : ' no ip address')
      if (i.helper) l.push(` ip helper-address ${i.helper}`)
      if (i.ip6) l.push(` ipv6 address ${i.ip6}`)
      if (i.cost) l.push(` ip ospf cost ${i.cost}`)
      if (i.mtu && i.mtu !== 1500) l.push(` ip mtu ${i.mtu}`)
    }
    if (i.phy) l.push(` speed ${i.phy.startsWith('100') ? 100 : 10}`, ` duplex ${i.phy.endsWith('full') ? 'full' : 'half'}`)
    if (!i.up) l.push(' shutdown')
    block(...l)
  }
  if (d.ospf) block('router ospf 1', ...(d.ospf.rid ? [` router-id ${d.ospf.rid}`] : []), ...d.ifaces.filter((i) => i.passive).map((i) => ` passive-interface ${long(i.id)}`), ...(d.ospf.networks ?? [{ net: '0.0.0.0', wild: '255.255.255.255', area: 0 }]).map((n) => ` network ${n.net} ${n.wild} area ${n.area}`), ...(d.ospf.originate ? [' default-information originate'] : []))
  const routes = [...(d.routes ?? []).flatMap((r) => { const [n, p] = r.dest.split('/'); return parseIp(n) === null ? [] : [`ip route ${n} ${fmtIp(maskOf(+p))} ${r.nextHop === 'null0' ? 'Null0' : r.nextHop}${r.distance && r.distance > 1 ? ` ${r.distance}` : ''}`] }), ...(d.v6?.routes ?? []).map((r) => `ipv6 route ${r.dest} ${r.nextHop.split('%').reverse().join(' ')}`)]
  if (routes.length) block(...routes)
  const extra = [d.nat && 'NAT', d.ifaces.some((i) => i.vrrp) && 'VRRP', d.ifaces.some((i) => i.area) && 'the OSPF area of an interface', d.v6?.raGuard && 'RA Guard'].filter(Boolean)
  if (extra.length) block(`! Also active, but only shown in the settings of this simulator: ${extra.join(', ')}`)
  if (a?.vty) block('line vty 0 4', ...(a.vty.password ? [` password ${a.vty.password}`] : []), a.vty.login === 'local' ? ' login local' : a.vty.login ? ' login' : ' no login', ` transport input ${a.vty.input ?? 'all'}`)
  return [...out, '!', 'end']
}

// ---- grammar: a word in <> is a parameter, every other word may be shortened
interface Ctx { net: Net; d: Device; s: Session; a: string[]; ports: Iface[]; say: (...l: string[]) => void }
type Rule = [words: string, run: (c: Ctx) => void]
const PARAM: Record<string, RegExp> = {
  '<address>': /^\d+\.\d+\.\d+\.\d+$/, '<mask>': /^\d+\.\d+\.\d+\.\d+$/, '<number>': /^\d+$/, '<name>': /^\S+$/, '<interface>': /^[a-z]+\d+\/\d+(\.\d+)?$/i, '<hop>': /^(\d+\.\d+\.\d+\.\d+|null ?0)$/i,
  '<ipv6/prefix>': /^[0-9a-f:.]+\/\d+$/i, '<ipv6>': /^[0-9a-f:.]+$/i, '<vlans>': /^[\d,-]+$/, '<text>': /^./,
}
const num = (c: Ctx, v: string, lo: number, hi: number) => { const ok = +v >= lo && +v <= hi; if (!ok) c.say(`% Invalid input: a number from ${lo} to ${hi} is expected, not ${v}.`); return ok }
const ipOk = (c: Ctx, v: string) => { const ok = parseIp(v) !== null; if (!ok) c.say(`% ${v} is not an IPv4 address.`); return ok }
export function portId(d: Device, t: string): string | undefined {
  const m = /^([a-z]+)(\d+\/\d+(?:\.\d+)?)$/i.exec(t.replace(/\s/g, '')); if (!m) return undefined
  const k = ['gigabitethernet', 'fastethernet'].findIndex((n) => n.startsWith(m[1].toLowerCase())) ; return k < 0 && !/^(gi|fa)$/i.test(m[1]) ? undefined : `${k === 0 ? 'g' : 'fa'}${m[2]}`
}
const no = (what: string): Rule => [what, (c) => c.say(`% Not supported in this simulator: ${what.replace(/ ?<text>/, '')}`)]
const vlanMade = (c: Ctx, n: string) => { if (!c.d.vlans?.[n] && n !== '1' && c.d.vlans?.[n] === undefined) { c.d.vlans = { ...c.d.vlans, [n]: '' }; return true } return false }
const admin = (c: Ctx) => (c.d.admin ??= {}), vty = (c: Ctx) => (admin(c).vty ??= {})
const route = (c: Ctx, dest: string, mask: string, hop: string, dist?: string) => {
  const p = maskToPrefix(mask), n = parseIp(dest)
  if (n === null || p === null || !ipOk(c, dest)) { c.say('%Inconsistent address and mask'); return null }
  if (networkOf(n, p) !== n) { c.say('%Inconsistent address and mask'); return null }
  const nextHop = /^null/i.test(hop) ? 'null0' : hop; if (nextHop !== 'null0' && !ipOk(c, hop)) return null
  if (dist && !num(c, dist, 1, 254)) return null
  return { dest: `${fmtIp(n)}/${p}`, nextHop, ...(dist && +dist > 1 ? { distance: +dist } : {}) }
}
const addRoute = (c: Ctx) => { const r = route(c, c.a[0], c.a[1], c.a[2], c.a[3]); if (r && (c.d.routes?.length ?? 0) < 20) c.d.routes = [...(c.d.routes ?? []).filter((x) => x.dest !== r.dest || x.nextHop !== r.nextHop), r] }
const dropRoute = (c: Ctx) => { const r = route(c, c.a[0], c.a[1], c.a[2] ?? 'null0'); if (!r) return; const keep = (c.d.routes ?? []).filter((x) => x.dest !== r.dest || (c.a[2] !== undefined && x.nextHop !== r.nextHop)); if (keep.length === (c.d.routes ?? []).length) c.say('%No matching route to delete'); c.d.routes = keep }
const route6 = (c: Ctx, dest: string, hop: string, iface?: string) => { const n = cidr6(dest), id = iface && portId(c.d, iface); if (!n || !isV6(hop) || (iface && !c.d.ifaces.some((i) => i.id === id))) { c.say('% Invalid IPv6 route'); return null } return { dest: `${short6(n.ip)}/${n.prefix}`, nextHop: id ? `${hop.toLowerCase()}%${id}` : hop.toLowerCase() } }
const addRoute6 = (c: Ctx, hop: string, iface?: string) => { const r = route6(c, c.a[0], hop, iface); if (!r) return; if (r.nextHop.startsWith('fe80') && !iface) { c.say('% Interface has to be specified for a link-local nexthop'); return } c.d.v6 = { ...c.d.v6, routes: [...(c.d.v6?.routes ?? []).filter((x) => x.dest !== r.dest || x.nextHop !== r.nextHop), r] } }

function enter(c: Ctx, list: string) {
  const ids: string[] = []
  for (const part of list.replace(/\s/g, '').split(',')) {
    const m = /^([a-z]+)(\d+)\/(\d+)-(?:[a-z]+\d+\/|\d+\/)?(\d+)$/i.exec(part)
    if (m) for (let n = +m[3]; n <= Math.min(+m[4], +m[3] + 48); n++) ids.push(portId(c.d, `${m[1]}${m[2]}/${n}`) ?? '?')
    else ids.push(portId(c.d, part) ?? '?')
  }
  for (const id of ids) {
    if (c.d.ifaces.some((i) => i.id === id)) continue
    const [parent, n] = id.split('.')
    if (c.d.type === 'router' && n && +n > 0 && c.d.ifaces.some((i) => i.id === parent) && c.d.ifaces.length < 20) { c.d.ifaces.push({ ...subIface(c.d, parent, +n), vlan: undefined }); continue }
    c.say(`% Invalid interface: ${c.d.name} has ${c.d.ifaces.filter((i) => !i.parent).map((i) => i.id).join(', ')}.`); return
  }
  c.s.mode = 'if'; c.s.at = ids
}
const each = (f: (i: Iface, c: Ctx) => void) => (c: Ctx) => { for (const i of c.ports) f(i, c) }
const phy = (i: Iface, c: Ctx, speed?: string, duplex?: string) => {
  const was = i.phy ?? '100full', s = speed ?? (was.startsWith('100') ? '100' : '10'), x = duplex ?? was.replace(/^\d+/, '')
  i.phy = s === '10' ? '10half' : x === 'half' ? '100half' : '100full'
  if (c.ports[0] === i) c.say(`% This simulator fixes speed and duplex together. Now: ${i.phy.replace(/^(\d+)/, '$1 Mbit/s, ')}.`)
}

const GLOBAL: Rule[] = [
  ['hostname <name>', (c) => { if (c.a[0] !== c.d.name) c.say('% In this simulator the name belongs to the diagram: change it in the settings.') }],
  ['interface <interface>', (c) => enter(c, c.a[0])], ['interface range <text>', (c) => enter(c, c.a[0])],
  ['no interface <interface>', (c) => { const id = portId(c.d, c.a[0]), i = c.d.ifaces.find((x) => x.id === id); if (!i?.parent) c.say('% Only a sub-interface can be removed.'); else c.d.ifaces = c.d.ifaces.filter((x) => x !== i) }],
  ['enable secret <text>', (c) => { admin(c).enable = { kind: 'secret', value: secretOf(c.a[0]) } }], ['enable password <text>', (c) => { admin(c).enable = { kind: 'password', value: c.a[0].slice(0, 40) }; c.say('% Warning: this password stays readable in the configuration. “enable secret” does not.') }],
  ['no enable password', (c) => { if (c.d.admin?.enable?.kind === 'password') delete c.d.admin.enable }], ['no enable secret', (c) => { if (c.d.admin?.enable?.kind === 'secret') delete c.d.admin.enable }],
]
const secretOf = (t: string) => (/^9 \$9\$\S+$/.test(t) ? t.slice(2) : sum(t.replace(/^0 /, '')))
const user = (kind: 'password' | 'secret') => (c: Ctx) => { const u = admin(c).users ?? [], name = c.a[0].slice(0, 40), t = c.a.at(-1)!; c.d.admin!.users = [...u.filter((x) => x.name !== name), { name, kind, value: kind === 'secret' ? secretOf(t) : t.slice(0, 40) }].slice(-8) }
const rsa = (bits: number) => (c: Ctx) => { if (!c.d.admin?.domain) { c.say('% Please define a domain-name first.'); return } if (!num(c, String(bits), 360, 4096)) return; admin(c).rsa = bits; c.say(`The name for the keys will be: ${c.d.name}.${c.d.admin.domain}`, `% Generating ${bits} bit RSA keys ... [OK]`, ...(bits < 2048 ? ['% Keys below 2048 bits are considered too weak today.'] : [])) }
const ROUTER: Rule[] = [
  ['ip route <address> <mask> <hop>', addRoute], ['ip route <address> <mask> <hop> <number>', addRoute], ['no ip route <address> <mask>', dropRoute], ['no ip route <address> <mask> <hop>', dropRoute], ['no ip route <address> <mask> <hop> <number>', dropRoute],
  ['ip route <address> <mask> <interface>', (c) => c.say('% In this simulator a route needs the address of the next hop, not only an interface.')],
  ['ipv6 unicast-routing', (c) => { c.d.v6 = { ...c.d.v6, routing: true }; for (const i of c.d.ifaces) if (i.ip6) i.ra ??= 'on' }], ['no ipv6 unicast-routing', (c) => { if (c.d.v6) delete c.d.v6.routing; for (const i of c.d.ifaces) delete i.ra }],
  ['ipv6 route <ipv6/prefix> <ipv6>', (c) => addRoute6(c, c.a[1])], ['ipv6 route <ipv6/prefix> <interface> <ipv6>', (c) => addRoute6(c, c.a[2], c.a[1])],
  ['no ipv6 route <ipv6/prefix>', (c) => { const n = cidr6(c.a[0]), d6 = n && `${short6(n.ip)}/${n.prefix}`; if (c.d.v6) c.d.v6.routes = c.d.v6.routes?.filter((x) => x.dest !== d6) }], ['no ipv6 route <ipv6/prefix> <ipv6>', (c) => { const r = route6(c, c.a[0], c.a[1]); if (r && c.d.v6) c.d.v6.routes = c.d.v6.routes?.filter((x) => x.dest !== r.dest || x.nextHop.split('%')[0] !== r.nextHop) }],
  ['router ospf <number>', (c) => { c.d.ospf ??= { networks: [] }; c.s.mode = 'router' }], ['no router ospf <number>', (c) => { delete c.d.ospf; for (const i of c.d.ifaces) delete i.passive }],
  ['username <name> secret <text>', user('secret')], ['username <name> privilege <number> secret <text>', user('secret')], ['username <name> password <text>', user('password')], ['username <name> privilege <number> password <text>', user('password')],
  ['no username <name>', (c) => { if (c.d.admin) c.d.admin.users = c.d.admin.users?.filter((u) => u.name !== c.a[0]) }],
  ['ip domain-name <name>', (c) => { admin(c).domain = c.a[0].slice(0, 40) }], ['ip domain name <name>', (c) => { admin(c).domain = c.a[0].slice(0, 40) }],
  ['crypto key generate rsa', (c) => { rsa(2048)(c) }], ['crypto key generate rsa modulus <number>', (c) => rsa(+c.a[0])(c)], ['crypto key generate rsa general-keys modulus <number>', (c) => rsa(+c.a[0])(c)], ['crypto key zeroize rsa', (c) => { if (c.d.admin) delete c.d.admin.rsa }],
  ['ip ssh version <number>', (c) => { if (c.a[0] !== '2') c.say('% Version 1 is broken and not offered here.') }],
  ['line vty <number> <number>', (c) => { vty(c); c.s.mode = 'line' }], ['line console <number>', (c) => c.say('% Not supported in this simulator: line console')],
  ...['access-list <text>', 'ip access-list <text>', 'ip nat <text>', 'ip dhcp <text>', 'router bgp <text>', 'router eigrp <text>', 'router rip'].map(no),
]
const SWITCH: Rule[] = [
  ['vlan <number>', (c) => { if (num(c, c.a[0], 1, 4094)) { vlanMade(c, String(+c.a[0])); c.s.mode = 'vlan'; c.s.vlan = String(+c.a[0]) } }], ['no vlan <number>', (c) => { if (c.d.vlans) { const { [String(+c.a[0])]: _, ...rest } = c.d.vlans; c.d.vlans = rest } }],
  ['spanning-tree vlan <vlans> priority <number>', (c) => { if (+c.a[1] % 4096 || +c.a[1] > 61440) c.say('% Bridge Priority must be in increments of 4096.', '% Allowed values are: 0, 4096, 8192, ... 61440'); else c.d.stp = +c.a[1] }],
  ['spanning-tree vlan <vlans> root primary', (c) => { c.d.stp = 24576 }], ['spanning-tree vlan <vlans> root secondary', (c) => { c.d.stp = 28672 }], ['spanning-tree vlan <vlans>', (c) => { c.d.stp ??= 32768 }], ['no spanning-tree vlan <vlans>', (c) => { delete c.d.stp }],
  ['ip dhcp snooping', (c) => { c.d.snooping = true }], ['ip dhcp snooping vlan <vlans>', (c) => { c.d.snooping = true }], ['no ip dhcp snooping', (c) => { delete c.d.snooping }],
  ...['interface vlan <number>', 'interface port-channel <number>', 'vtp <text>', 'ip default-gateway <text>', 'line <text>', 'username <text>', 'spanning-tree mode <text>'].map(no),
]
const BOTH: Rule[] = ['banner <text>', 'logging <text>', 'ntp <text>', 'snmp-server <text>', 'clock <text>', 'service <text>', 'ip http <text>', 'no ip http <text>', 'no ip domain-lookup', 'cdp <text>', 'no cdp <text>'].map(no)
const IF: Rule[] = [
  ['shutdown', each((i) => { i.up = false })],
  ['no shutdown', (c) => { const was = c.ports.filter((i) => !i.up); for (const i of was) i.up = true; for (const i of was) { const up = c.net.linkState(c.net.device(c.d.id)!, { ...i, up: true }); c.say(`%LINK-3-UPDOWN: Interface ${long(i.id)}, changed state to ${up.up ? 'up' : `down (${up.why})`}`) } }],
  ['description <text>', each((i, c) => { i.desc = c.a[0].slice(0, 80) })], ['no description', each((i) => { delete i.desc })],
  ['speed auto', each((i) => { delete i.phy })], ['duplex auto', each((i) => { delete i.phy })], ['speed 10', each((i, c) => phy(i, c, '10'))], ['speed 100', each((i, c) => phy(i, c, '100'))], ['duplex full', each((i, c) => phy(i, c, undefined, 'full'))], ['duplex half', each((i, c) => phy(i, c, undefined, 'half'))],
]
const IF_ROUTER: Rule[] = [
  ['ip address <address> <mask>', (c) => {
    const [ip, mask] = c.a, p = maskToPrefix(mask), n = parseIp(ip), i = c.ports[0]
    if (n === null) { ipOk(c, ip); return } if (p === null || p < 1) { c.say(`Bad mask ${mask} for address ${ip}`); return }
    if (i.parent && i.vlan === undefined) { c.say('% Configure the VLAN of this sub-interface first: encapsulation dot1Q <number>'); return }
    if (notAHost(n, p)) { c.say(`Bad mask /${p} for address ${ip}`); return }
    const clash = c.d.ifaces.find((x) => x !== i && x.ip && x.prefix !== undefined && sameSubnet(parseIp(x.ip)!, n, Math.min(p, x.prefix)))
    if (clash) { c.say(`% ${fmtIp(networkOf(n, p))} overlaps with ${long(clash.id)}`); return }
    i.ip = fmtIp(n); i.prefix = p
  }],
  ['no ip address', each((i) => { delete i.ip; delete i.prefix })], ['no ip address <address> <mask>', each((i) => { delete i.ip; delete i.prefix })], ['ip address dhcp', (c) => c.say('% Not supported in this simulator: ip address dhcp')],
  ['encapsulation dot1q <number>', (c) => { const i = c.ports[0]; if (!i.parent) c.say('% This belongs to a sub-interface, for example interface g0/0.10.'); else if (num(c, c.a[0], 1, 4094)) { if (c.d.ifaces.some((x) => x !== i && x.parent === i.parent && x.vlan === +c.a[0])) c.say(`% VLAN ${c.a[0]} is already used by another sub-interface.`); else i.vlan = +c.a[0] } }],
  ['ip helper-address <address>', each((i, c) => { if (ipOk(c, c.a[0])) i.helper = c.a[0] })], ['no ip helper-address', each((i) => { delete i.helper })],
  ['ipv6 address <ipv6/prefix>', each((i, c) => { const n = cidr6(c.a[0]); if (!n) { c.say('% Invalid IPv6 address'); return } i.ip6 = `${short6(n.ip)}/${n.prefix}`; c.d.v6 ??= {}; if (c.d.v6.routing) i.ra ??= 'on' })], ['no ipv6 address', each((i) => { delete i.ip6; delete i.ra })],
  ['ip ospf cost <number>', each((i, c) => { if (num(c, c.a[0], 1, 65535)) i.cost = +c.a[0] })], ['no ip ospf cost', each((i) => { delete i.cost })],
  ['ip mtu <number>', each((i, c) => { if (num(c, c.a[0], 576, 9216)) i.mtu = +c.a[0] })],
  ...['vrrp <text>', 'standby <text>', 'ip nat <text>', 'ip access-group <text>', 'ip ospf <number> area <number>', 'channel-group <text>'].map(no),
]
const access = (i: Iface, c: Ctx, v: string) => { if (!num(c, v, 1, 4094)) return; i.vlan = +v; if (vlanMade(c, String(+v))) c.say('% Access VLAN does not exist. Creating vlan ' + +v) }
const members = (l: string) => l.split(',').flatMap((x) => { const [a, b = a] = x.split('-').map(Number); return Array.from({ length: Math.min(b - a + 1, 4094) }, (_, k) => a + k) })
const listOf = (v: number[]) => { const s = [...new Set(v)].sort((a, b) => a - b), out: string[] = []; for (let i = 0; i < s.length;) { let j = i; while (s[j + 1] === s[j] + 1) j++; out.push(i === j ? `${s[i]}` : `${s[i]}-${s[j]}`); i = j + 1 } return out.join(',') }
const allow = (f: (now: number[], v: number[]) => number[]) => each((i, c) => { if (!validVlanList(c.a[0])) { c.say('% Bad VLAN list'); return } const l = listOf(f(members(i.allowed ?? '1-4094'), members(c.a[0]))); if (!l) c.say('% At least one VLAN has to remain in this simulator.'); else i.allowed = l === '1-4094' ? undefined : l.slice(0, 60) })
const IF_SWITCH: Rule[] = [
  ['switchport mode access', each((i) => { i.mode = 'access' })], ['switchport mode trunk', each((i) => { i.mode = 'trunk' })], ['switchport mode dynamic <text>', (c) => c.say('% Not supported in this simulator: switchport mode dynamic')],
  ['switchport access vlan <number>', each((i, c) => access(i, c, c.a[0]))], ['no switchport access vlan', each((i) => { i.vlan = 1 })],
  ['switchport trunk allowed vlan <vlans>', allow((_, v) => v)], ['switchport trunk allowed vlan add <vlans>', allow((n, v) => [...n, ...v])], ['switchport trunk allowed vlan remove <vlans>', allow((n, v) => n.filter((x) => !v.includes(x)))], ['switchport trunk allowed vlan all', each((i) => { delete i.allowed })],
  ['switchport trunk native vlan <number>', each((i, c) => { if (num(c, c.a[0], 1, 4094)) i.native = +c.a[0] === 1 ? undefined : +c.a[0] })], ['no switchport trunk native vlan', each((i) => { delete i.native })], ['switchport trunk encapsulation dot1q', () => {}], ['switchport nonegotiate', () => {}],
  ['switchport protected', each((i) => { i.isolated = true })], ['no switchport protected', each((i) => { delete i.isolated })],
  ['ip dhcp snooping trust', each((i) => { i.trusted = true })], ['no ip dhcp snooping trust', each((i) => { delete i.trusted })],
  ['spanning-tree cost <number>', each((i, c) => { if (num(c, c.a[0], 1, 65535)) i.cost = +c.a[0] })], ['no spanning-tree cost', each((i) => { delete i.cost })],
  ...['ip address <text>', 'spanning-tree portfast', 'spanning-tree bpduguard <text>', 'switchport port-security', 'switchport port-security <text>', 'switchport voice vlan <number>', 'channel-group <text>'].map(no),
]
const VLAN: Rule[] = [['name <name>', (c) => { c.d.vlans = { ...c.d.vlans, [c.s.vlan!]: c.a[0].slice(0, 32) } }], ['no name', (c) => { c.d.vlans = { ...c.d.vlans, [c.s.vlan!]: '' } }]]
const LINE: Rule[] = [
  ['login', (c) => { vty(c).login = 'line'; if (!c.d.admin!.vty!.password) c.say("% Login disabled on line 2, until 'password' is set") }], ['login local', (c) => { vty(c).login = 'local' }], ['no login', (c) => { delete vty(c).login }],
  ['password <text>', (c) => { vty(c).password = c.a[0].slice(0, 40) }], ['no password', (c) => { delete vty(c).password }],
  ['transport input ssh', (c) => { vty(c).input = 'ssh' }], ['transport input telnet', (c) => { vty(c).input = 'telnet' }], ['transport input all', (c) => { vty(c).input = 'all' }], ['transport input none', (c) => { vty(c).input = 'none' }], no('exec-timeout <text>'),
]
const wildOk = (c: Ctx) => ipOk(c, c.a[0]) && ipOk(c, c.a[1]) && num(c, c.a[2], 0, 999)
const passive = (on: boolean) => (c: Ctx) => { const i = c.d.ifaces.find((x) => x.id === portId(c.d, c.a[0])); if (!i) c.say('% Invalid interface'); else if (on) i.passive = true; else delete i.passive }
const OSPF: Rule[] = [
  ['network <address> <mask> area <number>', (c) => {
    if (!wildOk(c)) return
    if (maskToPrefix(c.a[1]) && c.a[1] !== '255.255.255.255') c.say('% This looks like a subnet mask. OSPF expects a wildcard mask, for example 0.0.0.255.')
    const o = c.d.ospf!, n = { net: c.a[0], wild: c.a[1], area: +c.a[2] }; o.networks = [...(o.networks ?? [{ net: '0.0.0.0', wild: '255.255.255.255', area: 0 }]).filter((x) => x.net !== n.net || x.wild !== n.wild), n].slice(-20)
  }],
  ['no network <address> <mask> area <number>', (c) => { const o = c.d.ospf!; o.networks = (o.networks ?? [{ net: '0.0.0.0', wild: '255.255.255.255', area: 0 }]).filter((x) => x.net !== c.a[0] || x.wild !== c.a[1]) }],
  ['passive-interface <interface>', passive(true)], ['no passive-interface <interface>', passive(false)], ['passive-interface default', (c) => { for (const i of c.d.ifaces) i.passive = true }], ['no passive-interface default', (c) => { for (const i of c.d.ifaces) delete i.passive }],
  ['router-id <address>', (c) => { if (ipOk(c, c.a[0])) c.d.ospf!.rid = c.a[0] }], ['default-information originate', (c) => { c.d.ospf!.originate = true }], ['no default-information originate', (c) => { delete c.d.ospf!.originate }],
]
const EXIT: Rule[] = [['exit', (c) => { c.s.mode = c.s.mode === 'config' ? 'exec' : 'config' }], ['end', (c) => { c.s.mode = 'exec' }], ['do <text>', () => {}]]
const save = (c: Ctx) => { c.d.startup = snapshot(c.d); c.say('Building configuration...', '[OK]') }
const EXEC: Rule[] = [
  ['enable', () => {}], ['disable', (c) => { c.s.mode = 'user' }], ['exit', (c) => { c.s.mode = 'user' }], ['configure terminal', (c) => { c.s.mode = 'config'; c.say('Enter configuration commands, one per line.  End with “end”.') }],
  ['copy running-config startup-config', save], ['write memory', save], ['write', save], ['copy startup-config running-config', (c) => c.say('% Use “reload” in this simulator.')],
  ['erase startup-config', (c) => c.say('% Not supported in this simulator: erase startup-config')],
  ['reload', (c) => { c.s.ask = c.d.startup === undefined || isSaved(c.d) ? 'reload' : 'save'; if (c.s.ask === 'save') c.say('System configuration has been modified.') }],
]
const USER: Rule[] = [['enable', (c) => { if (c.d.admin?.enable) c.s.ask = 'enable'; else c.s.mode = 'exec' }], ['exit', () => {}], ['disable', () => {}]]
function rules(d: Device, s: Session): Rule[] {
  const sw = d.type === 'switch', glob = [...GLOBAL, ...(sw ? SWITCH : ROUTER), ...BOTH]
  switch (s.mode) {
    case 'user': return USER
    case 'exec': return EXEC
    case 'config': return [...EXIT, ...glob]
    case 'if': return [...EXIT, ...IF, ...(sw ? IF_SWITCH : IF_ROUTER)]
    case 'vlan': return [...EXIT, ...VLAN]
    case 'line': return [...EXIT, ...LINE]
    case 'router': return [...EXIT, ...OSPF]
  }
}

interface Hit { rule: Rule; words: string[]; args: string[] }
/** Walks through the words. Returns the one rule that fits, or says where and why the line stops making sense. */
function match(list: Rule[], words: string[]): { hit?: Hit; error?: 'ambiguous' | 'incomplete' | 'invalid'; at: number; next: string[] } {
  let open: Hit[] = list.map((rule) => ({ rule, words: rule[0].split(' '), args: [] }))
  for (let n = 0; n < words.length; n++) {
    const w = words[n], rest = open.filter((h) => h.words[n] === '<text>').map((h) => ({ ...h, args: [...h.args, words.slice(n).join(' ')] }))
    const lit = open.filter((h) => h.words[n] && !h.words[n].startsWith('<') && h.words[n].startsWith(w.toLowerCase())), exact = lit.filter((h) => h.words[n] === w.toLowerCase())
    const par = open.filter((h) => h.words[n]?.startsWith('<') && h.words[n] !== '<text>' && PARAM[h.words[n]].test(w)).map((h) => ({ ...h, args: [...h.args, w] }))
    const now = exact.length ? exact : [...lit, ...par]
    if (rest.length && !exact.length && (!now.length || /secret|password|description/.test(rest[0].words[n - 1]))) return { hit: rest[0], at: n, next: [] }
    if (!now.length) return { error: 'invalid', at: n, next: [] }
    if (new Set(now.map((h) => h.words[n])).size > 1 && lit.length === now.length && n === words.length - 1 && !now.some((h) => h.words.length === n + 1)) return { error: 'ambiguous', at: n, next: [] }
    open = [...now, ...rest.filter(() => false)]
  }
  const next = [...new Set(open.map((h) => h.words[words.length] ?? '<cr>'))].sort(), full = open.filter((h) => h.words.length === words.length)
  if (!full.length) return { error: new Set(open.map((h) => h.words[words.length - 1])).size > 1 ? 'ambiguous' : 'incomplete', at: words.length, next }
  return full.length > 1 && new Set(full.map((h) => h.rule[0])).size > 1 ? { error: 'ambiguous', at: words.length, next } : { hit: full[0], at: words.length, next }
}

const hide = (t: string) => t.replace(/^(.*\b(?:sec\w*|pass\w*)) (?!-).+$/i, (all, head) => (/passive/i.test(all) ? all : `${head} ********`))
const expand = (t: string) => t.trim().replace(/^((?:no\s+)?(?:int\w*|sh\w*\s+int\w*|passive\S*)\s+(?:range\s+)?[a-z]+)\s+(?=\d+\/\d)/i, '$1').split(/\s+/)

export function cli(net: Net, devId: string, line: string, was: Session, locked = false): CliResult {
  const real = net.device(devId)!, d = structuredClone(real), s: Session = was.mode === 'router' && !real.ospf ? { mode: 'config' } : { ...was }, out: string[] = [], text = line.trim()
  const done = (extra: Partial<CliResult> = {}): CliResult => {
    const change = JSON.stringify(d) !== JSON.stringify(real)
    // Until the first change by command, what was delivered counts as saved.
    if (change && d.startup === undefined) d.startup = snapshot(real)
    return { out, session: s, log: text, ...(change ? { device: d } : {}), ...extra }
  }
  const view = (t: string) => { const r = exec(net, devId, t); return { ...done({ out: r.out, op: r.op, clear: r.clear, log: t }), ...(r.device ? { device: r.device } : {}) } }
  if (!hasCli(d)) return view(text)
  if (s.ask) {
    const ask = s.ask; delete s.ask
    if (ask === 'enable') { const e = d.admin?.enable; if (!e || (e.kind === 'secret' ? sum(text) === e.value : text === e.value)) s.mode = 'exec'; else out.push('% Bad secrets'); return done({ log: '' }) }
    if (ask === 'save') { if (/^y/i.test(text)) { d.startup = snapshot(d); out.push('Building configuration...', '[OK]') } s.ask = 'reload'; return done({ log: '' }) }
    if (/^n/i.test(text)) return done({ log: '' })
    if (d.startup !== undefined) restore(d, d.startup)
    s.mode = 'user'; delete s.at
    out.push(`${d.name} restarts ...`, 'Loading the saved configuration (startup-config) ... [OK]', '', `${d.name} is ready. Only what was saved is still there.`)
    return done({ log: 'reload' })
  }
  if (!text || text.startsWith('!')) return done()
  if (/^(clear|cls)$/i.test(text)) return done({ clear: true })
  const list = rules(d, s), conf = s.mode !== 'user' && s.mode !== 'exec'
  if (/\?$/.test(text)) {
    const t = text.slice(0, -1), part = /\S$/.test(t), w = expand(t).filter(Boolean), last = part ? w.pop() ?? '' : ''
    const m = w.length ? match(list, w) : { next: [...new Set(list.map((r) => r[0].split(' ')[0]))].sort(), error: undefined }
    const shows = conf ? [] : commandsOf(d).map((k) => k.split(' ')).filter((k) => w.every((x, i) => k[i]?.startsWith(x.toLowerCase()))).map((k) => k[w.length] ?? '<cr>')
    const all = [...new Set([...m.next, ...shows])].filter((x) => x.startsWith(last.toLowerCase())).sort()
    out.push(...(all.length ? all.map((x) => `  ${x}`) : ['% Unrecognized command'])); return done({ log: '' })
  }
  const words = expand(text)
  if (conf && /^do$/i.test(words[0]) && words.length > 1) {
    const sub = words.slice(1).join(' '), r = cli(net, devId, sub, { mode: 'exec' }, locked)
    return { ...r, session: r.session.ask ? { ...s, ask: r.session.ask } : s }
  }
  if (!conf) {
    const own = match(list, words), first = words[0].toLowerCase()
    if (s.mode === 'user' && /^sh/.test(first) && /^(run|start)/.test(words[1]?.toLowerCase() ?? '')) { out.push('% Invalid input detected: this needs the privileged mode. Type “enable” first.'); return done({ log: '' }) }
    const where = own.error && ([['configuration mode. Type “configure terminal” first.', [...GLOBAL, ...ROUTER, ...SWITCH]], ['configuration of an interface. Type “configure terminal” and “interface …” first.', [...IF, ...IF_ROUTER, ...IF_SWITCH]], ['configuration of a routing protocol, a VLAN or a line. Go there first.', [...OSPF, ...VLAN, ...LINE]]] as const).find(([, l]) => match([...l], words).hit)
    if (/^sh(o|ow)?$/.test(first) || /^(ping|trace\w*|help)$/.test(first) || (own.error === 'invalid' && own.at === 0 && !where && !/^(conf|copy|wr|reload|int|ip|vlan|no$)/.test(first))) return view(/^trace/.test(first) ? ['traceroute', ...words.slice(1)].join(' ') : text)
    if (s.mode === 'user' && own.error && match(EXEC, words).hit) { out.push('% Invalid input detected: this needs the privileged mode. Type “enable” first.'); return done({ log: '' }) }
    if (where) { out.push(`% Invalid input detected: this belongs to the ${where[0]}`); return done({ log: '' }) }
  }
  let m = match(list, words)
  // As on a real device, a command of the global mode also works from within an interface and leaves it.
  if (m.error && conf && s.mode !== 'config') { const g = match(rules(d, { mode: 'config' }), words); if (g.hit || g.at > m.at) { m = g; if (g.hit) { s.mode = 'config'; delete s.at } } }
  if (!m.hit) {
    if (m.error === 'invalid') out.push(`${' '.repeat(promptIn(d, was).length + 1 + words.slice(0, m.at).join(' ').length + (m.at ? 1 : 0))}^`, '% Invalid input detected at the “^” marker.', ...(conf && /^(sh|ping|trace|copy|wr)/i.test(words[0]) ? ['  This belongs to the privileged mode: type “end” first, or put “do” in front.'] : []))
    else out.push(m.error === 'ambiguous' ? `% Ambiguous command: "${text}"` : '% Incomplete command.')
    return done({ log: '' })
  }
  if (locked && !['enable', 'disable', 'exit', 'end'].includes(m.hit.rule[0])) { out.push('% This device is managed by someone else in this scenario: you can look, but not change it.'); return done({ log: '' }) }
  m.hit.rule[1]({ net, d, s, a: m.hit.args, ports: (s.at ?? []).map((id) => d.ifaces.find((i) => i.id === id)).filter((i) => i !== undefined), say: (...l) => { out.push(...l) } })
  return done({ log: hide(text) })
}
/** Words worth offering as buttons in the present mode. */
export function suggestions(d: Device, s: Session): string[] {
  if (s.ask) return []
  const sw = d.type === 'switch'
  return { user: ['enable', 'show ip interface brief'].slice(0, sw ? 1 : 2), exec: ['configure terminal', 'show running-config', 'copy running-config startup-config', ...commandsOf(d).filter((c) => !/^(help|clear|show run|show start)/.test(c))], config: [...(sw ? ['interface fa0/1', 'interface range fa0/1-2', 'vlan 10'] : ['interface g0/0', 'ip route', 'router ospf 1']), 'end'],
    if: [...(sw ? ['switchport mode access', 'switchport access vlan', 'switchport mode trunk'] : ['ip address']), 'no shutdown', 'description', 'exit', 'end'], vlan: ['name', 'exit', 'end'], line: ['login local', 'transport input ssh', 'end'], router: ['network', 'passive-interface', 'router-id', 'end'] }[s.mode]
}
