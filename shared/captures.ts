/** Synthetic packet captures for the packet analyser. Documentation and private addresses only. */
export interface CapLayer { name: string; fields: [string, string][] }
export interface CapPacket { no: number; time: string; src: string; dst: string; proto: string; len: number; info: string; layers: CapLayer[]; tags: Record<string, string> }
export interface Capture { id: string; title: string; note: string; packets: CapPacket[] }

const PC = { ip: '192.168.1.10', mac: '02:00:5E:00:00:0A' }, GW = { ip: '192.168.1.1', mac: '02:00:5E:00:00:01' }, WEB = { ip: '198.51.100.7', mac: GW.mac }, NAS = { ip: '192.168.1.20', mac: '02:00:5E:00:00:14' }
type H = { ip: string; mac: string }
const BC: H = { ip: '255.255.255.255', mac: 'FF:FF:FF:FF:FF:FF' }, NONE: H = { ip: '0.0.0.0', mac: PC.mac }

class Cap {
  p: CapPacket[] = []; now = 0
  private push(a: H, b: H, proto: string, len: number, info: string, layers: CapLayer[], tags: Record<string, string>, dt: number, l2 = false) {
    this.now += dt
    this.p.push({ no: this.p.length + 1, time: (this.now / 1000).toFixed(4), src: l2 ? a.mac : a.ip, dst: l2 ? b.mac : b.ip, proto, len, info,
      layers: [{ name: `Frame ${this.p.length + 1}`, fields: [['Length', `${len} bytes`], ['Arrival', `${(this.now / 1000).toFixed(4)} s`]] }, { name: 'Ethernet II', fields: [['Destination', b.mac], ['Source', a.mac], ['Type', l2 ? '0x0806 (ARP)' : '0x0800 (IPv4)']] }, ...layers],
      tags: { ...(l2 ? {} : { 'ip.src': a.ip, 'ip.dst': b.ip }), 'eth.src': a.mac.toLowerCase(), 'eth.dst': b.mac.toLowerCase(), ...tags } })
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
      [this.ipl(a, b, 'TCP (6)', len, a === PC ? 128 : 57), { name: 'Transmission Control Protocol', fields: [['Source port', String(sp)], ['Destination port', String(dp)], ['Sequence number', String(seq)], ['Acknowledgment number', f.includes('ACK') ? String(ack) : '0'], ['Flags', flags], ['Window', '64240'], ['Payload', `${app?.len ?? 0} bytes`]] }, ...(app ? [app.layer] : [])],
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

export const CAPTURES: Record<string, Capture> = {
  web: { id: 'web', title: 'One web page, from ARP to FIN', note: 'Captured on the PC 192.168.1.10 while it opened http://www.example.test/index.html.', packets: web.p },
  lan: { id: 'lan', title: 'Pinging a neighbour and a remote host', note: 'The PC pings 192.168.1.20 twice, then a host on the Internet once.', packets: lan.p },
  lease: { id: 'lease', title: 'A DHCP lease', note: 'A client joins the network and receives its configuration.', packets: lease.p },
  trouble: { id: 'trouble', title: 'Three failed connections', note: 'The user reports that a file share, the intranet and a web application do not work.', packets: trouble.p },
}

/** A small, documented subset of display-filter syntax: protocol names, `field == value`, `and`, `or`, `not`/`!`. */
export function filterPackets(ps: CapPacket[], expr: string): { packets: CapPacket[]; error?: string } {
  const e = expr.trim().toLowerCase()
  if (!e) return { packets: ps }
  const term = (raw: string): ((p: CapPacket) => boolean) | null => {
    const s = raw.trim(), neg = /^(not\s+|!)(?!=)/.exec(s)
    if (neg) { const f = term(s.slice(neg[0].length)); return f && ((p) => !f(p)) }
    if (/^[a-z]+$/.test(s)) return ['arp', 'dns', 'dhcp', 'http', 'icmp'].includes(s) ? (p) => p.proto.toLowerCase() === s : s === 'tcp' || s === 'udp' ? (p) => p.tags[s] === '1' : s === 'ip' ? (p) => !!p.tags['ip.src'] : null
    const m = /^([a-z.]+)\s*(==|!=)\s*(\S+)$/.exec(s)
    if (!m) return null
    const alias: Record<string, string[]> = { 'ip.addr': ['ip.src', 'ip.dst'], 'eth.addr': ['eth.src', 'eth.dst'], 'tcp.port': ['tcp.srcport', 'tcp.dstport'], 'udp.port': ['udp.srcport', 'udp.dstport'] }
    const keys = alias[m[1]] ?? [m[1]]
    if (!alias[m[1]] && !ps.some((p) => m[1] in p.tags)) return null
    return (p) => { const hit = keys.some((k) => p.tags[k] === m[3]); return m[2] === '==' ? hit : !hit }
  }
  const ors = e.split(/\s+or\s+|\s*\|\|\s*/).map((o) => o.split(/\s+and\s+|\s*&&\s*/).map(term))
  if (ors.some((o) => o.some((t) => !t))) return { packets: [], error: 'Filter not understood. Try: dns · tcp.port == 80 · ip.addr == 192.168.1.20 · tcp.flags.syn == 1 and tcp.flags.ack == 0' }
  return { packets: ps.filter((p) => ors.some((o) => o.every((t) => t!(p)))) }
}
