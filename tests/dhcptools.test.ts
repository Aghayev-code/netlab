import { describe, expect, it } from 'vitest'
import { clock, life, LOG_CASES, LOG_CAUSES, RELAY_FAULTS, relayPath } from '../shared/dhcptools.ts'

describe('the life of a lease', () => {
  it('renews at half of the time when the server answers', () => { const r = life(480, 9999, 9999); expect(r.renewed).toBe(240); expect(r.asks).toHaveLength(1); expect(r.t2).toBe(420) })
  it('asks its own server until T2, then everyone', () => {
    const r = life(480, 0, 9999); expect(r.lost).toBe(480); expect(r.asks[0]).toMatchObject({ at: 240, how: 'own' }); expect(r.asks[1].at).toBe(330)
    for (const a of r.asks) expect(a.how).toBe(a.at < 420 ? 'own' : 'all'); expect(r.asks.some((a) => a.at === 420)).toBe(true); expect(r.asks.every((a) => a.at < 480)).toBe(true)
  })
  it('survives an outage that ends before the lease does', () => { const r = life(480, 60, 400); expect(r.lost).toBeNull(); expect(r.renewed).toBeGreaterThanOrEqual(400); expect(life(480, 60, 200).renewed).toBe(240) })
  it('writes times as hours and minutes', () => expect([clock(240), clock(67.5), clock(5)]).toEqual(['4:00', '1:08', '0:05']))
})
describe('the relay', () => {
  it('writes its address in the client network and keeps it', () => { const h = relayPath('none').hops; expect(h).toHaveLength(7); expect(h[2]).toMatchObject({ src: '10.0.20.1', dst: '10.0.99.5', giaddr: '10.0.20.1' }); expect(h[1].giaddr).toBe('0.0.0.0') })
  it('ends every fault at its own place', () => {
    const last = Object.fromEntries(RELAY_FAULTS.map((f) => [f, relayPath(f).hops.at(-1)!.at])); expect(last).toEqual({ none: 'done', norelay: 'router-in', helper: 'router-out', scope: 'server', full: 'server', back: 'server-out' })
    expect(relayPath('helper').hops.at(-1)!.dst).toBe('10.0.99.6'); expect(relayPath('back').offer).toBe(true); expect(relayPath('full').offer).toBe(false)
  })
})
it('has one log for every cause', () => expect(LOG_CASES.map((c) => c.cause).sort()).toEqual([...LOG_CAUSES].sort()))
