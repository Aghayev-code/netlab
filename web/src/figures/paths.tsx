import { useState, type ReactNode } from 'react'
import { CASES, check, FIELDS, follow, IPS, LINKS, lookup, master, match, PC, reserve, SRV, TABLE, trace, validIp, vrf, VRF_TESTS, walk, type Field, type Gate, type Reserve, type Vrf } from '../../../shared/routetools.ts'

type Opts = Record<string, string>
const Check = ({ on, set, children }: { on: boolean; set: (v: boolean) => void; children: ReactNode }) => <label className="check"><input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} />{children}</label>

export function LongestMatch({ opts }: { opts: Opts }) {
  const [text, setText] = useState(opts.ip ?? '10.2.9.41'), [off, setOff] = useState<string[]>([]), table = TABLE.filter((e) => !off.includes(e.dest)), m = validIp(text) ? match(text, table) : null
  return <div>
    <div className="controls radio-inputs"><label>Destination<input className="mono" value={text} maxLength={15} inputMode="decimal" aria-invalid={!m} onChange={(e) => setText(e.target.value.trim())} /></label></div>
    <div className="cmd-row">{['10.2.9.40', '10.2.15.3', '10.2.16.1', '10.77.1.1', '8.8.8.8'].map((x) => <button key={x} className="btn small mono" onClick={() => setText(x)}>{x}</button>)}</div>
    {m ? <><div className="table-wrap"><table className="data lpm"><thead><tr><th>Route</th><th>Result</th><th>The first bits, compared</th></tr></thead><tbody>
      <tr><td className="mono">{text}</td><td /><td className="mono lbits">{m.bits}</td></tr>
      {TABLE.map((e) => { const r = m.rows.find((x) => x.dest === e.dest); return <tr key={e.dest} className={r && r === m.best ? 'best' : ''}><td><label className="check"><input type="checkbox" checked={!!r} onChange={() => setOff(r ? [...off, e.dest] : off.filter((x) => x !== e.dest))} /><span className="mono">{e.dest}</span></label></td>
        <td>{!r ? <span className="muted">removed</span> : r === m.best ? <b className="ok-text">wins</b> : r.hit ? <>matches</> : <span className="muted">no</span>}</td>
        <td className="mono lbits">{r && <><i className="eq">{r.bits.slice(0, r.same)}</i>{!r.hit && <i className="ne">{r.bits.slice(r.same, r.prefix)}</i>}<i className="rest">{'·'.repeat(32 - r.prefix)}</i></>}</td></tr> })}</tbody></table></div>
      <p role="status" className={`decision ${m.best ? 'allow' : 'deny'}`}><span>{m.best ? `${m.rows.filter((r) => r.hit).length} entries match. The longest one sends the packet out of ${m.best.via}.` : 'No entry matches. The router discards the packet and reports “network unreachable”.'}</span></p></>
      : <p className="warn">Enter four numbers from 0 to 255, separated by dots.</p>}
  </div>
}

