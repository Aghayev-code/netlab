import { expect, it } from 'vitest'
import { journey, MODES, portResult, prune } from '../shared/vlantools.ts'

it('gives the result of two port modes, the same from both sides', () => {
  expect(portResult('auto', 'auto').link).toBe('access'); expect(portResult('auto', 'desirable').link).toBe('trunk'); expect(portResult('trunk', 'auto').link).toBe('trunk'); expect(portResult('fixed', 'auto').link).toBe('mismatch'); expect(portResult('fixed', 'trunk').link).toBe('trunk'); expect(portResult('access', 'trunk').link).toBe('mismatch'); expect(portResult('access', 'desirable').link).toBe('access')
  for (const a of MODES) for (const b of MODES) expect(portResult(a, b).link).toBe(portResult(b, a).link)
})
it('carries the tag only on the trunks, and loses the frame where the fault is', () => {
  const ok = journey('none'); expect(ok.map((s) => s.tag)).toEqual([null, null, 10, null, 10, null, null]); expect(ok.at(-1)!.end).toBe('there')
  expect(journey('port').at(-1)).toEqual({ at: 'sw3', vlan: 1, tag: null, end: 'port' }); expect(journey('database').at(-1)!.at).toBe('sw2'); expect(journey('allowed').at(-1)!.at).toBe('sw2')
  const n = journey('native'); expect(n.map((s) => s.vlan)).toEqual([null, 10, null, 1, null, 1]); expect(n.every((s) => s.tag === null)).toBe(true)
})
it('needs a VLAN on a transit trunk, too', () => {
  const r = prune([[10], [10, 30], [20]], [[10], [10, 30], [10, 20]]); expect(r.needed).toEqual([[10, 30], [10, 30], [20]]); expect(r.missing).toEqual([[30], [], []]); expect(r.extra).toEqual([[], [], [10]]); expect(r.cut).toEqual([{ sw: 'SW-C', v: 30 }])
})
