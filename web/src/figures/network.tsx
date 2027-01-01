import { Send } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { PRESETS, PRESET_TITLE } from '../../../shared/presets.ts'
import { SEQUENCES } from '../../../shared/protocols.ts'
import { isHost } from '../../../shared/sim/build.ts'
import { Net } from '../../../shared/sim/engine.ts'
import type { OpResult } from '../../../shared/sim/types.ts'
import { tr } from '../i18n/index.ts'
import { Terminal } from '../sim/Terminal.tsx'
import { TopologyView } from '../sim/TopologyView.tsx'
import { MacTable, macRows, TraceControls, TraceLog, usePlayer, type MacRow } from '../sim/Trace.tsx'

type Opts = Record<string, string>
export function Flow({ opts }: { opts: Opts }) {
  const [preset, setPreset] = useState(opts.net ?? 'internet'), [epoch, setEpoch] = useState(0)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const net = useMemo(() => new Net(PRESETS[preset]()), [preset, epoch]), hosts = net.topo.devices.filter(isHost)
  const [from, setFrom] = useState(opts.from ?? hosts[0].id), [to, setTo] = useState(opts.to ?? hosts[1].id), [ttl, setTtl] = useState(opts.ttl ?? ''), [kind, setKind] = useState(opts.op ?? 'ping'), [res, setRes] = useState<OpResult | null>(null), before = useRef<MacRow[]>([])
  const p = usePlayer(res), switches = net.topo.devices.filter((d) => d.type === 'switch'), sw = opts.table ?? (opts.net ? undefined : switches[0]?.id)
  const change = (k: string) => { setPreset(k); const h = PRESETS[k]().devices.filter(isHost); setFrom(h[0].id); setTo(h[1].id); setRes(null) }
  const target = net.device(to), ip = target && net.addr(target)?.ip, web = !!target?.services?.http
  const send = () => { if (!ip) return; if (sw) before.current = macRows(net, sw); setRes(kind === 'http' && web ? net.tcp(from, ip, 80) : net.ping(from, ip, ttl ? +ttl : undefined)) }
  return (
    <div className="fig-flow">
      <div className="controls">
        {!opts.net && <label>Network<select value={preset} onChange={(e) => change(e.target.value)}>{Object.keys(PRESETS).map((k) => <option key={k} value={k}>{PRESET_TITLE[k]}</option>)}</select></label>}
        <label>From<select value={from} onChange={(e) => { setFrom(e.target.value); if (e.target.value === to) setTo(from) }}>{hosts.map((d) => <option key={d.id}>{d.id}</option>)}</select></label>
        <label>To<select value={to} onChange={(e) => setTo(e.target.value)}>{hosts.filter((d) => d.id !== from).map((d) => <option key={d.id}>{d.id}</option>)}</select></label>
        {(web || opts.op === 'http') && <label>Message<select value={web ? kind : 'ping'} onChange={(e) => setKind(e.target.value)}><option value="ping">Ping (ICMP)</option>{web && <option value="http">Web page (TCP 80)</option>}</select></label>}
        {(opts.ttl || preset === 'internet') && kind === 'ping' && <label>TTL<select value={ttl} onChange={(e) => setTtl(e.target.value)}><option value="">Default</option>{[1, 2, 3, 4, 5].map((n) => <option key={n}>{n}</option>)}</select></label>}
        <button className="btn primary" onClick={send}><Send /> Send</button>
        <button className="btn" onClick={() => { setRes(null); setEpoch(epoch + 1) }}>Clear tables</button>
      </div>
      <TopologyView net={net} now={p.now} label={`${PRESET_TITLE[preset]} diagram`} />
      <TraceControls p={p} />
      <div className={sw ? 'split' : ''}>
        <TraceLog p={p} />
        {sw && <MacTable net={net} sw={sw} before={res ? before.current : []} p={p} />}
      </div>
    </div>
  )
}

export function TerminalFig({ opts }: { opts: Opts }) {
  const [preset, setPreset] = useState(opts.net ?? 'internet'), net = useMemo(() => new Net(PRESETS[preset]()), [preset]), [dev, setDev] = useState(opts.dev ?? 'PC1'), [op, setOp] = useState<OpResult | null>(null), p = usePlayer(op)
  return (
    <div className="fig-term">
      {!opts.net && <div className="controls"><label>Network<select value={preset} onChange={(e) => { setPreset(e.target.value); setDev(PRESETS[e.target.value]().devices[0].id); setOp(null) }}>{Object.keys(PRESETS).map((k) => <option key={k} value={k}>{PRESET_TITLE[k]}</option>)}</select></label></div>}
      <TopologyView net={net} now={p.now} label="Network of this exercise" selected={dev} onDevice={setDev} />
      <TraceControls p={p} />
      <p className="muted small">Terminal of <b>{dev}</b>. Click another device to switch to it.</p>
      <Terminal net={net} dev={dev} onOp={(r) => { if (r.trace.length) setOp(r) }} />
    </div>
  )
}

