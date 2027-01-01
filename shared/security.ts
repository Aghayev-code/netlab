/** Small models for the security lessons. Plain arithmetic, so every number in a lesson can be checked. */

// ---- What a port scan sees, depending on where it is started
export type PortState = 'open' | 'closed' | 'filtered'
export type View = 'internet' | 'office' | 'self'
export const SERVICES: { port: number; name: string; listens: 'all' | 'local' | 'no'; hostFilter?: boolean }[] = [
  { port: 22, name: 'SSH', listens: 'all' }, { port: 23, name: 'Telnet', listens: 'no' }, { port: 80, name: 'HTTP', listens: 'all' }, { port: 443, name: 'HTTPS', listens: 'all' },
  { port: 445, name: 'SMB', listens: 'all' }, { port: 3306, name: 'MySQL', listens: 'local' }, { port: 3389, name: 'RDP', listens: 'all', hostFilter: true },
]
const PUBLISHED = [80, 443]
export function portScan(view: View, firewall: boolean): { port: number; name: string; state: PortState }[] {
  return SERVICES.map((s) => {
    const state: PortState = view === 'internet' && firewall && !PUBLISHED.includes(s.port) ? 'filtered' : view !== 'self' && s.hostFilter ? 'filtered' : s.listens === 'all' || (s.listens === 'local' && view === 'self') ? 'open' : 'closed'
    return { port: s.port, name: s.name, state }
  })
}
/** A detection rule “at least `limit` ports of one source within `window` seconds” against a scan with one probe every `delay` seconds. */
export function scanAlarm(o: { ports: number; delay: number; window: number; limit: number }): { inWindow: number; alarm: boolean; seconds: number } {
  const inWindow = Math.min(o.ports, Math.floor(o.window / o.delay + 1e-9) + 1)
  return { inWindow, alarm: inWindow >= o.limit, seconds: (o.ports - 1) * o.delay }
}

// ---- Overload: a full line, or a full table
export type Shield = 'none' | 'firewall' | 'provider'
/** Traffic in Mbit/s. A line that is too small drops packets without looking at them, so customers lose the same share as the attack. */
export function flood(o: { own: number; factor: number; line: number; wanted: number; shield: Shield }): { arriving: number; share: number; server: number } {
  const attack = o.own * o.factor, arriving = (o.shield === 'provider' ? 0 : attack) + o.wanted, share = Math.min(1, o.line / arriving)
  return { arriving, share, server: (o.shield === 'none' ? arriving : o.wanted) * share }
}
/** Half-open connections: each SYN occupies an entry until it times out. SYN cookies need none. */
export function synFlood(o: { rate: number; timeout: number; table: number; cookies: boolean }): { entries: number; full: boolean; after: number } {
  const wanted = o.cookies ? 0 : o.rate * o.timeout
  return { entries: Math.min(wanted, o.table), full: wanted >= o.table, after: o.table / o.rate }
}

