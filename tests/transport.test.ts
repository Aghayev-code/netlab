import { describe, expect, it } from 'vitest'
import { BYTE_SAMPLES, bytemap } from '../shared/bytemap.ts'
import { CAPTURES } from '../shared/captures.ts'
import { PRESETS } from '../shared/presets.ts'
import { SEQUENCES } from '../shared/protocols.ts'
import { Net } from '../shared/sim/engine.ts'
import { exec } from '../shared/sim/terminal.ts'
import { bdpSegments, cwnd, rto } from '../shared/tcp.ts'

const base = { line: 20, rtt: 50, buffer: 50, algo: 'reno', event: 'none' } as const
describe('congestion window model', () => {
  it('starts with ten segments, doubles, and halves after a loss', () => {
    const p = cwnd(base).points, first = p.findIndex((x) => x.lost)
    expect(p.slice(0, 4).map((x) => x.cwnd)).toEqual([10, 20, 40, 80]); expect(first).toBeGreaterThan(3)
    expect(p[first + 1].cwnd).toBeCloseTo(cwnd(base).limit / 2, 0); expect(p[first + 2].cwnd - p[first + 1].cwnd).toBeCloseTo(1)
  })
  it('falls to one segment after a timeout, to 70 percent with CUBIC', () => {
    const mid = (r: ReturnType<typeof cwnd>) => r.points[76].cwnd / r.points[75].cwnd
    expect(cwnd({ ...base, event: 'timeout' }).points[76].cwnd).toBe(1); expect(mid(cwnd({ ...base, event: 'loss' }))).toBeCloseTo(0.5, 1)
    expect(mid(cwnd({ ...base, line: 1000, rtt: 100, algo: 'cubic', event: 'loss' }))).toBeCloseTo(0.7, 1)
  })
  it('gives the numbers of the practice in module 4', () => {
    expect(Math.round(bdpSegments(20, 50))).toBe(86); expect(Math.round(bdpSegments(1000, 100))).toBe(8562); expect(bdpSegments(20, 100)).toBeCloseTo(2 * bdpSegments(20, 50))
    const long = { line: 1000, rtt: 100, buffer: 50, event: 'loss' } as const
    expect(cwnd({ ...long, algo: 'cubic' }).rate).toBeGreaterThan(cwnd({ ...long, algo: 'reno' }).rate + 0.1)
    expect(cwnd({ ...base, buffer: 100 }).rate).toBeGreaterThan(cwnd({ ...base, buffer: 10 }).rate)
  })
  it('calculates the retransmission timer as in RFC 6298', () => {
    expect(rto([100, 140], 0).map((x) => [x.srtt, x.rttvar, x.rto])).toEqual([[100, 50, 300], [105, 47.5, 295]]); expect(rto([80], 0)[0].rto).toBe(240); expect(rto([60], 0)[0].rto).toBe(180)
    expect(rto([40])[0].rto).toBe(1000); expect(rto([40], 200)[0].rto).toBe(200)
  })
})

describe('byte explorer', () => {
  it('explains every byte of every sample exactly once, apart from padding', () => {
    for (const [id, s] of Object.entries(BYTE_SAMPLES)) { const b = s.make(), seen = new Array(b.length).fill(0); for (const f of bytemap(b)) for (let i = f.at; i < f.at + f.len; i++) seen[i]++; const used = seen.lastIndexOf(1) + 1; expect(seen.slice(0, used).every((n) => n === 1), id).toBe(true); expect(b.length - used, id).toBeLessThanOrEqual(6); expect(b.slice(used).every((x) => x === 0), id).toBe(true) }
  })
  it('holds the values asked for in the lessons', () => {
    const hex = (id: string, at: number, n = 1) => [...BYTE_SAMPLES[id].make().slice(at, at + n)].map((x) => x.toString(16).padStart(2, '0')).join(' ')
    expect(hex('syn', 0, 48)).toBe('02 00 5e 00 00 01 02 00 5e 00 00 0a 08 00 45 00 00 3c 10 00 40 00 40 06 3e bd c0 a8 01 0a c6 33 64 19 c9 3a 01 bb 2f 3a 1c 00 00 00 00 00 a0 02')
    expect(hex('syn', 0x36, 4)).toBe('02 04 05 b4'); expect(hex('syn', BYTE_SAMPLES.syn.make().length - 3, 3)).toBe('03 03 07')
    expect([hex('reset', 47), hex('reset', 34, 2), hex('query', 23), hex('query', 22)]).toEqual(['14', '20 fb', '11', '80'])
    expect([hex('error', 23), hex('error', 34, 2), hex('error', 42), hex('error', 26, 4), hex('error', 64, 2)]).toEqual(['01', '03 03', '45', 'c6 33 64 63', '82 9a'])
  })
})

describe('sequences and captures of module 4', () => {
  const last = (id: string, o: Record<string, string>) => SEQUENCES[id].build(o).flatMap((s) => s.state ?? []).at(-1)![1]
  it('count round trips and late files', () => {
    expect([last('quic', { how: 'tcp' }), last('quic', { how: 'quic' }), last('quic', { how: 'zero' })]).toEqual(['3', '2', '1'])
    const late = (over: string) => SEQUENCES.hol.build({ over }).at(-1)!.label.split(', ').length; expect([late('tcp'), late('quic')]).toEqual([3, 1])
    const acks = SEQUENCES.reliability.build({ loss: '2' }).filter((s) => s.label === 'ACK 1001'); expect(acks).toHaveLength(4)
  })
  it('the slow report: server time, duplicates, repetition', () => {
    const p = CAPTURES.slow.packets; expect(Number(p[5].time) - Number(p[4].time)).toBeCloseTo(2.87, 2); expect(p[13].info).toContain('Retransmission'); expect(p.filter((x) => x.info.includes('Dup ACK')).map((x) => x.no)).toEqual([9, 11, 13])
  })
  it('the terminal produces the stated messages', () => {
    const run = (c: string) => exec(new Net(PRESETS.services()), 'PC1', c).out.join('\n')
    expect(run('curl http://10.50.0.2:8080')).toMatch(/refused/); expect(run('curl http://10.50.0.77')).toMatch(/timed out/); expect(run('curl http://wrong.netlab.test')).toMatch(/Could not resolve host/)
    const web = (c: string) => exec(new Net(PRESETS.internet()), 'PC1', c).out.join('\n'); expect(web('curl http://198.51.100.7')).toContain('200 OK'); expect(web('nslookup www.example.test')).toContain('198.51.100.7')
  })
})
