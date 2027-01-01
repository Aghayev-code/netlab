import { useState, type ReactNode } from 'react'
import { FAULTS, journey, MODES, NAMES, portResult, prune, TRUNKS, VLANS, type Fault, type Mode, type Spot } from '../../../shared/vlantools.ts'

type Opts = Record<string, string>
export function PortModes({ opts }: { opts: Opts }) {
  const [a, setA] = useState<Mode>((opts.a as Mode) ?? 'auto'), [b, setB] = useState<Mode>((opts.b as Mode) ?? 'auto'), r = portResult(a, b), open = [a, b].some((m) => m === 'auto' || m === 'desirable')
  const nm: Record<Mode, string> = { access: 'access', trunk: 'trunk', fixed: 'trunk + nonegotiate', auto: 'dynamic auto', desirable: 'dynamic desirable' }
  const pick = (v: Mode, set: (m: Mode) => void) => <select className="mono" value={v} onChange={(e) => set(e.target.value as Mode)}>{MODES.map((m) => <option key={m} value={m} translate="no">{nm[m]}</option>)}</select>
  return <div>
    <div className="controls"><label><span>Port of switch A</span>{pick(a, setA)}</label><label><span>Port of switch B</span>{pick(b, setB)}</label></div>
    <dl className="facts"><div><dt>Switch A works as</dt><dd className="mono">{r.a}</dd></div><div><dt>Switch B works as</dt><dd className="mono">{r.b}</dd></div></dl>
    <p role="status" className={`decision ${r.link === 'mismatch' ? 'deny' : open ? 'ask' : 'allow'}`}><span>{r.link === 'mismatch' ? 'The ends disagree. The light is on, but at most the untagged VLAN gets through, and possibly into the wrong network.' : r.link === 'trunk' ? open ? 'A trunk, but only by negotiation. If somebody changes the other side, this side changes too.' : 'A trunk, fixed at both ends. This is how it should be between switches.' : open ? 'An access link today. With a suitable neighbour, a dynamic port becomes a trunk.' : 'An access link, fixed at both ends.'}</span></p>
    <div className="table-wrap"><table className="data"><thead><tr><th>A \ B</th>{MODES.map((m) => <th key={m} className="mono small">{nm[m]}</th>)}</tr></thead><tbody>{MODES.map((x) => <tr key={x}><th className="mono small">{nm[x]}</th>{MODES.map((y) => { const k = portResult(x, y).link; return <td key={y} className={`mono small ${x === a && y === b ? 'cur' : ''} ${k === 'mismatch' ? 'err' : ''}`}>{k === 'mismatch' ? <>unequal</> : k}</td> })}</tr>)}</tbody></table></div>
    <p className="muted small">Dynamic modes exist only on Cisco switches. On other devices, a port is either access or trunk.</p>
  </div>
}

