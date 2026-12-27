import { fmtIp, parseCidr, parseIp } from './ip.ts'

/** A small rule-set analyser: "permit tcp 10.0.0.0/24 any 443". First match wins, everything else is denied. */
export type Proto = 'ip' | 'tcp' | 'udp' | 'icmp'
export interface Range { from: number; to: number }
export interface Rule { line: number; text: string; action: 'permit' | 'deny'; proto: Proto; src: Range; dst: Range; port?: Range }
export interface Packet { proto: 'tcp' | 'udp' | 'icmp'; src: number; dst: number; port?: number }
export interface Finding { line: number; level: 'error' | 'dead' | 'note'; text: string }

const ALL: Range = { from: 0, to: 0xffffffff }
function range(s: string): Range | null {
  if (s === 'any') return ALL
  const c = parseCidr(s.includes('/') ? s : `${s}/32`); if (!c) return null
  const size = 2 ** (32 - c.prefix), from = Math.floor(c.ip / size) * size
  return { from, to: from + size - 1 }
}
function portRange(s: string): Range | null {
  const m = s.match(/^(\d{1,5})(?:-(\d{1,5}))?$/); if (!m) return null
  const from = +m[1], to = +(m[2] ?? m[1]); return from >= 1 && to <= 65535 && from <= to ? { from, to } : null
}
export function parseRules(text: string): { rules: Rule[]; errors: Finding[] } {
  const rules: Rule[] = [], errors: Finding[] = [], bad = (line: number, text: string) => errors.push({ line, level: 'error', text })
  text.split('\n').forEach((raw, i) => {
    const line = i + 1, t = raw.replace(/#.*/, '').trim(); if (!t) return
    const [action, proto, src, dst, port, ...rest] = t.toLowerCase().split(/\s+/)
    if (action !== 'permit' && action !== 'deny') return bad(line, 'A rule starts with permit or deny.')
    if (!['ip', 'tcp', 'udp', 'icmp'].includes(proto)) return bad(line, 'The protocol must be ip, tcp, udp or icmp.')
    const s = range(src ?? ''), d = range(dst ?? '')
    if (!s || !d) return bad(line, 'Source and destination must be any, an address or a network such as 10.1.0.0/24.')
    if (rest.length) return bad(line, 'There is something after the port.')
    if (port && proto !== 'tcp' && proto !== 'udp') return bad(line, 'Only tcp and udp have ports.')
    const p = port ? portRange(port) : undefined
    if (p === null) return bad(line, 'The port must be a number or a range such as 8000-8100.')
    rules.push({ line, text: t, action, proto: proto as Proto, src: s, dst: d, port: p })
  })
  return { rules, errors }
}
const inside = (a: Range, b: Range) => a.from >= b.from && a.to <= b.to
const meet = (a: Range, b: Range) => a.from <= b.to && b.from <= a.to
const PORTS: Range = { from: 1, to: 65535 }
/** Does rule a match every packet that rule b matches? */
export const covers = (a: Rule, b: Rule) => (a.proto === 'ip' || a.proto === b.proto) && inside(b.src, a.src) && inside(b.dst, a.dst) && (!a.port || (!!b.port && inside(b.port, a.port)))
const overlap = (a: Rule, b: Rule) => (a.proto === 'ip' || b.proto === 'ip' || a.proto === b.proto) && meet(a.src, b.src) && meet(a.dst, b.dst) && meet(a.port ?? PORTS, b.port ?? PORTS)

const hit = (r: Rule, p: Packet) => (r.proto === 'ip' || r.proto === p.proto) && p.src >= r.src.from && p.src <= r.src.to && p.dst >= r.dst.from && p.dst <= r.dst.to && (!r.port || (p.port !== undefined && p.port >= r.port.from && p.port <= r.port.to))
export function decide(rules: Rule[], p: Packet): { action: 'permit' | 'deny'; rule?: Rule } {
  const rule = rules.find((r) => hit(r, p)); return { action: rule?.action ?? 'deny', rule }
}

const RISKY: Record<number, string> = { 21: 'FTP', 23: 'Telnet', 445: 'SMB', 1433: 'SQL Server', 3306: 'MySQL', 3389: 'RDP', 5900: 'VNC' }
export function analyse(rules: Rule[]): Finding[] {
  const out: Finding[] = []
  rules.forEach((r, i) => {
    const before = rules.slice(0, i).find((a) => covers(a, r))
    if (before) { out.push({ line: r.line, level: 'dead', text: before.action === r.action ? `Superfluous: line ${before.line} already does the same for all these packets.` : `Never effective: line ${before.line} decides first and does the opposite.` }); return }
    const after = rules.findIndex((b, k) => k > i && b.action === r.action && covers(b, r) && !rules.slice(i + 1, k).some((c) => c.action !== r.action && overlap(c, r)))
    if (after > 0) out.push({ line: r.line, level: 'dead', text: `Superfluous: without it, line ${rules[after].line} would decide in the same way.` })
    if (r.action === 'permit' && r.src === ALL && r.dst === ALL && !r.port) out.push({ line: r.line, level: 'note', text: `Permits ${r.proto === 'ip' ? 'everything' : `all ${r.proto}`} from anywhere to anywhere.` })
    else if (r.action === 'permit' && r.src === ALL) {
      const p = Object.keys(RISKY).map(Number).filter((n) => r.proto !== 'udp' && r.proto !== 'icmp' && n >= (r.port?.from ?? 1) && n <= (r.port?.to ?? 65535))
      if (!r.port && r.proto !== 'icmp') out.push({ line: r.line, level: 'note', text: 'Opens all ports to everyone.' })
      else if (p.length) out.push({ line: r.line, level: 'note', text: `Makes ${p.map((n) => RISKY[n]).join(', ')} reachable from everywhere.` })
    }
  })
  return out
}

const cuts = (rs: Range[], max: number) => [...new Set([0, ...rs.flatMap((r) => [r.from, r.to + 1])])].filter((n) => n <= max)
/** Exact comparison: decisions can only change at the borders of the ranges used, so one probe per section suffices. */
export function firstDifference(a: Rule[], b: Rule[]): Packet | null {
  const all = [...a, ...b], srcs = cuts(all.map((r) => r.src), 0xffffffff), dsts = cuts(all.map((r) => r.dst), 0xffffffff), ports = cuts(all.flatMap((r) => (r.port ? [r.port] : [])), 65535).map((p) => p || 1)
  for (const src of srcs) for (const dst of dsts) {
    const A = a.filter((r) => src >= r.src.from && src <= r.src.to && dst >= r.dst.from && dst <= r.dst.to), B = b.filter((r) => src >= r.src.from && src <= r.src.to && dst >= r.dst.from && dst <= r.dst.to)
    for (const proto of ['tcp', 'udp', 'icmp'] as const) for (const port of proto === 'icmp' ? [undefined] : ports) { const p = { proto, src, dst, port }; if (decide(A, p).action !== decide(B, p).action) return p }
  }
  return null
}
export const showPacket = (p: Packet) => `${p.proto} ${fmtIp(p.src)} → ${fmtIp(p.dst)}${p.port ? `:${p.port}` : ''}`
export function readPacket(proto: string, src: string, dst: string, port: string): Packet | null {
  const s = parseIp(src), d = parseIp(dst); if (s === null || d === null) return null
  if (proto === 'icmp') return { proto, src: s, dst: d }
  const p = portRange(port); return (proto === 'tcp' || proto === 'udp') && p && p.from === p.to ? { proto, src: s, dst: d, port: p.from } : null
}

export const RULE_SETS: Record<string, { title: string; text: string }> = {
  clean: { title: 'Office with a web server', text: `# staff 10.1.0.0/24, servers 10.1.5.0/24, web server 172.16.0.80
permit tcp any 172.16.0.80 443
permit tcp 10.1.0.10 172.16.0.80 22
deny   ip  10.1.9.0/24 10.1.0.0/16
permit tcp 10.1.0.0/16 any 443
permit udp 10.1.0.0/24 10.1.5.53 53
deny   ip  any any` },
  shadow: { title: 'Three mistakes', text: `permit tcp 10.2.0.0/16 any 443
deny   tcp 10.2.7.0/24 any 443
permit tcp 10.2.3.0/24 any 443
permit tcp any 10.2.1.5 3389
permit ip  any any
deny   ip  any 10.2.0.0/16` },
  grown: { title: 'Grown over ten years', text: `# web 172.16.0.80, mail 172.16.0.25, staff 10.3.0.0/16, admins 10.3.1.0/24
permit tcp any 172.16.0.80 80
permit tcp any 172.16.0.80 443
permit tcp 198.51.100.0/24 172.16.0.80 443
permit tcp any 172.16.0.25 25
deny   tcp any 172.16.0.25 25
permit tcp 10.3.1.0/24 172.16.0.80 22
permit tcp 10.3.1.0/24 172.16.0.25 22
permit tcp 10.3.1.0/24 172.16.0.0/24 22
permit tcp 10.3.1.17 172.16.0.0/24 22
deny   tcp 10.3.0.0/16 172.16.0.0/24 22
deny   ip  10.3.50.0/24 any
permit tcp 10.3.50.8 any 443
permit tcp 10.3.0.0/17 any 443
permit tcp 10.3.128.0/17 any 443
permit tcp 10.3.7.0/24 any 443
permit udp 10.3.0.0/16 9.9.9.9 53
permit udp 10.3.4.0/24 9.9.9.9 53
deny   tcp any any 23
deny   ip  any any` },
}
