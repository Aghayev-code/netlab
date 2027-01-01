import { useState, type ReactNode } from 'react'
import { clock, life, LOG_CASES, LOG_CAUSES, RELAY_FAULTS, relayPath, type Hop, type LogCause, type RelayFault } from '../../../shared/dhcptools.ts'

type Opts = Record<string, string>
const LEASES = [60, 480, 1440, 11520]
export function LeaseLine({ opts }: { opts: Opts }) {
  const [lease, setLease] = useState(LEASES.includes(+(opts.lease ?? 0)) ? +opts.lease : 480), [down, setDown] = useState(+(opts.down ?? 40)), [len, setLen] = useState(+(opts.len ?? 30))
  const from = lease * down / 100, to = len >= 100 ? lease * 9 : from + lease * len / 100, r = life(lease, from, to), x = (m: number) => 10 + 620 * Math.min(m, lease) / lease
  const name: Record<number, ReactNode> = { 60: <>1 hour</>, 480: <>8 hours</>, 1440: <>24 hours</>, 11520: <>8 days</> }
  return <div>
    <div className="controls">
      <label><span>Lease time</span><select value={lease} onChange={(e) => setLease(+e.target.value)}>{LEASES.map((l) => <option key={l} value={l}>{name[l]}</option>)}</select></label>
      <label><span>The server fails after</span><input type="range" min="0" max="95" step="5" value={down} onChange={(e) => setDown(+e.target.value)} /><span className="mono">{clock(from)}</span></label>
      <label><span>Length of the outage</span><input type="range" min="5" max="100" step="5" value={len} onChange={(e) => setLen(+e.target.value)} />{len >= 100 ? <span>does not come back</span> : <span className="mono">{clock(to - from)}</span>}</label>
    </div>
    <div className="topo-scroll"><svg viewBox="0 0 640 120" className="leaseline" role="img" aria-label="Lease as a line with T1, T2 and the outage">
      <rect x={x(from)} y="22" width={Math.max(2, x(to) - x(from))} height="52" className="gap" />
      <rect x="10" y="42" width={x(r.t1) - 10} height="14" className="s1" /><rect x={x(r.t1)} y="42" width={x(r.t2) - x(r.t1)} height="14" className="s2" /><rect x={x(r.t2)} y="42" width={630 - x(r.t2)} height="14" className="s3" />
      {r.asks.map((a) => <circle key={a.at} cx={x(a.at)} cy="49" r="6" className={a.ok ? 'ok' : 'no'} />)}
      <g className="mono"><text x="10" y="94">0:00</text><text x={x(r.t1)} y="94" textAnchor="middle">T1 {clock(r.t1)}</text><text x={x(r.t2)} y="94" textAnchor="middle">T2 {clock(r.t2)}</text><text x="630" y="114" textAnchor="end">{clock(lease)}</text></g>
    </svg></div>
    <p className={`decision ${r.lost ? 'deny' : r.asks.length > 1 ? 'ask' : 'allow'}`} role="status"><span>{r.lost ? 'The lease ends before anyone answers. At this moment the client drops the address, and every connection breaks off.' : r.asks.length > 1 ? 'The client had to ask several times, but its user has noticed nothing.' : 'The first question at T1 is answered. The full lease time starts again.'}</span></p>
    <div className="table-wrap"><table className="data"><thead><tr><th>Time</th><th>Whom does it ask?</th><th>Result</th></tr></thead><tbody>{r.asks.slice(0, 5).map((a) => <tr key={a.at}><td className="mono">{clock(a.at)}</td><td>{a.how === 'own' ? <>its own server, unicast</> : <>all servers, broadcast</>}</td><td>{a.ok ? <>answer</> : <>silence</>}</td></tr>)}{r.asks.length > 5 && <tr><td colSpan={3} className="muted">Further attempts follow at ever shorter intervals.</td></tr>}</tbody></table></div>
  </div>
}

