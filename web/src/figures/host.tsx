import { useState } from 'react'
import { addressPlan, CONF_STEPS, fragments, hostView, restart, SITES, startConf, USES, type System } from '../../../shared/hosttools.ts'

type Opts = Record<string, string>
export function HostView({ opts }: { opts: Opts }) {
  const [s, set] = useState({ ip: opts.ip ?? '10.1.5.20', prefix: +(opts.prefix ?? 24), gw: opts.gw === 'none' ? '' : opts.gw ?? '10.1.5.1', proxy: opts.proxy === 'on' }), rows = hostView(s), good = rows.filter((r) => r.out === 'ok' || r.out === 'detour').length
  const who = [<>Neighbour PC</>, <>Printer</>, <>Server next door</>, <>Internet</>]
  const said = { ok: <>reached</>, detour: <>reached, by a detour through the router</>, noarp: <>nobody answers the ARP request</>, nogw: <>no gateway within reach</>, noreply: <>the reply goes to another network</> }
  return <div>
    <p className="small">The network on this cable is 10.1.5.0/24, the router is 10.1.5.1. Set the three values of the PC:</p>
    <div className="controls radio-inputs">
      <label>Address<select className="mono" value={s.ip} onChange={(e) => set({ ...s, ip: e.target.value })}>{['10.1.5.20', '10.1.5.200', '10.1.6.20'].map((x) => <option key={x}>{x}</option>)}</select></label>
      <label>Prefix<select value={s.prefix} onChange={(e) => set({ ...s, prefix: +e.target.value })}>{[16, 22, 24, 25].map((x) => <option key={x} value={x}>/{x}</option>)}</select></label>
      <label>Gateway<select value={s.gw} onChange={(e) => set({ ...s, gw: e.target.value })}><option>10.1.5.1</option><option>10.1.5.2</option><option value="">none</option></select></label>
      <label className="check"><input type="checkbox" checked={s.proxy} onChange={(e) => set({ ...s, proxy: e.target.checked })} />Router answers for others (proxy ARP)</label>
    </div>
    <div className="table-wrap"><table className="data"><thead><tr><th>Target</th><th>The PC takes it for</th><th>Asks by ARP for</th><th>Result</th></tr></thead><tbody>
      {rows.map((r, i) => <tr key={r.target}><td>{who[i]}<br /><span className="mono small">{r.target}</span></td><td>{r.local ? <>a neighbour</> : <>remote</>}</td><td className="mono">{r.asks ?? '–'}</td><td><span className={r.out === 'ok' ? 'ok-text' : r.out === 'detour' ? '' : 'err'}>{said[r.out]}</span></td></tr>)}</tbody></table></div>
    <p role="status" className={`decision ${good === 4 ? (s.prefix === 24 ? 'allow' : 'ask') : 'deny'}`}><span>{good === 4 ? (s.prefix === 24 ? 'Everything works, and the settings are right.' : 'Everything works, although the mask is wrong. Nobody will notice today.') : good === 0 ? 'Nothing works at all.' : 'Part of it works. Which part, points to the cause.'}</span></p>
  </div>
}

export function ConfigLife({ opts }: { opts: Opts }) {
  const [sys, setSys] = useState<System>((opts.system as System) ?? 'linux'), [c, setC] = useState(startConf()), [log, setLog] = useState<string[]>([])
  const list = (l: string[]) => l.map((x) => <b key={x} className="mono">{x}</b>), lost = c.now.join() !== c.stored.join()
  const reset = () => { setC(startConf()); setLog([]) }
  return <div>
    <div className="controls radio-inputs"><label>System<select value={sys} onChange={(e) => { setSys(e.target.value as System); reset() }}><option value="linux">Linux (netplan)</option><option value="windows">Windows (PowerShell)</option><option value="router">Router (IOS)</option></select></label></div>
    <p className="small">The device moves from 192.168.1.20 to 10.83.10.20. Run the commands in any order:</p>
    <div className="cmd-row">{CONF_STEPS[sys].map((st) => <button key={st.cmd} className="btn small mono" onClick={() => { setC(st.run(c)); setLog([...log, st.cmd]) }}>{st.cmd}</button>)}
      <button className="btn small" onClick={() => { setC(restart(c)); setLog([...log, 'restart']) }}>Restart the device</button><button className="btn ghost small" onClick={reset}>Start again</button></div>
    <dl className="facts two"><div><dt>Active now</dt><dd>{list(c.now)}</dd></div><div><dt>Stored for the next start</dt><dd>{list(c.stored)}</dd></div></dl>
    <p role="status" className={`decision ${lost ? 'ask' : 'allow'}`}><span>{!log.length ? 'Nothing has been changed yet.' : lost ? 'The two differ: a restart will change what the device does.' : c.now.join() === startConf().now.join() ? 'Everything is as it was at the beginning.' : c.now.length > 1 ? 'Both addresses are active and stored. The old one still has to go.' : 'The new address is active and survives a restart.'}</span></p>
    {log.length > 0 && <ol className="small mono">{log.map((l, i) => <li key={i}>{l}</li>)}</ol>}
  </div>
}

