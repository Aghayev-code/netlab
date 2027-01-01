import { useMemo, useState, type PointerEvent } from 'react'
import { BYTE_SAMPLES, bytemap, type ByteField } from '../../../shared/bytemap.ts'
import { cwnd, sliding, type Algo, type Event } from '../../../shared/tcp.ts'

type Opts = Record<string, string>
const clamp = (v: string, min: number, max: number) => Math.min(max, Math.max(min, Number(v) || min)), fmt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 0 })

export function Cwnd({ opts }: { opts: Opts }) {
  const [line, setLine] = useState(+(opts.line ?? 20)), [rtt, setRtt] = useState(+(opts.rtt ?? 50)), [buffer, setBuffer] = useState(+(opts.buffer ?? 50)), [algo, setAlgo] = useState<Algo>((opts.algo as Algo) ?? 'reno'), [event, setEvent] = useState<Event>((opts.event as Event) ?? 'none'), [at, setAt] = useState<number | null>(null)
  const r = useMemo(() => cwnd({ line, rtt, buffer, algo, event }), [line, rtt, buffer, algo, event]), n = r.points.length, top = Math.max(r.limit, ...r.points.map((p) => p.cwnd)) * 1.08, X = (i: number) => 60 + (i / (n - 1)) * 726, Y = (v: number) => 236 - (v / top) * 212
  const i = at === null ? null : Math.round(at * (n - 1)), p = i === null ? null : r.points[i]
  const move = (e: PointerEvent<SVGSVGElement>) => { const b = e.currentTarget.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * 800; setAt(x < 60 || x > 786 ? null : (x - 60) / 726) }
  return <div>
    <div className="controls radio-inputs"><label>Line in Mbit/s<input type="number" min={1} max={1000} value={line} onChange={(e) => setLine(clamp(e.target.value, 1, 1000))} /></label><label>Round trip in ms<input type="number" min={5} max={300} value={rtt} onChange={(e) => setRtt(clamp(e.target.value, 5, 300))} /></label>
      <label>Queue at the bottleneck<select value={buffer} onChange={(e) => setBuffer(+e.target.value)}><option value={10}>Very short</option><option value={50}>Half of what fits into the line</option><option value={100}>As much as fits into the line</option><option value={300}>Far too long</option></select></label>
      <label>Method<select value={algo} onChange={(e) => setAlgo(e.target.value as Algo)}><option value="reno">Reno (RFC 5681)</option><option value="cubic">CUBIC (RFC 9438)</option></select></label>
      <label>In the middle<select value={event} onChange={(e) => setEvent(e.target.value as Event)}><option value="none">Nothing special</option><option value="loss">One segment is lost by chance</option><option value="timeout">No acknowledgements: timeout</option></select></label></div>
    <div className="svg-scroll"><svg className="load" viewBox="0 0 800 268" role="img" aria-label={`Congestion window over ${n} round trips with ${r.losses} losses.`} onPointerMove={move} onPointerLeave={() => setAt(null)}>
      {[0, 1, 2, 3, 4].map((k) => <g key={k}><line x1={60} x2={786} y1={Y((top * k) / 4)} y2={Y((top * k) / 4)} /><text x={54} y={Y((top * k) / 4) + 4} textAnchor="end">{fmt((top * k) / 4)}</text></g>)}
      <line className="mark" x1={60} x2={786} y1={Y(r.bdp)} y2={Y(r.bdp)} /><line className="mark limit" x1={60} x2={786} y1={Y(r.limit)} y2={Y(r.limit)} />
      {[0, 30, 60, 90, 120, n - 1].map((k) => <text key={k} x={X(k)} y={258} textAnchor={k === n - 1 ? 'end' : 'middle'}>{(r.points[k].t).toFixed(1)} s</text>)}
      <path d={r.points.map((q, k) => `${k ? 'L' : 'M'}${X(k).toFixed(1)} ${Y(q.cwnd).toFixed(1)}`).join('')} />
      {r.points.map((q, k) => q.lost && <circle key={k} className="lost" cx={X(k)} cy={Y(q.cwnd)} r={4} />)}
      <text className="cap" x={782} y={Y(r.bdp) - 5} textAnchor="end">Line is full</text><text className="cap" x={782} y={Y(r.limit) - 5} textAnchor="end">Queue is full</text>
      {p && <><line className="cross" x1={X(i!)} x2={X(i!)} y1={20} y2={236} /><circle cx={X(i!)} cy={Y(p.cwnd)} r={4} /></>}
    </svg></div>
    <p className="mono small" aria-hidden="true">{p ? `${p.t.toFixed(2)} s: ${fmt(p.cwnd)} segments` : 'Point at the curve to read a value.'} {p && (p.lost ? 'Loss' : p.phase === 'slow' ? 'Slow start' : 'Congestion avoidance')}</p>
    <div className="table-wrap"><table className="data"><tbody><tr><th scope="row">Segments on the way when the line is full</th><td className="mono">{fmt(r.bdp)}</td></tr><tr><th scope="row">Losses in this period</th><td className="mono">{r.losses}</td></tr><tr><th scope="row">Average use of the line</th><td className="mono"><b>{(r.rate * 100).toFixed(0)} %</b></td></tr></tbody></table></div>
    <p className="muted small">The curve shows the congestion window in segments of 1460 bytes, one value per round trip. Dots are losses. Simplified: one connection, constant round trip, all losses of a round trip count once.</p>
  </div>
}

