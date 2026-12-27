/** Synthetic packet captures for the packet analyser. Documentation and private addresses only. */
import type { CapLayer, CapPacket, Capture } from './capture-types.ts'
import { SAMPLES } from './samples.ts'
export type { CapLayer, CapPacket, Capture }

const PC = { ip: '192.168.1.10', mac: '02:00:5E:00:00:0A' }, GW = { ip: '192.168.1.1', mac: '02:00:5E:00:00:01' }, WEB = { ip: '198.51.100.7', mac: GW.mac }, NAS = { ip: '192.168.1.20', mac: '02:00:5E:00:00:14' }
type H = { ip: string; mac: string }
const EVIL: H = { ip: '192.168.1.66', mac: '02:00:5E:00:00:66' }
const BC: H = { ip: '255.255.255.255', mac: 'FF:FF:FF:FF:FF:FF' }, NONE: H = { ip: '0.0.0.0', mac: PC.mac }

class Cap {
  p: CapPacket[] = []; now = 0
  push(a: H, b: H, proto: string, len: number, info: string, layers: CapLayer[], tags: Record<string, string>, dt: number, l2 = false, v6 = false) {
    this.now += dt
    this.p.push({ no: this.p.length + 1, time: (this.now / 1000).toFixed(4), src: l2 ? a.mac : a.ip, dst: l2 ? b.mac : b.ip, proto, len, info,
      layers: [{ name: `Frame ${this.p.length + 1}`, fields: [['Length', `${len} bytes`], ['Arrival', `${(this.now / 1000).toFixed(4)} s`]] }, { name: 'Ethernet II', fields: [['Destination', b.mac], ['Source', a.mac], ['Type', l2 ? '0x0806 (ARP)' : v6 ? '0x86DD (IPv6)' : '0x0800 (IPv4)']] }, ...layers],
      tags: { ...(l2 ? {} : v6 ? { ipv6: '1', 'ipv6.src': a.ip, 'ipv6.dst': b.ip } : { 'ip.src': a.ip, 'ip.dst': b.ip }), 'eth.src': a.mac.toLowerCase(), 'eth.dst': b.mac.toLowerCase(), ...tags } })
    return this
  }
  private ipl(a: H, b: H, proto: string, len: number, ttl: number): CapLayer { return { name: 'Internet Protocol Version 4', fields: [['Version', '4'], ['Header length', '20 bytes'], ['Total length', String(len - 14)], ['Time to live', String(ttl)], ['Protocol', proto], ['Source', a.ip], ['Destination', b.ip]] } }
  arp(a: H, b: H, op: 'request' | 'reply', target: string, dt = 1) {
    const ask = op === 'request'
    return this.push(a, ask ? BC : b, 'ARP', 42, ask ? `Who has ${target}? Tell ${a.ip}` : `${a.ip} is at ${a.mac}`, [{ name: 'Address Resolution Protocol', fields: [['Opcode', ask ? 'request (1)' : 'reply (2)'], ['Sender MAC', a.mac], ['Sender IP', a.ip], ['Target MAC', ask ? '00:00:00:00:00:00' : b.mac], ['Target IP', ask ? target : b.ip]] }], {}, dt, true)
  }
  icmp(a: H, b: H, type: number, text: string, seq: number, ttl: number, dt = 1) { return this.push(a, b, 'ICMP', 98, `${text}  seq=${seq} ttl=${ttl}`, [this.ipl(a, b, 'ICMP (1)', 98, ttl), { name: 'Internet Control Message Protocol', fields: [['Type', `${type} (${text})`], ['Code', '0'], ['Sequence', String(seq)]] }], { 'icmp.type': String(type), 'ip.ttl': String(ttl) }, dt) }
  udp(a: H, sp: number, b: H, dp: number, proto: string, len: number, info: string, app: CapLayer, dt = 1, ttl = 64) { return this.push(a, b, proto, len, info, [this.ipl(a, b, 'UDP (17)', len, ttl), { name: 'User Datagram Protocol', fields: [['Source port', String(sp)], ['Destination port', String(dp)], ['Length', String(len - 34)]] }, app], { udp: '1', 'udp.srcport': String(sp), 'udp.dstport': String(dp) }, dt) }
  tcp(a: H, sp: number, b: H, dp: number, flags: string, seq: number, ack: number, dt = 1, app?: { proto: string; info: string; len: number; layer: CapLayer }, note = '') {
    const len = 54 + (app?.len ?? 0), f = flags.split(', ')
    return this.push(a, b, app?.proto ?? 'TCP', len, app?.info ?? `${note}${sp} → ${dp} [${flags}] Seq=${seq}${f.includes('ACK') ? ` Ack=${ack}` : ''} Win=64240 Len=0`,
      [this.ipl(a, b, 'TCP (6)', len, a === PC ? 128 : a === NAS || a === EVIL ? 64 : 57), { name: 'Transmission Control Protocol', fields: [['Source port', String(sp)], ['Destination port', String(dp)], ['Sequence number', String(seq)], ['Acknowledgment number', f.includes('ACK') ? String(ack) : '0'], ['Flags', flags], ['Window', '64240'], ['Payload', `${app?.len ?? 0} bytes`]] }, ...(app ? [app.layer] : [])],
      { tcp: '1', 'tcp.srcport': String(sp), 'tcp.dstport': String(dp), 'tcp.flags.syn': f.includes('SYN') ? '1' : '0', 'tcp.flags.ack': f.includes('ACK') ? '1' : '0', 'tcp.flags.fin': f.includes('FIN') ? '1' : '0', 'tcp.flags.reset': f.includes('RST') ? '1' : '0' }, dt)
  }
  dns(q: boolean, name: string, answer: string | null, id: string, dt = 1) {
    const [a, b] = q ? [PC, GW] : [GW, PC]
    return this.udp(a, q ? 53124 : 53, b, q ? 53 : 53124, 'DNS', q ? 75 : answer ? 91 : 137, q ? `Standard query ${id} A ${name}` : answer ? `Standard query response ${id} A ${name} A ${answer}` : `Standard query response ${id} No such name A ${name}`,
      { name: 'Domain Name System', fields: [['Transaction ID', id], ['Kind', q ? 'query' : 'response'], ['Query', `${name}: type A, class IN`], ...(q ? [] : [['Reply code', answer ? 'No error (0)' : 'No such name (3)'], ...(answer ? [['Answer', `${name} → ${answer}, TTL 3600`]] : [])] as [string, string][])] }, dt, q ? 128 : 64)
  }
}
const http = (info: string, len: number, fields: [string, string][]) => ({ proto: 'HTTP', info, len, layer: { name: 'Hypertext Transfer Protocol', fields } })
const dhcp = (c: Cap, op: string, a: H, b: H, extra: [string, string][], dt: number) => c.udp(a, a === NONE ? 68 : 67, b, a === NONE ? 67 : 68, 'DHCP', 342, `DHCP ${op} - Transaction ID 0x3d1d`, { name: 'Dynamic Host Configuration Protocol', fields: [['Message type', op], ['Client MAC', PC.mac], ...extra] }, dt)

