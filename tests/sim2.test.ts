import { ospfNeighbors } from '../shared/sim/control.ts'
import { describe, expect, it } from 'vitest'
import { DRILLS, drillTask, sameAnswer } from '../shared/drill.ts'
import { eui64, parse6, short6, solicited6, type6 } from '../shared/ip6.ts'
import { parseIp, subnetInfo } from '../shared/ip.ts'
import { PRESETS } from '../shared/presets.ts'
import { SEQUENCES } from '../shared/protocols.ts'
import { LABS } from '../content/labs.ts'
import { net } from '../shared/sim/build.ts'
import { Net } from '../shared/sim/engine.ts'
import { exec } from '../shared/sim/terminal.ts'
import type { Topology } from '../shared/sim/types.ts'

const on = (p: string, f?: (t: Topology) => void) => { const t = PRESETS[p](); f?.(t); return new Net(t) }
const dev = (t: Topology, id: string) => t.devices.find((d) => d.id === id)!, port = (t: Topology, d: string, i: string) => dev(t, d).ifaces.find((x) => x.id === i)!

describe('sub-interfaces', () => {
  it('route between VLANs over one cable', () => { const n = on('stick'), r = n.ping('STAFF1', '10.0.20.11'); expect(r.ok).toBe(true); expect(r.ttl).toBe(127); expect(r.trace.some((s) => s.frame?.vlan === 20)).toBe(true) })
  it('fail when the switch port is no trunk', () => expect(on('stick', (t) => { port(t, 'SW1', 'fa0/8').mode = 'access' }).ping('STAFF1', '10.0.20.11').ok).toBe(false))
})
describe('NAT', () => {
  it('PAT hides inside hosts and keeps two apart', () => {
    const n = on('home'); expect(n.tcp('PC1', '198.51.100.7').ok).toBe(true); expect(n.ping('PC2', '198.51.100.7').ok).toBe(true)
    expect(n.ping('PC1', '198.51.100.7').trace.filter((s) => s.to === 'WEB' && s.frame?.ip).every((s) => s.frame!.ip!.src === '203.0.113.2')).toBe(true)
    expect(exec(n, 'R1', 'show ip nat translations').out.length).toBeGreaterThan(3)
  })
  it('without translation the reply is lost', () => expect(on('home', (t) => { dev(t, 'R1').nat = undefined }).ping('PC1', '198.51.100.7').ok).toBe(false))
  it('port forwarding reaches an inside server, other ports do not', () => {
    const n = on('home', (t) => { dev(t, 'PC1').services = { http: true, ssh: true }; dev(t, 'R1').nat!.statics.push({ ext: '203.0.113.2', extPort: 8080, int: '192.168.1.10', intPort: 22 }) })
    expect(n.tcp('WEB', '203.0.113.2', 8080).ok).toBe(true); expect(n.tcp('WEB', '203.0.113.2', 22).ok).toBe(false)
  })
  it('one-to-one NAT answers ARP for its outside address', () => { const n = on('home', (t) => { const r = dev(t, 'R1'), i = dev(t, 'ISP'); for (const x of [port(t, 'R1', 'g0/1'), port(t, 'ISP', 'g0/0')]) x.prefix = 29; r.nat = { outside: 'g0/1', overload: false, statics: [{ ext: '203.0.113.5', int: '192.168.1.10' }] }; void i }); expect(n.ping('WEB', '203.0.113.5').ok).toBe(true); expect(n.ping('PC1', '198.51.100.7').ok).toBe(true); expect(n.ping('PC2', '198.51.100.7').ok).toBe(false) })
  it('traceroute works through PAT', () => expect(on('home').traceroute('PC1', '198.51.100.7').hops).toEqual(['192.168.1.1', '203.0.113.1', '198.51.100.7']))
})
describe('Spanning Tree', () => {
  it('blocks one port of a triangle and elects the lowest priority', () => { const n = on('redundant'); expect(n.stp.root).toBe('SW1'); expect([...n.stp.blocked]).toEqual(['SW3|fa0/3']); expect(n.ping('A', '192.168.1.20').ok).toBe(true); expect(n.loopDetected).toBe(false) })
  it('uses the spare link when another fails', () => { const n = on('redundant', (t) => { port(t, 'SW1', 'fa0/2').up = false }); expect(n.stp.blocked.size).toBe(0); expect(n.ping('A', '192.168.1.20').ok).toBe(true) })
  it('without it the loop is real', () => { const n = on('redundant', (t) => { for (const s of ['SW1', 'SW2', 'SW3']) dev(t, s).stp = undefined }); n.ping('A', '192.168.1.20'); expect(n.loopDetected).toBe(true) })
})
describe('OSPF', () => {
  it('prefers the cheaper path and reacts to failure', () => {
    expect(on('ospf').traceroute('PC1', '10.3.0.10').hops).toEqual(['10.1.0.1', '10.0.12.2', '10.0.23.2', '10.3.0.10'])
    expect(on('ospf', (t) => { port(t, 'R2', 'g0/0').up = false }).traceroute('PC1', '10.3.0.10').hops).toEqual(['10.1.0.1', '10.0.13.2', '10.3.0.10'])
    expect(exec(on('ospf'), 'R1', 'show ip route').out.join('\n')).toMatch(/O +10\.3\.0\.0\/24 +\[110\/3\] via 10\.0\.12\.2/)
  })
  it('an area mismatch prevents the neighbourhood', () => { const n = on('ospf', (t) => { port(t, 'R1', 'g0/1').area = 1 }); expect(exec(n, 'R1', 'show ip ospf neighbor').out).toHaveLength(2) })
})
describe('DHCP relay and reservations', () => {
  it('serves a remote subnet from the matching pool', () => { const n = on('relay'); expect(n.leases.get('PC1')).toMatchObject({ ip: '10.0.20.50', gateway: '10.0.20.1' }); expect(n.ping('PC1', '10.0.99.5').ok).toBe(true) })
  it('fails without relay', () => expect(on('relay', (t) => { port(t, 'R1', 'g0/0').helper = undefined }).leases.size).toBe(0))
  it('honours a reservation', () => expect(on('relay', (t) => { dev(t, 'DHCP1').services!.reserved = { [port(t, 'PC1', 'eth0').mac]: '10.0.20.77' } }).leases.get('PC1')!.ip).toBe('10.0.20.77'))
})
describe('MTU', () => {
  it('a router reports, a switch is silent', () => {
    const r = on('internet', (t) => { port(t, 'R2', 'g0/1').mtu = 1400 }); expect(r.ping('PC1', '198.51.100.7', undefined, 1500, true)).toMatchObject({ code: 'frag', from: '203.0.113.2' }); expect(r.ping('PC1', '198.51.100.7', undefined, 1400, true).ok).toBe(true); expect(r.ping('PC1', '198.51.100.7', undefined, 1500).ok).toBe(true)
    const s = on('lan', (t) => { for (const h of ['A', 'B']) port(t, h, 'eth0').mtu = 9000 }); expect(s.ping('A', '192.168.1.20', undefined, 9000, true).code).toBe('timeout')
  })
})
describe('helpers', () => {
  it('IPv6', () => {
    const g = (s: string) => parse6(s)!
    expect(short6(g('2001:0db8:0000:0000:0001:0000:0000:0001'))).toBe('2001:db8::1:0:0:1'); expect(short6(g('0:0:0:0:0:0:0:0'))).toBe('::'); expect(short6(g('2001:db8:0:1:1:1:1:1'))).toBe('2001:db8:0:1:1:1:1:1')
    expect(parse6('2001::1::1')).toBeNull(); expect(parse6('1:2:3')).toBeNull(); expect(type6(g('fe80::1'))).toContain('Link-local'); expect(type6(g('fd00::1'))).toContain('Unique local')
    expect(solicited6(g('2001:db8::1234:5678'))).toBe('ff02::1:ff34:5678'); expect(short6([0xfe80, 0, 0, 0, ...eui64('00:1A:2B:3C:4D:5E')!])).toBe('fe80::21a:2bff:fe3c:4d5e')
  })
  it('drill answers are right', () => { let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (const k of Object.keys(DRILLS)) for (let i = 0; i < 300; i++) { const t = drillTask(k, rnd, 17, 30), c = /(\d+\.\d+\.\d+\.\d+)\/(\d+)/.exec(t.text); if (k === 'network') expect(t.answer).toBe(subnetInfo(parseIp(c![1])!, +c![2]).network); if (k === 'fit') { const n = +/\d+/.exec(t.text)![0], p = +t.answer.slice(1); expect(2 ** (32 - p) - 2).toBeGreaterThanOrEqual(n); expect(p === 30 || 2 ** (31 - p) - 2 < n).toBe(true) } expect(sameAnswer(t.answer, t.answer)).toBe(true) } })
  it('every sequence builds for every combination', () => { for (const q of Object.values(SEQUENCES)) { let combos: Record<string, string>[] = [{}]; for (const o of q.options) combos = combos.flatMap((c) => o.values.map(([v]) => ({ ...c, [o.id]: v }))); for (const c of combos) for (const s of q.build(c)) { expect(s.from).toBeLessThan(q.actors.length); expect(s.to).toBeLessThan(q.actors.length) } } })
})

