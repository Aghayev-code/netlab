/** Teaching model of a TCP sender's congestion window, one value per round trip (RFC 5681 Reno, RFC 9438 CUBIC). */
export const MSS = 1460
export type Algo = 'reno' | 'cubic'
export type Event = 'none' | 'loss' | 'timeout'
export interface CwndInput { line: number; rtt: number; buffer: number; algo: Algo; event: Event; rounds?: number } // Mbit/s, ms, queue as a share of the BDP in %
export interface CwndPoint { t: number; cwnd: number; phase: 'slow' | 'avoid'; lost: boolean }
export interface CwndResult { points: CwndPoint[]; bdp: number; limit: number; rate: number; losses: number }

/** How many full segments are on the way when the line is just full. */
export const bdpSegments = (line: number, rtt: number) => (line * 1000 * rtt) / 8 / MSS
export function cwnd({ line, rtt, buffer, algo, event, rounds = 150 }: CwndInput): CwndResult {
  const bdp = Math.max(2, bdpSegments(line, rtt)), limit = bdp * (1 + buffer / 100), s = rtt / 1000, C = 0.4, beta = algo === 'cubic' ? 0.7 : 0.5, points: CwndPoint[] = []
  let w = 10, ssthresh = Infinity, max = 0, epoch = 0, start = 0, sent = 0, losses = 0
  for (let i = 0; i < rounds; i++) {
    const phase = w < ssthresh ? 'slow' as const : 'avoid' as const, forced = event !== 'none' && i === Math.floor(rounds / 2), lost = forced || w > limit
    points.push({ t: i * s, cwnd: w, phase, lost }); sent += Math.min(w, bdp)
    if (lost) {
      losses++; max = Math.min(w, limit); ssthresh = Math.max(2, max * beta); w = forced && event === 'timeout' ? 1 : ssthresh; start = w; epoch = i + 1
    } else if (phase === 'slow') { w = Math.min(w * 2, ssthresh); if (w >= ssthresh) { start = w; epoch = i + 1 } }
    else if (algo === 'reno') w += 1
    else { const t = (i + 1 - epoch) * s, k = Math.cbrt(Math.max(0, max - start) / C); w = Math.max(w, C * (t - k) ** 3 + max, start + 0.53 * (i + 1 - epoch)) }
  }
  return { points, bdp, limit, rate: sent / (bdp * rounds), losses }
}
/** RFC 6298: smoothed RTT, its variation, and the retransmission timer, for a list of measured round trips in ms. `min` is the lower limit: 1000 in the RFC, 200 in Linux. */
export function rto(samples: number[], min = 1000) {
  let srtt = 0, rttvar = 0
  return samples.map((r, i) => { if (!i) { srtt = r; rttvar = r / 2 } else { rttvar = 0.75 * rttvar + 0.25 * Math.abs(srtt - r); srtt = 0.875 * srtt + 0.125 * r } return { rtt: r, srtt, rttvar, rto: Math.max(min, srtt + 4 * rttvar) } })
}

/** Teaching model of the receive window: one sender, one line, one receive buffer, and a program that empties it. */
export interface SlidingInput { line: number; rtt: number; buffer: number; read: number; pause: boolean } // Mbit/s, ms, bytes, Mbit/s; `pause`: the program stops reading for a while
/** Positions in the stream of bytes at the receiver (`read`, `arrived`) and at the sender (`acked`, `sent`, `edge`: last byte it may send). */
export interface SlidingPoint { t: number; read: number; arrived: number; acked: number; sent: number; edge: number; window: number }
export interface SlidingResult { points: SlidingPoint[]; rate: number; zero: number; limit: 'line' | 'window' | 'program' }
const PER_RTT = 40, ROUNDS = 20
export function sliding({ line, rtt, buffer, read, pause }: SlidingInput): SlidingResult {
  const dt = rtt / 1000 / PER_RTT, half = PER_RTT / 2, n = ROUNDS * PER_RTT, perTick = (mbit: number) => (mbit * 1e6 * dt) / 8, points: SlidingPoint[] = [], told: number[] = []
  let got = 0, arrived = 0, sent = 0, edge = buffer, closed = false, zero = 0
  for (let i = 0; i <= n; i++) {
    const stop = pause && i >= n * 0.3 && i < n * 0.6
    arrived = points[i - half]?.sent ?? 0
    if (!stop) got = Math.min(arrived, got + perTick(read))
    const free = buffer - (arrived - got)
    // Once the window is shut, the receiver waits for a worthwhile amount of room before it reports any (RFC 9293, 3.8.6.2.2).
    if (closed ? free >= buffer / 2 : free >= MSS) { closed = false; edge = Math.max(edge, got + buffer) } else if (!closed) { closed = true; zero++ }
    told.push(edge)
    const known = told[i - half] ?? buffer
    sent = Math.max(sent, Math.min(known, sent + perTick(line)))
    points.push({ t: i * dt, read: got, arrived, acked: points[i - half]?.arrived ?? 0, sent, edge: known, window: closed ? 0 : edge - arrived })
  }
  const a = points[n / 4 * 1], b = points[n], rate = ((b.arrived - a.arrived) * 8) / (b.t - a.t) / 1e6, most = (buffer * 8) / (rtt / 1000) / 1e6
  return { points, rate, zero, limit: pause || read < Math.min(line, most) ? 'program' : most < line ? 'window' : 'line' }
}
