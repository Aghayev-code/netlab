import { useMemo, useState, type ReactNode } from 'react'
import { adjacencies, bestPath, elect, flood, GRAPHS, INFINITY, MCAST, mtree, outage, rip, RIP_NETS, spf, validate, wayTo, type BgpPath, type Edge, type Graph, type Outage, type Roles, type Seg, type TreeKind } from '../../../shared/routing.ts'

type Opts = Record<string, string>
const num = (v: string, min: number, max: number) => Math.min(max, Math.max(min, Math.round(Number(v)) || min))
const key = (e: { a: string; b: string }) => `${e.a}–${e.b}`

/** Routers and links; `link` and `node` return the state class of each one. */
function Net({ g, edges, label, node, link, tag, children }: { g: Graph; edges: Edge[]; label: string; node: (id: string) => string; link: (e: Edge) => string; tag?: (e: Edge) => string; children?: ReactNode }) {
  const at = new Map(g.nodes.map(([id, x, y]) => [id, { x, y }]))
  return <div className="svg-scroll"><svg className="rnet" viewBox="0 0 800 262" role="img" aria-label={label}>
    {edges.map((e) => { const a = at.get(e.a)!, b = at.get(e.b)!; return <g key={key(e)} className={`rl ${link(e)}`}><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} /><text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 + 4} textAnchor="middle">{tag ? tag(e) : e.cost}</text></g> })}
    {g.nodes.map(([id, x, y]) => <g key={id} className={`rn ${node(id)}`}><circle cx={x} cy={y} r={23} /><text x={x} y={y + 5} textAnchor="middle">{id}</text></g>)}{children}
  </svg></div>
}
function Steps({ i, n, go }: { i: number; n: number; go: (i: number) => void }) {
  return <div className="player"><button className="btn" disabled={i === 0} onClick={() => go(i - 1)}>Back</button><button className="btn primary" disabled={i >= n - 1} onClick={() => go(i + 1)}>Next step</button><input type="range" min={0} max={n - 1} value={i} onChange={(e) => go(+e.target.value)} aria-label="Step" /><span className="mono small">{i + 1}/{n}</span></div>
}