const LAYER: Record<ByteField['layer'], string> = { eth: 'Ethernet', ip: 'IP', l4: 'Transport or ICMP', data: 'Data' }
export function ByteMap({ opts }: { opts: Opts }) {
  const [id, setId] = useState(opts.id ?? 'syn'), [names, setNames] = useState(opts.names !== 'off'), [on, setOn] = useState(0)
  const b = useMemo(() => BYTE_SAMPLES[id].make(), [id]), map = useMemo(() => bytemap(b), [b]), f = on < b.length ? map.find((x) => on >= x.at && on < x.at + x.len) : undefined, used = map.at(-1)!.at + map.at(-1)!.len
  return <div>
    <div className="controls"><label>Packet<select value={id} onChange={(e) => { setId(e.target.value); setOn(0) }}>{Object.entries(BYTE_SAMPLES).map(([k, s]) => <option key={k} value={k}>{s.title}</option>)}</select></label>
      <label className="check"><input type="checkbox" checked={names} onChange={(e) => setNames(e.target.checked)} />Show layers and meanings</label></div>
    <div className="table-wrap"><table className="hexmap"><tbody>{Array.from({ length: Math.ceil(b.length / 16) }, (_, r) => <tr key={r}><th scope="row">{(r * 16).toString(16).padStart(4, '0')}</th>{Array.from({ length: 16 }, (_, c) => { const o = r * 16 + c, x = map.find((y) => o >= y.at && o < y.at + y.len); return <td key={c}>{o < b.length && <button type="button" className={`${names ? x?.layer ?? 'pad' : ''} ${names && f && x === f ? 'on' : o === on ? 'on' : ''}`} aria-label={`Byte ${o}: ${b[o].toString(16).padStart(2, '0')}`} aria-pressed={o === on} onClick={() => setOn(o)}>{b[o].toString(16).padStart(2, '0')}</button>}</td> })}</tr>)}</tbody></table></div>
    {names && <p className="hexkey small">{(Object.keys(LAYER) as ByteField['layer'][]).filter((k) => map.some((x) => x.layer === k)).map((k) => <span key={k}><i className={k} />{LAYER[k]}</span>)}{used < b.length && <span><i className="pad" />Padding</span>}</p>}
    <div role="status"><p className="mono small">Byte {on} (0x{on.toString(16).padStart(4, '0')}) = 0x{b[on].toString(16).padStart(2, '0')} = {b[on]} = {b[on].toString(2).padStart(8, '0')}</p>
      {names && <p><b>{f ? f.name : 'Padding'}</b>{f ? <>: <span className="mono">{f.value}</span></> : ': Ethernet fills short frames up to 60 bytes (64 with the checksum).'}</p>}</div>
  </div>
}

