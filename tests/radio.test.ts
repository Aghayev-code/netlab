import { describe, expect, it } from 'vitest'
import { airtime, linkBudget, noiseFloor, pathLoss } from '../shared/radio.ts'
describe('radio', () => {
  it('free-space loss matches the textbook values', () => {
    expect(pathLoss(2437, 1)).toBeCloseTo(40.2, 1); expect(pathLoss(5500, 1)).toBeCloseTo(47.3, 1)
    expect(pathLoss(2437, 100) - pathLoss(2437, 50)).toBeCloseTo(6.02, 2) // twice the distance costs 6 dB
  })
  it('a wider channel collects more noise', () => { expect(noiseFloor(20)).toBeCloseTo(-94, 0); expect(noiseFloor(40) - noiseFloor(20)).toBeCloseTo(3.01, 2) })
  it('adds gains, subtracts losses and derives the rate from the SNR', () => {
    const base = { band: '5' as const, distance: 10, tx: 20, gainTx: 3, gainRx: 0, env: 'free', walls: {}, width: 20 }, a = linkBudget(base), b = linkBudget({ ...base, walls: { brick: 1, plaster: 2 } })
    expect(a.rssi).toBeCloseTo(20 + 3 - 67.3, 0); expect(a.rate).toBe(143.4); expect(a.rssi - b.rssi).toBeCloseTo(18)
    expect(linkBudget({ ...base, distance: 100, walls: { concrete: 3 } })).toMatchObject({ mcs: -1, rate: 0 })
  })
  it('one slow client costs everybody; equal airtime limits the damage', () => {
    const fast = airtime([600, 600], 16, 'turns'), mixed = airtime([600, 600, 6], 16, 'turns'), fair = airtime([600, 600, 6], 16, 'time')
    expect(mixed.total).toBeLessThan(fast.total * 0.1); expect(mixed.rows[0].mbps).toBeCloseTo(mixed.rows[2].mbps)
    expect(fair.rows[0].mbps).toBeGreaterThan(fast.rows[0].mbps * 0.6); expect(fair.rows.reduce((a, r) => a + r.share, 0)).toBeCloseTo(1)
  })
})
