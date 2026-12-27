import { describe, expect, it } from 'vitest'
import { fabric } from '../shared/fabric.ts'
import { FLOW_START, forward, GOALS, parseFlows } from '../shared/flowtable.ts'
import { simulate } from '../shared/qos.ts'
const load = { voice: 1, video: 3, web: 3, backup: 6 }
describe('queues', () => {
  it('one queue hurts voice, priority and LLQ protect it', () => {
    const f = simulate({ line: 10, load, scheduler: 'fifo', buffer: 200 }), p = simulate({ line: 10, load, scheduler: 'priority', buffer: 200 }), l = simulate({ line: 10, load, scheduler: 'llq', buffer: 200 })
    expect(f.voice.delay).toBeGreaterThan(150); expect(f.voice.loss).toBeGreaterThan(0.01); for (const r of [p, l]) { expect(r.voice.p95).toBeLessThan(5); expect(r.voice.loss).toBe(0) }
    const rate = (r: typeof f) => r.voice.rate + r.video.rate + r.web.rate + r.backup.rate; for (const r of [f, p, l]) { expect(rate(r)).toBeGreaterThan(9.6); expect(rate(r)).toBeLessThan(10.05) }
    expect(l.video.loss).toBe(0); expect(l.backup.loss).toBeGreaterThan(0.3)
  })
  it('strict priority starves the others, LLQ limits voice', () => {
    const x = { ...load, voice: 9 }; expect(simulate({ line: 10, load: x, scheduler: 'priority', buffer: 200 }).backup.rate).toBeLessThan(0.1)
    const l = simulate({ line: 10, load: x, scheduler: 'llq', buffer: 200 }); expect(l.voice.rate).toBeLessThan(3.4); expect(l.video.rate).toBeGreaterThan(2.7)
  })
  it('an unloaded line only costs the sending time', () => { const r = simulate({ line: 10, load: { voice: 1, video: 0, web: 0, backup: 0 }, scheduler: 'fifo', buffer: 200 }); expect(r.voice.delay).toBeCloseTo(0.16, 2); expect(r.voice.loss).toBe(0) })
})
it('sizes a leaf-spine fabric', () => {
  const x = { servers: 1200, dual: true, serverSpeed: 25, leafPorts: 48, uplinks: 4, uplinkSpeed: 100, spinePorts: 64 }, r = fabric(x)
  expect(r).toMatchObject({ leaves: 50, spines: 4, links: 200, ratio: 3, ratioDown: 4, fits: true, spare: 0, maxServers: 1536 }); expect(fabric({ ...x, spinePorts: 32 }).fits).toBe(false); expect(fabric({ ...x, servers: 1210 }).leaves).toBe(52); expect(fabric({ ...x, uplinks: 6 }).ratio).toBe(2)
})
describe('flow tables', () => {
  const met = (t: string) => { const p = parseFlows(t); expect(p.errors).toEqual([]); return GOALS.map((g) => g.ok(p.rules)) }
  it('starts unsolved and is solved by the rules in the lesson', () => {
    expect(met(FLOW_START)).toEqual([true, false, false, false, false, true])
    expect(met(`${FLOW_START}\ns2 priority=10 dst=10.0.0.1 out=2\ns1 priority=10 dst=10.0.0.3 out=2\ns2 priority=10 dst=10.0.0.3 out=3\ns3 priority=10 dst=10.0.0.1 out=2\ns2 priority=100 src=10.0.0.2 dst=10.0.0.3 proto=tcp dport=23 drop`)).toEqual(Array(6).fill(true))
  })
  it('detects loops, priorities and mistakes', () => {
    expect(forward(parseFlows('s1 out=2\ns2 out=2').rules, { src: 'H1', dst: 'H2', proto: 'icmp' }).why).toContain('circles')
    expect(forward(parseFlows('s1 priority=1 out=3\ns1 priority=5 drop').rules, { src: 'H1', dst: 'H2', proto: 'icmp' }).used).toEqual([2])
    expect(parseFlows('s9 out=1\ns1 out=4\ns1 dst=10.0.0.1\ns1 dport=80 out=1\ns1 foo out=1').errors.map((e) => e.line)).toEqual([1, 2, 3, 4, 5])
  })
})
