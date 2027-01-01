import { expect, it } from 'vitest'
import { average, CASES, CAUSES, hunt, left, PROBES, TESTS } from '../shared/layertools.ts'

it('every strategy ends at the fault, with a passed test just below it', () => {
  for (const w of ['up', 'down', 'half'] as const) TESTS.forEach((t, k) => { const h = hunt(w, k); expect(h.some((x) => x.test === t && !x.ok), `${w} ${t}`).toBe(true); if (k) expect(h.some((x) => x.test === TESTS[k - 1] && x.ok)).toBe(true) })
  expect(hunt('up', 0).length).toBe(1); expect(hunt('down', 5).length).toBe(2); expect(hunt('half', 3).map((x) => x.test)).toEqual(['ping', 'cert', 'port'])
  expect([average('up'), average('down')].map((x) => +x.toFixed(2))).toEqual([3.5, 4.33]); expect(Math.max(...TESTS.map((_, k) => hunt('half', k).length))).toBe(3)
})
it('all causes can be told apart, and three good tests are enough for the first case', () => {
  for (const c of CAUSES) expect(left(c.id, [...PROBES])).toEqual([c.id])
  expect(left('stopped', ['port'])).toEqual(['stopped']); expect(left('vlan', ['page'])).toContain('dns'); expect([...CASES].sort()).toEqual(CAUSES.map((x) => x.id).sort())
})