describe('answers of the Spanning Tree labs', () => {
  const blocked = (t: Topology) => { const n = new Net(t); return t.links.filter((l) => [l.a, l.b].some(([d, i]) => n.stp.blocked.has(`${d}|${i}`))).map((l) => { const at = [l.a, l.b].find(([d, i]) => n.stp.blocked.has(`${d}|${i}`))!; return `${at[0]}→${(at === l.a ? l.b : l.a)[0]}` }).sort() }
  it('five switches, before and after', () => {
    const t = structuredClone(LABS['stp-five'].start)
    expect(new Net(t).stp.root).toBe('S3'); expect(blocked(t)).toEqual(['S2→S5', 'S4→S2'])
    t.devices.find((d) => d.id === 'S1')!.stp = 4096; t.devices.find((d) => d.id === 'S2')!.stp = 8192
    expect(blocked(t)).toEqual(['S4→S2', 'S5→S3'])
  })
})

describe('trunk options, isolation and DHCP snooping', () => {
  it('native VLAN mismatch joins two VLANs, allowed lists filter at both ends', () => {
    expect(on('trunk').ping('GUEST1', '10.0.20.12').ok).toBe(true)
    expect(on('trunk', (t) => { port(t, 'SW2', 'fa0/8').allowed = '10' }).ping('GUEST1', '10.0.20.12').ok).toBe(false)
    expect(on('trunk', (t) => { port(t, 'SW2', 'fa0/8').native = 20 }).ping('GUEST1', '10.0.20.12').ok).toBe(false)
    expect(on('trunk', (t) => { port(t, 'SW2', 'fa0/8').native = 20; port(t, 'SW1', 'fa0/8').native = 10; dev(t, 'GUEST2').ifaces[0].ip = '10.0.10.99' }).ping('STAFF1', '10.0.10.99').ok).toBe(true)
  })
  it('isolated ports only reach normal ports', () => {
    const n = on('lan', (t) => { for (const i of ['fa0/1', 'fa0/2']) port(t, 'SW1', i).isolated = true })
    expect(n.ping('A', '192.168.1.20').ok).toBe(false); expect(n.ping('A', '192.168.1.30').ok).toBe(true)
  })
  it('snooping stops servers behind untrusted ports', () => {
    expect(on('services', (t) => { dev(t, 'SW1').snooping = true }).leases.size).toBe(0)
    expect(on('services', (t) => { dev(t, 'SW1').snooping = true; port(t, 'SW1', 'fa0/3').trusted = true }).leases.size).toBe(2)
  })
})

