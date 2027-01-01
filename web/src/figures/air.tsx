import { useState, type ReactNode } from 'react'
import { BUSY, CH, channelOf, eapCheck, floor, FLOOR, fourAddr, frameTime, level, LIMIT, loraMs, perHour, places, six, spectrum, VOICE, walk, type Eap, type Frame, type Noise, type Part, type Plan, type Region, type Walk, type Way, type Who } from '../../../shared/airtools.ts'

type Opts = Record<string, string>
const Check = ({ on, set, children }: { on: boolean; set: (v: boolean) => void; children: ReactNode }) => <label className="check"><input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} />{children}</label>
const Fact = ({ name, children }: { name: ReactNode; children: ReactNode }) => <div><dt>{name}</dt><dd className="mono">{children}</dd></div>

export function FrameTime({ opts }: { opts: Opts }) {
  const [f, setF] = useState<Frame>({ rate: +(opts.rate ?? 600), bytes: +(opts.bytes ?? 1500), frames: +(opts.frames ?? 1), protect: opts.ask === 'on' }), r = frameTime(f)
  const name: Record<Part, ReactNode> = { wait: <>Waiting until it is free, plus a random time</>, ask: <>Asking for permission and the reply (RTS/CTS)</>, preamble: <>Preamble: “attention, this is how I am sending”</>, data: <>The data itself</>, ack: <>Pause and acknowledgement</> }
  return <div>
    <div className="controls"><label>Data rate<select value={f.rate} onChange={(e) => setF({ ...f, rate: +e.target.value })}>{[6, 24, 54, 150, 600, 1200].map((x) => <option key={x} value={x}>{x} Mbit/s</option>)}</select></label>
      <label>Packet<select value={f.bytes} onChange={(e) => setF({ ...f, bytes: +e.target.value })}><option value={1500}>1500 bytes, a download</option><option value={200}>200 bytes, a phone call</option></select></label>
      <label>Packets in one go<select value={f.frames} onChange={(e) => setF({ ...f, frames: +e.target.value })}>{[1, 8, 32].map((x) => <option key={x} value={x}>{x}</option>)}</select></label></div>
    <div className="controls checks"><Check on={f.protect} set={(x) => setF({ ...f, protect: x })}>Ask for permission first (RTS/CTS)</Check></div>
    <div className="stack-bar airbar" aria-hidden="true">{r.parts.map(([p, t]) => <span key={p} className={`p-${p}`} style={{ flexGrow: t }} />)}</div>
    <div className="table-wrap"><table className="data"><thead><tr><th>Part</th><th>Time</th></tr></thead><tbody>{r.parts.map(([p, t]) => <tr key={p}><td><i className={`sw p-${p}`} />{name[p]}</td><td className="mono">{`${Math.round(t)} µs`}</td></tr>)}</tbody></table></div>
    <dl className="facts"><Fact name="Together">{`${Math.round(r.total)} µs`}</Fact><Fact name="Share of the data">{`${Math.round(r.useful * 100)} %`}</Fact><Fact name="What remains of the speed">{`${r.mbps.toFixed(1)} Mbit/s`}</Fact></dl>
    <p role="status" className={`decision ${r.useful > 0.6 ? 'allow' : r.useful > 0.3 ? 'ask' : 'deny'}`}><span>{r.useful > 0.6 ? 'Most of the time is spent on data. The fixed costs hardly matter here.' : r.useful > 0.3 ? 'Around half of the time is spent on waiting and confirming.' : 'Almost the whole time goes into waiting and confirming. A faster rate would change next to nothing.'}</span></p>
  </div>
}

