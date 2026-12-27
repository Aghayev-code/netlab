/** Load curves and SNMP counters for the monitoring tools. All curves are generated and repeatable. */
export const STEP = 0.1, SECONDS = 300
export const LOADS: Record<string, { title: string; note: string }> = {
  burst: { title: 'Short bursts', note: 'A 1 Gbit/s uplink. Users report brief dropouts in calls; the five-minute graph looks harmless.' },
  busy: { title: 'Steadily busy', note: 'A 1 Gbit/s uplink in the afternoon.' },
  backup: { title: 'A backup job', note: 'A 1 Gbit/s uplink at night: one minute of copying.' },
}
/** Load in percent, one value per 100 ms. */
export function loadSeries(id: string): number[] {
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  return Array.from({ length: SECONDS / STEP }, (_, i) => {
    const t = i * STEP, noise = rnd()
    if (id === 'burst') return t % 25 >= 12 && t % 25 < 12.4 - 1e-9 ? 100 : 10 + noise * 12
    if (id === 'busy') return Math.min(100, 74 + 9 * Math.sin(t / 23) + noise * 14)
    return t >= 120 && t < 180 ? 90 + noise * 6 : 2 + noise * 5
  })
}
export function averages(series: number[], window: number): number[] {
  const n = Math.max(1, Math.round(window / STEP)), out: number[] = []
  for (let i = 0; i < series.length; i += n) { const part = series.slice(i, i + n); out.push(part.reduce((a, b) => a + b, 0) / part.length) }
  return out
}
/** Nearest-rank percentile. */
export const percentile = (values: number[], p: number) => { const s = [...values].sort((a, b) => a - b); return s[Math.max(0, Math.ceil((p / 100) * s.length) - 1)] }

export interface CounterResult { octets: bigint; wrapped: boolean; bps: number; load: number; wrapSeconds: number; ambiguous: boolean }
/** Rate from two readings of an octet counter. A smaller second value is read as exactly one wrap. */
export function counterRate(first: bigint, second: bigint, bits: 32 | 64, seconds: number, mbit: number): CounterResult {
  const size = 1n << BigInt(bits), wrapped = second < first, octets = wrapped ? size - first + second : second - first, bps = Number(octets) * 8 / seconds, wrapSeconds = Number(size) * 8 / (mbit * 1e6)
  return { octets, wrapped, bps, load: bps / (mbit * 1e4), wrapSeconds, ambiguous: wrapSeconds < seconds }
}
