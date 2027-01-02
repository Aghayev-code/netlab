import { describe, expect, it } from 'vitest'
import { Topo } from '../server/app.ts'
import { net } from '../shared/sim/build.ts'
import { Net } from '../shared/sim/engine.ts'
import { afterRestart, cli, firstSession, isSaved, promptIn, runningConfig, snapshot, type Session } from '../shared/sim/ios.ts'
import { exec, refused } from '../shared/sim/terminal.ts'
import { certFault } from '../shared/sim/tls.ts'
import type { Topology } from '../shared/sim/types.ts'

/** A learner at the keyboard: one session per device, every change goes back into the topology. */
class Desk {
  s: Record<string, Session> = {}; log: string[] = []
  constructor(public t: Topology) {}
  d(id: string) { return this.t.devices.find((x) => x.id === id)! }
  type(dev: string, ...lines: string[]): string {
    let out: string[] = []
    for (const l of lines) { const n = new Net(structuredClone(this.t)), r = cli(n, dev, l, this.s[dev] ?? firstSession(this.d(dev))); this.s[dev] = r.session; out = r.out; if (r.log) this.log.push(r.log); if (r.device) this.t.devices[this.t.devices.findIndex((x) => x.id === dev)] = r.device }
    return out.join('\n')
  }
  prompt(dev: string) { return promptIn(this.d(dev), this.s[dev] ?? firstSession(this.d(dev))) }
  net() { return new Net(structuredClone(this.t)) }
}
const small = () => new Desk(net().add('pc', 'PC1', 0, 0, { ip: '10.0.1.10/24', gateway: '10.0.1.1' }).add('router', 'R1', 0, 0).add('switch', 'SW1', 0, 0).add('server', 'SRV', 0, 0, { ip: '10.0.2.10/24', gateway: '10.0.2.1', services: { http: true, ssh: true } }).wire('PC1 SW1:fa0/1', 'SW1:fa0/8 R1:g0/0', 'SRV R1:g0/1').done())

