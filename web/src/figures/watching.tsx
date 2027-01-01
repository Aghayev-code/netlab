import { useMemo, useState, type ReactNode } from 'react'
import { budget, COUNTERS, culprit, FAULTS, HOSTCASES, judge, mix, notices, PLACES, segments, STATIONS, TESTS, watch, type Fault, type Place, type Slow, type Station, type TestKind } from '../../../shared/montools.ts'

type Opts = Record<string, string>
const Fact = ({ name, children }: { name: ReactNode; children: ReactNode }) => <div><dt>{name}</dt><dd className="mono">{children}</dd></div>
const Range = ({ label, show, ...p }: { label: ReactNode; show: ReactNode; min: number; max: number; step: number; value: number; set: (v: number) => void }) => <label>{label}<span className="range"><input type="range" min={p.min} max={p.max} step={p.step} value={p.value} onChange={(e) => p.set(+e.target.value)} /><b className="mono">{show}</b></span></label>
const time = (s: number) => (s < 90 ? `${Math.round(s)} s` : s < 5400 ? `${(s / 60).toFixed(s % 60 ? 1 : 0)} min` : s < 172800 ? `${(s / 3600).toFixed(1)} h` : `${(s / 86400).toFixed(0)} d`)

export function LatencyMix({ opts }: { opts: Opts }) {
  const [slow, setS] = useState(+(opts.slow ?? 8)), [n, setN] = useState(+(opts.page ?? 20)), m = mix(slow, 50, 2000, n)
  const x = (ms: number) => 20 + (ms / 2100) * 720
  return <div>
    <div className="controls"><Range label="Slow requests (2,000 ms instead of 50)" show={`${slow} %`} min={0} max={20} step={1} value={slow} set={setS} /><label>Requests for one page<select value={n} onChange={(e) => setN(+e.target.value)}>{[1, 5, 20, 50].map((k) => <option key={k} value={k}>{k}</option>)}</select></label></div>
    <div className="crowd" role="img" aria-label="One hundred requests, the slow ones marked">{Array.from({ length: 100 }, (_, i) => <i key={i} className={(i * 37) % 100 < slow ? 'slow' : ''} />)}</div>
    <div className="topo-scroll"><svg className="scale" viewBox="0 0 760 74" role="img" aria-label="Mean and percentiles on a time axis"><line x1={20} x2={740} y1={40} y2={40} />{[0, 500, 1000, 1500, 2000].map((q) => <text key={q} x={x(q)} y={66} textAnchor="middle">{`${q} ms`}</text>)}
      <circle className="fast" cx={x(50)} cy={40} r={4 + (100 - slow) / 9} />{slow > 0 && <circle className="late" cx={x(2000)} cy={40} r={4 + slow / 3} />}<path className="mean" d={`M${x(m.mean)} 22v36`} /><text className="num" x={x(m.mean) + 6} y={18}>{`⌀ ${m.mean.toFixed(0)}`}</text></svg></div>
    <dl className="facts"><Fact name="Mean">{`${m.mean.toFixed(0)} ms`}</Fact><Fact name="Median">{`${m.median} ms`}</Fact><Fact name="95th percentile">{`${m.p95} ms`}</Fact><Fact name="99th percentile">{`${m.p99} ms`}</Fact><Fact name="Pages with at least one slow request">{`${(m.pages * 100).toFixed(0)} %`}</Fact></dl>
    <p role="status" className={`decision ${slow === 0 ? 'allow' : m.p95 > 1000 ? 'deny' : 'ask'}`}><span>{slow === 0 ? 'All requests are equally fast. Only now does the mean describe a real request.' : m.p95 > 1000 ? 'Not one request took as long as the mean says. The 95th percentile shows the trouble, the median hides it.' : 'The 95th percentile still looks fine here. Only the 99th sees these few, and with many requests per page most visitors meet one of them.'}</span></p>
  </div>
}

