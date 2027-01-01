import { expect, it } from 'vitest'
import { cable, CLI, firewall, inside2, prompt, saved, SEGS, STAGES, type } from '../shared/boxtools.ts'

it('a stateful firewall lets replies in by its table, a stateless one by an open door', () => {
  const s = firewall(true, 7), n = firewall(false, 7)
  expect(s.log.map((x) => x.pass)).toEqual([true, true, true, false, false, true, false]); expect(s.log.map((x) => x.why)).toEqual(['out', 'table', 'table', 'none', 'none', 'table', 'none'])
  expect(n.log.map((x) => x.pass)).toEqual([true, true, true, false, true, true, true]); expect(firewall(true, 3).table).toEqual([['192.168.1.10:50001 → 198.51.100.7:443', 'established']]); expect(s.table).toEqual([]); expect(SEGS.length).toBe(7)
})
it('only the router changes headers', () => {
  for (const b of ['hub', 'switch'] as const) expect(inside2(b, STAGES[b].length - 1)).toEqual(inside2(b, 0))
  const r = inside2('router', 7); expect([r.smac, r.dmac, r.dip, r.ttl]).toEqual(['R1 (g0/1)', 'SRV', '10.0.0.10', 127]); expect(inside2('router', 2).eth).toBe(false)
})
it('tests cables like a tester with eight lamps', () => {
  expect(cable('good')).toMatchObject({ lamps: [1, 2, 3, 4, 5, 6, 7, 8], straight: true, pairs: true, errors: false }); expect(cable('cross').lamps).toEqual([3, 6, 1, 4, 5, 2, 7, 8])
  expect(cable('open')).toMatchObject({ lamps: [1, 2, 3, 0, 0, 6, 7, 8], rate: 100 }); expect(cable('split')).toMatchObject({ straight: true, pairs: false, errors: true })
})
it('accepts a command only in its mode and keeps the change until it is saved', () => {
  expect(type(CLI, 'configure terminal').ok).toBe(false)
  let c = CLI; for (const x of ['enable', 'configure terminal', 'interface g0/5', 'description Printer', 'hostname SW-OG2', 'end']) { c = type(c, x); expect(c.ok, x).toBe(true) }
  expect(prompt(c)).toBe('SW-OG2#'); expect(saved(c)).toBe(false); expect(type(c, 'show running-config').log.at(-1)).toBe(' description Printer'); expect(saved(type(c, 'copy running-config startup-config'))).toBe(true); expect(type(c, 'description Printer').ok).toBe(false)
})
