import { describe, expect, it } from 'vitest'
import { alarms, bitsApart, certChecks, decideAccess, dh, espSize, FINDINGS, flood, innerMtu, nameFits, portScan, rank, scanAlarm, spread, synFlood, urgency, wgSize, ZONE_PLANS } from '../shared/security.ts'

const states = (...a: Parameters<typeof portScan>) => portScan(...a).map((r) => r.state[0]).join('')
describe('port scan', () => {
  it('sees the same server differently from each place', () => {
    expect(states('internet', true)).toBe('ffoofff'); expect(states('internet', false)).toBe('ocooocf'); expect(states('office', true)).toBe('ocooocf'); expect(states('self', true)).toBe('ocooooo')
  })
  it('hides below the threshold when it is slow, and shows up in a longer period', () => {
    expect(scanAlarm({ ports: 1000, delay: 1, window: 10, limit: 20 })).toEqual({ inWindow: 11, alarm: false, seconds: 999 })
    expect(scanAlarm({ ports: 1000, delay: 0.1, window: 10, limit: 20 })).toMatchObject({ inWindow: 101, alarm: true })
    expect(scanAlarm({ ports: 1000, delay: 60, window: 3600, limit: 20 })).toMatchObject({ inWindow: 61, alarm: true, seconds: 59940 })
    expect(scanAlarm({ ports: 1000, delay: 60, window: 86400, limit: 20 }).inWindow).toBe(1000)
  })
})
describe('overload', () => {
  const o = { own: 1000, factor: 50, line: 1000, wanted: 200, shield: 'none' as const }
  it('a full line cannot be repaired behind it', () => {
    expect(flood(o).arriving).toBe(50200); expect(flood(o).share).toBeCloseTo(0.02, 3); expect(flood({ ...o, shield: 'firewall' }).share).toBe(flood(o).share); expect(flood({ ...o, shield: 'firewall' }).server).toBeCloseTo(3.98, 1)
    expect(flood({ ...o, shield: 'provider' })).toEqual({ arriving: 200, share: 1, server: 200 }); expect(flood({ ...o, line: 10000 }).share).toBeCloseTo(0.199, 3); expect(flood({ ...o, factor: 1, own: 500 }).share).toBe(1)
  })
  it('a table fills up with half-open connections', () => {
    const s = { rate: 5000, timeout: 60, table: 65536, cookies: false }
    expect(synFlood(s)).toMatchObject({ entries: 65536, full: true }); expect(synFlood(s).after).toBeCloseTo(13.1, 1); expect(synFlood({ ...s, rate: 1000 })).toMatchObject({ entries: 60000, full: false }); expect(synFlood({ ...s, timeout: 10 }).entries).toBe(50000); expect(synFlood({ ...s, cookies: true })).toMatchObject({ entries: 0, full: false })
  })
})
describe('zones', () => {
  const r = (p: string, from: Parameters<typeof spread>[1]) => [...spread(ZONE_PLANS[p].open, from)].map(([z, x]) => `${z}${x.steps}`).join(' ')
  it('shows how far an intruder gets', () => {
    expect(r('plan', 'Users')).toBe('Users0 DMZ1 Servers1'); expect(r('push', 'Users')).toBe('Users0 DMZ1 Servers1 Backup2'); expect(r('flat', 'Users')).toBe('Users0 DMZ1 Servers1 Backup1 Admin1'); expect(r('plan', 'DMZ')).toBe('DMZ0 Servers1'); expect(r('plan', 'Admin')).toBe('Admin0 DMZ1 Servers1 Users1 Backup1')
  })
})
describe('certificates', () => {
  const ok = { host: 'www.firm.test', sans: ['firm.test', 'www.firm.test'], daysLeft: 60, clock: 0, sent: true, rootKnown: true, program: false }, m = (p: Partial<typeof ok>) => certChecks({ ...ok, ...p }).message
  it('a star stands for one label', () => { expect(['www.firm.test', 'firm.test', 'a.b.firm.test'].map((h) => nameFits('*.firm.test', h))).toEqual([true, false, false]); expect(nameFits('*.test', 'firm.test')).toBe(false) })
  it('gives the message of the first failed check', () => {
    expect([m({}), m({ sent: false }), m({ sent: false, program: true }), m({ rootKnown: false }), m({ daysLeft: -2 }), m({ clock: -365 }), m({ host: 'mail.firm.test' })]).toEqual(['OK', 'OK', 'UNKNOWN ISSUER', 'UNKNOWN ISSUER', 'EXPIRED', 'NOT YET VALID', 'NAME_MISMATCH'])
  })
})
describe('keys and tunnels', () => {
  it('both sides calculate the same number', () => { expect(dh(6, 15)).toEqual({ A: 8, B: 19, atA: 2, atB: 2 }); for (let a = 1; a < 23; a++) for (let b = 1; b < 23; b++) expect(dh(a, b).atA).toBe(dh(a, b).atB) })
  it('counts bits and bytes', () => { expect(bitsApart(new Uint8Array([255, 1]), new Uint8Array([0, 3]))).toBe(9); expect([espSize(1500, false), espSize(1500, true), wgSize(1500)]).toEqual([1556, 1564, 1564]); expect([innerMtu('esp', 1500), innerMtu('espnat', 1500), innerMtu('wg', 1500)]).toEqual([1446, 1438, 1440]); expect([innerMtu('espnat', 1492), innerMtu('wg', 1492), espSize(1400, true)]).toEqual([1430, 1432, 1464]) })
})
describe('detection, patches and access', () => {
  it('most alarms are false when attacks are rare', () => {
    const a = alarms({ events: 1e6, attacks: 10, hit: 99, noise: 0.1 }); expect(a.false).toBeCloseTo(999.99, 2); expect(a.real).toBeCloseTo(9.9); expect(a.share).toBeCloseTo(0.0098, 4)
    expect(alarms({ events: 1e6, attacks: 10, hit: 99, noise: 0.01 }).share).toBeCloseTo(0.0901, 3); expect(alarms({ events: 1e6, attacks: 10, hit: 100, noise: 0.1 }).share).toBeCloseTo(0.0099, 4); expect(alarms({ events: 100, attacks: 0, hit: 99, noise: 0 }).share).toBe(0)
  })
  it('severity and urgency give different orders', () => {
    const r = (by: 'score' | 'risk') => rank(FINDINGS, by).map((f) => f.id).join(''); expect(r('score')).toBe('ABEDCFG'); expect(r('risk')).toBe('CEDBFAG'); expect(urgency({ ...FINDINGS[0], where: 'internet' })).toBe('week')
  })
  it('the place never replaces a proof', () => {
    const d = (login: string, device: string, target: string, place: string) => decideAccess({ login, device, target, place } as never).result
    expect([d('password', 'healthy', 'mail', 'office'), d('mfa', 'healthy', 'mail', 'office'), d('mfa', 'unknown', 'mail', 'home'), d('mfa', 'healthy', 'mail', 'abroad'), d('passkey', 'healthy', 'mail', 'abroad')]).toEqual(['ask', 'allow', 'limited', 'ask', 'allow'])
    expect([d('passkey', 'outdated', 'payroll', 'office'), d('mfa', 'healthy', 'payroll', 'office'), d('passkey', 'healthy', 'payroll', 'home'), d('password', 'unknown', 'menu', 'abroad')]).toEqual(['deny', 'ask', 'allow', 'allow'])
    for (const l of ['password', 'mfa', 'passkey']) for (const v of ['unknown', 'outdated', 'healthy']) for (const t of ['menu', 'mail', 'payroll']) expect(d(l, v, t, 'office')).toBe(d(l, v, t, 'home'))
  })
})
