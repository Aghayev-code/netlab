import { describe, expect, it } from 'vitest'
import { adjacencies, bestPath, elect, flood, GRAPHS, mtree, outage, rip, spf, validate, wayTo, type BgpPath, type Edge, type Seg } from '../shared/routing.ts'

const five = GRAPHS.five.edges, done = (e: Edge[], from = 'A') => spf(e, from).at(-1)!.fixed, cost = (e: Edge[], to: string) => done(e).find((r) => r.id === to)?.cost

describe('map and shortest paths', () => {
  it('gives the numbers of the practice', () => {
    expect(done(five).map((r) => `${r.id}${r.cost}`)).toEqual(['A0', 'C2', 'B3', 'D8', 'E10'])
    expect(wayTo(done(five), 'E')).toEqual(['A', 'C', 'B', 'D', 'E'])
    const dear = five.map((e) => (e.a === 'B' && e.b === 'C' ? { ...e, cost: 9 } : e))
    expect([wayTo(done(dear), 'B'), cost(dear, 'B'), wayTo(done(dear), 'D'), cost(dear, 'D')]).toEqual([['A', 'B'], 4, ['A', 'B', 'D'], 9])
    expect(wayTo(done(GRAPHS.triangle.edges, 'R1'), 'R3')).toEqual(['R1', 'R2', 'R3'])
  })
  it('floods a message once over every link', () => {
    const w = flood(five, 'A'); expect(w.map((x) => x.have.length)).toEqual([1, 3, 5, 5])
    const sent = w.flatMap((x) => x.sent); expect(sent).toHaveLength(10); expect(sent.filter((s) => s[2])).toHaveLength(4)
    const cut = flood(five.filter((e) => !(e.a === 'C' && e.b === 'E')), 'A'); expect(cut.map((x) => x.have.includes('E'))).toEqual([false, false, false, true]); expect(cut.at(-1)!.sent).toContainEqual(['D', 'E', true])
  })
})

it('RIP counts to 16 without split horizon, and in a ring also with it', () => {
  expect([rip('chain', false, false).settled, rip('chain', false, true).settled, rip('chain', true, true).settled, rip('ring', false, true).settled, rip('ring', true, true).settled]).toEqual([3, 15, 3, 15, 15])
})

describe('designated router', () => {
  const seg = (o: Record<string, Partial<Seg>> = {}): Seg[] => [1, 2, 3, 4].map((n) => ({ id: `R${n}`, rid: `10.255.0.${n}`, priority: 1, on: true, ...o[`R${n}`] }))
  it('follows the steps of the practice', () => {
    let r = elect(seg(), {}); expect(r).toEqual({ dr: 'R4', bdr: 'R3' }); expect(adjacencies(seg(), r)).toEqual({ full: 5, two: 1 })
    r = elect(seg({ R4: { on: false } }), r); expect(r).toEqual({ dr: 'R3', bdr: 'R2' })
    r = elect(seg(), r); expect(r).toEqual({ dr: 'R3', bdr: 'R2' })
    const prio = seg({ R1: { priority: 100 } }); expect(elect(prio, r)).toEqual(r); expect(elect(prio, {})).toEqual({ dr: 'R1', bdr: 'R4' })
  })
  it('elects nobody with priority 0', () => { const none = seg({ R1: { priority: 0 }, R2: { priority: 0 }, R3: { priority: 0 }, R4: { priority: 0 } }); expect(elect(none, {})).toEqual({ dr: undefined, bdr: undefined }); expect(adjacencies(none, {}).full).toBe(0) })
  it('has the pair counts of the lessons', () => { for (const [n, full] of [[6, 9], [8, 13], [10, 17]]) expect(adjacencies(Array.from({ length: n }, (_, i) => ({ id: `${i}`, rid: `10.0.0.${i + 1}`, priority: 1, on: true })), { dr: '0', bdr: '1' }).full).toBe(full) })
})

describe('BGP', () => {
  const p = (id: string, o: Partial<BgpPath> = {}): BgpPath => ({ id, reachable: true, lp: 100, as: [65010, 65099], origin: 'i', med: 0, ebgp: true, cost: 1, rid: `10.0.0.${id.charCodeAt(0) - 64}`, ...o })
  it('decides in the order of the steps', () => {
    const by = (a: Partial<BgpPath>, b: Partial<BgpPath>) => { const r = bestPath([p('A', a), p('B', b)]); return [r.best, r.decided] }
    expect(by({ reachable: false, lp: 900 }, {})).toEqual(['B', 'Next hop reachable']); expect(by({ lp: 100 }, { lp: 200, as: [1, 2, 3, 4] })).toEqual(['B', 'Local preference'])
    expect(by({ as: [1, 1, 2] }, { med: 50 })).toEqual(['B', 'AS path length']); expect(by({ origin: '?' }, {})).toEqual(['B', 'Origin']); expect(by({ med: 20 }, { med: 10 })).toEqual(['B', 'MED'])
    expect(by({ med: 20, as: [65011, 65099] }, { med: 10 })).toEqual(['A', 'Router ID']); expect(by({ ebgp: false }, {})).toEqual(['B', 'eBGP before iBGP']); expect(by({ cost: 20 }, {})).toEqual(['B', 'Cost to the next hop'])
    expect(bestPath([p('A', { reachable: false })]).best).toBeUndefined()
  })
  it('validates an origin like RFC 6811', () => {
    const roa = [{ prefix: '203.0.112.0/23', max: 23, as: 65010 }], v = (x: string, as = 65010) => validate(roa, x, as)
    expect(v('203.0.112.0/23')).toEqual({ state: 'valid' }); expect(v('203.0.113.0/24')).toEqual({ state: 'invalid', why: 'length' }); expect(v('203.0.112.0/23', 65666)).toEqual({ state: 'invalid', why: 'origin' })
    expect(v('198.51.100.0/24')).toEqual({ state: 'notfound' }); expect(v('203.0.112.0/22')).toEqual({ state: 'notfound' }); expect(v('nonsense').state).toBe('error')
  })
})

it('an interruption consists of four phases', () => {
  const o = { detect: 'hello' as const, dead: 40, interval: 50, mult: 3, hops: 4, prefixes: 500, spare: false }
  expect(outage(o)).toMatchObject({ total: 40200, lost: 2010 }); expect(outage({ ...o, detect: 'bfd' }).total).toBe(350); expect(outage({ ...o, detect: 'bfd', spare: true }).total).toBe(160)
})

it('multicast trees', () => {
  const t = (r: string[]) => (['unicast', 'shared', 'source'] as const).map((k) => mtree(k, r).total)
  expect(t(['R4', 'R5', 'R6'])).toEqual([7, 4, 5]); expect(t(['R4', 'R6'])).toEqual([5, 4, 3]); expect(mtree('shared', ['R4', 'R5']).total).toBe(3); expect(t([])).toEqual([0, 0, 0])
  expect(mtree('shared', ['R4', 'R5', 'R6']).length).toEqual({ R4: 3, R5: 2, R6: 4 }); expect(mtree('source', ['R4', 'R5', 'R6']).length).toEqual({ R4: 2, R5: 2, R6: 3 })
})