export function WalkFill({ opts }: { opts: Opts }) {
  const [nat, setNat] = useState(opts.nat === 'on'), [reply, setReply] = useState(opts.dir === 'reply'), [i, setI] = useState(0), [got, setGot] = useState<Partial<Record<Field, string>>>({}), [shown, setShown] = useState(false), way = walk(nat, reply), s = way[i]
  const go = (f: () => void) => { f(); setGot({}); setShown(false) }, ports = ['H', 'R1 left', 'R1 right', 'R2 left', 'R2 right', 'R3 left', 'R3 right', 'S'], list: Record<Field, string[]> = { smac: ports, dmac: ports, sip: Object.values(IPS), dip: Object.values(IPS), ttl: ['128', '127', '126', '125', '64', '63', '62', '61'] }
  const name = { smac: <>Source MAC</>, dmac: <>Destination MAC</>, sip: <>Source IP</>, dip: <>Destination IP</>, ttl: <>TTL</> }, chain = reply ? ['S', 'R3', 'R2', 'R1', 'H'] : ['H', 'R1', 'R2', 'R3', 'S'], full = FIELDS.every((f) => got[f]), right = FIELDS.filter((f) => got[f] === s[f]).length
  return <div>
    <div className="controls"><label>Direction<select value={reply ? 'r' : 'q'} onChange={(e) => go(() => { setReply(e.target.value === 'r'); setI(0) })}><option value="q">Request, H to S</option><option value="r">Reply, S to H</option></select></label><Check on={nat} set={(v) => go(() => setNat(v))}>R1 translates addresses (NAT)</Check></div>
    <ol className="chain">{chain.map((n, k) => <li key={n} className={k === i || k === i + 1 ? 'on' : ''}>{n}</li>)}</ol>
    <p>{`Section ${i + 1} of 4: ${chain[i]} → ${chain[i + 1]}. What does the packet look like here?`}</p>
    <div className="fill">{FIELDS.map((f) => <label key={f}>{name[f]}<select className={`mono ${shown && got[f] ? (got[f] === s[f] ? 'good' : 'bad') : ''}`} value={got[f] ?? ''} onChange={(e) => { setGot({ ...got, [f]: e.target.value }); setShown(false) }}><option value="">…</option>{list[f].map((x) => <option key={x} value={x}>{x}</option>)}</select></label>)}</div>
    <div className="cmd-row"><button className="btn primary" disabled={!full} onClick={() => setShown(true)}>Check</button><button className="btn" disabled={i === 3 || !(shown && right === 5)} onClick={() => go(() => setI(i + 1))}>Next section</button><button className="btn ghost" onClick={() => { setGot(s); setShown(true) }}>Show the answer</button></div>
    <p role="status" className={`decision ${!shown ? 'ask' : right === 5 ? 'allow' : 'deny'}`}><span>{!shown ? 'H has the address 10.1.1.10 and starts with TTL 64, S has 198.51.100.7 and starts with 128. R1 is 203.0.113.9 on the outside. “Left” is the side towards H.' : right === 5 ? 'All five fields are right.' : `${right} of 5 fields are right. IP addresses say where to, MAC addresses say who is next.`}</span></p>
  </div>
}

export function GateShare({ opts }: { opts: Opts }) {
  const first: Gate = { p1: 110, p2: 100, dec: +(opts.dec ?? 30), preempt: opts.preempt !== 'off', on1: true, up1: true, on2: true }, [g, setG] = useState(first), [was, setWas] = useState<'R1' | 'R2' | null>('R1'), m = master(g, was)
  const set = (x: Partial<Gate>) => { const next = { ...g, ...x }; setWas(master(next, m.master).master); setG(next) }, box = (id: 'R1' | 'R2', on: boolean, prio: number) => <div className={`gate ${!on ? 'off' : m.master === id ? 'lead' : ''}`}><b>{id}</b><span className="mono">{on ? prio : '–'}</span><span>{!on ? <>switched off</> : m.master === id ? <>master</> : <>backup</>}</span></div>
  return <div>
    <div className="gates">{box('R1', g.on1, m.prio1)}<div className="vip"><span className="mono">10.0.0.1</span><span className="mono small muted">00:00:5e:00:01:01</span></div>{box('R2', g.on2, m.prio2)}</div>
    <div className="controls checks"><Check on={g.on1} set={(v) => set({ on1: v })}>R1 is running</Check><Check on={g.up1} set={(v) => set({ up1: v })}>Uplink of R1 works</Check><Check on={g.on2} set={(v) => set({ on2: v })}>R2 is running</Check><Check on={g.preempt} set={(v) => set({ preempt: v })}>Pre-emption</Check></div>
    <div className="controls radio-inputs"><label>Priority R1<select value={g.p1} onChange={(e) => set({ p1: +e.target.value })}>{[90, 100, 110, 120, 150].map((x) => <option key={x}>{x}</option>)}</select></label><label>Priority R2<select value={g.p2} onChange={(e) => set({ p2: +e.target.value })}>{[90, 100, 110, 120].map((x) => <option key={x}>{x}</option>)}</select></label><label>Decrement<select value={g.dec} onChange={(e) => set({ dec: +e.target.value })}>{[0, 5, 10, 30, 60].map((x) => <option key={x}>{x}</option>)}</select></label></div>
    <p role="status" className={`decision ${m.works ? 'allow' : 'deny'}`}><span>{!m.master ? 'Nobody answers for 10.0.0.1. The PCs have no gateway.' : m.works ? `${m.master} answers for 10.0.0.1, and its way out works.` : 'R1 is still master but has no way out. All packets are lost, although R2 would be fine.'}</span></p>
  </div>
}