export function Spf({ opts }: { opts: Opts }) {
  const [net, setNet] = useState(opts.graph ?? 'five'), g = GRAPHS[net], [cost, setCost] = useState<Record<string, number>>({}), [down, setDown] = useState(''), [src, setSrc] = useState(opts.from ?? g.nodes[0][0]), [mode, setMode] = useState(opts.mode ?? 'spf'), [step, setStep] = useState(0)
  const all = g.edges.map((e) => ({ ...e, cost: cost[key(e)] ?? e.cost })), edges = all.filter((e) => key(e) !== down), runs = useMemo(() => spf(edges, src), [net, cost, down, src]), waves = useMemo(() => flood(edges, src), [net, cost, down, src])
  const n = mode === 'spf' ? runs.length : waves.length, i = Math.min(step, n - 1), run = runs[Math.min(i, runs.length - 1)], wave = waves[Math.min(i, waves.length - 1)], last = run.fixed.at(-1)!, set = <T,>(f: (v: T) => void) => (v: T) => { f(v); setStep(0) }
  const used = (e: Edge) => run.fixed.some((f) => (f.via === e.a && f.id === e.b) || (f.via === e.b && f.id === e.a)), sent = (e: Edge) => wave.sent.filter(([x, y]) => (x === e.a && y === e.b) || (x === e.b && y === e.a)), copies = waves.slice(0, i + 1).reduce((a, w) => a + w.sent.length, 0)
  return <div>
    <div className="controls"><label>Network<select value={net} onChange={(e) => { set(setNet)(e.target.value); setSrc(GRAPHS[e.target.value].nodes[0][0]); setDown(''); setCost({}) }}>{Object.entries(GRAPHS).map(([k, x]) => <option key={k} value={k}>{x.title}</option>)}</select></label>
      <label>Show<select value={mode} onChange={(e) => set(setMode)(e.target.value)}><option value="flood">Spread the news (flooding)</option><option value="spf">Calculate the shortest paths</option></select></label>
      <label>Seen from<select value={src} onChange={(e) => set(setSrc)(e.target.value)}>{g.nodes.map(([id]) => <option key={id} value={id}>{id}</option>)}</select></label>
      <label>Broken link<select value={down} onChange={(e) => set(setDown)(e.target.value)}><option value="">None</option>{g.edges.map((e) => <option key={key(e)} value={key(e)}>{key(e)}</option>)}</select></label></div>
    {mode === 'spf' && <fieldset className="costs"><legend>Cost of each link</legend>{all.map((e) => <label key={key(e)}>{key(e)}<input type="number" min={1} max={99} value={e.cost} onChange={(x) => set(setCost)({ ...cost, [key(e)]: num(x.target.value, 1, 99) })} /></label>)}</fieldset>}
    <Net g={g} edges={edges} label={mode === 'spf' ? `Shortest paths from ${src}, step ${i + 1}.` : `Flooding from ${src}, step ${i + 1}.`} tag={mode === 'spf' ? undefined : () => ''}
      node={(id) => mode === 'spf' ? (id === last.id ? 'now' : run.fixed.some((f) => f.id === id) ? 'on' : run.candidates.some((c) => c.id === id) ? 'maybe' : '') : wave.sent.some(([, to, fresh]) => to === id && fresh) ? 'now' : wave.have.includes(id) ? 'on' : ''}
      link={(e) => mode === 'spf' ? (used(e) ? 'on' : '') : sent(e).some((s) => s[2]) ? 'on' : sent(e).length ? 'twice' : ''} />
    <Steps i={i} n={n} go={setStep} />
    {mode === 'spf' ? <div role="status"><p><b>{last.id}</b> is fixed with cost <b>{last.cost}</b>: no other candidate is cheaper.</p>
      <div className="table-wrap"><table className="data"><thead><tr><th>Fixed</th><th>Total cost</th><th>Way</th><th>Candidates</th></tr></thead><tbody>{run.fixed.map((f, k) => <tr key={f.id}><td>{f.id}</td><td className="mono">{f.cost}</td><td className="mono">{wayTo(run.fixed, f.id).join(' → ')}</td><td className="mono">{runs[k].candidates.map((c) => `${c.id} = ${c.cost}`).join(', ') || '–'}</td></tr>)}</tbody></table></div></div>
      : <div role="status"><p>{i === 0 ? `${src} describes its own links in a new LSA.` : `Routers that have the LSA: ${wave.have.join(', ')}.`}</p><p className="muted small">Copies sent so far: {copies}. A router passes on a new LSA once, over all links except the one it came from. A copy it already knows (dashed) ends there.</p></div>}
    {mode === 'spf' && edges.length < g.edges.length && run.fixed.length === runs.length && runs.length < g.nodes.length && <p className="warn">Not every router can be reached any more.</p>}
  </div>
}

