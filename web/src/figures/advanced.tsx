import { useMemo, useState } from 'react'
import { fabric, type FabricInput } from '../../../shared/fabric.ts'
import { FLOW_START, forward, GOALS, parseFlows } from '../../../shared/flowtable.ts'
import { CLASSES, simulate, type QClass, type Scheduler, VOICE_LIMIT } from '../../../shared/qos.ts'

type Opts = Record<string, string>
const clamp = (v: string, min: number, max: number) => Math.min(max, Math.max(min, Number(v) || min))
const NAMES: Record<QClass, string> = { voice: 'Voice', video: 'Video', web: 'Web', backup: 'Backup' }

export function Qos({ opts }: { opts: Opts }) {
  const init = (opts.load ?? '1,3,3,6').split(',').map(Number), [line, setLine] = useState(+(opts.line ?? 10)), [buffer, setBuffer] = useState(+(opts.buffer ?? 200)), [sch, setSch] = useState<Scheduler>((opts.mode as Scheduler) ?? 'fifo')
  const [load, setLoad] = useState(Object.fromEntries(CLASSES.map((c, i) => [c, init[i] ?? 0])) as Record<QClass, number>), r = useMemo(() => simulate({ line, load, scheduler: sch, buffer }), [line, load, sch, buffer]), total = CLASSES.reduce((n, c) => n + load[c], 0), v = r.voice, good = v.loss < 0.01 && v.p95 < 30
  return <div>
    <div className="controls radio-inputs"><label>Line in Mbit/s<input type="number" min={1} max={100} value={line} onChange={(e) => setLine(clamp(e.target.value, 1, 100))} /></label><label>Queue length in ms<input type="number" min={10} max={1000} step={10} value={buffer} onChange={(e) => setBuffer(clamp(e.target.value, 10, 1000))} /></label>
      <label>Queueing<select value={sch} onChange={(e) => setSch(e.target.value as Scheduler)}><option value="fifo">One queue, in order of arrival</option><option value="priority">Strict priority: voice, video, web, backup</option><option value="llq">Voice first up to {VOICE_LIMIT * 100} %, the rest by weight 4:4:1</option></select></label></div>
    <fieldset className="controls radio-walls"><legend>Offered traffic in Mbit/s</legend>{CLASSES.map((c) => <label key={c}>{NAMES[c]}<input type="number" min={0} max={100} step={0.5} value={load[c]} onChange={(e) => setLoad({ ...load, [c]: Math.min(100, Math.max(0, Number(e.target.value) || 0)) })} /></label>)}</fieldset>
    <p className="muted small">Offered in total: {total.toFixed(1)} of {line} Mbit/s ({((total / line) * 100).toFixed(0)} %).</p>
    <div className="table-wrap"><table className="data"><thead><tr><th>Class</th><th>Delivered</th><th>Loss</th><th>Delay, average</th><th>Delay, 95 %</th></tr></thead><tbody>{CLASSES.filter((c) => load[c] > 0).map((c) => <tr key={c}><th scope="row">{NAMES[c]}</th><td className="mono">{r[c].rate.toFixed(2)} Mbit/s</td><td className="mono">{(r[c].loss * 100).toFixed(1)} %</td><td className="mono">{r[c].delay.toFixed(1)} ms</td><td className="mono">{r[c].p95.toFixed(1)} ms</td></tr>)}</tbody></table></div>
    {load.voice > 0 && <p role="status" className={good ? 'ok-text' : 'err'}>{good ? 'Calls stay clear on this line.' : v.loss >= 0.01 ? 'Calls break up: too many voice packets are lost.' : 'Calls suffer: voice packets wait too long here.'}</p>}
    <p className="muted small">20 seconds, simulated packet by packet. The senders keep their rate; real TCP would slow down when packets are lost.</p>
  </div>
}