describe('floating static, null routes and VRRP', () => {
  const r = (t: Topology, d: string) => dev(t, d).routes ??= []
  it('distance decides per destination, OSPF is 110', () => {
    const n = on('ospf', (t) => { r(t, 'R1').push({ dest: '10.3.0.0/24', nextHop: '10.0.13.2', distance: 200 }) })
    expect(n.routes(n.find('R1')!).filter((x) => x.dest === '10.3.0.0/24').map((x) => x.source)).toEqual(['O'])
    const m = on('ospf', (t) => { r(t, 'R1').push({ dest: '10.3.0.0/24', nextHop: '10.0.13.2' }) })
    expect(m.routes(m.find('R1')!).filter((x) => x.dest === '10.3.0.0/24').map((x) => x.source)).toEqual(['S'])
  })
  it('null0 discards and reports', () => {
    const n = on('internet', (t) => { r(t, 'R1').push({ dest: '198.51.100.7/32', nextHop: 'null0' }) }), p = n.ping('PC1', '198.51.100.7')
    expect(p.ok).toBe(false); expect(p.trace.some((s) => s.text.includes('Null0'))).toBe(true); expect(n.ping('PC1', '198.51.100.53').ok).toBe(true)
  })
  const pair = (f?: (t: Topology) => void) => { const t = net().add('pc', 'PC', 0, 0, { ip: '10.0.0.10/24', gateway: '10.0.0.1' }).add('switch', 'SW', 0, 0).add('switch', 'CORE', 0, 0).add('server', 'SRV', 0, 0, { ip: '10.9.0.10/24', gateway: '10.9.0.1' })
    .add('router', 'R1', 0, 0, { ips: { 'g0/0': '10.0.0.2/24', 'g0/1': '10.9.0.2/24' }, ports: { 'g0/0': { vrrp: { ip: '10.0.0.1', priority: 110, track: 'g0/1' } }, 'g0/1': { vrrp: { ip: '10.9.0.1', priority: 110, track: 'g0/0' } } } })
    .add('router', 'R2', 0, 0, { ips: { 'g0/0': '10.0.0.3/24', 'g0/1': '10.9.0.3/24' }, ports: { 'g0/0': { vrrp: { ip: '10.0.0.1', priority: 100 } }, 'g0/1': { vrrp: { ip: '10.9.0.1', priority: 100 } } } })
    .wire('PC SW', 'R1:g0/0 SW', 'R2:g0/0 SW', 'R1:g0/1 CORE', 'R2:g0/1 CORE', 'SRV CORE').done(); f?.(t); return new Net(t) }
  it('VRRP: the backup takes over, also when only the tracked uplink fails', () => {
    const hop = (n: Net) => n.traceroute('PC', '10.9.0.10').hops[0]
    expect(hop(pair())).toBe('10.0.0.2')
    expect(hop(pair((t) => { t.links = t.links.filter((l) => l.a[0] !== 'R1') }))).toBe('10.0.0.3')
    const n = pair((t) => { port(t, 'R1', 'g0/1').up = false }); expect(hop(n)).toBe('10.0.0.3'); expect(n.ping('PC', '10.9.0.10').ok).toBe(true)
    expect(exec(pair(), 'R1', 'show vrrp').out.join()).toContain('Master')
  })
})