const web = new Cap()
  .arp(PC, GW, 'request', GW.ip, 0).arp(GW, PC, 'reply', PC.ip, 0.4)
  .dns(true, 'www.example.test', null, '0x1a2b', 0.3).dns(false, 'www.example.test', WEB.ip, '0x1a2b', 18)
  .tcp(PC, 51000, WEB, 80, 'SYN', 0, 0, 0.6).tcp(WEB, 80, PC, 51000, 'SYN, ACK', 0, 1, 24).tcp(PC, 51000, WEB, 80, 'ACK', 1, 1, 0.1)
  .tcp(PC, 51000, WEB, 80, 'PSH, ACK', 1, 1, 0.4, http('GET /index.html HTTP/1.1', 78, [['Request', 'GET /index.html HTTP/1.1'], ['Host', 'www.example.test'], ['User-Agent', 'NetlabBrowser/1.0']]))
  .tcp(WEB, 80, PC, 51000, 'ACK', 1, 79, 24).tcp(WEB, 80, PC, 51000, 'PSH, ACK', 1, 79, 6, http('HTTP/1.1 200 OK  (text/html)', 512, [['Status', 'HTTP/1.1 200 OK'], ['Content-Type', 'text/html'], ['Content-Length', '430']]))
  .tcp(PC, 51000, WEB, 80, 'ACK', 79, 513, 0.2).tcp(PC, 51000, WEB, 80, 'FIN, ACK', 79, 513, 40).tcp(WEB, 80, PC, 51000, 'FIN, ACK', 513, 80, 24).tcp(PC, 51000, WEB, 80, 'ACK', 80, 514, 0.1)

