import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { loadCourse } from '../content/load.ts'
import { parseIp as ip2n } from '../shared/ip.ts'
import { readCapture, writePcap } from '../shared/pcap.ts'
import { checkCounts, checkText, countPackets, MAX_PROOF, tidy } from '../shared/proof.ts'

const course = loadCourse(join(import.meta.dirname, '../content')), labs = [...course.fields.values()], slug = (id: string) => id.split('/')[2]
const samples = readFileSync(join(import.meta.dirname, 'proof-samples.txt'), 'utf8').split(/^#### .*$/m).slice(1).flatMap((part) => part.split(/^== /m).slice(1)).map((x) => { const i = x.indexOf('\n'); return { slug: x.slice(0, i).trim(), text: x.slice(i + 1) } })
const text = labs.filter((f) => f.proof?.kind === 'text')

describe('evidence for real-tool labs', () => {
  it('is asked for in every lab without a ready capture, except where the output would be private or there is none', () => {
    expect(labs.filter((f) => !f.capture && !f.proof).map((f) => slug(f.id)).sort()).toEqual(['browser-timing', 'find-the-rule', 'own-nat', 'your-addresses'])
  })
  it('has a sample for every lab, and accepts it', () => {
    expect(text.map((f) => slug(f.id)).filter((s) => !samples.some((x) => x.slug === s))).toEqual(['iperf-cable-or-wifi'])
    const bad = samples.flatMap((s) => { const f = text.find((x) => slug(x.id) === s.slug)!, r = checkText(f.proof!, s.text); return f.proof!.rules.filter((_, i) => !r[i]).map((x) => `${s.slug}: ${x.label}`) })
    expect(bad).toEqual([])
  })
  it('accepts neither nothing, nor the text of the lab itself, nor the output of another lab', () => {
    const passes = (f: (typeof text)[number], t: string) => checkText(f.proof!, t).every(Boolean), bad: string[] = []
    for (const f of text) {
      if (passes(f, 'I have done it.') || checkText(f.proof!, 'x').some(Boolean)) bad.push(`${f.id}: nothing`)
      if (passes(f, [f.intro, f.how, f.proof!.ask, ...f.proof!.rules.map((r) => r.label)].join('\n'))) bad.push(`${f.id}: its own text`)
      for (const s of samples) if (s.slug !== slug(f.id) && passes(f, s.text) && !/^iperf/.test(slug(f.id))) bad.push(`${f.id}: ${s.slug}`)
    }
    expect(bad).toEqual([])
  })
  it('notices every missing part: no rule is fulfilled by the others', () => {
    for (const f of text) for (const s of samples.filter((x) => x.slug === slug(f.id))) {
      const lines = tidy(s.text).split('\n'), half = checkText(f.proof!, lines.slice(0, 1).join('\n'))
      expect(half.every(Boolean), s.slug).toBe(false)
    }
  })
  it('stays fast with hostile input', () => {
    const slow: string[] = []
    for (const f of text) {
      const own = samples.find((x) => x.slug === slug(f.id))?.text ?? '', half = own.slice(0, Math.ceil(own.length / 2))
      for (const t of [own.repeat(99), half.repeat(99), own.split('\n')[0].concat('\n').repeat(3000), 'a1:'.repeat(20_000), '1 '.repeat(30_000), '-50 dBm\n'.repeat(9000)]) { const t0 = performance.now(); checkText(f.proof!, t.slice(0, MAX_PROOF)); const ms = performance.now() - t0; if (ms > 400) slow.push(`${f.id}: ${Math.round(ms)} ms`) }
    }
    expect(slow).toEqual([])
  })
  it('reads recordings, also from the loopback adapter of Windows and macOS', () => {
    const own = labs.find((f) => slug(f.id) === 'own-server')!.proof!
    const ip = (sp: number, dp: number, flags: number, data = '') => { const d = new TextEncoder().encode(data), b = new Uint8Array(44 + d.length), v = new DataView(b.buffer); b[0] = 2; b[4] = 0x45; v.setUint16(6, 40 + d.length); b[12] = 64; b[13] = 6; b.set([127, 0, 0, 1, 127, 0, 0, 1], 16); v.setUint16(24, sp); v.setUint16(26, dp); b[36] = 0x50; b[37] = flags; b.set(d, 44); return b }
    const rec = (...p: Uint8Array[]) => countPackets(own.rules, readCapture(writePcap(p.map((data, i) => ({ time: i / 10, data })), undefined, 0), 'x.pcap').packets)
    const syn = ip(51000, 8000, 2), get = ip(51000, 8000, 24, 'GET /hello.txt HTTP/1.1\r\nHost: 127.0.0.1\r\n\r\n'), rst = ip(8000, 51001, 20)
    expect(checkCounts(own, rec(syn, get, rst))).toEqual([true, true, true]); expect(checkCounts(own, rec(syn, get))).toEqual([true, true, false])
    const sparing = labs.find((f) => slug(f.id) === 'sparing-capture')!.proof!
    expect(checkCounts(sparing, [8, 0])).toEqual([true, true]); expect(checkCounts(sparing, [8, 3])).toEqual([true, false]); expect(checkCounts(sparing, [0, 0])).toEqual([false, false])
  })
})

describe('configurations to compare with', () => {
  type Port = { dev: string; port: string; ip: string; bits: number }
  const parse = (code: string) => {
    const ports: Port[] = [], routes: { dev: string; to: string; bits: number; via: string }[] = []; let dev = '', port = ''
    const len = (m: string) => { const n = ip2n(m)!.toString(2).padStart(32, '0'); expect(n, m).toMatch(/^1*0*$/); return n.replace(/0/g, '').length }
    for (const l of code.split('\n').map((x) => x.trim())) {
      let m = /^hostname (\S+)/.exec(l); if (m) dev = m[1]
      m = /^interface (.+)/.exec(l); if (m) port = m[1]
      m = /^ip address (\S+) (\S+)$/.exec(l); if (m) ports.push({ dev, port, ip: m[1], bits: len(m[2]) })
      m = /^ip route (\S+) (\S+) (\S+)$/.exec(l); if (m) routes.push({ dev, to: m[1], bits: len(m[2]), via: m[3] })
    }
    return { ports, routes }
  }
  const net = (a: string, bits: number) => (bits ? (ip2n(a)! >>> (32 - bits)) * 2 ** (32 - bits) : 0)
  const withCode = labs.filter((f) => f.compare?.includes('```')).map((f) => ({ f, ...parse(f.compare!) }))
  it('exist for all Packet Tracer labs', () => {
    expect(labs.filter((f) => f.tools.includes('packettracer') && !f.compare).map((f) => f.id)).toEqual([])
  })
  it('use every address once, only usable ones, and next hops that a neighbour really has', () => {
    for (const { f, ports, routes } of withCode) {
      expect(new Set(ports.map((p) => p.ip)).size, f.id).toBe(ports.length)
      for (const p of ports) { const a = ip2n(p.ip)!, n = net(p.ip, p.bits); expect(a > n && a < n + 2 ** (32 - p.bits) - 1, `${f.id} ${p.ip}`).toBe(true) }
      for (const r of routes) {
        expect(net(r.to, r.bits), `${f.id} ${r.to}`).toBe(ip2n(r.to))
        const mine = ports.find((p) => p.dev === r.dev && net(p.ip, p.bits) === net(r.via, p.bits)), hop = ports.find((p) => p.ip === r.via)
        expect(mine && hop && hop.dev !== r.dev, `${f.id} ${r.dev} via ${r.via}`).toBe(true)
      }
    }
  })
  it('carry a packet from every network to every other and back where static routes do the work', () => {
    for (const { f, ports, routes } of withCode.filter((x) => x.routes.length > 1)) for (const from of ports) for (const to of ports) {
      let dev = from.dev, ttl = 8; const done = () => ports.some((p) => p.dev === dev && net(p.ip, p.bits) === net(to.ip, p.bits))
      while (!done() && ttl--) { const r = routes.filter((x) => x.dev === dev && net(to.ip, x.bits) === net(x.to, x.bits)).sort((a, b) => b.bits - a.bits)[0]; if (!r) break; dev = ports.find((p) => p.ip === r.via)!.dev }
      // The link networks are not routed everywhere; the networks of the end devices must be.
      if (from.bits < 30 && to.bits < 30) expect(done(), `${f.id}: ${from.ip} → ${to.ip}`).toBe(true)
    }
  })
  it('agree with the address tables in the steps', () => {
    for (const { f, ports } of withCode) for (const m of f.how.matchAll(/^\| (\w+) \| (g\d\/\d)\S* ?\w* \| `([\d.]+)\/(\d+)` \|/gm)) expect(ports, f.id).toContainEqual({ dev: m[1], port: m[2], ip: m[3], bits: +m[4] })
  })
})

describe('fixed versions', () => {
  it('every image in the course has a tag that does not move', () => {
    const bad: string[] = []
    for (const m of course.modules) for (const d of ['field', 'modules', 'try']) { const s = readFileSync(join(import.meta.dirname, `../content/${d}/${m.id}.md`), 'utf8'); for (const x of s.matchAll(/image: (?!.*labssh).*|FROM [a-z0-9:./-]+(?=[`\n])|docker run (?![^`\n]*(labssh|8080:80 web|5432 web))[^`\n]+/g)) if (!/[a-z]:v?\d+\.\d/.test(x[0])) bad.push(`${m.id}: ${x[0]}`) }
    expect(bad).toEqual([])
  })
})
