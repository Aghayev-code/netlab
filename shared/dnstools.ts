/** Models behind the figures of module 14: a DNS message byte by byte, the way down a delegated tree, the chain of trust, answers that are too large for UDP, and serial numbers. */
import { cat, d, enc, ip, w } from './samples.ts'

// ---- the message
export type Part = 'header' | 'question' | 'answer' | 'authority' | 'additional'
export interface MsgField { at: number; len: number; part: Part; name: string; value: string }
export const TYPES: Record<number, string> = { 1: 'A', 2: 'NS', 5: 'CNAME', 6: 'SOA', 15: 'MX', 16: 'TXT', 28: 'AAAA', 41: 'OPT' }
export const RCODES = ['NOERROR', 'FORMERR', 'SERVFAIL', 'NXDOMAIN', 'NOTIMP', 'REFUSED']
/** Flag bits of the header, from left to right. */
export const FLAGS = [['QR', 0x8000], ['AA', 0x0400], ['TC', 0x0200], ['RD', 0x0100], ['RA', 0x0080], ['AD', 0x0020], ['CD', 0x0010]] as const
export type FlagName = (typeof FLAGS)[number][0]
const labels = (n: string) => cat(...n.split('.').map((l) => cat([l.length], enc(l))), [0]), at = (o: number) => [0xc0 | (o >> 8), o & 255]
export const rr = (name: Uint8Array | number[], type: number, ttl: number, data: Uint8Array | number[], cls = 1) => cat(name, w(type), w(cls), d(ttl), w(data.length), data)
export const opt = (size: number, dnssec = false) => rr([0], 41, dnssec ? 0x8000 : 0, [], size)
export const message = (id: number, flags: number, name: string, type: number, an: Uint8Array[] = [], ns: Uint8Array[] = [], ar: Uint8Array[] = []) => cat(w(id), w(flags), w(1), w(an.length), w(ns.length), w(ar.length), labels(name), w(type), w(1), ...an, ...ns, ...ar)
const Q = 'www.bakery.test', text = (c: string) => cat([200], enc(c.repeat(200)))
export const MESSAGES: Record<string, () => Uint8Array> = {
  query: () => message(0x4a1c, 0x0100, Q, 1, [], [], [opt(1232)]),
  answer: () => message(0x4a1c, 0x8180, Q, 1, [rr(at(12), 5, 3600, at(16)), rr(at(16), 1, 3600, ip('203.0.113.10'))], [], [opt(1232)]),
  nx: () => message(0x4a1d, 0x8183, 'wwww.bakery.test', 1, [], [rr(at(17), 6, 300, cat([3], enc('ns1'), at(17), [5], enc('admin'), at(17), d(2026050401), d(7200), d(900), d(1209600), d(300)))]),
  referral: () => message(0x4a1e, 0x8000, Q, 1, [], [rr(at(16), 2, 3600, cat([3], enc('ns1'), at(16)))], [rr(at(45), 1, 3600, ip('203.0.113.53'))]),
  cut: () => message(0x4a1f, 0x8700, 'big.bakery.test', 16),
}
export function parseMsg(b: Uint8Array) {
  const u16 = (o: number) => (b[o] << 8) | b[o + 1], u32 = (o: number) => u16(o) * 65536 + u16(o + 2), out: MsgField[] = [], add = (part: Part, o: number, len: number, name: string, value: string) => out.push({ at: o, len, part, name, value })
  const name = (o: number): [string, number] => {
    const l: string[] = []; let p = o, end = -1
    for (let k = 0; k < 20; k++) { const n = b[p]; if (n >= 0xc0) { if (end < 0) end = p + 2; p = ((n & 63) << 8) | b[p + 1]; continue } if (!n) { if (end < 0) end = p + 1; break } l.push(String.fromCharCode(...b.slice(p + 1, p + 1 + n))); p += n + 1 }
    return [`${l.join('.')}.`, end]
  }
  const fl = u16(2), flags = Object.fromEntries(FLAGS.map(([n, m]) => [n, !!(fl & m)])) as Record<FlagName, boolean>, counts = [4, 6, 8, 10].map(u16), rcode = RCODES[fl & 15] ?? String(fl & 15)
  add('header', 0, 2, 'ID', `0x${u16(0).toString(16)}`); add('header', 2, 2, 'Flags', [...FLAGS.filter(([n]) => flags[n]).map(([n]) => n), rcode].join(' '))
  ;['Questions', 'Answers', 'Authority records', 'Additional records'].forEach((n, i) => add('header', 4 + 2 * i, 2, n, String(counts[i])))
  let p = 12; const [q, e] = name(p); add('question', p, e - p, 'Name', q); add('question', e, 2, 'Type', TYPES[u16(e)]); add('question', e + 2, 2, 'Class', 'IN'); p = e + 4
  const question = `${q} ${TYPES[u16(e)]}`, rows: { part: Part; text: string }[] = []
  ;(['answer', 'authority', 'additional'] as const).forEach((part, i) => {
    for (let k = 0; k < counts[i + 1]; k++) {
      const [n, o] = name(p), t = u16(o), len = u16(o + 8), v = o + 10
      if (t === 41) { add(part, p, 1, 'Name', '.'); add(part, o, 2, 'Type', 'OPT (EDNS)'); add(part, o + 2, 2, 'Largest UDP answer', `${u16(o + 2)} bytes`); add(part, o + 4, 4, 'Extended flags', u32(o + 4) & 0x8000 ? 'DO' : 'none'); add(part, o + 8, 2, 'Data length', `${len} bytes`); p = v + len; rows.push({ part, text: `EDNS, udp ${u16(o + 2)}` }); continue }
      let data = '…'
      if (t === 1) data = b.slice(v, v + 4).join('.'); else if (t === 5 || t === 2) data = name(v)[0]
      else if (t === 6) { const [m, a] = name(v), [r, z] = name(a); data = [m, r, ...[0, 4, 8, 12, 16].map((x) => u32(z + x))].join(' ') }
      add(part, p, o - p, 'Name', b[p] >= 0xc0 ? `${n} (pointer to byte ${((b[p] & 63) << 8) | b[p + 1]})` : n); add(part, o, 2, 'Type', TYPES[t]); add(part, o + 2, 2, 'Class', 'IN'); add(part, o + 4, 4, 'TTL', `${u32(o + 4)} s`); add(part, o + 8, 2, 'Data length', `${len} bytes`); add(part, v, len, 'Data', data)
      rows.push({ part, text: `${n} ${u32(o + 4)} ${TYPES[t]} ${data}` }); p = v + len
    }
  })
  return { fields: out, flags, counts, rcode, question, rows, size: b.length }
}
export const textAnswer = (strings: string[]) => strings.map((c) => rr(at(12), 16, 3600, text(c)))

