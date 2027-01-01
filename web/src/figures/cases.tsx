import { useState, type ReactNode } from 'react'
import { alarms, BAND, CASES, caseState, cheapest, clock, day, HOPS, line, mtr, realFrom, ring, series, stats, TROUBLE, type Day, type Pattern, type Source, type Spot } from '../../../shared/casetools.ts'

type Opts = Record<string, string>
const Check = ({ on, set, children }: { on: boolean; set: (v: boolean) => void; children: ReactNode }) => <label className="check"><input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} />{children}</label>
const Fact = ({ name, children }: { name: ReactNode; children: ReactNode }) => <div><dt>{name}</dt><dd className="mono">{children}</dd></div>

export function CaseFile({ opts }: { opts: Opts }) {
  const [n, setN] = useState(Math.min(CASES.length, Math.max(1, +(opts.case ?? 1))) - 1), [asked, setAsked] = useState<number[]>([]), [guess, setGuess] = useState<number | null>(null)
  const c = CASES[n], s = caseState(c, asked), open = (k: number) => { setN(k); setAsked([]); setGuess(null) }, done = guess !== null, right = guess === c.right
  return <div>
    <div className="controls"><label>Case<select value={n} onChange={(e) => open(+e.target.value)}>{CASES.map((x, k) => <option key={k} value={k}>{x.title}</option>)}</select></label></div>
    <p className="case-says">{c.says}</p>
    <p className="muted small">{c.level === 1 ? 'Level 1: one clear trace' : c.level === 2 ? 'Level 2: the obvious suspicion is wrong' : 'Level 3: the trace is not where you look first'}</p>
    <div className="two case">
      <div><h4>What could it be?</h4><ul className="branches">{c.causes.map((x, i) => { const by = asked.filter((k) => c.clues[k].out.includes(i)); return <li key={i} className={by.length ? 'closed' : done && i === c.right ? 'found' : ''}>
        <button type="button" disabled={done || by.length > 0} onClick={() => setGuess(i)}>{x}</button>{by.length > 0 && <small>{`ruled out by observation ${asked.indexOf(by[0]) + 1}`}</small>}</li> })}</ul></div>
      <div><h4>What do you check?</h4><ul className="clues">{c.clues.map((q, k) => <li key={k}><button type="button" disabled={done || asked.includes(k)} onClick={() => setAsked([...asked, k])}><span>{q.ask}</span><span className="mono">{`${q.minutes} min`}</span></button></li>)}</ul></div>
    </div>
    {asked.length > 0 && <ol className="seen">{asked.map((k) => <li key={k}><b>{c.clues[k].ask}</b><span>{c.clues[k].seen}</span>{!c.clues[k].out.length && <em>This excludes nothing.</em>}</li>)}</ol>}
    <dl className="facts"><Fact name="Time used">{`${s.minutes} min`}</Fact><Fact name="Causes still open">{s.left.length}</Fact>{done && <Fact name="Possible in">{`${cheapest(c)} min`}</Fact>}</dl>
    <p role="status" className={`decision ${!done ? 'ask' : right && s.left.length === 1 ? 'allow' : right ? 'ask' : 'deny'}`}><span>{!done ? (s.left.length === 1 ? 'Only one branch is left. Click it to close the case.' : 'Every check should close branches. Click a cause as soon as you can prove it.') : !right ? 'Not this cause. In real life you would now have repaired something healthy.' : s.left.length === 1 ? 'Proven: every other branch is closed.' : 'Right, but not proven: other branches were still open.'}</span></p>
    {done && <p>{c.end}</p>}
    {(done || asked.length > 0) && <button type="button" className="btn" onClick={() => open(n)}>Start this case again</button>}
  </div>
}

