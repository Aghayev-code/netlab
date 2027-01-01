import { describe, expect, it } from 'vitest'
import { NAT_CASES, natCase, punch, type Box, type Filtering, type Mapping } from '../shared/nattools.ts'

const lines = (c: (typeof NAT_CASES)[number]) => natCase(c).passes.map((p) => `${p.arrives} | ${p.bypass ? 'direct' : p.leaves}`)
describe('one packet, both sides', () => {
  it('translates the source on the way out and the destination on the way back', () => expect(lines('surf')).toEqual(['192.168.50.11:50000 → 198.51.100.7:80 | 203.0.113.2:50000 → 198.51.100.7:80', '198.51.100.7:80 → 203.0.113.2:50000 | 198.51.100.7:80 → 192.168.50.11:50000']))
  it('gives the second PC another port and finds both again', () => {
    const p = lines('clash'); expect(p[1]).toContain('| 203.0.113.2:1024 →'); expect(p[2]).toMatch(/192\.168\.50\.12:50000$/); expect(p[3]).toMatch(/192\.168\.50\.11:50000$/)
  })
  it('drops what nobody has asked for', () => expect(lines('stranger')).toEqual(['192.0.2.44:41000 → 203.0.113.2:3389 | null']))
  it('publishes a server and hides its address in the reply', () => expect(lines('publish')[1]).toBe('192.168.50.80:80 → 192.0.2.44:41000 | 203.0.113.2:8443 → 192.0.2.44:41000'))
  it('forwards untranslated what is not in the list', () => expect(lines('list')[0]).toMatch(/\| 192\.168\.50\.11:50000 → 198/))
  it('shows why a hairpin needs the second translation', () => {
    expect(lines('hairpin')[1]).toBe('192.168.50.80:80 → 192.168.50.11:50000 | direct')
    expect(lines('hairfix')).toEqual(['192.168.50.11:50000 → 203.0.113.2:8443 | 192.168.50.1:50000 → 192.168.50.80:80', '192.168.50.80:80 → 192.168.50.1:50000 | 203.0.113.2:8443 → 192.168.50.11:50000'])
  })
})
describe('hole punching', () => {
  const go = (a: [Mapping, Filtering], b: [Mapping, Filtering]) => { const x = (m: [Mapping, Filtering]): Box => ({ map: m[0], filter: m[1] }); return punch([x(a), x(b)]) }
  it('works as measured with two Linux routers that keep their port', () => { const r = go(['same', 'port'], ['same', 'port']); expect(r.direct).toBe(true); expect(r.tries[0].passed).toBe(false); expect(r.tries[1].passed).toBe(true) })
  it('fails as measured with a new port per destination', () => { expect(go(['same', 'port'], ['each', 'port']).direct).toBe(false); expect(go(['each', 'port'], ['each', 'port']).direct).toBe(false) })
  it('copes with one such router if the other one only looks at the address', () => expect(go(['same', 'host'], ['each', 'port']).direct).toBe(true))
  it('does not help two of them unless they let everybody in', () => { expect(go(['each', 'host'], ['each', 'host']).direct).toBe(false); expect(go(['each', 'any'], ['each', 'any']).direct).toBe(true) })
  it('reports what the meeting point sees', () => expect(go(['each', 'port'], ['same', 'any']).seen).toEqual(['203.0.113.9:40100', '198.51.100.4:51200']))
})