const lan = new Cap()
  .arp(PC, NAS, 'request', NAS.ip, 0).arp(NAS, PC, 'reply', PC.ip, 0.5)
  .icmp(PC, NAS, 8, 'Echo request', 1, 128, 0.1).icmp(NAS, PC, 0, 'Echo reply', 1, 64, 0.4)
  .icmp(PC, NAS, 8, 'Echo request', 2, 128, 1000).icmp(NAS, PC, 0, 'Echo reply', 2, 64, 0.4)
  .arp(PC, GW, 'request', GW.ip, 900).arp(GW, PC, 'reply', PC.ip, 0.3)
  .icmp(PC, WEB, 8, 'Echo request', 3, 128, 0.1).icmp(WEB, PC, 0, 'Echo reply', 3, 57, 24)

const lease = new Cap()
dhcp(lease, 'Discover', NONE, BC, [['Your IP', '0.0.0.0']], 0)
dhcp(lease, 'Offer', GW, BC, [['Your IP', PC.ip], ['Subnet mask', '255.255.255.0'], ['Router', GW.ip], ['DNS server', GW.ip], ['Lease time', '86400 s']], 12)
dhcp(lease, 'Request', NONE, BC, [['Requested IP', PC.ip], ['Server identifier', GW.ip]], 1)
dhcp(lease, 'ACK', GW, BC, [['Your IP', PC.ip], ['Subnet mask', '255.255.255.0'], ['Router', GW.ip], ['DNS server', GW.ip], ['Lease time', '86400 s']], 9)

const trouble = new Cap()
  .dns(true, 'files.example.test', null, '0x4411', 0).dns(false, 'files.example.test', NAS.ip, '0x4411', 3)
  .arp(PC, NAS, 'request', NAS.ip, 0.2).arp(NAS, PC, 'reply', PC.ip, 0.4)
  .tcp(PC, 51044, NAS, 445, 'SYN', 0, 0, 0.1).tcp(NAS, 445, PC, 51044, 'RST, ACK', 0, 1, 0.3)
  .dns(true, 'intranet.example.tset', null, '0x4412', 2100).dns(false, 'intranet.example.tset', null, '0x4412', 21)
  .tcp(PC, 51050, WEB, 8080, 'SYN', 0, 0, 1800).tcp(PC, 51050, WEB, 8080, 'SYN', 0, 0, 1000, undefined, '[TCP Retransmission] ').tcp(PC, 51050, WEB, 8080, 'SYN', 0, 0, 2000, undefined, '[TCP Retransmission] ')

