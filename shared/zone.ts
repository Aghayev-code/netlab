/** A small DNS zone reader: enough of the master-file syntax (RFC 1035) to teach it, plus the checks an administrator would make. */
import { parseIp } from './ip.ts'

export interface ZoneRecord { name: string; ttl: number; type: string; data: string; line: number }
export interface ZoneProblem { line: number; text: string; level: 'error' | 'warning' }
export interface Zone { origin: string; records: ZoneRecord[]; problems: ZoneProblem[] }
export const ZONE_TYPES = ['A', 'AAAA', 'CNAME', 'MX', 'NS', 'TXT', 'SRV', 'CAA', 'PTR', 'SOA'] as const
const v6 = (s: string) => /^[0-9a-f:]+$/i.test(s) && s.includes(':') && !/:::|::.*::/.test(s) && s.split(':').every((g) => g.length <= 4) && (s.includes('::') ? s.split(':').length <= 9 : s.split(':').length === 8)
const secs = (s: string): number | null => { const m = /^(\d{1,10})([smhdw]?)$/i.exec(s); return m ? +m[1] * ({ '': 1, s: 1, m: 60, h: 3600, d: 86400, w: 604800 }[m[2].toLowerCase()] ?? 1) : null }

export function parseZone(text: string, zone: string): Zone {
  const out: Zone = { origin: `${zone.toLowerCase().replace(/\.$/, '')}.`, records: [], problems: [] }
  const bad = (line: number, t: string, level: ZoneProblem['level'] = 'error') => { out.problems.push({ line, text: t, level }) }
  let origin = out.origin, ttl = 3600, last = out.origin
  const abs = (n: string) => (n === '@' ? origin : n.endsWith('.') ? n : `${n}.${origin}`).toLowerCase()
  // join parentheses into one logical line; quotes protect ; and ( )
  const logical: { line: number; indent: boolean; tok: string[] }[] = []
  let depth = 0
  text.slice(0, 20000).split('\n').forEach((raw, n) => {
    const tok: string[] = [], start = depth
    for (const m of raw.matchAll(/"([^"]*)"|;.*$|[()]|[^\s;()"]+/g)) { const t = m[0]; if (t.startsWith(';')) break; if (t === '(') depth++; else if (t === ')') depth = Math.max(0, depth - 1); else tok.push(t) }
    if (start && logical.length) logical[logical.length - 1].tok.push(...tok)
    else if (tok.length) logical.push({ line: n + 1, indent: /^\s/.test(raw), tok })
  })
  if (depth) bad(logical.at(-1)?.line ?? 1, 'A parenthesis is never closed.')
  for (const { line, indent, tok } of logical) {
    if (tok[0] === '$TTL') { const s = secs(tok[1] ?? ''); if (s === null) bad(line, '$TTL needs a number of seconds.'); else ttl = s; continue }
    if (tok[0] === '$ORIGIN') { if (tok[1]?.endsWith('.')) origin = tok[1].toLowerCase(); else bad(line, '$ORIGIN needs a complete name with a final dot.'); continue }
    let i = 0, t = ttl
    if (!indent) last = abs(tok[i++])
    for (let k = 0; k < 2 && i < tok.length; k++) { const s = secs(tok[i]); if (s !== null) { t = s; i++ } else if (tok[i].toUpperCase() === 'IN') i++ }
    const type = (tok[i++] ?? '').toUpperCase(), d = tok.slice(i)
    if (!(ZONE_TYPES as readonly string[]).includes(type)) { bad(line, type ? `“${tok[i - 1]}” is not a record type this reader knows.` : 'The record type is missing.'); continue }
    if (!`.${last}`.endsWith(`.${out.origin}`)) { bad(line, `${last} does not belong to the zone ${out.origin}`); continue }
    if (!d.length) { bad(line, `The ${type} record has no data.`); continue }
    const num = (s?: string) => !!s && /^\d{1,5}$/.test(s) && +s < 65536
    const host = (n: string) => { if (parseIp(n) !== null) { bad(line, `${type} must point to a name, not to the address ${n}.`); return null } const a = abs(n); if (!n.endsWith('.') && a.includes(`${out.origin}${out.origin}`)) bad(line, `The final dot is missing: “${n}” is read as ${a}`); return a }
    let data: string | null = null
    if (type === 'A') { if (d.length === 1 && parseIp(d[0]) !== null) data = d[0]; else bad(line, `“${d.join(' ')}” is not an IPv4 address.`) }
    else if (type === 'AAAA') { if (d.length === 1 && v6(d[0])) data = d[0].toLowerCase(); else bad(line, `“${d.join(' ')}” is not an IPv6 address.`) }
    else if (type === 'CNAME' || type === 'NS' || type === 'PTR') data = d.length === 1 ? host(d[0]) : (bad(line, `${type} takes exactly one name.`), null)
    else if (type === 'MX') { if (d.length === 2 && num(d[0])) { const h = host(d[1]); data = h && `${+d[0]} ${h}` } else bad(line, 'MX needs a preference and a name, for example: 10 mail.example.test.') }
    else if (type === 'SRV') { if (d.length === 4 && d.slice(0, 3).every(num)) { const h = host(d[3]); data = h && `${d.slice(0, 3).join(' ')} ${h}` } else bad(line, 'SRV needs priority, weight, port and a name.') }
    else if (type === 'CAA') { if (d.length === 3 && /^(0|128)$/.test(d[0]) && /^(issue|issuewild|iodef)$/.test(d[1])) data = d.join(' '); else bad(line, 'CAA needs a flag, a tag and a value, for example: 0 issue "ca.example"') }
    else if (type === 'TXT') { if (d.every((x) => x.startsWith('"'))) data = d.join(' '); else bad(line, 'Put the text of a TXT record in quotation marks.') }
    else if (type === 'SOA') { if (d.length === 7 && d.slice(2).every((x) => secs(x) !== null)) data = `${abs(d[0])} ${abs(d[1])} ${d[2]} ${d.slice(3).map((x) => secs(x)).join(' ')}`; else bad(line, 'SOA needs primary server, mailbox, serial number and four timers.') }
    if (data !== null) out.records.push({ name: last, ttl: t, type, data, line })
  }
  const R = out.records, at = (n: string, type?: string) => R.filter((r) => r.name === n && (!type || r.type === type)), inside = (n: string) => `.${n}`.endsWith(`.${out.origin}`)
  const soa = R.filter((r) => r.type === 'SOA')
  if (soa.length !== 1) bad(soa[1]?.line ?? 1, soa.length ? 'A zone has exactly one SOA record.' : 'The SOA record is missing.')
  if (!at(out.origin, 'NS').length) bad(1, 'The zone has no NS record.')
  for (const r of R) {
    if (r.type === 'CNAME' && at(r.name).length > 1) bad(r.line, `${r.name} has a CNAME and other records. A CNAME must stand alone.`)
    if (R.some((x) => x !== r && x.line < r.line && x.name === r.name && x.type === r.type && x.data === r.data)) bad(r.line, 'This record exists twice.', 'warning')
    if (['CNAME', 'MX', 'NS', 'SRV'].includes(r.type)) {
      const target = r.data.split(' ').at(-1)!
      if (target === '.' || !inside(target) || target.includes(`${out.origin}${out.origin}`)) continue
      if (r.type !== 'CNAME' && at(target, 'CNAME').length) bad(r.line, `${r.type} points to ${target}, which is a CNAME. It must point to a name with an address.`)
      else if (!at(target).length && !match(out, target).length) bad(r.line, `${target} does not exist in this zone.`)
    }
  }
  out.problems.sort((a, b) => a.line - b.line)
  return out
}
/** Records for a name; falls back to a wildcard if the name itself does not exist. */
function match(z: Zone, name: string): ZoneRecord[] {
  const own = z.records.filter((r) => r.name === name)
  if (own.length || z.records.some((r) => r.name.endsWith(`.${name}`))) return own
  for (let p = name.indexOf('.'); p > 0; p = name.indexOf('.', p + 1)) { const s = name.slice(p + 1); const w = z.records.filter((r) => r.name === `*.${s}`); if (w.length) return w.map((r) => ({ ...r, name })); if (s === z.origin || z.records.some((r) => r.name === s)) break }
  return []
}
export interface ZoneAnswer { rcode: 'NOERROR' | 'NXDOMAIN' | 'REFUSED'; answers: ZoneRecord[]; soa?: ZoneRecord }
/** What an authoritative server for this zone would answer. */
export function queryZone(z: Zone, q: string, type: string): ZoneAnswer {
  let name = q.trim().toLowerCase(); if (!name.endsWith('.')) name += '.'
  if (!`.${name}`.endsWith(`.${z.origin}`)) return { rcode: 'REFUSED', answers: [] }
  const answers: ZoneRecord[] = [], soa = z.records.find((r) => r.type === 'SOA'), exists = (n: string) => match(z, n).length > 0 || z.records.some((r) => r.name.endsWith(`.${n}`))
  if (!exists(name)) return { rcode: 'NXDOMAIN', answers, soa }
  for (let hop = 0; hop < 8; hop++) {
    const all = match(z, name), hit = all.filter((r) => r.type === type), cn = all.find((r) => r.type === 'CNAME')
    if (hit.length) { answers.push(...hit); break }
    if (!cn || type === 'CNAME') break
    answers.push(cn); name = cn.data
    if (!`.${name}`.endsWith(`.${z.origin}`)) break
    if (!exists(name)) return { rcode: 'NXDOMAIN', answers, soa }
  }
  return { rcode: 'NOERROR', answers, soa: answers.length ? undefined : soa }
}

