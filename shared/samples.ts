/** Practice captures built as real bytes. The same frames can be downloaded as .pcap and opened in Wireshark. */
import type { Capture } from './capture-types.ts'
import { analyse, writePcap, type Frame } from './pcap.ts'

export const enc = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0)), cat = (...p: (Uint8Array | number[])[]) => Uint8Array.from(p.flatMap((x) => Array.from(x))), w = (n: number) => [(n >> 8) & 255, n & 255], d = (n: number) => [...w(n >>> 16), ...w(n & 0xffff)]
export const ip = (a: string) => a.split('.').map(Number), mac = (a: string) => a.split(':').map((x) => parseInt(x, 16))
export const sum = (b: Uint8Array) => { let s = 0; for (let i = 0; i < b.length; i += 2) s += (b[i] << 8) + (b[i + 1] ?? 0); while (s > 0xffff) s = (s & 0xffff) + (s >>> 16); return ~s & 0xffff }
export type Host = { ip: string; mac: string; ttl?: number }
const GWM = '02:00:5E:00:00:01', host = (a: string, last?: number): Host => ({ ip: a, mac: last === undefined ? GWM : `02:00:5E:00:00:${last.toString(16).padStart(2, '0')}`, ttl: last === undefined ? 56 : 64 })

export class Wire {
  frames: Frame[] = []; now = 0; private id = 0x1000
  at(s: number) { this.now = s; return this }
  raw(data: Uint8Array, ms: number) { this.now += ms / 1000; const b = data.length < 60 ? cat(data, new Uint8Array(60 - data.length)) : data; this.frames.push({ time: this.now, data: b, len: b.length, link: 1 }); return this }
  ip(a: Host, b: Host, proto: number, body: Uint8Array, ms: number, df = true) {
    const h = cat([0x45, 0], w(20 + body.length), w(this.id++ & 0xffff), df ? [0x40, 0] : [0, 0], [a.ttl ?? 64, proto, 0, 0], ip(a.ip), ip(b.ip)); h.set(w(sum(h)), 10)
    return this.raw(cat(mac(b.mac), mac(a.mac), [8, 0], h, body), ms)
  }
  arp(a: Host, b: Host, reply: boolean, ms = 0.4) { return this.raw(cat(mac(reply ? b.mac : 'FF:FF:FF:FF:FF:FF'), mac(a.mac), [8, 6, 0, 1, 8, 0, 6, 4, 0, reply ? 2 : 1], mac(a.mac), ip(a.ip), reply ? mac(b.mac) : [0, 0, 0, 0, 0, 0], ip(b.ip)), ms) }
  private check(a: Host, b: Host, proto: number, seg: Uint8Array, at: number) { const c = sum(cat(ip(a.ip), ip(b.ip), [0, proto], w(seg.length), seg)); seg.set(w(c || (proto === 17 ? 0xffff : 0)), at); return seg }
  udp(a: Host, sp: number, b: Host, dp: number, data: Uint8Array, ms = 1) { return this.ip(a, b, 17, this.check(a, b, 17, cat(w(sp), w(dp), w(8 + data.length), [0, 0], data), 6), ms) }
  tcp(a: Host, sp: number, b: Host, dp: number, fl: number, seq: number, ack: number, data: Uint8Array | null = null, ms = 0.2, win = 64240) { const o = fl & 2 ? [2, 4, 5, 0xb4] : []; return this.ip(a, b, 6, this.check(a, b, 6, cat(w(sp), w(dp), d(seq >>> 0), d(ack >>> 0), [(5 + o.length / 4) << 4, fl], w(win), [0, 0, 0, 0], o, data ?? []), 16), ms) }
  icmp(a: Host, b: Host, type: number, code: number, rest: Uint8Array, ms = 1) { const m = cat([type, code, 0, 0], rest); m.set(w(sum(m)), 2); return this.ip(a, b, 1, m, ms, false) }
  dns(q: boolean, a: Host, b: Host, port: number, id: number, name: string, answer: string | null, ms = 1, rcode = 0, type = 1) {
    const n = cat(...name.split('.').map((l) => cat([l.length], enc(l))), [0]), r = answer ? cat([0xc0, 12], w(1), w(1), d(300), w(4), ip(answer)) : []
    const m = cat(w(id), q ? [1, 0] : [0x81, 0x80 | rcode], w(1), w(answer ? 1 : 0), w(0), w(0), n, w(type), w(1), r)
    return q ? this.udp(a, port, b, 53, m, ms) : this.udp(a, 53, b, port, m, ms)
  }
}
/** One TCP connection with correct counters on both sides. */
export class Conn {
  s: number; c: number; x: Wire; a: Host; sp: number; b: Host; dp: number; rtt: number
  constructor(x: Wire, a: Host, sp: number, b: Host, dp: number, rtt: number) { this.x = x; this.a = a; this.sp = sp; this.b = b; this.dp = dp; this.rtt = rtt; this.c = 0x1a000000 + sp * 7; this.s = 0x5c000000 + sp * 13 }
  syn(ms = 0.3) { this.x.tcp(this.a, this.sp, this.b, this.dp, 2, this.c, 0, null, ms); return this }
  open(ms = 0.3) { this.syn(ms).x.tcp(this.b, this.dp, this.a, this.sp, 18, this.s, this.c + 1, null, this.rtt).tcp(this.a, this.sp, this.b, this.dp, 16, this.c + 1, this.s + 1, null, 0.1); this.c++; this.s++; return this }
  refuse() { this.syn(5).x.tcp(this.b, this.dp, this.a, this.sp, 20, 0, this.c + 1, null, this.rtt); return this }
  up(data: Uint8Array, ms = 0.3, ack = true) { this.x.tcp(this.a, this.sp, this.b, this.dp, 24, this.c, this.s, data, ms); this.c += data.length; if (ack) this.x.tcp(this.b, this.dp, this.a, this.sp, 16, this.s, this.c, null, this.rtt); return this }
  down(data: Uint8Array, ms: number, ack = true, win = 64240) { this.x.tcp(this.b, this.dp, this.a, this.sp, 24, this.s, this.c, data, ms); this.s += data.length; if (ack) this.ack(win); return this }
  ack(win = 64240, at = this.s) { this.x.tcp(this.a, this.sp, this.b, this.dp, 16, this.c, at, null, 0.1, win); return this }
  close() { this.x.tcp(this.a, this.sp, this.b, this.dp, 17, this.c, this.s, null, 20).tcp(this.b, this.dp, this.a, this.sp, 17, this.s, this.c + 1, null, this.rtt).tcp(this.a, this.sp, this.b, this.dp, 16, this.c + 1, this.s + 1, null, 0.1); return this }
}
const hello = (name: string) => { const sni = cat(w(0), w(name.length + 5), w(name.length + 3), [0], w(name.length), enc(name)), ver = [0, 43, 0, 5, 4, 3, 4, 3, 3], ext = cat(sni, ver), body = cat([3, 3], Uint8Array.from({ length: 32 }, (_, i) => (i * 37 + 11) & 255), [0], w(4), [0x13, 1, 0x13, 2], [1, 0], w(ext.length), ext); return cat([22, 3, 1], w(body.length + 4), [1, 0], w(body.length), body) }
const serverHello = () => { const ext = [0, 43, 0, 2, 3, 4], body = cat([3, 3], Uint8Array.from({ length: 32 }, (_, i) => (i * 53 + 7) & 255), [0, 0x13, 1, 0], w(ext.length), ext); return cat([22, 3, 3], w(body.length + 4), [2, 0], w(body.length), body, [20, 3, 3, 0, 1, 1], appData(600)) }
const appData = (n: number) => cat([23, 3, 3], w(n), Uint8Array.from({ length: n }, (_, i) => (i * 101 + n) & 255))
const get = (h: string, u: string, extra = '') => enc(`GET ${u} HTTP/1.1\r\nHost: ${h}\r\nUser-Agent: NetlabBrowser/1.0\r\n${extra}\r\n`), res = (status: string, extra: string, body: string) => enc(`HTTP/1.1 ${status}\r\nServer: demo\r\n${extra}Content-Length: ${body.length}\r\n\r\n${body}`)
const fill = (n: number) => enc('Station;Reading;Unit\n'.repeat(Math.ceil(n / 21)).slice(0, n))

