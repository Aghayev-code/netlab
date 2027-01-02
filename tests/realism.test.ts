import { describe, expect, it } from 'vitest'
import { LABS } from '../content/labs.ts'
import { gradeLab } from '../shared/labs.ts'
import { notAHost, parseIp } from '../shared/ip.ts'
import { net } from '../shared/sim/build.ts'
import { Net } from '../shared/sim/engine.ts'
import { exec } from '../shared/sim/terminal.ts'
import { solve } from './solutions.ts'

const start = (id: string) => new Net(structuredClone(LABS[id].start)), dev = (s: ReturnType<typeof solve>, id: string) => s.net.devices.find((d) => d.id === id)!

describe('the simulator behaves like real systems where beginners look', () => {
  it('a firewall drops ping replies whose request it never saw', () => {
    const n = start('one-way-firewall'), r = n.ping('WORK', '10.72.20.5')
    expect(r.code).toBe('timeout'); expect(r.trace.some((s) => s.dev === 'FW1' && s.kind === 'drop' && /belongs to no session/.test(s.text))).toBe(true)
    expect(n.ping('OFFICE', '10.72.20.5').ok).toBe(true) // both directions through the firewall
  })
  it('a permitted ping does not open the way for a new ping from the other side', () => {
    const n = start('one-way-firewall')
    expect(n.ping('OFFICE', '10.72.20.5').ok).toBe(true); expect(n.ping('SRV', '10.72.0.10').ok).toBe(false)
  })
  it('errors about a permitted session pass the firewall', () => {
    const t = net().add('pc', 'A', 0, 0, { ip: '10.0.1.10/24', gateway: '10.0.1.1' }).add('firewall', 'FW', 1, 0, { ips: { inside: '10.0.1.1/24', outside: '10.0.2.1/24' }, routes: [{ dest: '10.0.3.0/24', nextHop: '10.0.2.2' }, { dest: '10.9.0.0/16', nextHop: '10.0.2.2' }], acl: [{ action: 'permit', proto: 'any', src: '10.0.1.0/24', dst: 'any' }] })
      .add('router', 'R', 2, 0, { ips: { 'g0/0': '10.0.2.2/24', 'g0/1': '10.0.3.1/24' }, routes: [{ dest: '10.0.1.0/24', nextHop: '10.0.2.1' }] }).add('server', 'B', 3, 0, { ip: '10.0.3.10/24', gateway: '10.0.3.1' }).wire('A FW:inside', 'FW:outside R:g0/0', 'R:g0/1 B').done()
    const n = new Net(t)
    expect(n.ping('A', '10.9.9.9')).toMatchObject({ code: 'unreach-net', from: '10.0.2.2' }); expect(n.traceroute('A', '10.0.3.10').hops).toEqual(['10.0.1.1', '10.0.2.2', '10.0.3.10'])
  })
  it('network, broadcast and reserved addresses cannot belong to a device', () => {
    const why = (ip: string, p: number) => notAHost(parseIp(ip)!, p)
    expect([why('192.168.10.0', 24), why('192.168.10.255', 24), why('10.1.2.0', 23), why('10.1.2.255', 23), why('10.0.0.0', 31), why('10.0.0.1', 31), why('10.0.0.7', 32), why('224.0.0.5', 24), why('127.0.0.1', 8)]).toEqual(['network', 'broadcast', 'network', null, null, null, null, 'range', 'range'])
    const s = solve('first-lan'); dev(s, 'PC2').ifaces[0].ip = '192.168.10.255'
    expect(gradeLab(LABS['first-lan'], s).passed).toBe(false)
  })
  it('wifi-four: KIM really has the fault the text describes', () => {
    const n = start('wifi-four')
    expect(exec(n, 'KIM', 'ipconfig /all').out.join()).toContain('10.52.0.50'); expect(n.ping('KIM', '198.51.100.7').ok).toBe(true); expect(n.tcp('KIM', 'web.example.test').ok).toBe(false)
    expect(gradeLab(LABS['wifi-four'], { net: structuredClone(LABS['wifi-four'].start), log: [], answers: {} }).results.filter((r) => r.ok)).toEqual([])
  })
  it('ping prints what Windows and Linux print', () => {
    const n = new Net(net().add('pc', 'PC1', 0, 0, { ip: '192.168.1.10/24' }).add('server', 'SRV', 2, 0, { ip: '192.168.1.20/24' }).add('switch', 'SW1', 1, 0).wire('PC1 SW1', 'SRV SW1').done())
    expect(exec(n, 'PC1', 'ping 192.168.1.99').out.at(-1)).toContain('Received = 4, Lost = 0 (0% loss)') // replies were received, although they are errors
    expect(exec(n, 'SRV', 'ping 192.168.1.99').out.at(-1)).toContain('0 received, 100% packet loss')
    const t = exec(n, 'PC1', 'ping -t 192.168.1.20').out; expect(t.filter((x) => x.startsWith('Reply from'))).toHaveLength(10); expect(t.join()).toContain('^C')
    expect(exec(n, 'SRV', 'ping -i 1 192.168.1.10').op?.ok).toBe(true); expect(exec(n, 'PC1', 'ping 192.168.1.255').out.join()).toContain('broadcast address'); expect(exec(n, 'PC1', 'ping 192.168.001.020').op?.ok).toBe(true)
  })
})