export function WatchGap({ opts }: { opts: Opts }) {
  const [every, setE] = useState(+(opts.every ?? 60)), [fails, setF] = useState(+(opts.fails ?? 3)), [lasts, setL] = useState(+(opts.lasts ?? 120)), [off, setO] = useState(0.5)
  const w = watch(every, fails, lasts, Math.max(1, Math.round(off * every) - 1)), x = (s: number) => 20 + (s / 600) * 720
  return <div>
    <div className="controls"><label>Test every<select value={every} onChange={(e) => setE(+e.target.value)}>{[10, 30, 60, 300].map((k) => <option key={k} value={k}>{time(k)}</option>)}</select></label><label>Alarm after failed tests in a row<select value={fails} onChange={(e) => setF(+e.target.value)}>{[1, 2, 3].map((k) => <option key={k} value={k}>{k}</option>)}</select></label>
      <label>The fault lasts<select value={lasts} onChange={(e) => setL(+e.target.value)}>{[20, 60, 120, 240, 400].map((k) => <option key={k} value={k}>{time(k)}</option>)}</select></label><Range label="Begins between two tests" show={time(Math.max(1, Math.round(off * every) - 1))} min={0} max={1} step={0.1} value={off} set={setO} /></div>
    <div className="topo-scroll"><svg className="watchline" viewBox="0 0 760 92" role="img" aria-label="Tests on a time line, the outage shaded"><rect x={x(w.from)} y={14} width={Math.max(2, x(Math.min(600, w.to)) - x(w.from))} height={44} /><line x1={20} x2={740} y1={36} y2={36} />
      {w.tests.map((t) => <circle key={t.at} className={t.ok ? 'ok' : 'bad'} cx={x(t.at)} cy={36} r={every < 30 ? 3.5 : 6} />)}{w.alarm !== null && <><path className="bell" d={`M${x(w.alarm)} 4v64`} /><text className="num" x={x(w.alarm)} y={86} textAnchor="middle">{`${time(w.alarm - w.from)}`}</text></>}{[0, 600].map((t) => <text key={t} x={x(t)} y={86} textAnchor={t ? 'end' : 'start'}>{time(t)}</text>)}</svg></div>
    <dl className="facts"><Fact name="Failed tests">{w.seen}</Fact><Fact name="Alarm after">{w.alarm === null ? '–' : time(w.alarm - w.from)}</Fact><Fact name="Chance of an alarm for such a fault">{`${(w.chance * 100).toFixed(0)} %`}</Fact></dl>
    <p role="status" className={`decision ${w.alarm !== null ? (w.chance < 1 ? 'ask' : 'allow') : 'deny'}`}><span>{w.seen === 0 ? 'No test fell into the fault. The monitoring system will swear that nothing happened.' : w.alarm === null ? 'Tests failed, but not enough of them in a row. The fault is in the data, and nobody was told.' : w.chance < 1 ? 'This time there was an alarm. With a different beginning, the same fault would have slipped through.' : 'However the fault falls between the tests, it triggers the alarm.'}</span></p>
  </div>
}

export function SloBudget({ opts }: { opts: Opts }) {
  const [target, setT] = useState(+(opts.target ?? 99.9)), [errors, setE] = useState(+(opts.errors ?? 2)), b = budget(target, errors), left = (d: number) => Math.max(0, 100 - (b.burn / 30) * d * 100)
  return <div>
    <div className="controls"><label>Objective for 30 days<select value={target} onChange={(e) => setT(+e.target.value)}>{[99, 99.5, 99.9, 99.99].map((k) => <option key={k} value={k}>{k} %</option>)}</select></label><label>Requests failing right now<select value={errors} onChange={(e) => setE(+e.target.value)}>{[0, 0.05, 0.1, 0.5, 2, 10, 100].map((k) => <option key={k} value={k}>{k} %</option>)}</select></label></div>
    <div className="topo-scroll"><svg className="burn" viewBox="0 0 760 180" role="img" aria-label="Remaining error budget over 30 days at this rate">{[0, 50, 100].map((q) => <g key={q}><line x1={50} x2={740} y1={150 - q * 1.35} y2={150 - q * 1.35} /><text x={44} y={154 - q * 1.35} textAnchor="end">{q}</text></g>)}{[0, 10, 20, 30].map((d) => <text key={d} x={50 + d * 23} y={172} textAnchor="middle">{d}</text>)}
      <path className="even" d="M50 15L740 150" /><path className="now" d={`M50 15${Array.from({ length: 31 }, (_, d) => `L${50 + d * 23} ${150 - left(d) * 1.35}`).join('')}`} /></svg></div>
    <p className="muted small">Vertical: remaining budget in percent. Horizontal: days. Dashed: a service that uses up its budget exactly within 30 days.</p>
    <dl className="facts"><Fact name="Budget for 30 days">{b.minutes < 60 ? `${b.minutes.toFixed(1)} min` : `${(b.minutes / 60).toFixed(1)} h`}</Fact><Fact name="Burn rate">{b.burn >= 100 ? b.burn.toFixed(0) : b.burn.toFixed(1)}</Fact><Fact name="Budget empty after">{b.burn > 0 ? time(b.empty * 3600) : '–'}</Fact><Fact name="Used up per hour">{`${b.hour >= 100 ? 100 : b.hour.toFixed(1)} %`}</Fact></dl>
    <p role="status" className={`decision ${b.call ? 'deny' : b.ticket ? 'ask' : 'allow'}`}><span>{b.call ? 'Call somebody now: an hour like this costs at least a fiftieth of the whole month.' : b.ticket ? 'A ticket for the next working day: nothing is on fire, but the objective will be missed if it goes on.' : 'No alarm. This error rate was planned for when the objective was set.'}</span></p>
  </div>
}

