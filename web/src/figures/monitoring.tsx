import { useMemo, useRef, useState, type PointerEvent } from 'react'
import { CAPTURES, filterPackets } from '../../../shared/captures.ts'
import type { Capture } from '../../../shared/capture-types.ts'
import { averages, counterRate, LOADS, loadSeries, percentile, SECONDS } from '../../../shared/metrics.ts'
import { CaptureError, conversations, follow, MAX_BYTES, protocolCounts, readCapture } from '../../../shared/pcap.ts'
import { samplePcap, SAMPLES } from '../../../shared/samples.ts'

type Opts = Record<string, string>
const ROWS = 1000, fmt = (n: number) => n.toLocaleString('en-US')

export function CaptureFig({ opts }: { opts: Opts }) {
  const [id, setId] = useState(opts.id ?? 'web'), c = CAPTURES[id]
  return <div className="fig-cap">
    {!opts.id && <div className="controls"><label>Capture<select value={id} onChange={(e) => setId(e.target.value)}>{Object.values(CAPTURES).map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}</select></label></div>}
    <CaptureView key={id} c={c} start={opts.filter} />
    <p className="muted small">A prepared teaching capture. {SAMPLES[id] ? <><Download id={id} /> to open the same packets in Wireshark.</> : 'For real traffic use Wireshark; its display filters look the same.'}</p>
  </div>
}
function Download({ id }: { id: string }) {
  const save = () => { const url = URL.createObjectURL(new Blob([samplePcap(id) as Uint8Array<ArrayBuffer>], { type: 'application/vnd.tcpdump.pcap' })), a = document.createElement('a'); a.href = url; a.download = `netlab-${id}.pcap`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000) }
  return <button type="button" className="link-btn" onClick={save}>Download it as .pcap</button>
}
export function ImportFig({ opts }: { opts: Opts }) {
  const [c, setC] = useState<Capture | null>(null), [error, setError] = useState(''), input = useRef<HTMLInputElement>(null), sample = opts.sample ?? 'morning'
  const open = async (f?: File) => {
    if (!f) return
    setError('')
    if (f.size > MAX_BYTES) return setError(`The file is larger than ${MAX_BYTES / 1e6} MB. Save a part of it first, for example with a display filter.`)
    try { setC(readCapture(new Uint8Array(await f.arrayBuffer()), f.name)) } catch (e) { setC(null); setError(e instanceof CaptureError ? e.message : 'The file could not be read.') }
  }
  return <div className="fig-cap">
    <div className="controls"><label>Capture file (.pcap or .pcapng)<input ref={input} type="file" accept=".pcap,.pcapng,.cap" onChange={(e) => void open(e.target.files?.[0])} /></label>
      <button type="button" className="btn" onClick={() => { setError(''); if (input.current) input.current.value = ''; setC(readCapture(samplePcap(sample), `netlab-${sample}.pcap`)) }}>Load the practice file</button></div>
    <p className="muted small">The file is read inside your browser and is not uploaded. Only open recordings you are permitted to have. <Download id={sample} /> to open the practice file in Wireshark as well.</p>
    {error && <p className="err" role="alert">{error}</p>}
    {c && <CaptureView key={c.title + c.packets.length} c={c} stats />}
  </div>
}