export function FourAddresses({ opts }: { opts: Opts }) {
  const [w, setW] = useState<Way>((opts.way as Way) ?? 'up'), r = fourAddr(w)
  const who: Record<Who, ReactNode> = { laptop: <>Laptop</>, ap: w === 'mesh' ? <>Access point 1</> : <>Access point (BSSID)</>, ap2: <>Access point 2</>, server: <>Server</> }
  const role = [<>Who is to receive this frame on the air</>, <>Who is sending it on the air</>, w === 'down' ? <>Where it comes from originally</> : <>Where it goes in the end</>, <>Where it comes from originally</>]
  return <div>
    <div className="controls"><label>Which way does the frame take?<select value={w} onChange={(e) => setW(e.target.value as Way)}><option value="up">Laptop to server, over the air</option><option value="down">Server to laptop, over the air</option><option value="mesh">From access point 1 to access point 2 by radio</option></select></label></div>
    <div className="table-wrap"><table className="data"><thead><tr><th>Field</th><th>Task</th><th>Contains</th></tr></thead><tbody>{r.a.map((x, k) => <tr key={k}><td>{`Address ${k + 1}`}</td><td>{x ? role[k] : <span className="muted">not present</span>}</td><td className={x ? 'ok-text' : 'muted'}>{x ? who[x] : '–'}</td></tr>)}</tbody></table></div>
    <dl className="facts"><Fact name="To DS / From DS">{`${r.ds[0]} / ${r.ds[1]}`}</Fact><Fact name="Destination in the cable">{who[r.wire[0]]}</Fact><Fact name="Source in the cable">{who[r.wire[1]]}</Fact></dl>
    <p role="status" className="decision"><span>{{ up: 'The access point is in the frame on the air, but it does not appear in the cable. For the switch, the laptop itself seems to be plugged in.', down: 'The laptop sees the address of the access point as the sender on the air, and the server as the origin.', mesh: 'Only between two access points are all four addresses needed. An ordinary client cannot pass on frames for others: it lacks the fourth.' }[w]}</span></p>
  </div>
}

export function CorridorWalk({ opts }: { opts: Opts }) {
  const [w, setW] = useState<Walk>({ power: +(opts.power ?? 20), gap: +(opts.gap ?? 30), k: opts.k === 'on', r: opts.r === 'on' }), r = walk(w)
  const X = (m: number) => 50 + (m / w.gap) * 690, Y = (v: number) => 24 + ((-30 - v) / 60) * 200, line = (f: (x: number) => number) => Array.from({ length: w.gap * 2 + 1 }, (_, i) => `${i ? 'L' : 'M'}${X(i / 2).toFixed(1)} ${Y(Math.max(-90, Math.min(-30, f(i / 2)))).toFixed(1)}`).join('')
  return <div>
    <div className="controls"><label>Transmit power<select value={w.power} onChange={(e) => setW({ ...w, power: +e.target.value })}>{[8, 11, 14, 17, 20].map((x) => <option key={x} value={x}>{x} dBm</option>)}</select></label>
      <label>Distance between the access points<select value={w.gap} onChange={(e) => setW({ ...w, gap: +e.target.value })}>{[20, 30, 45].map((x) => <option key={x} value={x}>{x} m</option>)}</select></label></div>
    <div className="controls checks"><Check on={w.k} set={(x) => setW({ ...w, k: x })}>802.11k: list of neighbours</Check><Check on={w.r} set={(x) => setW({ ...w, r: x })}>802.11r: keys prepared</Check></div>
    <div className="topo-scroll"><svg className="signal walk" viewBox="0 0 760 262" role="img" aria-label="Signal of both access points along the corridor">
      {[-40, LIMIT, -80].map((v) => <g key={v}><line x1={50} x2={740} y1={Y(v)} y2={Y(v)} /><text x={8} y={Y(v) + 4}>{v}</text></g>)}
      <path d={line((x) => level(w.power, x))} /><path className="two" d={line((x) => level(w.power, w.gap - x))} />
      {r.change !== null && <><line className="mark" x1={X(r.change)} x2={X(r.change)} y1={24} y2={224} /><text x={X(r.change)} y={16} textAnchor="middle">{`${r.change} m`}</text></>}
      <text x={50} y={248}>AP1</text><text x={740} y={248} textAnchor="end">AP2</text></svg></div>
    <dl className="facts"><Fact name="Signal before the change">{`${Math.round(r.before)} dBm`}</Fact><Fact name="Signal of AP2 at this point">{`${Math.round(r.after)} dBm`}</Fact><Fact name="Gap in the call">{r.change === null ? '–' : `${r.pause} ms`}</Fact></dl>
    <p role="status" className={`decision ${r.change === null ? 'deny' : r.hole > 8 ? 'ask' : r.pause > 150 ? 'ask' : 'allow'}`}><span>{r.change === null ? 'The phone never changes. Even directly below AP2, it hears AP1 well enough and stays.' : r.hole > 8 ? 'The phone changes, but for several metres neither access point is strong enough for a call.' : r.pause > 150 ? 'The phone changes in time, but the gap can be heard.' : 'The phone changes in time, and nobody hears the gap.'}</span></p>
    <p className="muted small">{`The phone begins to search below ${LIMIT} dBm and changes if the other one is at least 8 dB stronger. Calls need ${VOICE} dBm. Every make has its own values.`}</p>
  </div>
}

