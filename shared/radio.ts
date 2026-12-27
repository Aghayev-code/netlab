/** Radio arithmetic for teaching: free-space loss, wall losses, noise floor, data rate from SNR, and shared airtime. */
export const BANDS = { '2.4': 2437, '5': 5500, '6': 6200 } as const
export type Band = keyof typeof BANDS
/** Path-loss exponents: how fast the signal fades with distance. */
export const ENVIRONMENTS: Record<string, { label: string; n: number }> = { free: { label: 'Line of sight outdoors', n: 2 }, hall: { label: 'Open hall', n: 2.4 }, office: { label: 'Furnished office', n: 3 } }
/** Typical losses per obstacle in dB for 2.4, 5 and 6 GHz. Real values vary; a survey replaces them. */
export const WALLS: Record<string, { label: string; loss: [number, number, number] }> = {
  plaster: { label: 'Plasterboard wall', loss: [3, 4, 5] }, glass: { label: 'Plain glass', loss: [2, 3, 3] }, brick: { label: 'Brick wall', loss: [6, 10, 12] },
  concrete: { label: 'Concrete wall or ceiling', loss: [13, 20, 23] }, coated: { label: 'Coated insulating glass', loss: [20, 26, 28] }, metal: { label: 'Metal door or shelf', loss: [15, 22, 25] },
}
/** Wi-Fi 6, 20 MHz, one spatial stream: required SNR in dB and data rate in Mbit/s. */
export const MCS: [number, number][] = [[5, 8.6], [8, 17.2], [11, 25.8], [14, 34.4], [18, 51.6], [22, 68.8], [24, 77.4], [26, 86], [30, 103.2], [32, 114.7], [35, 129], [37, 143.4]]
export const WIDTH_FACTOR: Record<number, number> = { 20: 1, 40: 2, 80: 4.19, 160: 8.38 }

export interface LinkInput { band: Band; distance: number; tx: number; gainTx: number; gainRx: number; env: string; walls: Record<string, number>; width: number }
export const pathLoss = (mhz: number, metres: number, n = 2) => 20 * Math.log10(mhz) - 27.55 + 10 * n * Math.log10(metres)
export const noiseFloor = (widthMhz: number) => -174 + 10 * Math.log10(widthMhz * 1e6) + 7
export function linkBudget(x: LinkInput) {
  const path = pathLoss(BANDS[x.band], x.distance, ENVIRONMENTS[x.env].n), b = Object.keys(BANDS).sort().indexOf(x.band)
  const walls = Object.entries(x.walls).reduce((a, [k, n]) => a + n * WALLS[k].loss[b], 0)
  const rssi = x.tx + x.gainTx - path - walls + x.gainRx, noise = noiseFloor(x.width), snr = rssi - noise
  const mcs = MCS.findLastIndex(([need]) => snr >= need)
  return { path, walls, rssi, noise, snr, mcs, rate: mcs < 0 ? 0 : MCS[mcs][1] * WIDTH_FACTOR[x.width] }
}

/** Fixed cost of one transmission in microseconds: waiting, preamble and acknowledgement. */
export const TURN_OVERHEAD = 100
export interface AirtimeRow { rate: number; micros: number; share: number; mbps: number }
/** Every client always has data. "turns": each gets equally many transmissions; "time": each gets equally much airtime. */
export function airtime(rates: number[], frames: number, mode: 'turns' | 'time'): { rows: AirtimeRow[]; total: number } {
  const bits = 12000 * frames, micros = rates.map((r) => TURN_OVERHEAD + bits / r), round = micros.reduce((a, b) => a + b, 0)
  const rows = rates.map((rate, i) => { const share = mode === 'turns' ? micros[i] / round : 1 / rates.length; return { rate, micros: micros[i], share, mbps: (share * bits) / micros[i] } })
  return { rows, total: rows.reduce((a, r) => a + r.mbps, 0) }
}
