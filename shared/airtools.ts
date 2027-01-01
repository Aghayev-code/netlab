/** Logic behind the figures of the module Wireless Networking. Values are for teaching; a survey replaces them. */
import { pathLoss } from './radio.ts'

/** One transmission with all its parts, in microseconds (802.11 at 5 GHz, average random wait). */
export interface Frame { rate: number; bytes: number; frames: number; protect: boolean }
export type Part = 'wait' | 'ask' | 'preamble' | 'data' | 'ack'
export function frameTime(f: Frame): { parts: [Part, number][]; total: number; mbps: number; useful: number } {
  const SIFS = 16, CTRL = 30, bits = f.bytes * 8 * f.frames, data = bits / f.rate
  const parts: [Part, number][] = [['wait', 34 + 67], ...(f.protect ? [['ask', 2 * (CTRL + SIFS)] as [Part, number]] : []), ['preamble', 40], ['data', data], ['ack', SIFS + CTRL]]
  const total = parts.reduce((a, [, t]) => a + t, 0)
  return { parts, total, mbps: bits / total, useful: data / total }
}

/** Which addresses does a data frame carry? A to C, seen on the three possible ways. */
export type Way = 'up' | 'down' | 'mesh'
export type Who = 'laptop' | 'ap' | 'ap2' | 'server'
export const fourAddr = (w: Way): { ds: string; a: [Who, Who, Who, Who | null]; wire: [Who, Who] } =>
  w === 'up' ? { ds: '10', a: ['ap', 'laptop', 'server', null], wire: ['server', 'laptop'] }
    : w === 'down' ? { ds: '01', a: ['laptop', 'ap', 'server', null], wire: ['laptop', 'server'] }
      : { ds: '11', a: ['ap2', 'ap', 'server', 'laptop'], wire: ['server', 'laptop'] }

/** A phone walks along a corridor from AP1 to AP2 (5 GHz, furnished rooms, antenna gain 3 dBi). */
export const LIMIT = -70, BETTER = 8, VOICE = -67
export interface Walk { power: number; gap: number; k: boolean; r: boolean }
export const level = (power: number, metres: number) => power + 3 - pathLoss(5500, Math.max(1, metres), 3)
export function walk(w: Walk): { change: number | null; before: number; after: number; worst: number; pause: number; hole: number } {
  let change: number | null = null, hole = 0
  for (let x = 0; x <= w.gap; x += 0.5) {
    const a = level(w.power, x), b = level(w.power, w.gap - x)
    if (change === null && a < LIMIT && b >= a + BETTER) change = x
    if ((change === null ? a : b) < VOICE) hole += 0.5
  }
  const end = change ?? w.gap
  return { change, before: level(w.power, end), after: level(w.power, w.gap - end), worst: level(w.power, w.gap / 2), pause: (w.k ? 60 : 900) + (w.r ? 20 : 560), hole }
}

/** Channels of the 6 GHz band. */
export const SIX = { eu: 24, us: 59 } as const
export type Region = keyof typeof SIX
/** Channel numbers 1, 5, 9 …; every fourth is a preferred scanning channel. */
export function six(region: Region, width: number): { channels: number[]; psc: number[]; blocks: number; width: number } {
  const channels = Array.from({ length: SIX[region] }, (_, i) => 1 + 4 * i), per = width / 20
  return { channels, psc: channels.filter((c) => (c - 5) % 16 === 0), blocks: Math.floor(SIX[region] / per), width }
}

/** Does a laptop give away its login? Outcomes were tried out with eapol_test against FreeRADIUS. */
export interface Eap { method: 'peap' | 'tls'; ca: 'none' | 'public' | 'own'; name: boolean; server: 'real' | 'selfsigned' | 'bought' }
export type EapEnd = 'in' | 'stop-ca' | 'stop-name' | 'hash' | 'lured'
/** The real server has a certificate of the company's own CA; “bought” is a stranger with a valid public certificate for a name of their own. */
export function eapCheck(e: Eap): EapEnd {
  if (e.server === 'real') return e.ca === 'public' ? 'stop-ca' : 'in'
  const trusted = e.ca === 'none' || (e.ca === 'public' && e.server === 'bought')
  if (!trusted) return 'stop-ca'
  if (e.name && e.ca !== 'none') return 'stop-name'
  return e.method === 'peap' ? 'hash' : 'lured'
}

