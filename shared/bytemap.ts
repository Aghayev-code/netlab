/** Says for every byte of a small packet what it means. Source of the byte explorer and of the reading exercises in module 4. */
import { cat, d, enc, ip, sum, w, Wire, type Host } from './samples.ts'

export interface ByteField { at: number; len: number; layer: 'eth' | 'ip' | 'l4' | 'data'; name: string; value: string }
const H = (n: number, l = 2) => n.toString(16).padStart(l, '0'), u16 = (b: Uint8Array, o: number) => (b[o] << 8) | b[o + 1], u32 = (b: Uint8Array, o: number) => u16(b, o) * 65536 + u16(b, o + 2)
const ETHER: Record<number, string> = { 0x0800: 'IPv4', 0x0806: 'ARP', 0x86dd: 'IPv6' }, PROTO: Record<number, string> = { 1: 'ICMP', 6: 'TCP', 17: 'UDP' }, FL = ['FIN', 'SYN', 'RST', 'PSH', 'ACK', 'URG', 'ECE', 'CWR']
export function bytemap(b: Uint8Array): ByteField[] {
  const out: ByteField[] = [], add = (layer: ByteField['layer'], at: number, len: number, name: string, value: string) => out.push({ at, len, layer, name, value }), m = (o: number) => [...b.slice(o, o + 6)].map((x) => H(x)).join(':'), a = (o: number) => b.slice(o, o + 4).join('.')
  add('eth', 0, 6, 'Destination MAC', m(0)); add('eth', 6, 6, 'Source MAC', m(6)); add('eth', 12, 2, 'EtherType', `0x${H(u16(b, 12), 4)} = ${ETHER[u16(b, 12)] ?? '?'}`)
  const i = 14, hl = (b[i] & 15) * 4, f = u16(b, i + 6), total = u16(b, i + 2), p = b[i + 9]
  add('ip', i, 1, 'Version and header length', `${b[i] >> 4} and ${b[i] & 15} × 4 = ${hl} bytes`); add('ip', i + 1, 1, 'DSCP and ECN', `${b[i + 1] >> 2} and ${b[i + 1] & 3}`); add('ip', i + 2, 2, 'Total length', `${total} bytes`); add('ip', i + 4, 2, 'Identification', `0x${H(u16(b, i + 4), 4)}`)
  add('ip', i + 6, 2, 'Flags and fragment offset', f & 0x4000 ? 'Don’t fragment' : f & 0x2000 ? `More fragments, offset ${(f & 0x1fff) * 8}` : `offset ${(f & 0x1fff) * 8}`); add('ip', i + 8, 1, 'TTL', String(b[i + 8])); add('ip', i + 9, 1, 'Protocol', `${p} = ${PROTO[p] ?? '?'}`); add('ip', i + 10, 2, 'Header checksum', `0x${H(u16(b, i + 10), 4)}`); add('ip', i + 12, 4, 'Source address', a(i + 12)); add('ip', i + 16, 4, 'Destination address', a(i + 16))
  const t = i + hl, end = i + total; let data = end
  if (p === 6) {
    const th = (b[t + 12] >> 4) * 4; data = t + th
    add('l4', t, 2, 'Source port', String(u16(b, t))); add('l4', t + 2, 2, 'Destination port', String(u16(b, t + 2))); add('l4', t + 4, 4, 'Sequence number', String(u32(b, t + 4))); add('l4', t + 8, 4, 'Acknowledgement number', String(u32(b, t + 8))); add('l4', t + 12, 1, 'Data offset', `${b[t + 12] >> 4} × 4 = ${th} bytes`)
    add('l4', t + 13, 1, 'Flags', FL.filter((_, k) => b[t + 13] & (1 << k)).join(', ') || 'none'); add('l4', t + 14, 2, 'Window', String(u16(b, t + 14))); add('l4', t + 16, 2, 'Checksum', `0x${H(u16(b, t + 16), 4)}`); add('l4', t + 18, 2, 'Urgent pointer', String(u16(b, t + 18)))
    for (let o = t + 20; o < data;) {
      const k = b[o], n = k < 2 ? 1 : b[o + 1]
      add('l4', o, n, ['Option: end of list', 'Option: padding (NOP)', 'Option: maximum segment size', 'Option: window scale', 'Option: SACK permitted', 'Option: SACK', '', '', 'Option: timestamps'][k] || `Option ${k}`, k === 2 ? `${u16(b, o + 2)} bytes` : k === 3 ? `${b[o + 2]}, so × ${2 ** b[o + 2]}` : k === 8 ? `value ${u32(b, o + 2)}, echo ${u32(b, o + 6)}` : k === 4 ? 'yes' : '–'); o += n
    }
  } else if (p === 17) { data = t + 8; add('l4', t, 2, 'Source port', String(u16(b, t))); add('l4', t + 2, 2, 'Destination port', String(u16(b, t + 2))); add('l4', t + 4, 2, 'Length', `${u16(b, t + 4)} bytes`); add('l4', t + 6, 2, 'Checksum', `0x${H(u16(b, t + 6), 4)}`) }
  else if (p === 1) { data = t + 8; add('l4', t, 1, 'ICMP type', String(b[t])); add('l4', t + 1, 1, 'ICMP code', String(b[t + 1])); add('l4', t + 2, 2, 'Checksum', `0x${H(u16(b, t + 2), 4)}`); add('l4', t + 4, 4, 'Identifier and sequence, or unused', `0x${H(u32(b, t + 4), 8)}`) }
  if (data < end) add('data', data, end - data, 'Data', `${end - data} bytes`)
  return out
}
const PC: Host = { ip: '192.168.1.10', mac: '02:00:5E:00:00:0A', ttl: 128 }, GW: Host = { ip: '192.168.1.1', mac: '02:00:5E:00:00:01', ttl: 64 }, SRV: Host = { ip: '198.51.100.25', mac: GW.mac, ttl: 57 }
const make = (f: (x: Wire) => unknown) => { const x = new Wire(); f(x); return x.frames[0].data }
/** A SYN with the options that today's systems send. */
function syn(): Uint8Array {
  const o = [2, 4, 5, 0xb4, 4, 2, 8, 10, 0, 0x12, 0xd6, 0x87, 0, 0, 0, 0, 1, 3, 3, 7], seg = cat(w(51514), w(443), d(0x2f3a1c00), d(0), [(5 + o.length / 4) << 4, 2], w(64240), [0, 0, 0, 0], o), ps = cat(ip(PC.ip), ip(SRV.ip), [0, 6], w(seg.length), seg); seg.set(w(sum(ps)), 16)
  return make((x) => x.ip({ ...PC, ttl: 64 }, SRV, 6, seg, 0))
}
export const BYTE_SAMPLES: Record<string, { title: string; make: () => Uint8Array }> = {
  syn: { title: 'Packet A', make: syn },
  query: { title: 'Packet B', make: () => make((x) => x.dns(true, PC, GW, 50123, 0x4a1c, 'www.example.test', null)) },
  error: { title: 'Packet C', make: () => make((x) => { const orig = new Wire(); orig.udp({ ...PC, ttl: 121 }, 50200, { ...SRV, ip: '198.51.100.99' }, 33434, enc('probe')); x.icmp({ ...SRV, ip: '198.51.100.99' }, PC, 3, 3, cat([0, 0, 0, 0], orig.frames[0].data.slice(14, 14 + 28))) }) },
  reset: { title: 'Packet D', make: () => make((x) => x.tcp({ ...PC, ip: '192.168.1.20', mac: '02:00:5E:00:00:14', ttl: 64 }, 8443, PC, 51920, 20, 0, 0x2f3a1c01)) },
}
