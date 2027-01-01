import { useState } from 'react'
import { flood, portScan, scanAlarm, synFlood, type Shield, type View } from '../../../shared/security.ts'

type Opts = Record<string, string>
const clamp = (v: string, min: number, max: number) => Math.min(max, Math.max(min, Number(v) || min))
const n = (v: number) => v.toLocaleString('en-US', { maximumFractionDigits: 1 })
const time = (s: number) => (s < 120 ? `${n(s)} s` : s < 7200 ? `${n(s / 60)} min` : s < 172800 ? `${n(s / 3600)} h` : `${n(s / 86400)} d`)
function Num({ label, value, min, max, step, set }: { label: string; value: number; min: number; max: number; step?: number; set: (v: number) => void }) {
  return <label>{label}<input type="number" min={min} max={max} step={step ?? 1} value={value} onChange={(e) => set(clamp(e.target.value, min, max))} /></label>
}

export function PortScan({ opts }: { opts: Opts }) {
  const [view, setView] = useState<View>((opts.from as View) ?? 'internet'), [fw, setFw] = useState(opts.firewall !== 'off'), [delay, setDelay] = useState(+(opts.delay ?? 1)), [window, setWindow] = useState(+(opts.window ?? 10)), [limit, setLimit] = useState(20)
  const rows = portScan(view, fw), a = scanAlarm({ ports: 1000, delay, window, limit }), why = { open: 'SYN, ACK', closed: 'RST', filtered: 'No answer' }
  return <div>
    <div className="controls radio-inputs"><label>The scan is started<select value={view} onChange={(e) => setView(e.target.value as View)}><option value="internet">on the Internet</option><option value="office">in the office LAN</option><option value="self">on the server itself</option></select></label>
      <label className="check"><input type="checkbox" checked={fw} onChange={(e) => setFw(e.target.checked)} />Firewall in front of the server</label></div>
    <div className="table-wrap"><table className="data ports"><thead><tr><th>Port</th><th>Service</th><th>Answer to SYN</th><th>Result</th></tr></thead><tbody>{rows.map((r) => <tr key={r.port}><td className="mono">{r.port}</td><td translate="no">{r.name}</td><td>{why[r.state]}</td><td><b className={`ps ${r.state}`}>{r.state}</b></td></tr>)}</tbody></table></div>
    <h4>Does the alarm notice it?</h4>
    <div className="controls radio-inputs"><Num label="Seconds between two ports" value={delay} min={0.01} max={3600} step={0.1} set={setDelay} /><Num label="Observed period in s" value={window} min={1} max={86400} set={setWindow} /><Num label="Alarm from this many ports" value={limit} min={2} max={1000} set={setLimit} /></div>
    <div className="table-wrap"><table className="data"><tbody><tr><th scope="row">Duration of a scan of 1,000 ports</th><td className="mono">{time(a.seconds)}</td></tr><tr><th scope="row">Ports within the observed period</th><td className="mono">{a.inWindow}</td></tr><tr><th scope="row">Alarm</th><td><b>{a.alarm ? 'Is raised' : 'Stays silent'}</b></td></tr></tbody></table></div>
  </div>
}

export function Flood({ opts }: { opts: Opts }) {
  const [kind, setKind] = useState(opts.kind ?? 'volume'), [own, setOwn] = useState(+(opts.own ?? 1000)), [factor, setFactor] = useState(+(opts.factor ?? 50)), [line, setLine] = useState(+(opts.line ?? 1000)), [shield, setShield] = useState<Shield>((opts.shield as Shield) ?? 'none')
  const [rate, setRate] = useState(5000), [timeout, setTimeout_] = useState(60), [cookies, setCookies] = useState(false), f = flood({ own, factor, line, wanted: 200, shield }), s = synFlood({ rate, timeout, table: 65536, cookies })
  return <div>
    <div className="controls radio-inputs"><label>What is exhausted<select value={kind} onChange={(e) => setKind(e.target.value)}><option value="volume">The line</option><option value="syn">The connection table</option></select></label>
      {kind === 'volume' ? <><Num label="Bandwidth of the attacker in Mbit/s" value={own} min={1} max={100000} set={setOwn} /><Num label="Amplification factor" value={factor} min={1} max={50000} set={setFactor} /><Num label="Your line in Mbit/s" value={line} min={10} max={1000000} set={setLine} />
        <label>Filter<select value={shield} onChange={(e) => setShield(e.target.value as Shield)}><option value="none">None</option><option value="firewall">Your own firewall</option><option value="provider">At the provider</option></select></label></>
        : <><Num label="SYN packets per second" value={rate} min={1} max={10000000} set={setRate} /><Num label="An entry expires after s" value={timeout} min={1} max={300} set={setTimeout_} /><label className="check"><input type="checkbox" checked={cookies} onChange={(e) => setCookies(e.target.checked)} />SYN cookies</label></>}</div>
    {kind === 'volume' ? <><div className="meter" aria-hidden="true"><i className={f.share < 1 ? 'bad' : ''} style={{ width: `${Math.max(1, f.share * 100)}%` }} /></div>
      <div className="table-wrap"><table className="data"><tbody><tr><th scope="row">Arrives at your line</th><td className="mono">{n(f.arriving)} Mbit/s</td></tr><tr><th scope="row">Reaches the server</th><td className="mono">{n(f.server)} Mbit/s</td></tr><tr><th scope="row">Customer packets that get through</th><td className="mono"><b>{n(f.share * 100)} %</b></td></tr></tbody></table></div>
      <p className="muted small">Customers send 200 Mbit/s. The model assumes that a full line loses all packets with the same probability.</p></>
      : <><div className="meter" aria-hidden="true"><i className={s.full ? 'bad' : ''} style={{ width: `${Math.max(1, s.entries / 655.36)}%` }} /></div>
        <div className="table-wrap"><table className="data"><tbody><tr><th scope="row">Half-open entries of 65,536</th><td className="mono">{n(s.entries)}</td></tr><tr><th scope="row">New customers</th><td><b>{s.full ? 'Are refused' : 'Are connected'}</b></td></tr>{s.full && <tr><th scope="row">The table is full after</th><td className="mono">{time(s.after)}</td></tr>}</tbody></table></div></>}
  </div>
}