// ---- IPv6: router discovery, address check, neighbour resolution, a rogue router and extension headers
const A6 = { ip: 'fe80::a', mac: PC.mac }, A6G = { ip: '2001:db8:1::a', mac: PC.mac }, B6 = { ip: '2001:db8:1::b', mac: NAS.mac }, R6 = { ip: 'fe80::1', mac: GW.mac }, BAD6 = { ip: 'fe80::bad', mac: '02:00:5E:00:00:66' }, D6 = { ip: '2001:db8:99::53', mac: GW.mac }
const mc6 = (ip: string): H => ({ ip, mac: `33:33:${ip === 'ff02::1' ? '00:00:00:01' : ip === 'ff02::2' ? '00:00:00:02' : 'FF:00:00:0' + ip.slice(-1).toUpperCase()}` })
const six = (c: Cap, a: H, b: H, len: number, info: string, hop: number, layers: CapLayer[], tags: Record<string, string>, dt: number, next = 'ICMPv6 (58)', proto = 'ICMPv6') =>
  c.push(a, b, proto, len, info, [{ name: 'Internet Protocol Version 6', fields: [['Version', '6'], ['Traffic class', '0'], ['Flow label', '0x00000'], ['Payload length', String(len - 54)], ['Next header', next], ['Hop limit', String(hop)], ['Source', a.ip], ['Destination', b.ip]] }, ...layers], tags, dt, false, true)
const nd = (c: Cap, a: H, b: H, type: number, info: string, fields: [string, string][], dt: number, hop = 255) => six(c, a, b, 86, info, hop, [{ name: 'Internet Control Message Protocol v6', fields: [['Type', String(type)], ...fields] }], { 'icmpv6.type': String(type) }, dt)
const ra = (c: Cap, r: H, prefix: string, pref: string, dt: number) => nd(c, r, mc6('ff02::1'), 134, `Router Advertisement from ${r.mac}`, [['Flags', 'M=0 O=0'], ['Router preference', pref], ['Router lifetime', '1800 s'], ['Prefix', `${prefix}/64`], ['Prefix flags', 'on-link, A (autonomous)'], ['Source link-layer address', r.mac]], dt)
const v6 = new Cap()
nd(v6, A6, mc6('ff02::2'), 133, 'Router Solicitation', [['Meaning', 'Is there a router on this link?']], 0)
ra(v6, R6, '2001:db8:1::', 'Medium', 3)
nd(v6, { ip: '::', mac: PC.mac }, mc6('ff02::1:ff00:a'), 135, 'Neighbor Solicitation for 2001:db8:1::a', [['Target', '2001:db8:1::a'], ['Meaning', 'Duplicate address detection: the source is ::']], 40)
nd(v6, A6G, mc6('ff02::1:ff00:b'), 135, 'Neighbor Solicitation for 2001:db8:1::b', [['Target', '2001:db8:1::b'], ['Source link-layer address', PC.mac]], 1100)
nd(v6, B6, A6G, 136, 'Neighbor Advertisement 2001:db8:1::b (sol, ovr)', [['Target', '2001:db8:1::b'], ['Flags', 'solicited, override'], ['Target link-layer address', NAS.mac]], 0.4)
nd(v6, A6G, B6, 128, 'Echo (ping) request', [['Sequence', '1']], 0.1, 64)
nd(v6, B6, A6G, 129, 'Echo (ping) reply', [['Sequence', '1']], 0.4, 64)
ra(v6, BAD6, '2001:db8:bad::', 'High', 5200)
nd(v6, { ip: '::', mac: PC.mac }, mc6('ff02::1:ff00:a'), 135, 'Neighbor Solicitation for 2001:db8:bad::a', [['Target', '2001:db8:bad::a'], ['Meaning', 'Duplicate address detection: the source is ::']], 30)
six(v6, D6, A6G, 1294, 'IPv6 fragment (offset 0, more fragments) of a DNS answer', 58, [{ name: 'Hop-by-Hop Options', fields: [['Next header', 'Fragment (44)'], ['Length', '8 bytes']] }, { name: 'Fragment header', fields: [['Next header', 'UDP (17)'], ['Offset', '0'], ['More fragments', '1'], ['Identification', '0x51a7']] }, { name: 'User Datagram Protocol', fields: [['Source port', '53'], ['Destination port', '50212']] }], { udp: '1', 'udp.srcport': '53', 'udp.dstport': '50212' }, 900, 'Hop-by-Hop (0)', 'IPv6')