export function Rip({ opts }: { opts: Opts }) {
  const [net, setNet] = useState(opts.graph ?? 'chain'), [split, setSplit] = useState(opts.split === 'on'), [fail, setFail] = useState(opts.fail === 'on'), r = useMemo(() => rip(net, split, fail), [net, split, fail]), { routers, links } = RIP_NETS[net]
  return <div>
    <div className="controls"><label>Network<select value={net} onChange={(e) => setNet(e.target.value)}>{Object.entries(RIP_NETS).map(([k, x]) => <option key={k} value={k}>{x.title}</option>)}</select></label>
      <label className="check"><input type="checkbox" checked={split} onChange={(e) => setSplit(e.target.checked)} />Split horizon with poison reverse</label><label className="check"><input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} />Network N fails at A</label></div>
    <p className="mono small">N – A{net === 'chain' ? ' – B – C – D' : `, ${links.map((l) => l.join('–')).join(', ')}`}</p>
    <div className="table-wrap tall"><table className="data"><thead><tr><th>Round</th>{routers.map((x) => <th key={x}>{x}</th>)}</tr></thead><tbody>
      {r.rows.map((row, k) => <tr key={k} className={k === r.failAt ? 'cut' : ''}><th scope="row">{k === 0 ? 'Start' : k === r.failAt ? 'N fails' : r.failAt !== undefined && k > r.failAt ? k - r.failAt : k}</th>{row.map((c, j) => <td key={j} className="mono">{c.metric >= INFINITY ? <span className="muted">16</span> : c.metric === 0 ? 'connected' : `${c.metric} via ${c.via}`}</td>)}</tr>)}
    </tbody></table></div>
    <p role="status">{r.settled} rounds until all tables are right: up to <b>{r.settled * 30} seconds</b> with an update every 30 seconds.</p>
    <p className="muted small">16 means unreachable. Simplified: all routers send at the same moment, and there are no triggered updates.</p>
  </div>
}

const SEG: Seg[] = [{ id: 'R1', rid: '10.255.0.1', priority: 1, on: true }, { id: 'R2', rid: '10.255.0.2', priority: 1, on: true }, { id: 'R3', rid: '10.255.0.3', priority: 1, on: true }, { id: 'R4', rid: '10.255.0.4', priority: 1, on: true }]
export function DrElection({ opts }: { opts: Opts }) {
  const start = SEG.map((r) => ({ ...r, on: !(opts.off ?? '').split(',').includes(r.id) })), [rs, setRs] = useState(start), [roles, setRoles] = useState<Roles>(() => elect(start, {})), adj = adjacencies(rs, roles)
  const apply = (next: Seg[], was: Roles) => { setRs(next); setRoles(elect(next, was)) }
  return <div>
    <div className="table-wrap"><table className="data"><thead><tr><th>Router and its ID</th><th>Priority</th><th>Its role</th><th>Power</th></tr></thead><tbody>
      {rs.map((r) => { const role = !r.on ? 'off' : roles.dr === r.id ? 'DR' : roles.bdr === r.id ? 'BDR' : 'DROTHER'; return <tr key={r.id}><th scope="row">{r.id}<br /><span className="mono small">{r.rid}</span></th>
        <td><input className="tiny" type="number" min={0} max={255} value={r.priority} aria-label={`Priority of ${r.id}`} onChange={(e) => setRs(rs.map((x) => (x.id === r.id ? { ...x, priority: Math.min(255, Math.max(0, Math.round(+e.target.value) || 0)) } : x)))} /></td>
        <td><b className={`role ${role}`} translate="no">{role === 'off' ? '–' : role}</b></td><td><button className="btn small" onClick={() => apply(rs.map((x) => (x.id === r.id ? { ...x, on: !x.on } : x)), roles)}>{r.on ? 'Switch off' : 'Switch on'}</button></td></tr> })}
    </tbody></table></div>
    <div className="controls"><button className="btn" onClick={() => apply(rs, {})}>Restart OSPF on all at once</button><button className="btn" onClick={() => apply(start, {})}>Reset</button></div>
    <p role="status">Pairs in Full: {adj.full}. Pairs that stay in 2-Way: {adj.two}.</p>
    <p className="muted small">A changed priority has no effect on a DR that is already there. It counts at the next election.</p>
  </div>
}