export function Seq({ opts }: { opts: Opts }) {
  const [id, setId] = useState(opts.id ?? 'arp'), s = SEQUENCES[id], [o, setO] = useState<Record<string, string>>({}), [at, setAt] = useState(0)
  const values = Object.fromEntries(s.options.map((x) => [x.id, o[x.id] ?? x.values[0][0]])), steps = s.build(values), i = Math.min(at, steps.length - 1), cur = steps[i]
  const n = s.actors.length, colW = 800 / n, x = (k: number) => colW * (k + 0.5), rowH = 46, h = 70 + steps.length * rowH
  return (
    <div className="fig-seq">
      <div className="controls">
        {!opts.id && <label>Protocol<select value={id} onChange={(e) => { setId(e.target.value); setO({}); setAt(0) }}>{Object.values(SEQUENCES).map((q) => <option key={q.id} value={q.id}>{q.title}</option>)}</select></label>}
        {s.options.map((x) => <label key={x.id}>{x.label}<select value={values[x.id]} onChange={(e) => { setO({ ...o, [x.id]: e.target.value }); setAt(0) }}>{x.values.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>)}
      </div>
      <div className="topo-scroll"><svg className="seq" viewBox={`0 0 800 ${h}`} role="img" aria-label={`${s.title}, step ${i + 1} of ${steps.length}: ${cur.label}`}>
        {s.actors.map((a, k) => { const [first, ...rest] = (tr(a) ?? a).split(' '); return <g key={k}><line className="life" x1={x(k)} x2={x(k)} y1={46} y2={h} /><text className="actor" x={x(k)} y={18} textAnchor="middle">{first}</text><text className="actor sub" x={x(k)} y={35} textAnchor="middle">{rest.join(' ')}</text></g> })}
        {steps.map((st, k) => {
          const y = 78 + k * rowH, a = x(st.from), b = x(st.to), dir = Math.sign(b - a), end = st.lost ? a + (b - a) * 0.6 : b - dir * 4
          return (
            <g key={k} className={`msg ${k === i ? 'now' : k > i ? 'later' : ''} ${st.lost ? 'lost' : ''}`} onClick={() => setAt(k)}>
              <rect className="msg-hit" x={0} width={800} y={y - 27} height={rowH - 4} />
              {st.from === st.to ? <><rect className="self" x={a - 7} y={y - 9} width={14} height={18} rx={3} /><text x={Math.min(a + 14, 790)} y={y + 4} textAnchor={a > 600 ? 'end' : 'start'} dx={a > 600 ? -30 : 0}>{st.label}</text></>
                : <><line x1={a} x2={end} y1={y} y2={y} /><path d={st.lost ? `M${end - 6} ${y - 6}l12 12m0-12l-12 12` : `M${end - dir * 9} ${y - 5}L${end} ${y}l${-dir * 9} 5`} /><text x={(a + b) / 2} y={y - 8} textAnchor="middle">{st.label}</text></>}
            </g>)
        })}
      </svg></div>
      <div className="player">
        <button className="btn" disabled={i === 0} onClick={() => setAt(i - 1)}>Back</button>
        <button className="btn primary" disabled={i >= steps.length - 1} onClick={() => setAt(i + 1)}>Next step</button>
        <input type="range" min={0} max={steps.length - 1} value={i} onChange={(e) => setAt(+e.target.value)} aria-label="Step" /><span className="mono small">{i + 1}/{steps.length}</span>
      </div>
      <div className="seq-note" role="status"><h4>{cur.label}{cur.lost ? ' (lost)' : ''}</h4><p>{cur.note}</p>
        {cur.fields && <dl className="kv">{cur.fields.map(([k, v]) => <div key={k}><dt>{k}</dt><dd className="mono">{v}</dd></div>)}</dl>}
        {cur.state && <dl className="kv state">{cur.state.length ? cur.state.map(([k, v]) => <div key={k}><dt>{k}</dt><dd className="mono">{v}</dd></div>) : <div><dt>Table</dt><dd>empty</dd></div>}</dl>}
      </div>
    </div>
  )
}