// ---- Zones: how far does someone get from the one that was taken over?
export const ZONES = ['Internet', 'DMZ', 'Servers', 'Users', 'Backup', 'Admin'] as const
export type Zone = (typeof ZONES)[number]
export const way = (a: Zone, b: Zone) => `${a}>${b}`
const list = (o: Partial<Record<Zone, Zone[]>>) => Object.entries(o).flatMap(([a, bs]) => bs!.map((b) => way(a as Zone, b)))
export const ZONE_PLANS: Record<string, { title: string; open: string[] }> = {
  plan: { title: 'Planned matrix', open: list({ Internet: ['DMZ'], DMZ: ['Servers'], Users: ['DMZ', 'Servers'], Backup: ['DMZ', 'Servers'], Admin: ['DMZ', 'Servers', 'Users', 'Backup'] }) },
  push: { title: 'Servers push their backups', open: list({ Internet: ['DMZ'], DMZ: ['Servers'], Servers: ['Backup'], Users: ['DMZ', 'Servers'], Admin: ['DMZ', 'Servers', 'Users', 'Backup'] }) },
  flat: { title: 'Flat network', open: list({ Internet: ['DMZ'], DMZ: ['Servers', 'Users', 'Backup', 'Admin'], Servers: ['DMZ', 'Users', 'Backup', 'Admin'], Users: ['DMZ', 'Servers', 'Backup', 'Admin'], Backup: ['DMZ', 'Servers', 'Users', 'Admin'], Admin: ['DMZ', 'Servers', 'Users', 'Backup'] }) },
}
/** Number of systems that must fall one after the other until each zone is reached; zones that are missing cannot be reached. */
export function spread(open: Iterable<string>, from: Zone): Map<Zone, { steps: number; via?: Zone }> {
  const o = new Set(open), seen = new Map<Zone, { steps: number; via?: Zone }>([[from, { steps: 0 }]]), todo: Zone[] = [from]
  for (const a of todo) for (const b of ZONES) if (b !== 'Internet' && !seen.has(b) && o.has(way(a, b))) { seen.set(b, { steps: seen.get(a)!.steps + 1, via: a }); todo.push(b) }
  return seen
}

// ---- Certificates
/** Does a name from the certificate apply to this host? A star stands for exactly one label. */
export function nameFits(san: string, host: string): boolean {
  const s = san.toLowerCase().split('.'), h = host.toLowerCase().split('.')
  return s.length === h.length && s.every((x, i) => x === h[i] || (i === 0 && x === '*' && s.length > 2))
}
export interface CertCase { host: string; sans: string[]; daysLeft: number; clock: number; sent: boolean; rootKnown: boolean; program: boolean }
export type CertCheck = { id: 'chain' | 'root' | 'time' | 'name'; ok: boolean }
/** The checks a client performs. `clock`: days by which the client’s clock is wrong; the certificate is valid for 90 days. */
export function certChecks(c: CertCase): { checks: CertCheck[]; message: string } {
  const left = c.daysLeft - c.clock, chain = c.sent || !c.program, time = left >= 0 && left <= 90, name = c.sans.some((s) => nameFits(s, c.host))
  const checks: CertCheck[] = [{ id: 'chain', ok: chain }, { id: 'root', ok: c.rootKnown }, { id: 'time', ok: time }, { id: 'name', ok: name }]
  const message = !chain || !c.rootKnown ? 'UNKNOWN ISSUER' : left < 0 ? 'EXPIRED' : left > 90 ? 'NOT YET VALID' : !name ? 'NAME_MISMATCH' : 'OK'
  return { checks, message }
}

// ---- Diffie–Hellman with numbers small enough to follow
export const DH = { p: 23, g: 5 }
export const powMod = (b: number, e: number, m: number) => { let r = 1; for (let i = 0; i < e; i++) r = (r * b) % m; return r }
export function dh(a: number, b: number) { const A = powMod(DH.g, a, DH.p), B = powMod(DH.g, b, DH.p); return { A, B, atA: powMod(B, a, DH.p), atB: powMod(A, b, DH.p) } }
/** How many bits differ between two hash values of equal length? */
export const bitsApart = (a: Uint8Array, b: Uint8Array) => a.reduce((n, x, i) => { let d = x ^ b[i]; while (d) { n += d & 1; d >>= 1 } return n }, 0)

// ---- Tunnel overhead in bytes
/** ESP in tunnel mode with AES-GCM: outer IPv4 20, UDP 8 (only with NAT), ESP header 8, IV 8, padding to 4 bytes plus 2, check value 16. */
export function espSize(inner: number, nat: boolean): number { return 20 + (nat ? 8 : 0) + 8 + 8 + Math.ceil((inner + 2) / 4) * 4 + 16 }
/** WireGuard: outer IPv4 20, UDP 8, header 16, check value 16; data is padded to 16 bytes, but never beyond the MTU of the tunnel. */
export const wgSize = (inner: number, mtu = 1500) => 60 + (inner <= mtu - 60 ? Math.min(mtu - 60, Math.ceil(inner / 16) * 16) : Math.ceil(inner / 16) * 16)
/** Largest inner packet that fits into `mtu`. */
export function innerMtu(kind: 'esp' | 'espnat' | 'wg', mtu: number): number { let n = mtu; while ((kind === 'wg' ? wgSize(n, mtu) : espSize(n, kind === 'espnat')) > mtu) n--; return n }

