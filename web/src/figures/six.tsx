import { useState } from 'react'
import { life, pickSource, race, raHost, type HostAddr, type Life, type RaState, type SrcRule } from '../../../shared/v6tools.ts'

type Opts = Record<string, string>
const RA_NOTE: Record<ReturnType<typeof raHost>['note'], [string, string]> = {
  ok: ['allow', 'One address, one router, one source of DNS: complete.'], double: ['ask', 'Two global addresses at once. If you want only assigned addresses, switch the A flag off.'],
  none: ['deny', 'No global address. The host knows its router but has nothing to send with.'], nodns: ['ask', 'The host has an address and a router, but no name server over IPv6.'],
  android: ['deny', 'Android does not obtain addresses over DHCPv6. This phone stays without IPv6.'], noserver: ['deny', 'The flag sends the host to a DHCPv6 server, but there is none.'],
}
export function RaFlags({ opts }: { opts: Opts }) {
  const f = (opts.flags ?? 'a').split('+'), [s, set] = useState<RaState>({ a: f.includes('a'), m: f.includes('m'), o: f.includes('o'), rdnss: opts.dns === 'ra', server: f.includes('m') || f.includes('o'), device: (opts.device as RaState['device']) ?? 'windows' })
  const r = raHost(s), box = (k: 'a' | 'm' | 'o' | 'rdnss' | 'server', text: string) => <label className="check"><input type="checkbox" checked={s[k]} onChange={(e) => set({ ...s, [k]: e.target.checked })} />{text}</label>
  return <div>
    <div className="controls radio-inputs">
      {box('a', 'A flag: form an address from this prefix')}{box('m', 'M flag: addresses from DHCPv6')}{box('o', 'O flag: other settings from DHCPv6')}{box('rdnss', 'DNS server in the advertisement')}{box('server', 'A DHCPv6 server exists')}
      <label>Device<select value={s.device} onChange={(e) => set({ ...s, device: e.target.value as RaState['device'] })}><option value="windows">Windows, macOS, Linux</option><option value="android">Android phone</option></select></label>
    </div>
    <div className="table-wrap"><table className="data"><thead><tr><th>Setting</th><th>Value</th><th>Comes from</th></tr></thead><tbody>
      <tr><td>Link-local address</td><td className="mono">fe80::8c1:77ff:fe02:5a90</td><td>the host itself</td></tr>
      <tr><td>Global address, self-made</td><td className="mono">{r.slaac ? '2001:db8:1:0:5d1e:93b0:7c44:a2f8' : '–'}</td><td>{r.slaac ? 'prefix from the router, rest from the host' : '–'}</td></tr>
      <tr><td>Global address, assigned</td><td className="mono">{r.dhcp ? '2001:db8:1::1a7' : '–'}</td><td>{r.dhcp ? 'DHCPv6 server' : '–'}</td></tr>
      <tr><td>Default router</td><td className="mono">fe80::1</td><td>router advertisement, always</td></tr>
      <tr><td>DNS server</td><td className="mono">{r.dns.length ? '2001:db8:1::53' : '–'}</td><td>{r.dns.length === 2 ? 'advertisement and DHCPv6' : r.dns[0] === 'ra' ? 'router advertisement' : r.dns[0] === 'dhcp' ? 'DHCPv6 server' : '–'}</td></tr>
    </tbody></table></div>
    <p role="status" className={`decision ${RA_NOTE[r.note][0]}`}><span>{RA_NOTE[r.note][1]}</span></p>
  </div>
}

