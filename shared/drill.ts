/** Generated subnetting tasks. Pure and seedable so the answers can be tested. */
import { fmtIp, networkOf, subnetInfo } from './ip.ts'
export interface DrillTask { text: string; answer: string; tip: string }
export const DRILLS: Record<string, string> = { network: 'Network address', broadcast: 'Broadcast address', hosts: 'Usable hosts', last: 'Last host', mask: 'Subnet mask', fit: 'Smallest subnet', wildcard: 'Wildcard mask' }
export function drillTask(kind: string, rnd: () => number, min = 25, max = 30): DrillTask {
  const kinds = Object.keys(DRILLS), k = kind === 'mixed' ? kinds[Math.floor(rnd() * kinds.length)] : kind, pick = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1))
  const prefix = pick(min, max), ip = networkOf((((pick(0, 2) === 0 ? 10 : pick(1, 1) && 172) << 24) >>> 0) + (pick(16, 31) << 16) + (pick(0, 255) << 8) + pick(1, 254), 32), s = subnetInfo(ip, prefix), step = 2 ** ((32 - prefix) % 8 || 8), oct = Math.ceil(prefix / 8)
  const tip = `Block size ${step} in octet ${oct}: the network is ${s.network}, the next one starts ${step} higher.`
  const a = `${fmtIp(ip)}/${prefix}`
  switch (k) {
    case 'network': return { text: `Network address of ${a}`, answer: s.network, tip }
    case 'broadcast': return { text: `Broadcast address of ${a}`, answer: s.broadcast, tip }
    case 'last': return { text: `Last usable host of ${a}`, answer: s.last, tip }
    case 'hosts': return { text: `Usable hosts in a /${prefix}`, answer: String(s.usable), tip: `${32 - prefix} host bits: 2^${32 - prefix} − 2.` }
    case 'mask': return { text: `Subnet mask for /${prefix}`, answer: s.mask, tip: `256 − ${step} = ${256 - step} in octet ${oct}.` }
    case 'wildcard': return { text: `Wildcard mask for /${prefix}`, answer: s.wildcard, tip: `${step} − 1 = ${step - 1} in octet ${oct}, 255 after it.` }
    default: { const cap = 2 ** (32 - prefix) - 2, low = prefix < 30 ? 2 ** (31 - prefix) - 1 : 1, n = pick(low, cap); return { text: `Smallest subnet for ${n} hosts, as a prefix`, answer: `/${prefix}`, tip: `2^${32 - prefix} − 2 = ${cap} is the first capacity of at least ${n}.` } }
  }
}
export const sameAnswer = (a: string, b: string) => a.trim().replace(/^\//, '').replace(/\s|,/g, '') === b.replace(/^\//, '')
