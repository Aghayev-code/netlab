/** Logic behind the figures of the module Network Services. */

/** Kerberos: one sign-in, one ticket, one visit to the file server. */
export interface Visit { skew: number; by: 'name' | 'ip'; key: 'same' | 'old'; dns: boolean }
export type KrbStep = 'ok' | 'nokdc' | 'skew' | 'noname' | 'modified' | 'skip'
export function visit(v: Visit): { steps: [KrbStep, KrbStep, KrbStep]; end: 'kerberos' | 'ntlm' | 'fail' } {
  if (!v.dns) return { steps: ['nokdc', 'skip', 'skip'], end: 'fail' }
  if (v.skew > 5) return { steps: ['skew', 'skip', 'skip'], end: 'fail' }
  if (v.by === 'ip') return { steps: ['ok', 'noname', 'skip'], end: 'ntlm' }
  return v.key === 'old' ? { steps: ['ok', 'ok', 'modified'], end: 'fail' } : { steps: ['ok', 'ok', 'ok'], end: 'kerberos' }
}

/** RADIUS as seen from a switch: two servers, three attempts of five seconds each, then perhaps the local account. */
export interface Aaa { first: 'ok' | 'down' | 'secret'; second: 'ok' | 'down' | 'none'; user: 'right' | 'wrong'; local: boolean }
export const TRIES = 3, WAIT = 5
export function aaa(a: Aaa): { end: 'accept' | 'reject' | 'local' | 'locked'; by: 1 | 2 | 0; seconds: number } {
  const silent = TRIES * WAIT, say = (by: 1 | 2, seconds: number) => ({ end: a.user === 'right' ? 'accept' as const : 'reject' as const, by, seconds })
  if (a.first === 'ok') return say(1, 0)
  if (a.second === 'ok') return say(2, silent)
  return { end: a.local ? 'local' : 'locked', by: 0, seconds: silent * (a.second === 'none' ? 1 : 2) }
}

/** Which chain can the client build from what the server sends and what it has itself? */
export interface Chain { sends: 'leaf' | 'full' | 'wrong'; knows: 'nothing' | 'inter'; root: boolean }
export function buildChain(c: Chain): { leaf: 'sent'; inter: 'sent' | 'stored' | 'missing'; root: 'trusted' | 'unknown' | 'unreached'; ok: boolean } {
  const inter = c.sends === 'full' ? 'sent' : c.knows === 'inter' ? 'stored' : 'missing'
  const root = inter === 'missing' ? 'unreached' : c.root ? 'trusted' : 'unknown'
  return { leaf: 'sent', inter, root, ok: root === 'trusted' }
}

/** Three servers behind a load balancer. `fast` answers each request at once with an error, `dead` does not accept connections. */
export type Srv = 'good' | 'fast' | 'dead'
export type Probe = 'none' | 'tcp' | 'http'
export const CAP = 400
export function pool(servers: Srv[], probe: Probe, algo: 'rr' | 'least', load: number) {
  const seen = (s: Srv) => s === 'good' || (probe === 'none' ? true : s === 'fast' ? probe === 'tcp' : false), on = servers.map(seen), n = on.filter(Boolean).length
  // Least connections: a server that answers within a millisecond is always the least busy one and attracts nearly everything.
  const magnet = algo === 'least' ? servers.findIndex((s, k) => on[k] && s !== 'good') : -1, good = servers.filter((s, k) => on[k] && s === 'good').length
  const share = servers.map((_, k) => (!on[k] ? 0 : magnet >= 0 ? (k === magnet ? (good ? load * 0.9 : load / (n - good)) : servers[k] === 'good' ? (load * 0.1) / good : good ? 0 : load / (n - good)) : load / n))
  const served = servers.reduce((t, s, k) => t + (s === 'good' ? Math.min(CAP, share[k]) : 0), 0)
  return { on, share: share.map((x) => Math.round(x)), errors: Math.round(100 * (1 - served / load)), over: servers.some((s, k) => s === 'good' && share[k] > CAP) }
}

/** SSH: where does a forwarded port open, and who makes the last connection? */
export type Tunnel = 'J' | 'L' | 'R' | 'D'
export function tunnel(t: Tunnel): { opens: 'none' | 'you' | 'jump'; connects: 'jump' | 'you'; readable: boolean } {
  return { J: { opens: 'none', connects: 'jump', readable: false }, L: { opens: 'you', connects: 'jump', readable: true }, R: { opens: 'jump', connects: 'you', readable: true }, D: { opens: 'you', connects: 'jump', readable: true } }[t] as never
}

/** Round trips until `files` small files have arrived: set-up of the connection, the page itself, then the files. */
export type Http = '1.1' | '2' | '3'
export function httpTime(v: Http, files: number, rtt: number, known = false) {
  const setup = v === '3' ? (known ? 0 : 1) : 2, rounds = v === '1.1' ? Math.ceil(files / 6) : files ? 1 : 0
  return { setup, rounds, trips: setup + 1 + rounds, ms: (setup + 1 + rounds) * rtt }
}
