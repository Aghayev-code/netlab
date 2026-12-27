/** IPv6 text and type helpers. Addresses are eight 16-bit groups. */
export function parse6(s: string): number[] | null {
  const t = s.trim().toLowerCase(), halves = t.split('::')
  if (!t || halves.length > 2 || /[^0-9a-f:]/.test(t)) return null
  const part = (x: string) => (x === '' ? [] : x.split(':'))
  const a = part(halves[0]), b = halves.length === 2 ? part(halves[1]) : []
  if ([...a, ...b].some((g) => !/^[0-9a-f]{1,4}$/.test(g))) return null
  if (halves.length === 1 ? a.length !== 8 : a.length + b.length > 7) return null
  return [...a, ...Array(8 - a.length - b.length).fill('0'), ...b].map((g) => parseInt(g, 16))
}
export const full6 = (g: number[]) => g.map((x) => x.toString(16).padStart(4, '0')).join(':')
/** Canonical form of RFC 5952: no leading zeros, the longest run of zero groups (two or more, first on a tie) becomes "::". */
export function short6(g: number[]): string {
  let at = -1, len = 1
  for (let i = 0; i < 8; i++) { let n = 0; while (i + n < 8 && g[i + n] === 0) n++; if (n > len) { at = i; len = n } }
  const h = g.map((x) => x.toString(16))
  return at < 0 ? h.join(':') : `${h.slice(0, at).join(':')}::${h.slice(at + len).join(':')}`
}
export const network6 = (g: number[], prefix: number) => g.map((x, i) => { const bits = Math.max(0, Math.min(16, prefix - i * 16)); return x & ((0xffff << (16 - bits)) & 0xffff) })
export function type6(g: number[]): string {
  const z = (n: number) => g.slice(0, n).every((x) => x === 0)
  if (z(8)) return 'Unspecified'
  if (z(7) && g[7] === 1) return 'Loopback'
  if ((g[0] & 0xff00) === 0xff00) return g[5] === 1 && g[6] >> 8 === 0xff && g[0] === 0xff02 ? 'Solicited-node multicast' : `Multicast, ${({ 1: 'interface', 2: 'link', 5: 'site', 8: 'organisation', 14: 'global' } as Record<number, string>)[g[0] & 15] ?? 'other'} scope`
  if ((g[0] & 0xffc0) === 0xfe80) return 'Link-local unicast'
  if ((g[0] & 0xfe00) === 0xfc00) return 'Unique local unicast'
  if (g[0] === 0x2001 && g[1] === 0xdb8) return 'Documentation'
  if ((g[0] & 0xe000) === 0x2000) return 'Global unicast'
  return 'Reserved'
}
export const solicited6 = (g: number[]) => short6([0xff02, 0, 0, 0, 0, 1, 0xff00 | (g[6] & 0xff), g[7]])
/** Modified EUI-64: insert FF:FE and flip the universal/local bit. */
export function eui64(mac: string): number[] | null {
  const m = mac.trim().split(/[:-]/)
  if (m.length !== 6 || m.some((x) => !/^[0-9a-f]{2}$/i.test(x))) return null
  const b = m.map((x) => parseInt(x, 16)); b[0] ^= 2
  return [(b[0] << 8) | b[1], (b[2] << 8) | 0xff, (0xfe << 8) | b[3], (b[4] << 8) | b[5]]
}