export function IncidentLine({ opts }: { opts: Opts }) {
  const [on, setOn] = useState<Source[]>(opts.all === 'on' ? ['tickets', 'monitoring', 'syslog', 'changes', 'building'] : ['tickets', 'monitoring']), [fix, setFix] = useState(opts.fix === 'on')
  const name: Record<Source, ReactNode> = { tickets: <>Tickets</>, monitoring: <>Monitoring</>, syslog: <>Log of CORE-1</>, changes: <>Change log</>, building: <>Diary of the building</> }
  const rows = line(on, fix), has = (x: Source) => on.includes(x), from = 470, to = 650, x = (m: number) => 20 + ((m - from) / (to - from)) * 720
  const solved = has('syslog') && has('changes') && fix
  return <div>
    <div className="controls checks">{(Object.keys(name) as Source[]).map((k) => <Check key={k} on={has(k)} set={(v) => setOn(v ? [...on, k] : on.filter((y) => y !== k))}>{name[k]}</Check>)}
      <Check on={fix} set={setFix}>Convert the clock of CORE-1 (UTC) to local time</Check></div>
    <div className="topo-scroll"><svg className="incident" viewBox="0 0 760 78" role="img" aria-label="Time line of the incident">
      <line x1={20} x2={740} y1={46} y2={46} />{[480, 510, 540, 570, 600, 630].map((m) => <g key={m}><line className="tick" x1={x(m)} x2={x(m)} y1={42} y2={50} /><text x={x(m)} y={70} textAnchor="middle">{clock(m)}</text></g>)}
      {rows.map((h, k) => <g key={k} className={`s-${h.source}`}><circle cx={x(h.at)} cy={46} r={7} /><text className="num" x={x(h.at)} y={k % 2 ? 14 : 30} textAnchor="middle">{k + 1}</text></g>)}</svg></div>
    <div className="table-wrap"><table className="data"><thead><tr><th>#</th><th>Time</th><th>Source</th><th>Entry</th></tr></thead><tbody>{rows.map((h, k) => <tr key={h.source + h.text}><td className="mono">{k + 1}</td><td className="mono">{clock(h.at)}</td><td><i className={`sw s-${h.source}`} />{name[h.source]}</td><td>{h.text}</td></tr>)}</tbody></table></div>
    <p role="status" className={`decision ${solved ? 'allow' : 'ask'}`}><span>{solved ? 'Now the order is right: change at 09:02, neighbours lost at 09:03, first call at 09:19. Sixteen minutes passed unnoticed.' : has('syslog') && !fix ? 'According to this line, the neighbours were lost an hour before anybody changed anything. Two clocks do not agree.' : has('syslog') ? 'You can see what broke and when. What is missing is what happened one minute earlier.' : has('changes') ? 'The change fits in time. Nothing yet shows what it did to the network.' : 'These sources only show when people noticed it, not when it began.'}</span></p>
  </div>
}

export function PingPattern({ opts }: { opts: Opts }) {
  const [p, setP] = useState<Pattern>((opts.pattern as Pattern) ?? 'buffer'), [n, setN] = useState(+(opts.n ?? 4))
  const s = series(p, n), t = stats(s), top = t.max > 60 ? 600 : 30, w = 700 / n
  return <div>
    <div className="controls"><label>What is happening on the line?<select value={p} onChange={(e) => setP(e.target.value as Pattern)}><option value="calm">Nothing, everything is healthy</option><option value="buffer">Somebody uploads photos now and then</option><option value="wifi">Poor Wi-Fi</option><option value="cycle">A link drops for three seconds every minute</option><option value="loss">A damaged cable loses single packets</option></select></label>
      <label>How many pings, one per second?<select value={n} onChange={(e) => setN(+e.target.value)}>{[4, 100, 500].map((x) => <option key={x} value={x}>{x}</option>)}</select></label></div>
    <div className="topo-scroll"><svg className="pings" viewBox="0 0 760 190" role="img" aria-label="Round-trip times, one bar per ping">
      {[0, 0.5, 1].map((q) => <g key={q}><line x1={50} x2={750} y1={160 - q * 145} y2={160 - q * 145} /><text x={44} y={164 - q * 145} textAnchor="end">{Math.round(q * top)}</text></g>)}<text x={50} y={182}>{`0 s`}</text><text x={750} y={182} textAnchor="end">{`${n} s`}</text>
      {s.map((v, i) => v === null ? <rect key={i} className="gone" x={50 + i * w} y={15} width={Math.max(1.4, w * 0.8)} height={145} /> : <rect key={i} x={50 + i * w} y={160 - Math.min(1, v / top) * 145} width={Math.max(1, Math.min(40, w * 0.8))} height={Math.min(1, v / top) * 145} />)}</svg></div>
    <dl className="facts"><Fact name="Mean">{`${t.mean.toFixed(0)} ms`}</Fact><Fact name="Half of them below">{`${t.median.toFixed(0)} ms`}</Fact><Fact name="95 % of them below">{`${t.p95.toFixed(0)} ms`}</Fact><Fact name="Lost">{`${t.lost} (${t.loss.toFixed(1)} %)`}</Fact></dl>
    <p role="status" className={`decision ${n === 4 ? 'ask' : p === 'calm' ? 'allow' : 'deny'}`}><span>{n === 4 ? 'Four pings. The picture is the same for almost every one of the five situations.' : { calm: 'Even and without gaps: this is what the normal state looks like. Save it.', buffer: 'Nothing is lost, but for a while every packet waits up to half a second. That is a full queue.', wifi: 'Irregular peaks all the time, and single losses: typical of radio.', cycle: 'The losses come in blocks and at equal intervals. Look for a timer or a flapping link, not for a cable.', loss: 'Single losses spread at random, and the times stay even. That is how damaged frames look.' }[p]}</span></p>
  </div>
}

