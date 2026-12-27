import { useEffect, useMemo, useRef, useState } from 'react'
import { DRILLS, drillTask, sameAnswer, type DrillTask } from '../../../shared/drill.ts'
import { fmtIp, parseIp, toBinary } from '../../../shared/ip.ts'
import { parseZone, queryZone, ZONES, ZONE_TYPES } from '../../../shared/zone.ts'
import { eui64, full6, network6, parse6, short6, solicited6, type6 } from '../../../shared/ip6.ts'

import { analyse, decide, firstDifference, parseRules, readPacket, RULE_SETS, showPacket } from '../../../shared/acl.ts'
import { airtime, BANDS, ENVIRONMENTS, linkBudget, MCS, TURN_OVERHEAD, WALLS, type Band } from '../../../shared/radio.ts'

type Opts = Record<string, string>

export function Drill({ opts }: { opts: Opts }) {
  const goal = +(opts.n ?? 10), min = +(opts.min ?? 25), max = +(opts.max ?? 30)
  const [kind, setKind] = useState(opts.kind ?? 'mixed'), [task, setTask] = useState<DrillTask | null>(null), [v, setV] = useState(''), [log, setLog] = useState<{ t: DrillTask; given: string; ok: boolean; s: number }[]>([]), [now, setNow] = useState(0)
  const start = useRef(0), began = useRef(0), box = useRef<HTMLInputElement>(null), done = log.length >= goal, right = log.filter((x) => x.ok).length, last = log.at(-1)
  useEffect(() => { if (!task || done) return; const t = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(t) }, [task, done])
  const next = () => { setTask(drillTask(kind, Math.random, min, max)); setV(''); began.current = Date.now(); box.current?.focus() }
  const begin = () => { setLog([]); start.current = Date.now(); setNow(Date.now()); next() }
  const total = log.reduce((a, x) => a + x.s, 0)
  return (
    <div>
      <div className="controls"><label>Task<select value={kind} disabled={!!task && !done} onChange={(e) => setKind(e.target.value)}><option value="mixed">Mixed</option>{Object.entries(DRILLS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        <button className="btn small" onClick={begin}>{task ? 'Start again' : `Start ${goal} tasks`}</button></div>
      {task && !done && <form onSubmit={(e) => { e.preventDefault(); if (!v.trim()) return; setLog([...log, { t: task, given: v.trim(), ok: sameAnswer(v, task.answer), s: (Date.now() - began.current) / 1000 }]); next() }}>
        <p className="muted small">Task {log.length + 1} of {goal}, {Math.max(0, Math.round((now - start.current) / 1000))} s</p>
        <p><b>{task.text}</b></p>
        <div className="controls"><label>Your answer<input ref={box} className="mono" value={v} maxLength={18} autoComplete="off" spellCheck={false} onChange={(e) => setV(e.target.value)} /></label><button className="btn primary">Check</button></div></form>}
      <div role="status">{last && !done && <p className={last.ok ? 'ok-text' : 'err'}>{last.ok ? `Correct in ${last.s.toFixed(0)} s.` : `${last.t.text}: ${last.t.answer}. ${last.t.tip}`}</p>}
        {done && <><p><b>{right} of {goal} correct</b>, {(total / goal).toFixed(1)} s per task.</p><div className="table-wrap"><table className="data"><thead><tr><th>Task</th><th>Your answer</th><th>Solution</th><th>Time</th></tr></thead><tbody>{log.map((x, i) => <tr key={i}><td>{x.t.text}</td><td className={`mono ${x.ok ? 'ok-text' : 'err'}`}>{x.given}</td><td className="mono">{x.t.answer}</td><td>{x.s.toFixed(0)} s</td></tr>)}</tbody></table></div></>}</div>
    </div>
  )
}

export function Ipv6({ opts }: { opts: Opts }) {
  const [text, setText] = useState(opts.addr ?? '2001:db8:0:1:0:0:0:10'), [prefix, setPrefix] = useState(+(opts.prefix ?? 64)), [mac, setMac] = useState(opts.mac ?? '00:1A:2B:3C:4D:5E')
  const g = parse6(text), e = eui64(mac), uni = g && (g[0] & 0xff00) !== 0xff00
  return (
    <div>
      <div className="controls"><label>IPv6 address<input className="mono" value={text} maxLength={39} size={34} spellCheck={false} autoCapitalize="off" aria-invalid={!g} onChange={(x) => setText(x.target.value)} /></label><label className="grow">Prefix length /{prefix}<input type="range" min={0} max={128} step={4} value={prefix} onChange={(x) => setPrefix(+x.target.value)} /></label></div>
      {!g ? <p className="err" role="status">Not a valid IPv6 address. Up to eight groups of hexadecimal digits, “::” at most once.</p> : <>
        <p className="mono v6">{[...full6(g).replaceAll(':', '')].map((c, i) => <span key={i} className={i * 4 < prefix ? 'net' : 'host'}>{c}{i % 4 === 3 && i < 31 ? ':' : ''}</span>)}</p>
        <dl className="kv">{([['Shortest form', short6(g)], ['Full form', full6(g)], ['Type', type6(g)], ['Prefix', `${short6(network6(g, prefix))}/${prefix}`], ...(uni ? [['Solicited-node group', solicited6(g)]] : []), ['Interface ID', full6(g).split(':').slice(4).join(':')]] as [string, string][]).map(([k, v]) => <div key={k}><dt>{k}</dt><dd className="mono">{v}</dd></div>)}</dl></>}
      <div className="controls"><label>MAC address for EUI-64<input className="mono" value={mac} maxLength={17} spellCheck={false} aria-invalid={!e} onChange={(x) => setMac(x.target.value)} /></label></div>
      {e ? <p className="mono small">Interface ID {e.map((x) => x.toString(16).padStart(4, '0')).join(':')} · link-local {short6([0xfe80, 0, 0, 0, ...e])}</p> : <p className="err">Six pairs of hexadecimal digits.</p>}
    </div>
  )
}

const CH24 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]
export function Channels({ opts }: { opts: Opts }) {
  const init = (opts.ch ?? '1,6,11').split(',').map(Number), [aps, setAps] = useState(init), [w, setW] = useState(+(opts.width ?? 20))
  const f = (c: number) => 2412 + (c - 1) * 5, X = (mhz: number) => 40 + ((mhz - 2395) / 95) * 720, half = w / 2
  const pairs = aps.flatMap((a, i) => aps.slice(i + 1).map((b, k) => ({ i, j: i + k + 1, d: Math.abs(f(a) - f(b)) }))), co = pairs.filter((p) => p.d === 0), adj = pairs.filter((p) => p.d > 0 && p.d < w), name = (n: number) => `AP${n + 1}`
  return (
    <div>
      <div className="controls">{aps.map((c, i) => <label key={i}>{name(i)} channel<select value={c} onChange={(e) => setAps(aps.map((x, k) => (k === i ? +e.target.value : x)))}>{CH24.map((x) => <option key={x}>{x}</option>)}</select></label>)}
        <label>Width<select value={w} onChange={(e) => setW(+e.target.value)}><option value={20}>20 MHz</option><option value={40}>40 MHz</option></select></label></div>
      <div className="topo-scroll"><svg className="signal channels" viewBox="0 0 800 200" role="img" aria-label="Occupied spectrum in the 2.4 GHz band">
        {aps.map((c, i) => <path key={i} className={i % 2 ? 'two' : ''} d={`M${X(f(c) - half)} 160 L${X(f(c) - half * 0.8)} ${50 + i * 12} L${X(f(c) + half * 0.8)} ${50 + i * 12} L${X(f(c) + half)} 160`} />)}
        {aps.map((c, i) => <text key={i} x={X(f(c))} y={44 + i * 12} textAnchor="middle">{name(i)}</text>)}
        <line x1={20} x2={780} y1={160} y2={160} />{CH24.map((c) => <text key={c} x={X(f(c))} y={184} textAnchor="middle">{c}</text>)}
      </svg></div>
      <p role="status">{!co.length && !adj.length ? 'No overlap: all access points can transmit at the same time.' : [...co.map((p) => `${name(p.i)} and ${name(p.j)} share a channel: they take turns.`), ...adj.map((p) => `${name(p.i)} and ${name(p.j)} overlap partly: each is noise to the other.`)].join(' ')}</p>
    </div>
  )
}

export function Wildcard({ opts }: { opts: Opts }) {
  const [a, setA] = useState(opts.addr ?? '192.168.1.0'), [w, setW] = useState(opts.wild ?? '0.0.0.255'), [t, setT] = useState(opts.test ?? '192.168.1.77'), A = parseIp(a), W = parseIp(w), T = parseIp(t), ok = A !== null && W !== null && T !== null
  const row = (l: string, n: number, mark: (i: number) => string) => <div className="bitrow"><span>{l}</span><code>{[0, 8, 16, 24].map((o) => <span key={o}>{[...toBinary(n).slice(o, o + 8)].map((b, i) => <i key={i} className={mark(o + i)}>{b}</i>)}</span>)}</code></div>
  const free = ok ? toBinary(W) : '', bits = [...free].filter((b) => b === '1').length, diff = ok ? toBinary((A ^ T) >>> 0) : '', hit = ok && ((A ^ T) & ~W) >>> 0 === 0
  const contiguous = ok && /^0*1*$/.test(free), inp = (l: string, v: string, set: (s: string) => void) => <label>{l}<input className="mono" value={v} maxLength={15} spellCheck={false} aria-invalid={parseIp(v) === null} onChange={(e) => set(e.target.value)} /></label>
  return (
    <div>
      <div className="controls">{inp('Address in the rule', a, setA)}{inp('Wildcard mask', w, setW)}{inp('Test address', t, setT)}</div>
      {!ok ? <p className="err">Enter three valid IPv4 addresses.</p> : <>
        <div className="bitrows">{row('Rule', A, (i) => (free[i] === '1' ? 'host' : 'net'))}{row('Wildcard', W, (i) => (free[i] === '1' ? 'host' : 'net'))}{row('Test', T, (i) => (free[i] === '1' ? 'host' : diff[i] === '1' ? 'miss' : 'net'))}</div>
        <p className="legend"><span className="net">0: must match</span><span className="host">1: ignored</span></p>
        <p role="status"><b>{hit ? 'Match.' : 'No match.'}</b> The rule covers {(2 ** bits).toLocaleString('en-US')} {bits ? 'addresses' : 'address'}{contiguous ? `, ${fmtIp((A & ~W) >>> 0)} to ${fmtIp((A | W) >>> 0)}` : ' that are not one continuous range'}.</p></>}
    </div>
  )
}

export function ZoneEditor({ opts }: { opts: Opts }) {
  const id = opts.id ?? 'clean', src = ZONES[id] ?? ZONES.clean, [text, setText] = useState(src.text), [name, setName] = useState(opts.name ?? `www.${src.origin}`), [type, setType] = useState(opts.type ?? 'A')
  const z = useMemo(() => parseZone(text, src.origin), [text, src.origin]), a = useMemo(() => queryZone(z, name, type), [z, name, type]), lines = text.split('\n').length
  return (
    <div className="zone">
      <div className="zone-edit"><pre aria-hidden="true">{Array.from({ length: lines }, (_, i) => i + 1).join('\n')}</pre><textarea aria-label={`Zone file of ${src.origin}`} className="mono" spellCheck={false} wrap="off" rows={Math.min(lines + 1, 24)} maxLength={8000} value={text} onChange={(e) => setText(e.target.value)} /></div>
      <div role="status">{z.problems.length === 0 ? <p className="ok-text">No problems found. {z.records.length} records loaded.</p> : <><b>{z.problems.length} {z.problems.length === 1 ? 'problem' : 'problems'} found</b><ul className="zone-problems">{z.problems.map((p, i) => <li key={i}><span className="mono">line {p.line}</span> {p.text}</li>)}</ul></>}</div>
      <div className="controls"><label>Name to query<input className="mono" value={name} maxLength={120} spellCheck={false} onChange={(e) => setName(e.target.value)} /></label><label>Type<select value={type} onChange={(e) => setType(e.target.value)}>{ZONE_TYPES.map((t) => <option key={t}>{t}</option>)}</select></label><button type="button" className="btn" onClick={() => setText(src.text)}>Reset the zone</button></div>
      <pre className="code" tabIndex={0} aria-label="Answer">{[`$ dig ${name} ${type} +norecurse`, `;; status: ${a.rcode}${a.rcode === 'REFUSED' ? '' : ', flags: qr aa'}, answers: ${a.answers.length}`, ...a.answers.map((r) => `${r.name}  ${r.ttl}  IN  ${r.type}  ${r.data}`), ...(a.soa && !a.answers.length ? [`;; authority: ${a.soa.name}  SOA  ${a.soa.data}`] : [])].join('\n')}</pre>
    </div>
  )
}

const num = (v: string, min: number, max: number) => Math.min(max, Math.max(min, Number(v) || min))
export function LinkBudget({ opts }: { opts: Opts }) {
  const [x, setX] = useState({ band: (opts.band ?? '5') as Band, distance: +(opts.d ?? 15), tx: +(opts.tx ?? 20), gainTx: +(opts.gtx ?? 3), gainRx: +(opts.grx ?? 0), env: opts.env ?? 'office', width: +(opts.width ?? 20), walls: Object.fromEntries((opts.walls ?? '').split(',').filter(Boolean).map((w) => { const [k, n] = w.split(':'); return [k, +(n ?? 1)] })) as Record<string, number> })
  const r = linkBudget(x), set = (p: Partial<typeof x>) => setX({ ...x, ...p }), db = (n: number) => `${n < 0 ? '−' : ''}${Math.abs(n).toFixed(1)}`
  const field = (label: string, k: 'distance' | 'tx' | 'gainTx' | 'gainRx', min: number, max: number) => <label>{label}<input type="number" value={x[k]} min={min} max={max} step={1} onChange={(e) => set({ [k]: num(e.target.value, min, max) })} /></label>
  const verdict = r.mcs < 0 ? 'No usable connection.' : r.snr < 20 ? 'Works, but slowly and without reserve.' : r.snr < 25 ? 'Good enough for web and mail; calls need about 25 dB.' : 'Good for calls and fast transfers.'
  return (
    <div>
      <div className="controls radio-inputs"><label>Band<select value={x.band} onChange={(e) => set({ band: e.target.value as Band })}>{Object.keys(BANDS).sort().map((b) => <option key={b} value={b}>{b} GHz</option>)}</select></label>
        <label>Channel width<select value={x.width} onChange={(e) => set({ width: +e.target.value })}>{[20, 40, 80, 160].filter((w) => x.band !== '2.4' || w <= 40).map((w) => <option key={w} value={w}>{w} MHz</option>)}</select></label>
        <label>Surroundings<select value={x.env} onChange={(e) => set({ env: e.target.value })}>{Object.entries(ENVIRONMENTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></label>
        {field('Distance in m', 'distance', 1, 20000)}{field('Transmit power in dBm', 'tx', 0, 30)}{field('Sender antenna in dBi', 'gainTx', 0, 30)}{field('Receiver antenna in dBi', 'gainRx', 0, 30)}</div>
      <fieldset className="controls radio-walls"><legend>Obstacles in the way</legend>{Object.entries(WALLS).map(([k, w]) => <label key={k}>{w.label}<input type="number" min={0} max={9} value={x.walls[k] ?? 0} onChange={(e) => set({ walls: { ...x.walls, [k]: num(e.target.value, 0, 9) } })} /></label>)}</fieldset>
      <div className="table-wrap"><table className="data"><tbody>
        <tr><th scope="row">Power and antennas</th><td className="mono">{db(x.tx + x.gainTx + x.gainRx)} dBm</td></tr>
        <tr><th scope="row">Loss by distance</th><td className="mono">−{r.path.toFixed(1)} dB</td></tr>
        <tr><th scope="row">Loss by obstacles</th><td className="mono">{r.walls ? '−' : ''}{r.walls.toFixed(1)} dB</td></tr>
        <tr><th scope="row">Received signal</th><td className="mono"><b>{db(r.rssi)} dBm</b></td></tr>
        <tr><th scope="row">Noise floor at {x.width} MHz</th><td className="mono">{db(r.noise)} dBm</td></tr>
        <tr><th scope="row">Signal-to-noise ratio</th><td className="mono"><b>{db(r.snr)} dB</b></td></tr>
        <tr><th scope="row">Data rate, Wi-Fi 6, one stream</th><td className="mono"><b>{r.rate ? `${r.rate.toFixed(0)} Mbit/s` : 'none'}</b>{r.mcs >= 0 && ` (step ${r.mcs} of ${MCS.length - 1})`}</td></tr></tbody></table></div>
      <p role="status" className={r.mcs < 0 ? 'err' : r.snr < 25 ? undefined : 'ok-text'}>{verdict}</p>
      <p className="muted small">Typical values for teaching. Interference and reflections are not included; a survey on site replaces the estimate.</p>
    </div>
  )
}

const RATES = [6, 24, 54, 144, 300, 600, 1200]
export function Airtime({ opts }: { opts: Opts }) {
  const [rates, setRates] = useState((opts.rates ?? '600,600,600').split(',').map(Number)), [frames, setFrames] = useState(+(opts.frames ?? 1)), [mode, setMode] = useState<'turns' | 'time'>(opts.mode === 'time' ? 'time' : 'turns')
  const r = airtime(rates, frames, mode)
  return (
    <div>
      <div className="controls"><label>Data per turn<select value={frames} onChange={(e) => setFrames(+e.target.value)}><option value={1}>1 packet</option><option value={16}>16 packets bundled</option><option value={64}>64 packets bundled</option></select></label>
        <label>Sharing<select value={mode} onChange={(e) => setMode(e.target.value as 'turns' | 'time')}><option value="turns">Equal turns</option><option value="time">Equal airtime</option></select></label>
        <button className="btn ghost small" disabled={rates.length >= 8} onClick={() => setRates([...rates, 6])}>Add slow client</button><button className="btn ghost small" disabled={rates.length >= 8} onClick={() => setRates([...rates, 600])}>Add fast client</button><button className="btn ghost small" disabled={rates.length <= 1} onClick={() => setRates(rates.slice(0, -1))}>Remove last</button></div>
      <div className="airtime" role="img" aria-label={`Share of airtime: ${r.rows.map((x, i) => `client ${i + 1} ${(x.share * 100).toFixed(0)} percent`).join(', ')}`}>{r.rows.map((x, i) => <span key={i} className={x.rate <= 24 ? 'slow' : ''} style={{ flexGrow: x.share }}>{x.share > 0.07 && i + 1}</span>)}</div>
      <div className="table-wrap"><table className="data"><thead><tr><th>Client</th><th>Data rate</th><th>Time per turn</th><th>Share of airtime</th><th>Real throughput</th></tr></thead><tbody>
        {r.rows.map((x, i) => <tr key={i}><td>{i + 1}</td><td><select aria-label={`Data rate of client ${i + 1}`} value={x.rate} onChange={(e) => setRates(rates.map((y, k) => (k === i ? +e.target.value : y)))}>{RATES.map((y) => <option key={y} value={y}>{y} Mbit/s</option>)}</select></td><td className="mono">{x.micros < 1000 ? `${x.micros.toFixed(0)} µs` : `${(x.micros / 1000).toFixed(1)} ms`}</td><td className="mono">{(x.share * 100).toFixed(1)} %</td><td className="mono">{x.mbps.toFixed(1)} Mbit/s</td></tr>)}</tbody></table></div>
      <p role="status"><b>{r.total.toFixed(1)} Mbit/s</b> for all clients together. Each turn costs {TURN_OVERHEAD} µs for waiting, preamble and acknowledgement, no matter how much data follows.</p>
    </div>
  )
}

export function RuleChecker({ opts }: { opts: Opts }) {
  const start = RULE_SETS[opts.id ?? 'clean'] ?? RULE_SETS.clean, compare = opts.compare === '1'
  const [text, setText] = useState(start.text), [p, setP] = useState({ proto: opts.proto ?? 'tcp', src: opts.src ?? '198.51.100.20', dst: opts.dst ?? '172.16.0.80', port: opts.port ?? '443' })
  const { rules, errors } = useMemo(() => parseRules(text), [text]), findings = useMemo(() => [...errors, ...analyse(rules)].sort((a, b) => a.line - b.line), [rules, errors]), original = useMemo(() => parseRules(start.text).rules, [start])
  const diff = useMemo(() => (compare && !errors.length ? firstDifference(original, rules) : null), [compare, errors, original, rules]), pkt = readPacket(p.proto, p.src, p.dst, p.port), d = pkt && decide(rules, pkt), lines = text.split('\n').length
  const inp = (label: string, k: 'src' | 'dst' | 'port', size: number) => <label>{label}<input className="mono" size={size} maxLength={size} value={p[k]} spellCheck={false} onChange={(e) => setP({ ...p, [k]: e.target.value.trim() })} /></label>
  return (
    <div className="zone">
      <div className="zone-edit"><pre aria-hidden="true">{Array.from({ length: lines }, (_, i) => i + 1).join('\n')}</pre><textarea aria-label="Rule set" className="mono" spellCheck={false} wrap="off" rows={Math.min(lines + 1, 26)} maxLength={5000} value={text} onChange={(e) => setText(e.target.value)} /></div>
      <div role="status">{findings.length === 0 ? <p className="ok-text">{rules.length} rules, no findings.</p> : <><b>{rules.length} rules, {findings.length} {findings.length === 1 ? 'finding' : 'findings'}</b><ul className="zone-problems">{findings.map((f, i) => <li key={i}><span className="mono">Line {f.line}</span>{f.text}</li>)}</ul></>}
        {compare && <p className={errors.length || diff ? 'err' : 'ok-text'}>{errors.length ? 'Correct the unreadable lines before comparing.' : diff ? `Different effect: ${showPacket(diff)} was ${decide(original, diff).action === 'permit' ? 'permitted' : 'denied'} before and is now ${decide(rules, diff).action === 'permit' ? 'permitted' : 'denied'}.` : `Same effect as the original (${original.length} rules).`}</p>}</div>
      <div className="controls"><label>Test packet<select value={p.proto} onChange={(e) => setP({ ...p, proto: e.target.value })}>{['tcp', 'udp', 'icmp'].map((x) => <option key={x}>{x}</option>)}</select></label>{inp('Source', 'src', 15)}{inp('Destination', 'dst', 15)}{p.proto !== 'icmp' && inp('Port', 'port', 5)}<button className="btn ghost small" onClick={() => setText(start.text)}>Restore original</button></div>
      <p role="status">{!d ? 'Enter two addresses and a port.' : d.rule ? <><b>{d.action === 'permit' ? 'Permitted' : 'Denied'}</b> by line {d.rule.line}: <code>{d.rule.text}</code></> : <><b>Denied</b>, because no rule matches.</>}</p>
    </div>
  )
}
