import { useState, type ReactNode } from 'react'
import { bundle, guard, PORT_COUNT, regions, send, spread, startLearner, STP_NETS, tree, type Guard, type GuardEvent, type HashKind, type MstConf, type Mode, type Role, type Sent } from '../../../shared/swtools.ts'

type Opts = Record<string, string>

export function StpMap({ opts }: { opts: Opts }) {
  const [id, setId] = useState(opts.map ?? 'campus'), [first, setFirst] = useState(opts.first ?? ''), [cut, setCut] = useState(''), net = STP_NETS[id], t = tree(net, first, cut)
  const at = new Map(net.sw.map(([s, x, y]) => [s, { x, y }])), role = (r: Role) => ({ root: <>root port</>, designated: <>designated</>, blocked: <>blocked</> })[r]
  const gone = (a: string, b: string) => `${a}–${b}` === cut, peers = (s: string) => net.links.flatMap(([a, b]) => (a === s ? [b] : b === s ? [a] : []))
  return <div>
    <div className="controls"><label>Network<select value={id} onChange={(e) => { setId(e.target.value); setFirst(''); setCut('') }}>{Object.entries(STP_NETS).map(([k, x]) => <option key={k} value={k}>{x.title}</option>)}</select></label>
      <label>Priority 4096 on<select value={first} onChange={(e) => setFirst(e.target.value)}><option value="">nobody, all 32768</option>{net.sw.map(([s]) => <option key={s}>{s}</option>)}</select></label>
      <label>Broken link<select value={cut} onChange={(e) => setCut(e.target.value)}><option value="">None</option>{net.links.map(([a, b]) => <option key={a + b}>{`${a}–${b}`}</option>)}</select></label></div>
    <div className="svg-scroll"><svg className="rnet stp" viewBox="0 0 800 262" role="img" aria-label={`Root: ${t.root}. Blocked ports: ${t.blocked.map((x) => x.join(' → ')).join(', ') || '–'}`}>
      {net.links.map(([a, b, c]) => { const p = at.get(a)!, q = at.get(b)!, off = gone(a, b), stop = t.blocked.find(([x, y]) => (x === a && y === b) || (x === b && y === a)), s = stop && at.get(stop[0])!, o = stop && at.get(stop[1])!, k = s && 64 / Math.hypot(o!.x - s.x, o!.y - s.y)
        return <g key={a + b} className={`rl ${off ? 'cut' : stop ? 'idle' : 'on'}`}><line x1={p.x} y1={p.y} x2={q.x} y2={q.y} />{!off && <text x={(p.x * 3 + q.x * 2) / 5} y={(p.y * 3 + q.y * 2) / 5 + 4} textAnchor="middle">{c}</text>}{s && <path className="stop" d="M-7-7L7 7M7-7L-7 7" transform={`translate(${s.x + (o!.x - s.x) * k!} ${s.y + (o!.y - s.y) * k!})`} />}</g> })}
      {net.sw.map(([s, x, y]) => <g key={s} className={`rn ${s === t.root ? 'now' : t.lost.includes(s) ? '' : 'on'}`}><rect x={x - 46} y={y - 19} width={92} height={38} rx={7} /><text x={x} y={y + 5} textAnchor="middle">{s}</text></g>)}
    </svg></div>
    <div className="table-wrap"><table className="data"><thead><tr><th>Switch</th><th>Cost to the root</th><th>Ports</th></tr></thead><tbody>{net.sw.map(([s]) => <tr key={s}><td>{s}{s === t.root && <b> (root)</b>}</td><td className="mono">{t.cost[s] ?? '–'}</td><td>{peers(s).filter((p) => t.role(s, p)).map((p) => { const r = t.role(s, p)!; return <span key={p} className="port-role"><span className="mono">{p}</span>: <span className={r === 'blocked' ? 'err' : r === 'root' ? 'ok-text' : ''}>{role(r)}</span></span> })}</td></tr>)}</tbody></table></div>
    {t.lost.length ? <p role="status" className="decision deny"><span>Part of the network is cut off. No spare link is left.</span></p>
      : <p role="status" className={`decision ${!first ? 'ask' : 'allow'}`}><span>{!first ? 'Nobody has chosen the root. The lowest MAC address has won.' : 'The root was chosen on purpose.'}</span> <span>{`${net.sw.length} switches, ${net.sw.length - 1} active links, ${t.blocked.length} blocked.`}</span></p>}
  </div>
}