export function SixGigahertz({ opts }: { opts: Opts }) {
  const [region, setRegion] = useState<Region>((opts.region as Region) ?? 'eu'), [width, setWidth] = useState(+(opts.width ?? 80)), r = six(region, width), per = width / 20, all = 100
  return <div>
    <div className="controls"><label>Region<select value={region} onChange={(e) => setRegion(e.target.value as Region)}><option value="eu">Europe, 5945 to 6425 MHz</option><option value="us">USA, 5925 to 7125 MHz</option></select></label>
      <label>Channel width<select value={width} onChange={(e) => setWidth(+e.target.value)}>{[20, 40, 80, 160, 320].map((x) => <option key={x} value={x}>{x} MHz</option>)}</select></label></div>
    <div className="sixband" role="img" aria-label="Channels of the 6 GHz band">{r.channels.map((c, i) => { const b = Math.floor(i / per); return <span key={c} className={`${b >= r.blocks ? 'rest' : b % 2 ? 'odd' : ''}${r.psc.includes(c) ? ' psc' : ''}`}>{c}</span> })}</div>
    <dl className="facts"><Fact name="Channels of 20 MHz">{r.channels.length}</Fact><Fact name="Channels of this width">{r.blocks}</Fact><Fact name="Preferred scanning channels">{r.psc.length}</Fact></dl>
    <p role="status" className={`decision ${r.blocks >= 6 ? 'allow' : r.blocks >= 3 ? 'ask' : 'deny'}`}><span>{r.blocks >= 6 ? 'Enough channels for neighbouring access points to keep out of each other’s way.' : r.blocks >= 3 ? 'Just enough for a few access points. On a larger floor, neighbours share a channel.' : 'One single channel: all access points that hear each other take turns.'}</span></p>
    <p className="muted small">{`Marked numbers are preferred scanning channels. Listening for ${all} ms on each: ${(r.channels.length * all) / 1000} s for all channels, ${(r.psc.length * all) / 1000} s for the marked ones.`}</p>
  </div>
}

export function EapCheck({ opts }: { opts: Opts }) {
  const [e, setE] = useState<Eap>({ method: (opts.method as 'peap') ?? 'peap', ca: (opts.ca as 'own') ?? 'none', name: opts.name === 'on', server: (opts.server as 'real') ?? 'selfsigned' }), r = eapCheck(e)
  return <div>
    <div className="controls"><label>Login<select value={e.method} onChange={(x) => setE({ ...e, method: x.target.value as 'peap' })}><option value="peap">PEAP: user name and password</option><option value="tls">EAP-TLS: certificate of the laptop</option></select></label>
      <label>The laptop trusts<select value={e.ca} onChange={(x) => setE({ ...e, ca: x.target.value as 'own' })}><option value="none">Any certificate, no check</option><option value="public">Every public CA</option><option value="own">Only the company’s own CA</option></select></label>
      <label>Who answers?<select value={e.server} onChange={(x) => setE({ ...e, server: x.target.value as 'real' })}><option value="real">The company’s RADIUS server</option><option value="selfsigned">A stranger with a self-made certificate</option><option value="bought">A stranger with a public certificate</option></select></label></div>
    <div className="controls checks"><Check on={e.name} set={(x) => setE({ ...e, name: x })}>The name must be radius.firm.test</Check></div>
    <p role="status" className={`decision ${r === 'in' ? 'allow' : r === 'hash' || r === 'lured' ? 'deny' : e.server === 'real' ? 'ask' : 'allow'}`}><span>{r === 'in' ? 'The laptop is connected, and it has talked to the right server.' : r === 'hash' ? 'The stranger receives the user name and a password hash that can be cracked at leisure.' : r === 'lured' ? 'No password is lost, but the laptop is now connected to the stranger’s network.' : r === 'stop-name' ? 'Domain suffix mismatch. The certificate is genuine, but it belongs to somebody else.' : e.server === 'real' ? 'The laptop rejects its own company: the certificate comes from the company’s CA, and the laptop only knows public ones.' : 'unable to get local issuer certificate. The laptop breaks off before it says who it is.'}</span></p>
    {r === 'in' && (e.ca === 'none' || !e.name) && <p className="muted small">It works, and that is exactly the trap: nobody notices that the check is incomplete. Now let a stranger answer.</p>}
  </div>
}