export function Fabric({ opts }: { opts: Opts }) {
  const [x, setX] = useState<FabricInput>({ servers: +(opts.servers ?? 400), dual: opts.dual !== '0', serverSpeed: +(opts.speed ?? 25), leafPorts: +(opts.leaf ?? 48), uplinks: +(opts.up ?? 4), uplinkSpeed: +(opts.upspeed ?? 100), spinePorts: +(opts.spine ?? 32) }), r = fabric(x), set = (p: Partial<FabricInput>) => setX({ ...x, ...p }), ratio = (n: number) => (Number.isFinite(n) ? `${n.toFixed(2).replace(/\.?0+$/, '')} : 1` : 'no connection')
  const sel = (label: string, k: 'serverSpeed' | 'uplinkSpeed' | 'spinePorts' | 'leafPorts' | 'uplinks', vs: number[], unit = '') => <label>{label}<select value={x[k]} onChange={(e) => set({ [k]: +e.target.value })}>{vs.map((v) => <option key={v} value={v}>{v}{unit}</option>)}</select></label>
  const shownL = Math.min(r.leaves, 10), X = (i: number, n: number) => 60 + (680 * (i + 0.5)) / n
  return <div>
    <div className="controls radio-inputs"><label>Servers<input type="number" min={1} max={20000} value={x.servers} onChange={(e) => set({ servers: Math.round(clamp(e.target.value, 1, 20000)) })} /></label><label>Connection<select value={x.dual ? 2 : 1} onChange={(e) => set({ dual: e.target.value === '2' })}><option value={1}>one leaf per server</option><option value={2}>two leaves per server</option></select></label>
      {sel('Server port', 'serverSpeed', [10, 25, 50, 100], ' Gbit/s')}{sel('Server ports per leaf', 'leafPorts', [24, 32, 48])}{sel('Uplinks per leaf = spines', 'uplinks', [2, 3, 4, 6, 8, 12])}{sel('Uplink', 'uplinkSpeed', [40, 100, 400], ' Gbit/s')}{sel('Ports per spine', 'spinePorts', [32, 64, 128])}</div>
    <div className="svg-scroll"><svg className="fabric" viewBox="0 0 800 170" role="img" aria-label={`${r.leaves} leaves, each connected to ${r.spines} spines`}>
      {Array.from({ length: shownL }, (_, l) => Array.from({ length: r.spines }, (_, s) => <line key={`${l}-${s}`} x1={X(s, r.spines)} y1={44} x2={X(l, shownL)} y2={116} />))}
      {Array.from({ length: r.spines }, (_, s) => <rect key={s} x={X(s, r.spines) - 20} y={20} width={40} height={24} rx={4} className="spine" />)}{Array.from({ length: shownL }, (_, l) => <rect key={l} x={X(l, shownL) - 20} y={116} width={40} height={24} rx={4} />)}
      <text x={8} y={36}>Spine</text><text x={8} y={132}>Leaf</text>{r.leaves > shownL && <text x={400} y={162} textAnchor="middle">{shownL} of {r.leaves} leaves drawn</text>}</svg></div>
    <div className="table-wrap"><table className="data"><tbody><tr><th scope="row">Leaves</th><td className="mono"><b>{r.leaves}</b></td></tr><tr><th scope="row">Spines</th><td className="mono"><b>{r.spines}</b></td></tr><tr><th scope="row">Links between them</th><td className="mono">{r.links}</td></tr><tr><th scope="row">Oversubscription</th><td className="mono"><b>{ratio(r.ratio)}</b></td></tr><tr><th scope="row">The same if one spine fails</th><td className="mono">{ratio(r.ratioDown)}</td></tr><tr><th scope="row">Free server ports</th><td className="mono">{r.spare}</td></tr><tr><th scope="row">Largest number of servers with these spines</th><td className="mono">{r.maxServers.toLocaleString('en-US')}</td></tr></tbody></table></div>
    <p role="status" className={r.fits ? 'ok-text' : 'err'}>{r.fits ? 'The spines have enough ports.' : `Each spine needs ${r.leaves} ports but has ${x.spinePorts}. Use larger spines, or a third tier.`}</p>
  </div>
}

export function FlowTable() {
  const [text, setText] = useState(FLOW_START), p = useMemo(() => parseFlows(text), [text]), lines = text.split('\n').length, done = GOALS.filter((g) => !p.errors.length && g.ok(p.rules)).length
  return <div className="zone">
    <p className="muted small">s1, s2 and s3 are connected in a triangle. H1 = 10.0.0.1 at s1, H2 = 10.0.0.2 at s2, WEB = 10.0.0.3 at s3. Conditions: <code>in= src= dst= proto=tcp|icmp dport=</code>. Actions: <code>out=1|2|3</code> or <code>drop</code>. The highest priority wins; without a match the packet is dropped.</p>
    <div className="zone-edit"><pre aria-hidden="true">{Array.from({ length: lines }, (_, i) => i + 1).join('\n')}</pre><textarea aria-label="Forwarding rules" className="mono" spellCheck={false} wrap="off" rows={Math.min(lines + 2, 20)} maxLength={5000} value={text} onChange={(e) => setText(e.target.value)} /></div>
    {p.errors.length > 0 && <ul className="zone-problems">{p.errors.map((e) => <li key={e.line}><span className="mono">line {e.line}</span> {e.text}</li>)}</ul>}
    <div className="table-wrap"><table className="data"><thead><tr><th>Goal</th><th>Result</th><th>Path of the packet</th></tr></thead><tbody>{GOALS.map((g) => { const f = forward(p.rules, g.packet), ok = !p.errors.length && g.ok(p.rules); return <tr key={g.text}><td>{g.text}</td><td className={ok ? 'ok-text' : 'err'}>{ok ? 'Met' : 'Not met'}</td><td><span className="mono">{f.path.join(' → ')}</span><br /><span className="muted small">{f.why}</span></td></tr> })}</tbody></table></div>
    <div className="controls"><p role="status"><b>{done} of {GOALS.length} goals met.</b></p><button type="button" className="btn" onClick={() => setText(FLOW_START)}>Start again</button></div>
  </div>
}