const ADDRS: (HostAddr & { k: string; what: string })[] = [
  { k: 'll', ip: 'fe80::25', what: 'Link-local' }, { k: 'ula', ip: 'fd3c:91a7:5e02:10::25', what: 'Unique local' }, { k: 'gua', ip: '2001:db8:10::25', what: 'Global, fixed' }, { k: 'tmp', ip: '2001:db8:10:0:9c1f:44e2:7a10:3b5d', what: 'Global, temporary', temporary: true }, { k: 'old', ip: '2001:db8:77::25', what: 'Global, old prefix', deprecated: true },
]
const DST: [string, string][] = [['2606:2800:21f:cb07::1', 'A web server on the Internet'], ['fd3c:91a7:5e02:20::80', 'An internal server with a unique local address'], ['fe80::1', 'The router on the link'], ['2001:db8:10:9::5', 'A server in your own company, global address']]
const RULE: Record<SrcRule, string> = { scope: 'Only this address has the reach of the destination.', deprecated: 'The other candidates are out of date.', label: 'Same kind of address as the destination.', temporary: 'Among equals, the temporary address is preferred for outgoing connections.', prefix: 'It has the longest common beginning with the destination.', only: 'It is the only address available.' }
export function SrcSelect({ opts }: { opts: Opts }) {
  const [on, setOn] = useState((opts.have ?? 'll+ula+gua+tmp').split('+')), [dst, setDst] = useState(DST[+(opts.to ?? 0)][0]), have = ADDRS.filter((a) => on.includes(a.k)), r = pickSource(have, dst)
  const useless = !!r && r.ip.startsWith('fe80') !== dst.startsWith('fe80'), onlyUla = !!r && r.ip.startsWith('fd') && dst.startsWith('2')
  return <div>
    <div className="controls radio-inputs"><label>Destination<select value={dst} onChange={(e) => setDst(e.target.value)}>{DST.map(([ip, t]) => <option key={ip} value={ip}>{t}</option>)}</select></label></div>
    <div className="table-wrap"><table className="data"><thead><tr><th>Has it</th><th>Address of the host</th><th>Kind</th><th>Source?</th></tr></thead><tbody>{ADDRS.map((a) => <tr key={a.k} className={r?.ip === a.ip ? 'hit' : ''}>
      <td><input type="checkbox" aria-label={`Has ${a.ip}`} checked={on.includes(a.k)} disabled={a.k === 'll'} onChange={(e) => setOn(e.target.checked ? [...on, a.k] : on.filter((x) => x !== a.k))} /></td><td className="mono">{a.ip}</td><td>{a.what}</td><td>{r?.ip === a.ip ? <b>chosen</b> : '–'}</td></tr>)}</tbody></table></div>
    {r && <p role="status" className={`decision ${useless ? 'deny' : onlyUla ? 'ask' : 'allow'}`}><b className="mono">{r.ip} → {dst}</b> <span>{useless ? 'A link-local address never leaves the link. This connection fails.' : onlyUla ? 'No global address: the packet can leave the host, but no answer finds its way back. If the name also has an IPv4 address, the system takes IPv4 instead.' : RULE[r.rule]}</span></p>}
  </div>
}

export function Eyeballs({ opts }: { opts: Opts }) {
  const [v6, setV6] = useState(opts.v6 ?? '20'), [v4, setV4] = useState(opts.v4 ?? '25'), [he, setHe] = useState(opts.he !== 'off'), [n, setN] = useState(+(opts.servers ?? 1))
  const num = (x: string) => (x === 'broken' ? null : +x), delay = he ? 250 : 21000, r = race({ v6: num(v6), v4: num(v4), delay }), span = Math.max(r.at ?? delay, delay) * 1.15
  const bar = (name: string, from: number | null, len: number | null) => <div className="race-row"><b>{name}</b><div className="race-track">{from !== null && <div className={`race-bar ${r.winner === name ? 'win' : ''} ${len === null ? 'lost' : ''}`} style={{ left: `${(from / span) * 100}%`, width: `${Math.max(1.2, (Math.min(len ?? span - from, span - from) / span) * 100)}%` }} />}</div><span className="mono small">{from === null ? 'not needed' : len === null ? 'no answer' : `${from + len} ms`}</span></div>
  return <div>
    <div className="controls radio-inputs">
      <label>IPv6 connects after<select value={v6} onChange={(e) => setV6(e.target.value)}><option value="20">20 ms</option><option value="180">180 ms</option><option value="300">300 ms</option><option value="broken">never: packets vanish</option></select></label>
      <label>IPv4 connects after<select value={v4} onChange={(e) => setV4(e.target.value)}><option value="25">25 ms</option><option value="90">90 ms</option><option value="broken">never: packets vanish</option></select></label>
      <label>Servers contacted one after another<select value={n} onChange={(e) => setN(+e.target.value)}>{[1, 4, 8].map((x) => <option key={x}>{x}</option>)}</select></label>
      <label className="check"><input type="checkbox" checked={he} onChange={(e) => setHe(e.target.checked)} />Program uses Happy Eyeballs</label>
    </div>
    <div className="race">{bar('IPv6', 0, num(v6))}{bar('IPv4', r.v4Start, num(v4))}</div>
    <p role="status" className={`decision ${!r.winner ? 'deny' : r.winner === 'IPv4' ? 'ask' : 'allow'}`}>{r.winner ? <><b>{r.winner === 'IPv6' ? 'IPv6 wins' : 'IPv4 wins'}: {((r.at ?? 0) * n).toLocaleString('en-US')} ms</b> <span>{r.winner === 'IPv6' ? 'The user notices nothing, and nothing is wrong.' : num(v6) === null ? (he ? 'IPv6 is broken, and all the user sees is a small delay.' : 'IPv6 is broken, and the program waits until the operating system gives up.') : 'IPv6 works but was too slow for its head start.'}</span></> : <><b>No connection</b> <span>Neither protocol gets through.</span></>}</p>
    <p className="muted small">Head start of IPv6: 250 ms, as RFC 8305 recommends. Without Happy Eyeballs, a typical system gives up after about 21 seconds.</p>
  </div>
}

