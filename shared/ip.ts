/** IPv4 arithmetic. Addresses are unsigned 32-bit numbers internally. */
export function parseIp(s: string | undefined | null): number | null {
  if (!s) return null
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(s.trim())
  if (!m) return null
  const o = m.slice(1).map(Number)
  if (o.some((x) => x > 255)) return null
  return ((o[0] << 24) | (o[1] << 16) | (o[2] << 8) | o[3]) >>> 0
}
export const fmtIp = (n: number) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.')
export const maskOf = (prefix: number) => (prefix <= 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0)
export const networkOf = (ip: number, prefix: number) => (ip & maskOf(prefix)) >>> 0
export const broadcastOf = (ip: number, prefix: number) => (networkOf(ip, prefix) | (~maskOf(prefix) >>> 0)) >>> 0
export const sameSubnet = (a: number, b: number, prefix: number) => networkOf(a, prefix) === networkOf(b, prefix)

/** 255.255.255.0 → 24; null when the ones are not contiguous. */
export function maskToPrefix(mask: string): number | null {
  const n = parseIp(mask)
  if (n === null) return null
  for (let p = 0; p <= 32; p++) if (maskOf(p) === n) return p
  return null
}
export function parseCidr(s: string): { ip: number; prefix: number } | null {
  const [a, b] = s.trim().split('/')
  const ip = parseIp(a)
  if (ip === null || b === undefined || !/^\d{1,2}$/.test(b) || +b > 32) return null
  return { ip, prefix: +b }
}
/** Why an address cannot belong to one device in this subnet; null when it can. A /31 and a /32 have no reserved addresses. */
export function notAHost(ip: number, prefix: number): 'network' | 'broadcast' | 'range' | null {
  if (ip >>> 24 === 0 || ip >>> 24 === 127 || ip >>> 24 >= 224) return 'range'
  return prefix >= 31 || prefix < 1 ? null : ip === networkOf(ip, prefix) ? 'network' : ip === broadcastOf(ip, prefix) ? 'broadcast' : null
}
export const toBinary = (ip: number) => ip.toString(2).padStart(32, '0')
export const dottedBinary = (ip: number) => toBinary(ip).match(/.{8}/g)!.join('.')

export interface SubnetInfo {
  ip: string; prefix: number; mask: string; wildcard: string; network: string; broadcast: string
  first: string; last: string; usable: number; total: number; blockSize: number; scope: string
}
export function subnetInfo(ip: number, prefix: number): SubnetInfo {
  const net = networkOf(ip, prefix), bc = broadcastOf(ip, prefix), total = 2 ** (32 - prefix)
  // RFC 3021: both addresses of a /31 are usable on point-to-point links; a /32 is a single host route.
  const usable = prefix === 32 ? 1 : prefix === 31 ? 2 : total - 2
  const partial = prefix % 8 === 0 ? 8 : prefix % 8
  return {
    ip: fmtIp(ip), prefix, mask: fmtIp(maskOf(prefix)), wildcard: fmtIp(~maskOf(prefix) >>> 0),
    network: fmtIp(net), broadcast: fmtIp(bc),
    first: fmtIp(prefix >= 31 ? net : net + 1), last: fmtIp(prefix >= 31 ? bc : bc - 1),
    usable, total, blockSize: 2 ** (8 - partial), scope: scopeOf(ip),
  }
}
export function scopeOf(ip: number): string {
  const within = (cidr: string) => { const c = parseCidr(cidr)!; return sameSubnet(ip, c.ip, c.prefix) }
  if (['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16'].some(within)) return 'Private (RFC 1918)'
  if (within('127.0.0.0/8')) return 'Loopback'
  if (within('169.254.0.0/16')) return 'Link-local (APIPA)'
  if (within('100.64.0.0/10')) return 'Shared address space (CGNAT)'
  if (['192.0.2.0/24', '198.51.100.0/24', '203.0.113.0/24'].some(within)) return 'Documentation'
  if (within('224.0.0.0/4')) return 'Multicast'
  if (within('240.0.0.0/4') || within('0.0.0.0/8')) return 'Reserved'
  return 'Public'
}
export function splitSubnet(ip: number, prefix: number, newPrefix: number, limit = 64): SubnetInfo[] {
  const out: SubnetInfo[] = [], base = networkOf(ip, prefix), size = 2 ** (32 - newPrefix)
  const count = Math.min(2 ** (newPrefix - prefix), limit)
  for (let i = 0; i < count; i++) out.push(subnetInfo(base + i * size, newPrefix))
  return out
}
export interface VlsmRow { name: string; hosts: number; subnet: SubnetInfo }
/** Largest requirement first, each placed on the next address aligned to its own size. */
export function planVlsm(ip: number, prefix: number, needs: { name: string; hosts: number }[]): { rows: VlsmRow[]; error?: string } {
  const end = broadcastOf(ip, prefix)
  let next = networkOf(ip, prefix)
  const rows: VlsmRow[] = []
  for (const n of [...needs].sort((a, b) => b.hosts - a.hosts)) {
    let p = 30
    while (p > 0 && 2 ** (32 - p) - 2 < n.hosts) p--
    const size = 2 ** (32 - p)
    if (p < prefix || next + size - 1 > end) return { rows, error: `${n.name} needs ${n.hosts} hosts, but not enough space is left in the block.` }
    rows.push({ ...n, subnet: subnetInfo(next, p) })
    next += size
  }
  return { rows }
}
