import { useEffect, useState } from 'react'
import { bitsApart, certChecks, dh, DH, espSize, flood, innerMtu, portScan, scanAlarm, spread, synFlood, way, wgSize, ZONE_PLANS, ZONES, type Shield, type View, type Zone } from '../../../shared/security.ts'

type Opts = Record<string, string>
const clamp = (v: string, min: number, max: number) => Math.min(max, Math.max(min, Number(v) || min))
const n = (v: number) => v.toLocaleString('en-US', { maximumFractionDigits: 1 })
const time = (s: number) => (s < 120 ? `${n(s)} s` : s < 7200 ? `${n(s / 60)} min` : s < 172800 ? `${n(s / 3600)} h` : `${n(s / 86400)} d`)
function Num({ label, value, min, max, step, set }: { label: string; value: number; min: number; max: number; step?: number; set: (v: number) => void }) {
  return <label>{label}<input type="number" min={min} max={max} step={step ?? 1} value={value} onChange={(e) => set(clamp(e.target.value, min, max))} /></label>
}

export function PortScan({ opts }: { opts: Opts }) {
  const [view, setView] = useState<View>((opts.from as View) ?? 'internet'), [fw, setFw] = useState(opts.firewall !== 'off'), [delay, setDelay] = useState(+(opts.delay ?? 1)), [window, setWindow] = useState(+(opts.window ?? 10)), [limit, setLimit] = useState(20)
  const rows = portScan(view, fw), a = scanAlarm({ ports: 1000, delay, window, limit }), why = { open: 'SYN, ACK', closed: 'RST', filtered: 'No answer' }
  return <div>
    <div className="controls radio-inputs"><label>The scan is started<select value={view} onChange={(e) => setView(e.target.value as View)}><option value="internet">on the Internet</option><option value="office">in the office LAN</option><option value="self">on the server itself</option></select></label>
      <label className="check"><input type="checkbox" checked={fw} onChange={(e) => setFw(e.target.checked)} />Firewall in front of the server</label></div>
    <div className="table-wrap"><table className="data ports"><thead><tr><th>Port</th><th>Service</th><th>Answer to SYN</th><th>Result</th></tr></thead><tbody>{rows.map((r) => <tr key={r.port}><td className="mono">{r.port}</td><td translate="no">{r.name}</td><td>{why[r.state]}</td><td><b className={`ps ${r.state}`}>{r.state}</b></td></tr>)}</tbody></table></div>
    <h4>Does the alarm notice it?</h4>
    <div className="controls radio-inputs"><Num label="Seconds between two ports" value={delay} min={0.01} max={3600} step={0.1} set={setDelay} /><Num label="Observed period in s" value={window} min={1} max={86400} set={setWindow} /><Num label="Alarm from this many ports" value={limit} min={2} max={1000} set={setLimit} /></div>
    <div className="table-wrap"><table className="data"><tbody><tr><th scope="row">Duration of a scan of 1,000 ports</th><td className="mono">{time(a.seconds)}</td></tr><tr><th scope="row">Ports within the observed period</th><td className="mono">{a.inWindow}</td></tr><tr><th scope="row">Alarm</th><td><b>{a.alarm ? 'Is raised' : 'Stays silent'}</b></td></tr></tbody></table></div>
  </div>
}

