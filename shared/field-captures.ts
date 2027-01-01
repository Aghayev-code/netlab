/** One downloadable capture per module for the real-tool labs, built as real bytes and verified with tshark (tests/field.test.ts). */
import { writePcap } from './pcap.ts'
import { EAP, JOIN, WALK } from './air-samples.ts'
import { KERBEROS, RADIUS } from './aaa-samples.ts'
import { message, opt, textAnswer } from './dnstools.ts'
import { segments, type Slow } from './montools.ts'
import { appData, cat, Conn, d, enc, fill, get, hello, host, ip, mac, res, serverHello, sum, w, Wire, type Host } from './samples.ts'

interface IpOpt { ttl?: number; tos?: number; frag?: number; id?: number }
/** `Wire` with everything the ordinary captures do not need: header options, tags, IPv6, spanning tree, OSPF, radio. */
class Field extends Wire {
  link = 1
  frame(data: Uint8Array, ms: number) { this.now += ms / 1000; this.frames.push({ time: this.now, data, len: data.length, link: this.link }); return this }
  ipx(a: Host, b: Host, proto: number, body: Uint8Array, ms: number, o: IpOpt = {}) {
    const h = cat([0x45, o.tos ?? 0], w(20 + body.length), w(o.id ?? 0x2000 + this.frames.length), w(o.frag ?? 0), [o.ttl ?? a.ttl ?? 64, proto, 0, 0], ip(a.ip), ip(b.ip)); h.set(w(sum(h)), 10)
    return this.raw(cat(mac(b.mac), mac(a.mac), [8, 0], h, body), ms)
  }
  echo(a: Host, b: Host, reply: boolean, seq: number, ms = 1, o: IpOpt = {}, size = 32) { return this.ipx(a, b, 1, echo(reply, seq, size), ms, o) }
  ping(a: Host, b: Host, seq: number, ms = 1, rtt = 0.5) { return this.echo(a, b, false, seq, ms).echo(b, a, true, seq, rtt) }
  /** Runs `f`, then inserts an 802.1Q tag into every frame it produced. */
  tagged(vlan: number, f: () => void) { const n = this.frames.length; f(); for (const x of this.frames.slice(n)) { x.data = cat(x.data.slice(0, 12), [0x81, 0], w(vlan), x.data.slice(12)); x.len = x.data.length } return this }
  /** A TCP segment with options, for both the handshake and selective acknowledgements. */
  seg(a: Host, sp: number, b: Host, dp: number, fl: number, seq: number, ack: number, ms: number, o: { opt?: number[]; data?: Uint8Array; win?: number } = {}) {
    const opt = o.opt ?? [], t = cat(w(sp), w(dp), d(seq >>> 0), d(ack >>> 0), [(5 + opt.length / 4) << 4, fl], w(o.win ?? 502), [0, 0, 0, 0], opt, o.data ?? []); t.set(w(sum(cat(ip(a.ip), ip(b.ip), [0, 6], w(t.length), t))), 16)
    return this.ipx(a, b, 6, t, ms)
  }
  icmp6(sm: string, dm: string, src: number[], dst: number[], body: Uint8Array, ms: number, hop = 255) {
    const b = body.slice(); b.set(w(sum(cat(src, dst, d(b.length), [0, 0, 0, 58], b))), 2)
    return this.raw(cat(mac(dm), mac(sm), [0x86, 0xdd, 0x60, 0, 0, 0], w(b.length), [58, hop], src, dst, b), ms)
  }
}
const echo = (reply: boolean, seq: number, size: number) => { const m = cat([reply ? 0 : 8, 0, 0, 0], w(1), w(seq), Uint8Array.from({ length: size }, (_, i) => 97 + (i % 23))); m.set(w(sum(m)), 2); return m }
const as = (h: Host, m: string): Host => ({ ...h, mac: m }) // the same IP address seen behind another MAC address
const BC = 'FF:FF:FF:FF:FF:FF', PC = host('192.168.1.10', 10), PC2 = host('192.168.1.11', 11), SRV = host('192.168.1.20', 20), GW = host('192.168.1.1', 1), WEB = host('198.51.100.25')
const names = (n: string) => cat(...n.split('.').map((l) => cat([l.length], enc(l))), [0])