export function ProbePoints({ opts }: { opts: Opts }) {
  const [f, setF] = useState<Fault>((opts.fault as Fault) ?? 'database')
  const fault: Record<Fault, ReactNode> = { none: <>Nothing is broken</>, dead: <>The server is switched off</>, cert: <>The certificate has expired</>, database: <>The database is gone, the page says “please try later”</>, basket: <>The basket cannot be paid for</>, oldname: <>The public name still has the old address</>, line: <>The internet line of the company is down</>, script: <>A script fails in the browser</> }
  const test: Record<TestKind, ReactNode> = { ping: <>Ping</>, port: <>Port 443 open</>, page: <>Page answers with status 200</>, text: <>Page contains the right text</>, journey: <>Log in, basket, payment page</> }, place: Record<Place, ReactNode> = { inside: <>From inside the company</>, outside: <>From outside</>, browser: <>From outside, in a real browser</> }
  const all = TESTS.flatMap((t) => PLACES.map((p) => notices(f, t, p))), n = all.filter(Boolean).length
  return <div>
    <ul className="chips">{FAULTS.map((k) => <li key={k}><button type="button" className={k === f ? 'on' : ''} aria-pressed={k === f} onClick={() => setF(k)}>{fault[k]}</button></li>)}</ul>
    <div className="table-wrap"><table className="data probes"><thead><tr><th>Test</th>{PLACES.map((p) => <th key={p}>{place[p]}</th>)}</tr></thead><tbody>{TESTS.map((t) => <tr key={t}><td>{test[t]}</td>{PLACES.map((p) => <td key={p} className={notices(f, t, p) ? 'red' : 'green'}><span>{notices(f, t, p) ? <>Alarm</> : <>Green</>}</span></td>)}</tr>)}</tbody></table></div>
    <p role="status" className={`decision ${f === 'none' ? 'allow' : n < 4 ? 'deny' : 'ask'}`}><span>{f === 'none' ? 'All tests are green, and this time it is true.' : n === 1 ? 'Only a single test out of fifteen notices it. Everybody else believes that all is well.' : notices(f, 'journey', 'inside') ? 'Customers are affected. The simpler the test, the longer it stays green.' : 'From inside, everything looks healthy. Only a probe outside takes the way of the customers.'}</span></p>
  </div>
}

