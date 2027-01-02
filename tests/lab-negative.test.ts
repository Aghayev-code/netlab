/** Wrong solutions must be refused, and right solutions that differ from the reference must pass. */
import { describe, expect, it } from 'vitest'
import { LABS } from '../content/labs.ts'
import { Topo } from '../server/app.ts'
import { gradeLab } from '../shared/labs.ts'
import { net, connect, makeDevice } from '../shared/sim/build.ts'
import { Net } from '../shared/sim/engine.ts'
import { exec } from '../shared/sim/terminal.ts'
import type { AclRule, Device } from '../shared/sim/types.ts'
import { cli, type Session } from '../shared/sim/ios.ts'
import { solve } from './solutions.ts'

type Sub = ReturnType<typeof solve>
const dev = (s: Sub, id: string) => s.net.devices.find((d) => d.id === id)!
const failed = (id: string, change: (s: Sub) => void) => { const s = solve(id); change(s); const r = gradeLab(LABS[id], s); expect(r.tampered).toBeUndefined(); return r.results.filter((x) => !x.ok).map((x) => x.id) }
/** “permit tcp any 10.0.0.1 80” */
const rule = (s: string): AclRule => { const [action, proto, src, dst, port] = s.split(' '); return { action, proto, src, dst, ...(port ? { port: +port } : {}) } as AclRule }
const acl = (...r: string[]) => (s: Sub) => { dev(s, 'FW1').acl = r.map(rule) }
const pool = (id: string, p: object) => (s: Sub) => { Object.assign(dev(s, id).services!.dhcp!, p) }