const LIFE: Record<Life, [string, string, string]> = {
  tentative: ['ask', 'Tentative', 'Duplicate address detection is running. The address is not used yet.'], preferred: ['allow', 'Preferred', 'In full use, for old and new connections.'],
  deprecated: ['ask', 'Deprecated', 'Existing connections continue. New ones take another address, if there is one.'], invalid: ['deny', 'Invalid', 'The address has been removed. Connections that still used it are cut off.'],
}
// a function, because texts are translated when the element is created
const durations = () => <><option value={300}>5 minutes</option><option value={1800}>30 minutes</option><option value={14400}>4 hours</option><option value={86400}>1 day</option><option value={604800}>7 days</option><option value={2592000}>30 days</option></>
const show = (s: number) => (s < 60 ? `${s} s` : s < 3600 ? `${Math.round(s / 60)} min` : s < 172800 ? `${(s / 3600).toLocaleString('en-US', { maximumFractionDigits: 1 })} h` : `${(s / 86400).toLocaleString('en-US', { maximumFractionDigits: 1 })} d`)
export function Lifetimes({ opts }: { opts: Opts }) {
  const [p, setP] = useState(+(opts.pref ?? 604800)), [v, setV] = useState(+(opts.valid ?? 2592000)), [x, setX] = useState(0)
  const max = v * 1.25, t = x === 0 ? 0 : Math.round(Math.pow(max, x / 100)), s = life(t, p, v), pc = (sec: number) => `${Math.min(100, (Math.log(Math.max(1, sec)) / Math.log(max)) * 100)}%`, pref = Math.min(p, v)
  const sel = (label: string, val: number, set: (n: number) => void) => <label>{label}<select value={val} onChange={(e) => set(+e.target.value)}>{durations()}</select></label>
  return <div>
    <div className="controls radio-inputs">{sel('Preferred lifetime', p, setP)}{sel('Valid lifetime', v, setV)}</div>
    <div className="lifebar" aria-hidden="true"><i className="pre" style={{ width: pc(pref) }} /><i className="dep" style={{ width: `calc(${pc(v)} - ${pc(pref)})` }} /><u style={{ left: pc(t) }} /></div>
    <label className="lifetime">Time since the last router advertisement<input type="range" min={0} max={100} value={x} onChange={(e) => setX(+e.target.value)} aria-valuetext={show(t)} /><b className="mono">{show(t)}</b></label>
    <p role="status" className={`decision ${LIFE[s][0]}`}><b>{LIFE[s][1]}</b> <span>{LIFE[s][2]}</span></p>
    {p > v && <p className="muted small">A preferred lifetime longer than the valid one makes no sense: hosts ignore such a prefix.</p>}
    <p className="muted small">Each new advertisement sets the time back to zero. So an address only ages when the router falls silent or withdraws the prefix. The time axis is compressed towards the end.</p>
  </div>
}