const path = (id: string, x: Partial<BgpPath>): BgpPath => ({ id, reachable: true, lp: 100, as: [64501, 64510], origin: 'i', med: 0, ebgp: true, cost: 0, rid: '10.255.0.1', ...x })
const CASES: Record<string, { title: string; make: () => BgpPath[] }> = {
  lp: { title: 'Two providers, one preferred', make: () => [path('A', { as: [64501, 64510] }), path('B', { lp: 200, as: [64502, 64505, 64507, 64510], med: 50, rid: '10.255.0.2' }), path('C', { as: [64503, 64510], rid: '10.255.0.3' })] },
  length: { title: 'Everything at default', make: () => [path('A', { as: [64501, 64520, 64510] }), path('B', { as: [64502, 64510], rid: '10.255.0.2' }), path('C', { as: [64503, 64530, 64510], rid: '10.255.0.3' })] },
  med: { title: 'Two lines to the same provider', make: () => [path('A', { med: 50 }), path('B', { med: 10, rid: '10.255.0.2' }), path('C', { as: [64502, 64510], med: 100, rid: '10.255.0.3' })] },
  ibgp: { title: 'Three exits of the own network', make: () => [path('A', { ebgp: false, cost: 20 }), path('B', { ebgp: false, cost: 5, rid: '10.255.0.2' }), path('C', { ebgp: false, cost: 5, rid: '10.255.0.3' })] },
  hop: { title: 'A next hop nobody knows', make: () => [path('A', { lp: 300, reachable: false }), path('B', { rid: '10.255.0.2', as: [64502, 64505, 64510] }), path('C', { ebgp: false, cost: 10, as: [64503, 64510], rid: '10.255.0.3' })] },
}
export function BestPath({ opts }: { opts: Opts }) {
  const [id, setId] = useState(opts.case ?? 'lp'), [ps, setPs] = useState(() => CASES[opts.case ?? 'lp'].make()), r = useMemo(() => bestPath(ps), [ps]), put = (i: number, x: Partial<BgpPath>) => setPs(ps.map((p, k) => (k === i ? { ...p, ...x } : p)))
  const cells: [string, (p: BgpPath, i: number) => ReactNode][] = [
    ['Next hop reachable', (p, i) => <input type="checkbox" checked={p.reachable} aria-label={`Next hop of ${p.id} reachable`} onChange={(e) => put(i, { reachable: e.target.checked })} />],
    ['Local preference', (p, i) => <input className="tiny" type="number" min={0} max={999} value={p.lp} aria-label={`Local preference of ${p.id}`} onChange={(e) => put(i, { lp: Math.max(0, Math.round(+e.target.value) || 0) })} />],
    ['AS path', (p, i) => <><span className="mono small">{p.as.join(' ')}</span> <button className="btn small" onClick={() => put(i, { as: p.as.length > 7 ? CASES[id].make()[i].as : [p.as[0], ...p.as] })}>Lengthen</button></>],
    ['MED', (p, i) => <input className="tiny" type="number" min={0} max={999} value={p.med} aria-label={`MED of ${p.id}`} onChange={(e) => put(i, { med: Math.max(0, Math.round(+e.target.value) || 0) })} />],
    ['Learned by', (p, i) => <select value={p.ebgp ? 'e' : 'i'} aria-label={`${p.id} learned by`} onChange={(e) => put(i, { ebgp: e.target.value === 'e' })}><option value="e">eBGP</option><option value="i">iBGP</option></select>],
    ['Cost to the next hop', (p, i) => <input className="tiny" type="number" min={0} max={999} value={p.cost} aria-label={`Cost to the next hop of ${p.id}`} onChange={(e) => put(i, { cost: Math.max(0, Math.round(+e.target.value) || 0) })} />],
  ]
  return <div>
    <div className="controls"><label>Situation<select value={id} onChange={(e) => { setId(e.target.value); setPs(CASES[e.target.value].make()) }}>{Object.entries(CASES).map(([k, c]) => <option key={k} value={k}>{c.title}</option>)}</select></label><button className="btn" onClick={() => setPs(CASES[id].make())}>Reset</button></div>
    <div className="table-wrap"><table className="data"><thead><tr><th>Attribute</th>{ps.map((p) => <th key={p.id}>{p.id}</th>)}</tr></thead><tbody>{cells.map(([name, f]) => <tr key={name}><th scope="row">{name}</th>{ps.map((p, i) => <td key={p.id}>{f(p, i)}</td>)}</tr>)}</tbody></table></div>
    <h4>The decision, step by step</h4>
    <div className="table-wrap"><table className="data funnel"><tbody>{r.steps.map((s, k) => { const before = k ? r.steps[k - 1].left : ps.map((p) => p.id); return <tr key={s.name} className={r.decided === s.name ? 'decides' : before.length < 2 ? 'idle' : ''}><th scope="row">{k + 1}. {s.name}</th>{ps.map((p, i) => <td key={p.id} className={`mono ${before.includes(p.id) ? (s.left.includes(p.id) ? 'in' : 'out') : 'gone'}`}>{before.includes(p.id) ? s.values[i] : '–'}</td>)}</tr> })}</tbody></table></div>
    <p role="status">{!r.best ? 'No path is usable: no next hop can be reached.' : <>Best path: <b>{r.best}</b>{r.decided && <>, decided by <b>{r.decided}</b></>}.</>}</p>
    <p className="muted small">Common steps only. Manufacturers add their own, for example weight on Cisco devices, or prefer the older route before the router ID. MED is compared only between paths through the same neighbouring AS.</p>
  </div>
}

