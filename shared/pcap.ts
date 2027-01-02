/** Reads pcap and pcapng files (in the browser, nothing is uploaded) and writes pcap files for practice. */
import type { CapLayer, CapPacket, Capture } from './capture-types.ts'

export const MAX_BYTES = 30_000_000, MAX_PACKETS = 5000
export class CaptureError extends Error {}
export interface Frame { time: number; data: Uint8Array; len: number; link: number }

const hex = (n: number, w = 2) => n.toString(16).padStart(w, '0'), ascii = (b: Uint8Array) => { let s = ''; for (const c of b) s += c >= 32 && c < 127 ? String.fromCharCode(c) : c === 10 ? '\n' : c === 13 ? '' : '.'; return s }
const u16 = (b: Uint8Array, o: number) => (b[o] << 8) | b[o + 1], u32 = (b: Uint8Array, o: number) => ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0
const mac = (b: Uint8Array, o: number) => Array.from(b.subarray(o, o + 6), (x) => hex(x).toUpperCase()).join(':'), ip4 = (b: Uint8Array, o: number) => Array.from(b.subarray(o, o + 4)).join('.')
export function ip6(b: Uint8Array, o: number): string {
  const g = Array.from({ length: 8 }, (_, i) => u16(b, o + i * 2)); let best = [0, 0]
  for (let i = 0; i < 8; i++) { let n = 0; while (i + n < 8 && g[i + n] === 0) n++; if (n > best[1]) best = [i, n] }
  return best[1] < 2 ? g.map((x) => x.toString(16)).join(':') : `${g.slice(0, best[0]).map((x) => x.toString(16)).join(':')}::${g.slice(best[0] + best[1]).map((x) => x.toString(16)).join(':')}`
}

// ---- file formats
export function readFrames(file: Uint8Array): { frames: Frame[]; more: boolean; damaged: boolean } {
  if (file.length > MAX_BYTES) throw new CaptureError(`The file is larger than ${MAX_BYTES / 1e6} MB. Save a part of it first, for example with a display filter.`)
  if (file.length < 24) throw new CaptureError('This is not a capture file: it is too short.')
  const v = new DataView(file.buffer, file.byteOffset, file.byteLength), magic = v.getUint32(0), frames: Frame[] = []
  let more = false, damaged = false
  if (magic === 0x0a0d0d0a) {
    let o = 0, le = true, ifs: { link: number; tick: number }[] = []
    while (o + 12 <= file.length) {
      const type = v.getUint32(o, le)
      if (v.getUint32(o) === 0x0a0d0d0a) { le = v.getUint32(o + 8) === 0x4d3c2b1a; ifs = [] }
      const size = v.getUint32(o + 4, le)
      if (size < 12 || size % 4 || o + size > file.length) { damaged = true; break }
      if (frames.length >= MAX_PACKETS) { more = true; break }
      if (type === 1 && size >= 20) {
        let tick = 1e-6
        for (let p = o + 16; p + 4 <= o + size - 4;) { const code = v.getUint16(p, le), n = v.getUint16(p + 2, le); if (code === 0) break; if (code === 9 && n >= 1) { const r = file[p + 4]; tick = r & 0x80 ? 2 ** -(r & 0x7f) : 10 ** -r } p += 4 + ((n + 3) & ~3) }
        ifs.push({ link: v.getUint16(o + 8, le), tick })
      } else if (type === 6 && size >= 32) {
        const f = ifs[v.getUint32(o + 8, le)], cap = v.getUint32(o + 20, le)
        if (!f || cap > size - 32) { damaged = true; break }
        frames.push({ time: (v.getUint32(o + 12, le) * 2 ** 32 + v.getUint32(o + 16, le)) * f.tick, data: file.subarray(o + 28, o + 28 + cap), len: v.getUint32(o + 24, le), link: f.link })
      } else if (type === 3 && size >= 16 && ifs[0]) { const len = v.getUint32(o + 8, le); frames.push({ time: frames.at(-1)?.time ?? 0, data: file.subarray(o + 12, o + 12 + Math.min(len, size - 16)), len, link: ifs[0].link }) }
      o += size
    }
    return { frames, more, damaged }
  }
  const kinds: Record<number, [boolean, number]> = { 0xa1b2c3d4: [false, 1e-6], 0xd4c3b2a1: [true, 1e-6], 0xa1b23c4d: [false, 1e-9], 0x4d3cb2a1: [true, 1e-9] }, k = kinds[magic]
  if (!k) throw new CaptureError('This is not a pcap or pcapng file. In Wireshark, choose File › Save As and one of these two formats.')
  const [le, tick] = k, link = v.getUint32(20, le) & 0xffff
  for (let o = 24; o < file.length;) {
    if (frames.length >= MAX_PACKETS) { more = true; break }
    if (o + 16 > file.length) { damaged = true; break }
    const cap = v.getUint32(o + 8, le)
    if (o + 16 + cap > file.length) { damaged = true; break }
    frames.push({ time: v.getUint32(o, le) + v.getUint32(o + 4, le) * tick, data: file.subarray(o + 16, o + 16 + cap), len: v.getUint32(o + 12, le), link }); o += 16 + cap
  }
  return { frames, more, damaged }
}
export function writePcap(frames: { time: number; data: Uint8Array; len?: number }[], start = 1_772_526_600, link = 1): Uint8Array {
  const out = new Uint8Array(24 + frames.reduce((n, f) => n + 16 + f.data.length, 0)), v = new DataView(out.buffer)
  v.setUint32(0, 0xa1b2c3d4, false); v.setUint16(4, 2); v.setUint16(6, 4); v.setUint32(16, 65535); v.setUint32(20, link)
  let o = 24
  for (const f of frames) { const us = Math.round(f.time * 1e6); v.setUint32(o, start + Math.floor(us / 1e6)); v.setUint32(o + 4, us % 1e6); v.setUint32(o + 8, f.data.length); v.setUint32(o + 12, Math.max(f.len ?? 0, f.data.length)); out.set(f.data, o + 16); o += 16 + f.data.length }
  return out
}

