import { useState, type ReactNode } from 'react'
import { NAT_CASES, natCase, punch, type Box, type Filtering, type Mapping, type NatCase } from '../../../shared/nattools.ts'

type Opts = Record<string, string>
export function NatSides({ opts }: { opts: Opts }) {
  const [c, setC] = useState<NatCase>(NAT_CASES.includes(opts.case as NatCase) ? opts.case as NatCase : 'surf'), [n, setN] = useState(0), r = natCase(c), now = r.passes[n], end = n === r.passes.length - 1
  const name: Record<NatCase, ReactNode> = { surf: <>One PC opens a page</>, clash: <>Two PCs, the same source port</>, stranger: <>A stranger knocks</>, publish: <>A visitor to the published server</>, list: <>The subnet is missing in the NAT list</>, hairpin: <>From inside to the public address</>, hairfix: <>The same with source translation</> }
  const why: Record<NatCase, string> = { surf: 'Going out, the source changes, coming back, the destination. One entry serves both directions.', clash: 'Port 50000 was already taken outside. The second PC received 1024, and each reply finds its way by the port alone.', stranger: 'No entry, no rule: the packet ends at the router. Inside, there is nothing to be seen of it.', publish: 'The rule works before any entry exists. In the reply, the router puts the public address in front again.', list: 'The packet leaves with its private source. Nobody on the Internet can answer it: outside you see requests, never a reply.', hairpin: 'The server answers the PC directly, past the router. The PC expected a reply from 203.0.113.2 and refuses this one.', hairfix: 'The server sees the router as the visitor and answers it. So the router can undo both translations.' }
  return <div>
    <div className="controls"><label>Case<select value={c} onChange={(e) => { setC(e.target.value as NatCase); setN(0) }}>{NAT_CASES.map((k) => <option key={k} value={k}>{name[k]}</option>)}</select></label></div>
    <div className="table-wrap"><table className="data"><thead><tr><th><span>Arrives at the router</span></th><th><span>Leaves the router</span></th></tr></thead><tbody>{r.passes.slice(0, n + 1).map((p, i) => <tr key={i} className={i === n ? 'cur' : ''}>
      <td><div className="small muted">{p.bypass ? <>inside, past the router</> : p.on === 'in' ? <>inside</> : <>outside</>}</div><span className="mono">{p.arrives}</span></td>
      <td>{p.leaves ? <><div className="small muted">{p.to === 'in' ? <>inside</> : <>outside</>}</div><span className="mono">{p.leaves}</span></> : p.bypass ? <span>does not touch it</span> : <span>dropped</span>}</td></tr>)}</tbody></table></div>
    <h4>Translation table</h4>
    {now.table.length ? <div className="table-wrap"><table className="data"><thead><tr><th><span>Internal host</span></th><th><span>Translated to</span></th><th><span>Partner</span></th></tr></thead><tbody>{now.table.map((e, i) => <tr key={i} className="mono"><td>{e.inner}</td><td>{e.outer}</td><td>{e.peer}</td></tr>)}</tbody></table></div> : <p className="muted">empty</p>}
    {end && <p role="status" className={`decision ${r.works ? 'allow' : 'deny'}`}><span>{why[c]}</span></p>}
    <div className="cmd-row"><button type="button" className="btn primary" disabled={end} onClick={() => setN(n + 1)}>Next step</button><button type="button" className="btn ghost" disabled={!n} onClick={() => setN(0)}>Start again</button></div>
  </div>
}

export function NatPunch({ opts }: { opts: Opts }) {
  const start = (s: string | undefined): Box => { const [m, f] = (s ?? 'same-port').split('-'); return { map: m === 'each' ? 'each' : 'same', filter: f === 'any' || f === 'host' ? f : 'port' } }
  const [a, setA] = useState(start(opts.a)), [b, setB] = useState(start(opts.b)), r = punch([a, b])
  const box = (who: ReactNode, x: Box, set: (b: Box) => void) => <fieldset><legend>{who}</legend>
    <label><span>Outside port</span><select value={x.map} onChange={(e) => set({ ...x, map: e.target.value as Mapping })}><option value="same">the same for every destination</option><option value="each">a new one for each destination</option></select></label>
    <label><span>Who may come in</span><select value={x.filter} onChange={(e) => set({ ...x, filter: e.target.value as Filtering })}><option value="any">everybody</option><option value="host">addresses I have sent to</option><option value="port">address and port I have sent to</option></select></label>
  </fieldset>
  return <div>
    <div className="natboxes">{box(<>Anna’s router</>, a, setA)}{box(<>Ben’s router</>, b, setB)}</div>
    <dl className="facts natfacts"><div><dt><span>The STUN server sees Anna as</span></dt><dd className="mono">{r.seen[0]}</dd></div><div><dt><span>The STUN server sees Ben as</span></dt><dd className="mono">{r.seen[1]}</dd></div></dl>
    <div className="table-wrap"><table className="data"><thead><tr><th>Sender</th><th>Packet</th><th><span>At the other router</span></th></tr></thead><tbody>{r.tries.map((t, i) => <tr key={i}><td>{t.from ? <>Ben</> : <>Anna</>}</td><td><span className="mono">{t.src} → {t.dst}</span></td><td className={t.passed ? 'pass' : 'fail'}>{t.passed ? <>let in</> : <>dropped</>}</td></tr>)}</tbody></table></div>
    <p role="status" className={`decision ${r.direct ? 'allow' : 'deny'}`}><span>{r.direct ? 'The direct path works. Voice and picture do not touch any server.' : 'No direct path. ICE falls back on the TURN relay: it works, but every packet takes the detour.'}</span></p>
  </div>
}