export function VrfBox({ opts }: { opts: Opts }) {
  const on = (k: string) => (opts.on ?? '').split(',').includes(k), [v, setV] = useState<Vrf>({ split: on('split'), leak: on('leak'), nat: on('nat') }), r = vrf(v)
  const text = { second: <>Both interfaces may have the address 10.1.0.1</>, own: <>A reaches its own gateway</>, other: <>A reaches a PC of customer B</>, plain: <><code>ping 10.1.0.50</code> on the router finds the PC of A</>, time: <>A question from A reaches the time server</>, answer: <>The time server’s answer finds its way to A</> }
  return <div>
    <div className="controls checks"><Check on={v.split} set={(x) => setV({ ...v, split: x })}>One VRF per customer</Check><Check on={v.leak} set={(x) => setV({ ...v, leak: x })}>Route to the time server in both VRFs</Check><Check on={v.nat} set={(x) => setV({ ...v, nat: x })}>Each customer gets its own address by NAT</Check></div>
    <div className="table-wrap"><table className="data"><thead><tr><th>What is tried</th><th>Result</th></tr></thead><tbody>{VRF_TESTS.map((t) => <tr key={t}><td>{text[t]}</td><td>{r[t] ? <span className="ok-text">works</span> : <span className={t === 'other' ? 'muted' : 'err'}>does not work</span>}</td></tr>)}</tbody></table></div>
    <p role="status" className={`decision ${v.split && r.answer ? 'allow' : 'ask'}`}><span>{!v.split ? 'Only one customer can be connected: the router refuses the second interface because of the overlap.' : r.answer ? 'Both customers are separate, and both can use the time server.' : v.leak ? 'The question arrives, but there are two networks 10.1.0.0/24. The server’s answer has no unique destination.' : 'Both customers work, and neither has a way to anything outside its table.'}</span></p>
  </div>
}

export function FloatRoute({ opts }: { opts: Opts }) {
  const [r, setR] = useState<Reserve>({ main: opts.main === 'ospf' ? 'ospf' : 'static', distance: +(opts.distance ?? 1), fail: 'none', track: false, both: false }), x = reserve(r)
  return <div>
    <div className="controls"><label>Main route<select value={r.main} onChange={(e) => setR({ ...r, main: e.target.value as 'ospf' })}><option value="static">static, distance 1</option><option value="ospf">OSPF, distance 110</option></select></label>
      <label>Distance of the reserve<select value={r.distance} onChange={(e) => setR({ ...r, distance: +e.target.value })}>{[1, 10, 100, 200].map((d) => <option key={d}>{d}</option>)}</select></label>
      <label>Failure<select value={r.fail} onChange={(e) => setR({ ...r, fail: e.target.value as 'near' })}><option value="none">None</option><option value="near">The link at the router</option><option value="far">Two stations further on</option></select></label></div>
    <div className="controls checks"><Check on={r.track} set={(v) => setR({ ...r, track: v })}>The main route is tracked</Check><Check on={r.both} set={(v) => setR({ ...r, both: v })}>The other side has a reserve as well</Check></div>
    <dl className="facts"><div><dt>In the table</dt><dd>{x.uses === 'main' ? <>main route</> : x.uses === 'reserve' ? <>reserve</> : <>both</>}</dd></div><div><dt>Connection</dt><dd className={x.works ? 'ok-text' : 'err'}>{x.works ? <>works</> : <>interrupted</>}</dd></div></dl>
    <p role="status" className={`decision ${!x.works ? 'deny' : x.why === 'ok' ? 'allow' : 'ask'}`}><span>{{ ok: r.fail === 'none' ? 'The reserve waits invisibly. That is how it should be.' : 'The reserve has taken over in both directions.', early: 'The reserve has pushed the main route aside. The expensive line is in use all the time.', shared: 'Both have the same distance, so half of the traffic runs over the reserve, every day.', blind: 'The router still trusts the dead way. Its own link is up, so it notices nothing.', oneway: 'Requests go out over the reserve. The other side keeps sending its answers to the dead line.' }[x.why]}</span></p>
  </div>
}