// ---- dissection
interface Out { src: string; dst: string; proto: string; info: string; layers: CapLayer[]; tags: Record<string, string>; data?: Uint8Array; seg?: { seq: number; ack: number; win: number; len: number; flags: number } }
const FLAGS: [number, string][] = [[2, 'SYN'], [1, 'FIN'], [4, 'RST'], [8, 'PSH'], [16, 'ACK'], [32, 'URG']]
const QTYPE: Record<number, string> = { 1: 'A', 2: 'NS', 5: 'CNAME', 6: 'SOA', 12: 'PTR', 15: 'MX', 16: 'TXT', 28: 'AAAA', 33: 'SRV', 65: 'HTTPS' }, RCODE = ['No error', 'Format error', 'Server failure', 'No such name', 'Not implemented', 'Refused']
const need = (b: Uint8Array, n: number) => { if (b.length < n) throw new RangeError('cut off') }

function dnsName(b: Uint8Array, o: number): [string, number] {
  const parts: string[] = []; let end = -1
  for (let hops = 0; hops < 40; hops++) {
    need(b, o + 1); const n = b[o]
    if (n === 0) return [parts.join('.') || '<root>', end < 0 ? o + 1 : end]
    if ((n & 0xc0) === 0xc0) { need(b, o + 2); if (end < 0) end = o + 2; o = u16(b, o) & 0x3fff; continue }
    need(b, o + 1 + n); parts.push(ascii(b.subarray(o + 1, o + 1 + n))); o += 1 + n
  }
  throw new RangeError('loop in a name')
}
function dns(b: Uint8Array, out: Out) {
  need(b, 12); const id = `0x${hex(u16(b, 0), 4)}`, fl = u16(b, 2), resp = fl >> 15 === 1, rcode = fl & 15, qd = u16(b, 4), an = u16(b, 6), answers: string[] = []
  let o = 12, name = '', type = ''
  for (let i = 0; i < Math.min(qd, 4); i++) { [name, o] = dnsName(b, o); need(b, o + 4); type = QTYPE[u16(b, o)] ?? `type ${u16(b, o)}`; o += 4 }
  for (let i = 0; i < Math.min(an, 20); i++) {
    let n: string; [n, o] = dnsName(b, o); need(b, o + 10); const t = u16(b, o), ttl = u32(b, o + 4), len = u16(b, o + 8); o += 10; need(b, o + len)
    answers.push(`${n} ${QTYPE[t] ?? `type ${t}`} ${t === 1 && len === 4 ? ip4(b, o) : t === 28 && len === 16 ? ip6(b, o) : [2, 5, 12].includes(t) ? dnsName(b, o)[0] : t === 16 ? ascii(b.subarray(o + 1, o + len)) : `(${len} bytes)`}, TTL ${ttl}`); o += len
  }
  const code = RCODE[rcode] ?? `code ${rcode}`
  out.proto = 'DNS'; out.info = `Standard query ${resp ? 'response ' : ''}${id}${resp && rcode ? ` ${code}` : ''} ${type} ${name}${answers.map((a) => ' ' + a.split(' ').slice(1, 3).join(' ').replace(/,$/, '')).join('')}`
  out.layers.push({ name: 'Domain Name System', fields: [['Transaction ID', id], ['Kind', resp ? 'response' : 'query'], ['Query', `${name}: type ${type}`], ...(resp ? [['Reply code', `${code} (${rcode})`], ...answers.map((a) => ['Answer', a])] as [string, string][] : [])] })
  Object.assign(out.tags, { 'dns.id': id, 'dns.qry.name': name.toLowerCase(), 'dns.flags.response': resp ? '1' : '0', 'dns.flags.rcode': String(rcode) })
}
function dhcp(b: Uint8Array, out: Out) {
  need(b, 240); const names = ['', 'Discover', 'Offer', 'Request', 'Decline', 'ACK', 'NAK', 'Release', 'Inform'], f: [string, string][] = [['Transaction ID', `0x${hex(u32(b, 4), 8)}`], ['Your IP', ip4(b, 16)], ['Client MAC', mac(b, 28)]]
  let kind = ''
  for (let o = 240; o + 1 < b.length && b[o] !== 255;) { if (b[o] === 0) { o++; continue } const c = b[o], n = b[o + 1], d = b.subarray(o + 2, o + 2 + n); if (c === 53) kind = names[d[0]] ?? ''; else if (c === 1 && n === 4) f.push(['Subnet mask', ip4(d, 0)]); else if (c === 3 && n >= 4) f.push(['Router', ip4(d, 0)]); else if (c === 6 && n >= 4) f.push(['DNS server', ip4(d, 0)]); else if (c === 50 && n === 4) f.push(['Requested IP', ip4(d, 0)]); else if (c === 54 && n === 4) f.push(['Server identifier', ip4(d, 0)]); else if (c === 51 && n === 4) f.push(['Lease time', `${u32(d, 0)} s`]); else if (c === 12) f.push(['Host name', ascii(d)]); o += 2 + n }
  out.proto = 'DHCP'; out.info = `DHCP ${kind} - Transaction ID 0x${hex(u32(b, 4), 8)}`; out.layers.push({ name: 'Dynamic Host Configuration Protocol', fields: [['Message type', kind], ...f] })
}
function http(b: Uint8Array, out: Out): boolean {
  const head = ascii(b.subarray(0, 2048)), line = head.split('\n')[0], m = /^(GET|POST|HEAD|PUT|DELETE|OPTIONS|PATCH) (\S+) HTTP\/1\.[01]$/.exec(line), r = /^HTTP\/1\.[01] (\d{3})/.exec(line)
  if (!m && !r) return false
  const [h, ...body] = head.split('\n\n'), fields = h.split('\n').slice(1, 30).filter((x) => x.includes(':')).map((x) => [x.slice(0, x.indexOf(':')), x.slice(x.indexOf(':') + 1).trim()] as [string, string]), get = (k: string) => fields.find(([n]) => n.toLowerCase() === k)?.[1]
  out.proto = 'HTTP'; out.info = line + (get('content-type') ? `  (${get('content-type')!.split(';')[0]})` : '')
  out.layers.push({ name: 'Hypertext Transfer Protocol', fields: [[m ? 'Request' : 'Status', line], ...fields, ...(body.join('\n\n').trim() ? [['Body (beginning)', body.join('\n\n').slice(0, 200)] as [string, string]] : [])] })
  if (m) Object.assign(out.tags, { 'http.request': '1', 'http.request.method': m[1].toLowerCase(), 'http.request.uri': m[2].toLowerCase(), ...(get('host') ? { 'http.host': get('host')!.toLowerCase() } : {}) }); else Object.assign(out.tags, { 'http.response': '1', 'http.response.code': r![1] })
  return true
}
function tls(b: Uint8Array, out: Out): boolean {
  if (b.length < 6 || b[0] < 20 || b[0] > 23 || b[1] !== 3 || b[2] > 4) return false
  const ver: Record<number, string> = { 0x301: 'TLS 1.0', 0x302: 'TLS 1.1', 0x303: 'TLS 1.2', 0x304: 'TLS 1.3' }, f: [string, string][] = []
  let what = { 20: 'Change Cipher Spec', 21: 'Alert', 22: 'Handshake', 23: 'Application Data' }[b[0]]!, v = u16(b, 1)
  if (b[0] === 21 && b.length >= 7 && u16(b, 3) === 2) { const d: Record<number, string> = { 0: 'close notify', 40: 'handshake failure', 42: 'bad certificate', 45: 'certificate expired', 48: 'unknown CA', 70: 'protocol version', 112: 'unrecognized name' }; what = `Alert: ${d[b[6]] ?? b[6]}` }
  if (b[0] === 22 && (b[5] === 1 || b[5] === 2)) {
    what = b[5] === 1 ? 'Client Hello' : 'Server Hello'; out.tags['tls.handshake.type'] = String(b[5])
    try {
      v = u16(b, 9); let o = 43 + 1 + b[43]
      if (b[5] === 1) { o += 2 + u16(b, o); o += 1 + b[o] } else { f.push(['Cipher suite', `0x${hex(u16(b, o), 4)}`]); o += 3 }
      const end = Math.min(b.length, o + 2 + u16(b, o)); o += 2
      while (o + 4 <= end) {
        const t = u16(b, o), n = u16(b, o + 2), d = b.subarray(o + 4, o + 4 + n); o += 4 + n
        if (t === 0 && b[5] === 1 && d.length > 5) { const name = ascii(d.subarray(5, 5 + u16(d, 3))); f.push(['Server name (SNI)', name]); out.tags['tls.handshake.extensions_server_name'] = name.toLowerCase(); what += ` (SNI=${name})` }
        if (t === 16 && d.length > 3) f.push(['ALPN, first protocol', ascii(d.subarray(3, 3 + d[2]))])
        if (t === 43) v = b[5] === 2 ? u16(d, 0) : Math.max(...Array.from({ length: d[0] >> 1 }, (_, i) => u16(d, 1 + i * 2)).filter((x) => ver[x]), v)
      }
    } catch { /* shown as far as it was readable */ }
  }
  out.proto = 'TLS'; out.info = what; out.tags.tls = '1'; out.layers.push({ name: 'Transport Layer Security', fields: [['Content', what], ['Version', ver[v] ?? `0x${hex(v, 4)}`], ...f] })
  return true
}
function tcp(b: Uint8Array, out: Out) {
  need(b, 20); const sp = u16(b, 0), dp = u16(b, 2), hl = (b[12] >> 4) * 4, fl = b[13], data = b.subarray(Math.min(hl, b.length)), names = FLAGS.filter(([m]) => fl & m).map(([, n]) => n), opts: [string, string][] = []
  for (let o = 20; o < Math.min(hl, b.length) && b[o] !== 0;) { if (b[o] === 1) { o++; continue } const n = b[o + 1]; if (!n || n < 2) break; if (b[o] === 2) opts.push(['Option: MSS', String(u16(b, o + 2))]); if (b[o] === 3) opts.push(['Option: window scale', `× ${2 ** b[o + 2]}`]); if (b[o] === 4) opts.push(['Option', 'SACK permitted']); o += n }
  out.proto = 'TCP'; out.data = data; out.seg = { seq: u32(b, 4), ack: u32(b, 8), win: u16(b, 14), len: data.length, flags: fl }; out.info = `${sp} → ${dp} [${names.join(', ')}]`
  out.layers.push({ name: 'Transmission Control Protocol', fields: [['Source port', String(sp)], ['Destination port', String(dp)], ['Flags', names.join(', ')], ['Window field', String(out.seg.win)], ['Payload', `${data.length} bytes`], ...opts] })
  Object.assign(out.tags, { tcp: '1', 'tcp.srcport': String(sp), 'tcp.dstport': String(dp), 'tcp.len': String(data.length), 'tcp.window_size': String(out.seg.win), ...Object.fromEntries((['syn', 'ack', 'fin', 'reset', 'push'] as const).map((n, i) => [`tcp.flags.${n}`, fl & [2, 16, 1, 4, 8][i] ? '1' : '0'])) })
  if (data.length) { if (!tls(data, out)) http(data, out) }
}
function udp(b: Uint8Array, out: Out) {
  need(b, 8); const sp = u16(b, 0), dp = u16(b, 2), data = b.subarray(8), has = (p: number) => sp === p || dp === p
  out.proto = 'UDP'; out.data = data; out.info = `${sp} → ${dp} Len=${data.length}`; out.layers.push({ name: 'User Datagram Protocol', fields: [['Source port', String(sp)], ['Destination port', String(dp)], ['Length', String(u16(b, 4))]] })
  Object.assign(out.tags, { udp: '1', 'udp.srcport': String(sp), 'udp.dstport': String(dp), 'udp.length': String(u16(b, 4)) })
  if (has(53) || has(5353)) { dns(data, out); if (has(5353)) out.proto = 'MDNS' } else if (has(67) || has(68)) dhcp(data, out)
  else if (has(123) && data.length >= 48) { const m = data[0] & 7; out.proto = 'NTP'; out.info = `NTP Version ${(data[0] >> 3) & 7}, ${m === 3 ? 'client' : m === 4 ? 'server' : `mode ${m}`}`; out.layers.push({ name: 'Network Time Protocol', fields: [['Mode', String(m)], ['Stratum', String(data[1])]] }) }
}
const ICMP: Record<string, string> = { 0: 'Echo (ping) reply', 8: 'Echo (ping) request', 11: 'Time-to-live exceeded', '3/0': 'Destination net unreachable', '3/1': 'Destination host unreachable', '3/3': 'Destination port unreachable', '3/4': 'Destination unreachable (Fragmentation needed)', '3/13': 'Communication administratively filtered', 5: 'Redirect' }
const ICMP6: Record<number, string> = { 1: 'Destination unreachable', 2: 'Packet too big', 3: 'Time exceeded', 128: 'Echo (ping) request', 129: 'Echo (ping) reply', 133: 'Router Solicitation', 134: 'Router Advertisement', 135: 'Neighbor Solicitation', 136: 'Neighbor Advertisement', 143: 'Multicast Listener Report' }
function icmp(b: Uint8Array, out: Out, six: boolean) {
  need(b, 8); const t = b[0], c = b[1], text = six ? ICMP6[t] ?? `Type ${t}` : ICMP[`${t}/${c}`] ?? ICMP[t] ?? `Type ${t}, code ${c}`, f: [string, string][] = [['Type', `${t} (${text})`], ['Code', String(c)]]
  out.proto = six ? 'ICMPv6' : 'ICMP'; out.info = text; out.tags[six ? 'icmpv6.type' : 'icmp.type'] = String(t); out.tags[six ? 'icmpv6.code' : 'icmp.code'] = String(c)
  if (six ? t === 128 || t === 129 : t === 0 || t === 8) { f.push(['Sequence', String(u16(b, 6))]); out.info += `  seq=${u16(b, 6)}` }
  if (!six && t === 3 && c === 4) { f.push(['MTU of next hop', String(u16(b, 6))]); out.info += `, MTU of next hop: ${u16(b, 6)}` }
  if (six && t === 2) { f.push(['MTU', String(u32(b, 4))]); out.info += `, MTU: ${u32(b, 4)}` }
  if (!six && (t === 3 || t === 11) && b.length >= 28) f.push(['Original packet', `${ip4(b, 20)} → ${ip4(b, 24)}`])
  if (six && (t === 135 || t === 136) && b.length >= 24) { f.push(['Target', ip6(b, 8)]); out.info += ` for ${ip6(b, 8)}` }
  out.layers.push({ name: `Internet Control Message Protocol${six ? ' v6' : ''}`, fields: f })
}
function transport(p: number, b: Uint8Array, out: Out, six: boolean) {
  if (p === 6) tcp(b, out); else if (p === 17) udp(b, out); else if (p === 1 || p === 58) icmp(b, out, six)
  else { const n: Record<number, string> = { 2: 'IGMP', 47: 'GRE', 50: 'ESP', 51: 'AH', 89: 'OSPF', 112: 'VRRP' }; out.proto = n[p] ?? `IP ${p}`; out.info = `IP protocol ${p}` }
}
function net(type: number, b: Uint8Array, out: Out) {
  if (type === 0x0800) {
    need(b, 20); const hl = (b[0] & 15) * 4, total = u16(b, 2), p = b[9], frag = u16(b, 6), off = (frag & 0x1fff) * 8
    out.src = ip4(b, 12); out.dst = ip4(b, 16)
    out.layers.push({ name: 'Internet Protocol Version 4', fields: [['Header length', `${hl} bytes`], ['DSCP', String(b[1] >> 2)], ['Total length', String(total)], ['Identification', `0x${hex(u16(b, 4), 4)}`], ['Flags', frag & 0x4000 ? "Don't fragment" : frag & 0x2000 ? 'More fragments' : 'none'], ['Time to live', String(b[8])], ['Protocol', String(p)], ['Source', out.src], ['Destination', out.dst]] })
    Object.assign(out.tags, { 'ip.src': out.src, 'ip.dst': out.dst, 'ip.ttl': String(b[8]), 'ip.dsfield.dscp': String(b[1] >> 2) })
    const body = b.subarray(hl, total > hl ? Math.min(total, b.length) : b.length)
    if (off) { out.proto = 'IPv4'; out.info = `Fragment, offset ${off}` } else transport(p, body, out, false)
  } else if (type === 0x86dd) {
    need(b, 40); let p = b[6], o = 40; out.src = ip6(b, 8); out.dst = ip6(b, 24)
    out.layers.push({ name: 'Internet Protocol Version 6', fields: [['Payload length', String(u16(b, 4))], ['Hop limit', String(b[7])], ['Source', out.src], ['Destination', out.dst]] }); Object.assign(out.tags, { ipv6: '1', 'ipv6.src': out.src, 'ipv6.dst': out.dst })
    while ([0, 43, 60].includes(p) && o + 8 <= b.length) { p = b[o]; o += (b[o + 1] + 1) * 8 }
    if (p === 44) { out.proto = 'IPv6'; out.info = 'Fragment' } else transport(p, b.subarray(o, Math.min(b.length, 40 + (u16(b, 4) || b.length))), out, true)
  } else if (type === 0x0806) {
    need(b, 28); const op = u16(b, 6), s = ip4(b, 14), t = ip4(b, 24); out.proto = 'ARP'; out.info = op === 1 ? (s === t ? `Gratuitous ARP for ${s}` : `Who has ${t}? Tell ${s}`) : `${s} is at ${mac(b, 8)}`
    out.layers.push({ name: 'Address Resolution Protocol', fields: [['Opcode', op === 1 ? 'request (1)' : `reply (${op})`], ['Sender MAC', mac(b, 8)], ['Sender IP', s], ['Target MAC', mac(b, 18)], ['Target IP', t]] }); Object.assign(out.tags, { 'arp.opcode': String(op) })
  } else { const n: Record<number, string> = { 0x88cc: 'LLDP', 0x888e: 'EAPOL', 0x8847: 'MPLS' }; out.proto = n[type] ?? (type < 1536 ? '802.3' : `0x${hex(type, 4)}`); out.info = `EtherType 0x${hex(type, 4)}` }
}
function dissect(f: Frame): Out {
  const b = f.data, out: Out = { src: '', dst: '', proto: '?', info: '', layers: [], tags: {} }
  try {
    if (f.link === 1) {
      need(b, 14); out.dst = mac(b, 0); out.src = mac(b, 6); Object.assign(out.tags, { 'eth.src': out.src.toLowerCase(), 'eth.dst': out.dst.toLowerCase() })
      let type = u16(b, 12), o = 14; out.layers.push({ name: 'Ethernet II', fields: [['Destination', out.dst], ['Source', out.src], ['Type', `0x${hex(type, 4)}`]] })
      while ((type === 0x8100 || type === 0x88a8) && b.length >= o + 4) { const id = String(u16(b, o) & 0xfff); out.tags['vlan.id'] = id; out.layers.push({ name: '802.1Q VLAN', fields: [['VLAN', id], ['Priority', String(b[o] >> 5)]] }); type = u16(b, o + 2); o += 4 }
      net(type, b.subarray(o), out)
    } else if (f.link === 113) { need(b, 16); net(u16(b, 14), b.subarray(16), out) }
    else if (f.link === 0 || f.link === 108) { need(b, 24); net(b[4] >> 4 === 6 ? 0x86dd : 0x0800, b.subarray(4), out) } // loopback on Windows and macOS
    else if (f.link === 276) { need(b, 20); net(u16(b, 0), b.subarray(20), out) }
    else if ([12, 14, 101, 228, 229].includes(f.link)) { need(b, 20); net(b[0] >> 4 === 6 ? 0x86dd : 0x0800, b, out) }
    else { out.info = `Link type ${f.link} is not supported`; }
  } catch (e) { if (!(e instanceof RangeError)) throw e; out.info += ' [cut off or malformed]' }
  return out
}