export function MacLearn({ opts }: { opts: Opts }) {
  const [s, setS] = useState(startLearner()), [from, setFrom] = useState(opts.from ?? 'A'), [to, setTo] = useState(opts.to ?? 'C'), [log, setLog] = useState<Sent[]>([]), last = log.at(-1)
  const go = () => { const r = send(s, from, to); setS(r.next); setLog([...log, r.sent].slice(-8)) }, hosts = ['A', 'B', 'C', 'D']
  const said = (x: Sent) => x.to === 'all' ? <>Broadcast: to all ports except the one it came from.</> : x.how === 'flood' ? <>Unknown destination: flooded to all other ports.</> : x.how === 'same' ? <>The destination is behind the same port. The frame is discarded.</> : x.arrived ? <>Known: sent to one port only.</> : <>Sent to the old port. Nobody is there, and the sender learns nothing of it.</>
  return <div>
    <div className="controls radio-inputs"><label>From<select value={from} onChange={(e) => setFrom(e.target.value)}>{hosts.map((h) => <option key={h}>{h}</option>)}</select></label>
      <label>To<select value={to} onChange={(e) => setTo(e.target.value)}>{hosts.filter((h) => h !== from).map((h) => <option key={h}>{h}</option>)}<option value="all">everybody</option></select></label>
      <button className="btn primary" onClick={go} disabled={from === to}>Send a frame</button></div>
    <div className="cmd-row"><button className="btn small" onClick={() => setS({ ...s, at: { ...s.at, C: s.at.C === 3 ? 5 : 3 } })}>Plug C into another port</button><button className="btn small" onClick={() => setS({ ...s, table: {} })}>Wait five minutes</button><button className="btn ghost small" onClick={() => { setS(startLearner()); setLog([]) }}>Start again</button></div>
    <ol className="swports">{Array.from({ length: PORT_COUNT }, (_, i) => { const p = i + 1, h = hosts.find((x) => s.at[x] === p), in1 = last && log.length > 0 && s.at[last.from] === p; return <li key={p} className={last?.ports.includes(p) ? 'lit' : in1 ? 'src' : ''}><span className="mono small">{p}</span><b>{h ?? '–'}</b></li> })}</ol>
    <div className="table-wrap"><table className="data"><thead><tr><th>MAC address</th><th>Port</th></tr></thead><tbody>{Object.keys(s.table).length ? hosts.filter((h) => s.table[h]).map((h) => <tr key={h}><td className="mono">{h}</td><td className="mono">{s.table[h]}</td></tr>) : <tr><td colSpan={2} className="muted">The table is empty.</td></tr>}</tbody></table></div>
    <p role="status" className={`decision ${!last ? 'ask' : last.arrived ? (last.how === 'flood' ? 'ask' : 'allow') : 'deny'}`}><span>{last ? said(last) : <>Send the first frame and watch what the switch writes down.</>}</span></p>
  </div>
}

export function LagHash({ opts }: { opts: Opts }) {
  const [kind, setKind] = useState(opts.traffic ?? 'office'), [h, setH] = useState<HashKind>((opts.hash as HashKind) ?? 'mac'), [n, setN] = useState(+(opts.links ?? 4)), r = spread(kind, h, n)
  return <div>
    <div className="controls radio-inputs"><label>Traffic<select value={kind} onChange={(e) => setKind(e.target.value)}><option value="office">8 users, one server behind the router</option><option value="streams">Backup with 8 streams</option><option value="single">Backup with one stream</option></select></label>
      <label>Hash over<select value={h} onChange={(e) => setH(e.target.value as HashKind)}><option value="mac">MAC addresses</option><option value="ip">IP addresses</option><option value="port">IP addresses and ports</option></select></label>
      <label>Working cables<select value={n} onChange={(e) => setN(+e.target.value)}>{[1, 2, 3, 4].map((x) => <option key={x}>{x}</option>)}</select></label></div>
    {r.links.map((l, i) => <div key={i} className="race-row wide"><span>Cable {i + 1}</span><div className="lifebar plain"><i className={l.want > 1000 ? 'dep' : 'pre'} style={{ width: `${l.got / 10}%` }} /></div><b className="mono">{l.got}</b></div>)}
    <dl className="facts"><div><dt>Wanted</dt><dd className="mono">{r.want} Mbit/s</dd></div><div><dt>Reached</dt><dd className="mono">{r.total} Mbit/s</dd></div><div><dt>Conversations per cable</dt><dd className="mono">{r.links.map((l) => l.flows.length).join(' / ')}</dd></div></dl>
    <p className="muted small">Each cable carries 1000 Mbit/s. The hash is simplified (exclusive or, then the remainder); real switches mix the values more thoroughly, but the rule is the same: equal input, equal cable.</p>
  </div>
}