export function BothEnds({ opts }: { opts: Opts }) {
  const [id, setId] = useState(opts.case ?? 'A'), [seen, setSeen] = useState<string[]>([]), [open, setOpen] = useState(false), c = CASES.find((x) => x.id === id)!, r = check(c.tab), line = (n: string, ip: string) => { const x = lookup(c.tab, n, ip); return !x ? <span className="err">nothing</span> : <>{x[0]} {x[1] ? `via ${x[1]}` : <>connected</>}</> }
  const names: Record<string, string> = { '*': '* * *', SRV }, hop = (x: string) => names[x] ?? x
  return <div>
    <div className="controls"><label>Case<select value={id} onChange={(e) => { setId(e.target.value); setSeen([]); setOpen(false) }}>{CASES.map((x) => <option key={x.id}>{x.id}</option>)}</select></label></div>
    <ol className="chain">{['PC', 'R1', 'R2', 'R3', 'SRV'].map((n) => <li key={n} className={seen.includes(n) ? 'on' : ''}>{n}</li>)}</ol>
    <pre className="code mono">{`PC> ping ${SRV}\n${r.ping ? `Reply from ${SRV}` : r.there.end === 'loop' ? 'TTL expired in transit' : trace(c.tab).at(-1)!.endsWith('!N') ? 'Destination net unreachable' : 'Request timed out'}\n\nPC> traceroute ${SRV}\n${trace(c.tab).map((h, k) => ` ${k + 1}  ${hop(h)}`).join('\n')}`}</pre>
    <div className="cmd-row">{['R1', 'R2', 'R3'].map((n) => <button key={n} className="btn small" disabled={seen.includes(n)} onClick={() => setSeen([...seen, n])}>{`Ask ${n}`}</button>)}<button className="btn ghost small" disabled={!seen.length} onClick={() => setOpen(true)}>Show the cause</button></div>
    {seen.length > 0 && <div className="table-wrap"><table className="data"><thead><tr><th>Router</th><th>To the server {SRV}</th><th>Back to the PC {PC}</th></tr></thead><tbody>{Object.keys(LINKS).filter((n) => seen.includes(n)).map((n) => <tr key={n}><td>{n}</td><td className="mono small">{line(n, SRV)}</td><td className="mono small">{line(n, PC)}</td></tr>)}</tbody></table></div>}
    {open && <p role="status" className={`decision ${r.ping ? 'allow' : 'deny'}`}><span>{{ none: 'No fault: every router knows both directions.', noroute: 'R2 has no route to the server. It says so itself with !N.', loop: 'R2 has only a default route, and it points back to R1. The two pass the packet to each other.', noreturn: 'The server has received everything. R3 does not know the way back to the PC.', nexthop: 'R1 has a route in its configuration, but via 10.0.21.2 instead of 10.0.12.2. An unreachable next hop keeps it out of the table.', special: 'The /24 on R2 is right, but a forgotten /32 to Null0 is more specific.' }[c.fault]}</span></p>}
    {follow(c.tab, 'R1', SRV).end === 'loop' && open && <p className="muted small">A real traceroute would go on like this up to hop 30.</p>}
  </div>
}
