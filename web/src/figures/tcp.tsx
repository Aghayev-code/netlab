import { useMemo, useState, type PointerEvent } from 'react'
import { BYTE_SAMPLES, bytemap, type ByteField } from '../../../shared/bytemap.ts'
import { cwnd, type Algo, type Event } from '../../../shared/tcp.ts'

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
