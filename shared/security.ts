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