function firstLook() {
  const x = new Field(), out = as(WEB, GW.mac)
  x.arp(PC, GW, false, 0).arp(GW, PC, true).dns(true, PC, GW, 50001, 0x1101, 'library.example.test', null, 0.3).dns(false, GW, PC, 50001, 0x1101, 'library.example.test', WEB.ip, 14)
  new Conn(x, PC, 51000, out, 80, 21).open().up(get('library.example.test', '/books')).down(res('200 OK', 'Content-Type: text/html\r\n', '<li>Networks for everyone</li>'.repeat(20)), 9).close()
  x.ping(PC, SRV, 1, 900).ping(PC, SRV, 2, 1000)
  return x
}
function hubSwitch() {
  const x = new Field(), A = host('192.168.1.11', 11), B = host('192.168.1.12', 12), C = host('192.168.1.13', 13)
  x.arp(A, B, false, 0).arp(C, GW, false, 2100).arp(GW, C, true).ping(C, GW, 1).ping(C, GW, 2, 1000).arp(B, GW, false, 3000)
  x.at(60).arp(A, B, false, 0).arp(B, A, true); for (let i = 1; i < 5; i++) x.ping(A, B, i, i === 1 ? 1 : 1000)
  x.ping(C, GW, 3, 400)
  return x
}
function stacks() {
  const x = new Field(), out = as(WEB, GW.mac)
  x.arp(PC, GW, false, 0).arp(GW, PC, true).echo(PC, GW, false, 1, 500).echo(GW, PC, true, 1).dns(true, PC, GW, 50002, 0x1202, 'mail.example.test', null, 400).dns(false, GW, PC, 50002, 0x1202, 'mail.example.test', WEB.ip, 12)
  new Conn(x, PC, 51010, out, 80, 20).open().up(get('mail.example.test', '/')).down(res('200 OK', '', 'hello'), 6).close()
  new Conn(x, PC, 51011, out, 443, 20).open(300).up(hello('mail.example.test')).down(serverHello(), 1).up(appData(200)).down(appData(700), 9).close()
  return x
}
function handshake() {
  const x = new Field(), a = host('198.51.100.25'), silent = host('203.0.113.9')
  new Conn(x, PC, 51020, a, 443, 30).open(0).up(hello('shop.example.test')).down(serverHello(), 1).up(appData(180)).down(appData(1200), 12).close()
  x.at(2); new Conn(x, PC, 51021, a, 8080, 30).refuse()
  for (const t of [4, 5, 7, 11]) { x.at(t); new Conn(x, PC, 51022, silent, 443, 0).syn(0) }
  return x
}
/** Four connections, four stories: a lost segment, a receiver that cannot keep up, a crash, and a connection that a firewall has forgotten. */
function tcpStories() {
  const x = new Field(), W = { ...host('198.51.100.25'), mac: GW.mac }, A = { ...host('198.51.100.40'), mac: GW.mac }, syn = (scale: number, mss = 1460) => [2, 4, ...w(mss), 1, 1, 4, 2, 1, 3, 3, scale], sack = (l: number, r: number) => [1, 1, 5, 10, ...d(l), ...d(r)]
  // stream 0: segment 2 of 6 is missing, three duplicate ACKs with SACK, fast retransmission
  let c = 0x21000000, s = 0x51000000; const L = 1448, head = `HTTP/1.1 200 OK\r\nServer: demo\r\nContent-Type: text/csv\r\nContent-Length: 8609\r\n\r\n`, file = cat(enc(head), fill(L * 6 - head.length))
  x.seg(PC, 51400, W, 80, 2, c, 0, 0, { opt: syn(7), win: 64240 }).seg(W, 80, PC, 51400, 18, s, c + 1, 40, { opt: syn(7), win: 65160 }).seg(PC, 51400, W, 80, 16, ++c, ++s, 0.1)
  const q = get('files.example.test', '/readings.csv'); x.seg(PC, 51400, W, 80, 24, c, s, 0.3, { data: q }).seg(W, 80, PC, 51400, 16, s, c + q.length, 40, { win: 509 }); c += q.length
  const part = (i: number, ms: number) => x.seg(W, 80, PC, 51400, i === 6 ? 24 : 16, s + (i - 1) * L, c, ms, { data: file.slice((i - 1) * L, i * L), win: 509 }), ack = (n: number, opt?: number[]) => x.seg(PC, 51400, W, 80, 16, c, s + n * L, 0.1, { opt })
  part(1, 5); ack(1); part(3, 0.4); ack(1, sack(s + 2 * L, s + 3 * L)); part(4, 0.2); ack(1, sack(s + 2 * L, s + 4 * L)); part(5, 0.2); ack(1, sack(s + 2 * L, s + 5 * L)); part(6, 0.2); ack(1, sack(s + 2 * L, s + 6 * L)); part(2, 41.2); ack(6)
  // stream 1: the PC reads slowly; window falls to zero, probe, window update
  x.at(3); c = 0x22000000; s = 0x52000000
  x.seg(PC, 51401, SRV, 8000, 2, c, 0, 0, { opt: syn(0), win: 4380 }).seg(SRV, 8000, PC, 51401, 18, s, c + 1, 0.4, { opt: syn(7), win: 64240 }).seg(PC, 51401, SRV, 8000, 16, ++c, ++s, 0.1, { win: 4380 })
  for (let i = 0; i < 3; i++) x.seg(SRV, 8000, PC, 51401, i === 2 ? 24 : 16, s + i * 1460, c, i ? 0.1 : 1, { data: fill(1460) })
  s += 4380; x.seg(PC, 51401, SRV, 8000, 16, c, s, 0.2, { win: 0 })
  for (const t of [220, 440]) x.seg(SRV, 8000, PC, 51401, 16, s - 1, c, t, { win: 502 }).seg(PC, 51401, SRV, 8000, 16, c, s, 0.1, { win: 0 })
  x.seg(PC, 51401, SRV, 8000, 16, c, s, 380, { win: 4380 }).seg(SRV, 8000, PC, 51401, 24, s, c, 0.3, { data: fill(900) }).seg(PC, 51401, SRV, 8000, 16, c, s + 900, 0.2, { win: 3480 })
  // stream 2: accepted, asked, reset
  x.at(8); const r = new Conn(x, PC, 51402, W, 8081, 40).open(0).up(get('orders.example.test', '/list')); x.tcp(W, 8081, PC, 51402, 20, r.s, r.c, null, 310, 0)
  // stream 3: quiet for an hour, then no answer any more
  x.at(20); const k = new Conn(x, PC, 51403, A, 4700, 25).open(0).up(enc('SELECT 1;')).down(enc('1 row'), 2); let pause = 0.3
  x.at(3620); x.tcp(PC, 51403, A, 4700, 24, k.c, k.s, enc('SELECT name FROM parts;'), 0); for (let i = 0; i < 5; i++) { x.now += pause; x.tcp(PC, 51403, A, 4700, 24, k.c, k.s, enc('SELECT name FROM parts;'), 0); pause *= 2 }
  return x
}
function ethernetMix() {
  const x = new Field(), tlv = (t: number, v: Uint8Array | number[]) => cat(w((t << 9) | v.length), v)
  x.frame(cat(mac('01:80:C2:00:00:0E'), mac('02:00:5E:00:02:0E'), [0x88, 0xcc], tlv(1, cat([4], mac('02:00:5E:00:02:00'))), tlv(2, cat([5], enc('Gi1/0/14'))), tlv(3, w(120)), tlv(5, enc('SW-FLOOR2')), tlv(6, enc('48-port access switch')), tlv(0, [])), 0)
  x.arp(PC, GW, false, 300).arp(GW, PC, true)
  x.udp({ ...PC, ttl: 255 }, 5353, { ip: '224.0.0.251', mac: '01:00:5E:00:00:FB' }, 5353, cat(w(0), w(0), w(1), w(0), w(0), w(0), names('_printer._tcp.local'), w(12), w(1)), 700)
  const ll = [0xfe, 0x80, 0, 0, 0, 0, 0, 0, 0, 0, 0x5e, 0xff, 0xfe, 0, 0, 0x10]
  x.icmp6(PC.mac, '33:33:00:00:00:02', ll, [0xff, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2], cat([133, 0, 0, 0, 0, 0, 0, 0, 1, 1], mac(PC.mac)), 200)
  const phone: Host = { ip: '192.168.1.77', mac: 'DA:A1:19:3C:52:08' }; x.arp(phone, GW, false, 900).arp(GW, phone, true).ping(phone, GW, 1)
  x.dns(true, PC, GW, 50003, 0x1303, 'www.example.test', null, 100).dns(false, GW, PC, 50003, 0x1303, 'www.example.test', WEB.ip, 13)
  return x
}
function igmpJoins() {
  const x = new Field(), SWQ = host('10.4.0.2', 2), R = host('10.4.0.1', 1), TV = host('10.4.0.31', 31), TV2 = host('10.4.0.32', 32), NEW = host('10.4.0.40', 40), G = '239.20.1.17', g = (a: string) => `01:00:5E:${a.split('.').slice(1).map((v, i) => (+v & (i ? 255 : 127)).toString(16).padStart(2, '0')).join(':').toUpperCase()}`
  const igmp = (a: Host, dst: string, body: number[], ms: number) => { const b = Uint8Array.from(body); b.set(w(sum(b)), 2); const h = cat([0x46, 0xc0], w(24 + b.length), w(0), w(0), [1, 2, 0, 0], ip(a.ip), ip(dst), [0x94, 4, 0, 0]); h.set(w(sum(h)), 10); const f = cat(mac(g(dst)), mac(a.mac), [8, 0], h, b); return x.raw(f, ms) }
  const grp = (a: string) => a.split('.').map(Number), query = (a: Host, ms: number, group?: string) => igmp(a, group ?? '224.0.0.1', [0x11, group ? 10 : 100, 0, 0, ...grp(group ?? '0.0.0.0')], ms), report = (a: Host, group: string, ms: number) => igmp(a, group, [0x16, 0, 0, 0, ...grp(group)], ms)
  query(SWQ, 0); query(R, 900); report(TV, G, 2100); report(TV2, '239.20.1.5', 1800)
  igmp(NEW, '224.0.0.22', [0x22, 0, 0, 0, 0, 0, 0, 1, 3, 0, 0, 1, ...grp('232.1.1.9'), ...grp('10.9.0.80')], 2500)
  query(R, 118600); report(TV, G, 3300); report(TV2, '239.20.1.5', 1200)
  igmp(TV, '224.0.0.2', [0x17, 0, 0, 0, ...grp(G)], 31000); query(R, 2, G); query(R, 1000, G)
  return x
}
function fragments() {
  const x = new Field(), S = host('198.51.100.25')
  for (const [a, b, r, id] of [[PC, S, false, 0x3001], [S, PC, true, 0x7001]] as const) { const m = echo(r, 1, 3000); for (let o = 0; o < m.length; o += 1480) x.ipx(a, b, 1, m.subarray(o, o + 1480), o ? 0.1 : r ? 24 : 0, { id, frag: (o + 1480 < m.length ? 0x2000 : 0) | (o / 8), ttl: r ? 52 : 64 }) }
  const phone = host('192.168.1.40', 40), voip = host('203.0.113.30'); x.at(1)
  for (let i = 0; i < 6; i++) { const rtp = cat([0x80, 0], w(700 + i), d(16000 + i * 160), d(0x5eed), new Uint8Array(160).fill(0xd5)), seg = cat(w(16384), w(20000), w(8 + rtp.length), [0, 0], rtp); x.ipx(phone, voip, 17, seg, i ? 20 : 0, { tos: 0xb8 }) }
  x.echo(PC, host('203.0.113.99'), false, 2, 400, { ttl: 1 }); const orig = x.frames.at(-1)!.data.subarray(14, 42); x.icmp({ ...GW, ttl: 64 }, PC, 11, 0, cat([0, 0, 0, 0], orig), 0.6)
  return x
}
/** The cable of a server: requests arrive from one router, answers leave through another one. Ping does not mind, TCP behind a stateful firewall does. */
function twoWays() {
  const x = new Field(), S = host('10.9.0.5', 5), c: Host = { ip: '10.1.0.10', mac: '02:00:5E:00:01:01', ttl: 125 }, out = as(c, '02:00:5E:00:02:01'), syn = [2, 4, 5, 180, 1, 1, 4, 2]
  for (let i = 1; i < 5; i++) x.echo(c, S, false, i, i === 1 ? 0 : 1000).echo({ ...S, ttl: 64 }, out, true, i, 0.2)
  x.at(6); const sv = { ...S, ttl: 64 }; for (const ms of [0, 1000, 2000, 4000]) x.seg(c, 51600, sv, 443, 2, 0x31000000, 0, ms, { opt: syn, win: 64240 }).seg(sv, 443, out, 51600, 18, 0x61000000, 0x31000001, 0.1, { opt: syn, win: 64240 })
  x.at(20); const d2: Host = { ip: '10.2.0.10', mac: out.mac, ttl: 125 }; x.seg(d2, 51700, sv, 443, 2, 0x32000000, 0, 0, { opt: syn, win: 64240 }).seg(sv, 443, d2, 51700, 18, 0x62000000, 0x32000001, 0.1, { opt: syn, win: 64240 }).seg(d2, 51700, sv, 443, 16, 0x32000001, 0x62000001, 9)
  return x
}
/** One end of a bundle speaks LACP. At first nobody answers, then the other end is configured as passive. */
function lacpTalk() {
  const x = new Field(), A = '02:00:5E:00:0A:01', B = '02:00:5E:00:0B:01', none = '00:00:00:00:00:00'
  const side = (sys: string, key: number, port: number, state: number, prio = 32768) => cat(w(sys === none ? 0 : prio), mac(sys), w(key), w(sys === none ? 0 : 32768), w(port), [state, 0, 0, 0])
  const pdu = (from: string, actor: Uint8Array, partner: Uint8Array, ms: number) => x.raw(cat(mac('01:80:C2:00:00:02'), mac(from), [0x88, 0x09, 1, 1, 1, 20], actor, [2, 20], partner, [3, 16], w(0), new Array(12).fill(0), [0, 0], new Array(50).fill(0)), ms)
  const nobody = side(none, 0, 0, 0x02), portA = '02:00:5E:00:0A:11', portB = '02:00:5E:00:0B:11'
  for (let i = 0; i < 5; i++) pdu(portA, side(A, 1, 17, 0x47), nobody, i ? 1000 : 0) // active, short timeout, aggregatable, defaulted
  pdu(portB, side(B, 7, 33, 0x06), side(A, 1, 17, 0x47), 400); pdu(portA, side(A, 1, 17, 0x0f), side(B, 7, 33, 0x06), 20)
  pdu(portB, side(B, 7, 33, 0x3e), side(A, 1, 17, 0x0f), 30); pdu(portA, side(A, 1, 17, 0x3f), side(B, 7, 33, 0x3e), 20)
  pdu(portB, side(B, 7, 33, 0x3e), side(A, 1, 17, 0x3f), 15); for (let i = 0; i < 2; i++) { pdu(portA, side(A, 1, 17, 0x3f), side(B, 7, 33, 0x3e), 950); pdu(portB, side(B, 7, 33, 0x3e), side(A, 1, 17, 0x3f), 50) }
  return x
}
/** A laptop checks its address properly. Five minutes later a printer with the same address is switched on and does not ask. */
function twoClaims() {
  const x = new Field(), lap = host('10.1.5.50', 0x11), prn = host('10.1.5.50', 0x22), n = host('10.1.5.20', 0x20), Z = '0.0.0.0', NO = '00:00:00:00:00:00'
  const arp = (op: 1 | 2, from: Host, sip: string, tm: string, tip: string, to: string, at: number) => x.at(at).raw(cat(mac(to), mac(from.mac), [8, 6, 0, 1, 8, 0, 6, 4, 0, op], mac(from.mac), ip(sip), mac(tm), ip(tip), new Array(18).fill(0)), 0)
  for (const t of [0, 1.3, 2.9]) arp(1, lap, Z, NO, lap.ip, BC, t)
  for (const t of [4.9, 6.9]) arp(1, lap, lap.ip, NO, lap.ip, BC, t)
  arp(1, n, n.ip, NO, lap.ip, BC, 60); arp(2, lap, lap.ip, n.mac, n.ip, n.mac, 60.0004)
  x.at(60.001).echo(n, lap, false, 1, 0, { ttl: 128 }).echo(lap, n, true, 1, 0.6, { ttl: 128 })
  arp(1, prn, prn.ip, NO, prn.ip, BC, 300); arp(1, lap, lap.ip, NO, lap.ip, BC, 300.02)
  arp(1, n, n.ip, NO, lap.ip, BC, 330); arp(2, lap, lap.ip, n.mac, n.ip, n.mac, 330.0004); arp(2, prn, prn.ip, n.mac, n.ip, n.mac, 330.0021)
  x.at(330.003).echo(n, prn, false, 2, 0, { ttl: 128 }).echo(prn, n, true, 2, 1.9, { ttl: 64 })
  return x
}
function wrongMask() {
  const x = new Field(), g = host('192.168.50.65', 1), a = host('192.168.50.70', 70), b = host('192.168.50.71', 71), far = as(host('192.168.50.140', 140), g.mac), hid = host('192.168.50.140', 140)
  x.arp(a, g, false, 0).arp(g, a, true); for (let i = 1; i < 4; i++) x.ping(a, far, i, i === 1 ? 0.3 : 1000, 1.1)
  x.arp(b, g, false, 1500).arp(g, b, true).ping(b, g, 1); for (let i = 0; i < 4; i++) x.arp(b, hid, false, i ? 1000 : 800)
  x.udp(a, 5005, { ip: '192.168.50.127', mac: BC }, 5005, fill(50), 500).udp(b, 5005, { ip: '192.168.50.255', mac: BC }, 5005, fill(50), 500)
  return x
}
function ipv6Join() {
  const x = new Field(), M = '02:00:5E:00:00:10', R = '02:00:5E:00:00:01', z = new Array(16).fill(0), iid = [0, 0, 0x5e, 0xff, 0xfe, 0, 0, 0x10]
  const ll = [0xfe, 0x80, 0, 0, 0, 0, 0, 0, ...iid], rl = [0xfe, 0x80, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1], gl = [0x20, 1, 0x0d, 0xb8, 0, 0x50, 0, 1, ...iid], all = (n: number) => [0xff, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, n], sol = [0xff, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0xff, 0, 0, 0x10], srv = [0x20, 1, 0x0d, 0xb8, 0, 0xff, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0x25]
  x.icmp6(M, '33:33:FF:00:00:10', z, sol, cat([135, 0, 0, 0, 0, 0, 0, 0], ll), 0).icmp6(M, '33:33:00:00:00:02', ll, all(2), cat([133, 0, 0, 0, 0, 0, 0, 0, 1, 1], mac(M)), 1000)
  x.icmp6(R, '33:33:00:00:00:01', rl, all(1), cat([134, 0, 0, 0, 64, 0], w(1800), d(0), d(0), [1, 1], mac(R), [5, 1, 0, 0], d(1492), [3, 4, 64, 0xc0], d(86400), d(14400), d(0), [0x20, 1, 0x0d, 0xb8, 0, 0x50, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0]), 3)
  x.icmp6(M, '33:33:FF:00:00:10', z, sol, cat([135, 0, 0, 0, 0, 0, 0, 0], gl), 20)
  x.icmp6(M, '33:33:FF:00:00:01', ll, [0xff, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0xff, 0, 0, 1], cat([135, 0, 0, 0, 0, 0, 0, 0], rl, [1, 1], mac(M)), 1100).icmp6(R, M, rl, ll, cat([136, 0, 0, 0, 0xe0, 0, 0, 0], rl, [2, 1], mac(R)), 0.5)
  for (let i = 1; i < 4; i++) x.icmp6(M, R, gl, srv, cat([128, 0, 0, 0], w(1), w(i), fill(32)), i === 1 ? 0.2 : 1000, 64).icmp6(R, M, srv, gl, cat([129, 0, 0, 0], w(1), w(i), fill(32)), 18, 57)
  return x
}
/** A network whose router sends its hosts to a DHCPv6 server: M and O set, A off. */
function dhcp6() {
  const x = new Field(), M = '02:00:5E:00:00:21', R = '02:00:5E:00:00:01', S = '02:00:5E:00:00:53', z = new Array(16).fill(0), g = (...t: number[]) => [0x20, 1, 0x0d, 0xb8, 0, 0x60, 0, 1, 0, 0, 0, 0, 0, 0, ...t], all = (...t: number[]) => [0xff, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...t], ll = (...t: number[]) => [0xfe, 0x80, 0, 0, 0, 0, 0, 0, ...t]
  const me = ll(0x8c, 1, 0x77, 0xff, 0xfe, 2, 0x5a, 0x90), rl = ll(0, 0, 0, 0, 0, 0, 0, 1), sl = ll(0, 0, 0, 0, 0, 0, 0, 0x53), addr = g(1, 0xa7), dns = g(0, 0x53), TID = [0x5a, 0x17, 0xc4]
  const opt = (code: number, ...v: (Uint8Array | number[])[]) => { const b = cat(...v); return cat(w(code), w(b.length), b) }, duid = (m: string) => cat([0, 3, 0, 1], mac(m)), ia = (a?: number[]) => opt(3, d(0x1a02005e), d(a ? 43200 : 0), d(a ? 69120 : 0), a ? opt(5, a, d(86400), d(172800)) : [])
  const send = (type: number, up: boolean, opts: Uint8Array[], ms: number) => {
    const [sm, dm, src, dst] = up ? [M, '33:33:00:01:00:02', me, all(0, 1, 0, 2)] : [S, M, sl, me], u = cat(w(up ? 546 : 547), w(up ? 547 : 546), [0, 0, 0, 0], [type], TID, ...opts); u.set(w(u.length), 4); u.set(w(sum(cat(src, dst, d(u.length), [0, 0, 0, 17], u))), 6)
    x.raw(cat(mac(dm), mac(sm), [0x86, 0xdd, 0x60, 0, 0, 0], w(u.length), [17, up ? 1 : 64], src, dst, u), ms)
  }
  const ask = opt(6, w(23), w(24)), el = (n: number) => opt(8, w(n)), cid = opt(1, duid(M)), sid = opt(2, duid(S)), ns = opt(23, dns)
  x.icmp6(M, '33:33:FF:02:5A:90', z, all(0xff, 2, 0x5a, 0x90).map((v, i) => (i === 11 ? 1 : v)), cat([135, 0, 0, 0, 0, 0, 0, 0], me), 0).icmp6(M, '33:33:00:00:00:02', me, all(0, 0, 0, 2), cat([133, 0, 0, 0, 0, 0, 0, 0, 1, 1], mac(M)), 1000)
  x.icmp6(R, '33:33:00:00:00:01', rl, all(0, 0, 0, 1), cat([134, 0, 0, 0, 64, 0xc0], w(1800), d(0), d(0), [1, 1], mac(R), [3, 4, 64, 0x80], d(86400), d(14400), d(0), g(0, 0)), 4)
  send(1, true, [cid, ia(), ask, el(0)], 30); send(2, false, [cid, sid, ia(addr), ns], 3); send(3, true, [cid, sid, ia(addr), ask, el(104)], 1040); send(7, false, [cid, sid, ia(addr), ns], 4)
  x.icmp6(M, '33:33:FF:00:01:A7', z, all(0xff, 0, 1, 0xa7).map((v, i) => (i === 11 ? 1 : v)), cat([135, 0, 0, 0, 0, 0, 0, 0], addr), 5)
  x.icmp6(M, '33:33:FF:00:00:53', addr, all(0xff, 0, 0, 0x53).map((v, i) => (i === 11 ? 1 : v)), cat([135, 0, 0, 0, 0, 0, 0, 0], dns, [1, 1], mac(M)), 1100).icmp6(S, M, dns, addr, cat([136, 0, 0, 0, 0x60, 0, 0, 0], dns, [2, 1], mac(S)), 0.4)
  for (let i = 1; i < 3; i++) x.icmp6(M, S, addr, dns, cat([128, 0, 0, 0], w(7), w(i), fill(32)), i === 1 ? 0.2 : 1000, 64).icmp6(S, M, dns, addr, cat([129, 0, 0, 0], w(7), w(i), fill(32)), 0.5, 64)
  return x
}
function rootChange() {
  const x = new Field(), id = (prio: number, m: string) => cat(w(prio), mac(m)), OLD = '02:00:5E:00:03:01', NEW = '02:00:5E:00:03:99', ME = '02:00:5E:00:03:02'
  const bpdu = (root: Uint8Array, cost: number, br: Uint8Array, fl: number, age: number, port: number, ms: number) => x.raw(cat(mac('01:80:C2:00:00:00'), mac(ME), w(38), [0x42, 0x42, 3, 0, 0, 0, 0, fl], root, d(cost), br, w(port), w(age * 256), w(20 * 256), w(2 * 256), w(15 * 256)), ms)
  for (let i = 0; i < 8; i++) bpdu(id(24576, OLD), 4, id(32768, ME), 0, 1, 0x8005, i ? 2000 : 0)
  for (let i = 0; i < 8; i++) bpdu(id(4096, NEW), 19, id(32768, ME), i > 0 && i < 6 ? 1 : 0, 1, 0x8005, 2000)
  return x
}
function trunk() {
  const x = new Field(), g10 = host('10.0.10.1', 1), a = host('10.0.10.15', 15), g20 = host('10.0.20.1', 1), p = host('10.0.20.33', 33), t = host('10.0.99.2', 2), t1 = host('10.0.99.1', 1)
  x.tagged(10, () => { x.arp(a, g10, false, 0).arp(g10, a, true).ping(a, g10, 1).ping(a, g10, 2, 1000) }).tagged(20, () => { x.arp(p, g20, false, 200).arp(g20, p, true).ping(p, g20, 1) })
  x.ping(t, t1, 1, 700)
  x.tagged(20, () => { x.echo(p, as(host('10.0.10.15', 15), g20.mac), false, 9, 500) }).tagged(10, () => { x.echo(as(p, g10.mac), a, false, 9, 0.2, { ttl: 63 }) })
  x.tagged(1, () => x.tagged(20, () => { x.echo(host('10.0.20.200', 200), p, false, 66, 900) }))
  return x
}
/** A trunk with native VLAN 1 on the left and 99 on the right: what the right side sends in VLAN 99 arrives on the left in VLAN 1. */
function leakingTrunk() {
  const x = new Field(), a = host('10.8.10.11', 11), b = host('10.8.10.12', 12), p = host('10.8.20.21', 21), q = host('10.8.20.22', 22), left = host('10.8.99.2', 2), right = host('10.8.99.3', 3)
  x.tagged(10, () => { x.arp(a, b, false, 0).arp(b, a, true).ping(a, b, 1) }); x.tagged(20, () => { x.arp(p, q, false, 120).arp(q, p, true).ping(p, q, 1) })
  for (let i = 0; i < 4; i++) { x.tagged(99, () => x.arp(left, right, false, i ? 800 : 300)); x.arp(right, left, true, 0.4); if (i < 3) x.tagged(10, () => x.ping(a, b, i + 2, 200)) }
  return x
}
function twoNetworks() {
  const x = new Field(), srv = host('10.0.2.20', 20), r1l = '02:00:5E:00:00:01', r1r = '02:00:5E:00:01:01', a = host('10.0.1.10', 10), lost = host('10.9.9.9')
  for (let i = 1; i < 4; i++) x.echo(a, as(srv, r1l), false, i, i === 1 ? 0 : 1000).echo(as(a, r1r), srv, false, i, 0.1, { ttl: 63 }).echo(srv, as(a, r1r), true, i, 0.4, { ttl: 128 }).echo(as(srv, r1l), a, true, i, 0.1, { ttl: 127 })
  const R1 = '02:00:5E:00:02:01', R2 = '02:00:5E:00:02:02'; x.at(5)
  for (let t = 7; t >= 1; t--) x.echo({ ...a, mac: t % 2 ? R1 : R2 }, { ...lost, mac: t % 2 ? R2 : R1 }, false, 50, 0.2, { ttl: t, id: 0x4444 })
  x.icmp({ ip: '10.0.0.2', mac: R2, ttl: 64 }, { ...a, mac: R1 }, 11, 0, cat([0, 0, 0, 0], x.frames.at(-1)!.data.subarray(14, 42)), 0.3)
  return x
}
function ospf() {
  const x = new Field(), G = '01:00:5E:00:00:05'
  const send = (n: number, hi: number, nb: number[], ms: number) => { const p = cat([2, 1], w(44 + nb.length * 4), [n, n, n, n], d(0), w(0), w(0), d(0), d(0), [255, 255, 255, 0], w(hi), [2, 1], d(hi * 4), [10, 0, 0, 3], nb.includes(1) || n === 1 ? [10, 0, 0, 1] : d(0), ...nb.map((k) => [k, k, k, k])); p.set(w(sum(p)), 12); x.ipx({ ip: `10.0.0.${n}`, mac: `02:00:5E:00:04:0${n}`, ttl: 1 }, { ip: '224.0.0.5', mac: G }, 89, p, ms, { tos: 0xc0 }) }
  for (let i = 0; i < 4; i++) { send(1, 10, [3], i ? 1200 : 0); send(2, 5, [], 800); send(3, 10, [1], 3000); send(2, 5, [], 1200); x.now += 3.8 }
  return x
}
function twoServers() {
  const x = new Field(), M = '02:00:5E:00:00:2A', none: Host = { ip: '0.0.0.0', mac: M, ttl: 128 }, all: Host = { ip: '255.255.255.255', mac: BC }, bad = host('192.168.1.66', 66)
  const msg = (from: Host, server: boolean, type: number, yi: string, opts: Uint8Array, ms: number) => x.udp(from, server ? 67 : 68, all, server ? 68 : 67, cat([server ? 2 : 1, 1, 6, 0], d(0x3903f326), w(0), w(0x8000), d(0), ip(yi), d(0), d(0), mac(M), new Uint8Array(10 + 192), [99, 130, 83, 99, 53, 1, type], opts, [255], new Uint8Array(20)), ms)
  const offer = (s: Host, gw: string, dns: string, lease: number) => cat([54, 4], ip(s.ip), [51, 4], d(lease), [1, 4, 255, 255, 255, 0, 3, 4], ip(gw), [6, 4], ip(dns)), z = '0.0.0.0', good = offer(GW, GW.ip, '192.168.1.5', 86400), evil = offer(bad, bad.ip, bad.ip, 600)
  msg(none, false, 1, z, cat([12, 7], enc('LAPTOP7'), [55, 3, 1, 3, 6]), 0); msg(bad, true, 2, '192.168.1.151', evil, 0.8); msg(GW, true, 2, '192.168.1.118', good, 7)
  msg(none, false, 3, z, cat([50, 4], ip('192.168.1.151'), [54, 4], ip(bad.ip), [12, 7], enc('LAPTOP7')), 3); msg(bad, true, 5, '192.168.1.151', evil, 0.9)
  const me: Host = { ip: '192.168.1.151', mac: M }; x.arp(me, bad, false, 800).arp(bad, me, true).dns(true, me, bad, 50009, 0x2202, 'bank.example.test', null, 300).dns(false, bad, me, 50009, 0x2202, 'bank.example.test', bad.ip, 0.7)
  return x
}
/** A laptop comes from another network (NAK), gets an address that a printer already uses (Decline), then a free one. A second device finds no address left. */
function leaseTrouble() {
  const x = new Field(), S = host('10.70.20.5', 5), L = '02:00:5E:00:20:01', T = '02:00:5E:00:20:07', P = '02:00:5E:00:20:60', z = '0.0.0.0', all: Host = { ip: '255.255.255.255', mac: BC }
  const msg = (m: string, xid: number, type: number, yi: string, opts: Uint8Array, ms: number, server = false) => x.udp(server ? S : { ip: z, mac: m, ttl: 128 }, server ? 67 : 68, all, server ? 68 : 67, cat([server ? 2 : 1, 1, 6, 0], d(xid), w(0), w(0x8000), d(0), ip(yi), d(0), d(0), mac(m), new Uint8Array(10 + 192), [99, 130, 83, 99, 53, 1, type], opts, [255], new Uint8Array(20)), ms)
  const want = (a: string) => cat([50, 4], ip(a)), by = cat([54, 4], ip(S.ip)), lease = cat(by, [51, 4], d(3600), [1, 4, 255, 255, 255, 0, 3, 4], ip('10.70.20.1'), [6, 4], ip('10.70.99.53')), name = (n: string) => cat([12, n.length], enc(n))
  const arp = (op: 1 | 2, from: string, sip: string, tm: string, tip: string, to: string, ms: number) => x.raw(cat(mac(to), mac(from), [8, 6, 0, 1, 8, 0, 6, 4, 0, op], mac(from), ip(sip), mac(tm), ip(tip), new Array(18).fill(0)), ms), NO = '00:00:00:00:00:00'
  const dora = (m: string, xid: number, a: string, n: string, ms: number) => { msg(m, xid, 1, z, name(n), ms); msg(m, xid, 2, a, lease, 0.7, true); msg(m, xid, 3, z, cat(want(a), by, name(n)), 28); msg(m, xid, 5, a, lease, 0.8, true) }
  msg(L, 0xf66df31d, 3, z, cat(want('10.70.30.55'), name('LAPTOP3')), 0); msg(L, 0xf66df31d, 6, z, by, 0.6, true)
  dora(L, 0x303b5234, '10.70.20.100', 'LAPTOP3', 3.1); arp(1, L, z, NO, '10.70.20.100', BC, 42); arp(2, P, '10.70.20.100', L, z, L, 0.3)
  msg(L, 0x48927069, 4, z, cat(want('10.70.20.100'), by), 53); dora(L, 0xa537d401, '10.70.20.101', 'LAPTOP3', 2064); for (let i = 0; i < 3; i++) arp(1, L, z, NO, '10.70.20.101', BC, i ? 1100 : 45)
  x.at(30); for (const ms of [0, 4000, 8000, 16000]) msg(T, 0x7f392d3f, 1, z, name('TABLET5'), ms)
  return x
}
function dnsMix() {
  const x = new Field(), S = host('192.168.1.5', 5), nm = names, q = (id: number, n: string, t: number, ms: number) => x.udp(PC, 50100 + id, S, 53, cat(w(id), [1, 0], w(1), w(0), w(0), w(0), nm(n), w(t), w(1)), ms)
  const a = (id: number, n: string, t: number, fl: number, rr: Uint8Array[], ms: number) => x.udp(S, 53, PC, 50100 + id, cat(w(id), w(fl), w(1), w(rr.length), w(0), w(0), nm(n), w(t), w(1), ...rr), ms), rr = (n: Uint8Array | number[], t: number, ttl: number, v: Uint8Array | number[]) => cat(n, w(t), w(1), d(ttl), w(v.length), v)
  q(1, 'www.example.test', 1, 0); a(1, 'www.example.test', 1, 0x8180, [rr([0xc0, 12], 5, 3600, nm('web.hosting.test')), rr(nm('web.hosting.test'), 1, 60, ip('198.51.100.25'))], 21)
  q(2, 'intranet.exmaple.test', 1, 600); a(2, 'intranet.exmaple.test', 1, 0x8183, [], 18); q(3, 'example.test', 15, 500); a(3, 'example.test', 15, 0x8180, [rr([0xc0, 12], 15, 3600, cat(w(20), nm('mx2.example.test'))), rr([0xc0, 12], 15, 3600, cat(w(10), nm('mx1.example.test')))], 24)
  q(4, 'reports.example.test', 1, 700); a(4, 'reports.example.test', 1, 0x8180, [rr([0xc0, 12], 1, 300, ip('203.0.113.70'))], 1840); q(5, 'www.example.test', 1, 900); a(5, 'www.example.test', 1, 0x8180, [rr([0xc0, 12], 5, 3598, nm('web.hosting.test')), rr(nm('web.hosting.test'), 1, 55, ip('198.51.100.25'))], 0.4)
  q(6, 'files.example.test', 1, 300); a(6, 'files.example.test', 1, 0x8182, [], 5)
  return x
}
/** Short and long answers: one fits, one needs TCP, and with the second server TCP is blocked. */
function dnsLong() {
  const x = new Field(), S = host('192.168.1.5', 5), T = host('192.168.1.6', 6), q = (id: number, n: string) => message(id, 0x0100, n, 16, [], [], [opt(1232)]), cut = (id: number, n: string) => message(id, 0x8380, n, 16, [], [], [opt(1232)])
  const full = (id: number, n: string, k: number) => message(id, 0x8180, n, 16, textAnswer('abcdefgh'.slice(0, k).split('')), [], [opt(1232)]), framed = (b: Uint8Array) => cat(w(b.length), b)
  x.udp(PC, 50301, S, 53, q(0x31, 'note.example.test'), 0).udp(S, 53, PC, 50301, full(0x31, 'note.example.test', 3), 14)
  x.at(2).udp(PC, 50302, S, 53, q(0x32, 'keys.example.test'), 0).udp(S, 53, PC, 50302, cut(0x32, 'keys.example.test'), 11)
  const all = framed(full(0x33, 'keys.example.test', 8)), c = new Conn(x, PC, 51301, S, 53, 0.4).open().up(framed(q(0x33, 'keys.example.test'))); c.down(all.slice(0, 1460), 3, false).down(all.slice(1460), 0.1).close()
  x.at(6).udp(PC, 50304, T, 53, q(0x34, 'keys.example.test'), 0).udp(T, 53, PC, 50304, cut(0x34, 'keys.example.test'), 12)
  const t = new Conn(x, PC, 51302, T, 53, 0.4); for (const ms of [0.3, 1000, 2000, 4000]) t.syn(ms)
  x.at(20).udp(PC, 50305, T, 53, q(0x35, 'note.example.test'), 0).udp(T, 53, PC, 50305, full(0x35, 'note.example.test', 3), 13)
  return x
}
function insideOutside() {
  const x = new Field(), P = '203.0.113.5', S = host('198.51.100.25'), R = GW.mac, O = '02:00:5E:00:05:05', ISP = '02:00:5E:00:05:01'
  const flow = (h: Host, sp: number, out: number, at: number) => { const a = 0x1000 * sp, b = 0x2000 * sp, i = as(S, R), o = as(S, ISP), pub: Host = { ip: P, mac: O, ttl: 63 }, g = get('www.example.test', `/${h.ip.split('.')[3]}`); x.at(at)
    x.tcp(h, sp, i, 80, 2, a, 0, null, 0).tcp(pub, out, o, 80, 2, a, 0, null, 0.1).tcp(o, 80, pub, out, 18, b, a + 1, null, 20).tcp({ ...i, ttl: 55 }, 80, h, sp, 18, b, a + 1, null, 0.1).tcp(h, sp, i, 80, 16, a + 1, b + 1, null, 0.1).tcp(pub, out, o, 80, 16, a + 1, b + 1, null, 0.1).tcp(h, sp, i, 80, 24, a + 1, b + 1, g, 0.2).tcp(pub, out, o, 80, 24, a + 1, b + 1, g, 0.1) }
  flow(PC, 50000, 50000, 0); flow(PC2, 50000, 62001, 0.5); flow(host('192.168.1.12', 12), 50444, 50444, 1)
  return x
}
function mail() {
  const x = new Field(), S = host('192.168.1.25', 25), c = new Conn(x, host('192.168.1.88', 88), 51200, S, 25, 0.5).open(0), s = (t: string, ms = 4) => c.down(enc(`${t}\r\n`), ms), k = (t: string) => c.up(enc(`${t}\r\n`), 6)
  s('220 mail.example.test ESMTP'); k('EHLO scanner.example.test'); s('250-mail.example.test\r\n250-SIZE 20971520\r\n250 STARTTLS'); k('MAIL FROM:<scanner@example.test>'); s('250 2.1.0 Sender ok'); k('RCPT TO:<m.lopez@example.test>'); s('250 2.1.5 Recipient ok')
  k('RCPT TO:<archive@partner.test>'); s('550 5.7.1 Relaying denied'); k('DATA'); s('354 End data with <CR><LF>.<CR><LF>')
  k('From: "Head office" <director@example.test>\r\nTo: m.lopez@example.test\r\nSubject: Scan from floor 2\r\n\r\nYour document is attached.\r\n.'); s('250 2.0.0 Queued as 4F1C2', 30); k('QUIT'); s('221 2.0.0 Bye'); c.close()
  return x
}
const bytes = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))
/** A switch asks a RADIUS server: accepted with a VLAN, refused, a second switch with the wrong secret, accounting. */
function aaa() {
  const x = new Field(), A = host('192.168.1.2', 2), B = host('192.168.1.3', 3), R = bytes, up = (h: Host, sp: number, k: number, ms: number, p = 1812) => x.udp(h, sp, SRV, p, R(RADIUS[k]), ms), down = (sp: number, k: number, ms: number, p = 1812) => x.udp(SRV, p, A, sp, R(RADIUS[k]), ms)
  up(A, 49201, 0, 0); down(49201, 1, 1.3); up(A, 49202, 5, 40, 1813); down(49202, 6, 0.4, 1813)
  up(A, 49203, 2, 6000); down(49203, 3, 1001); for (const ms of [4000, 1000, 1000]) up(B, 50111, 4, ms)
  up(A, 49202, 7, 9000, 1813); down(49202, 8, 0.4, 1813)
  return x
}
/** Kerberos: sign-in, a ticket by name, no ticket for an address, a wrong password. */
function tickets() {
  const x = new Field(); KERBEROS.forEach((m, k) => (k % 2 ? x.udp(SRV, 88, PC, 50400 + k, bytes(m), 1) : x.udp(PC, 50401 + k, SRV, 88, bytes(m), [0, 0, 5, 0, 2500, 0, 4000, 0, 9000, 0][k])))
  return x
}
function wifi() {
  const x = new Field(); x.link = 105; let seq = 0
  const le = (n: number) => [n & 255, n >> 8], RSN = (akm: number) => [48, 20, 1, 0, 0, 0x0f, 0xac, 4, 1, 0, 0, 0x0f, 0xac, 4, 1, 0, 0, 0x0f, 0xac, akm, 0, 0]
  const mgmt = (fc: number, da: string, sa: string, bss: string, body: Uint8Array | number[], ms: number) => x.frame(cat([fc, 0, 0, 0], mac(da), mac(sa), mac(bss), le((seq++ & 0xfff) << 4), body), ms)
  const beacon = (b: string, ssid: string, ch: number, sec: number[], ms: number) => mgmt(0x80, BC, b, b, cat([0, 0, 0, 0, 0, 0, 0, seq & 255], le(100), le(sec.length ? 0x0411 : 0x0401), [0, ssid.length], enc(ssid), [1, 8, 0x82, 0x84, 0x8b, 0x96, 0x24, 0x30, 0x48, 0x6c, 3, 1, ch], sec), ms)
  const O = '02:00:5E:00:06:01', G = '02:00:5E:00:06:02', H = '02:00:5E:00:06:03', L = '02:00:5E:00:06:A1'
  for (let i = 0; i < 4; i++) { beacon(O, 'Office', 1, RSN(8), i ? 60 : 0); beacon(G, 'Guest', 6, [], 20); beacon(H, '', 11, RSN(2), 22) }
  for (let i = 0; i < 12; i++) mgmt(0xc0, L, O, O, le(7), i ? 8 : 300)
  beacon(O, 'Office', 1, RSN(8), 40)
  return x
}
/** One device joins a WPA2 network and then works, a second one has a wrong passphrase. Decrypts with “Green-Lamp-58”. */
function join() { const x = new Field(); x.link = 127; for (const [ms, f] of JOIN) x.frame(bytes(f), ms); return x }
/** A phone in a call walks from one access point to the next: signal, retries, search, reassociation. */
function walk() { const x = new Field(); x.link = 127; for (const [ms, f] of WALK) x.frame(bytes(f), ms); return x }
/** An access point asks the RADIUS server for three laptops: accepted, refused by the laptop, refused by the server. */
function eap() { const x = new Field(), A = host('192.168.1.4', 4); let sp = 51811; EAP.forEach(([down, ms, m], k) => { if (!down && atob(m).charCodeAt(1) === 0 && k) sp++; down ? x.udp(SRV, 1812, A, sp, bytes(m), ms) : x.udp(A, sp, SRV, 1812, bytes(m), ms) }); return x }
function scan() {
  const x = new Field(), E = host('192.168.1.77', 77), open = [22, 80, 3389]
  x.arp(E, SRV, false, 0).arp(SRV, E, true)
  for (const [i, p] of [21, 22, 23, 25, 53, 80, 110, 135, 139, 443, 445, 3306, 3389, 5900, 8080].entries()) { const c = 0x3000000 + i; x.tcp(E, 40100, SRV, p, 2, c, 0, null, 3); if (p === 135 || p === 445) continue; if (open.includes(p)) x.tcp(SRV, p, E, 40100, 18, 0x9000000 + i, c + 1, null, 0.3).tcp(E, 40100, SRV, p, 4, c + 1, 0, null, 0.1); else x.tcp(SRV, p, E, 40100, 20, 0, c + 1, null, 0.3) }
  x.at(5); const fake = { ip: GW.ip, mac: E.mac }; x.ping(PC, GW, 1); for (let i = 0; i < 3; i++) x.arp(fake, PC, true, 2000); x.ping(PC, fake, 2, 300)
  return x
}
function stuckUpload() {
  const x = new Field(), S = host('203.0.113.44'), c = new Conn(x, PC, 51300, S, 443, 38).open(0).up(hello('upload.example.test')).down(serverHello(), 2).up(appData(150))
  for (let i = 0; i < 3; i++) x.tcp(PC, 51300, S, 443, 16, c.c + i * 1460, c.s, fill(1460), i ? 0.1 : 1)
  for (const t of [0.3, 0.6, 1.2, 2.4, 4.8]) { x.now += t; x.tcp(PC, 51300, S, 443, 16, c.c, c.s, fill(1460), 0) }
  x.now += 3; for (const i of [1, 2]) x.echo(PC, S, false, i, 1000).echo(S, PC, true, i, 38)
  return x
}
/** The same page on a good and on a bad day: on the bad one the first name server is silent. One repeated packet on both days. */
function twoDays() {
  const x = new Field(), N1 = host('192.168.1.5', 5), N2 = host('192.168.1.6', 6), plan = host('192.168.1.40', 40), img = host('192.168.1.41', 41)
  const day = (at: number, bad: boolean, n: number) => {
    x.at(at); const ask = (name: string, ip: string, id: number) => { x.dns(true, PC, N1, 50000 + id, id, name, null, 2); if (bad) x.dns(true, PC, N2, 50000 + id, id, name, null, 2000); x.dns(false, bad ? N2 : N1, PC, 50000 + id, id, name, ip, 3) }
    ask('plan.clinic.test', plan.ip, n + 1); const a = new Conn(x, PC, 51400 + n, plan, 80, 1).open(1).up(get('plan.clinic.test', '/today')).down(res('200 OK', 'Content-Type: text/html\r\n', '<li>Ward 2</li>'.repeat(60)), bad ? 44 : 41)
    ask('img.clinic.test', img.ip, n + 2); const b = new Conn(x, PC, 51401 + n, img, 80, 1).open(1).up(get('img.clinic.test', '/map.png')), body = res('200 OK', 'Content-Type: application/octet-stream\r\n', '#'.repeat(7000))
    for (let k = 0; k < 5; k++) { b.down(body.slice(k * 1460, (k + 1) * 1460), k ? 0.4 : 12, k > 0); if (k === 2) x.tcp(img, 80, PC, 51401 + n, 24, b.s - 1460, b.c, body.slice(k * 1460, (k + 1) * 1460), 25) }
    a.close(); b.close()
  }
  day(0, false, 0); day(60, true, 10); return x
}
/** Four users, four complaints, recorded at the mirror port: no service, no such name, a wrong mask, a silent filter. */
function fourTickets() {
  const x = new Field(), N = host('192.168.1.5', 5), A = host('192.168.1.11', 11), B = host('192.168.1.12', 12), C = host('192.168.1.13', 13), D = host('192.168.1.14', 14), APP = host('192.168.1.60', 60), far = as(host('203.0.113.44'), GW.mac)
  x.dns(true, A, N, 50011, 1, 'orders.firm.test', null, 0).dns(false, N, A, 50011, 1, 'orders.firm.test', APP.ip, 1); x.ping(A, APP, 1, 300); for (let k = 0; k < 3; k++) new Conn(x, A, 51500 + k, APP, 8443, 0.4).refuse()
  x.at(3); for (const [k, n] of ['fliesrv.firm.test', 'fliesrv.firm.test', 'fliesrv'].entries()) x.dns(true, B, N, 50020 + k, 20 + k, n, null, 400).dns(false, N, B, 50020 + k, 20 + k, n, null, 1, 3)
  x.at(6).arp(C, GW, false, 0).arp(GW, C, true).ping(C, GW, 1, 1); for (let k = 0; k < 4; k++) x.arp(C, host('192.168.7.20'), false, 1000); x.ping(C, as(WEB, GW.mac), 1, 200, 14)
  x.at(13).ping(D, far, 1, 0, 18); const t = new Conn(x, D, 51600, far, 443, 18); for (const ms of [200, 1000, 2000, 4000]) t.syn(ms)
  new Conn(x, D, 51601, far, 80, 18).open(300).up(get('bank.example.test', '/')).down(res('301 Moved Permanently', 'Location: https://bank.example.test/\r\n', ''), 6).close()
  return x
}
function pollLog() {
  const x = new Field(), N = host('192.168.1.200', 200), S = host('192.168.1.2', 2), t = (k: number, v: Uint8Array | number[]) => cat([k, v.length], v), oid = [0x2b, 6, 1, 2, 1, 31, 1, 1, 1, 6, 14], num = (n: number) => t(0x46, [0, ...d(n)])
  const snmp = (pdu: number, id: number, v: Uint8Array | number[]) => t(0x30, cat(t(2, [1]), t(4, enc('public')), t(pdu, cat(t(2, w(id)), t(2, [0]), t(2, [0]), t(0x30, t(0x30, cat(t(6, oid), v)))))))
  for (const [i, v] of [1_000_000, 38_500_000, 76_000_000].entries()) { x.at(i * 60); x.udp(N, 40161, S, 161, snmp(0xa0, 0x1001 + i, [5, 0]), 0).udp(S, 161, N, 40161, snmp(0xa2, 0x1001 + i, num(v)), 2) }
  const log = (at: number, pri: number, m: string) => { x.at(at); x.udp(S, 514, N, 514, enc(`<${pri}>${m}`), 0) }
  log(70, 187, '%LINK-3-UPDOWN: Interface Gi1/0/9, changed state to down'); log(74, 187, '%LINK-3-UPDOWN: Interface Gi1/0/9, changed state to up'); log(95, 189, '%SYS-5-CONFIG_I: Configured from console by admin on vty0'); log(101, 187, '%LINK-3-UPDOWN: Interface Gi1/0/9, changed state to down')
  x.frames.sort((a, b) => a.time - b.time); return x
}
/** The three recorded transfers of the TCP lesson as frames: sizes, times, numbers and windows as recorded, the file contents rebuilt, each frame cut off after 160 bytes. */
function threeTransfers() {
  const x = new Field(), C = host('10.20.0.10', 10), S = host('10.20.0.20', 20), ask = enc('GET /plan.bin HTTP/1.1\r\nHost: files.lab.test\r\n\r\n'), answer = cat(enc('HTTP/1.0 200 OK\r\nContent-Length: 200000\r\n\r\n'), fill(200000))
  for (const [i, k] of (['loss', 'reader', 'server'] as Slow[]).entries()) {
    const a = [0x1a2b3c00, 0x2b3c4d00, 0x3c4d5e00][i], b = a + 0x11111111, port = 8081 + i, scale = k === 'reader' ? 0 : 10; let last = 0
    x.at(i * 20)
    for (const s of segments(k)) {
      const syn = s.flags & 2, text = s.up ? ask : answer, win = syn ? s.win : s.up ? s.win >> scale : s.win >> 10, from = s.up ? a : b, other = s.up ? b : a
      x.seg(s.up ? C : S, s.up ? 51562 + i : port, s.up ? S : C, s.up ? port : 51562 + i, s.flags, syn ? from : from + s.seq, s.flags & 16 ? other + s.ack : 0, (s.t - last) * 1000, { opt: syn ? [2, 4, 5, 0xb4, 1, 3, 3, s.up ? scale : 10] : [], data: s.len ? text.slice(s.seq - 1, s.seq - 1 + s.len) : undefined, win }); last = s.t
      const f = x.frames.at(-1)!; f.data = f.data.slice(0, 160)
    }
  }
  return x
}
function probeRun() {
  const x = new Field(), P = host('203.0.113.50', 50), SHOP = host('198.51.100.80', 80), page = (t: string) => `<html><h1>Lamp shop</h1><p>${t}</p></html>`
  for (let i = 0; i < 8; i++) {
    x.at(i * 60); const ok = i < 5
    new Conn(x, P, 52000 + i, SHOP, 80, 24).open().up(get('shop.lamp.test', '/lamp/17')).down(res('200 OK', 'Content-Type: text/html\r\n', page(ok ? `Desk lamp, in stock: ${14 - i}` : 'Our offers are being updated.')), [180, 176, 191, 640, 2210, 3, 3, 2][i]).close()
  }
  return x
}
/** Messages of known size at a mirror port: every frame size can be worked out beforehand. */
function knownSizes() {
  const x = new Field(), A = host('192.168.20.10', 10), B = host('192.168.20.50', 50), fill = (n: number) => enc('0123456789'.repeat(Math.ceil(n / 10)).slice(0, n))
  x.arp(A, B, false, 0).arp(B, A, true); x.ping(A, B, 1, 300)
  for (const [n, ms] of [[12, 500], [100, 400], [1472, 400]]) x.udp(A, 40010, B, 5000, fill(n), ms)
  const t = new Conn(x, A, 50040, B, 9000, 0.4).open(600).up(fill(500), 2), big = fill(3000)
  t.up(big.slice(0, 1460), 300, false).up(big.slice(1460, 2920), 0.1, false).up(big.slice(2920), 0.1).close()
  return x
}
/** The same change on a switch, made once over Telnet and once over SSH. Name and password are invented. */
function twoLogins() {
  const x = new Field(), A = host('10.20.99.10', 10), SW = host('10.20.99.2', 2), BSD = (t: string) => enc(t.replace(/\n/g, '\r\n'))
  x.arp(A, SW, false, 0).arp(SW, A, true)
  const t = new Conn(x, A, 50023, SW, 23, 0.8).open().down(Uint8Array.from([255, 251, 1, 255, 251, 3, 255, 253, 24, 255, 253, 31]), 4).up(Uint8Array.from([255, 253, 1, 255, 253, 3, 255, 252, 24, 255, 252, 31]), 2)
  t.down(BSD('\n\nUser Access Verification\n\nUsername: '), 6)
  const keys = (line: string, echo: boolean) => { for (const c of line) { t.up(enc(c), 130 + (c.charCodeAt(0) % 7) * 20, !echo); if (echo) t.down(enc(c), 1) } t.up(enc('\r\n'), 210, false) }
  keys('netadmin', true); t.down(BSD('\nPassword: '), 2); keys('Lamp-4711', false); t.down(BSD('\nSW1#'), 30)
  for (const [cmd, out] of [['configure terminal', '\nEnter configuration commands, one per line.  End with CNTL/Z.\nSW1(config)#'], ['interface g0/5', '\nSW1(config-if)#'], ['switchport access vlan 30', '\nSW1(config-if)#'], ['end', '\nSW1#'], ['write memory', '\nBuilding configuration...\n[OK]\nSW1#']]) { keys(cmd, true); t.down(BSD(out), 12) }
  t.close(); x.at(60)
  const s = new Conn(x, A, 50022, SW, 22, 0.8).open().down(enc('SSH-2.0-Cisco-1.25\r\n'), 5).up(enc('SSH-2.0-OpenSSH_9.6\r\n'), 1)
  const pack = (body: Uint8Array) => { const pad = 8 - ((body.length + 5) % 8) + 4, n = pad < 8 ? pad + 8 : pad, q = n - ((body.length + 5 + n) % 8); return cat(d(body.length + 1 + q), [q], body, new Uint8Array(q)) }, str = (v: string) => cat(d(v.length), enc(v)), rnd = (n: number, k: number) => Uint8Array.from({ length: n }, (_, i) => (i * 73 + k * 41 + ((i * i * 7) >> 2)) & 255), bin = (b: Uint8Array) => cat(d(b.length), b)
  const init = (k: number) => pack(cat([20], rnd(16, k), ...['ecdh-sha2-nistp256', 'rsa-sha2-256', 'aes256-ctr', 'aes256-ctr', 'hmac-sha2-256', 'hmac-sha2-256', 'none', 'none', '', ''].map(str), [0], d(0)))
  const point = (k: number) => bin(cat([4], rnd(64, k)))
  s.up(init(1), 2).down(init(2), 3).up(pack(cat([30], point(3))), 4).down(cat(pack(cat([31], bin(cat(str('rsa-sha2-256'), bin(cat([1, 0, 1])), bin(rnd(257, 4).map((v, i) => (i ? v : 0))))), point(5), bin(cat(str('rsa-sha2-256'), bin(rnd(256, 6)))))), pack(Uint8Array.from([21]))), 24).up(pack(Uint8Array.from([21])), 3)
  for (let i = 0; i < 14; i++) { s.up(rnd(52 + (i % 3) * 16, 10 + i), 160 + (i % 5) * 30); s.down(rnd(52 + (i % 4) * 32, 40 + i), 3) }
  s.close(); return x
}
function overlay() {
  const x = new Field(), L1 = host('10.255.0.1', 1), L2 = host('10.255.0.2', 2), a = host('172.16.5.10', 0xa1), b = host('172.16.5.20', 0xb2)
  const tunnel = (from: Host, to: Host, vni: number, tos: number, make: (i: Field) => void, ms: number) => { const i = new Field(); make(i); for (const f of i.frames) { const u = cat(w(49152 + (vni % 1000)), w(4789), w(16 + f.data.length), [0, 0], [8, 0, 0, 0], d(vni * 256), f.data); x.ipx(from, to, 17, u, ms, { tos, ttl: 64 }) } }
  for (let k = 1; k < 4; k++) { tunnel(L1, L2, 10100, 0, (i) => i.echo(a, b, false, k, 0, {}, 56), k === 1 ? 0 : 1000); tunnel(L2, L1, 10100, 0, (i) => i.echo(b, a, true, k, 0, {}, 56), 0.6) }
  tunnel(L1, L2, 10200, 0xb8, (i) => i.ipx(host('172.16.5.10', 0xc3), host('172.16.5.20', 0xd4), 17, cat(w(16384), w(20000), w(180), w(0), [0x80, 0], w(1), d(160), d(9), fill(160)), 0, { tos: 0xb8 }), 300)
  return x
}
/** STUN (RFC 8489) as it is seen on the public side, between two NAT routers. The second call fails: the port that STUN has reported is not the one in use. */
function holePunch() {
  const x = new Field(), A = host('203.0.113.9', 9), B = host('198.51.100.4', 4), C = host('203.0.113.50', 50), M = host('192.0.2.10', 10), COOKIE = [0x21, 0x12, 0xa4, 0x42]
  const id = (n: number) => Uint8Array.from({ length: 12 }, (_, i) => (n * 37 + i * 29 + 11) & 255), msg = (type: number, n: number, attrs: Uint8Array = new Uint8Array()) => cat(w(type), w(attrs.length), COOKIE, id(n), attrs)
  const mapped = (h: Host, p: number) => cat(w(0x20), w(8), [0, 1], w(p ^ 0x2112), ip(h.ip).map((v, i) => v ^ COOKIE[i]))
  const ask = (h: Host, p: number, n: number, ms: number) => x.udp(h, p, M, 3478, msg(1, n), ms).udp(M, 3478, h, p, msg(0x101, n, mapped(h, p)), 18)
  const check = (a: Host, p: number, b: Host, q: number, n: number, ms: number) => x.udp(a, p, b, q, msg(1, n), ms), ok = (a: Host, p: number, b: Host, q: number, n: number) => x.udp(a, p, b, q, msg(0x101, n, mapped(b, q)), 21)
  ask(A, 40100, 1, 0); ask(B, 51200, 2, 40)
  check(A, 40100, B, 51200, 3, 150); check(B, 51200, A, 40100, 4, 12); ok(A, 40100, B, 51200, 4); check(A, 40100, B, 51200, 5, 1); ok(B, 51200, A, 40100, 5)
  for (let i = 0; i < 3; i++) x.udp(A, 40100, B, 51200, cat([0x80, 8], w(700 + i), d(160 * i), d(0x1001), new Uint8Array(160).fill(0xd5)), 20).udp(B, 51200, A, 40100, cat([0x80, 8], w(90 + i), d(160 * i), d(0x2002), new Uint8Array(160).fill(0xd5)), 4)
  x.at(60); ask(C, 40200, 6, 0); ask(B, 51300, 7, 40)
  for (let i = 0; i < 4; i++) { check(C, 40201, B, 51300, 8 + 2 * i, i ? 480 : 150); check(B, 51300, C, 40200, 9 + 2 * i, 15) }
  return x
}