export function Spectrum({ opts }: { opts: Opts }) {
  const [on, setOn] = useState<Noise[]>((opts.on ?? 'neighbour,camera').split(',').filter((x): x is Noise => x in BUSY)), [view, setView] = useState(opts.view === 'all' ? 'all' : 'wifi'), r = spectrum(on), v = view === 'all' ? r.busy : r.seen
  const label: Record<Noise, ReactNode> = { neighbour: <>Neighbour’s Wi-Fi on channel 1</>, microwave: <>Microwave oven</>, camera: <>Analogue camera near channel 11</>, bluetooth: <>Bluetooth headsets</> }
  return <div>
    <div className="controls"><label>Measuring device<select value={view} onChange={(e) => setView(e.target.value)}><option value="wifi">Wi-Fi scanner app</option><option value="all">Spectrum analyser</option></select></label></div>
    <div className="controls checks">{(Object.keys(BUSY) as Noise[]).map((n) => <Check key={n} on={on.includes(n)} set={(x) => setOn(x ? [...on, n] : on.filter((y) => y !== n))}>{label[n]}</Check>)}</div>
    <div className="table-wrap"><table className="data"><thead><tr><th>Channel</th><th>Occupied according to the device</th><th>What a laptop really gets</th></tr></thead><tbody>{CH.map((c, i) => <tr key={c}><td className="mono">{c}</td><td><span className="meter"><span style={{ width: `${v[i]}%` }} /></span> <span className="mono">{`${v[i]} %`}</span></td><td className={100 - r.busy[i] < 50 ? 'err' : 'ok-text'}>{100 - r.busy[i] === 0 ? <>Nothing, it waits for ever</> : 100 - r.busy[i] < 50 ? <>Less than half of the time</> : <>Most of the time</>}</td></tr>)}</tbody></table></div>
    <p role="status" className={`decision ${view === 'wifi' && r.fooled ? 'deny' : 'allow'}`}><span>{view === 'wifi' && r.fooled ? 'The scanner recommends a channel on which hardly anything works. It only sees networks, not energy.' : view === 'wifi' ? 'Here, the scanner is not wrong: what disturbs is another Wi-Fi, or nothing at all.' : 'The analyser shows every kind of energy. It does not say who sends it, but the pattern gives it away.'}</span></p>
    <dl className="facts"><Fact name="Best channel">{r.best}</Fact></dl>
  </div>
}