// ---- a slow download: one lost segment, a full receiver and a server that thinks
const seg = (info: string, len = 1460) => ({ proto: 'TCP', info, len, layer: { name: 'TCP segment data', fields: [['Bytes', String(len)]] as [string, string][] } })
const APP: H = { ip: '198.51.100.20', mac: GW.mac }
const slow = new Cap()
slow.tcp(PC, 52010, APP, 80, 'SYN', 0, 0, 0).tcp(APP, 80, PC, 52010, 'SYN, ACK', 0, 1, 30).tcp(PC, 52010, APP, 80, 'ACK', 1, 1, 0.1)
  .tcp(PC, 52010, APP, 80, 'PSH, ACK', 1, 1, 0.3, http('GET /report?year=2025 HTTP/1.1', 90, [['Request', 'GET /report?year=2025 HTTP/1.1'], ['Host', 'erp.example.test']]))
  .tcp(APP, 80, PC, 52010, 'ACK', 1, 91, 30)
  .tcp(APP, 80, PC, 52010, 'ACK', 1, 91, 2870, seg('80 → 52010 [ACK] Seq=1 Len=1460')).tcp(PC, 52010, APP, 80, 'ACK', 91, 1461, 0.1)
  .tcp(APP, 80, PC, 52010, 'ACK', 2921, 91, 0.2, seg('[TCP Previous segment not captured] 80 → 52010 [ACK] Seq=2921 Len=1460')).tcp(PC, 52010, APP, 80, 'ACK', 91, 1461, 0.1, undefined, '[TCP Dup ACK 7#1] ')
  .tcp(APP, 80, PC, 52010, 'ACK', 4381, 91, 0.2, seg('80 → 52010 [ACK] Seq=4381 Len=1460')).tcp(PC, 52010, APP, 80, 'ACK', 91, 1461, 0.1, undefined, '[TCP Dup ACK 7#2] ')
  .tcp(APP, 80, PC, 52010, 'ACK', 5841, 91, 0.2, seg('80 → 52010 [ACK] Seq=5841 Len=1460')).tcp(PC, 52010, APP, 80, 'ACK', 91, 1461, 0.1, undefined, '[TCP Dup ACK 7#3] ')
  .tcp(APP, 80, PC, 52010, 'ACK', 1461, 91, 30, seg('[TCP Fast Retransmission] 80 → 52010 [ACK] Seq=1461 Len=1460')).tcp(PC, 52010, APP, 80, 'ACK', 91, 7301, 0.1)
  .tcp(APP, 80, PC, 52010, 'PSH, ACK', 7301, 91, 0.3, http('HTTP/1.1 200 OK  (text/csv)', 900, [['Status', 'HTTP/1.1 200 OK'], ['Content-Type', 'text/csv'], ['Content-Length', '8010']])).tcp(PC, 52010, APP, 80, 'ACK', 91, 8201, 0.1)

// ---- reconnaissance: ARP spoofing, a port scan and a password in clear text
const attack = new Cap().arp({ ip: GW.ip, mac: EVIL.mac }, PC, 'reply', PC.ip, 0)
const scan = (port: number, kind: 'open' | 'closed' | 'silent') => { attack.tcp(EVIL, 40000, NAS, port, 'SYN', 0, 0, 2); if (kind === 'open') attack.tcp(NAS, port, EVIL, 40000, 'SYN, ACK', 0, 1, 0.3).tcp(EVIL, 40000, NAS, port, 'RST', 1, 0, 0.1); if (kind === 'closed') attack.tcp(NAS, port, EVIL, 40000, 'RST, ACK', 0, 1, 0.3) }
scan(21, 'closed'); scan(22, 'open'); scan(23, 'closed'); scan(80, 'open'); scan(443, 'closed'); scan(445, 'open'); scan(3389, 'silent')
attack.tcp(PC, 51200, NAS, 80, 'PSH, ACK', 1, 1, 4000, http('POST /login HTTP/1.1  (application/x-www-form-urlencoded)', 160, [['Request', 'POST /login HTTP/1.1'], ['Host', 'nas.example.test'], ['Body', 'user=clerk&password=Summer-2025']]))
  .tcp(NAS, 80, PC, 51200, 'PSH, ACK', 1, 161, 6, http('HTTP/1.1 302 Found', 120, [['Status', 'HTTP/1.1 302 Found'], ['Location', '/files'], ['Set-Cookie', 'session=5f1c; no Secure flag']]))