export const FIELD_CAPTURES: Record<string, { module: string; make: () => Field }> = {
  'first-look': { module: 'networking-fundamentals', make: firstLook }, 'hub-or-switch': { module: 'network-devices', make: hubSwitch }, 'known-sizes': { module: 'osi-model', make: knownSizes }, 'two-logins': { module: 'network-devices', make: twoLogins }, 'five-stacks': { module: 'osi-model', make: stacks }, 'three-answers': { module: 'tcp-ip-model', make: handshake }, 'tcp-stories': { module: 'tcp-ip-model', make: tcpStories },
  'ethernet-mix': { module: 'ethernet-mac', make: ethernetMix }, 'igmp-joins': { module: 'ethernet-mac', make: igmpJoins }, 'fragments': { module: 'ipv4-addressing', make: fragments }, 'two-claims': { module: 'ipv4-addressing', make: twoClaims }, 'wrong-mask': { module: 'subnetting', make: wrongMask }, 'ipv6-join': { module: 'ipv6-addressing', make: ipv6Join }, 'dhcpv6': { module: 'ipv6-addressing', make: dhcp6 },
  'root-change': { module: 'switching', make: rootChange }, 'lacp-talk': { module: 'switching', make: lacpTalk }, 'two-ways': { module: 'routing-fundamentals', make: twoWays }, 'trunk': { module: 'vlans-trunking', make: trunk }, 'leaking-trunk': { module: 'vlans-trunking', make: leakingTrunk }, 'two-networks': { module: 'routing-fundamentals', make: twoNetworks }, 'ospf-hello': { module: 'routing-protocols', make: ospf },
  'two-servers': { module: 'dhcp', make: twoServers }, 'lease-trouble': { module: 'dhcp', make: leaseTrouble }, 'dns-mix': { module: 'dns', make: dnsMix }, 'dns-long': { module: 'dns', make: dnsLong }, 'hole-punch': { module: 'nat-pat', make: holePunch }, 'inside-outside': { module: 'nat-pat', make: insideOutside }, 'mail': { module: 'network-services', make: mail }, 'aaa': { module: 'network-services', make: aaa }, 'tickets': { module: 'network-services', make: tickets }, 'join': { module: 'wireless-networking', make: join }, 'walk': { module: 'wireless-networking', make: walk }, 'eap': { module: 'wireless-networking', make: eap }, 'wifi': { module: 'wireless-networking', make: wifi },
  'scan': { module: 'network-security', make: scan }, 'stuck-upload': { module: 'troubleshooting', make: stuckUpload }, 'two-days': { module: 'troubleshooting', make: twoDays }, 'four-tickets': { module: 'troubleshooting', make: fourTickets }, 'poll-and-log': { module: 'monitoring-analysis', make: pollLog }, 'three-transfers': { module: 'monitoring-analysis', make: threeTransfers }, 'probe-run': { module: 'monitoring-analysis', make: probeRun }, 'overlay': { module: 'advanced-networking', make: overlay },
}
export const fieldPcap = (id: string): Uint8Array => { const x = FIELD_CAPTURES[id].make(); return writePcap(x.frames, undefined, x.link) }