export function ThreeSlow({ opts }: { opts: Opts }) {
  const [k, setK] = useState<Slow>((opts.id as Slow) ?? 'loss'), [told, setTold] = useState(false), s = useMemo(() => segments(k), [k]), j = judge(k), end = 3, X = (t: number) => 56 + (t / end) * 690, Y = (b: number) => 232 - (b / 222000) * 214
  const shown: Record<Slow, ReactNode> = { loss: <>Transfer A</>, reader: <>Transfer B</>, server: <>Transfer C</> }
  let ack = 1, edge = 0; const acks: string[] = [], room: string[] = []
  for (const x of s) if (x.up && x.flags & 16) { const t = X(x.t).toFixed(1); acks.push(`H${t}V${Y(Math.max(ack, x.ack)).toFixed(1)}`); ack = Math.max(ack, x.ack); edge = Math.max(edge, x.ack + x.win); room.push(`H${t}V${Y(Math.min(222000, edge)).toFixed(1)}`) }
  const why = { loss: 'The network: repeated packets, and after each loss the sender begins again more slowly. The receiver had room all the time.', reader: 'The receiver: its window closes eleven times. The line and the sender are waiting for a program that does not fetch its data.', server: 'The sender: 1.5 seconds before the first byte, then pauses, although the window is wide open and nothing is lost.' }[k]
  return <div>
    <div className="seg" role="group" aria-label="Transfer">{(['loss', 'reader', 'server'] as Slow[]).map((q) => <button key={q} type="button" className={q === k ? 'on' : ''} aria-pressed={q === k} onClick={() => { setK(q); setTold(false) }}>{shown[q]}</button>)}</div>
    <div className="topo-scroll"><svg className="tcpgraph" viewBox="0 0 760 256" role="img" aria-label="Bytes over time: data, confirmations and the limit set by the receiver">{[0, 100, 200].map((q) => <g key={q}><line x1={56} x2={746} y1={Y(q * 1000)} y2={Y(q * 1000)} /><text x={50} y={Y(q * 1000) + 4} textAnchor="end">{q}</text></g>)}{[0, 1, 2, 3].map((q) => <text key={q} x={X(q)} y={251} textAnchor={q === 3 ? 'end' : 'middle'}>{`${q} s`}</text>)}
      <path className="room" d={`M56 ${Y(0)}${room.join('')}`} /><path className="acks" d={`M56 ${Y(0)}${acks.join('')}`} />{s.filter((x) => !x.up && x.len).map((x, i) => <circle key={i} className={x.again ? 'again' : 'data'} cx={X(x.t)} cy={Y(x.seq + x.len)} r={x.again ? 4 : 2} />)}{s.filter((x) => x.up && x.flags === 16 && x.win === 0).map((x, i) => <circle key={i} className="zero" cx={X(x.t)} cy={Y(x.ack)} r={5} />)}</svg></div>
    <p className="keys small"><span><i className="sw data" />Data sent</span><span><i className="sw again" />Repeated</span><span><i className="sw acks" />Confirmed</span><span><i className="sw room" />Limit set by the receiver</span><span><i className="sw zero" />Window 0</span></p>
    <dl className="facts"><Fact name="Duration">{`${j.seconds.toFixed(2)} s`}</Fact><Fact name="Until the first byte">{j.first < 0.1 ? `${(j.first * 1000).toFixed(1)} ms` : `${j.first.toFixed(2)} s`}</Fact><Fact name="Repeated packets">{`${j.again} / ${j.sent}`}</Fact><Fact name="Window 0">{j.zero}</Fact><Fact name="Longest pause">{`${(j.pause * 1000).toFixed(0)} ms`}</Fact></dl>
    {told ? <p role="status" className="decision allow"><span>{why}</span></p> : <><p className="muted">Who slows this transfer down: the network, the receiver or the sender? Decide first.</p><button type="button" className="btn" onClick={() => setTold(true)}>Show the finding</button></>}
  </div>
}

export function HostDrops({ opts }: { opts: Opts }) {
  const [n, setN] = useState(Math.min(HOSTCASES.length, Math.max(1, +(opts.case ?? 1))) - 1), [guess, setG] = useState<Station | null>(null), c = HOSTCASES[n], right = culprit(c)
  const says = ['New visitors wait for seconds or give up. Whoever is connected notices nothing.', 'The logs of 40 switches arrive at the log server, but there are gaps in them.', 'After the update, one of the services can no longer be reached. Ping works.', 'During the backup, everything on this server becomes slow, including ping.']
  const name: Record<Station, ReactNode> = { nic: <>Network card</>, backlog: <>Queue of the kernel</>, filter: <>Firewall of the host</>, listen: <>Queue for new connections</>, buffer: <>Buffer of the socket</>, app: <>Program</> }
  return <div>
    <div className="controls"><label>Complaint<select value={n} onChange={(e) => { setN(+e.target.value); setG(null) }}>{says.map((t, i) => <option key={i} value={i}>{t}</option>)}</select></label></div>
    <p>The capture on the switch proves that all packets arrive at the machine. Here are its counters, read twice within one minute. Click the place where the packets disappear.</p>
    <ol className="stations">{STATIONS.map((k, i) => <li key={k} className={guess && k === right ? 'hit' : ''}><button type="button" disabled={k === 'app'} aria-pressed={guess === k} onClick={() => setG(k)}>{name[k]}</button><code>{COUNTERS[i][1]}</code><span className="mono">{`${COUNTERS[i][2]}: ${c.before[i]} → ${c.after[i]}`}</span></li>)}</ol>
    {guess && <p role="status" className={`decision ${guess === right ? 'allow' : 'deny'}`}><span>{guess !== right ? 'This counter hardly moves. Compare the differences and not the values.' : { listen: 'The program does not collect new connections quickly enough. Its queue is full, and the kernel discards further ones.', buffer: 'The packets reach the kernel, but the program reads too slowly. A larger buffer helps against peaks, a faster program against the cause.', filter: 'A rule of the host itself discards them. Nobody outside can see that.', nic: 'The card received more than the kernel collected. More ring memory, or spread the work over several processor cores.', backlog: '', app: '' }[right]}</span></p>}
  </div>
}