export const CAPTURES: Record<string, Capture> = {
  web: { id: 'web', title: 'One web page, from ARP to FIN', note: 'Captured on the PC 192.168.1.10 while it opened http://www.example.test/index.html.', packets: web.p },
  lan: { id: 'lan', title: 'Pinging a neighbour and a remote host', note: 'The PC pings 192.168.1.20 twice, then a host on the Internet once.', packets: lan.p },
  lease: { id: 'lease', title: 'A DHCP lease', note: 'A client joins the network and receives its configuration.', packets: lease.p },
  trouble: { id: 'trouble', title: 'Three failed connections', note: 'The user reports that a file share, the intranet and a web application do not work.', packets: trouble.p },
  ipv6: { id: 'ipv6', title: 'IPv6 on a local link', note: 'A host joins the network 2001:db8:1::/64, pings a neighbour, and after five seconds something unexpected happens.', packets: v6.p },
  slow: { id: 'slow', title: 'A slow report', note: 'The user complains that a report takes three seconds. Captured on the PC; round-trip time about 30 ms.', packets: slow.p },
  attack: { id: 'attack', title: 'Suspicious activity on the LAN', note: 'Captured on a mirror port. The gateway is 192.168.1.1 with the MAC address 02:00:5E:00:00:01.', packets: attack.p },
  ...SAMPLES,
}