export function Rpki({ opts }: { opts: Opts }) {
  const [roa, setRoa] = useState(opts.roa ?? '203.0.112.0/23'), [max, setMax] = useState(+(opts.max ?? 23)), [as, setAs] = useState(64500), [prefix, setPrefix] = useState(opts.prefix ?? '203.0.113.0/24'), [origin, setOrigin] = useState(+(opts.origin ?? 64500)), v = validate([{ prefix: roa, max, as }], prefix, origin)
  const text = v.state === 'valid' ? 'Prefix, length and origin match the ROA.' : v.state === 'notfound' ? 'The ROA does not cover this prefix. Nothing is known about it.' : v.state === 'error' ? 'Write prefixes like 203.0.112.0/23. The max length must not be shorter than the prefix.' : v.why === 'length' ? 'The origin is right, but the prefix is longer than the max length.' : 'The ROA covers this prefix, but for another origin AS.'
  return <div>
    <div className="controls radio-inputs"><fieldset><legend>ROA of the owner</legend><label>Prefix<input value={roa} spellCheck={false} onChange={(e) => setRoa(e.target.value)} /></label><label>Max length<input type="number" min={0} max={32} value={max} onChange={(e) => setMax(num(e.target.value, 0, 32))} /></label><label>Origin AS<input type="number" value={as} onChange={(e) => setAs(+e.target.value)} /></label></fieldset>
      <fieldset><legend>Announcement in BGP</legend><label>Prefix<input value={prefix} spellCheck={false} onChange={(e) => setPrefix(e.target.value)} /></label><label>Last AS in the path<input type="number" value={origin} onChange={(e) => setOrigin(+e.target.value)} /></label></fieldset></div>
    <p role="status"><b className={`verdict ${v.state}`}>{{ valid: 'Valid', notfound: 'NotFound', invalid: 'Invalid', error: 'Incomplete' }[v.state]}</b> {text}</p>
  </div>
}

