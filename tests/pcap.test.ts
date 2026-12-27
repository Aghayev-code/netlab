import { describe, expect, it } from 'vitest'
import { averages, counterRate, loadSeries, percentile } from '../shared/metrics.ts'
import { CAPTURES, filterPackets } from '../shared/captures.ts'
import { CaptureError, conversations, follow, ip6, readCapture, readFrames, writePcap } from '../shared/pcap.ts'
import { samplePcap, SAMPLES } from '../shared/samples.ts'

const f = (c: string, e: string) => { const r = filterPackets(CAPTURES[c].packets, e); expect(r.error, e).toBeUndefined(); return r.packets }
/** Wraps frames as little-endian pcapng with nanosecond time stamps. */
function pcapng(frames: { time: number; data: Uint8Array }[]) {
  const parts: Uint8Array[] = [], block = (type: number, body: Uint8Array) => { const n = 12 + body.length, b = new Uint8Array(n), v = new DataView(b.buffer); v.setUint32(0, type, true); v.setUint32(4, n, true); b.set(body, 8); v.setUint32(n - 4, n, true); parts.push(b) }
  const shb = new Uint8Array(16); new DataView(shb.buffer).setUint32(0, 0x1a2b3c4d, true); shb.fill(255, 8); shb[4] = 1; block(0x0a0d0d0a, shb)
  block(1, Uint8Array.from([1, 0, 0, 0, 0, 0, 4, 0, 9, 0, 1, 0, 9, 0, 0, 0, 0, 0, 0, 0]))
  for (const x of frames) { const pad = (4 - (x.data.length % 4)) % 4, b = new Uint8Array(20 + x.data.length + pad), v = new DataView(b.buffer), ns = BigInt(Math.round(x.time * 1e6)) * 1000n; v.setUint32(4, Number(ns >> 32n), true); v.setUint32(8, Number(ns & 0xffffffffn), true); v.setUint32(12, x.data.length, true); v.setUint32(16, x.data.length, true); b.set(x.data, 20); block(6, b) }
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length } return out
}
describe('capture files', () => {
  it('reads back what it writes, as pcap and as pcapng', () => {
    const file = samplePcap('morning'), a = readCapture(file, 'x.pcap'), b = readCapture(pcapng(readFrames(file).frames), 'x.pcapng')
    expect(a.packets.map((p) => [p.time, p.info])).toEqual(SAMPLES.morning.packets.map((p) => [p.time, p.info])); expect(b.packets.map((p) => [p.time, p.info])).toEqual(a.packets.map((p) => [p.time, p.info]))
  })
  it('rejects other files and survives damaged ones', () => {
    expect(() => readCapture(new Uint8Array(100), 'x')).toThrow(CaptureError); expect(() => readCapture(new Uint8Array(3), 'x')).toThrow(CaptureError)
    const file = samplePcap('morning'); expect(readCapture(file.subarray(0, file.length - 9), 'x').note).toContain('damaged')
    for (const src of [file, pcapng(readFrames(file).frames)]) { let seed = 3; for (let i = 0; i < 300; i++) { const c = src.slice(); for (let k = 0; k < 12; k++) { seed = (seed * 16807) % 2147483647; c[24 + (seed % (c.length - 24))] = seed & 255 } try { readCapture(c, 'x') } catch (e) { expect(e).toBeInstanceOf(CaptureError) } } }
    expect(readCapture(writePcap([{ time: 0, data: Uint8Array.from([1, 2, 3]) }]), 'x').packets[0].info).toContain('cut off')
  })
  it('writes IPv6 addresses in short form', () => { expect(ip6(Uint8Array.from([0x20, 1, 0xd, 0xb8, ...new Array(11).fill(0), 1]), 0)).toBe('2001:db8::1'); expect(ip6(new Uint8Array(16), 0)).toBe('::') })
  it('filters with comparisons, quotes, contains and parentheses', () => {
    expect(f('morning', '(dns or arp) and not ip.addr == 192.168.1.1')).toHaveLength(5); expect(f('morning', 'frame.len > 1400 and tcp.stream == 0')).toHaveLength(5); expect(f('morning', 'dns.qry.name contains "wpad"')).toHaveLength(2)
    for (const bad of ['tcp.port ==', '(dns', 'dns)', 'foo.bar == 1', 'dns and', '==', 'tcp.port == 80 80', '"', 'dns @']) expect(filterPackets(CAPTURES.morning.packets, bad).error, bad).toBeTruthy()
  })
  it('contains exactly what the questions ask about', () => {
    expect(f('morning', 'dns.flags.rcode == 3').map((p) => p.tags['dns.qry.name'])).toEqual(['wpad.example.test']); expect(f('morning', 'tcp.analysis.fast_retransmission').map((p) => p.no)).toEqual([25]); expect(f('morning', 'tcp.flags.reset == 1').map((p) => p.src)).toEqual(['192.168.1.20'])
    expect(f('morning', 'icmp')[0].info).toContain('MTU of next hop: 1400'); expect(f('morning', 'tls.handshake.type == 1')[0].tags['tls.handshake.extensions_server_name']).toBe('api.example.test'); expect(f('morning', 'tcp.port == 8443')).toHaveLength(3)
    expect(follow(CAPTURES.morning.packets, 'tcp', '3').map((x) => x.text).join('')).toContain('password=Copier-114'); expect(conversations(CAPTURES.morning.packets)[0]).toMatchObject({ b: '198.51.100.20:80', stream: '0' })
    const page = CAPTURES.page.packets, t = (no: number) => +page[no - 1].time; expect(t(4)).toBeCloseTo(4.018, 3); expect(t(32) - t(30)).toBeCloseTo(3.732, 3); expect(t(32)).toBeCloseTo(7.978, 2)
    const beats = f('beacon', 'tcp.flags.syn == 1 and tcp.flags.ack == 0 and ip.dst == 203.0.113.66').map((p) => +p.time), gaps = beats.slice(1).map((x, i) => x - beats[i]); expect(gaps).toHaveLength(5); expect(Math.min(...gaps)).toBeGreaterThan(59); expect(Math.max(...gaps)).toBeLessThan(61)
    expect(new Set(f('beacon', 'tcp.dstport == 445 and tcp.flags.syn == 1').map((p) => p.dst)).size).toBe(6); expect(conversations(CAPTURES.beacon.packets)[0].b).toBe('203.0.113.80:443')
  })
})
describe('metrics', () => {
  it('long averages hide bursts', () => { const s = loadSeries('burst'); expect(Math.max(...averages(s, 0.1))).toBe(100); expect(Math.max(...averages(s, 300))).toBeLessThan(20); expect(averages(s, 300)).toHaveLength(1); expect(s.filter((v) => v >= 99)).toHaveLength(48); expect(percentile([1, 2, 3, 4], 50)).toBe(2) })
  it('calculates rates across a counter wrap', () => {
    expect(counterRate(4294000000n, 36532704n, 32, 60, 100)).toMatchObject({ octets: 37500000n, wrapped: true, bps: 5e6, load: 5, ambiguous: false }); expect(counterRate(0n, 750000000n, 64, 60, 1000).load).toBeCloseTo(10); expect(counterRate(0n, 1n, 32, 300, 1000).ambiguous).toBe(true)
  })
})
describe('answers in the monitoring module', () => {
  it('agree with the tools', () => {
    expect(f('morning', 'dns or arp')).toHaveLength(11); expect(f('morning', 'tcp.analysis.duplicate_ack').every((p) => p.tags['tcp.ack'] === '2128')).toBe(true); const s = loadSeries('burst')
    expect(Math.max(...averages(s, 300))).toBeGreaterThan(16.6); expect(Math.max(...averages(s, 300))).toBeLessThan(18.4); const sec = Math.max(...averages(s, 1)); expect(sec).toBeGreaterThan(45); expect(sec).toBeLessThan(55)
    expect(counterRate(4290000000n, 20032704n, 32, 300, 1000)).toMatchObject({ octets: 25000000n, ambiguous: true }); expect(counterRate(4160000000n, 15032704n, 32, 60, 100).load).toBeCloseTo(20); expect(counterRate(165032704n, 2400000n, 32, 60, 100).load).toBeGreaterThan(500)
    const m = CAPTURES.morning.packets; expect(+m[24].time - +m[18].time).toBeCloseTo(0.0229, 3); expect(m[60].tags['tcp.len']).toBe('1360')
  })
})