const CLEAN = `$TTL 3600
@        IN SOA ns1.bakery.test. admin.bakery.test. (
             2026050401  ; serial number
             7200        ; refresh
             900         ; retry
             1209600     ; expire
             300 )       ; negative answers
@        IN NS    ns1.bakery.test.
@        IN NS    ns2.bakery.test.
@        IN A     203.0.113.10
@        IN AAAA  2001:db8:7::10
@        IN MX    10 mail.bakery.test.
@        IN TXT   "v=spf1 mx -all"
@        IN CAA   0 issue "ca.example"
ns1      IN A     203.0.113.53
ns2      IN A     198.51.100.53
mail     IN A     203.0.113.25
www      IN CNAME bakery.test.
shop 300 IN A     203.0.113.11
`
const BROKEN = `$TTL 3600
@        IN SOA ns1.garden.test. admin.garden.test. (
             2026050401 7200 900 1209600 300 )
@        IN NS    ns1.garden.test
@        IN NS    ns2.garden.test.
@        IN MX    10 203.0.113.25
@        IN MX    20 relay.garden.test.
ns1      IN A     203.0.113.53
ns2      IN A     198.51.100.530
mail     IN A     203.0.113.25
www      IN A     203.0.113.10
www      IN CNAME garden.test.
relay    IN CNAME mail.garden.test.
shop     IN CNAME store.garden.test.
@        IN TXT   v=spf1 mx -all
@        IN A     203.0.113.10
`
const EMPTY = `$TTL 3600
@        IN SOA ns1.studio.test. admin.studio.test. (
             2026050401 7200 900 1209600 300 )
@        IN NS    ns1.studio.test.
ns1      IN A     203.0.113.53
`
export const ZONES: Record<string, { origin: string; title: string; text: string }> = {
  clean: { origin: 'bakery.test', title: 'A complete small zone', text: CLEAN }, broken: { origin: 'garden.test', title: 'A zone with seven errors', text: BROKEN }, empty: { origin: 'studio.test', title: 'A minimal zone to extend', text: EMPTY },
}