const ms = (x: number) => (x >= 1000 ? `${(x / 1000).toLocaleString('en-US', { maximumFractionDigits: 2 })} s` : `${Math.round(x)} ms`)
export function OutageFig({ opts }: { opts: Opts }) {
  const [o, setO] = useState<Outage>({ detect: (opts.detect as Outage['detect']) ?? 'hello', dead: +(opts.dead ?? 40), interval: +(opts.interval ?? 50), mult: 3, hops: 4, prefixes: +(opts.prefixes ?? 500), spare: opts.spare === 'on' }), r = outage(o), put = (x: Partial<Outage>) => setO({ ...o, ...x })
  return <div>
    <div className="controls radio-inputs"><label>How the failure is noticed<select value={o.detect} onChange={(e) => put({ detect: e.target.value as Outage['detect'] })}><option value="link">The interface goes down</option><option value="hello">Missing hellos</option><option value="bfd">BFD</option></select></label>
      {o.detect === 'hello' && <label>Dead interval in s<input type="number" min={1} max={120} value={o.dead} onChange={(e) => put({ dead: num(e.target.value, 1, 120) })} /></label>}
      {o.detect === 'bfd' && <><label>BFD interval in ms<input type="number" min={3} max={1000} value={o.interval} onChange={(e) => put({ interval: num(e.target.value, 3, 1000) })} /></label><label>Missing packets<input type="number" min={2} max={10} value={o.mult} onChange={(e) => put({ mult: num(e.target.value, 2, 10) })} /></label></>}
      <label>Prefixes to rewrite<input type="number" min={1} max={100000} value={o.prefixes} onChange={(e) => put({ prefixes: num(e.target.value, 1, 100000) })} /></label><label className="check"><input type="checkbox" checked={o.spare} onChange={(e) => put({ spare: e.target.checked })} />A spare path is calculated in advance</label></div>
    <div className="strip phases" aria-hidden="true">{r.phases.map(([n, v]) => <span key={n} className={n.toLowerCase()} style={{ flexGrow: v }} />)}</div>
    <div className="table-wrap"><table className="data"><tbody>{r.phases.map(([n, v]) => <tr key={n}><th scope="row"><i className={`dot ${n.toLowerCase()}`} />{n}</th><td className="mono">{ms(v)}</td></tr>)}<tr><th scope="row">Interruption</th><td className="mono"><b>{ms(r.total)}</b></td></tr><tr><th scope="row">Lost packets of a phone call (50 per second)</th><td className="mono">{r.lost}</td></tr></tbody></table></div>
    <p className="muted small">Example values: interface down 20 ms, 10 ms per router for passing on the news, 60 ms for the calculation, 0.2 ms per prefix. Real devices differ; the proportions are what matters.</p>
  </div>
}

export function Mtree({ opts }: { opts: Opts }) {
  const [kind, setKind] = useState<TreeKind>((opts.tree as TreeKind) ?? 'shared'), [hosts, setHosts] = useState((opts.receivers ?? 'R4,R5').split(',')), r = useMemo(() => mtree(kind, [...hosts].sort()), [kind, hosts]), dir = (e: Edge) => r.copies.get(`${e.a}>${e.b}`) ?? r.copies.get(`${e.b}>${e.a}`)
  return <div>
    <div className="controls"><label>Delivery<select value={kind} onChange={(e) => setKind(e.target.value as TreeKind)}><option value="unicast">One unicast stream per receiver</option><option value="shared">Shared tree through the rendezvous point</option><option value="source">Shortest-path tree from the source</option></select></label>
      <fieldset className="inline"><legend>Receivers behind</legend>{MCAST.hosts.map((h) => <label key={h} className="check"><input type="checkbox" checked={hosts.includes(h)} onChange={(e) => setHosts(e.target.checked ? [...hosts, h] : hosts.filter((x) => x !== h))} /><span translate="no">{h}</span></label>)}</fieldset></div>
    <Net g={MCAST} edges={MCAST.edges} label={`Path of the stream to ${[...hosts].sort().join(', ')}.`} node={(id) => (id === MCAST.source ? 'now' : hosts.includes(id) ? 'on' : kind === 'shared' && id === MCAST.rp ? 'maybe' : '')} link={(e) => (dir(e) ? 'on' : '')} tag={(e) => (dir(e) ? `${dir(e)}×` : '')}>
      <text className="note" x={110} y={188} textAnchor="middle">Source</text>{kind === 'shared' && <text className="note" x={254} y={220} textAnchor="end">RP</text>}</Net>
    <div className="table-wrap"><table className="data"><tbody><tr><th scope="row">Copies on all links together</th><td className="mono"><b>{r.total}</b></td></tr>{[...hosts].sort().map((h) => <tr key={h}><th scope="row">Links between the source and {h}</th><td className="mono">{r.length[h]}</td></tr>)}</tbody></table></div>
  </div>
}