export function TagJourney({ opts }: { opts: Opts }) {
  const [f, setF] = useState<Fault>((opts.fault as Fault) ?? 'none'), [n, setN] = useState(0), all = journey(f), now = all[n], end = n === all.length - 1
  const place: Record<Spot, ReactNode> = { pc1: <>PC1</>, sw1: <>Switch 1</>, cable1: <>Trunk 1–2</>, sw2: <>Switch 2</>, cable2: <>Trunk 2–3</>, sw3: <>Switch 3</>, pc2: <>PC2</> }
  const say: Record<Spot, string> = { pc1: 'PC1 sends an ordinary frame. It knows nothing about VLANs.', sw1: 'The port decides which VLAN the frame belongs to.', cable1: 'On the trunk, the tag says where the frame belongs. Without a tag, it belongs to the native VLAN of the receiver.', sw2: 'Switch 2 has no PC in VLAN 10. It only passes the frame on.', cable2: 'The second trunk: the tag is there again.', sw3: 'Switch 3 reads the VLAN and looks for a port in it.', pc2: 'The tag has been removed. PC2 receives the same frame that PC1 has sent.' }
  const why: Record<Exclude<Fault, 'none'> | 'there', string> = { there: 'Arrived. The tag existed only on the two trunks.', port: 'End: the frame has travelled in VLAN 1 from the start, because PC1 is connected to a port in VLAN 1. PC2 is in VLAN 10.', database: 'End: switch 2 does not know VLAN 10. What it does not know, it does not pass on. The command vlan 10 is missing there.', allowed: 'End: VLAN 10 is missing from the allowed list of trunk 2–3. Other VLANs still pass.', native: 'End: switch 1 has native VLAN 10 and sends without a tag. Switch 2 has native VLAN 1 and puts the frame there. It never comes back into VLAN 10.' }
  return <div>
    <div className="controls"><label>Fault<select value={f} onChange={(e) => { setF(e.target.value as Fault); setN(0) }}><option value={FAULTS[0]}>No fault</option><option value="port">Access port in the wrong VLAN</option><option value="database">VLAN not created on switch 2</option><option value="allowed">VLAN not allowed on the second trunk</option><option value="native">Different native VLANs on the first trunk</option></select></label></div>
    <div className="table-wrap"><table className="data"><thead><tr><th>Place</th><th>Tag in the frame</th><th>VLAN in the switch</th></tr></thead><tbody>{all.slice(0, n + 1).map((s) => <tr key={s.at} className={s === now ? 'cur' : ''}><td>{place[s.at]}</td><td className="mono">{s.tag ? `8100 ${s.tag.toString(16).padStart(4, '0')}` : <>none</>}</td><td className={`mono ${s.vlan && s.vlan !== 10 ? 'err' : ''}`}>{s.vlan ?? '–'}</td></tr>)}</tbody></table></div>
    <p className="case-says">{say[now.at]}</p>
    {end && now.end && now.end !== 'none' && <p role="status" className={`decision ${now.end === 'there' ? 'allow' : 'deny'}`}><span>{why[now.end]}</span></p>}
    <div className="cmd-row"><button type="button" className="btn primary" disabled={end} onClick={() => setN(n + 1)}>Next step</button><button type="button" className="btn ghost" disabled={!n} onClick={() => setN(0)}>Start again</button></div>
  </div>
}

export function TrunkMatrix(_: { opts: Opts }) {
  const [m, setM] = useState<number[][]>([[10], [10, 30], [10, 20]]), [al, setL] = useState<number[][]>([[10], [10, 30], [10, 20, 30]]), r = prune(m, al), miss = r.missing.flat().length, extra = r.extra.flat().length
  const flip = (x: number[][], i: number, v: number) => x.map((l, k) => (k !== i ? l : l.includes(v) ? l.filter((y) => y !== v) : [...l, v].sort((p, q) => p - q)))
  const box = (on: boolean, label: string, f: () => void) => <input type="checkbox" checked={on} aria-label={label} onChange={f} />
  return <div>
    <p className="small">CORE has the gateways of all three VLANs. SW-B hangs on CORE, SW-C hangs behind SW-B, SW-D hangs on CORE.</p>
    <div className="table-wrap"><table className="data"><thead><tr><th>Ports in use</th>{VLANS.map((v) => <th key={v} className="mono">{v}</th>)}</tr></thead><tbody>{NAMES.map((s, i) => <tr key={s}><td className="mono">{s}</td>{VLANS.map((v) => <td key={v}>{box(m[i].includes(v), `${s}, VLAN ${v}`, () => setM(flip(m, i, v)))}</td>)}</tr>)}</tbody></table></div>
    <div className="table-wrap"><table className="data"><thead><tr><th>Allowed on the trunk</th>{VLANS.map((v) => <th key={v} className="mono">{v}</th>)}</tr></thead><tbody>{TRUNKS.map((s, i) => <tr key={s}><td className="mono">{s}</td>{VLANS.map((v) => <td key={v} className={r.missing[i].includes(v) ? 'err' : ''}>{box(al[i].includes(v), `${s}, VLAN ${v}`, () => setL(flip(al, i, v)))}{r.missing[i].includes(v) ? <> missing</> : r.extra[i].includes(v) ? <> too much</> : null}</td>)}</tr>)}</tbody></table></div>
    <p role="status" className={`decision ${miss ? 'deny' : extra ? 'ask' : 'allow'}`}><span>{miss ? `Cut off from the gateway: ${r.cut.map((c) => `${c.sw} VLAN ${c.v}`).join(', ') || '–'}` : extra ? 'Everything works, but broadcasts run over trunks behind which nobody needs them.' : 'Exactly what is needed: every VLAN arrives, and none goes further than necessary.'}</span></p>
    <div className="cmd-row"><button type="button" className="btn" onClick={() => setL(r.needed)}>Show the solution</button></div>
  </div>
}