/** Further lines at the privileged prompt of a device, after the reference solution. */
const type = (id: string, ...lines: string[]) => (s: Sub) => { let m: Session = { mode: 'exec' }; for (const l of lines) { const r = cli(new Net(structuredClone(s.net)), id, l, m); m = r.session; if (r.device) s.net.devices[s.net.devices.findIndex((d) => d.id === id)] = r.device } }
const SAVE = ['end', 'write memory']
const WRONG: [string, string, (s: Sub) => void, string][] = [
  ['firewall-dmz', 'office open on TCP', acl('permit tcp any 172.16.50.10 80', 'permit tcp 192.168.1.0/24 any 22', 'permit tcp any 192.168.1.0/24'), 't4'],
  ['firewall-dmz', 'all UDP open to the DMZ', acl('permit tcp any 172.16.50.10 80', 'permit tcp 192.168.1.0/24 any 22', 'permit udp any 172.16.50.0/24'), 't2'],
  ['guest-ssid', 'permit 0.0.0.0/0', acl('deny any 10.74.30.0/24 10.74.10.0/24', 'permit any 0.0.0.0/0 any'), 't6'],
  ['guest-ssid', 'the same in two halves', acl('deny any 10.74.30.0/24 10.74.10.0/24', 'permit any 0.0.0.0/1 any', 'permit any 128.0.0.0/1 any'), 't6'],
  ['guest-ssid', 'only FILES denied', acl('deny any 10.74.30.0/24 10.74.10.50', 'deny icmp 10.74.30.0/24 10.74.10.0/24', 'permit any 10.74.0.0/16 any'), 't4'],
  ['watchers-only', 'only port 80 denied', acl('permit tcp 10.83.50.20 10.83.99.0/24 80', 'deny tcp any 10.83.99.0/24 80', 'permit any 10.83.1.0/24 any'), 't2'],
  ['four-tickets', 'deny 22, permit the rest', acl('deny tcp any any 22', 'permit any 0.0.0.0/0 any'), 't8'],
  ['four-tickets', 'ping taken away', (s) => { dev(s, 'FW1').acl!.shift() }, 't8'],
  ['bastion-host', 'everything but 22 open inside', acl('permit tcp any 172.18.5.80 80', 'permit tcp any 172.18.5.10 22', 'permit tcp 172.18.5.10 10.33.0.0/24 22', 'deny tcp any any 22', 'permit any any any'), 't1'],
  ['bastion-host', 'whole DMZ inside', acl('permit tcp any 172.18.5.80 80', 'permit tcp any 172.18.5.10 22', 'permit udp 172.18.5.0/24 10.33.0.0/24', 'permit tcp 172.18.5.10 10.33.0.0/24 22', 'permit any 10.33.0.0/24 any'), 't4'],
  ['flat-network', 'all UDP open', (s) => { dev(s, 'FW1').acl!.unshift(rule('permit udp any any')) }, 't3'],
  ['contain-outbreak', 'the Internet may enter', acl('deny any any 198.51.100.66', 'permit any any any'), 't5'],
  ['contain-outbreak', 'C2 blocked for web and ping only', acl('deny tcp any 198.51.100.66 80', 'deny icmp any 198.51.100.66', 'permit any 10.66.0.0/24 any', 'permit tcp any 10.66.0.80 80'), 't4'],
  ['camera-island', 'cameras may send UDP anywhere', (s) => { dev(s, 'FW1').acl!.push(rule('permit udp 10.73.40.0/24 any')) }, 't3'],
  ['rule-never-hit', 'only the two known PCs denied', (s) => { dev(s, 'FW1').acl!.splice(0, 1, rule('deny any 10.71.0.50 10.71.20.5'), rule('deny any 10.71.0.61 10.71.20.5')) }, 't3'],
  ['first-lan', 'PCs cabled to each other, switch unused', (s) => { s.net.links = []; s.net.links.push(connect(s.net, 'PC1', 'PC2').link!) }, 't1'],
  ['first-lan', 'ping to an address nobody has', (s) => { s.log = [{ dev: 'PC1', cmd: 'ping 192.168.10.99' }] }, 't5'],
  ['small-office', 'everything on a hub', (s) => { s.net.devices.push(makeDevice('hub', 'HUB1', 99, 0, 0)); s.net.links = []; for (const d of ['SRV1', 'PC1', 'PC2', 'PC3']) s.net.links.push(connect(s.net, d, 'HUB1').link!) }, 't2'],
  ['pool-overlap', 'pool of five addresses', pool('SRV1', { end: '10.44.0.104' }), 't3'],
  ['pool-overlap', 'pool from .97', pool('SRV1', { start: '10.44.0.97' }), 't3'],
  ['cold-start', 'pool without a gateway', pool('INFRA', { gateway: undefined }), 't4'],
  ['renumber-site', 'old end of the pool', pool('BSRV', { end: '192.168.1.199' }), 't3'],
  ['first-server', 'second pool of three addresses', (s) => { dev(s, 'DHCP1').services!.pools![0].end = '10.46.20.102' }, 't3'],
  ['address-from-plan', 'PC1 on .99', (s) => { dev(s, 'PC1').ifaces[0].ip = '10.81.10.99' }, 't1'],
  ['stp-five', 'no successor', (s) => { dev(s, 'S2').stp = 32768 }, 't4'],
  ['cli-first-steps', 'never saved', (s) => { dev(s, 'R1').startup = solve('cli-first-steps').net.devices.find((d) => d.id === 'DESK') && '{"ifaces":[]}' }, 't6'],
  ['cli-first-steps', 'changed again after saving', type('R1', 'conf t', 'int g0/2', 'no shutdown'), 't6'],
  ['saved-or-not', 'the attempt saved instead of discarded', type('R1', 'conf t', 'int g0/1', 'ip ospf cost 50', ...SAVE), 't3'],
  ['cli-from-plan', 'second address instead of the first', type('R1', 'conf t', 'int g0/0', 'ip address 10.93.1.2 255.255.255.192', ...SAVE), 't2'],
  ['cli-cut-to-size', 'line from the end of the block', type('R1', 'conf t', 'int g0/2', 'ip address 192.168.50.253 255.255.255.252'), 't3'],
  ['cli-cut-to-size', 'network without a prefix as the answer', (s) => { s.answers.t1 = '192.168.50.128' }, 't1'],
  ['cli-v6-plan', 'routing not enabled', type('R2', 'conf t', 'no ipv6 unicast-routing', ...SAVE), 't3'],
  ['v6-half-broken', 'IPv4 route removed', type('R2', 'conf t', 'no ip route 10.94.1.0 255.255.255.0', ...SAVE), 't5'],
  ['cli-port-health', 'both ends left at a fixed mode', type('SW1', 'conf t', 'int fa0/2', 'duplex half', ...SAVE), 't4'],
  ['cli-vlan-office', 'trunk carries everything', type('SW1', 'conf t', 'int fa0/8', 'sw trunk allowed vlan all', ...SAVE), 't3'],
  ['cli-static-chain', 'default route in the middle as well, wrong line kept', type('R2', 'conf t', 'ip route 10.97.3.0 255.255.255.0 10.255.97.1', ...SAVE), 't3'],
  ['cli-ospf-area', 'all interfaces of R3 selected', type('R3', 'conf t', 'router ospf 1', 'network 0.0.0.0 255.255.255.255 area 0', ...SAVE), 't5'],
  ['cli-ospf-area', 'passive on the line as well', type('R1', 'conf t', 'router ospf 1', 'passive-interface default', ...SAVE), 't2'],
  ['https-three-warnings', 'name of another website', (s) => { dev(s, 'INTRANET').services!.https!.name = 'shop.office.test' }, 't5'],
  ['https-three-warnings', 'HTTPS switched off', (s) => { delete dev(s, 'WIKI').services!.https }, 't6'],
  ['cli-harden-router', 'Telnet still open', type('R1', 'conf t', 'line vty 0 4', 'transport input all', ...SAVE), 't5'],
  ['cli-harden-router', 'readable account beside the good one', type('R1', 'conf t', 'username eve password abc', ...SAVE), 't3'],
  ['host-firewall', 'SSH for everybody', (s) => { dev(s, 'APP').hostfw!.rules.unshift({ action: 'allow', port: 22, src: 'any' }) }, 't4'],
  ['host-firewall', 'old website switched off at the same time, firewall off', (s) => { dev(s, 'APP').hostfw!.on = false }, 't5'],
  ['draw-the-plan', 'subnet guessed as /24', (s) => { s.answers.t3 = '10.87.14.0/24' }, 't3'],
  ['monday-mixed', 'certificate for another name', (s) => { dev(s, 'PLAN').services!.https!.name = 'www.office.test' }, 't4'],
  ['storm-stop', 'one switch without Spanning Tree', (s) => { delete dev(s, 'BLDG-C').stp }, 't4'],
]
const ALSO_RIGHT: [string, string, (s: Sub) => void][] = [
  ['cli-static-chain', 'two exact routes on no other router, spelling of the answer', (s) => { s.answers.t1 = ' 10.255.97.2 ' }],
  ['cli-ospf-area', 'one statement per interface', type('R3', 'conf t', 'router ospf 1', 'no network 10.98.3.0 0.0.0.255 area 0', 'network 10.98.3.1 0.0.0.0 area 0', ...SAVE)],
  ['https-three-warnings', 'certificate for all names of the domain', (s) => { dev(s, 'INTRANET').services!.https!.name = '*.office.test' }],
  ['host-firewall', 'an explicit deny for the old website', (s) => { dev(s, 'APP').hostfw!.rules.unshift({ action: 'deny', port: 80, src: 'any' }) }],
  ['host-firewall', 'SSH for the one administration computer', (s) => { dev(s, 'APP').hostfw!.rules = [{ action: 'allow', proto: 'tcp', port: 22, src: '10.86.10.5' }, { action: 'allow', port: 443, src: 'any' }] }],
  ['firewall-dmz', 'office may use everything in the DMZ', acl('permit any 192.168.1.0/24 172.16.50.0/24', 'permit tcp any 172.16.50.10 80')],
  ['firewall-dmz', 'an explicit deny at the end', acl('permit tcp any 172.16.50.10/32 80', 'permit tcp 192.168.1.10 172.16.50.10 22', 'deny any any any')],
  ['bastion-host', 'only ADMIN may knock at JUMP', acl('permit tcp any 172.18.5.80 80', 'permit tcp 203.0.113.50 172.18.5.10 22', 'permit tcp 172.18.5.10 10.33.0.20 22', 'permit tcp 172.18.5.10 10.33.0.30 22', 'permit any 10.33.0.0/24 any')],
  ['guest-ssid', 'two separate permits', acl('deny any 10.74.30.0/24 10.74.10.0/24', 'permit any 10.74.30.0/24 any', 'permit any 10.74.10.0/24 any')],
  ['watchers-only', 'precise rules without a deny', acl('permit tcp 10.83.50.20 10.83.99.11 80', 'permit tcp 10.83.50.20 10.83.99.12 80', 'permit tcp 10.83.1.0/24 10.83.50.30 80')],
  ['contain-outbreak', 'precise rules for the business', acl('deny any any 198.51.100.66', 'permit tcp 10.66.0.0/24 any', 'permit tcp 198.51.100.0/24 10.66.0.80 80')],
  ['camera-island', 'one rule per camera', acl('permit tcp 10.73.40.11 198.51.100.50 80', 'permit tcp 10.73.40.12 198.51.100.50 80', 'permit any 10.73.10.0/24 any')],
  ['trunk-five', 'the same other native VLAN at both ends', (s) => { for (const x of ['SW1', 'SW2']) dev(s, x).ifaces.find((i) => i.id === 'fa0/8')!.native = 99 }],
]

