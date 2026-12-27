import type { LabSubmission } from '../shared/labs.ts'
import { LABS } from '../content/labs.ts'
import { connect, makeDevice, subIface } from '../shared/sim/build.ts'
import type { Device, DeviceType, Iface, Topology } from '../shared/sim/types.ts'

/** Reference solutions, using only operations the workspace offers. Test-only: never shipped to the browser. */
class Fix {
  t: Topology; log: { dev: string; cmd: string }[] = []; answers: Record<string, string> = {}
  constructor(id: string) { this.t = structuredClone(LABS[id].start) }
  d(id: string) { return this.t.devices.find((d) => d.id === id)! }
  add(type: DeviceType, id: string) { this.t.devices.push(makeDevice(type, id, 40 + this.t.devices.length, 400, 200)); return this }
  wire(a: string, b: string) { const r = connect(this.t, a, b); if (!r.link) throw new Error(r.error); this.t.links.push(r.link); return this }
  set(id: string, p: Partial<Device>) { Object.assign(this.d(id), p); return this }
  port(id: string, i: string, p: Partial<Iface>) { Object.assign(this.d(id).ifaces.find((x) => x.id === i)!, p); return this }
  run(dev: string, ...cmds: string[]) { for (const cmd of cmds) this.log.push({ dev, cmd }); return this }
  say(task: string, a: string) { this.answers[task] = a; return this }
}
const steps: Record<string, (f: Fix) => unknown> = {
  'first-lan': (f) => f.add('switch', 'SW1').wire('PC1', 'SW1').wire('PC2', 'SW1').port('PC1', 'eth0', { ip: '192.168.10.1', prefix: 24 }).port('PC2', 'eth0', { ip: '192.168.10.2', prefix: 24 }).run('PC1', 'ping 192.168.10.2'),
  'ip-conflict': (f) => f.run('ADA', 'ipconfig').run('BEN', 'ipconfig').say('t2', 'Both use the same IP address').port('BEN', 'eth0', { ip: '10.0.5.22' }).port('CARL', 'eth0', { ip: '10.0.5.23' }),
  'connect-subnets': (f) => f.port('R1', 'g0/0', { ip: '192.168.10.1', prefix: 24 }).port('R1', 'g0/1', { ip: '192.168.20.1', prefix: 24 }).set('SALES1', { gateway: '192.168.10.1' }).set('SHOP1', { gateway: '192.168.20.1' }).run('SALES1', 'tracert 192.168.20.11'),
  'static-routes': (f) => f.run('R1', 'show ip route').say('t2', 'It discards it, because no route matches').set('R1', { routes: [{ dest: '172.16.2.0/24', nextHop: '10.0.0.2' }] }).set('R2', { routes: [{ dest: '172.16.1.0/24', nextHop: '10.0.0.1' }] }),
  'wifi-office': (f) => f.wire('AP1', 'SW1').wire('RECEPTION', 'AP1').set('AP1', { wifi: { ssid: 'CLINIC-STAFF', key: 'Quiet-River-27' } }).set('RECEPTION', { wifi: { ssid: 'CLINIC-STAFF', key: 'Quiet-River-27' } }),
  'staff-guest-vlan': (f) => f.port('SW1', 'fa0/1', { vlan: 10 }).port('SW1', 'fa0/2', { vlan: 10 }).port('SW1', 'fa0/3', { vlan: 20 }).port('SW1', 'fa0/4', { vlan: 20 }),
  'firewall-dmz': (f) => f.set('FW1', { acl: [{ action: 'permit', proto: 'tcp', src: 'any', dst: '172.16.50.10', port: 80 }, { action: 'permit', proto: 'tcp', src: '192.168.1.0/24', dst: '172.16.50.10', port: 22 }] }),
  'small-office': (f) => { f.add('switch', 'SW1').wire('SRV1', 'SW1'); for (const p of ['PC1', 'PC2', 'PC3']) f.add('pc', p).wire(p, 'SW1').set(p, { dhcp: true }) },
  'layer-one': (f) => f.run('SW1', 'show interfaces status').say('t2', 'Its switch port is disabled').port('SW1', 'fa0/3', { up: true }).wire('PRINTER', 'SW1'),
  'layer-three': (f) => f.run('ACC1', 'ipconfig').run('ACC2', 'ipconfig').run('ACC3', 'ipconfig /all').say('t2', 'Prefix length too long, so the gateway lies outside its subnet').set('ACC1', { gateway: '192.168.60.1' }).port('ACC3', 'eth0', { prefix: 24 }),
  'bottom-up': (f) => f.port('PC1', 'eth0', { up: true }).port('SW1', 'fa0/2', { vlan: 1 }).set('PC3', { gateway: '10.8.0.1' }).set('PC4', { dns: '10.9.0.5' }),
  'dhcp-failure': (f) => { f.run('ARCH1', 'ipconfig /renew').say('t2', 'The client received no DHCP answer and configured itself').port('SW2', 'fa0/8', { vlan: 1 }); f.d('DHCP1').services!.dhcp!.gateway = '10.30.0.1' },
  'dns-failure': (f) => { f.run('CLASS1', 'ping 10.41.0.20').run('CLASS2', 'nslookup shop.school.test').set('CLASS1', { dns: '10.40.0.53' }); Object.assign(f.d('NS1').services!.dns!, { 'shop.school.test': '10.41.0.20', 'mail.school.test': '10.41.0.25' }) },
  'stack-capstone': (f) => { f.port('R-EAST', 'g0/1', { ip: '10.255.0.1', prefix: 30 }).set('R-EAST', { routes: [{ dest: '10.70.0.0/24', nextHop: '10.255.0.2' }] }).set('R-WEST', { routes: [{ dest: '10.60.0.0/24', nextHop: '10.255.0.1' }] }).run('KIOSK1', 'tracert 10.70.0.10'); Object.assign(f.d('EASTSRV').services!.dhcp!, { gateway: '10.60.0.1', dns: '10.70.0.53' }); f.d('NS-WEST').services!.dns = { 'tickets.museum.test': '10.70.0.10' } },
  'mtu-hunt': (f) => f.run('HOST1', 'ping -M do -s 8972 10.77.0.50').say('t2', 'The fault lies between SW1 and SW3').port('SW2', 'fa0/2', { mtu: 9000 }),
  'pool-overlap': (f) => { f.run('ANNA', 'ipconfig').run('BORIS', 'ipconfig').run('CLARA', 'ipconfig /all').say('t2', 'ANNA with the printer, CLARA with the scanner'); Object.assign(f.d('SRV1').services!.dhcp!, { start: '10.44.0.100', end: '10.44.0.199' }) },
  'address-from-plan': (f) => f.port('R1', 'g0/0', { ip: '10.81.10.1', prefix: 24 }).port('PC1', 'eth0', { ip: '10.81.10.50', prefix: 24 }).set('PC1', { gateway: '10.81.10.1' }).port('R1', 'g0/1', { ip: '10.255.0.5', prefix: 30 }).port('R2', 'g0/1', { ip: '10.255.0.6', prefix: 30 }).port('R2', 'g0/0', { ip: '10.81.30.1', prefix: 26 }).port('SRV1', 'eth0', { ip: '10.81.30.62', prefix: 26 }).set('SRV1', { gateway: '10.81.30.1' }).set('R1', { routes: [{ dest: '10.81.30.0/26', nextHop: '10.255.0.6' }] }).set('R2', { routes: [{ dest: '10.81.10.0/24', nextHop: '10.255.0.5' }] }),
  'six-faults': (f) => f.set('HOST1', { gateway: '10.1.5.1' }).port('HOST2', 'eth0', { prefix: 24 }).port('HOST3', 'eth0', { ip: '10.1.5.13' }).port('HOST4', 'eth0', { prefix: 24 }).port('HOST5', 'eth0', { ip: '10.1.5.15' }).set('HOST6', { dns: '10.1.7.9' }),
  'vlsm-build': (f) => f.port('R-HQ', 'g0/0', { ip: '10.30.0.1', prefix: 24 }).port('HQ1', 'eth0', { ip: '10.30.0.10', prefix: 24 }).set('HQ1', { gateway: '10.30.0.1' }).port('R-EAST', 'g0/0', { ip: '10.30.1.1', prefix: 25 }).port('EAST1', 'eth0', { ip: '10.30.1.10', prefix: 25 }).set('EAST1', { gateway: '10.30.1.1' }).port('R-WEST', 'g0/0', { ip: '10.30.1.129', prefix: 26 }).port('WEST1', 'eth0', { ip: '10.30.1.140', prefix: 26 }).set('WEST1', { gateway: '10.30.1.129' })
    .port('R-HQ', 'g0/1', { ip: '10.30.1.225', prefix: 30 }).port('R-EAST', 'g0/1', { ip: '10.30.1.226', prefix: 30 }).port('R-HQ', 'g0/2', { ip: '10.30.1.229', prefix: 30 }).port('R-WEST', 'g0/1', { ip: '10.30.1.230', prefix: 30 }).set('R-HQ', { routes: [{ dest: '10.30.1.0/25', nextHop: '10.30.1.226' }, { dest: '10.30.1.128/26', nextHop: '10.30.1.230' }] }).set('R-EAST', { routes: [{ dest: '0.0.0.0/0', nextHop: '10.30.1.225' }] }).set('R-WEST', { routes: [{ dest: '0.0.0.0/0', nextHop: '10.30.1.229' }] }),
  'prefix-hunt': (f) => f.run('PC2', 'tracert 10.7.1.30').say('t2', 'PC2 considers PC3 remote: its prefix is too long').port('PC2', 'eth0', { prefix: 23 }).port('PC4', 'eth0', { prefix: 23 }).port('FILES', 'eth0', { prefix: 23 }),
  'storm-stop': (f) => { f.run('ANA', 'ping 10.9.0.5').say('t2', 'Two'); f.t.links = f.t.links.filter((l) => !(l.a[0] === 'BLDG-C' && l.b[0] === 'DESK')); f.set('CORE', { stp: 4096 }).set('BLDG-A', { stp: 32768 }).set('BLDG-B', { stp: 32768 }).set('BLDG-C', { stp: 32768 }) },
  'stp-five': (f) => f.say('t1', 'S3').say('t2', 'S2 towards S5 and S4 towards S2').run('S2', 'show spanning-tree').run('S4', 'show spanning-tree').set('S1', { stp: 4096 }).set('S2', { stp: 8192 }).say('t5', 'S4 – S1 – S2 – S5'),
  'trunk-five': (f) => f.run('SW1', 'show interfaces trunk').run('SW2', 'show int trunk').say('t2', 'SW2 does not permit it on its end').port('SW1', 'fa0/8', { allowed: '10,20,30,40,50' }).port('SW2', 'fa0/8', { allowed: '10,20,30,40,50' }),
  'stick-build': (f) => { f.port('SW1', 'fa0/1', { vlan: 10 }).port('SW1', 'fa0/2', { vlan: 20 }).port('SW1', 'fa0/3', { vlan: 30 }).port('SW1', 'fa0/4', { vlan: 66 }).port('SW1', 'fa0/8', { mode: 'trunk', allowed: '10,20,30' }); for (const v of [10, 20, 30]) f.d('R1').ifaces.push({ ...subIface(f.d('R1'), 'g0/0', v), ip: `10.6.${v}.1`, prefix: 24 }) },
  'hotel-isolation': (f) => f.port('SW-A', 'fa0/1', { isolated: true }).port('SW-A', 'fa0/2', { isolated: true }).port('SW-A', 'fa0/7', { isolated: true }).port('SW-B', 'fa0/1', { isolated: true }).port('SW-B', 'fa0/2', { isolated: true }),
  'vlan-six': (f) => f.port('ACC1', 'fa0/1', { vlan: 10 }).port('ACC2', 'fa0/2', { up: true }).port('CORE', 'fa0/1', { allowed: undefined }).port('ACC3', 'fa0/8', { native: undefined }).port('ACC2', 'fa0/8', { allowed: '10-50' }).port('ACC3', 'fa0/3', { vlan: 50 }),
  'branch-backup': (f) => { f.run('BR', 'show ip route').set('LTE', { routes: [{ dest: '10.20.0.0/24', nextHop: '10.255.3.2' }, { dest: '10.20.1.0/24', nextHop: '10.255.2.1' }] }).say('t5', 'Traffic is lost, because the main route stays valid'); f.d('BR').routes!.push({ dest: '10.20.0.0/24', nextHop: '10.255.2.2', distance: 10 }); f.d('HQ').routes!.push({ dest: '10.20.1.0/24', nextHop: '10.255.3.1', distance: 10 }) },
  'vrrp-gateway': (f) => f.port('R1', 'g0/0', { vrrp: { ip: '10.40.0.1', priority: 110, track: 'g0/1' } }).port('R2', 'g0/0', { vrrp: { ip: '10.40.0.1', priority: 100 } }).run('R1', 'show vrrp'),
  'routing-faults': (f) => { f.run('PC1', 'tracert 10.50.4.10').say('t2', 'R1 and R2 send the packets to each other'); const r2 = f.d('R2').routes!; r2.find((r) => r.dest === '10.50.4.0/24')!.nextHop = '10.0.23.2'; f.set('R2', { routes: r2.filter((r) => r.nextHop !== 'null0') }); f.d('R4').routes![0].dest = '10.50.1.0/24' },
  'ospf-build': (f) => { for (const r of ['R1', 'R2', 'R3']) f.set(r, { ospf: {} }); f.set('R4', { ospf: { originate: true } }).run('R1', 'show ip ospf neighbor').say('t2', 'Fibre 1, radio 10').port('R1', 'g0/1', { cost: 10 }).port('R3', 'g0/0', { cost: 10 }).port('R3', 'g0/1', { cost: 10 }).port('R4', 'g0/0', { cost: 10 }) },
  'ospf-neighbours': (f) => f.port('R2', 'g0/0', { area: undefined }).port('R3', 'g0/0', { mtu: undefined }).port('R4', 'g0/0', { prefix: 30 }).port('R5', 'g0/0', { passive: undefined }).set('R6', { ospf: {} }).say('t7', 'R2–R3'),
}
export const solved = Object.keys(steps)
export function solve(id: string): LabSubmission { const f = new Fix(id); steps[id](f); return { net: f.t, log: f.log, answers: f.answers } }
