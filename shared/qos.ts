/** Packet-level queue simulation for one outgoing line. Senders keep a fixed rate (they do not slow down like TCP). */
export const CLASSES = ['voice', 'video', 'web', 'backup'] as const
export type QClass = (typeof CLASSES)[number]
export type Scheduler = 'fifo' | 'priority' | 'llq'
export const SIZE: Record<QClass, number> = { voice: 200, video: 1200, web: 1000, backup: 1500 } // bytes per packet
export interface QInput { line: number; load: Record<QClass, number>; scheduler: Scheduler; buffer: number } // Mbit/s, Mbit/s, ms
export interface QResult { sent: number; loss: number; delay: number; p95: number; rate: number }
const WEIGHT: Record<QClass, number> = { voice: 1, video: 4, web: 4, backup: 1 }
export const VOICE_LIMIT = 0.33 // share of the line that the strict-priority queue may use under LLQ

export function simulate({ line, load, scheduler, buffer }: QInput, seconds = 20): Record<QClass, QResult> {
  let seed = 11; const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647 }
  type P = { c: QClass; at: number; bits: number }
  const arrivals: P[] = []
  for (const c of CLASSES) { const bits = SIZE[c] * 8, gap = bits / (load[c] * 1e6); if (load[c] > 0) for (let t = rnd() * gap; t < seconds; t += gap * (c === 'voice' ? 1 : -Math.log(1 - rnd() * 0.999))) arrivals.push({ c, at: t, bits }) }
  arrivals.sort((a, b) => a.at - b.at)
  const rate = line * 1e6, limit = (rate * buffer) / 1000, names = scheduler === 'fifo' ? ['all'] : scheduler === 'priority' ? ['voice', 'video', 'web', 'backup'] : ['voice', 'video', 'web', 'backup']
  const q: Record<string, P[]> = Object.fromEntries(names.map((n) => [n, []])), fill: Record<string, number> = Object.fromEntries(names.map((n) => [n, 0])), key = (c: QClass) => (scheduler === 'fifo' ? 'all' : c)
  const out = Object.fromEntries(CLASSES.map((c) => [c, { sent: 0, lost: 0, waits: [] as number[], bits: 0 }])) as Record<QClass, { sent: number; lost: number; waits: number[]; bits: number }>
  const share = Object.fromEntries(names.map((n) => [n, scheduler === 'fifo' ? limit : limit / 2])), deficit: Record<string, number> = { video: 0, web: 0, backup: 0 }
  let bucket = 0, last = 0, turn = 0, now = 0, i = 0
  const bulk = ['video', 'web', 'backup'] as const, admit = (p: P) => {
    const o = out[p.c]; o.sent++
    if (scheduler === 'llq' && p.c === 'voice') { bucket = Math.min(rate * VOICE_LIMIT * 0.02, bucket + (p.at - last) * rate * VOICE_LIMIT); last = p.at; if (bucket < p.bits) { o.lost++; return } bucket -= p.bits }
    const k = key(p.c); if (fill[k] + p.bits > share[k]) { o.lost++; return } q[k].push(p); fill[k] += p.bits
  }
  bucket = rate * VOICE_LIMIT * 0.02
  const pick = (): string | null => {
    if (scheduler === 'fifo') return q.all.length ? 'all' : null
    if (scheduler === 'priority') return names.find((n) => q[n].length) ?? null
    if (q.voice.length) return 'voice'
    if (!bulk.some((n) => q[n].length)) return null
    for (;;) { const n = bulk[turn % 3]; if (!q[n].length) deficit[n] = 0; else if (deficit[n] >= q[n][0].bits) { deficit[n] -= q[n][0].bits; return n } else { deficit[n] += WEIGHT[n] * 12000; if (deficit[n] >= q[n][0].bits) { deficit[n] -= q[n][0].bits; return n } } turn++ }
  }
  while (i < arrivals.length || names.some((n) => q[n].length)) {
    while (i < arrivals.length && arrivals[i].at <= now) admit(arrivals[i++])
    const k = pick()
    if (!k) { if (i >= arrivals.length) break; now = arrivals[i].at; continue }
    const p = q[k].shift()!; fill[k] -= p.bits; now += p.bits / rate
    const o = out[p.c]; o.waits.push(now - p.at); if (now <= seconds) o.bits += p.bits
    if (scheduler === 'llq' && k !== 'voice' && (!q[k].length || deficit[k] < q[k][0].bits)) turn++
  }
  return Object.fromEntries(CLASSES.map((c) => { const o = out[c], w = o.waits.sort((a, b) => a - b); return [c, { sent: o.sent, loss: o.sent ? o.lost / o.sent : 0, delay: w.length ? (w.reduce((a, b) => a + b, 0) / w.length) * 1000 : 0, p95: w.length ? w[Math.ceil(w.length * 0.95) - 1] * 1000 : 0, rate: o.bits / seconds / 1e6 }] })) as Record<QClass, QResult>
}