function CaptureView({ c, start = '', stats = false }: { c: Capture; start?: string; stats?: boolean }) {
  const [expr, setExpr] = useState(start.replace(/^"|"$/g, '')), [no, setNo] = useState(1), [tab, setTab] = useState<'packets' | 'talk' | 'protocols'>('packets'), [stream, setStream] = useState<['tcp' | 'udp', string] | null>(null)
  const r = useMemo(() => filterPackets(c.packets, expr), [c, expr]), show = r.packets.find((p) => p.no === no) ?? r.packets[0], talk = useMemo(() => conversations(r.packets), [r]), protos = useMemo(() => protocolCounts(r.packets), [r])
  const l4 = show?.tags.tcp ? 'tcp' as const : show?.tags.udp ? 'udp' as const : null, lines = useMemo(() => (stream ? follow(c.packets, ...stream).slice(0, 200) : []), [c, stream])
  return <>
    <div className="controls"><label className="grow">Display filter<input className="mono" value={expr} maxLength={160} placeholder="for example: tcp.port == 80 and ip.addr == 192.168.1.10" spellCheck={false} autoCapitalize="off" aria-invalid={!!r.error} onChange={(e) => setExpr(e.target.value)} /></label></div>
    <p className="muted small"><>{c.note}</> {r.error ? '' : `${fmt(r.packets.length)} of ${fmt(c.packets.length)} packets match.${r.packets.length > ROWS && tab === 'packets' ? ` The first ${fmt(ROWS)} are listed; filter to see others.` : ''}`}</p>
    {r.error && <p className="err small" role="status">{r.error}</p>}
    {(stats || SAMPLES[c.id]) && <div className="cap-tabs">{([['packets', 'Packets'], ['talk', 'Conversations'], ['protocols', 'Protocols']] as const).map(([k, t]) => <button type="button" key={k} className="btn small" aria-pressed={tab === k} onClick={() => setTab(k)}>{t}</button>)}</div>}
    {tab === 'packets' && <>
      <div className="table-wrap tall" tabIndex={0} aria-label="Packet list"><table className="data cap"><thead><tr><th>No.</th><th>Time (s)</th><th>Source</th><th>Destination</th><th>Protocol</th><th>Bytes</th><th>Information</th></tr></thead><tbody>
        {r.packets.slice(0, ROWS).map((p) => <tr key={p.no} className={`${show?.no === p.no ? 'on' : ''} pr-${p.proto.toLowerCase()}`} onClick={() => setNo(p.no)}><td><button className="link-btn" onClick={() => setNo(p.no)} aria-label={`Packet ${p.no}`}>{p.no}</button></td><td>{p.time}</td><td>{p.src}</td><td>{p.dst}</td><td>{p.proto}</td><td>{p.len}</td><td className="info">{p.info}</td></tr>)}
      </tbody></table></div>
      {show && <div className="layers" key={`${c.id}${show.no}`}>{show.layers.map((l, i) => <details key={i} open={i === show.layers.length - 1}><summary>{l.name}</summary><dl className="kv">{l.fields.map(([k, v], j) => <div key={j}><dt>{k}</dt><dd className="mono">{v}</dd></div>)}</dl></details>)}</div>}
      {l4 && show!.tags[`${l4}.stream`] !== undefined && <button type="button" className="btn small" onClick={() => setStream([l4, show!.tags[`${l4}.stream`]])}>Follow this {l4.toUpperCase()} stream</button>}
      {stream && <section className="cap-stream" aria-label="Stream contents"><div className="cap-tabs"><b>{stream[0].toUpperCase()} stream {stream[1]}</b><button type="button" className="btn small" onClick={() => setExpr(`${stream[0]}.stream == ${stream[1]}`)}>Filter for it</button><button type="button" className="btn small" onClick={() => setStream(null)}>Close</button></div>
        {lines.length ? lines.map((l, i) => <div key={i} className={l.client ? 'from-a' : 'from-b'}><span>{l.client ? 'First sender' : 'Other side'}</span><pre>{l.text.slice(0, 1500)}{l.text.length > 1500 ? '\n(shortened)' : ''}</pre></div>) : <p className="muted">This stream carries no data.</p>}</section>}
    </>}
    {tab === 'talk' && <div className="table-wrap tall" tabIndex={0} aria-label="Conversations"><table className="data cap"><thead><tr><th>Type</th><th>A</th><th>B</th><th>Packets</th><th>Bytes A → B</th><th>Bytes B → A</th><th>Start (s)</th><th>Duration (s)</th></tr></thead><tbody>{talk.slice(0, 300).map((t, i) => <tr key={i}><td>{t.l4}</td><td>{t.a}</td><td>{t.b}</td><td>{fmt(t.packets)}</td><td>{fmt(t.bytesAB)}</td><td>{fmt(t.bytesBA)}</td><td>{t.start.toFixed(3)}</td><td>{(t.end - t.start).toFixed(3)}</td></tr>)}</tbody></table></div>}
    {tab === 'protocols' && <div className="table-wrap"><table className="data cap"><thead><tr><th>Protocol</th><th>Packets</th><th>Bytes</th></tr></thead><tbody>{protos.map((p) => <tr key={p.proto}><td>{p.proto}</td><td>{fmt(p.packets)}</td><td>{fmt(p.bytes)}</td></tr>)}</tbody></table></div>}
  </>
}