const PC = host('192.168.1.10', 10), GW = host('192.168.1.1', 1), NS1 = host('192.168.1.5', 5), NAS = host('192.168.1.20', 20)

export { host, hello, serverHello, appData, get, res, fill }

function morning(): Wire {
  const x = new Wire(), web = host('198.51.100.20'), api = host('203.0.113.40'), dead = host('203.0.113.99'), log = host('192.168.1.30', 30)
  x.arp(PC, NS1, false, 0).arp(NS1, PC, true).dns(true, PC, NS1, 50101, 0x4a01, 'portal.example.test', null, 0.2).arp(PC, GW, false, 1000).arp(GW, PC, true)
  x.dns(true, PC, GW, 50102, 0x4a02, 'portal.example.test', null, 0.2).dns(false, GW, PC, 50102, 0x4a02, 'portal.example.test', web.ip, 12)
  const p = new Conn(x, PC, 51001, web, 80, 22).open().up(get('portal.example.test', '/start')).down(res('200 OK', 'Content-Type: text/html\r\n', '<h1>Portal</h1>'.repeat(40)), 8)
  p.up(get('portal.example.test', '/data/2025.csv'), 900)
  const body = cat(enc('HTTP/1.1 200 OK\r\nServer: demo\r\nContent-Type: text/csv\r\nContent-Length: 8000\r\n\r\n'), fill(8000)), s0 = p.s, part = (i: number) => body.subarray(i * 1448, (i + 1) * 1448)
  p.down(part(0), 15); p.s += 1448; const hole = s0 + 1448
  for (const i of [2, 3, 4]) { x.tcp(web, 80, PC, 51001, 16, p.s, p.c, part(i), 0.3); p.s += 1448; p.ack(64240, hole) }
  x.tcp(web, 80, PC, 51001, 24, hole, p.c, part(1), 22); p.ack(); p.down(part(5), 0.4)
  x.dns(true, PC, GW, 50103, 0x4a03, 'wpad.example.test', null, 300).dns(false, GW, PC, 50103, 0x4a03, 'wpad.example.test', null, 14, 3)
  x.dns(true, PC, GW, 50104, 0x4a04, 'api.example.test', null, 40).dns(false, GW, PC, 50104, 0x4a04, 'api.example.test', api.ip, 11)
  const t = new Conn(x, PC, 51002, api, 443, 35).open().up(hello('api.example.test')).down(serverHello(), 1).up(appData(260), 0.6).down(appData(900), 9)
  new Conn(x, PC, 51003, NAS, 445, 0.4).refuse()
  const l = new Conn(x, PC, 51004, log, 80, 0.5).open(200).up(enc('POST /login HTTP/1.1\r\nHost: printer.example.test\r\nContent-Type: application/x-www-form-urlencoded\r\nContent-Length: 30\r\n\r\nuser=admin&password=Copier-114')).down(res('302 Found', 'Location: /status\r\n', ''), 30)
  const at = x.now + 0.5; x.at(at); const syn = new Conn(x, PC, 51005, dead, 8443, 0); syn.syn(0); x.at(at + 1); syn.syn(0); x.at(at + 3); syn.syn(0)
  const up = new Conn(x, PC, 51006, web, 80, 22).open(400); x.tcp(PC, 51006, web, 80, 24, up.c, up.s, fill(1460), 1)
  const orig = x.frames.at(-1)!.data.subarray(14, 42); x.icmp(host('203.0.113.1'), PC, 3, 4, cat([0, 0], w(1400), orig), 6)
  x.tcp(PC, 51006, web, 80, 16, up.c, up.s, fill(1460).subarray(0, 1360), 0.4).tcp(PC, 51006, web, 80, 24, up.c + 1360, up.s, fill(1460).subarray(1360), 0.1).tcp(web, 80, PC, 51006, 16, up.s, up.c + 1460, null, 22)
  t.close(); p.close(); l.close()
  return x
}
function page(): Wire {
  const x = new Wire(), www = host('198.51.100.7'), cdn = host('198.51.100.90'), api = host('203.0.113.40')
  x.dns(true, PC, NS1, 50201, 0x5b01, 'shop.example.test', null, 0).at(2).dns(true, PC, NS1, 50201, 0x5b01, 'shop.example.test', null, 0).at(4).dns(true, PC, GW, 50202, 0x5b01, 'shop.example.test', null, 0).dns(false, GW, PC, 50202, 0x5b01, 'shop.example.test', www.ip, 18)
  const a = new Conn(x, PC, 51101, www, 80, 25).open(0.5).up(get('shop.example.test', '/')).down(res('301 Moved Permanently', 'Location: /en/\r\n', ''), 2).up(get('shop.example.test', '/en/'), 0.8).down(res('200 OK', 'Content-Type: text/html\r\n', '<p>Offers</p>'.repeat(90)), 60)
  x.dns(true, PC, GW, 50203, 0x5b02, 'cdn.example.test', null, 3).dns(false, GW, PC, 50203, 0x5b02, 'cdn.example.test', cdn.ip, 15)
  const c = new Conn(x, PC, 51102, cdn, 80, 9).open(0.4).up(get('cdn.example.test', '/style.css')).down(res('200 OK', 'Content-Type: text/css\r\n', 'p{margin:0}'.repeat(100)), 1)
  x.dns(true, PC, GW, 50204, 0x5b03, 'api.example.test', null, 2).dns(false, GW, PC, 50204, 0x5b03, 'api.example.test', api.ip, 16)
  const p = new Conn(x, PC, 51103, api, 80, 32).open(0.4).up(get('api.example.test', '/v1/prices?all=1')).down(res('200 OK', 'Content-Type: application/json\r\n', '{"price":12}'.repeat(100)), 3700)
  c.close(); a.close(); p.close()
  return x
}
function beacon(): Wire {
  const x = new Wire(), BAD = host('192.168.1.23', 23), c2 = host('203.0.113.66'), web = host('198.51.100.7'), drop = host('203.0.113.80')
  x.dns(true, BAD, GW, 50300, 0x6c00, 'www.example.test', null, 0).dns(false, GW, BAD, 50300, 0x6c00, 'www.example.test', web.ip, 14)
  new Conn(x, BAD, 52000, web, 80, 24).open().up(get('www.example.test', '/news')).down(res('200 OK', 'Content-Type: text/html\r\n', '<p>News</p>'.repeat(60)), 6).close()
  const jitter = [0, 0.4, -0.3, 0.2, 0.5, -0.4]
  const beat = (i: number) => { x.at(20 + i * 60 + jitter[i]); if (i === 0) x.dns(true, BAD, GW, 50301, 0x6c01, 'cdn-7f3a91.invalid', null, 0).dns(false, GW, BAD, 50301, 0x6c01, 'cdn-7f3a91.invalid', c2.ip, 40); new Conn(x, BAD, 52010 + i, c2, 443, 48).open(1).up(hello('cdn-7f3a91.invalid')).down(serverHello(), 1).up(appData(96), 0.5).down(appData(i === 3 ? 420 : 32), 5).close() }
  beat(0); beat(1); beat(2); beat(3)
  x.at(205); for (const [i, last] of [11, 12, 20, 21, 22, 30].entries()) { const h = host(`192.168.1.${last}`, last), c = new Conn(x, BAD, 52100 + i, h, 445, 0.4); if (last === 20) c.open(3).close(); else if (last === 22) c.syn(3); else { x.now += 0.003; c.refuse() } }
  beat(4)
  x.at(290); const u = new Conn(x, BAD, 52200, drop, 443, 40).open(0).up(hello('203.0.113.80')).down(serverHello(), 1); for (let i = 0; i < 24; i++) u.up(appData(1400), 2, i % 4 === 3); u.close()
  beat(5)
  return x
}

const BUILD: Record<string, { title: string; note: string; make: () => Wire }> = {
  morning: { title: 'Ten minutes to nine', note: 'Captured on the PC 192.168.1.10. Gateway 192.168.1.1, first DNS server 192.168.1.5. The user has several complaints.', make: morning },
  page: { title: 'The eight-second page', note: 'Captured on the PC 192.168.1.10 from the click to the last byte of http://shop.example.test/.', make: page },
  beacon: { title: 'A suspicious host', note: 'Captured on a mirror port; only traffic of 192.168.1.23, five minutes and a half.', make: beacon },
}
const frames = (id: string) => BUILD[id].make().frames
export const SAMPLES: Record<string, Capture> = Object.fromEntries(Object.entries(BUILD).map(([id, b]) => [id, analyse(frames(id), { id, title: b.title, note: b.note })]))
export const samplePcap = (id: string): Uint8Array => writePcap(frames(id))