export function Flood({ opts }: { opts: Opts }) {
  const [kind, setKind] = useState(opts.kind ?? 'volume'), [own, setOwn] = useState(+(opts.own ?? 1000)), [factor, setFactor] = useState(+(opts.factor ?? 50)), [line, setLine] = useState(+(opts.line ?? 1000)), [shield, setShield] = useState<Shield>((opts.shield as Shield) ?? 'none')
  const [rate, setRate] = useState(5000), [timeout, setTimeout_] = useState(60), [cookies, setCookies] = useState(false), f = flood({ own, factor, line, wanted: 200, shield }), s = synFlood({ rate, timeout, table: 65536, cookies })
  return <div>
    <div className="controls radio-inputs"><label>What is exhausted<select value={kind} onChange={(e) => setKind(e.target.value)}><option value="volume">The line</option><option value="syn">The connection table</option></select></label>
      {kind === 'volume' ? <><Num label="Bandwidth of the attacker in Mbit/s" value={own} min={1} max={100000} set={setOwn} /><Num label="Amplification factor" value={factor} min={1} max={50000} set={setFactor} /><Num label="Your line in Mbit/s" value={line} min={10} max={1000000} set={setLine} />
        <label>Filter<select value={shield} onChange={(e) => setShield(e.target.value as Shield)}><option value="none">None</option><option value="firewall">Your own firewall</option><option value="provider">At the provider</option></select></label></>
        : <><Num label="SYN packets per second" value={rate} min={1} max={10000000} set={setRate} /><Num label="An entry expires after s" value={timeout} min={1} max={300} set={setTimeout_} /><label className="check"><input type="checkbox" checked={cookies} onChange={(e) => setCookies(e.target.checked)} />SYN cookies</label></>}</div>
    {kind === 'volume' ? <><div className="meter" aria-hidden="true"><i className={f.share < 1 ? 'bad' : ''} style={{ width: `${Math.max(1, f.share * 100)}%` }} /></div>
      <div className="table-wrap"><table className="data"><tbody><tr><th scope="row">Arrives at your line</th><td className="mono">{n(f.arriving)} Mbit/s</td></tr><tr><th scope="row">Reaches the server</th><td className="mono">{n(f.server)} Mbit/s</td></tr><tr><th scope="row">Customer packets that get through</th><td className="mono"><b>{n(f.share * 100)} %</b></td></tr></tbody></table></div>
      <p className="muted small">Customers send 200 Mbit/s. The model assumes that a full line loses all packets with the same probability.</p></>
      : <><div className="meter" aria-hidden="true"><i className={s.full ? 'bad' : ''} style={{ width: `${Math.max(1, s.entries / 655.36)}%` }} /></div>
        <div className="table-wrap"><table className="data"><tbody><tr><th scope="row">Half-open entries of 65,536</th><td className="mono">{n(s.entries)}</td></tr><tr><th scope="row">New customers</th><td><b>{s.full ? 'Are refused' : 'Are connected'}</b></td></tr>{s.full && <tr><th scope="row">The table is full after</th><td className="mono">{time(s.after)}</td></tr>}</tbody></table></div></>}
  </div>
}

export function ZoneMap({ opts }: { opts: Opts }) {
  const [plan, setPlan] = useState(opts.plan ?? 'plan'), [open, setOpen] = useState(() => new Set(ZONE_PLANS[plan].open)), [from, setFrom] = useState<Zone>((opts.from as Zone) ?? 'Users'), s = spread(open, from), load = (k: string) => { setPlan(k); setOpen(new Set(ZONE_PLANS[k].open)) }
  const toggle = (k: string) => setOpen((o) => { const x = new Set(o); if (!x.delete(k)) x.add(k); return x }), targets = ZONES.filter((z) => z !== 'Internet'), hit = [...s.keys()].filter((z) => z !== from).length
  return <div>
    <div className="controls radio-inputs"><label>Starting point<select value={plan} onChange={(e) => load(e.target.value)}>{Object.entries(ZONE_PLANS).map(([k, x]) => <option key={k} value={k}>{x.title}</option>)}</select></label>
      <label>Taken over<select value={from} onChange={(e) => setFrom(e.target.value as Zone)}>{ZONES.filter((z) => z !== 'Internet').map((z) => <option key={z} value={z}>{z}</option>)}</select></label><button className="btn ghost small" onClick={() => load(plan)}>Restore original</button></div>
    <div className="table-wrap"><table className="data zmap"><thead><tr><th>from ↓ to →</th>{targets.map((z) => <th key={z}>{z}</th>)}</tr></thead><tbody>{ZONES.map((a) => <tr key={a}><th scope="row">{a}</th>{targets.map((b) => { const k = way(a, b), on = open.has(k); return <td key={b}>{a === b ? '–' : <button type="button" className={`zcell${on ? ' on' : ''}`} aria-pressed={on} aria-label={`${a} → ${b}`} onClick={() => toggle(k)}>{on ? '✓' : '✗'}</button>}</td> })}</tr>)}</tbody></table></div>
    <ul className="zlist" role="status">{targets.map((z) => { const x = s.get(z); return <li key={z} className={!x ? 'safe' : x.steps === 0 ? 'lost' : x.steps === 1 ? 'near' : 'far'}><b>{z}</b><span>{!x ? 'Not reachable' : x.steps === 0 ? 'Taken over' : x.steps === 1 ? 'Reachable directly' : <>Reachable via <span>{x.via}</span></>}</span></li> })}</ul>
    <p>Zones within reach: <b>{hit}</b></p>
  </div>
}