/** A documented subset of display-filter syntax: protocols, comparisons, `contains`, `and`, `or`, `not` and parentheses. */
const PROTOS = ['arp', 'dns', 'mdns', 'dhcp', 'http', 'icmp', 'icmpv6', 'ntp', 'tls', 'ospf', 'gre', 'esp', 'igmp', 'vrrp', 'lldp', 'eapol'], TAGGED = ['tcp', 'udp', 'ipv6', 'tls']
const ALIAS: Record<string, string[]> = { 'ip.addr': ['ip.src', 'ip.dst'], 'ipv6.addr': ['ipv6.src', 'ipv6.dst'], 'eth.addr': ['eth.src', 'eth.dst'], 'tcp.port': ['tcp.srcport', 'tcp.dstport'], 'udp.port': ['udp.srcport', 'udp.dstport'] }
const KNOWN = ['ip.src', 'ip.dst', 'ip.ttl', 'ip.dsfield.dscp', 'ipv6.src', 'ipv6.dst', 'eth.src', 'eth.dst', 'vlan.id', 'tcp.srcport', 'tcp.dstport', 'tcp.stream', 'tcp.len', 'tcp.seq', 'tcp.ack', 'tcp.window_size', 'tcp.flags.syn', 'tcp.flags.ack', 'tcp.flags.fin', 'tcp.flags.reset', 'tcp.flags.push', 'tcp.analysis.retransmission', 'tcp.analysis.fast_retransmission', 'tcp.analysis.duplicate_ack', 'tcp.analysis.lost_segment', 'tcp.analysis.zero_window', 'udp.srcport', 'udp.dstport', 'udp.stream', 'udp.length', 'icmp.type', 'icmp.code', 'icmpv6.type', 'icmpv6.code', 'arp.opcode', 'dns.id', 'dns.qry.name', 'dns.flags.response', 'dns.flags.rcode', 'http.request', 'http.response', 'http.request.method', 'http.request.uri', 'http.host', 'http.response.code', 'tls.handshake.type', 'tls.handshake.extensions_server_name', 'frame.len', 'frame.number', 'frame.time_relative']
type Test = (p: CapPacket) => boolean
export function filterPackets(ps: CapPacket[], expr: string): { packets: CapPacket[]; error?: string } {
  const fail = { packets: [], error: 'Filter not understood. Try: dns · tcp.port == 80 · ip.addr == 192.168.1.20 · frame.len > 1000 · tcp.flags.syn == 1 and tcp.flags.ack == 0' }
  if (!expr.trim()) return { packets: ps }
  const tok = expr.match(/"[^"]*"|\(|\)|&&|\|\||[=!<>]=|[<>]|!|[^\s()=!<>&|"]+/g) ?? []
  if (tok.join('').length !== expr.replace(/"[^"]*"/g, (q) => q.replace(/\s/g, '\u0001')).replace(/\s/g, '').length) return fail
  let i = 0; const word = () => tok[i]?.toLowerCase(), value = (p: CapPacket, k: string) => p.tags[k] ?? (k === 'frame.len' ? String(p.len) : k === 'frame.number' ? String(p.no) : k === 'frame.time_relative' ? p.time : undefined)
  const or = (): Test => { let a = and(); while (word() === 'or' || word() === '||') { i++; const l = a, r = and(); a = (p) => l(p) || r(p) } return a }
  const and = (): Test => { let a = not(); while (word() === 'and' || word() === '&&') { i++; const l = a, r = not(); a = (p) => l(p) && r(p) } return a }
  const not = (): Test => {
    const t = word()
    if (t === 'not' || t === '!') { i++; const f = not(); return (p) => !f(p) }
    if (t === '(') { i++; const f = or(); if (word() !== ')') throw new SyntaxError(); i++; return f }
    if (!t || !/^[a-z][a-z0-9_.]*$/.test(t)) throw new SyntaxError()
    i++; const op = word()
    if (!op || !['==', '!=', '<', '>', '<=', '>=', 'contains'].includes(op)) {
      if (t === 'tcp.analysis.retransmission') return (p) => p.info.includes('Retransmission]')
      if (t === 'tcp.analysis.duplicate_ack') return (p) => p.info.includes('Dup ACK')
      if (TAGGED.includes(t)) return (p) => p.tags[t] === '1'
      if (t === 'ip') return (p) => !!p.tags['ip.src']
      if (PROTOS.includes(t)) return (p) => p.proto.toLowerCase() === t
      if (KNOWN.includes(t)) return (p) => value(p, t) !== undefined
      throw new SyntaxError()
    }
    i++; const raw = tok[i++], keys = ALIAS[t] ?? [t]
    if (raw === undefined || /^(\(|\)|and|or)$/i.test(raw) || !keys.every((k) => KNOWN.includes(k))) throw new SyntaxError()
    const v = raw.replace(/^"|"$/g, '').toLowerCase(), n = Number(v), eq: Test = (p) => keys.some((k) => value(p, k) === v || (v !== '' && !Number.isNaN(n) && value(p, k) !== undefined && Number(value(p, k)) === n))
    if (op === '==') return eq
    if (op === '!=') return (p) => !eq(p)
    if (op === 'contains') return (p) => keys.some((k) => value(p, k)?.toLowerCase().includes(v))
    if (Number.isNaN(n)) throw new SyntaxError()
    return (p) => keys.some((k) => { const x = value(p, k); if (x === undefined) return false; const d = Number(x) - n; return op === '<' ? d < 0 : op === '>' ? d > 0 : op === '<=' ? d <= 0 : d >= 0 })
  }
  try { const f = or(); return i < tok.length ? fail : { packets: ps.filter(f) } } catch (e) { if (e instanceof SyntaxError) return fail; throw e }
}