describe('command line', () => {
  it('shows the mode in the prompt', () => {
    const k = small(), seen: string[] = [k.prompt('R1')]
    for (const l of ['enable', 'configure terminal', 'interface g0/0', 'exit', 'interface g0/0.10', 'router ospf 1', 'line vty 0 4', 'end', 'disable']) { k.type('R1', l); seen.push(k.prompt('R1')) }
    expect(seen).toEqual(['R1>', 'R1#', 'R1(config)#', 'R1(config-if)#', 'R1(config)#', 'R1(config-subif)#', 'R1(config-router)#', 'R1(config-line)#', 'R1#', 'R1>'])
  })
  it('says where a refused command belongs', () => {
    const k = small()
    expect(k.type('R1', 'configure terminal')).toMatch(/privileged mode/); expect(k.type('R1', 'show running-config')).toMatch(/privileged mode/)
    expect(k.type('R1', 'enable', 'interface g0/0')).toMatch(/configuration mode/); expect(k.type('R1', 'no shutdown')).toMatch(/configuration of an interface/)
    expect(k.type('R1', 'configure terminal', 'show ip route')).toMatch(/“do”/); expect(k.type('R1', 'do show ip route')).toMatch(/Codes/)
    expect(k.type('R1', 'ip route')).toBe('% Incomplete command.'); expect(k.type('R1', 'interface g0/9')).toMatch(/Invalid interface/); expect(k.type('R1', 'access-list 1 permit any')).toMatch(/Not supported in this simulator/)
  })
  it('sets addresses, refuses impossible ones and makes the network work', () => {
    const k = small(); k.type('R1', 'en', 'conf t', 'int g0/0')
    for (const bad of ['ip address 10.0.1.0 255.255.255.0', 'ip address 10.0.1.255 255.255.255.0', 'ip address 10.0.1.1 255.0.255.0', 'ip address 10.0.1.300 255.255.255.0']) { expect(k.type('R1', bad)).not.toBe(''); expect(k.d('R1').ifaces[0].ip).toBeUndefined() }
    k.type('R1', 'ip address 10.0.1.1 255.255.255.0', 'int GigabitEthernet 0/1'); expect(k.type('R1', 'ip address 10.0.1.2 255.255.255.128')).toMatch(/overlaps/)
    k.type('R1', 'ip address 10.0.2.1 255.255.255.0'); expect(k.net().ping('PC1', '10.0.2.10').ok).toBe(true)
    k.type('R1', 'shutdown'); expect(k.net().ping('PC1', '10.0.2.10').ok).toBe(false)
  })
  it('a restart brings back what was saved, and nothing else', () => {
    const k = small(); k.type('R1', 'en', 'conf t', 'int g0/0', 'ip address 10.0.1.1 255.255.255.0', 'end', 'write memory'); expect(isSaved(k.d('R1'))).toBe(true)
    k.type('R1', 'conf t', 'ip route 0.0.0.0 0.0.0.0 10.0.1.9', 'router ospf 1', 'end'); expect(isSaved(k.d('R1'))).toBe(false)
    expect(k.type('R1', 'show startup-config')).not.toMatch(/ospf|ip route/); expect(afterRestart(k.d('R1')).ospf).toBeUndefined()
    k.type('R1', 'reload', 'no', 'y'); expect(k.d('R1').routes).toEqual([]); expect(k.d('R1').ospf).toBeUndefined(); expect(k.d('R1').ifaces[0].ip).toBe('10.0.1.1'); expect(k.prompt('R1')).toBe('R1>')
  })
  it('typing a running configuration again gives the same device', () => {
    const k = small(); k.type('SW1', 'en', 'conf t', 'vlan 20', 'name Lab', 'int range fa0/2 - 3', 'sw mode access', 'sw access vlan 20', 'description room 4', 'int fa0/8', 'sw mode trunk', 'sw trunk allowed vlan 10,20', 'sw trunk allowed vlan add 30', 'sw trunk native vlan 99', 'spanning-tree vlan 1 root primary')
    k.type('R1', 'en', 'conf t', 'int g0/0', 'no ip address', 'int g0/0.20', 'encapsulation dot1q 20', 'ip address 10.0.20.1 255.255.255.0', 'ip helper-address 10.0.2.10', 'int g0/1', 'ip address 10.0.2.1 255.255.255.0', 'ip ospf cost 5', 'int g0/2', 'shutdown', 'ipv6 unicast-routing', 'int g0/1', 'ipv6 address 2001:db8::1/64', 'ipv6 route 2001:db8:5::/48 2001:db8::9', 'router ospf 7', 'network 10.0.2.0 0.0.0.255 area 0', 'passive-interface g0/0', 'router-id 1.1.1.1', 'ip route 10.9.0.0 255.255.0.0 null0 200', 'enable secret Abc-123', 'username sam secret x y', 'ip domain-name a.test', 'line vty 0 4', 'login local', 'transport input ssh')
    for (const id of ['SW1', 'R1']) {
      const text = runningConfig(k.d(id)), copy = small(); copy.type(id, 'en', 'conf t'); for (const l of text) { const r = copy.type(id, l); expect(r, l).not.toMatch(/^%/) }
      expect(runningConfig(copy.d(id))).toEqual(text); expect(Topo.safeParse(k.t).error?.message).toBeUndefined()
    }
  })
  it('keeps passwords out of the log and secrets out of the configuration', () => {
    const k = small(); k.type('R1', 'en', 'conf t', 'enable secret Green-Lamp', 'username sam privilege 15 secret Blue-Kettle', 'end', 'disable', 'enable', 'wrong'); expect(k.prompt('R1')).toBe('R1>')
    k.type('R1', 'enable', 'Green-Lamp'); expect(k.prompt('R1')).toBe('R1#'); expect(k.log.join()).not.toMatch(/Green|Blue|wrong/); expect(JSON.stringify(k.t)).not.toMatch(/Green|Blue/)
    k.type('R1', 'conf t', 'router ospf 1', 'passive-interface g0/0'); expect(k.log.at(-1)).toBe('passive-interface g0/0')
  })
  it('SSH needs a name, keys and an account; Telnet ends with transport input ssh', () => {
    const k = small(), open = () => k.net().listening(k.d('R1')).map((x) => x.port); expect(open()).toEqual([])
    k.type('R1', 'en', 'conf t', 'line vty 0 4', 'password abc', 'login'); expect(open()).toEqual([23])
    expect(k.type('R1', 'crypto key generate rsa')).toMatch(/domain-name/); k.type('R1', 'ip domain-name a.test', 'crypto key generate rsa', 'line vty 0 4', 'login local', 'transport input ssh'); expect(open()).toEqual([])
    k.type('R1', 'username sam secret abc'); expect(open()).toEqual([22])
  })
  it('network statements select interfaces', () => {
    const r = new Desk(net().add('router', 'A', 0, 0, { ips: { 'g0/0': '10.0.0.1/30', 'g0/1': '10.5.0.1/24' } }).add('router', 'B', 0, 0, { ips: { 'g0/0': '10.0.0.2/30' }, ospf: {} }).add('pc', 'P', 0, 0, { ip: '10.5.0.9/24' }).wire('A:g0/0 B:g0/0', 'A:g0/1 P').done())
    r.type('A', 'en', 'conf t', 'router ospf 1'); expect(r.type('A', 'do show ip ospf neighbor')).not.toMatch(/FULL/)
    expect(r.type('A', 'network 10.0.0.0 255.255.255.252 area 0')).toMatch(/wildcard/); r.type('A', 'no network 10.0.0.0 255.255.255.252 area 0', 'network 10.0.0.0 0.0.0.3 area 0')
    expect(r.type('A', 'do show ip ospf neighbor')).toMatch(/FULL/); expect(r.type('B', 'show ip route')).not.toMatch(/10\.5\.0\.0/)
    r.type('A', 'network 10.5.0.0 0.0.255.255 area 0'); expect(r.type('B', 'show ip route')).toMatch(/O +10\.5\.0\.0\/24/)
  })
  it('a question mark lists what is possible', () => { const k = small(); expect(k.type('R1', '?')).toMatch(/enable/); k.type('R1', 'en', 'conf t', 'int g0/0'); expect(k.type('R1', 'ip ?')).toMatch(/address[\s\S]*helper-address/); expect(k.type('R1', 'ip address ?')).toMatch(/<address>/) })
  it('locked devices can be read and not changed', () => { const k = small(), r = cli(k.net(), 'R1', 'interface g0/0', { mode: 'config' }, true); expect(r.out[0]).toMatch(/managed by someone else/); expect(r.device).toBeUndefined(); expect(cli(k.net(), 'R1', 'show running-config', { mode: 'exec' }, true).out.length).toBeGreaterThan(5) })
  it('the server refuses a forged saved configuration', () => {
    const k = small(); for (const bad of ['{', '{"ifaces":5}', '{"ifaces":[],"x":1}']) { k.d('R1').startup = bad; expect(Topo.safeParse(k.t).success).toBe(false) }
    k.d('R1').startup = snapshot(k.d('R1')); expect(Topo.safeParse(k.t).success).toBe(true)
  })
  it('survives any line in any mode', () => {
    const k = small(), words = ['no', 'ip', 'address', '10.0.0.1', '255.255.255.0', 'vlan', '10', 'interface', 'g0/0', 'fa0/1', 'range', '?', 'do', 'show', 'router', 'ospf', '1', 'network', 'area', '-', 'switchport', 'trunk', 'allowed', 'exit', 'name', 'x', 'line', 'vty', 'reload', 'enable', '<text>', '::/0', 'ipv6', 'route']
    let seed = 7; const rnd = (n: number) => (seed = (seed * 1103515245 + 12345) % 2147483648) % n
    for (const mode of ['user', 'exec', 'config', 'if', 'vlan', 'line', 'router'] as const) for (const dev of ['R1', 'SW1']) for (let i = 0; i < 250; i++) { const l = Array.from({ length: 1 + rnd(6) }, () => words[rnd(words.length)]).join(' '); expect(() => cli(k.net(), dev, l, { mode, at: [dev === 'R1' ? 'g0/0' : 'fa0/1'], vlan: '10' }), `${mode}: ${l}`).not.toThrow() }
  })
})

