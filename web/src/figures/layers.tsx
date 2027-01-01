import { useState, type ReactNode } from 'react'
import { average, CASES, CAUSES, hunt, left, probe, PROBES, TESTS, type Cause, type Probe, type Test, type Way } from '../../../shared/layertools.ts'

type Opts = Record<string, string>
export function ThreeWays({ opts }: { opts: Opts }) {
  const [fault, setF] = useState(Math.max(0, TESTS.indexOf((opts.fault ?? 'port') as Test))), [n, setN] = useState(0)
  const fo: Record<Test, string> = { link: 'Layer 1: cable broken', neighbour: 'Layer 2: wrong VLAN', ping: 'Layer 3: route missing', port: 'Layer 4: service stopped', cert: 'Layer 6: certificate expired', page: 'Layer 7: error in the program' }
  const te: Record<Test, ReactNode> = { link: <>1 Link light</>, neighbour: <>2 Neighbour answers ARP</>, ping: <>3 Ping to the server</>, port: <>4 Port open</>, cert: <>6 Certificate valid</>, page: <>7 Page loads</> }
  const ways: [Way, ReactNode][] = [['up', <>Bottom-up</>], ['down', <>Top-down</>], ['half', <>From the middle</>]], runs = ways.map(([w]) => hunt(w, fault)), max = Math.max(...runs.map((r) => r.length)), best = Math.min(...runs.map((r) => r.length))
  return <div>
    <div className="controls"><label>The fault<select value={TESTS[fault]} onChange={(e) => { setF(TESTS.indexOf(e.target.value as Test)); setN(0) }}>{TESTS.map((t) => <option key={t} value={t}>{fo[t]}</option>)}</select></label></div>
    <div className="cmd-row"><button type="button" className="btn primary" disabled={n >= max} onClick={() => setN(n + 1)}>Next test</button><button type="button" className="btn ghost" onClick={() => setN(0)}>Start again</button></div>
    <div className="ways">{ways.map(([w, name], i) => <section key={w}><h4>{name}</h4><ol>{runs[i].slice(0, n).map((x) => <li key={x.test} className={x.ok ? 'yes' : 'no'}><span>{te[x.test]}</span><b>{x.ok ? <>works</> : <>fails</>}</b></li>)}</ol>{n >= runs[i].length ? <p className="ok-text">{`Found after ${runs[i].length}`}</p> : <p className="muted">{n ? <>still searching</> : <>not started</>}</p>}</section>)}</div>
    {n >= max && <p role="status" className="decision allow"><span>{`The shortest way needed ${best}. Over all six faults the average is ${average('up').toFixed(1)} from below, ${average('down').toFixed(1)} from above and ${average('half').toFixed(1)} from the middle.`}</span></p>}
  </div>
}

export function Evidence({ opts }: { opts: Opts }) {
  const [i, setI] = useState(Math.max(0, +(opts.case ?? 1) - 1) % CASES.length), [done, setD] = useState<Probe[]>([]), [say, setSay] = useState<Cause | null>(null), c = CASES[i], open = left(c, done)
  const pn: Record<Probe, ReactNode> = { link: <>Look at the link light</>, arp: <>Look for the gateway in the ARP table</>, number: <>Ping the server by its address</>, name: <>Resolve the name</>, port: <>Test port 443 by address</>, page: <>Open the page</> }
  const res = (p: Probe, r: string): ReactNode => p === 'link' ? r === 'up' ? <>on</> : <>off</> : p === 'arp' ? r === 'ok' ? <>MAC address present</> : <>no entry</> : r === 'ok' ? <>answers</> : r === 'refused' ? <>refused at once</> : r === 'cert' ? <>certificate warning</> : r === '500' ? <>error 500</> : p === 'page' ? <>does not load</> : <>no answer</>
  const cn: Record<Cause, ReactNode> = { cable: <>1 Cable pulled out</>, vlan: <>2 Port in the wrong VLAN</>, gateway: <>3 Wrong gateway address</>, filter: <>4 Firewall discards port 443</>, stopped: <>4 Web service stopped</>, expired: <>6 Certificate expired</>, dns: <>7 Name service not reachable</>, broken: <>7 Error in the application</> }
  const go = (k: number) => { setI(k % CASES.length); setD([]); setSay(null) }
  return <div>
    <p className="case-says">{`Case ${i + 1}: “The page does not open.”`}</p>
    <div className="cmd-row">{PROBES.map((p) => <button type="button" key={p} className="btn small" disabled={done.includes(p) || !!say} onClick={() => setD([...done, p])}>{pn[p]}</button>)}</div>
    {done.length > 0 && <div className="table-wrap"><table className="data"><thead><tr><th>Test</th><th>Result</th></tr></thead><tbody>{done.map((p) => <tr key={p}><td>{pn[p]}</td><td><b>{res(p, probe(c, p))}</b></td></tr>)}</tbody></table></div>}
    <p className="muted">{`Causes that fit all the results: ${open.length} of ${CAUSES.length}. Choose the one you believe in:`}</p>
    <ul className="chips">{CAUSES.map((x) => <li key={x.id}><button type="button" className={`${say === x.id ? 'on' : ''} ${open.includes(x.id) ? '' : 'out'}`} disabled={!!say} onClick={() => setSay(x.id)}>{cn[x.id]}</button></li>)}</ul>
    {say && <><p role="status" className={`decision ${say === c && open.length === 1 ? 'allow' : say === c ? 'ask' : 'deny'}`}><span>{say === c ? open.length === 1 ? `Proven with ${done.length} tests.` : 'Right, but guessed: other causes would have fitted the results as well.' : open.includes(say) ? 'Possible, but not proven, and in this case wrong. One more test would have shown it.' : 'One of your own results already contradicts this.'}</span></p><p><button type="button" className="btn" onClick={() => go(i + 1)}>Next case</button></p></>}
  </div>
}