export function MtrTwo({ opts }: { opts: Opts }) {
  const [spot, setSpot] = useState<Spot>((opts.spot as Spot) ?? 'handover'), [limit, setLimit] = useState(opts.limit !== 'off')
  const a = mtr(spot, limit, 'lyon'), b = mtr(spot, limit, 'oslo'), fa = realFrom(a), fb = realFrom(b)
  const T = ({ t, from, title }: { t: typeof a; from: string | null; title: ReactNode }) => <div><h4>{title}</h4><div className="table-wrap"><table className="data"><thead><tr><th>Router</th><th>Loss</th><th>Time</th></tr></thead><tbody>{t.map((h) => <tr key={h.name} className={h.name === from ? 'hit' : ''}><td className="mono">{h.name}</td><td className={h.real ? 'bad-text mono' : h.loss ? 'warn-text mono' : 'mono'}>{`${h.loss} %`}</td><td className="mono">{`${h.ms} ms`}</td></tr>)}</tbody></table></div></div>
  const k = spot === 'none' ? -1 : { handover: 3, last: 5, back: 4 }[spot]
  return <div>
    <div className="controls"><label>Where are packets really lost?<select value={spot} onChange={(e) => setSpot(e.target.value as Spot)}><option value="none">Nowhere</option><option value="handover">Between the two providers</option><option value="last">On the last section before Oslo</option><option value="back">Only on packets that travel from Oslo to Lyon</option></select></label></div>
    <div className="controls checks"><Check on={limit} set={setLimit}>A-paris limits its own ICMP answers</Check></div>
    <div className="two case"><T t={a} from={fa} title="Measured from Lyon" /><T t={b} from={fb} title="Measured from Oslo" /></div>
    <p role="status" className={`decision ${spot === 'none' ? 'allow' : spot === 'back' ? 'deny' : 'ask'}`}><span>{spot === 'none' ? (limit ? 'The high figure at A-paris disappears in the next line. Nobody loses anything.' : 'No loss at all, in both directions.') : spot === 'back' ? 'From Lyon it looks like a fault at B-oslo. From Oslo only the last line shows loss. The answers get lost on the way back, and a single measurement would have accused the wrong router.' : `Both measurements point at the same section: between ${HOPS[k - 1]} and ${HOPS[k]}.`}</span></p>
  </div>
}