describe('HTTPS', () => {
  const t = (c: object) => net().add('pc', 'PC1', 0, 0, { ip: '10.0.0.1/24', dns: '10.0.0.5' }).add('server', 'S', 0, 0, { ip: '10.0.0.5/24', services: { http: true, dns: { 'www.a.test': '10.0.0.5' }, https: { name: 'www.a.test', issuer: 'public', ...c } } }).wire('PC1 S').done()
  const curl = (c: object, l: string) => exec(new Net(t(c)), 'PC1', `curl ${l}`).out.join('\n')
  it('gives the three reasons for a warning, and -k hides them', () => {
    expect(curl({}, 'https://www.a.test')).toMatch(/200 OK/); expect(curl({ expired: true }, 'https://www.a.test')).toMatch(/\(60\).*expired/); expect(curl({ issuer: 'self' }, 'https://www.a.test')).toMatch(/\(60\).*self-signed/)
    expect(curl({}, 'https://10.0.0.5')).toMatch(/\(60\).*does not match|no alternative/); expect(curl({ expired: true }, '-k https://www.a.test')).toMatch(/200 OK/); expect(curl({ name: 'old.a.test' }, '-v https://www.a.test')).toMatch(/CN=old\.a\.test/)
  })
  it('a star stands for one label', () => { const c = { name: '*.a.test', issuer: 'public' as const }; expect([certFault(c, 'x.a.test'), certFault(c, 'a.test'), certFault(c, 'x.y.a.test')]).toEqual([null, 'name', 'name']) })
})