const WINDOWS: [number, string][] = [[0.1, '100 ms'], [1, '1 second'], [10, '10 seconds'], [60, '1 minute'], [300, '5 minutes']]
export function Load({ opts }: { opts: Opts }) {
  const [id, setId] = useState(opts.id ?? 'burst'), [win, setWin] = useState(+(opts.window ?? 300)), [at, setAt] = useState<number | null>(null)
  const raw = useMemo(() => loadSeries(id), [id]), a = useMemo(() => averages(raw, win), [raw, win]), X = (t: number) => 46 + (t / SECONDS) * 740, Y = (v: number) => 190 - v * 1.7
  const path = a.map((v, i) => `${i ? 'L' : 'M'}${X(i * win).toFixed(1)} ${Y(v).toFixed(1)}H${X(Math.min(SECONDS, (i + 1) * win)).toFixed(1)}`).join(''), i = at === null ? -1 : Math.min(a.length - 1, Math.floor(at / win)), stamp = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(win < 1 ? 1 : 0).padStart(win < 1 ? 4 : 2, '0')}`
  const move = (e: PointerEvent<SVGSVGElement>) => { const b = e.currentTarget.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * 800; setAt(x < 46 || x > 786 ? null : ((x - 46) / 740) * SECONDS) }
  return <div>
    <div className="controls"><label>Line<select value={id} onChange={(e) => setId(e.target.value)}>{Object.entries(LOADS).map(([k, l]) => <option key={k} value={k}>{l.title}</option>)}</select></label><label>Each point is the average of<select value={win} onChange={(e) => setWin(+e.target.value)}>{WINDOWS.map(([w, t]) => <option key={w} value={w}>{t}</option>)}</select></label></div>
    <p className="muted small">{LOADS[id].note} Five minutes, simulated.</p>
    <div className="svg-scroll"><svg className="load" viewBox="0 0 800 222" role="img" aria-label={`Load over five minutes. Highest value ${Math.max(...a).toFixed(0)} percent.`} onPointerMove={move} onPointerLeave={() => setAt(null)}>
      {[0, 25, 50, 75, 100].map((v) => <g key={v}><line x1={46} x2={786} y1={Y(v)} y2={Y(v)} /><text x={40} y={Y(v) + 4} textAnchor="end">{v}%</text></g>)}
      {[0, 1, 2, 3, 4, 5].map((m) => <text key={m} x={X(m * 60)} y={212} textAnchor={m === 5 ? 'end' : 'middle'}>{m} min</text>)}
      <path d={path} />
      {i >= 0 && <><line className="cross" x1={X(at!)} x2={X(at!)} y1={20} y2={190} /><circle cx={X(at!)} cy={Y(a[i])} r={4} /></>}
    </svg></div>
    <p className="mono small" aria-hidden="true">{i >= 0 ? `${stamp(i * win)} to ${stamp(Math.min(SECONDS, (i + 1) * win))}: ${a[i].toFixed(1)} %` : 'Point at the curve to read a value.'}</p>
    <div className="table-wrap"><table className="data"><tbody><tr><th scope="row">Highest value in this graph</th><td className="mono"><b>{Math.max(...a).toFixed(1)} %</b></td></tr><tr><th scope="row">Average over everything</th><td className="mono">{(raw.reduce((x, y) => x + y, 0) / raw.length).toFixed(1)} %</td></tr><tr><th scope="row">95th percentile of these values</th><td className="mono">{percentile(a, 95).toFixed(1)} %</td></tr><tr><th scope="row">Time at full load, measured every 100 ms</th><td className="mono">{(raw.filter((v) => v >= 99).length * 0.1).toFixed(1)} s</td></tr></tbody></table></div>
  </div>
}

export function Counter({ opts }: { opts: Opts }) {
  const [a, setA] = useState(opts.first ?? '4294000000'), [b, setB] = useState(opts.second ?? '36532704'), [bits, setBits] = useState<32 | 64>(opts.bits === '64' ? 64 : 32), [sec, setSec] = useState(opts.seconds ?? '60'), [mbit, setMbit] = useState(opts.speed ?? '100')
  const max = (1n << BigInt(bits)) - 1n, big = (s: string) => (/^\d{1,20}$/.test(s) && BigInt(s) <= max ? BigInt(s) : null), A = big(a), B = big(b), s = Number(sec), m = Number(mbit), ok = A !== null && B !== null && s > 0 && s <= 86400 && m > 0 && m <= 1e6, r = ok ? counterRate(A, B, bits, s, m) : null
  const num = (label: string, v: string, set: (x: string) => void, bad: boolean) => <label>{label}<input className="mono" inputMode="numeric" value={v} maxLength={20} aria-invalid={bad} onChange={(e) => set(e.target.value.trim())} /></label>
  const time = (x: number) => (x < 120 ? `${x.toFixed(1)} seconds` : x < 7200 ? `${(x / 60).toFixed(1)} minutes` : x < 172800 ? `${(x / 3600).toFixed(1)} hours` : x < 63072000 ? `${fmt(Math.round(x / 86400))} days` : `${fmt(Math.round(x / 31536000))} years`)
  return <div>
    <div className="controls radio-inputs">{num('First reading (octets)', a, setA, A === null)}{num('Second reading (octets)', b, setB, B === null)}{num('Seconds between them', sec, setSec, !(s > 0))}{num('Line speed in Mbit/s', mbit, setMbit, !(m > 0))}<label>Counter<select value={bits} onChange={(e) => setBits(+e.target.value as 32 | 64)}><option value={32}>32 bits (ifInOctets)</option><option value={64}>64 bits (ifHCInOctets)</option></select></label></div>
    {!r ? <p className="err">Enter whole numbers that fit the counter, and an interval of up to one day.</p> : <>
      <div className="table-wrap"><table className="data"><tbody><tr><th scope="row">Octets transferred</th><td className="mono">{r.octets.toLocaleString('en-US')}</td></tr><tr><th scope="row">Average rate</th><td className="mono"><b>{(r.bps / 1e6).toFixed(2)} Mbit/s</b></td></tr><tr><th scope="row">Load</th><td className="mono"><b>{r.load.toFixed(1)} %</b></td></tr><tr><th scope="row">The counter wraps at full load after</th><td className="mono">{time(r.wrapSeconds)}</td></tr></tbody></table></div>
      <p role="status" className={r.load > 100 || r.ambiguous ? 'err' : undefined}>{r.load > 100 ? 'More than the line can carry. The counter was probably reset by a restart: check sysUpTime and discard this value.' : r.ambiguous ? 'At full load this counter can wrap more than once in the interval, so the result is not reliable. Use 64-bit counters or poll more often.' : r.wrapped ? 'The second reading is smaller: the counter wrapped once, and that is included.' : 'No wrap between the readings.'}</p></>}
  </div>
}
