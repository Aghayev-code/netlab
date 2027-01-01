import { describe, expect, it } from 'vitest'
import { CASES, check, follow, master, match, reserve, TABLE, trace, vrf, walk, type Gate } from '../shared/routetools.ts'

describe('routing models', () => {
  it('choose the longest match', () => {
    const via = (ip: string) => match(ip, TABLE)!.best?.dest
    expect(['10.2.9.40', '10.2.9.41', '10.2.15.3', '10.2.16.1', '10.77.1.1', '8.8.8.8'].map(via)).toEqual(['10.2.9.40/32', '10.2.9.0/24', '10.2.8.0/21', '10.2.0.0/16', '10.0.0.0/8', '0.0.0.0/0'])
    expect(match('10.2.9.41', TABLE)!.rows.at(-1)).toMatchObject({ same: 31, hit: false }); expect(match('10.2.9.300', TABLE)).toBeNull(); expect(match('8.8.8.8', TABLE.slice(1))!.best).toBeUndefined()
  })
  it('walk a packet there and back', () => {
    expect(walk(false, false)[1]).toEqual({ smac: 'R1 right', dmac: 'R2 left', sip: '10.1.1.10', dip: '198.51.100.7', ttl: '63' })
    expect(walk(true, false).map((s) => s.sip)).toEqual(['10.1.1.10', '203.0.113.9', '203.0.113.9', '203.0.113.9']); expect(walk(true, true).at(-1)).toEqual({ smac: 'R1 left', dmac: 'H', sip: '198.51.100.7', dip: '10.1.1.10', ttl: '125' })
  })
  it('share a gateway', () => {
    const g: Gate = { p1: 110, p2: 100, dec: 30, preempt: true, on1: true, up1: true, on2: true }, m = (x: Partial<Gate>, was: 'R1' | 'R2' | null = 'R1') => master({ ...g, ...x }, was)
    expect(m({})).toMatchObject({ master: 'R1', works: true }); expect(m({ up1: false })).toMatchObject({ master: 'R2', prio1: 80, works: true }); expect(m({ up1: false, dec: 5 })).toMatchObject({ master: 'R1', works: false })
    expect(m({ up1: false, dec: 10 }).master).toBe('R2'); expect(m({}, 'R2').master).toBe('R1'); expect(m({ preempt: false }, 'R2').master).toBe('R2'); expect(m({ on1: false, on2: false }).works).toBe(false)
  })
  it('separate customers and keep a route in reserve', () => {
    expect(vrf({ split: true, leak: true, nat: false })).toMatchObject({ second: true, other: false, plain: false, time: true, answer: false })
    const r = (x: object) => reserve({ main: 'static', distance: 10, fail: 'none', track: false, both: true, ...x }).why
    expect([r({}), r({ distance: 1 }), r({ main: 'ospf' }), r({ fail: 'near' }), r({ fail: 'far' }), r({ fail: 'far', track: true }), r({ fail: 'near', both: false })]).toEqual(['ok', 'shared', 'early', 'ok', 'blind', 'ok', 'oneway'])
  })
  it('show each fault where it is', () => {
    const c = Object.fromEntries(CASES.map((x) => [x.id, check(x.tab)]))
    expect(CASES.map((x) => c[x.id].ping)).toEqual([false, false, false, false, false, true])
    expect([c.A.there.end, c.C.there.end, c.D.there.end, c.E.there.end]).toEqual(['noroute', 'loop', 'null', 'noroute']); expect(c.B.back!.end).toBe('noroute'); expect(c.E.there.path).toEqual(['R1'])
    for (const x of CASES.filter((y) => y.where && y.id !== 'C')) expect((c[x.id].back ?? c[x.id].there).path.at(-1)).toBe(x.where)
    expect(CASES.map((x) => trace(x.tab).join(' '))).toEqual(['R1 R2 R2 !N', 'R1 R2 * *', 'R1 R2 R1 R2 R1', 'R1 R2 * *', 'R1 R1 !N', 'R1 R2 R3 SRV'])
    expect(follow(CASES[2].tab, 'R1', '10.9.0.5').path.slice(0, 4)).toEqual(['R1', 'R2', 'R1', 'R2'])
  })
})