describe('wrong lab solutions', () => {
  it.each(WRONG)('%s: %s', (id, _n, change, task) => { expect(failed(id, change)).toContain(task) })
})
describe('other right lab solutions', () => {
  it.each(ALSO_RIGHT)('%s: %s', (id, _n, change) => { expect(failed(id, change)).toEqual([]) })
})

/** Steps of a reference that may be left out, with the reason. Everything else has to matter. */
const SPARE: Record<string, string> = {
  'routing-faults R4.routes[1]': 'route to a transit network that no test and no user needs',
  'ospf-build R1.g0/1.cost': 'one of several ways to prefer the path', 'ospf-build R3.g0/0.cost': 'as above', 'ospf-build R3.g0/1.cost': 'as above', 'ospf-build R4.g0/0.cost': 'as above',
  'wifi-four LEO.gateway': 'ignored under DHCP', 'wifi-four LEO.dns': 'the same server as in the lease', 'wifi-four LEO.wlan0.ip': 'ignored under DHCP', 'wifi-four LEO.wlan0.prefix': 'ignored under DHCP',
  'ospf-two-exits CORE.g0/1.cost': 'either of the two costs is enough', 'ospf-two-exits CORE.g0/2.cost': 'as above',
  'cli-cut-to-size R1.startup': 'saving is not asked for there', 'cli-cut-to-size R2.startup': 'as above',
  'rule-never-hit FW1.acl[1]': 'the last rule covers it',
}
describe('every step of a reference solution matters', () => {
  it('undoing a single step is noticed', () => {
    const spare: string[] = []
    for (const [id, lab] of Object.entries(LABS)) {
      const s = solve(id)
      const undo = (name: string, f: (find: (d: string) => any) => void) => {
        const n = structuredClone(s.net); f((d) => n.devices.find((x) => x.id === d))
        if (JSON.stringify(n) !== JSON.stringify(s.net) && Topo.safeParse(n).success && gradeLab(lab, { ...s, net: n }).passed) spare.push(`${id} ${name}`)
      }
      const back = (o: any, k: string, old: any) => { if (old === undefined) delete o[k]; else o[k] = structuredClone(old) }
      for (const d of s.net.devices as (Device & Record<string, any>)[]) {
        const o = lab.start.devices.find((x) => x.id === d.id) as (Device & Record<string, any>) | undefined; if (!o) continue
        for (const k of new Set([...Object.keys(d), ...Object.keys(o)])) {
          if (['ifaces', 'x', 'y', 'id', 'name', 'type'].includes(k) || JSON.stringify(d[k]) === JSON.stringify(o[k])) continue
          undo(`${d.id}.${k}`, (f) => back(f(d.id), k, o[k]))
          if (k === 'routes' || k === 'acl') d[k]!.forEach((_: unknown, i: number) => undo(`${d.id}.${k}[${i}]`, (f) => f(d.id)[k].splice(i, 1)))
          if (k === 'services') for (const [n, v] of Object.entries(d.services!)) if (v && typeof v === 'object' && !Array.isArray(v)) for (const x of Object.keys(v)) undo(`${d.id}.${n}.${x}`, (f) => back(f(d.id).services[n], x, (o.services as any)?.[n]?.[x]))
        }
        for (const i of d.ifaces as any[]) { const was: any = o.ifaces.find((x) => x.id === i.id) ?? {}; for (const k of new Set([...Object.keys(i), ...Object.keys(was)])) if (!['id', 'mac'].includes(k) && JSON.stringify(i[k]) !== JSON.stringify(was[k])) undo(`${d.id}.${i.id}.${k}`, (f) => back(f(d.id).ifaces.find((x: any) => x.id === i.id), k, was[k])) }
      }
    }
    expect(spare.filter((x) => !SPARE[x])).toEqual([])
  })
})