const HOSTS = ['www.firm.test', 'firm.test', 'mail.firm.test', 'a.b.firm.test'], SANS: Record<string, string[]> = { one: ['www.firm.test'], two: ['firm.test', 'www.firm.test'], star: ['*.firm.test'] }
const CHECKS = { chain: 'The chain is complete', root: 'The root is known to the client', time: 'The date lies within the period of validity', name: 'The name is in the certificate' }
const MEANING: Record<string, string> = { OK: 'The connection is established.', 'UNKNOWN ISSUER': 'The client cannot trace the certificate back to a root that it trusts.', EXPIRED: 'For the client, the last day of validity has passed.', 'NOT YET VALID': 'For the client, the first day of validity has not come yet. Look at its clock.', NAME_MISMATCH: 'The certificate is genuine, but it was issued for other names.' }
export function CertCheckFig() {
  const [host, setHost] = useState(HOSTS[0]), [san, setSan] = useState('two'), [left, setLeft] = useState('60'), [clock, setClock] = useState('0'), [sent, setSent] = useState(true), [root, setRoot] = useState(true), [who, setWho] = useState('browser')
  const r = certChecks({ host, sans: SANS[san], daysLeft: +left, clock: +clock, sent, rootKnown: root, program: who === 'program' })
  return <div>
    <div className="controls radio-inputs"><label>Address called<select value={host} onChange={(e) => setHost(e.target.value)}>{HOSTS.map((h) => <option key={h}>{h}</option>)}</select></label>
      <label>Names in the certificate<select value={san} onChange={(e) => setSan(e.target.value)}>{Object.entries(SANS).map(([k, x]) => <option key={k} value={k}>{x.join(', ')}</option>)}</select></label>
      <label>Certificate<select value={left} onChange={(e) => setLeft(e.target.value)}><option value="60">valid for another 60 days</option><option value="-2">expired 2 days ago</option></select></label>
      <label>Clock of the client<select value={clock} onChange={(e) => setClock(e.target.value)}><option value="0">correct</option><option value="-365">one year slow</option></select></label>
      <label>Client<select value={who} onChange={(e) => setWho(e.target.value)}><option value="browser">Browser</option><option value="program">Program, script</option></select></label>
      <label className="check"><input type="checkbox" checked={sent} onChange={(e) => setSent(e.target.checked)} />Server sends the intermediate certificate</label><label className="check"><input type="checkbox" checked={root} onChange={(e) => setRoot(e.target.checked)} />Root is installed on the client</label></div>
    <ul className="zlist" role="status">{r.checks.map((c) => <li key={c.id} className={c.ok ? 'safe' : 'lost'}><b>{c.ok ? '✓' : '✗'}</b><span>{CHECKS[c.id]}</span></li>)}</ul>
    <p role="status"><b translate="no" className="mono">{r.message}</b> <span>{MEANING[r.message]}</span></p>
    <p className="muted small">The model assumes that a browser finds a missing intermediate certificate by itself. Most do, many programs do not.</p>
  </div>
}