// ---- answers that do not fit
export interface Big { size: number; client: number; server: number; frag: boolean; tcp: boolean }
export function transport(x: Big): { how: 'udp' | 'fragments' | 'tcp' | 'lost-fragments' | 'lost-tcp'; limit: number; works: boolean } {
  const limit = Math.min(x.client || 512, x.client ? x.server : 512)
  if (x.size <= limit) { const how = x.size + 28 <= 1500 ? 'udp' : x.frag ? 'fragments' : 'lost-fragments'; return { how, limit, works: how !== 'lost-fragments' } }
  return x.tcp ? { how: 'tcp', limit, works: true } : { how: 'lost-tcp', limit, works: false }
}

// ---- down the delegated tree
export interface Tree { glue: 'right' | 'old' | 'none'; serves: boolean; second: boolean }
export type Ask = 'root' | 'tld' | 'ns1' | 'ns2'
export interface Hop { ask: Ask; got: 'refer' | 'glue' | 'noglue' | 'answer' | 'silent' | 'refused' | 'unknown' }
export function descend(t: Tree): { hops: Hop[]; ok: boolean; slow: boolean } {
  const hops: Hop[] = [{ ask: 'root', got: 'refer' }, { ask: 'tld', got: t.glue === 'none' ? 'noglue' : 'glue' }]
  const ns1: Hop = { ask: 'ns1', got: t.glue === 'none' ? 'unknown' : t.glue === 'old' ? 'silent' : t.serves ? 'answer' : 'refused' }
  hops.push(ns1); if (ns1.got === 'answer') return { hops, ok: true, slow: false }
  if (t.second) { hops.push({ ask: 'ns2', got: 'answer' }); return { hops, ok: true, slow: ns1.got === 'silent' } }
  return { hops, ok: false, slow: ns1.got === 'silent' }
}

// ---- the chain of trust
export interface Chain { ds: 'right' | 'wrong' | 'none'; sig: 'valid' | 'expired' | 'none'; forged: boolean; check: boolean }
export type Verdict = 'secure' | 'insecure' | 'bogus' | 'unchecked'
export function validate(c: Chain): { verdict: Verdict; address: string | null; at: 'ds' | 'sig' | 'data' | null } {
  const address = c.forged ? '198.51.100.66' : '203.0.113.10'
  if (!c.check) return { verdict: 'unchecked', address, at: null }
  if (c.ds === 'none') return { verdict: 'insecure', address, at: null }
  const at = c.ds === 'wrong' ? 'ds' : c.sig !== 'valid' ? 'sig' : c.forged ? 'data' : null
  return at ? { verdict: 'bogus', address: null, at } : { verdict: 'secure', address, at }
}

// ---- serial numbers wrap round (RFC 1982)
export const SERIAL = 2 ** 32, HALF = 2 ** 31
/** Is `next` newer than `have`? At exactly half the circle, the order is undefined. */
export function serial(have: number, next: number): 'same' | 'newer' | 'older' | 'undefined' {
  const x = (((next - have) % SERIAL) + SERIAL) % SERIAL
  return x === 0 ? 'same' : x < HALF ? 'newer' : x === HALF ? 'undefined' : 'older'
}
/** The detour for going back to a smaller number: first as far forward as allowed, then to the target. */
export const detour = (have: number) => (have + HALF - 1) % SERIAL
