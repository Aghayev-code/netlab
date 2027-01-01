import { describe, expect, it } from 'vitest'
import { descend, detour, MESSAGES, parseMsg, serial, transport, validate, type Big, type Chain } from '../shared/dnstools.ts'

describe('dns models', () => {
  it('read every byte of every message exactly once', () => {
    for (const make of Object.values(MESSAGES)) { const b = make(), m = parseMsg(b); let p = 0; for (const f of m.fields) { expect(f.at).toBe(p); p += f.len } expect(p).toBe(b.length) }
    const a = parseMsg(MESSAGES.answer()); expect(a.rows.map((r) => r.text)).toEqual(['www.bakery.test. 3600 CNAME bakery.test.', 'bakery.test. 3600 A 203.0.113.10', 'EDNS, udp 1232'])
    expect(a.flags).toMatchObject({ QR: true, AA: false, RD: true, RA: true }); const r = parseMsg(MESSAGES.referral()); expect(r.rows.map((x) => x.text)).toEqual(['bakery.test. 3600 NS ns1.bakery.test.', 'ns1.bakery.test. 3600 A 203.0.113.53'])
    expect(parseMsg(MESSAGES.nx())).toMatchObject({ rcode: 'NXDOMAIN', counts: [1, 0, 1, 0], question: 'wwww.bakery.test. A' }); expect(parseMsg(MESSAGES.nx()).rows[0].text).toBe('bakery.test. 300 SOA ns1.bakery.test. admin.bakery.test. 2026050401 7200 900 1209600 300')
    expect(parseMsg(MESSAGES.cut()).flags).toMatchObject({ TC: true, AA: true })
  })
  it('choose the way of a large answer', () => {
    const x: Big = { size: 714, client: 1232, server: 1232, frag: true, tcp: true }, how = (y: Partial<Big>) => transport({ ...x, ...y }).how
    expect([how({}), how({ client: 0 }), how({ size: 1650 }), how({ size: 1650, tcp: false }), how({ size: 1650, client: 4096, server: 4096 }), how({ size: 1650, client: 4096, server: 4096, frag: false }), how({ size: 1650, client: 4096 })]).toEqual(['udp', 'tcp', 'tcp', 'lost-tcp', 'fragments', 'lost-fragments', 'tcp'])
  })
  it('walk down the tree, as BIND did in our test', () => {
    const w = (glue: 'right' | 'old' | 'none', serves = true, second = false) => descend({ glue, serves, second }); expect(w('right').ok).toBe(true); for (const g of ['old', 'none'] as const) { expect(w(g).ok).toBe(false); expect(w(g, true, true).ok).toBe(true) }
    expect(w('right', false)).toMatchObject({ ok: false, slow: false }); expect(w('old', true, true).slow).toBe(true)
  })
  it('judge the chain of trust, as BIND did in our test', () => {
    const c: Chain = { ds: 'right', sig: 'valid', forged: false, check: true }, v = (x: Partial<Chain>) => validate({ ...c, ...x })
    expect(v({}).verdict).toBe('secure'); expect(v({ sig: 'expired' })).toMatchObject({ verdict: 'bogus', address: null, at: 'sig' }); expect(v({ ds: 'wrong' }).at).toBe('ds'); expect(v({ ds: 'none', sig: 'expired' }).verdict).toBe('insecure')
    expect(v({ forged: true }).address).toBeNull(); expect(v({ forged: true, ds: 'none' }).address).toBe('198.51.100.66'); expect(v({ sig: 'expired', check: false }).address).toBe('203.0.113.10')
  })
  it('compare serial numbers on a circle', () => {
    expect([serial(2026050401, 2026050402), serial(2026050402, 2026050401), serial(5, 5), serial(4294967295, 1), serial(0, 2 ** 31)]).toEqual(['newer', 'older', 'same', 'newer', 'undefined'])
    const s = detour(2062010100); expect(s).toBe(4209493747); expect([serial(2062010100, s), serial(s, 2026050401)]).toEqual(['newer', 'newer'])
  })
})
