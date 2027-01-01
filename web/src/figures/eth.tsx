import { useState } from 'react'
import { cableLoss, frameOnWire, perMillion, POE_CLASSES, poeBudget, PORTS, snoopLoad, type WirePart } from '../../../shared/ethtools.ts'

type Opts = Record<string, string>
const num = (n: number, d = 0) => n.toLocaleString('en-US', { maximumFractionDigits: d })
// functions, because texts are translated when an element is created
const partName = (id: WirePart['id']) => ({ pre: <>Preamble and start delimiter</>, head: <>Addresses and type</>, tag: <>VLAN tag</>, data: <>Payload</>, pad: <>Padding</>, fcs: <>Checksum (FCS)</>, gap: <>Pause before the next frame</> })[id]
export function FrameWire({ opts }: { opts: Opts }) {
  const [text, setText] = useState(opts.payload ?? '46'), [tag, setTag] = useState(opts.tag === 'yes'), [rate, setRate] = useState(+(opts.rate ?? 1000)), v = +text, ok = /^\d{1,4}$/.test(text.trim()) && v <= 9000, r = frameOnWire(ok ? v : 46, tag, rate * 1e6)
  return <div>
    <div className="controls radio-inputs">
      <label>Payload in bytes<input className="mono" inputMode="numeric" value={text} maxLength={4} aria-invalid={!ok} onChange={(e) => setText(e.target.value)} /></label>
      <label>Speed<select value={rate} onChange={(e) => setRate(+e.target.value)}><option value="100">100 Mbit/s</option><option value="1000">1 Gbit/s</option><option value="10000">10 Gbit/s</option></select></label>
      <label className="check"><input type="checkbox" checked={tag} onChange={(e) => setTag(e.target.checked)} />VLAN tag</label>
    </div>
    {!ok && <p className="err small">A whole number from 0 to 9000.</p>}
    <div className="wirebar" aria-hidden="true">{r.parts.map((p) => <i key={p.id} className={p.id} style={{ flexGrow: p.bytes }} />)}</div>
    <div className="table-wrap"><table className="data"><thead><tr><th>Part</th><th>Bytes</th><th>Visible in Wireshark</th></tr></thead><tbody>{r.parts.map((p) => <tr key={p.id}><td><i className={`swatch ${p.id}`} aria-hidden="true" /> {partName(p.id)}</td><td className="mono">{p.bytes}</td><td>{p.seen ? <>shown</> : <>hidden</>}</td></tr>)}</tbody></table></div>
    <dl className="facts"><div><dt>Frame size</dt><dd className="mono">{r.frame}</dd></div><div><dt>On the wire</dt><dd className="mono">{r.wire}</dd></div><div><dt>Share of payload</dt><dd className="mono">{num(r.share * 100, 1)} %</dd></div><div><dt>Frames per second</dt><dd className="mono">{num(r.fps)}</dd></div></dl>
    {r.giant && <p role="status" className="decision ask"><span>More than 1500 bytes: a jumbo frame. Every switch on the path must be set up for it.</span></p>}
  </div>
}

