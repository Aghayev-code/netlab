import { describe, expect, it } from 'vitest'
import { flood, portScan, scanAlarm, synFlood } from '../shared/security.ts'

const states = (...a: Parameters<typeof portScan>) => portScan(...a).map((r) => r.state[0]).join('')
describe('port scan', () => {
  it('sees the same server differently from each place', () => {
    expect(states('internet', true)).toBe('ffoofff'); expect(states('internet', false)).toBe('ocooocf'); expect(states('office', true)).toBe('ocooocf'); expect(states('self', true)).toBe('ocooooo')
  })
  it('hides below the threshold when it is slow, and shows up in a longer period', () => {
    expect(scanAlarm({ ports: 1000, delay: 1, window: 10, limit: 20 })).toEqual({ inWindow: 11, alarm: false, seconds: 999 })
    expect(scanAlarm({ ports: 1000, delay: 0.1, window: 10, limit: 20 })).toMatchObject({ inWindow: 101, alarm: true })
    expect(scanAlarm({ ports: 1000, delay: 60, window: 3600, limit: 20 })).toMatchObject({ inWindow: 61, alarm: true, seconds: 59940 })
    expect(scanAlarm({ ports: 1000, delay: 60, window: 86400, limit: 20 }).inWindow).toBe(1000)
  })
})
describe('overload', () => {
  const o = { own: 1000, factor: 50, line: 1000, wanted: 200, shield: 'none' as const }
  it('a full line cannot be repaired behind it', () => {
    expect(flood(o).arriving).toBe(50200); expect(flood(o).share).toBeCloseTo(0.02, 3); expect(flood({ ...o, shield: 'firewall' }).share).toBe(flood(o).share); expect(flood({ ...o, shield: 'firewall' }).server).toBeCloseTo(3.98, 1)
    expect(flood({ ...o, shield: 'provider' })).toEqual({ arriving: 200, share: 1, server: 200 }); expect(flood({ ...o, line: 10000 }).share).toBeCloseTo(0.199, 3); expect(flood({ ...o, factor: 1, own: 500 }).share).toBe(1)
  })
  it('a table fills up with half-open connections', () => {
    const s = { rate: 5000, timeout: 60, table: 65536, cookies: false }
    expect(synFlood(s)).toMatchObject({ entries: 65536, full: true }); expect(synFlood(s).after).toBeCloseTo(13.1, 1); expect(synFlood({ ...s, rate: 1000 })).toMatchObject({ entries: 60000, full: false }); expect(synFlood({ ...s, timeout: 10 }).entries).toBe(50000); expect(synFlood({ ...s, cookies: true })).toMatchObject({ entries: 0, full: false })
  })
})