describe('commands', () => {
  const r = () => new Net(net().add('router', 'R1', 0, 0, { ips: { 'g0/0': '10.0.0.1/24' } }).add('switch', 'SW1', 1, 0).add('pc', 'PC1', 2, 0).wire('R1 SW1', 'PC1 SW1').done())
  it('network devices understand unambiguous abbreviations and say so otherwise', () => {
    const n = r()
    expect(exec(n, 'R1', 'sh ip ro').out).toEqual(exec(n, 'R1', 'show ip route').out); expect(exec(n, 'SW1', 'sh int trunk').out).toEqual(exec(n, 'SW1', 'show interfaces trunk').out); expect(exec(n, 'SW1', 'sh mac').out).toEqual(exec(n, 'SW1', 'show mac address-table').out)
    expect(exec(n, 'R1', 'show ip').out[0]).toBe('% Incomplete command.'); expect(exec(n, 'R1', 'show ip x').out[0]).toMatch(/^% Invalid/); expect(exec(n, 'PC1', 'sh ip route').out[0]).toMatch(/not recognized/)
  })
  it('a command the device refuses earns nothing', () => {
    const s = solve('one-way-firewall'), t1 = (cmd: string) => gradeLab(LABS['one-way-firewall'], { ...s, log: [{ dev: 'R2', cmd }] }).results[0].ok
    expect([t1('show ip route'), t1('sh ip ro'), t1('show ip route nonsense'), t1('please show ip route')]).toEqual([true, true, false, false])
  })
})