export function PoeBudget({ opts }: { opts: Opts }) {
  const [s, set] = useState({ budget: +(opts.budget ?? 370), phone: +(opts.phones ?? 24), camera: +(opts.cameras ?? 4), ap: +(opts.aps ?? 6), lldp: opts.lldp === 'on', apFirst: opts.first === 'ap' }), r = poeBudget(s)
  const count = (k: 'phone' | 'camera' | 'ap') => <select value={s[k]} onChange={(e) => set({ ...s, [k]: +e.target.value })}>{[0, 2, 4, 6, 8, 10, 12, 16, 20, 24, 30, 36].map((n) => <option key={n}>{n}</option>)}</select>
  const row = (k: 'phone' | 'camera' | 'ap') => <><td className="mono">{s[k]}</td><td className="mono">{r.got[k]}</td><td className="mono">{s[k] - r.got[k] || '–'}</td></>
  return <div>
    <div className="controls radio-inputs">
      <label>Budget of the switch<select value={s.budget} onChange={(e) => set({ ...s, budget: +e.target.value })}>{[124, 185, 370, 740].map((n) => <option key={n} value={n}>{n} W</option>)}</select></label>
      <label>Phones, 6 W{count('phone')}</label><label>Cameras, 11 W{count('camera')}</label><label>Access points, 22 W{count('ap')}</label>
      <label className="check"><input type="checkbox" checked={s.lldp} onChange={(e) => set({ ...s, lldp: e.target.checked })} />Devices report their real demand (LLDP)</label>
      <label className="check"><input type="checkbox" checked={s.apFirst} onChange={(e) => set({ ...s, apFirst: e.target.checked })} />Access points have priority</label>
    </div>
    <div className="lifebar plain" aria-hidden="true"><i className="pre" style={{ width: `${(r.used / s.budget) * 100}%` }} /><i className="dep" style={{ width: `${((r.reserved - r.used) / s.budget) * 100}%` }} /></div>
    <p className="small"><b className="mono">{num(r.reserved, 1)} W</b> reserved, <b className="mono">{num(r.used)} W</b> really used, <b className="mono">{num(s.budget)} W</b> available</p>
    <div className="table-wrap"><table className="data"><thead><tr><th>Device</th><th>Class</th><th>Connected</th><th>Running</th><th>Without power</th></tr></thead><tbody>
      <tr><td>Phone</td><td>2: 7 W</td>{row('phone')}</tr><tr><td>Camera</td><td>3: 15.4 W</td>{row('camera')}</tr><tr><td>Access point</td><td>4: 30 W</td>{row('ap')}</tr></tbody></table></div>
    <p role="status" className={`decision ${r.dark ? 'deny' : r.reserved > s.budget * 0.8 ? 'ask' : 'allow'}`}>{r.dark ? <><b>{r.dark} devices stay dark.</b> <span>The switch reserves {num(r.wanted, 1)} W for all of them, but has only {num(s.budget)} W.</span></> : r.reserved > s.budget * 0.8 ? <span>Everything runs, but less than 20 % of the budget is left.</span> : <span>Everything runs, with a reserve for new devices.</span>}</p>
    <p className="muted small">All values at the switch port. This switch serves its ports in order and stops at the first device that no longer fits; real switches differ in the details.</p>
  </div>
}

export function PoeLoss({ opts }: { opts: Opts }) {
  const [cls, setCls] = useState(+(opts.class ?? 4)), [m, setM] = useState(+(opts.metres ?? 100)), c = POE_CLASSES[cls - 1], loss = cableLoss(c[1], m)
  return <div>
    <div className="controls radio-inputs">
      <label>Class<select value={cls} onChange={(e) => setCls(+e.target.value)}>{POE_CLASSES.slice(0, 4).map(([n, w]) => <option key={n} value={n}>{n}: {w} W</option>)}</select></label>
      <label>Cable length<select value={m} onChange={(e) => setM(+e.target.value)}>{[10, 30, 50, 70, 100].map((n) => <option key={n} value={n}>{n} m</option>)}</select></label>
    </div>
    <div className="lifebar plain" aria-hidden="true"><i className="pre" style={{ width: `${((c[1] - loss) / c[1]) * 100}%` }} /><i className="dep" style={{ width: `${(loss / c[1]) * 100}%` }} /></div>
    <dl className="facts"><div><dt>Current</dt><dd className="mono">{num((c[1] / 50) * 1000)} mA</dd></div><div><dt>Heat in the cable</dt><dd className="mono">{num(loss, 2)} W</dd></div><div><dt>Left for the device</dt><dd className="mono">{num(c[1] - loss, 2)} W</dd></div><div><dt>Guaranteed by the standard</dt><dd className="mono">{c[2]} W</dd></div></dl>
    <p className="muted small">Calculated with 50 V at the switch and 12.5 ohm for 100 m there and back over two pairs. Heat = current² × resistance.</p>
  </div>
}