export function LacpPair({ opts }: { opts: Opts }) {
  const [a, setA] = useState<Mode>((opts.a as Mode) ?? 'passive'), [b, setB] = useState<Mode>((opts.b as Mode) ?? 'passive'), [wrong, setWrong] = useState(opts.wrong === 'on'), r = bundle(a, b, wrong)
  const pick = (v: Mode, set: (m: Mode) => void) => <select value={v} onChange={(e) => set(e.target.value as Mode)}><option value="active">active</option><option value="passive">passive</option><option value="on">on (without LACP)</option><option value="off">no bundle configured</option></select>
  return <div>
    <div className="controls radio-inputs"><label>Switch A{pick(a, setA)}</label><label>Switch B{pick(b, setB)}</label><label className="check"><input type="checkbox" checked={wrong} onChange={(e) => setWrong(e.target.checked)} />One cable leads to the wrong switch</label></div>
    <p role="status" className={`decision ${{ up: 'allow', partly: 'allow', unchecked: 'ask', single: 'ask', loop: 'deny' }[r]}`}>{r === 'up' ? <><b>The bundle is up.</b> <span>Both sides have spoken with each other and mean the same cables.</span></>
      : r === 'partly' ? <><b>The bundle is up with three cables.</b> <span>The partner behind the fourth one gives another name, so LACP leaves it out.</span></>
      : r === 'unchecked' ? <><b>The bundle is up, but nobody has checked it.</b> <span>It works as long as every cable is right.</span></>
      : r === 'single' ? <><b>No bundle.</b> <span>Four single links remain. Spanning Tree blocks three of them: safe, but slow.</span></>
      : <><b>Danger.</b> <span>One side treats the cables as one, the other side does not. Addresses jump between ports, and a loop can arise.</span></>}</p>
  </div>
}

export function MstRegion({ opts }: { opts: Opts }) {
  const ok: MstConf = { name: 'CAMPUS', rev: 3, map: 'all' }, [c, setC] = useState<MstConf[]>([ok, { ...ok, rev: opts.fault === 'rev' ? 4 : 3 }, { ...ok, map: opts.fault === 'map' ? 'gap' : 'all' }]), r = regions(c)
  const set = (i: number, x: Partial<MstConf>) => setC(c.map((y, k) => (k === i ? { ...y, ...x } : y)))
  return <div>
    <div className="table-wrap"><table className="data mst"><thead><tr><th>Switch</th><th>Region</th><th>Name</th><th>Revision</th><th>Instance 2</th></tr></thead><tbody>{c.map((x, i) => <tr key={i}><td>SW{i + 1}</td><td><b className="mono">{r.findIndex((g) => g.includes(i)) + 1}</b></td>
      <td><select className="mono" aria-label={`SW${i + 1}: name`} value={x.name} onChange={(e) => set(i, { name: e.target.value })}><option>CAMPUS</option><option>Campus</option></select></td>
      <td><select className="mono" aria-label={`SW${i + 1}: revision`} value={x.rev} onChange={(e) => set(i, { rev: +e.target.value })}><option>3</option><option>4</option></select></td>
      <td><select className="mono" aria-label={`SW${i + 1}: instance 2`} value={x.map} onChange={(e) => set(i, { map: e.target.value as 'all' })}><option value="all">20,40,60</option><option value="gap">20,40</option></select></td></tr>)}</tbody></table></div>
    <p role="status" className={`decision ${r.length === 1 ? 'allow' : 'deny'}`}><span>{r.length === 1 ? 'One region: both trees are calculated across all three switches, and both uplinks are used.' : 'Towards the other region only one common tree counts. All VLANs use the same link there, and nobody reports an error.'}</span></p>
  </div>
}

export function GuardChain({ opts }: { opts: Opts }) {
  const on = (k: string) => (opts.on ?? '').split(',').includes(k), [g, set] = useState<Guard>({ trust: on('trust'), snoop: on('snoop'), arp: on('arp'), src: on('src'), manual: on('manual') }), r = guard(g), bad = r.filter((x) => !x.good)
  const name = (e: GuardEvent) => ({ lease: <>The real DHCP server answers a PC</>, rogue: <>A home router offers addresses</>, pc: <>The PC works as usual</>, printer: <>The printer with a fixed address works</>, gateway: <>The gateway answers an ARP request</>, spoof: <>A laptop claims by ARP to be the gateway</>, forged: <>A laptop sends with the address of the PC</> })[e]
  const box = (k: keyof Guard, text: ReactNode) => <label className="check"><input type="checkbox" checked={g[k]} onChange={(e) => set({ ...g, [k]: e.target.checked })} />{text}</label>
  return <div>
    <div className="controls checks">{box('trust', <>Uplink is trusted</>)}{box('snoop', <>DHCP snooping</>)}{box('arp', <>ARP inspection</>)}{box('src', <>IP source guard</>)}{box('manual', <>Entry by hand for the printer</>)}</div>
    <div className="table-wrap"><table className="data"><thead><tr><th>What happens</th><th>The switch</th><th>Result</th></tr></thead><tbody>{r.map((x) => <tr key={x.id}><td>{name(x.id)}</td><td>{x.pass ? <>lets it through</> : <>discards it</>}</td><td><span className={x.good ? 'ok-text' : 'err'}>{x.good ? <>right</> : x.pass ? <>attack succeeds</> : <>outage</>}</span></td></tr>)}</tbody></table></div>
    <p role="status" className={`decision ${!bad.length ? 'allow' : bad.some((x) => !x.pass) ? 'deny' : 'ask'}`}><span>{!bad.length ? 'The chain is complete: attacks fail, and nobody else notices anything.' : bad.some((x) => !x.pass) ? 'The protection hits your own users. Something is missing in the chain.' : 'Everybody works, attackers included.'}</span></p>
  </div>
}
