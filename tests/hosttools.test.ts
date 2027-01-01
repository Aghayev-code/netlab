import { describe, expect, it } from 'vitest'
import { addressPlan, CONF_STEPS, fragments, hostView, mergeBlocks, restart, startConf, type HostSettings, type System } from '../shared/hosttools.ts'

const good: HostSettings = { ip: '10.1.5.20', prefix: 24, gw: '10.1.5.1', proxy: false }
const out = (o: Partial<HostSettings>) => hostView({ ...good, ...o }).map((v) => v.out).join(' ')
describe('what a host does with address, mask and gateway', () => {
  it('leaves the picture each fault is known for', () => {
    expect(out({})).toBe('ok ok ok ok')
    expect(out({ prefix: 16 })).toBe('ok ok noarp ok') // only the neighbouring subnet is missing
    expect(out({ prefix: 16, proxy: true })).toBe('ok ok ok ok') // and proxy ARP hides even that
    expect(out({ gw: '10.1.5.2' })).toBe('ok ok noarp noarp')
    expect(out({ gw: '' })).toBe('ok ok nogw nogw')
    expect(out({ ip: '10.1.6.20' })).toBe('nogw nogw nogw nogw')
    expect(out({ prefix: 25 })).toBe('ok detour ok ok')
    expect(out({ ip: '10.1.5.200', prefix: 25 })).toBe('nogw ok nogw nogw') // the gateway lies in the other half
  })
  it('asks for the target or for the gateway', () => {
    expect(hostView(good).map((v) => v.asks)).toEqual(['10.1.5.90', '10.1.5.210', '10.1.5.1', '10.1.5.1'])
    expect(hostView({ ...good, prefix: 16 })[2]).toEqual({ target: '10.1.7.9', local: true, asks: '10.1.7.9', out: 'noarp' })
  })
})
describe('running and stored configuration', () => {
  const run = (s: System, ...steps: number[]) => steps.reduce((c, i) => CONF_STEPS[s][i].run(c), startConf()), N = '10.83.10.20/24', O = '192.168.1.20/24'
  it('loses what was only set for the moment', () => {
    expect(run('linux', 0)).toEqual({ now: [O, N], stored: [O] }); expect(restart(run('linux', 0))).toEqual(startConf())
    expect(run('linux', 1)).toEqual({ now: [O], stored: [N] }); expect(run('linux', 1, 2)).toEqual({ now: [N], stored: [N] })
    expect(run('windows', 0).stored).toEqual([O]); expect(restart(run('windows', 1, 2))).toEqual({ now: [N], stored: [N] })
    expect(restart(run('router', 0))).toEqual(startConf()); expect(restart(run('router', 0, 1)).now).toEqual([N])
  })
})
describe('address plan', () => {
  it('merges only neighbours on a common boundary', () => {
    expect(mergeBlocks(['10.0.0.0', '10.0.1.0', '10.0.2.0', '10.0.3.0'])).toEqual(['10.0.0.0/22'])
    expect(mergeBlocks(['10.0.1.0', '10.0.2.0'])).toEqual(['10.0.1.0/24', '10.0.2.0/24'])
  })
  it('needs one line per site only if the plan follows the sites', () => {
    expect(addressPlan('hierarchy', 15).routes.map((r) => r.length)).toEqual([1, 1, 1])
    expect(addressPlan('requests', 12).routes.flat()).toHaveLength(11); expect(addressPlan('requests', 12).routes[0]).toContain('10.80.8.0/23')
    expect(new Set(addressPlan('requests', 15).nets.map((x) => x.net)).size).toBe(15)
    expect(new Set(addressPlan('requests', 15).nets.map((x) => `${x.site}${x.use}`)).size).toBe(15)
  })
})
describe('fragments', () => {
  it('counts offsets in eights', () => {
    expect(fragments(3980, 1500).map((f) => [f.data, f.offset, f.mf])).toEqual([[1480, 0, 1], [1480, 185, 1], [1020, 370, 0]])
    expect(fragments(1480, 1500)).toHaveLength(1)
    expect(fragments(1480, 1400).map((f) => f.data)).toEqual([1376, 104]) // 1380 is no multiple of eight
  })
})
