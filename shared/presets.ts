import { net } from './sim/build.ts'
import type { Topology } from './sim/types.ts'

/** Ready-made networks for lesson figures. Practice questions refer to these values, so tests pin them down. */
export const PRESETS: Record<string, () => Topology> = {
  lan: () => net().add('pc', 'A', 130, 110, { ip: '192.168.1.10/24' }).add('pc', 'B', 670, 110, { ip: '192.168.1.20/24' }).add('pc', 'C', 670, 330, { ip: '192.168.1.30/24' }).add('pc', 'D', 130, 330, { ip: '192.168.1.40/24' }).add('switch', 'SW1', 400, 220).wire('A SW1', 'B SW1', 'C SW1', 'D SW1').done(),
  hub: () => net().add('pc', 'A', 130, 110, { ip: '192.168.1.10/24' }).add('pc', 'B', 670, 110, { ip: '192.168.1.20/24' }).add('pc', 'C', 670, 330, { ip: '192.168.1.30/24' }).add('pc', 'D', 130, 330, { ip: '192.168.1.40/24' }).add('hub', 'HUB', 400, 220).wire('A HUB', 'B HUB', 'C HUB', 'D HUB').done(),
  'two-subnets': () => net().add('pc', 'PC1', 100, 110, { ip: '192.168.1.10/24', gateway: '192.168.1.1' }).add('pc', 'PC2', 100, 330, { ip: '192.168.1.20/24', gateway: '192.168.1.1' }).add('switch', 'SW1', 280, 220).add('router', 'R1', 480, 220, { ips: { 'g0/0': '192.168.1.1/24', 'g0/1': '10.0.0.1/24' } }).add('server', 'SRV1', 690, 220, { ip: '10.0.0.10/24', gateway: '10.0.0.1', services: { http: true, ssh: true } }).wire('PC1 SW1', 'PC2 SW1', 'SW1 R1:g0/0', 'R1:g0/1 SRV1').done(),
  internet: () => net()
    .add('pc', 'PC1', 70, 220, { ip: '192.168.1.10/24', gateway: '192.168.1.1', dns: '198.51.100.53' })
    .add('router', 'R1', 210, 220, { ips: { 'g0/0': '192.168.1.1/24', 'g0/1': '203.0.113.1/30' }, routes: [{ dest: '203.0.113.4/30', nextHop: '203.0.113.2' }, { dest: '198.51.100.0/24', nextHop: '203.0.113.2' }] })
    .add('router', 'R2', 350, 220, { ips: { 'g0/0': '203.0.113.2/30', 'g0/1': '203.0.113.5/30' }, routes: [{ dest: '192.168.1.0/24', nextHop: '203.0.113.1' }, { dest: '198.51.100.0/24', nextHop: '203.0.113.6' }] })
    .add('router', 'R3', 490, 220, { ips: { 'g0/0': '203.0.113.6/30', 'g0/1': '198.51.100.1/24' }, routes: [{ dest: '192.168.1.0/24', nextHop: '203.0.113.5' }, { dest: '203.0.113.0/30', nextHop: '203.0.113.5' }] })
    .add('switch', 'SW1', 640, 220)
    .add('server', 'WEB', 730, 110, { ip: '198.51.100.7/24', gateway: '198.51.100.1', services: { http: true } })
    .add('server', 'NS', 730, 330, { ip: '198.51.100.53/24', gateway: '198.51.100.1', services: { dns: { 'www.example.test': '198.51.100.7', 'ns.example.test': '198.51.100.53' } } })
    .wire('PC1 R1:g0/0', 'R1:g0/1 R2:g0/0', 'R2:g0/1 R3:g0/0', 'R3:g0/1 SW1', 'WEB SW1', 'NS SW1').done(),
  services: () => net().add('pc', 'PC1', 150, 110, { dhcp: true }).add('pc', 'PC2', 150, 330, { dhcp: true }).add('switch', 'SW1', 400, 220).add('server', 'SRV', 650, 220, { ip: '10.50.0.2/24', gateway: '10.50.0.1', services: { ssh: true, http: true, dns: { 'intranet.netlab.test': '10.50.0.2', 'srv.netlab.test': '10.50.0.2' }, dhcp: { start: '10.50.0.100', end: '10.50.0.199', prefix: 24, gateway: '10.50.0.1', dns: '10.50.0.2' } } }).wire('PC1 SW1', 'PC2 SW1', 'SRV SW1').done(),
}
export const PRESET_TITLE: Record<string, string> = { lan: 'Switched LAN', hub: 'LAN with a hub', 'two-subnets': 'Two subnets and a router', internet: 'Four networks, three routers', services: 'LAN with DHCP, DNS and web server' }