export function RelayPath({ opts }: { opts: Opts }) {
  const [f, setF] = useState<RelayFault>((opts.fault as RelayFault) ?? 'none'), [n, setN] = useState(0), r = relayPath(f), now = r.hops[n], end = n === r.hops.length - 1
  const place: Record<Hop['at'], ReactNode> = { client: <>Client, VLAN 20</>, 'router-in': <>Router, side of VLAN 20</>, 'router-out': <>Router, side of the server</>, server: <>Server</>, 'server-out': <>Server, reply</>, back: <>Router, reply arrives</>, done: <>VLAN 20, reply</> }
  const say: Record<Hop['at'], string> = { client: 'The client has no address and calls to everyone in its own network.', 'router-in': 'The router hears the broadcast. Without a relay, its way ends here.', 'router-out': 'The relay writes its address in VLAN 20 into giaddr and sends the message to the helper address by unicast.', server: 'The server looks for the scope in which giaddr lies.', 'server-out': 'The offer goes to giaddr, not to the client and not to the nearest router interface.', back: 'The relay recognises its own address in giaddr and so the right VLAN.', done: 'The offer reaches the client. Request and ACK take the same way.' }
  const why: Record<RelayFault, string> = { none: 'Complete. All three capture points show the exchange.', norelay: 'End at the router: no helper address on the interface of VLAN 20. A capture on the server shows nothing.', helper: 'End: the helper address is wrong. The router sends to 10.0.99.6, where nobody is listening. The server sees nothing, its log stays empty.', scope: 'End in the server: it has no scope for 10.0.20.0/24. The capture shows the Discover, the log names the reason.', full: 'End in the server: the pool is empty. In the capture it looks exactly like a missing scope. Only the log tells them apart.', back: 'End on the way back: the server has no way to 10.0.20.1. Its log reports an offer, the client has received nothing.' }
  const yes = (b: boolean) => b ? <>visible</> : <>nothing</>
  return <div>
    <div className="controls"><label>Fault<select value={f} onChange={(e) => { setF(e.target.value as RelayFault); setN(0) }}><option value={RELAY_FAULTS[0]}>No fault</option><option value="norelay">No relay on the router</option><option value="helper">Wrong helper address</option><option value="scope">No scope for the subnet</option><option value="full">Pool exhausted</option><option value="back">No way back to giaddr</option></select></label></div>
    <div className="table-wrap"><table className="data"><thead><tr><th>Place</th><th>Message</th><th>Source</th><th>Destination</th><th className="mono">giaddr</th></tr></thead><tbody>{r.hops.slice(0, n + 1).map((h) => <tr key={h.at} className={h === now ? 'cur' : ''}><td>{place[h.at]}</td><td className="mono" translate="no">{h.what}</td><td className="mono">{h.src}</td><td className="mono">{h.dst}</td><td className="mono">{h.giaddr}</td></tr>)}</tbody></table></div>
    <p className="case-says">{say[now.at]}</p>
    {end && <p role="status" className={`decision ${f === 'none' ? 'allow' : 'deny'}`}><span>{why[f]}</span></p>}
    {end && <dl className="facts"><div><dt>Capture at the client</dt><dd>{yes(r.seen[0])}</dd></div><div><dt>Capture behind the router</dt><dd>{yes(r.seen[1])}</dd></div><div><dt>Capture at the server</dt><dd>{yes(r.seen[2])}</dd></div></dl>}
    <div className="cmd-row"><button type="button" className="btn primary" disabled={end} onClick={() => setN(n + 1)}>Next step</button><button type="button" className="btn ghost" disabled={!n} onClick={() => setN(0)}>Start again</button></div>
  </div>
}

export function LogBeside(_: { opts: Opts }) {
  const [i, setI] = useState(0), [pick, setPick] = useState<LogCause | null>(null), c = LOG_CASES[i], go = (k: number) => { setI(k); setPick(null) }
  const label: Record<LogCause, ReactNode> = { fine: <>Everything is in order</>, scope: <>No scope for this subnet</>, full: <>Pool exhausted</>, busy: <>Address already in use</>, moved: <>Client comes from another network</>, path: <>Nothing reaches the server</> }
  const why: Record<LogCause, string> = { fine: 'Two lines, four messages. The address .60 lies outside the pool: it is a reservation.', scope: 'The server received the question but does not feel responsible. It knows no subnet for the relay.', full: 'The subnet is known, but no address is left. On the wire this looks the same as a missing scope.', busy: 'The client checked the address by ARP, got an answer and returned it. The server blocks it for a day and gives the next one.', moved: 'The client asks for its old address. The server refuses at once, and a few milliseconds later the client has a new one.', path: 'Empty log and empty capture: the fault lies before the server. Look at relay, helper address and VLAN.' }
  return <div>
    <div className="chips" role="group" aria-label="Case">{LOG_CASES.map((x, k) => <button key={x.id} type="button" className={`chip ${k === i ? 'on' : ''}`} aria-pressed={k === i} onClick={() => go(k)}>{x.id}</button>)}</div>
    <h4>Log of the server</h4><pre className="out logwrap" translate="no">{c.log.length ? c.log.join('\n') : '–'}</pre>
    <h4>Capture on the server, UDP 67 and 68</h4><pre className="out logwrap" translate="no">{c.wire.length ? c.wire.join('\n') : '–'}</pre>
    <p className="small">What has happened?</p>
    <div className="cmd-row">{LOG_CAUSES.map((k) => <button key={k} type="button" className="btn" aria-pressed={pick === k} onClick={() => setPick(k)}>{label[k]}</button>)}</div>
    {pick && <p role="status" className={`decision ${pick === c.cause ? 'allow' : 'deny'}`}><span>{pick === c.cause ? why[c.cause] : 'That would look different. Which line of the log or which message contradicts it?'}</span></p>}
  </div>
}