export function NormalBand({ opts }: { opts: Opts }) {
  const [d, setD] = useState<Day>((opts.day as Day) ?? 'night'), [how, setHow] = useState(opts.how ?? '80')
  const v = day(d), hit = alarms(v, how === 'band' ? 'band' : +how), bad = TROUBLE[d], missed = bad.filter((h) => !hit.includes(h)), wrong = hit.filter((h) => !bad.includes(h)), x = (h: number) => 50 + h * 30, y = (q: number) => 165 - q * 1.5
  return <div>
    <div className="controls"><label>Day<select value={d} onChange={(e) => setD(e.target.value as Day)}><option value="normal">An ordinary Tuesday</option><option value="night">A copy job runs at night</option><option value="drop">The branch is cut off at noon</option></select></label>
      <label>Alarm<select value={how} onChange={(e) => setHow(e.target.value)}><option value="80">above 80 %</option><option value="70">above 70 %</option><option value="band">outside the normal range for this hour</option></select></label></div>
    <div className="topo-scroll"><svg className="band" viewBox="0 0 760 200" role="img" aria-label="Load of a line over 24 hours and its normal range">
      {[0, 50, 100].map((q) => <g key={q}><line x1={50} x2={740} y1={y(q)} y2={y(q)} /><text x={44} y={y(q) + 4} textAnchor="end">{q}</text></g>)}{[0, 6, 12, 18, 23].map((h) => <text key={h} x={x(h)} y={190} textAnchor="middle">{clock(h * 60)}</text>)}
      <polygon points={[...BAND.map(([, b], h) => `${x(h)},${y(b)}`), ...BAND.map(([a], h) => `${x(h)},${y(a)}`).reverse()].join(' ')} />
      {how !== 'band' && <line className="limit" x1={50} x2={740} y1={y(+how)} y2={y(+how)} />}<polyline points={v.map((q, h) => `${x(h)},${y(q)}`).join(' ')} />
      {hit.map((h) => <circle key={h} cx={x(h)} cy={y(v[h])} r={6} />)}</svg></div>
    <p className="muted small">Shaded: between these values the line was on most days of the last four weeks at this hour. Circles: alarms. The figures are an example.</p>
    <dl className="facts"><Fact name="Alarms">{hit.length}</Fact><Fact name="False alarms">{wrong.length}</Fact><Fact name="Hours missed">{missed.length}</Fact></dl>
    <p role="status" className={`decision ${missed.length ? 'deny' : wrong.length ? 'ask' : 'allow'}`}><span>{missed.length ? 'The fault is there, and nobody is told: the value is unusual for this hour, but not high.' : wrong.length ? 'An alarm every ordinary morning. After two weeks nobody reads it any more.' : bad.length ? 'The alarm comes in the first unusual hour, although the value itself looks harmless.' : 'A quiet day without an alarm.'}</span></p>
  </div>
}

export function RingBuffer({ opts }: { opts: Opts }) {
  const [files, setF] = useState(+(opts.files ?? 10)), [mb, setM] = useState(+(opts.mb ?? 100)), [mbps, setB] = useState(+(opts.mbps ?? 20)), [headers, setH] = useState(opts.headers === 'on'), [late, setL] = useState(+(opts.late ?? 30))
  const r = ring({ files, mb, mbps, headers }), ok = r * (files - 1) / files >= late
  return <div>
    <div className="controls"><label>Files in the ring<select value={files} onChange={(e) => setF(+e.target.value)}>{[5, 10, 20, 50].map((x) => <option key={x} value={x}>{x}</option>)}</select></label><label>Size of each file<select value={mb} onChange={(e) => setM(+e.target.value)}>{[10, 100, 500].map((x) => <option key={x} value={x}>{x} MB</option>)}</select></label>
      <label>Traffic on the port<select value={mbps} onChange={(e) => setB(+e.target.value)}>{[1, 20, 200].map((x) => <option key={x} value={x}>{x} Mbit/s</option>)}</select></label><label>You hear about the fault after<select value={late} onChange={(e) => setL(+e.target.value)}>{[5, 30, 120].map((x) => <option key={x} value={x}>{x} min</option>)}</select></label></div>
    <div className="controls checks"><Check on={headers} set={setH}>Record only the first 96 bytes of each packet</Check></div>
    <div className="ringbar" aria-hidden="true">{Array.from({ length: files }, (_, i) => <span key={i} className={i === files - 1 ? 'now' : (files - 1 - i) * (r / files) <= late && (files - i) * (r / files) > late ? 'fault' : ''} />)}</div>
    <dl className="facts"><Fact name="Space on the disk">{`${files * mb} MB`}</Fact><Fact name="Reaches back">{r >= 120 ? `${(r / 60).toFixed(1)} h` : `${r.toFixed(0)} min`}</Fact></dl>
    <pre className="ringcmd"><code>{`dumpcap -i eth0${headers ? ' -s 96' : ''} -b filesize:${mb * 1000} -b files:${files} -w ring.pcapng`}</code></pre>
    <p role="status" className={`decision ${ok ? 'allow' : 'deny'}`}><span>{ok ? 'The moment of the fault is still on the disk. Stop the recording and save the files.' : 'The moment of the fault has already been overwritten. More files, shorter packets, or stop sooner.'}</span></p>
  </div>
}
