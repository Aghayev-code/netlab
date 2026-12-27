import { Monitor, Network, Pause, Play, RotateCcw, Server, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { SCENES, type VisNode, type VisStep } from '../../../shared/visualizer.ts'
import { PlainNote } from '../ui/common.tsx'

const COLOR = { eth: '#d99a2b', ip: '#4c9bff', tcp: '#3ed598', data: '#d9e6f7' }, SPEEDS = [0.5, 1, 2]
const useMedia = (q: string) => { const [on, set] = useState(() => matchMedia(q).matches); useEffect(() => { const m = matchMedia(q), f = () => set(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [q]); return on }
type P = [number, number]
/** Point at the share t of a line through several points. */
function along(ps: P[], t: number): P {
  const len = ps.slice(1).map((p, i) => Math.hypot(p[0] - ps[i][0], p[1] - ps[i][1]))
  let d = t * len.reduce((a, b) => a + b, 0)
  for (let i = 0; i < len.length; i++) { if (d <= len[i] || i === len.length - 1) { const k = len[i] ? Math.min(1, d / len[i]) : 1; return [ps[i][0] + (ps[i + 1][0] - ps[i][0]) * k, ps[i][1] + (ps[i + 1][1] - ps[i][1]) * k] } d -= len[i] }
  return ps[0]
}

function Stage({ id, step, t, small }: { id: string; step: VisStep; t: number; small: boolean }) {
  const s = SCENES[id], stack = !!s.heads, rows = id === 'osi' ? 7.6 : 4.6, W = small ? 400 : 800, H = stack ? (id === 'osi' ? (small ? 340 : 390) : small ? 250 : 290) : small ? 400 : 390
  const [px, top, bottom] = stack ? [0, 8, 8] : [small ? 24 : 40, 62, 58], bw = stack ? (id === 'osi' ? (small ? 93 : 158) : small ? 104 : 180) : 0, bh = (H - 16) / rows - 6
  const pos = (n: VisNode): P => { const [x, y] = small && n.small ? n.small : [n.x, n.y]; return [px + x * (W - 2 * px), top + y * (H - top - bottom)] }
  const at = new Map(s.nodes.map((n) => [n.id, pos(n)])), move = step.paths[0].length > 1, done = t >= 1, on = new Set(step.paths.map((p) => (done && !step.lost ? p.at(-1)! : p[0]))), used = new Set(step.paths.flatMap((p) => p.slice(1).flatMap((x, i) => [`${p[i]} ${x}`, `${x} ${p[i]}`])))
  const e = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, layers = step.layers ?? [], segW = small ? 9 : 13, w = Math.max(layers.length, 1) * segW
  return (
    <svg className="vis" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${s.title}: ${step.title}`}>
      {s.links.map(([a, b]) => { const p = at.get(a)!, q = at.get(b)!; return <line key={a + b} className={used.has(`${a} ${b}`) && move ? 'on' : ''} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} /> })}
      {s.heads?.map((h) => <text key={h.label} className="head" x={h.x * W} y={top + h.y * (H - 16) - 9} textAnchor="middle">{h.label}</text>)}
      {s.nodes.map((n) => { const [x, y] = at.get(n.id)!, I = ['pc', 'c', 'other'].includes(n.id) ? Monitor : n.id === 'sw' ? Network : Server; return n.box
        ? <g key={n.id} className={`vnode ${on.has(n.id) ? 'on' : ''}`}><rect x={x - bw / 2} y={y - bh / 2} width={bw} height={bh} rx={5} /><text x={x} y={y + 4} textAnchor="middle">{n.label}</text></g>
        : <g key={n.id} className={`vnode ${on.has(n.id) ? 'on' : ''}`} transform={`translate(${x} ${y})`}><rect x={-30} y={-24} width={60} height={48} rx={8} /><I x={-13} y={-13} width={26} height={26} strokeWidth={1.6} /><text y={41} textAnchor="middle">{n.label}</text>{n.sub && <text className="sub" y={56} textAnchor="middle">{n.sub}</text>}</g> })}
      {move ? (stack && small && done ? null : step.paths.map((p, i) => {
        const [x, y] = along(p.map((k) => at.get(k)!), (step.lost ? 0.55 : 1) * e), rise = stack || step.lost ? 0 : -39 * Math.max(0, (t - 0.8) / 0.2), dx = stack && !small ? bw / 2 : 0
        return <g key={i} className={`token ${step.lost && done ? 'lost' : ''}`} transform={`translate(${x + dx} ${y + rise})`}>
          <rect className="edge" x={-w / 2 - 3} y={-11} width={w + 6} height={22} rx={4} />{layers.map((l, k) => <rect key={l.name} x={-w / 2 + k * segW} y={-8} width={segW - 1} height={16} fill={COLOR[l.kind]} />)}
          {step.lost && done && <path d="M-14 -14L14 14M14 -14L-14 14" />}{step.tag && !stack && <text y={-17} textAnchor="middle">{step.tag}</text>}</g>
      })) : step.tag && !stack && step.paths.map((p) => { const [x, y] = at.get(p[0])!; return <text key={p[0]} className="think" x={x} y={y - 35} textAnchor="middle">{step.tag}</text> })}
    </svg>
  )
}

/** OSI, TCP/IP, DNS, DHCP and TCP as animations that the learner steps through. */
export function Visualizer({ opts }: { opts: Record<string, string> }) {
  const [id, setId] = useState(SCENES[opts.id ?? opts.start] ? (opts.id ?? opts.start) : 'osi'), s = SCENES[id], [variant, setVariant] = useState(opts.variant ?? s.variants[0][0]), steps = useMemo(() => s.build(variant), [s, variant])
  const [at, setAt] = useState(0), [run, setRun] = useState(0), [t, setT] = useState(1), [playing, setPlaying] = useState(false), [speed, setSpeed] = useState(1), small = useMedia('(max-width: 640px)'), calm = useMedia('(prefers-reduced-motion: reduce)')
  const step = steps[Math.min(at, steps.length - 1)], last = at >= steps.length - 1
  const go = (n: number) => { setAt(n); setT(0); setRun((r) => r + 1) }, jump = (n: number) => { setPlaying(false); go(n) }
  const scene = (k: string, v = SCENES[k].variants[0][0]) => { setId(k); setVariant(v); setPlaying(false); setAt(0); setT(1) }
  useEffect(() => { // moves the packet once per step
    if (!run) return
    const ms = calm ? 0 : (step.paths[0].length > 1 ? 750 + 350 * step.paths[0].length : 300) / speed; let raf = 0, start = 0
    const tick = (now: number) => { start ||= now; const k = ms ? Math.min(1, (now - start) / ms) : 1; setT(k); if (k < 1) raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run])
  useEffect(() => { // while playing: leave time to read, then go on
    if (!playing || t < 1) return
    if (last) { setPlaying(false); return }
    const timer = setTimeout(() => go(at + 1), (1600 + 32 * (step.simple.length + step.example.length)) / speed); return () => clearTimeout(timer)
  }, [playing, t, at, last, speed, step])
  const play = () => { if (playing) setPlaying(false); else { setPlaying(true); if (last) go(0) } }
  return (
    <div className="fig-vis">
      {!opts.id && <div className="seg wrap" role="group" aria-label="Process">{Object.values(SCENES).map((x) => <button key={x.id} aria-pressed={x.id === id} onClick={() => scene(x.id)}>{x.title}</button>)}</div>}
      <div className="controls"><label>What happens?<select value={variant} onChange={(e) => scene(id, e.target.value)}>{s.variants.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        <label>Speed<select value={speed} onChange={(e) => setSpeed(+e.target.value)}>{SPEEDS.map((x) => <option key={x} value={x}>{x === 0.5 ? 'Slow' : x === 1 ? 'Normal' : 'Fast'}</option>)}</select></label></div>
      <p className="muted">{s.about}</p>
      <div className="vis-body">
        <div className="vis-main">
          <Stage id={id} step={step} t={t} small={small} />
          <div className="player"><button className="btn primary" onClick={play}>{playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />} {playing ? 'Pause' : 'Play'}</button><button className="btn" disabled={at === 0} onClick={() => jump(at - 1)}>Back</button><button className="btn" disabled={last} onClick={() => jump(at + 1)}>Next step</button><button className="btn" onClick={() => jump(at)} aria-label="Repeat this step" title="Repeat this step"><RotateCcw aria-hidden="true" /></button>
            <input type="range" min={0} max={steps.length - 1} value={at} onChange={(e) => jump(+e.target.value)} aria-label="Step" /><span className="mono small">{at + 1}/{steps.length}</span></div>
          <div className="vis-text" role="status"><h3>{step.title}{step.lost && <span className="err"> <X aria-hidden="true" /> lost</span>}</h3><PlainNote p={step} /></div>
          <div className="split">
            <div className="vis-pdu"><h4>Inside the packet</h4>{step.layers ? step.layers.map((l) => <div key={l.name} className="hdr" style={{ borderColor: COLOR[l.kind] }}><b>{l.name}</b><dl>{l.fields.map(([k, v]) => <div key={k}><dt>{k}</dt><dd className="mono">{v}</dd></div>)}</dl></div>) : <p className="muted">Nothing is being sent at the moment.</p>}</div>
            {step.state && <div><h4>What each side knows</h4><dl className="kv state">{step.state.map(([k, v]) => <div key={k}><dt>{k}</dt><dd className="mono">{v}</dd></div>)}</dl></div>}
          </div>
        </div>
        <ol className="vis-steps" aria-label="All steps">{steps.map((x, i) => <li key={i}><button aria-current={i === at ? 'step' : undefined} onClick={() => jump(i)}><span className="num">{i + 1}</span>{x.title}</button></li>)}</ol>
      </div>
      <div className="actions"><Link className="btn small" to={`/path/${s.module}`}>Go to the lessons</Link><Link className="btn small" to={`/field/${s.field}`}>See it in Wireshark</Link></div>
    </div>
  )
}
