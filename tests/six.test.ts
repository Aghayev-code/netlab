import { describe, expect, it } from 'vitest'
import { gradeLab, type Check } from '../shared/labs.ts'
import { net as build } from '../shared/sim/build.ts'
import { Net } from '../shared/sim/engine.ts'
import { exec } from '../shared/sim/terminal.ts'
import type { Topology } from '../shared/sim/types.ts'
import { Topo } from '../server/app.ts'

/** Two sites behind two routers; PC1 and PC2 configure themselves, SRV has a fixed address. */
const two = () => build()
  .add('pc', 'PC1', 60, 300, { v6: { auto: true } }).add('pc', 'PC2', 200, 300, { v6: { auto: true }, os: 'linux' }).add('switch', 'SW', 130, 200, { v6: {} })
  .add('router', 'R1', 300, 200, { v6: { routes: [{ dest: '2001:db8:2::/64', nextHop: '2001:db8:ff::2' }] }, ports: { 'g0/0': { ip6: '2001:db8:1::1/64', ra: 'on' }, 'g0/1': { ip6: '2001:db8:ff::1/64' } } })
  .add('router', 'R2', 500, 200, { v6: { routes: [{ dest: '2001:db8:1::/64', nextHop: '2001:db8:ff::1' }] }, ports: { 'g0/0': { ip6: '2001:db8:2::1/64' }, 'g0/1': { ip6: '2001:db8:ff::2/64' } } })
  .add('server', 'SRV', 650, 200, { v6: { gateway: '2001:db8:2::1' }, services: { http: true }, ports: { eth0: { ip6: '2001:db8:2::80/64' } } })
  .wire('PC1 SW:fa0/1', 'PC2 SW:fa0/2', 'SW:fa0/8 R1:g0/0', 'R1:g0/1 R2:g0/1', 'R2:g0/0 SRV').done()
const at = (t: Topology, d: string) => t.devices.find((x) => x.id === d)!, run = (t: Topology, d: string, c: string) => exec(new Net(t), d, c).out.join('\n')

