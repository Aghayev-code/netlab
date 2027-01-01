/** Monitoring figures: average against percentile, what a probe misses, error budget, where a probe stands, three slow transfers, where a host loses packets. */
import { TRANSFERS } from './transfer-samples.ts'

// ---- a share of requests is slow
export function mix(slowPercent: number, fast: number, slow: number, perPage: number) {
  const s = slowPercent / 100, at = (p: number) => (1 - s >= p - 1e-9 ? fast : slow)
  return { mean: fast * (1 - s) + slow * s, median: at(0.5), p95: at(0.95), p99: at(0.99), pages: 1 - (1 - s) ** perPage }
}

// ---- a test every `every` seconds, alarm after `fails` failed tests in a row; the outage begins `offset` seconds after a test
export interface Watch { tests: { at: number; ok: boolean }[]; alarm: number | null; seen: number; chance: number; from: number; to: number }
export function watch(every: number, fails: number, lasts: number, offset: number, span = 600): Watch {
  const from = Math.floor(60 / every + 1e-9) * every + offset, to = from + lasts, tests: Watch['tests'] = []
  let row = 0, alarm: number | null = null, seen = 0
  for (let t = 0; t <= span; t += every) { const ok = !(t >= from && t < to); tests.push({ at: t, ok }); row = ok ? 0 : row + 1; if (!ok) seen++; if (row === fails && alarm === null) alarm = t }
  // Chance over all possible beginnings that `fails` tests fall into the outage.
  return { tests, alarm, seen, from, to, chance: Math.max(0, Math.min(1, (lasts - (fails - 1) * every) / every)) }
}

// ---- service level: what 30 days allow, and how fast an error rate uses it up
export const DAYS = 30
export function budget(target: number, errors: number) {
  const allowed = 100 - target, burn = errors / allowed
  return { minutes: DAYS * 1440 * (allowed / 100), burn, empty: burn > 0 ? (DAYS * 24) / burn : Infinity, hour: (burn / (DAYS * 24)) * 100, call: burn >= 14.4, ticket: burn >= 1 && burn < 14.4 }
}

// ---- which fault does which test see?
export const FAULTS = ['none', 'dead', 'cert', 'database', 'basket', 'oldname', 'line', 'script'] as const, TESTS = ['ping', 'port', 'page', 'text', 'journey'] as const, PLACES = ['inside', 'outside', 'browser'] as const
export type Fault = (typeof FAULTS)[number]; export type TestKind = (typeof TESTS)[number]; export type Place = (typeof PLACES)[number]
/** The weakest test that notices the fault, seen from inside the company and from outside. `browser` = a real browser outside that runs scripts. */
const FIRST: Record<Exclude<Fault, 'none'>, [inside: TestKind | null, outside: TestKind | null]> = {
  dead: ['ping', 'ping'], cert: ['page', 'page'], database: ['text', 'text'], basket: ['journey', 'journey'], oldname: [null, 'ping'], line: [null, 'ping'], script: [null, null],
}
export function notices(f: Fault, t: TestKind, p: Place): boolean {
  if (f === 'none') return false
  if (f === 'script') return p === 'browser' && t === 'journey'
  const first = FIRST[f][p === 'inside' ? 0 : 1]
  return first !== null && TESTS.indexOf(t) >= TESTS.indexOf(first)
}

// ---- three recorded transfers
export type Slow = 'loss' | 'reader' | 'server'
export interface Seg { t: number; up: boolean; flags: number; seq: number; ack: number; win: number; len: number; sack: [number, number][]; again: boolean }
const n36 = (s: string) => parseInt(s, 36)
export function segments(k: Slow): Seg[] {
  let t = 0, high = 1; const scale = { up: 0, down: 10 } // from the window scale option of both SYN segments: the slow reader uses 0
  return TRANSFERS[k].split(' ').map((r) => {
    const up = r[0] === '>', [d, f, seq, ack, win, len, sack] = r.slice(1).split(','), flags = n36(f), s = up && k !== 'reader' ? 10 : up ? scale.up : scale.down
    t += n36(d) / 1e6; const q = n36(seq), l = n36(len), again = !up && l > 0 && q < high
    if (!up && l) high = Math.max(high, q + l)
    return { t, up, flags, seq: q, ack: n36(ack), win: n36(win) << (flags & 2 ? 0 : s), len: l, sack: sack ? sack.split('.').map((x) => x.split('-').map(n36) as [number, number]) : [], again }
  })
}
export function judge(k: Slow) {
  const s = segments(k), data = s.filter((x) => !x.up && x.len), req = s.find((x) => x.up && x.len)!; let pause = 0, acked = 1, high = 1, flight = 0
  for (let i = 1; i < data.length; i++) pause = Math.max(pause, data[i].t - data[i - 1].t)
  for (const x of s) { if (x.up) acked = Math.max(acked, x.ack); else if (x.len) { high = Math.max(high, x.seq + x.len); flight = Math.max(flight, high - acked) } }
  return { seconds: s.at(-1)!.t, rtt: (s[2].t - s[1].t) * 1000, first: data[0].t - req.t, again: data.filter((x) => x.again).length, sent: data.length, zero: s.filter((x) => x.up && x.flags === 16 && x.win === 0).length, pause, flight }
}

// ---- the packet reached the machine; which counter of the machine knows more?
export const STATIONS = ['nic', 'backlog', 'filter', 'listen', 'buffer', 'app'] as const
export type Station = (typeof STATIONS)[number]
/** Counters before and after one minute of complaints, by station: [command, counter, before, after]. */
export const COUNTERS: [Station, string, string][] = [['nic', 'ethtool -S eth0', 'rx_missed_errors'], ['backlog', 'cat /proc/net/softnet_stat', 'dropped'], ['filter', 'nft list ruleset', 'counter … drop'], ['listen', 'nstat -az', 'TcpExtListenOverflows'], ['buffer', 'nstat -az', 'UdpRcvbufErrors'], ['app', 'ss -ltn', 'Recv-Q']]
export const HOSTCASES: { at: Station; before: number[]; after: number[] }[] = [
  { at: 'listen', before: [0, 0, 118, 40, 0, 0], after: [0, 0, 121, 2264, 0, 129] }, { at: 'buffer', before: [0, 0, 90, 3, 1200, 0], after: [0, 0, 92, 3, 48210, 0] },
  { at: 'filter', before: [0, 0, 300, 0, 0, 0], after: [0, 0, 912, 0, 0, 0] }, { at: 'nic', before: [15, 0, 41, 0, 2, 0], after: [88214, 0, 42, 0, 2, 0] },
]
/** The station whose counter rose the most. */
export const culprit = (c: (typeof HOSTCASES)[number]): Station => STATIONS[c.after.slice(0, 5).map((a, i) => a - c.before[i]).reduce((best, x, i, l) => (x > l[best] ? i : best), 0)]