/** Turns the frames into the packet list, with streams, relative sequence numbers and TCP hints like those in Wireshark. */
export function analyse(frames: Frame[], meta: { id: string; title: string; note: string }): Capture {
  const t0 = frames[0]?.time ?? 0, streams = new Map<string, number>(), count = { tcp: 0, udp: 0 }
  type Side = { isn: number; next: number; ack: number; win: number; dup: number; ackNo: number; sentAt: number }
  const sides = new Map<string, Side>()
  const packets = frames.map((f, i): CapPacket => {
    const o = dissect(f), no = i + 1, time = Math.max(0, f.time - t0), l4 = o.tags.tcp ? 'tcp' : o.tags.udp ? 'udp' : null
    if (l4) {
      const a = `${o.src}|${o.tags[`${l4}.srcport`]}`, b = `${o.dst}|${o.tags[`${l4}.dstport`]}`, key = l4 + [a, b].sort().join('|')
      if (!streams.has(key)) streams.set(key, count[l4]++)
      o.tags[`${l4}.stream`] = String(streams.get(key))
      if (o.seg) {
        const s = o.seg, me = key + '>' + a, you = key + '>' + b, syn = !!(s.flags & 2), isn = (n: number, d: number) => (n - d) >>> 0
        if (!sides.has(me)) sides.set(me, { isn: syn ? s.seq : (s.seq - 1) >>> 0, next: -1, ack: -1, win: -1, dup: 0, ackNo: 0, sentAt: 0 })
        const m = sides.get(me)!, y = sides.get(you); let rel = isn(s.seq, m.isn); if (rel > 2 ** 31) rel -= 2 ** 32
        const ack = s.flags & 16 ? (y ? isn(s.ack, y.isn) : 1) : 0, size = s.len + (syn ? 1 : 0) + (s.flags & 1 ? 1 : 0), hints: string[] = []
        if (size && m.next >= 0 && rel < m.next) {
          if (y && y.dup >= 2 && y.ack === rel) { hints.push('TCP Fast Retransmission'); o.tags['tcp.analysis.fast_retransmission'] = '1' } else hints.push('TCP Retransmission')
          o.tags['tcp.analysis.retransmission'] = '1'
        } else if (s.len && m.next >= 0 && rel > m.next) { hints.push('TCP Previous segment not captured'); o.tags['tcp.analysis.lost_segment'] = '1' }
        if (s.win === 0 && !(s.flags & 4)) { hints.push('TCP ZeroWindow'); o.tags['tcp.analysis.zero_window'] = '1' }
        if (s.flags & 16 && !size && !(s.flags & 4) && ack === m.ack && s.win === m.win && y && y.next > ack) { m.dup++; hints.push(`TCP Dup ACK ${m.ackNo}#${m.dup}`); o.tags['tcp.analysis.duplicate_ack'] = '1' } else if (s.flags & 16 && ack !== m.ack) { m.dup = 0; m.ackNo = no }
        if (s.flags & 16) { m.ack = ack; m.win = s.win } m.next = Math.max(m.next, rel + size)
        Object.assign(o.tags, { 'tcp.seq': String(rel), 'tcp.ack': String(ack) })
        const t = o.layers.find((l) => l.name.startsWith('Transmission'))!; t.fields.splice(2, 0, ['Stream', o.tags['tcp.stream']], ['Sequence number (relative)', String(rel)], ['Acknowledgment number (relative)', String(ack)])
        if (hints.length) t.fields.push(['Analysis', hints.join(', ')])
        if (o.proto === 'TCP') o.info += ` Seq=${rel}${s.flags & 16 ? ` Ack=${ack}` : ''} Win=${s.win} Len=${s.len}`
        o.info = hints.map((h) => `[${h}] `).join('') + o.info
      }
    }
    o.tags['frame.len'] = String(f.len); o.tags['frame.number'] = String(no); o.tags['frame.time_relative'] = time.toFixed(6)
    o.layers.unshift({ name: `Frame ${no}`, fields: [['Length', `${f.len} bytes${f.data.length < f.len ? `, ${f.data.length} captured` : ''}`], ['Arrival', `${time.toFixed(4)} s`], ['After the previous packet', `${(i ? Math.max(0, f.time - frames[i - 1].time) * 1000 : 0).toFixed(1)} ms`]] })
    return { no, time: time.toFixed(4), src: o.src, dst: o.dst, proto: o.proto, len: f.len, info: o.info, layers: o.layers, tags: o.tags, ...(o.data?.length ? { data: o.data } : {}) }
  })
  return { ...meta, packets }
}
export function readCapture(file: Uint8Array, name: string): Capture {
  const { frames, more, damaged } = readFrames(file)
  if (!frames.length) throw new CaptureError('The file contains no packets.')
  return analyse(frames, { id: 'file', title: name, note: [`Read from ${name}.`, more ? `Only the first ${MAX_PACKETS} packets were read.` : '', damaged ? 'The end of the file is damaged or cut off.' : ''].filter(Boolean).join(' ') })
}