describe('IPv6 in the simulator', () => {
  it('hosts form addresses from the advertised prefix and take the link-local address of the router as gateway', () => {
    const n = new Net(two()), d = n.device('PC1')!
    expect(n.six.global(d)).toBe('2001:db8:1::5eff:fe00:101'); expect(n.six.gateway(d)).toMatch(/^fe80::/); expect(n.six.owns(n.device('R1')!, n.six.gateway(d)!)).toBe(true)
  })
  it('asks a multicast group instead of everyone, then uses the neighbour cache', () => {
    const n = new Net(two()), dst = n.six.global(n.device('PC2')!)!, a = n.ping('PC1', dst), b = n.ping('PC1', dst)
    expect(a.ok && b.ok).toBe(true); expect(a.trace.find((s) => s.frame?.ip?.nd?.op === 'NS')?.frame?.dst).toBe('33:33:FF:00:02:01'); expect(b.trace.some((s) => s.frame?.ip?.nd)).toBe(false)
  })
  it('routes between sites, counts hops and opens a page', () => {
    const n = new Net(two()), r = n.ping('PC1', '2001:db8:2::80'); expect([r.ok, r.hops]).toEqual([true, 2])
    expect(n.traceroute('PC1', '2001:db8:2::80').hops).toHaveLength(3); expect(n.tcp('PC1', '2001:db8:2::80').answer).toContain('Welcome to SRV'); expect(n.tcp('PC1', '2001:db8:2::80', 22).code).toBe('refused')
  })
  it('explains what is missing: route, way back, neighbour, interface', () => {
    const t = two(); at(t, 'R1').v6!.routes = []; expect(new Net(t).ping('PC1', '2001:db8:2::80').code).toBe('unreach-net')
    const u = two(); at(u, 'R2').v6!.routes = []; expect(new Net(u).ping('PC1', '2001:db8:2::80').ok).toBe(false)
    expect(new Net(two()).ping('PC1', '2001:db8:1::99').code).toBe('arp-timeout'); expect(new Net(two()).ping('R1', 'fe80::1').code).toBe('no-route')
  })
  it('accepts a link-local next hop only together with the interface', () => {
    const t = two(), n = new Net(t)
    const lr2 = n.six.addrs(n.device('R2')!, n.device('R2')!.ifaces[1])[0].ip.map((x) => x.toString(16)).join(':')
    at(t, 'R1').v6!.routes = [{ dest: '::/0', nextHop: lr2 }]; expect(new Net(t).ping('PC1', '2001:db8:2::80').ok).toBe(false)
    at(t, 'R1').v6!.routes = [{ dest: '::/0', nextHop: `${lr2}%g0/1` }]; expect(new Net(t).ping('PC1', '2001:db8:2::80').ok).toBe(true)
  })
  it('a prefix other than /64 gives no address, and link-local still works', () => {
    const t = two(); at(t, 'R1').ifaces[0].ip6 = '2001:db8:1::1/56'; const n = new Net(t), d = n.device('PC1')!
    expect(n.six.global(d)).toBeUndefined(); expect(n.six.gateway(d)).toMatch(/^fe80/); expect(n.ping('PC1', n.six.gateway(d)!).ok).toBe(true)
  })
  it('a forged advertisement with high preference wins until RA Guard stops it', () => {
    const t = two(); t.devices.push(build().add('router', 'X', 9, 9, { v6: {}, ports: { 'g0/0': { ip6: '2001:db8:bad::1/64', ra: 'high' } } }).done().devices[0]); at(t, 'X').ifaces.forEach((i, k) => { i.mac = `02:00:5E:00:EE:0${k + 1}` }); t.links.push({ id: 'x', a: ['X', 'g0/0'], b: ['SW', 'fa0/5'] })
    const ask = (c: Check, u = t) => gradeLab({ id: 'x', title: '', minutes: 1, scenario: '', objectives: [], start: u, palette: [], locked: [], tools: [], debrief: '', tasks: [{ id: 'a', text: '', checks: [c] }] }, { net: u, log: [], answers: {} }).results[0]
    expect(ask({ is: 'router6', dev: 'PC1', via: 'X' }).ok).toBe(true); expect(ask({ is: 'raGuard', dev: 'SW' }).message).toContain('off'); expect(ask({ is: 'addr6', dev: 'PC1', cidr: '2001:db8:bad::/64' }).ok).toBe(true)
    at(t, 'SW').v6 = { raGuard: true }; expect(new Net(t).six.gateway(at(t, 'PC1'))).toBeUndefined(); at(t, 'SW').ifaces[7].trusted = true
    expect(ask({ is: 'router6', dev: 'PC1', via: 'R1' }).ok).toBe(true); expect(ask({ is: 'raGuard', dev: 'SW' }).ok).toBe(true); expect(ask({ is: 'addr6', dev: 'PC1', cidr: '2001:db8:bad::/64', not: true }).ok).toBe(true); expect(ask({ is: 'ping6', from: 'PC2', to: 'SRV' }).ok).toBe(true)
  })
  it('reports packets that are too big instead of splitting them', () => { const t = two(); at(t, 'R1').ifaces[1].mtu = 1400; const r = new Net(t).ping('PC1', '2001:db8:2::80', undefined, 1500); expect([r.code, r.from]).toEqual(['frag', '2001:db8:1::1']) })
  it('shows all of it in the terminal', () => {
    const t = two(); expect(run(t, 'PC1', 'ipconfig')).toMatch(/IPv6 Address[ .]+: 2001:db8:1::5eff:fe00:101/); expect(run(t, 'PC2', 'ip -6 route')).toContain('default via fe80::'); expect(run(t, 'PC2', 'ip -6 addr')).toContain('scope global dynamic')
    expect(run(t, 'R1', 'show ipv6 route')).toContain('via 2001:db8:ff::2'); expect(run(t, 'R1', 'show ipv6 interface brief')).toContain('2001:db8:1::1/64'); expect(run(t, 'PC2', 'ping ff02::1').match(/DUP/g)!.length).toBeGreaterThan(0)
    expect(run(t, 'PC2', 'curl http://[2001:db8:2::80]/')).toContain('200 OK'); expect(run(t, 'PC1', 'tracert 2001:db8:2::80')).toContain('2001:db8:ff::2')
    const n = new Net(t); exec(n, 'PC1', 'ping 2001:db8:2::80'); expect(exec(n, 'PC1', 'netsh interface ipv6 show neighbors').out.length).toBeGreaterThan(1)
  })
  it('is accepted by the server and leaves IPv4 networks as they were', () => { expect(Topo.safeParse(two()).success).toBe(true); const t = build().add('pc', 'A', 0, 0, { ip: '10.0.0.1/24' }).done(); expect(run(t, 'A', 'ipconfig')).not.toMatch(/IPv6/) })
})
