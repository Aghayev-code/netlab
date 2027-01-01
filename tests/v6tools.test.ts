import { describe, expect, it } from 'vitest'
import { life, pickSource, race, raHost, type RaState } from '../shared/v6tools.ts'

const ra = (p: Partial<RaState>) => raHost({ a: false, m: false, o: false, rdnss: false, server: false, device: 'windows', ...p })
const H = [{ ip: 'fe80::25' }, { ip: 'fd3c:91a7:5e02:10::25' }, { ip: '2001:db8:10::25' }, { ip: '2001:db8:10:0:9c1f:44e2:7a10:3b5d', temporary: true }]
describe('models behind the IPv6 figures', () => {
  it('flags of a router advertisement', () => {
    expect(ra({ a: true, rdnss: true }).note).toBe('ok'); expect(ra({ a: true, m: true, server: true })).toMatchObject({ slaac: true, dhcp: true, note: 'double' }); expect(ra({ m: true, server: true, device: 'android' }).note).toBe('android')
    expect(ra({ m: true }).note).toBe('noserver'); expect(ra({ a: true }).note).toBe('nodns'); expect(ra({ a: true, o: true, server: true })).toMatchObject({ dhcp: false, dns: ['dhcp'], note: 'ok' }); expect(ra({}).note).toBe('none')
  })
  it('source address selection', () => {
    expect(pickSource(H, '2606:2800::1')).toEqual({ ip: H[3].ip, rule: 'temporary' }); expect(pickSource(H, 'fd3c:91a7:5e02:20::80')).toEqual({ ip: H[1].ip, rule: 'label' }); expect(pickSource(H, 'fe80::1')).toEqual({ ip: H[0].ip, rule: 'scope' })
    expect(pickSource([{ ip: '2001:db8:77::25', deprecated: true }, H[2]], '2606::1')).toEqual({ ip: H[2].ip, rule: 'deprecated' }); expect(pickSource([H[0]], '2606::1')).toEqual({ ip: H[0].ip, rule: 'only' })
  })
  it('the race between IPv6 and IPv4', () => {
    expect(race({ v6: 20, v4: 5, delay: 250 })).toEqual({ winner: 'IPv6', at: 20, v4Start: null }); expect(race({ v6: null, v4: 25, delay: 250 })).toMatchObject({ winner: 'IPv4', at: 275 }); expect(race({ v6: 300, v4: 90, delay: 250 }).winner).toBe('IPv6'); expect(race({ v6: null, v4: null, delay: 250 }).winner).toBeNull()
  })
  it('the life of an address', () => { expect([0, 5, 400, 900].map((t) => life(t, 300, 600))).toEqual(['tentative', 'preferred', 'deprecated', 'invalid']) })
})