export function PlanMap({ opts }: { opts: Opts }) {
  const [kind, setKind] = useState<'requests' | 'hierarchy'>(opts.plan === 'hierarchy' ? 'hierarchy' : 'requests'), [n, setN] = useState(+(opts.nets ?? 9)), r = addressPlan(kind, n), total = r.routes.flat().length
  const use = { office: <>Office</>, phones: <>Phones</>, servers: <>Servers</>, guests: <>Guests</>, management: <>Management</> }
  return <div>
    <div className="controls radio-inputs"><label>Numbers are given<select value={kind} onChange={(e) => setKind(e.target.value as 'requests')}><option value="requests">in the order of requests</option><option value="hierarchy">by site and function</option></select></label></div>
    <label className="lifetime">Networks assigned so far<input type="range" min={3} max={15} value={n} onChange={(e) => setN(+e.target.value)} /><b className="mono">{n}</b></label>
    <div className="table-wrap"><table className="data"><thead><tr><th>Site</th><th>Routes at the other sites</th>{USES.map((u) => <th key={u}>{use[u]}</th>)}</tr></thead><tbody>
      {SITES.map((site, s) => <tr key={site}><td className="nowrap"><i className={`swatch ${['head', 'data', 'fcs'][s]}`} aria-hidden="true" /> {site}</td><td className="mono small">{r.routes[s].map((x) => <span key={x}>{x}<br /></span>)}</td>{USES.map((u, k) => <td key={u} className="mono small">{r.nets.find((x) => x.site === s && x.use === k)?.net ?? '–'}</td>)}</tr>)}</tbody></table></div>
    <p role="status" className={`decision ${kind === 'hierarchy' ? 'allow' : 'ask'}`}><b>{total} lines for {n} networks.</b> <span>{kind === 'hierarchy' ? 'Every new network lies inside a block that the others know already.' : 'Only neighbouring numbers of the same site can be combined, and that is a matter of luck.'}</span></p>
  </div>
}

export function Fragments({ opts }: { opts: Opts }) {
  const [text, setText] = useState(opts.data ?? '3980'), [mtu, setMtu] = useState(+(opts.mtu ?? 1500)), v = +text, ok = /^\d{1,5}$/.test(text.trim()) && v >= 8 && v <= 9000, l = fragments(ok ? v : 3980, mtu)
  return <div>
    <div className="controls radio-inputs"><label>Data in bytes<input className="mono" inputMode="numeric" maxLength={4} value={text} aria-invalid={!ok} onChange={(e) => setText(e.target.value)} /></label>
      <label>MTU of the next link<select value={mtu} onChange={(e) => setMtu(+e.target.value)}>{[576, 1280, 1400, 1500].map((m) => <option key={m}>{m}</option>)}</select></label></div>
    {!ok && <p className="err small">A whole number from 8 to 9000.</p>}
    <div className="wirebar" aria-hidden="true">{l.flatMap((f, i) => [<i key={`h${i}`} className="head" style={{ flexGrow: 20 }} />, <i key={`d${i}`} className="data" style={{ flexGrow: f.data }} />])}</div>
    <div className="table-wrap"><table className="data"><thead><tr><th>Fragment</th><th>Data</th><th>Whole packet</th><th>Offset field</th><th>More fragments</th></tr></thead><tbody>{l.map((f, i) => <tr key={i} className="mono"><td>{i + 1}</td><td>{f.data}</td><td>{f.size}</td><td>{f.offset}</td><td>{f.mf}</td></tr>)}</tbody></table></div>
    <p className="small">{l.length === 1 ? 'The packet fits. Nothing is divided.' : `${l.length} packets with ${l.length * 20} bytes of headers. The data of each one except the last is a multiple of eight.`}</p>
  </div>
}
