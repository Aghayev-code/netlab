import { describe, expect, it } from 'vitest'
import { parseZone, queryZone, ZONES } from '../shared/zone.ts'

const load = (id: string) => parseZone(ZONES[id].text, ZONES[id].origin)
describe('zone files', () => {
  it('reads a clean zone without complaints and answers like an authoritative server', () => {
    const z = load('clean'), q = (n: string, t: string) => queryZone(z, n, t)
    expect(z.problems).toEqual([]); expect(load('empty').problems).toEqual([])
    expect(q('www.bakery.test', 'A').answers.map((r) => `${r.type} ${r.data}`)).toEqual(['CNAME bakery.test.', 'A 203.0.113.10'])
    expect(q('SHOP.bakery.test.', 'A').answers[0].ttl).toBe(300)
    expect(q('nothing.bakery.test', 'A')).toMatchObject({ rcode: 'NXDOMAIN', answers: [] })
    expect(q('mail.bakery.test', 'AAAA')).toMatchObject({ rcode: 'NOERROR', answers: [] })
    expect(q('example.com', 'A').rcode).toBe('REFUSED')
    expect(q('bakery.test', 'SOA').answers[0].data).toBe('ns1.bakery.test. admin.bakery.test. 2026050401 7200 900 1209600 300')
  })
  it('finds every error in the broken zone', () => {
    const p = load('broken').problems.map((x) => `${x.line} ${x.text}`), has = (s: string) => expect(p.some((x) => x.includes(s)), s).toBe(true)
    for (const s of ['4 The final dot is missing', '6 MX must point to a name', '7 MX points to relay.garden.test., which is a CNAME', '9 “198.51.100.530”', '12 www.garden.test. has a CNAME and other', '14 store.garden.test. does not exist', '15 Put the text of a TXT']) has(s)
    expect(p).toHaveLength(8) // the eighth, ns2, follows from the wrong address in line 9
  })
  it('supports wildcards, units, $ORIGIN and inherited names, and survives nonsense', () => {
    const z = parseZone('$TTL 1h\n@ SOA a. b. 1 1h 15m 1w 5m\n@ NS ns\nns A 192.0.2.1\n   AAAA 2001:db8::1\n*.dev A 192.0.2.9\n$ORIGIN sub.x.test.\nh 5m IN A 192.0.2.8\n', 'x.test')
    expect(z.problems).toEqual([]); expect(queryZone(z, 'foo.dev.x.test', 'A').answers[0].data).toBe('192.0.2.9'); expect(queryZone(z, 'h.sub.x.test', 'A').answers[0].ttl).toBe(300)
    expect(queryZone(z, 'ns.x.test', 'AAAA').answers).toHaveLength(1); expect(z.records[0].ttl).toBe(3600)
    for (const s of ['', '(', '$TTL', '@ IN', 'x x x', '@ CNAME @', 'a CNAME b\nb CNAME a']) { const y = parseZone(s, 'x.test'); expect(y.problems.length).toBeGreaterThan(0); queryZone(y, 'a.x.test', 'A') }
  })
})
