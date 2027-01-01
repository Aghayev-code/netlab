/** Small models behind the Ethernet figures. */

/** Every byte a frame costs on the wire. `seen`: what a capture on the receiver shows. */
export interface WirePart { id: 'pre' | 'head' | 'tag' | 'data' | 'pad' | 'fcs' | 'gap'; bytes: number; seen: boolean }
export function frameOnWire(payload: number, tag: boolean, bitrate: number) {
  const pad = Math.max(0, (tag ? 42 : 46) - payload) // the tag counts towards the minimum of 64 bytes
  const parts: WirePart[] = ([['pre', 8, false], ['head', 14, true], ['tag', tag ? 4 : 0, true], ['data', payload, true], ['pad', pad, true], ['fcs', 4, false], ['gap', 12, false]] as const).map(([id, bytes, seen]) => ({ id, bytes, seen })).filter((p) => p.bytes > 0)
  const wire = parts.reduce((n, p) => n + p.bytes, 0), frame = wire - 20
  return { parts, wire, frame, fps: Math.floor(bitrate / (wire * 8)), share: payload / wire, giant: payload > 1500 }
}

/** IEEE 802.3 power classes: what the switch port provides and what is guaranteed at the device. */
export const POE_CLASSES = [[1, 4, 3.84], [2, 7, 6.49], [3, 15.4, 12.95], [4, 30, 25.5], [5, 45, 40], [6, 60, 51], [7, 75, 62], [8, 90, 71.3]] as const
export const POE_DEVICES = { phone: { cls: 2, watts: 6 }, camera: { cls: 3, watts: 11 }, ap: { cls: 4, watts: 22 } } as const
export type PoeKind = keyof typeof POE_DEVICES
/** Ports are served in order until the budget is spent. `lldp`: devices report their real demand, so less is reserved than the class allows. */
export function poeBudget(o: { budget: number; phone: number; camera: number; ap: number; lldp: boolean; apFirst: boolean }) {
  const order: PoeKind[] = o.apFirst ? ['ap', 'camera', 'phone'] : ['phone', 'camera', 'ap'], got = { phone: 0, camera: 0, ap: 0 }, need = (k: PoeKind) => (o.lldp ? POE_DEVICES[k].watts : POE_CLASSES[POE_DEVICES[k].cls - 1][1])
  let reserved = 0, used = 0, full = false
  for (const k of order) for (let n = 0; n < o[k]; n++) { if (full || reserved + need(k) > o.budget + 1e-9) { full = true; break } reserved += need(k); used += POE_DEVICES[k].watts; got[k]++ }
  const wanted = order.reduce((s, k) => s + o[k] * need(k), 0), dark = order.reduce((s, k) => s + o[k] - got[k], 0)
  return { got, reserved: +reserved.toFixed(1), used, wanted: +wanted.toFixed(1), dark }
}
/** Heat in the cable: current through two pairs of 100 m, 12.5 ohm for the loop (802.3at, 50 V at the switch). */
export const cableLoss = (watts: number, metres = 100, volts = 50) => (watts / volts) ** 2 * 12.5 * (metres / 100)

/** Load on the ports of a switch with two multicast streams. Memberships expire after 2 × 125 s + 10 s without a query (RFC 2236). */
export const IGMP_TIMEOUT = 260
export interface SnoopState { snooping: boolean; querier: boolean; minute: number; tv1: string; tv2: string }
export function snoopLoad(s: SnoopState, mbit = 8) {
  const alive = s.querier || s.minute * 60 < IGMP_TIMEOUT, want = { tv1: s.tv1, tv2: s.tv2 }
  const load = (w: string) => (!s.snooping ? 2 * mbit : alive && w !== 'none' ? mbit : 0)
  return { alive, ports: [{ id: 'tv1', group: want.tv1, mbit: load(want.tv1) }, { id: 'tv2', group: want.tv2, mbit: load(want.tv2) }, { id: 'pc', group: 'none', mbit: load('none') }, { id: 'till', group: 'none', mbit: load('none') }] }
}

/** Two readings of six ports, one hour apart. */
export interface Reading { frames: number; crc: number; giants: number; late: number; drops: number }
export const PORTS: { id: string; mode: string; able: string; first: Reading; second: Reading }[] = [
  { id: 'Gi1/0/1', mode: 'Full-duplex, 1000Mb/s, auto', able: '10/100/1000', first: { frames: 38204511902, crc: 5120, giants: 0, late: 0, drops: 0 }, second: { frames: 38216640117, crc: 5120, giants: 0, late: 0, drops: 0 } },
  { id: 'Gi1/0/2', mode: 'Full-duplex, 1000Mb/s, auto', able: '10/100/1000', first: { frames: 61220381, crc: 1204, giants: 0, late: 0, drops: 0 }, second: { frames: 70835112, crc: 49316, giants: 0, late: 0, drops: 0 } },
  { id: 'Gi1/0/3', mode: 'Half-duplex, 100Mb/s, auto', able: '10/100/1000', first: { frames: 9110274, crc: 0, giants: 0, late: 88, drops: 0 }, second: { frames: 9402118, crc: 0, giants: 0, late: 1929, drops: 0 } },
  { id: 'Gi1/0/4', mode: 'Full-duplex, 1000Mb/s, auto', able: '10/100/1000', first: { frames: 804119230, crc: 0, giants: 0, late: 0, drops: 12044 }, second: { frames: 861530077, crc: 0, giants: 0, late: 0, drops: 73190 } },
  { id: 'Gi1/0/5', mode: 'Full-duplex, 1000Mb/s, auto', able: '10/100/1000', first: { frames: 22071345, crc: 0, giants: 310, late: 0, drops: 0 }, second: { frames: 22416008, crc: 0, giants: 4460, late: 0, drops: 0 } },
  { id: 'Gi1/0/6', mode: 'Full-duplex, 100Mb/s, auto', able: '10/100/1000', first: { frames: 15002240, crc: 0, giants: 0, late: 0, drops: 0 }, second: { frames: 15590631, crc: 0, giants: 0, late: 0, drops: 0 } },
]
export const perMillion = (p: (typeof PORTS)[number], k: 'crc' | 'giants' | 'late' | 'drops') => { const f = p.second.frames - p.first.frames; return f ? ((p.second[k] - p.first[k]) / f) * 1e6 : 0 }
