import { describe, expect, it } from 'vitest'
import { aaa, buildChain, httpTime, pool, tunnel, visit } from '../shared/servicetools.ts'

describe('service tools', () => {
  it('kerberos fails where the KDC, the clock, the name or the key is wrong', () => {
    const v = { skew: 0, by: 'name' as const, key: 'same' as const, dns: true }
    expect(visit(v).end).toBe('kerberos'); expect(visit({ ...v, skew: 5 }).end).toBe('kerberos')
    expect(visit({ ...v, skew: 7 }).steps[0]).toBe('skew'); expect(visit({ ...v, dns: false }).steps[0]).toBe('nokdc')
    expect(visit({ ...v, by: 'ip' })).toEqual({ steps: ['ok', 'noname', 'skip'], end: 'ntlm' }); expect(visit({ ...v, key: 'old' }).steps[2]).toBe('modified')
    expect(visit({ ...v, key: 'old', by: 'ip' }).end).toBe('ntlm')   // the address hides the broken key
  })
  it('the local account only counts when nobody answers', () => {
    expect(aaa({ first: 'ok', second: 'ok', user: 'wrong', local: true })).toEqual({ end: 'reject', by: 1, seconds: 0 })
    expect(aaa({ first: 'secret', second: 'ok', user: 'right', local: true })).toEqual({ end: 'accept', by: 2, seconds: 15 })
    expect(aaa({ first: 'down', second: 'down', user: 'wrong', local: true })).toEqual({ end: 'local', by: 0, seconds: 30 })
    expect(aaa({ first: 'down', second: 'none', user: 'right', local: false })).toEqual({ end: 'locked', by: 0, seconds: 15 })
  })
  it('a missing intermediate certificate hides behind a well-stocked client', () => {
    expect(buildChain({ sends: 'leaf', knows: 'nothing', root: true })).toMatchObject({ inter: 'missing', root: 'unreached', ok: false })
    expect(buildChain({ sends: 'leaf', knows: 'inter', root: true }).ok).toBe(true)
    expect(buildChain({ sends: 'full', knows: 'nothing', root: true }).ok).toBe(true)
    expect(buildChain({ sends: 'full', knows: 'inter', root: false })).toMatchObject({ root: 'unknown', ok: false })
  })
  it('a fast broken server attracts the load unless the check is honest', () => {
    expect(pool(['good', 'good', 'good'], 'http', 'rr', 750)).toMatchObject({ share: [250, 250, 250], errors: 0, over: false })
    expect(pool(['good', 'good', 'fast'], 'tcp', 'rr', 750)).toMatchObject({ share: [250, 250, 250], errors: 33 })
    expect(pool(['good', 'good', 'fast'], 'tcp', 'least', 750)).toMatchObject({ share: [38, 38, 675], errors: 90 })
    expect(pool(['good', 'good', 'fast'], 'http', 'least', 750)).toMatchObject({ on: [true, true, false], share: [375, 375, 0], errors: 0 })
    expect(pool(['good', 'dead', 'fast'], 'http', 'rr', 750)).toMatchObject({ share: [750, 0, 0], over: true, errors: 47 })
    for (const p of ['none', 'tcp', 'http'] as const) for (const a of ['rr', 'least'] as const) { const r = pool(['dead', 'fast', 'dead'], p, a, 600); expect(r.errors).toBe(100); expect(r.share.reduce((x, y) => x + y, 0)).toBe(r.on.some(Boolean) ? 600 : 0) }
  })
  it('round trips and tunnels', () => {
    expect(httpTime('1.1', 40, 100)).toMatchObject({ rounds: 7, trips: 10, ms: 1000 }); expect(httpTime('2', 40, 100).ms).toBe(400); expect(httpTime('3', 40, 100).ms).toBe(300); expect(httpTime('3', 40, 100, true).ms).toBe(200)
    expect(tunnel('R')).toEqual({ opens: 'jump', connects: 'you', readable: true }); expect(tunnel('J').opens).toBe('none')
  })
})