const KB = (n: number) => `${n >= 10240 || n === 0 ? fmt(n / 1024) : (n / 1024).toLocaleString('en-US', { maximumFractionDigits: 1 })} KB`
export function Sliding({ opts }: { opts: Opts }) {
  const [line, setLine] = useState(+(opts.line ?? 100)), [rtt, setRtt] = useState(+(opts.rtt ?? 100)), [buffer, setBuffer] = useState(+(opts.buffer ?? 64)), [read, setRead] = useState(+(opts.read ?? 1000)), [pause, setPause] = useState(false), [at, setAt] = useState(130)
  const r = useMemo(() => sliding({ line, rtt, buffer: buffer * 1024, read, pause }), [line, rtt, buffer, read, pause]), n = r.points.length - 1, p = r.points[at], size = buffer * 1024, X = (i: number) => 70 + (i / n) * 716, Y = (v: number) => 176 - (v / size) * 150
  // The strip begins at the first byte the sender has no confirmation for and is one and a half windows long.
  const from = p.acked, span = size * 1.5, parts = [['way', p.sent - p.acked, 'On the way or not yet confirmed'], ['may', Math.max(0, p.edge - p.sent), 'May be sent now'], ['wait', from + span - Math.max(p.edge, p.sent), 'Must wait']] as const
  const why = { line: 'The line is full: it sets the limit.', window: 'The window sets the limit: the sender has to wait for confirmations.', program: 'The program sets the limit: it takes the data too slowly.' }[r.limit]
  return <div>
    <div className="controls radio-inputs"><label>Line in Mbit/s<input type="number" min={1} max={1000} value={line} onChange={(e) => setLine(clamp(e.target.value, 1, 1000))} /></label><label>Round trip in ms<input type="number" min={5} max={300} value={rtt} onChange={(e) => setRtt(clamp(e.target.value, 5, 300))} /></label>
      <label>Receive buffer<select value={buffer} onChange={(e) => setBuffer(+e.target.value)}><option value={16}>16 KB</option><option value={64}>64 KB</option><option value={256}>256 KB</option><option value={1024}>1 MB</option><option value={4096}>4 MB</option></select></label>
      <label>The program reads, Mbit/s<input type="number" min={0} max={1000} value={read} onChange={(e) => setRead(Math.min(1000, Math.max(0, Number(e.target.value) || 0)))} /></label>
      <label className="check"><input type="checkbox" checked={pause} onChange={(e) => setPause(e.target.checked)} />The program pauses for a while</label></div>
    <label className="slide">Point in time: {p.t.toFixed(2)} s<input type="range" min={0} max={n} step={5} value={at} onChange={(e) => setAt(+e.target.value)} /></label>
    <p className="muted small">The stream of bytes, seen by the sender. Everything up to byte {fmt(from)} is confirmed.</p>
    <div className="strip" aria-hidden="true">{parts.map(([c, v]) => <span key={c} className={c} style={{ flexGrow: Math.max(0, v) }} />)}</div>
    <ul className="stripkey small">{parts.map(([c, v, t]) => <li key={c}><i className={c} /><span>{t}</span>{c !== 'wait' && <b className="mono">{KB(v)}</b>}</li>)}</ul>
    <div className="svg-scroll"><svg className="load" viewBox="0 0 800 206" role="img" aria-label={`Reported window over ${n / 40} round trips.`}>
      {[0, 0.5, 1].map((k) => <g key={k}><line x1={70} x2={786} y1={Y(size * k)} y2={Y(size * k)} /><text x={64} y={Y(size * k) + 4} textAnchor="end">{KB(size * k)}</text></g>)}
      {[0, 0.25, 0.5, 0.75, 1].map((k) => <text key={k} x={X(n * k)} y={198} textAnchor={k === 1 ? 'end' : 'middle'}>{r.points[n * k].t.toFixed(2)} s</text>)}
      <path d={r.points.map((q, k) => `${k ? 'L' : 'M'}${X(k).toFixed(1)} ${Y(q.window).toFixed(1)}`).join('')} />
      <line className="cross" x1={X(at)} x2={X(at)} y1={20} y2={176} /><circle cx={X(at)} cy={Y(p.window)} r={4} />
    </svg></div>
    <div className="table-wrap"><table className="data"><tbody><tr><th scope="row">Window the receiver reports at this moment</th><td className="mono">{KB(p.window)}</td></tr><tr><th scope="row">Waiting in the receive buffer</th><td className="mono">{KB(p.arrived - p.read)}</td></tr><tr><th scope="row">Rate reached</th><td className="mono"><b>{r.rate.toFixed(1)} Mbit/s</b></td></tr></tbody></table></div>
    <p role="status">{why}</p>
    <p className="muted small">The curve shows the window the receiver reports. Simplified: no loss, no slow start, and after window 0 the receiver waits until half the buffer is free.</p>
  </div>
}
