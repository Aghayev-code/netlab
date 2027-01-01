import { expect, it } from 'vitest'
import { BODIES, DECIDES, DOCS, measured, PLANS, SPOTS, VERDICTS } from '../shared/starttools.ts'

it('uses every body, verdict and place', () => {
  expect([...new Set(DECIDES)].sort()).toEqual([...BODIES].sort()); expect(DOCS.map((d) => d.verdict).sort()).toEqual([...VERDICTS].sort())
  expect([...new Set(PLANS.flat())].sort()).toEqual([...SPOTS].sort()); for (const d of DOCS) expect(d.lines[d.clue]).toBeTruthy()
})
it('converts a measured download', () => {
  const m = measured(250, 20, 100); expect(m.mbit).toBe(100); expect(m.mbs).toBe(12.5); expect(m.mibs).toBeCloseTo(11.92, 2); expect(m.mib).toBeCloseTo(238.4, 1); expect(m.share).toBe(100); expect(m.best).toBeCloseTo(94.9, 1)
})