// ---- Detection: why most alarms are false
export function alarms(o: { events: number; attacks: number; hit: number; noise: number }): { real: number; missed: number; false: number; share: number } {
  const real = (o.attacks * o.hit) / 100, wrong = ((o.events - o.attacks) * o.noise) / 100
  return { real, missed: o.attacks - real, false: wrong, share: real + wrong ? real / (real + wrong) : 0 }
}

// ---- Vulnerabilities: severity is not yet urgency
export type Exposure = 'internet' | 'inside' | 'isolated'
export interface Finding2 { id: string; name: string; score: number; where: Exposure; exploited: boolean; value: 'high' | 'normal' }
export const FINDINGS: Finding2[] = [
  { id: 'A', name: 'Milling machine, controller', score: 9.8, where: 'isolated', exploited: false, value: 'high' }, { id: 'B', name: 'Test server of the developers', score: 9.1, where: 'inside', exploited: false, value: 'normal' },
  { id: 'C', name: 'VPN gateway', score: 7.5, where: 'internet', exploited: true, value: 'high' }, { id: 'D', name: 'File server', score: 7.8, where: 'inside', exploited: true, value: 'high' },
  { id: 'E', name: 'Web shop', score: 8.1, where: 'internet', exploited: false, value: 'high' }, { id: 'F', name: 'Office printer', score: 5.3, where: 'inside', exploited: false, value: 'normal' }, { id: 'G', name: 'Canteen display', score: 3.1, where: 'inside', exploited: false, value: 'normal' },
]
export type Urgency = 'now' | 'week' | 'window' | 'plan'
export const URGENCY: Urgency[] = ['now', 'week', 'window', 'plan']
export function urgency(f: Finding2): Urgency {
  if (f.where === 'isolated') return 'plan'
  if (f.exploited && f.where === 'internet') return 'now'
  if (f.exploited || (f.where === 'internet' && f.score >= 7)) return 'week'
  return f.score >= 4 ? 'window' : 'plan'
}
export const rank = (fs: Finding2[], by: 'score' | 'risk') => [...fs].sort((a, b) => (by === 'risk' ? URGENCY.indexOf(urgency(a)) - URGENCY.indexOf(urgency(b)) : 0) || b.score - a.score)

// ---- Zero trust: one decision per access
export interface Access { login: 'password' | 'mfa' | 'passkey'; device: 'unknown' | 'outdated' | 'healthy'; target: 'menu' | 'mail' | 'payroll'; place: 'office' | 'home' | 'abroad' }
export type Verdict = { result: 'allow' | 'limited' | 'ask' | 'deny'; why: 'open' | 'device' | 'login' | 'place' | 'browser' | 'all' }
export function decideAccess(a: Access): Verdict {
  const need = { menu: 0, mail: 1, payroll: 2 }[a.target], login = { password: 0, mfa: 1, passkey: 2 }[a.login], device = { unknown: 0, outdated: 1, healthy: 2 }[a.device]
  if (need === 0) return { result: 'allow', why: 'open' }
  if (need === 2 && device < 2) return { result: 'deny', why: 'device' }
  if (login < need) return { result: 'ask', why: 'login' }
  if (a.place === 'abroad' && login < 2) return { result: 'ask', why: 'place' }
  return device < 2 ? { result: 'limited', why: 'browser' } : { result: 'allow', why: 'all' }
}
