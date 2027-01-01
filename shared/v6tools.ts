/** Small models behind the IPv6 figures. Simplified on purpose; each function names the rule it follows. */
import { network6, parse6 } from './ip6.ts'

/** What a host makes of the flags in a router advertisement (RFC 4861, 4862, 8106). */
export interface RaState { a: boolean; m: boolean; o: boolean; rdnss: boolean; server: boolean; device: 'windows' | 'android' }
export interface RaResult { slaac: boolean; dhcp: boolean; dns: ('ra' | 'dhcp')[]; note: 'ok' | 'double' | 'none' | 'nodns' | 'android' | 'noserver' }
export function raHost(s: RaState): RaResult {
  const asks = (s.m || s.o) && s.device !== 'android', slaac = s.a, dhcp = s.m && asks && s.server, dns: RaResult['dns'] = [...(s.rdnss ? ['ra' as const] : []), ...(asks && s.server ? ['dhcp' as const] : [])]
  const note = slaac && dhcp ? 'double' : !slaac && !dhcp ? (s.m && s.device === 'android' ? 'android' : s.m && !s.server ? 'noserver' : 'none') : !dns.length ? 'nodns' : 'ok'
  return { slaac, dhcp, dns, note }
}

/** Source address selection after RFC 6724, rules 2 (scope), 3 (deprecated), 6 (label), 7 (temporary) and 8 (longest prefix). */
export interface HostAddr { ip: string; temporary?: boolean; deprecated?: boolean }
export type SrcRule = 'scope' | 'deprecated' | 'label' | 'temporary' | 'prefix' | 'only'
const g6 = (s: string) => parse6(s)!, isLocal = (g: number[]) => (g[0] & 0xffc0) === 0xfe80, isUla = (g: number[]) => (g[0] & 0xfe00) === 0xfc00
const scope = (g: number[]) => (g[0] >> 8 === 0xff ? g[0] & 15 : isLocal(g) ? 2 : 14), label = (g: number[]) => (isUla(g) ? 13 : 1)
export const common6 = (a: number[], b: number[]) => { let n = 0; while (n < 128 && network6(a, n + 1).join() === network6(b, n + 1).join()) n++; return n }
export function pickSource(addrs: HostAddr[], dst: string): { ip: string; rule: SrcRule } | null {
  const d = g6(dst); let left = [...addrs], rule: SrcRule = 'only'
  const keep = (r: SrcRule, f: (a: HostAddr) => boolean) => { const k = left.filter(f); if (k.length && k.length < left.length) { left = k; rule = r } }
  // the smallest scope that still reaches the destination, otherwise the largest there is
  const fit = left.filter((a) => scope(g6(a.ip)) >= scope(d)), want = fit.length ? Math.min(...fit.map((a) => scope(g6(a.ip)))) : 0
  if (want) keep('scope', (a) => scope(g6(a.ip)) === want)
  keep('deprecated', (a) => !a.deprecated); keep('label', (a) => label(g6(a.ip)) === label(d)); keep('temporary', (a) => !!a.temporary)
  const best = Math.max(0, ...left.map((a) => common6(g6(a.ip), d))); keep('prefix', (a) => common6(g6(a.ip), d) === best)
  return left[0] ? { ip: left[0].ip, rule } : null
}

/** Happy Eyeballs (RFC 8305), shortened: IPv6 starts, IPv4 follows after a delay unless IPv6 is connected by then. */
export interface Race { v6: number | null; v4: number | null; delay: number }
export interface RaceResult { winner: 'IPv6' | 'IPv4' | null; at: number | null; v4Start: number | null }
export function race({ v6, v4, delay }: Race): RaceResult {
  const v4Start = v6 !== null && v6 <= delay ? null : delay, b = v4 !== null && v4Start !== null ? v4Start + v4 : Infinity, a = v6 ?? Infinity
  return a === Infinity && b === Infinity ? { winner: null, at: null, v4Start } : a <= b ? { winner: 'IPv6', at: a, v4Start } : { winner: 'IPv4', at: b, v4Start }
}

/** Life of an address: t in seconds since the last router advertisement that named the prefix. */
export type Life = 'tentative' | 'preferred' | 'deprecated' | 'invalid'
export const life = (t: number, preferred: number, valid: number): Life => (t < 1 ? 'tentative' : t < Math.min(preferred, valid) ? 'preferred' : t < valid ? 'deprecated' : 'invalid')
