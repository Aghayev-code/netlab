import { describe, expect, it } from 'vitest'
import { budget, culprit, FAULTS, HOSTCASES, judge, mix, notices, segments, TESTS, watch } from '../shared/montools.ts'

describe('monitoring figures', () => {
  it('the average describes nobody', () => {
    const m = mix(8, 50, 2000, 20); expect(m.mean).toBeCloseTo(206); expect([m.median, m.p95, m.p99]).toEqual([50, 2000, 2000]); expect(m.pages).toBeCloseTo(0.811, 2)
    expect(mix(5, 50, 2000, 1).p95).toBe(50); expect(mix(0, 50, 2000, 20).pages).toBe(0)
  })
  it('a short outage falls between two tests', () => {
    expect(watch(300, 1, 20, 30).seen).toBe(0); expect(watch(300, 1, 20, 30).chance).toBeCloseTo(20 / 300); expect(watch(60, 3, 120, 1).alarm).toBeNull(); expect(watch(60, 3, 120, 1).chance).toBe(0)
    const w = watch(60, 3, 240, 1); expect(w.alarm! - w.from).toBe(179); expect(watch(10, 3, 120, 1).alarm! - watch(10, 3, 120, 1).from).toBe(29)
    for (const [e, f, l] of [[60, 1, 30], [60, 2, 90], [30, 3, 75]]) { let n = 0; for (let o = 0; o < e; o++) n += watch(e, f, l, o + 0.5).alarm !== null ? 1 : 0; expect(n / e).toBeCloseTo(watch(e, f, l, 1).chance, 1) }
  })
  it('error budget', () => {
    expect(budget(99.9, 0.1).minutes).toBeCloseTo(43.2); expect(budget(99.9, 0.1).burn).toBeCloseTo(1); expect(budget(99.9, 0.1).empty).toBeCloseTo(720)
    expect(budget(99.9, 2).burn).toBeCloseTo(20); expect(budget(99.9, 2).call).toBe(true); expect(budget(99, 2).ticket).toBe(true); expect(budget(99.9, 1.44).hour).toBeCloseTo(2)
  })
  it('a deeper test sees everything a simpler one sees, and every fault has a test', () => {
    for (const f of FAULTS) for (const p of ['inside', 'outside', 'browser'] as const) { const l = TESTS.map((t) => notices(f, t, p)); expect([...l].sort()).toEqual(l) }
    for (const f of FAULTS) expect(notices(f, 'journey', 'browser')).toBe(f !== 'none')
    expect(notices('database', 'page', 'outside')).toBe(false); expect(notices('oldname', 'journey', 'inside')).toBe(false)
  })
  it('three recorded transfers, three signatures', () => {
    const [l, r, s] = (['loss', 'reader', 'server'] as const).map(judge)
    for (const x of [l, r, s]) { expect(x.rtt).toBeGreaterThan(39); expect(x.rtt).toBeLessThan(43) }
    for (const k of ['loss', 'reader', 'server'] as const) { const d = segments(k).filter((x) => !x.up && x.len); expect(Math.max(...d.map((x) => x.seq + x.len)) - 1).toBe(200043) }
    expect(l.again).toBeGreaterThan(10); expect(r.again + s.again).toBe(0); expect(r.zero).toBe(11); expect(l.zero + s.zero).toBe(0); expect(s.first).toBeGreaterThan(1.4); expect(l.first).toBeLessThan(0.01); expect(r.first).toBeLessThan(0.01)
  })
  it('the counter that rises names the place', () => { expect(HOSTCASES.map(culprit)).toEqual(HOSTCASES.map((c) => c.at)) })
})
