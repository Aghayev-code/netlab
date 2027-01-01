import { describe, expect, it } from 'vitest'
import { gradeLab, type Check } from '../shared/labs.ts'
import { LABS } from '../content/labs.ts'
import { net as build } from '../shared/sim/build.ts'
import { Net } from '../shared/sim/engine.ts'
import { iperf, phyOf } from '../shared/sim/phy.ts'
import { exec } from '../shared/sim/terminal.ts'
import type { Phy, Topology } from '../shared/sim/types.ts'
import { Topo } from '../server/app.ts'

const pair = (a?: Phy, b?: Phy) => build().add('pc', 'A', 0, 0, { ip: '10.0.0.1/24', ports: { eth0: { phy: a } } }).add('switch', 'SW', 1, 0, { ports: { 'fa0/1': { phy: b } } }).add('server', 'B', 2, 0, { ip: '10.0.0.2/24' }).wire('A SW:fa0/1', 'B SW:fa0/2').done()
const ends = (t: Topology) => { const n = new Net(t), A = n.device('A')!, S = n.device('SW')!; return [phyOf(n, A, A.ifaces[0]), phyOf(n, S, S.ifaces[0])] }
const run = (t: Topology, d: string, ...c: string[]) => { const n = new Net(t); return c.map((x) => exec(n, d, x).out.join('\n')).at(-1)! }
describe('speed, duplex and counters in the simulator', () => {
  it('two automatic ports agree on the best common mode', () => { expect(ends(pair())).toMatchObject([{ speed: 100, duplex: 'full', crc: 0, late: 0 }, { speed: 100, duplex: 'full', crc: 0, late: 0 }]) })
  it('one fixed port causes a duplex mismatch: late collisions on the half side, CRC errors on the full side', () => {
    const [a, s] = ends(pair('100full')); expect(a).toMatchObject({ duplex: 'full', auto: false, late: 0 }); expect(a!.crc).toBeGreaterThan(0); expect(s).toMatchObject({ duplex: 'half', auto: true, crc: 0 }); expect(s!.late).toBeGreaterThan(0)
  })
  it('half duplex on both sides only has ordinary collisions', () => { for (const e of ends(pair('10half'))) { expect(e).toMatchObject({ speed: 10, duplex: 'half', late: 0, crc: 0 }); expect(e!.collisions).toBeGreaterThan(0) } })
  it('both sides fixed alike work, different speeds give no link', () => { expect(ends(pair('100full', '100full'))[0]).toMatchObject({ duplex: 'full', crc: 0 }); expect(ends(pair('100full', '10half'))).toEqual([null, null]); expect(new Net(pair('100full', '10half')).ping('A', '10.0.0.2').ok).toBe(false) })
  it('a damaged cable counts at the receiver only, and a new cable is clean', () => {
    const t = pair(); t.links[0].noise = 'b'; const [a, s] = ends(t); expect(a!.crc).toBe(0); expect(s!.crc).toBeGreaterThan(0); expect(Topo.safeParse(t).success).toBe(true); delete t.links[0].noise; expect(ends(t)[1]!.crc).toBe(0)
  })
  it('a ping succeeds while the throughput collapses', () => {
    const t = pair('100full'), n = new Net(t); expect(n.ping('A', '10.0.0.2').ok).toBe(true); expect(iperf(n, 'A', '10.0.0.2').mbit).toBeLessThan(5); expect(iperf(new Net(pair()), 'A', '10.0.0.2').mbit).toBeCloseTo(94.1)
    expect(run(pair(), 'A', 'iperf3 -c 10.0.0.2')).toMatch(/0\.00-10\.00 sec\s+112 MBytes\s+94\.1 Mbits\/sec\s+0/)
  })
  it('the commands show both ends', () => {
    const t = LABS['duplex-hunt'].start; expect(run(t, 'NAS', 'ethtool eth0')).toMatch(/Duplex: Full[\s\S]*Auto-negotiation: off/); expect(run(t, 'SW1', 'show interfaces fa0/3')).toMatch(/Half-duplex, 100Mb\/s[\s\S]*1841 late collision/); expect(run(t, 'SW1', 'show interfaces status')).toMatch(/fa0\/3\s+connected\s+1\s+a-half\s+a-100/); expect(run(t, 'SW2', 'show interfaces counters')).toMatch(/fa0\/2\s+100 full\s+48112/)
  })
})
describe('two devices with one MAC address', () => {
  const t = LABS['mac-twins'].start
  it('disturb each other as soon as both are used', () => { const n = new Net(structuredClone(t)); expect(['10.53.0.11', '10.53.0.12', '10.53.0.11'].map((ip) => n.ping('USER', ip).ok)).toEqual([true, true, false]) })
  const grade = (c: Check, net: Topology) => gradeLab({ ...LABS['mac-twins'], start: net, locked: [], tasks: [{ id: 'x', text: '', checks: [c] }] }, { net, log: [], answers: {} })
  it('is found by the checks', () => {
    const g = structuredClone(t); g.devices.find((d) => d.id === 'APP2')!.ifaces[0].mac = '03:00:5E:00:53:12'; expect(grade({ is: 'uniqueMacs' }, t).passed).toBe(false); expect(grade({ is: 'uniqueMacs' }, g).passed).toBe(false); expect(grade({ is: 'inTurn', from: 'USER', to: ['APP1', 'APP2', 'APP1'] }, t).passed).toBe(false)
  })
})
