import { describe, expect, it } from 'vitest'
import { eapCheck, floor, fourAddr, frameTime, loraMs, perHour, six, spectrum, walk, wallsBetween } from '../shared/airtools.ts'

describe('wireless tools', () => {
  it('a frame costs more than its data', () => {
    const one = frameTime({ rate: 600, bytes: 1500, frames: 1, protect: false })
    expect(one.total).toBe(207); expect(one.mbps).toBeCloseTo(58, 0)
    expect(frameTime({ rate: 600, bytes: 1500, frames: 32, protect: false }).mbps).toBeGreaterThan(450)
    expect(frameTime({ rate: 600, bytes: 1500, frames: 1, protect: true }).total).toBe(one.total + 92)
  })
  it('three addresses on the air, two on the cable', () => {
    expect(fourAddr('up').a).toEqual(['ap', 'laptop', 'server', null]); expect(fourAddr('down').a[0]).toBe('laptop')
    expect(fourAddr('mesh').a).toEqual(['ap2', 'ap', 'server', 'laptop']); expect(fourAddr('up').wire).toEqual(['server', 'laptop'])
  })
  it('a loud access point holds on to the phone', () => {
    const w = (power: number, gap = 30) => walk({ power, gap, k: false, r: false })
    expect(w(20).change).toBeNull(); expect(w(14).change).toBe(21.5); expect(w(8).change).toBe(19.5)
    expect(w(14).after).toBeGreaterThan(w(14).before + 8); expect(walk({ power: 14, gap: 30, k: true, r: true }).pause).toBe(80); expect(w(14).pause).toBe(1460)
    expect(w(8, 45).hole).toBeGreaterThan(w(14, 45).hole)
  })
  it('6 GHz: channels, blocks and preferred scanning channels', () => {
    expect(six('eu', 20).channels).toHaveLength(24); expect(six('us', 20).channels.at(-1)).toBe(233)
    expect(six('eu', 20).psc).toEqual([5, 21, 37, 53, 69, 85]); expect(six('us', 20).psc).toHaveLength(15)
    expect([20, 40, 80, 160, 320].map((w) => six('eu', w).blocks)).toEqual([24, 12, 6, 3, 1]); expect([40, 80, 160, 320].map((w) => six('us', w).blocks)).toEqual([29, 14, 7, 3])
  })
  it('only CA and name together keep a stranger out', () => {
    const e = { method: 'peap' as const, ca: 'own' as const, name: true, server: 'real' as const }
    expect(eapCheck(e)).toBe('in'); expect(eapCheck({ ...e, server: 'selfsigned' })).toBe('stop-ca')
    expect(eapCheck({ ...e, ca: 'none', server: 'selfsigned' })).toBe('hash'); expect(eapCheck({ ...e, ca: 'public', name: false, server: 'bought' })).toBe('hash')
    expect(eapCheck({ ...e, ca: 'public', server: 'bought' })).toBe('stop-name'); expect(eapCheck({ ...e, method: 'tls', ca: 'none', server: 'bought' })).toBe('lured')
  })
  it('a scanner does not see what is no Wi-Fi', () => {
    expect(spectrum([])).toEqual({ busy: [0, 0, 0], seen: [0, 0, 0], best: 1, fooled: false })
    expect(spectrum(['neighbour', 'camera'])).toEqual({ busy: [45, 0, 100], seen: [45, 0, 0], best: 6, fooled: true })
    expect(spectrum(['neighbour']).fooled).toBe(false); expect(spectrum(['microwave', 'bluetooth']).best).toBe(1)
  })
  it('access points in the rooms hear each other less', () => {
    expect(wallsBetween([30, 10], [42, 10])).toEqual([0, 0]); expect(wallsBetween([9, 4], [9, 10])).toEqual([1, 0]); expect(wallsBetween([9, 4], [21, 4])).toEqual([0, 2])
    const hotel = { power: 14, channels: 'five' as const, wall: 25 }, c = floor({ ...hotel, place: 'corridor' }), r = floor({ ...hotel, place: 'rooms', power: 11 })
    expect(c.voice).toBeLessThan(40); expect(r.voice).toBe(100); expect(floor({ ...hotel, place: 'corridor', channels: 'same' }).hear).toBe(4); expect(r.sharing).toBe(0)
    expect(floor({ place: 'corridor', power: 14, channels: 'five', wall: 4 }).voice).toBe(100)
  })
  it('LoRa times agree with the published calculators', () => {
    expect(loraMs(7, 23)).toBeCloseTo(61.7, 1); expect(loraMs(12, 23)).toBeCloseTo(1482.8, 1); expect(loraMs(10, 23)).toBeCloseTo(370.7, 1)
    expect(perHour(loraMs(12, 23))).toBe(24); expect(perHour(loraMs(7, 23))).toBe(583)
  })
})
