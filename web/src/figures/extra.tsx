import { useEffect, useMemo, useRef, useState } from 'react'
import { DRILLS, drillTask, sameAnswer, type DrillTask } from '../../../shared/drill.ts'
import { fmtIp, parseIp, toBinary } from '../../../shared/ip.ts'
import { parseZone, queryZone, ZONES, ZONE_TYPES } from '../../../shared/zone.ts'
import { eui64, full6, network6, parse6, short6, solicited6, type6 } from '../../../shared/ip6.ts'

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
