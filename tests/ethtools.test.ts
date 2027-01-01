import { describe, expect, it } from 'vitest'
import { cableLoss, frameOnWire, perMillion, POE_CLASSES, poeBudget, PORTS, snoopLoad } from '../shared/ethtools.ts'

describe('models behind the Ethernet figures', () => {
  it('a frame on the wire', () => {
    expect(frameOnWire(28, false, 1e9)).toMatchObject({ frame: 64, wire: 84, fps: 1488095 }); expect(frameOnWire(1500, false, 1e9)).toMatchObject({ frame: 1518, wire: 1538, fps: 81274 }); expect(frameOnWire(1500, true, 1e9).frame).toBe(1522); expect(frameOnWire(28, true, 1e9).frame).toBe(64); expect(frameOnWire(1500, false, 1e9).share).toBeCloseTo(0.975, 3)
  })
  it('the PoE budget is spent by reservation, not by use', () => {
    const s = { budget: 370, phone: 24, camera: 4, ap: 6, lldp: false, apFirst: false }; expect(poeBudget(s)).toEqual({ got: { phone: 24, camera: 4, ap: 4 }, reserved: 349.6, used: 276, wanted: 409.6, dark: 2 }); expect(poeBudget({ ...s, lldp: true })).toMatchObject({ dark: 0, reserved: 320 }); expect(poeBudget({ ...s, apFirst: true }).got).toEqual({ phone: 18, camera: 4, ap: 6 })
  })
  it('the loss in the cable gives the guaranteed power of class 4', () => { expect(30 - cableLoss(30)).toBeCloseTo(25.5); for (const [, out, at] of POE_CLASSES) expect(at).toBeLessThan(out); expect(15.4 - cableLoss(15.4)).toBeGreaterThan(12.95) })
  it('multicast needs snooping and a querier', () => {
    const s = { snooping: true, querier: true, minute: 9, tv1: 'news', tv2: 'sport' }, m = (x: object) => snoopLoad({ ...s, ...x }).ports.map((p) => p.mbit)
    expect(m({})).toEqual([8, 8, 0, 0]); expect(m({ snooping: false })).toEqual([16, 16, 16, 16]); expect(m({ querier: false })).toEqual([0, 0, 0, 0]); expect(m({ querier: false, minute: 4 })).toEqual([8, 8, 0, 0]); expect(m({ tv2: 'none' })).toEqual([8, 0, 0, 0])
  })
  it('counters are judged by their difference', () => { expect(perMillion(PORTS[0], 'crc')).toBe(0); expect(perMillion(PORTS[1], 'crc')).toBeCloseTo(5004, -1); for (const p of PORTS) for (const k of ['frames', 'crc', 'giants', 'late', 'drops'] as const) expect(p.second[k]).toBeGreaterThanOrEqual(p.first[k]) })
})