/** 2.4 GHz: what occupies the three channels, and how much of it does a Wi-Fi scanner see? */
export type Noise = 'neighbour' | 'microwave' | 'camera' | 'bluetooth'
export const BUSY: Record<Noise, { load: [number, number, number]; wifi: boolean }> = {
  neighbour: { load: [45, 0, 0], wifi: true }, microwave: { load: [0, 35, 50], wifi: false }, camera: { load: [0, 0, 100], wifi: false }, bluetooth: { load: [4, 4, 4], wifi: false },
}
export const CH = [1, 6, 11] as const
export function spectrum(on: Noise[]): { busy: number[]; seen: number[]; best: number; fooled: boolean } {
  const sum = (xs: Noise[]) => CH.map((_, i) => Math.round(100 * (1 - xs.reduce((free, n) => free * (1 - BUSY[n].load[i] / 100), 1))))
  const busy = sum(on), seen = sum(on.filter((n) => BUSY[n].wifi)), least = (v: number[]) => v.indexOf(Math.min(...v)), worst = Math.max(...busy.filter((_, i) => seen[i] === Math.min(...seen)))
  return { busy, seen, best: CH[least(busy)], fooled: worst - Math.min(...busy) >= 30 }
}

/** A floor of 60 × 20 m: rooms of 6 × 8 m on both sides of a corridor; five access points in the corridor or ten in every second room. */
export const FLOOR = { w: 60, h: 20, top: 8, bottom: 12, room: 6, between: 8 } as const
export interface Plan { place: 'corridor' | 'rooms'; power: number; channels: 'same' | 'two' | 'five'; /** Loss in dB between room and corridor; between two rooms it is always 8 dB. */ wall: number }
export const places = (p: Plan['place']): [number, number][] => p === 'corridor' ? [6, 18, 30, 42, 54].map((x) => [x, 10]) : Array.from({ length: 10 }, (_, k) => [3 + 6 * k, k % 2 ? 16 : 4])
/** Walls on the straight line between two points: [to the corridor, between rooms]. */
export function wallsBetween([x1, y1]: [number, number], [x2, y2]: [number, number]): [number, number] {
  let hall = 0, room = 0
  for (const y of [FLOOR.top, FLOOR.bottom]) if ((y1 - y) * (y2 - y) < 0) hall++
  for (let x = FLOOR.room; x < FLOOR.w; x += FLOOR.room) if ((x1 - x) * (x2 - x) < 0) { const y = y1 + ((x - x1) / (x2 - x1)) * (y2 - y1); if (y < FLOOR.top || y > FLOOR.bottom) room++ }
  return [hall, room]
}
export function signalAt(power: number, a: [number, number], b: [number, number], wall: number): number {
  const [hall, room] = wallsBetween(a, b)
  return power + 3 - pathLoss(5500, Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1], 1.5)), 2) - wall * hall - FLOOR.between * room
}
export const channelOf = (p: Plan['channels'], i: number) => (p === 'same' ? 36 : p === 'two' ? [36, 44][i % 2] : [36, 44, 100, 108, 132][i % 5])
export interface Cell { x: number; y: number; best: number; ap: number; second: number; rivals: number }
/** The percentages refer to the rooms, not to the corridor. */
export function floor(p: Plan): { cells: Cell[]; voice: number; second: number; sharing: number; hear: number } {
  const aps = places(p.place), cells: Cell[] = []
  for (let y = 1; y < FLOOR.h; y += 2) for (let x = 1; x < FLOOR.w; x += 2) {
    const s = aps.map((a, i) => ({ i, v: signalAt(p.power, a, [x, y], p.wall) })).sort((a, b) => b.v - a.v)
    cells.push({ x, y, best: s[0].v, ap: s[0].i, second: s[1].v, rivals: s.slice(1).filter((o) => o.v >= -82 && channelOf(p.channels, o.i) === channelOf(p.channels, s[0].i)).length })
  }
  const rooms = cells.filter((c) => c.y < FLOOR.top || c.y > FLOOR.bottom), share = (f: (c: Cell) => boolean) => Math.round((100 * rooms.filter(f).length) / rooms.length)
  const hear = Math.max(...aps.map((a, i) => aps.filter((b, k) => k !== i && channelOf(p.channels, k) === channelOf(p.channels, i) && signalAt(p.power, a, b, p.wall) >= -82).length))
  return { cells, voice: share((c) => c.best >= VOICE), second: share((c) => c.second >= -75), sharing: share((c) => c.rivals > 0), hear }
}

/** LoRa: time on the air in milliseconds (125 kHz, coding rate 4/5, explicit header, preamble of 8 symbols). `bytes` is the whole LoRaWAN frame, 13 bytes more than the data. */
export function loraMs(sf: number, bytes: number): number {
  const symbol = 2 ** sf / 125, slow = sf >= 11 ? 1 : 0, n = 8 + Math.max(0, Math.ceil((8 * bytes - 4 * sf + 28 + 16) / (4 * (sf - 2 * slow))) * 5)
  return (12.25 + n) * symbol
}
/** Messages per hour that a limit of 1 % of the time permits. */
export const perHour = (ms: number) => Math.floor(36_000 / ms)
