import { describe, expect, it } from 'vitest'
import { alarms, BAND, CASES, caseState, cheapest, day, line, mtr, realFrom, ring, series, stats, TROUBLE } from '../shared/casetools.ts'

describe('troubleshooting figures', () => {
  it('no observation rules out the real cause, and every case can be solved cheaply', () => {
    expect(CASES).toHaveLength(10)
    for (const c of CASES) {
      for (const q of c.clues) expect(q.out, `${c.title}: ${q.ask}`).not.toContain(c.right)
      expect(caseState(c, c.clues.map((_, i) => i)).left, c.title).toEqual([c.right])
      expect(cheapest(c), c.title).toBeLessThanOrEqual(6); expect(new Set(c.causes).size).toBe(4)
    }
    expect(new Set(CASES.map((c) => c.right)).size).toBe(4); expect([1, 2, 3].map((l) => CASES.filter((c) => c.level === l).length)).toEqual([3, 4, 3])
  })
  it('only with the corrected clock does the fault follow the change', () => {
    const all = ['changes', 'syslog', 'tickets'] as const, first = (c: boolean) => line([...all], c).map((h) => h.source)
    expect(first(false)[0]).toBe('syslog'); expect(first(true).slice(0, 3)).toEqual(['changes', 'syslog', 'tickets'])
    expect(line(['syslog'], true).map((h) => h.at)).toEqual([543, 641])
  })
  it('ping patterns differ in their figures', () => {
    const s = (p: Parameters<typeof series>[0], n = 500) => stats(series(p, n))
    expect(s('calm').loss).toBe(0); expect(s('calm').p95).toBeLessThan(18); expect(s('buffer').loss).toBe(0); expect(s('buffer').p95).toBeGreaterThan(400); expect(s('buffer').median).toBeGreaterThan(14)
    expect(s('cycle').loss).toBeCloseTo(4.8, 1); expect(s('cycle').p95).toBeLessThan(18); expect(s('wifi').p95).toBeGreaterThan(100); expect(s('loss').loss).toBeGreaterThan(2); expect(s('loss').loss).toBeLessThan(4.5)
    expect(s('loss', 4).loss).toBe(0) // four pings see nothing
  })
  it('loss counts only if it continues to the last line', () => {
    expect(realFrom(mtr('none', true, 'lyon'))).toBeNull(); expect(realFrom(mtr('handover', true, 'lyon'))).toBe('B-hamburg'); expect(realFrom(mtr('handover', true, 'oslo'))).toBe('A-paris')
    expect(realFrom(mtr('last', false, 'lyon'))).toBe('R-OSLO'); expect(realFrom(mtr('last', false, 'oslo'))).toBe('B-oslo')
    expect(realFrom(mtr('back', false, 'lyon'))).toBe('B-oslo'); expect(realFrom(mtr('back', false, 'oslo'))).toBe('R-LYON')
  })
  it('a band sees what a fixed limit misses', () => {
    expect(alarms(day('normal'), 'band')).toEqual([]); expect(alarms(day('night'), 80)).toEqual([]); expect(alarms(day('night'), 'band')).toEqual(TROUBLE.night)
    expect(alarms(day('drop'), 80)).toEqual([]); expect(alarms(day('drop'), 'band')).toEqual(TROUBLE.drop); expect(alarms(day('normal'), 70)).toEqual([9]); expect(BAND).toHaveLength(24)
  })
  it('a ring buffer reaches back as far as its size allows', () => {
    expect(ring({ files: 10, mb: 100, mbps: 20, headers: false })).toBeCloseTo(6.54, 1); expect(ring({ files: 10, mb: 100, mbps: 20, headers: true })).toBeCloseTo(47.6, 1)
  })
})