describe('ufw', () => {
  const k = () => new Desk(net().add('pc', 'A', 0, 0, { ip: '10.0.0.1/24' }).add('server', 'S', 0, 0, { ip: '10.0.0.5/24', services: { http: true, ssh: true } }).wire('A S').done())
  const can = (x: Desk, port: number) => x.net().tcp('A', '10.0.0.5', port).ok
  it('drops what no rule allows, keeps ping and own connections', () => {
    const x = k(); x.type('S', 'sudo ufw allow 22/tcp'); expect([can(x, 80), can(x, 22)]).toEqual([true, true])
    x.type('S', 'sudo ufw enable'); expect([can(x, 80), can(x, 22)]).toEqual([false, true]); expect(x.net().ping('A', '10.0.0.5').ok).toBe(true); expect(x.net().ping('S', '10.0.0.1').ok).toBe(true)
  })
  it('the first matching rule decides', () => { const x = k(); x.type('S', 'sudo ufw deny from 10.0.0.1 to any port 80', 'sudo ufw allow 80/tcp', 'sudo ufw enable'); expect(can(x, 80)).toBe(false); x.type('S', 'sudo ufw delete 1'); expect(can(x, 80)).toBe(true); expect(Topo.safeParse(x.t).success).toBe(true) })
  it('needs root and a valid rule', () => { const x = k(); expect(x.type('S', 'ufw enable')).toMatch(/root/); expect(x.type('S', 'sudo ufw allow from 10.0.0.999 to any port 22')).toMatch(/Bad source/); expect(x.d('S').hostfw).toBeUndefined() })
})

describe('further commands', () => {
  const k = small(); k.type('R1', 'en', 'conf t', 'int g0/0', 'ip address 10.0.1.1 255.255.255.0', 'int g0/1', 'ip address 10.0.2.1 255.255.255.0')
  const run = (dev: string, l: string) => exec(k.net(), dev, l)
  it('ssh, nc, dig and traceroute', () => {
    expect(run('PC1', 'ssh admin@10.0.2.10').out[0]).toMatch(/Connected/); expect(run('SRV', 'nc -zv 10.0.1.10 22').out[0]).toMatch(/refused/)
    expect(run('SRV', 'dig www.a.test').out[0]).toMatch(/no servers/); expect(run('SRV', 'traceroute 10.0.1.10').out[0]).toMatch(/^traceroute to/)
    expect(refused(run('PC1', 'ipconfig /flushdns'))).toBe(false)
  })
  it('ping and traceroute of a router look like a router', () => {
    const t = new Net(net().add('pc', 'PC1', 0, 0, { ip: '10.0.1.10/24', gateway: '10.0.1.1' }).add('router', 'R1', 1, 0, { ports: { 'g0/0': { ip: '10.0.1.1', prefix: 24 } } }).wire('PC1 R1:g0/0').done())
    const good = exec(t, 'R1', 'ping 10.0.1.10'); expect(good.out).toContain('!!!!!'); expect(good.out).toContain('Success rate is 100 percent (5/5)'); expect(good.op?.ok).toBe(true)
    expect(exec(t, 'R1', 'ping 10.0.1.10 repeat 3').out).toContain('!!!'); expect(exec(t, 'R1', 'ping 10.0.1.77').out).toContain('.....')
    expect(exec(t, 'R1', 'ping 10.0.1.10 source g0/0').out[0]).toBe('% Not supported in this simulator: source'); expect(exec(t, 'R1', 'traceroute 10.0.1.10').out[1]).toBe('Tracing the route to 10.0.1.10')
  })
})