export function SnoopTree({ opts }: { opts: Opts }) {
  const [s, set] = useState({ snooping: opts.snooping !== 'off', querier: opts.querier !== 'off', minute: +(opts.minute ?? 0), tv1: 'news', tv2: 'sport' }), r = snoopLoad(s)
  const pick = (k: 'tv1' | 'tv2') => <select value={s[k]} onChange={(e) => set({ ...s, [k]: e.target.value })}><option value="news">News</option><option value="sport">Sport</option><option value="none">switched off</option></select>
  const name = (id: string) => (id === 'tv1' ? <>Screen 1</> : id === 'tv2' ? <>Screen 2</> : id === 'pc' ? <>Office PC</> : <>Card terminal</>), black = s.snooping && !r.alive && (s.tv1 !== 'none' || s.tv2 !== 'none')
  return <div>
    <div className="controls radio-inputs">
      <label>Screen 1 shows{pick('tv1')}</label><label>Screen 2 shows{pick('tv2')}</label>
      <label className="check"><input type="checkbox" checked={s.snooping} onChange={(e) => set({ ...s, snooping: e.target.checked })} />IGMP snooping</label>
      <label className="check"><input type="checkbox" checked={s.querier} onChange={(e) => set({ ...s, querier: e.target.checked })} />A querier asks every 125 seconds</label>
    </div>
    <label className="lifetime">Time since the screens were switched on<input type="range" min={0} max={10} value={s.minute} onChange={(e) => set({ ...s, minute: +e.target.value })} aria-valuetext={`${s.minute} min`} /><b className="mono">{s.minute} min</b></label>
    <p className="small">Two streams of 8 Mbit/s each reach the switch. They leave it here:</p>
    <div className="race">{r.ports.map((p) => <div className="race-row wide" key={p.id}><b>{name(p.id)}</b><div className="race-track"><div className={`race-bar ${p.mbit && p.group === 'none' ? 'lost' : 'win'}`} style={{ left: 0, width: `${(p.mbit / 16) * 100}%` }} /></div><span className="mono small">{p.mbit} Mbit/s</span></div>)}</div>
    <p role="status" className={`decision ${black ? 'deny' : s.snooping ? 'allow' : 'ask'}`}><span>{black ? 'The entries expired after 260 seconds, since nobody asked for members. This switch discards groups it does not know: both screens are black.' : !s.snooping ? 'Without snooping every port carries both streams, whether somebody is watching or not.' : s.querier ? 'Each port receives what it has ordered. The queries keep the entries alive.' : 'It works, but only until the entries expire. Move the time forward.'}</span></p>
    <p className="muted small">Some switches flood unknown groups instead of discarding them. Then the screens keep running, and every port is loaded again.</p>
  </div>
}

export function PortReadings({ opts }: { opts: Opts }) {
  const [n, setN] = useState(+(opts.port ?? 1) - 1), [later, setLater] = useState(false), p = PORTS[n], x = later ? p.second : p.first, in_ = x.crc + x.giants
  return <div>
    <div className="controls radio-inputs">
      <label>Port<select value={n} onChange={(e) => setN(+e.target.value)}>{PORTS.map((q, i) => <option key={q.id} value={i}>{q.id}</option>)}</select></label>
      <label>Reading<select value={later ? 'b' : 'a'} onChange={(e) => setLater(e.target.value === 'b')}><option value="a">first reading, 14:00</option><option value="b">second reading, 15:00</option></select></label>
    </div>
    <pre className="code" translate="no">{`SW1# show interfaces ${p.id}\n${p.id} is up, line protocol is up\n  ${p.mode}-negotiation, media type is ${p.able}BaseTX\n  Last clearing of "show interface" counters never\n  ${x.frames} packets input\n  ${in_} input errors, ${x.crc} CRC, 0 runts, ${x.giants} giants\n  ${x.late} output errors, 0 collisions, ${x.late} late collision\n  Total output drops: ${x.drops}`}</pre>
    <details className="more"><summary>Calculate the difference</summary><div className="table-wrap"><table className="data"><thead><tr><th>Counter</th><th>In this hour</th><th>Per million frames</th></tr></thead><tbody>
      {(['crc', 'giants', 'late', 'drops'] as const).map((k) => <tr key={k}><td>{k === 'crc' ? <>CRC errors</> : k === 'giants' ? <>Giants</> : k === 'late' ? <>Late collisions</> : <>Output drops</>}</td><td className="mono">{num(p.second[k] - p.first[k])}</td><td className="mono">{num(perMillion(p, k), 1)}</td></tr>)}</tbody></table></div></details>
  </div>
}