describe('OSPF across a switched LAN', () => {
  const lan = (vlan = 10, allowed?: string) => net().add('router', 'R1', 0, 0, { ips: { 'g0/0': '10.0.0.1/24', 'g0/1': '10.1.0.1/24' }, ospf: {} }).add('router', 'R2', 0, 0, { ips: { 'g0/1': '10.2.0.1/24' }, subs: { 'g0/0.10': '10.0.0.2/24' }, ospf: { originate: true }, routes: [{ dest: '0.0.0.0/0', nextHop: '10.2.0.9' }] })
    .add('switch', 'S1', 0, 0, { ports: { 'fa0/1': { vlan }, 'fa0/8': { mode: 'trunk' } } }).add('switch', 'S2', 0, 0, { ports: { 'fa0/1': { mode: 'trunk' }, 'fa0/8': { mode: 'trunk', allowed } } }).add('pc', 'P1', 0, 0, { ip: '10.1.0.9/24', gateway: '10.1.0.1' }).add('pc', 'P2', 0, 0, { ip: '10.2.0.9/24', gateway: '10.2.0.1' })
    .wire('R1:g0/0 S1:fa0/1', 'S1:fa0/8 S2:fa0/8', 'S2:fa0/1 R2:g0/0', 'P1 R1:g0/1', 'P2 R2:g0/1').done()
  it('forms neighbours through switches, trunks and sub-interfaces, only in the same VLAN', () => {
    const n = new Net(lan()); expect(ospfNeighbors(n, n.device('R1')!).map((x) => x.ip)).toEqual(['10.0.0.2']); expect(ospfNeighbors(n, n.device('R2')!).map((x) => x.ip)).toEqual(['10.0.0.1']); expect(n.ping('P1', '10.2.0.9').ok).toBe(true)
    for (const t of [lan(20), lan(10, '20,30')]) { const m = new Net(t); expect(ospfNeighbors(m, m.device('R1')!)).toEqual([]); expect(m.ping('P1', '10.2.0.9').ok).toBe(false) }
  })
  it('withdraws the default route when the own one is unusable', () => {
    const t = lan(), has = (x: typeof t) => { const n = new Net(x); return n.routes(n.device('R1')!).some((r) => r.dest === '0.0.0.0/0') }
    expect(has(t)).toBe(true); t.devices.find((d) => d.id === 'R2')!.ifaces.find((i) => i.id === 'g0/1')!.up = false; expect(has(t)).toBe(false)
  })
})