export function FloorPlan({ opts }: { opts: Opts }) {
  const [p, setP] = useState<Plan>({ place: (opts.place as 'corridor') ?? 'corridor', power: +(opts.power ?? 14), channels: (opts.channels as 'five') ?? 'five', wall: +(opts.wall ?? 10) }), [view, setView] = useState<'best' | 'second' | 'rivals'>((opts.view as 'best') ?? 'best'), r = floor(p), aps = places(p.place)
  const band = (c: (typeof r.cells)[number]) => view === 'rivals' ? (c.rivals === 0 ? 'good' : c.rivals === 1 ? 'mid' : 'bad') : ((x) => (x >= (view === 'best' ? VOICE : -75) ? 'good' : x >= (view === 'best' ? -75 : -82) ? 'mid' : 'bad'))(view === 'best' ? c.best : c.second)
  const legend = { best: [<>−67 dBm or better</>, <>−67 to −75 dBm</>, <>weaker</>], second: [<>−75 dBm or better</>, <>−75 to −82 dBm</>, <>weaker</>], rivals: [<>channel alone</>, <>shared with one</>, <>shared with several</>] }[view]
  const ok = r.voice >= 95 && r.sharing <= 25
  return <div>
    <div className="controls"><label>Access points<select value={p.place} onChange={(e) => setP({ ...p, place: e.target.value as 'corridor' })}><option value="corridor">5 in the corridor</option><option value="rooms">10, one in every second room</option></select></label>
      <label>Walls to the corridor<select value={p.wall} onChange={(e) => setP({ ...p, wall: +e.target.value })}><option value={4}>Plasterboard, 4 dB</option><option value={10}>Brick, 10 dB</option><option value={25}>Fire door and tiled bathroom, 25 dB</option></select></label>
      <label>Transmit power<select value={p.power} onChange={(e) => setP({ ...p, power: +e.target.value })}>{[8, 11, 14, 17, 20].map((x) => <option key={x} value={x}>{x} dBm</option>)}</select></label>
      <label>Channels<select value={p.channels} onChange={(e) => setP({ ...p, channels: e.target.value as 'five' })}><option value="same">All on channel 36</option><option value="two">Two, alternating</option><option value="five">Five different ones</option></select></label>
      <label>The map shows<select value={view} onChange={(e) => setView(e.target.value as 'best')}><option value="best">Strongest access point</option><option value="second">Second strongest access point</option><option value="rivals">Others on the same channel</option></select></label></div>
    <div className="topo-scroll"><svg className="floorplan" viewBox={`-1 -1 ${FLOOR.w + 2} ${FLOOR.h + 2}`} role="img" aria-label="Floor plan with coverage">
      {r.cells.map((c) => <rect key={`${c.x}-${c.y}`} className={band(c)} x={c.x - 1} y={c.y - 1} width={2} height={2} />)}
      {Array.from({ length: FLOOR.w / FLOOR.room + 1 }, (_, i) => <g key={i}><line x1={i * 6} x2={i * 6} y1={0} y2={FLOOR.top} /><line x1={i * 6} x2={i * 6} y1={FLOOR.bottom} y2={FLOOR.h} /></g>)}
      {[0, FLOOR.top, FLOOR.bottom, FLOOR.h].map((y) => <line key={y} x1={0} x2={FLOOR.w} y1={y} y2={y} />)}
      {aps.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={1.5} /><text x={x} y={y + 0.5} textAnchor="middle">{channelOf(p.channels, i)}</text></g>)}</svg></div>
    <div className="floorkey">{legend.map((x, i) => <span key={i}><i className={['good', 'mid', 'bad'][i]} />{x}</span>)}</div>
    <dl className="facts"><Fact name="Rooms fit for calls">{`${r.voice} %`}</Fact><Fact name="Second access point in reach">{`${r.second} %`}</Fact><Fact name="Rooms that share their channel">{`${r.sharing} %`}</Fact></dl>
    <p role="status" className={`decision ${ok ? 'allow' : r.voice < 95 ? 'deny' : 'ask'}`}><span>{ok ? 'Calls work in practically all rooms, and the access points keep out of each other’s way.' : r.voice < 95 ? 'In some rooms, the signal is too weak for calls. The corridor looks fine all the same.' : 'The signal is strong enough everywhere, but many rooms share their channel with a neighbour.'}</span></p>
  </div>
}

export function LoraAir({ opts }: { opts: Opts }) {
  const [sf, setSf] = useState(+(opts.sf ?? 7)), [data, setData] = useState(+(opts.data ?? 20)), ms = loraMs(sf, data + 13), n = perHour(ms)
  return <div>
    <div className="controls"><label>Spreading factor<select value={sf} onChange={(e) => setSf(+e.target.value)}><option value={7}>SF7: fast, short reach</option><option value={8}>SF8</option><option value={9}>SF9</option><option value={10}>SF10</option><option value={11}>SF11</option><option value={12}>SF12: slow, long reach</option></select></label>
      <label>Data per message<select value={data} onChange={(e) => setData(+e.target.value)}>{[10, 20, 50].map((x) => <option key={x} value={x}>{x} bytes</option>)}</select></label></div>
    <dl className="facts"><Fact name="Time on the air">{`${Math.round(ms)} ms`}</Fact><Fact name="Messages per hour at most">{n}</Fact><Fact name="Shortest interval">{n >= 60 ? `${Math.ceil(3600 / n)} s` : `${(60 / n).toFixed(1)} min`}</Fact></dl>
    <p role="status" className={`decision ${n >= 60 ? 'allow' : n >= 20 ? 'ask' : 'deny'}`}><span>{n >= 60 ? 'One reading per minute is possible. For a sensor, that is plenty.' : n >= 20 ? 'Enough for one reading every few minutes, not for anything that must react at once.' : 'A few messages per hour. That is enough for a water meter, and for hardly anything else.'}</span></p>
    <p className="muted small">In Europe, most LoRaWAN channels may be used for 1 % of the time by each device. The battery thanks you for every millisecond as well.</p>
  </div>
}