export interface Conversation { a: string; b: string; l4: string; stream?: string; packets: number; bytesAB: number; bytesBA: number; start: number; end: number }
export function conversations(ps: CapPacket[]): Conversation[] {
  const m = new Map<string, Conversation>()
  for (const p of ps) {
    const l4 = p.tags.tcp ? 'tcp' : p.tags.udp ? 'udp' : '', s = l4 ? `${p.src}:${p.tags[`${l4}.srcport`]}` : p.src, d = l4 ? `${p.dst}:${p.tags[`${l4}.dstport`]}` : p.dst, k = `${l4 || p.proto}|${[s, d].sort().join('|')}`
    let c = m.get(k); if (!c) m.set(k, (c = { a: s, b: d, l4: l4 ? l4.toUpperCase() : p.proto, stream: l4 ? p.tags[`${l4}.stream`] : undefined, packets: 0, bytesAB: 0, bytesBA: 0, start: +p.time, end: +p.time }))
    c.packets++; c.end = +p.time; if (s === c.a) c.bytesAB += p.len; else c.bytesBA += p.len
  }
  return [...m.values()].sort((x, y) => y.bytesAB + y.bytesBA - x.bytesAB - x.bytesBA)
}
export const protocolCounts = (ps: CapPacket[]) => { const m = new Map<string, [number, number]>(); for (const p of ps) { const x = m.get(p.proto) ?? [0, 0]; m.set(p.proto, [x[0] + 1, x[1] + p.len]) } return [...m].map(([proto, [packets, bytes]]) => ({ proto, packets, bytes })).sort((a, b) => b.bytes - a.bytes) }
/** Payload of one stream in order of capture, without repeated segments. */
export const follow = (ps: CapPacket[], l4: 'tcp' | 'udp', stream: string) => { const mine = ps.filter((p) => p.tags[`${l4}.stream`] === stream), first = mine[0]?.src; return mine.filter((p) => p.data && !p.tags['tcp.analysis.retransmission']).map((p) => ({ client: p.src === first && (mine[0].dst !== p.src || p.tags[`${l4}.srcport`] === mine[0].tags[`${l4}.srcport`]), text: ascii(p.data!) })) }