const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('')
export function CryptoFig({ opts }: { opts: Opts }) {
  const [kind, setKind] = useState(opts.kind ?? 'hash'), [x, setX] = useState('Transfer 100 euros'), [y, setY] = useState('Transfer 900 euros'), [h, setH] = useState<[Uint8Array, Uint8Array] | null>(null), [a, setA] = useState(6), [b, setB] = useState(15), k = dh(a, b)
  useEffect(() => { let live = true; const sum = async (s: string) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))); Promise.all([sum(x), sum(y)]).then((v) => { if (live) setH(v) }, () => setH(null)); return () => { live = false } }, [x, y])
  return <div>
    <div className="controls radio-inputs"><label>Show<select value={kind} onChange={(e) => setKind(e.target.value)}><option value="hash">Hash values</option><option value="dh">Agreeing on a key</option></select></label>
      {kind === 'hash' ? <><label>First text<input size={24} value={x} maxLength={200} onChange={(e) => setX(e.target.value)} /></label><label>Second text<input size={24} value={y} maxLength={200} onChange={(e) => setY(e.target.value)} /></label></>
        : <><Num label="Secret number of A" value={a} min={1} max={22} set={(v) => setA(Math.round(v))} /><Num label="Secret number of B" value={b} min={1} max={22} set={(v) => setB(Math.round(v))} /></>}</div>
    {kind === 'hash' ? (h ? <><div className="hashes">{h.map((v, i) => <code key={i} translate="no">{[...hex(v)].map((c, j) => <span key={j} className={c === hex(h[1 - i])[j] ? '' : 'diff'}>{c}</span>)}</code>)}</div>
      <p role="status">Different bits: <b>{bitsApart(h[0], h[1])}</b> of 256.</p><p className="muted small">Your browser calculates real SHA-256 values. Nothing is sent.</p></> : <p className="warn">This browser cannot calculate hash values here.</p>)
      : <><div className="table-wrap"><table className="data"><thead><tr><th>Step</th><th>A</th><th>Visible to everyone</th><th>B</th></tr></thead><tbody>
        <tr><th scope="row">Agree in public</th><td /><td className="mono">p = {DH.p}, g = {DH.g}</td><td /></tr><tr><th scope="row">Choose in secret</th><td className="mono">a = {a}</td><td /><td className="mono">b = {b}</td></tr>
        <tr><th scope="row">Exchange</th><td className="mono">5^{a} mod 23 = {k.A}</td><td className="mono">{k.A}, {k.B}</td><td className="mono">5^{b} mod 23 = {k.B}</td></tr><tr><th scope="row">Calculate</th><td className="mono">{k.B}^{a} mod 23 = <b>{k.atA}</b></td><td>?</td><td className="mono">{k.A}^{b} mod 23 = <b>{k.atB}</b></td></tr></tbody></table></div>
        <p className="muted small">With p = 23 a listener simply tries all 22 possibilities. Real methods use numbers with 256 bits or more, so that trying is hopeless.</p></>}
  </div>
}

export function TunnelMtu({ opts }: { opts: Opts }) {
  const [mtu, setMtu] = useState(+(opts.mtu ?? 1500)), [size, setSize] = useState(+(opts.size ?? 1500)), rows: [string, 'esp' | 'espnat' | 'wg'][] = [['IPsec, ESP', 'esp'], ['IPsec behind NAT, UDP 4500', 'espnat'], ['WireGuard', 'wg']]
  return <div>
    <div className="controls radio-inputs"><Num label="MTU of the line" value={mtu} min={1280} max={9000} set={setMtu} /><Num label="Size of the packet inside" value={size} min={40} max={9000} set={setSize} /></div>
    <div className="table-wrap"><table className="data"><thead><tr><th>Tunnel</th><th>Packet outside</th><th>Fits</th><th>Largest packet inside</th><th>MSS for TCP</th></tr></thead><tbody>{rows.map(([t, k]) => { const o = k === 'wg' ? wgSize(size, mtu) : espSize(size, k === 'espnat'), m = innerMtu(k, mtu); return <tr key={k}><th scope="row">{t}</th><td className="mono">{o}</td><td><b className={o <= mtu ? 'good' : 'err'}>{o <= mtu ? '✓' : '✗'}</b></td><td className="mono">{m}</td><td className="mono">{m - 40}</td></tr> })}</tbody></table></div>
    <p className="muted small">Calculated for IPv4 outside and inside, and AES-GCM for ESP. Other algorithms need a few bytes more or less.</p>
  </div>
}
