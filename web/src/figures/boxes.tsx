import { useState, type ReactNode } from 'react'
import { cable, CABLES, CLI, CLICMDS, firewall, inside2, prompt, saved, SEGS, STAGES, type, type Box, type Cable, type Why } from '../../../shared/boxtools.ts'

type Opts = Record<string, string>
const Fact = ({ name, children }: { name: ReactNode; children: ReactNode }) => <div><dt>{name}</dt><dd className="mono">{children}</dd></div>

export function StateTable({ opts }: { opts: Opts }) {
  const [state, setS] = useState(opts.mode !== 'stateless'), [n, setN] = useState(Math.min(SEGS.length, Math.max(0, +(opts.step ?? 0)))), r = firewall(state, n), last = r.log[n - 1]
  const tell = ['The PC opens a web page: the first packet goes out.', 'The web server answers.', 'The PC confirms. The conversation is under way.', 'A stranger tries to reach SSH on the PC.', 'The stranger tries again and sends from port 443.', 'The PC closes the connection.', 'A late packet of the web server arrives.']
  const why: Record<Why, ReactNode> = { out: <>Rule 1: inside to port 443</>, table: <>In the connection table</>, high: <>Rule 2: from port 443 to high ports</>, none: <>No rule: discarded</> }
  return <div>
    <div className="controls radio-inputs"><label>Firewall<select value={state ? 'stateful' : 'stateless'} onChange={(e) => setS(e.target.value === 'stateful')}><option value="stateful">Stateful: with a table</option><option value="stateless">Stateless: every packet on its own</option></select></label></div>
    <pre className="ringcmd" translate="no">{['1  permit tcp 192.168.1.0/24 -> any port 443', ...(state ? [] : ['2  permit tcp any port 443 -> 192.168.1.0/24 port 1024-65535']), '   deny   any any  (implicit)'].join('\n')}</pre>
    <div className="cmd-row"><button type="button" className="btn primary" disabled={n === SEGS.length} onClick={() => setN(n + 1)}>Next packet</button><button type="button" className="btn ghost" onClick={() => setN(0)}>Start again</button></div>
    {n > 0 && <p className="case-says">{tell[n - 1]}</p>}
    <div className="table-wrap"><table className="data"><thead><tr><th>Packet</th><th>Flags</th><th>Firewall</th><th>Why?</th></tr></thead><tbody>{r.log.map((x, i) => <tr key={i}><td className="mono small">{`${x.seg.s}:${x.seg.sp} → ${x.seg.d}:${x.seg.dp}`}</td><td className="mono small">{x.seg.flag}</td><td><span className={x.pass ? 'ok-text' : 'err'}>{x.pass ? <>lets it through</> : <>discards it</>}</span></td><td>{why[x.why]}</td></tr>)}{!n && <tr><td colSpan={4} className="muted">No packet has arrived yet.</td></tr>}</tbody></table></div>
    {state && <dl className="facts"><Fact name="Connection table">{r.table.length ? r.table.map(([k, v]) => <b key={k}>{`${k}  ${v}`}</b>) : '–'}</Fact></dl>}
    {last && <p role="status" className={`decision ${n < 5 || n === 6 || state ? 'allow' : 'deny'}`}><span>{state ? n < 2 ? 'One rule was enough, and the firewall has made a note of the connection.' : n < 4 ? 'The reply needs no rule of its own: it belongs to a noted connection.' : n < 6 ? 'No entry, no rule, no way in. The source port does not impress this firewall.' : 'The entry has gone, and with it the permission.' : n < 5 ? 'For the replies, a second rule keeps the high ports open all the time.' : n === 6 ? 'This filter does not notice that a conversation has ended. It did not know that there was one.' : 'This packet belongs to no connection, and yet rule 2 lets it in. Anybody can choose port 443 as a source.'}</span></p>}
  </div>
}

export function FramePath({ opts }: { opts: Opts }) {
  const [box, setB] = useState<Box>((opts.device as Box) ?? 'switch'), [n, setN] = useState(0), id = STAGES[box][n], h = inside2(box, n), old = inside2(box, Math.max(0, n - 1)), end = n === STAGES[box].length - 1
  const text: Record<string, ReactNode> = {
    in: <>The signal arrives at port 1. The port turns it back into bits.</>, refresh: <>The hub freshens up the signal. It reads nothing.</>, all: <>It goes out of all the other ports at the same time.</>, fcs: <>The checksum is right. A damaged frame would end here.</>, learn: <>The source MAC is noted: PC1 is behind port 1.</>,
    mac: <>The destination MAC is looked up in the table: port 4.</>, queue: <>The frame waits in the queue of the outgoing port until it is its turn.</>, out: <>The bits leave the port as a fresh signal.</>, mine: <>Checksum right, and the destination MAC is my own: so I may look inside.</>, strip: <>The Ethernet header is removed. It has done its work.</>,
    route: <>The destination IP is looked up in the routing table: 10.0.0.0/24, out of g0/1.</>, ttl: <>TTL one less. If it became 0, the packet would end here.</>, wrap: <>A new Ethernet header, with new MAC addresses and a new checksum.</>,
  }
  const cell = (k: 'smac' | 'dmac' | 'sip' | 'dip' | 'ttl', eth = false) => <td className={`mono ${h[k] !== old[k] || (eth && h.eth !== old.eth) ? 'warn-text' : ''}`}>{eth && !h.eth ? '–' : h[k]}</td>
  return <div>
    <div className="controls radio-inputs"><label>Device<select value={box} onChange={(e) => { setB(e.target.value as Box); setN(0) }}><option value="hub">Hub</option><option value="switch">Switch</option><option value="router">Router</option></select></label></div>
    <ol className="dots" aria-hidden="true">{STAGES[box].map((s, i) => <li key={s} className={i <= n ? 'on' : ''} />)}</ol>
    <p role="status" className="case-says">{text[id]}</p>
    <div className="table-wrap"><table className="data"><tbody><tr><th>Source MAC</th>{cell('smac', true)}</tr><tr><th>Destination MAC</th>{cell('dmac', true)}</tr><tr><th>Source IP</th>{cell('sip')}</tr><tr><th>Destination IP</th>{cell('dip')}</tr><tr><th>TTL</th>{cell('ttl')}</tr></tbody></table></div>
    <div className="cmd-row"><button type="button" className="btn primary" disabled={end} onClick={() => setN(n + 1)}>Next step</button><button type="button" className="btn ghost" disabled={!n} onClick={() => setN(n - 1)}>One step back</button></div>
    {end && <p className="decision allow"><span>{box === 'hub' ? 'Nothing was read, nothing was decided: layer 1.' : box === 'switch' ? 'The switch has read the Ethernet header and changed nothing: layer 2.' : 'The router has read the IP header and written a new Ethernet header: layer 3.'}</span></p>}
  </div>
}

const INK: Record<string, string> = { o: '#f08c2e', g: '#35b26f', b: '#4b8bf5', n: '#a8744a' }
export function CablePins({ opts }: { opts: Opts }) {
  const [c, setC] = useState<Cable>((opts.cable as Cable) ?? 'good'), [show, setShow] = useState(false), r = cable(c)
  const ab: Record<Cable, string> = { good: 'A', cross: 'B', open: 'C', split: 'D', long: 'E' }
  const wire = (w: string, y1: number, y2: number, i: number) => { const ink = INK[w.replace('w', '')], d = `M96 ${y1}C190 ${y1} 250 ${y2} 344 ${y2}`; return <g key={i}><path d={d} stroke={ink} strokeWidth={5} fill="none" />{w.startsWith('w') && <path d={d} stroke="#fff" strokeWidth={2.4} strokeDasharray="9 7" fill="none" />}</g> }
  const verdict: Record<Cable, string> = { good: 'Everything is right: T568B at both ends, 38 m.', cross: 'T568B on the left, T568A on the right: a crossover cable. Modern ports compensate for it, but it does not belong in a wall.', open: 'The pair 4/5 is interrupted. 100 Mbit/s still works with the other pairs, gigabit does not.', split: 'All eight wires are connected, and nevertheless it is wrong: pins 3 and 6 belong to two different pairs, so the twisting protects neither. This is the fault that a cheap tester does not see.', long: 'Wired correctly, but 112 m long. The lamps do not measure length; a certifier does.' }
  return <div>
    <ul className="chips">{CABLES.map((k) => <li key={k}><button type="button" className={c === k ? 'on' : ''} aria-pressed={c === k} onClick={() => { setC(k); setShow(false) }}>{`Cable ${ab[k]}`}</button></li>)}</ul>
    <div className="topo-scroll"><svg className="scale pins" viewBox="56 0 328 232" role="img" aria-label="Eight wires from the left plug to the right plug">{r.left.map((w, i) => { const to = r.lamps[i]; return to ? wire(w, 24 + i * 26, 24 + (to - 1) * 26, i) : <g key={i}><path d={`M96 ${24 + i * 26}h70`} stroke={INK[w.replace('w', '')]} strokeWidth={5} /><path d={`M274 ${24 + i * 26}h70`} stroke={INK[w.replace('w', '')]} strokeWidth={5} /></g> })}
      {r.left.map((_, i) => <g key={i}><text className="num" x={80} y={28 + i * 26} textAnchor="end">{i + 1}</text><text className="num" x={360} y={28 + i * 26}>{i + 1}</text></g>)}</svg></div>
    <dl className="facts"><Fact name="Lamps of the tester, left 1 to 8">{r.lamps.map((l) => l || '–').join(' ')}</Fact><Fact name="Link">{`${r.rate} Mbit/s`}</Fact><Fact name="Errors at the port">{r.errors ? <>rising</> : <>none</>}</Fact></dl>
    <p><button type="button" className="btn" onClick={() => setShow(true)}>Show the verdict</button></p>
    {show && <p role="status" className={`decision ${c === 'good' ? 'allow' : c === 'cross' ? 'ask' : 'deny'}`}><span>{verdict[c]}</span></p>}
  </div>
}

export function CliModes() {
  const [c, set] = useState(CLI), safe = saved(c)
  const mode = { user: <>User mode: looking only</>, exec: <>Privileged mode: show, test, save</>, config: <>Configuration of the whole device</>, if: <>Configuration of one port</> }
  return <div>
    <pre className="ringcmd cli" translate="no">{[...c.log, `${prompt(c)} `].join('\n')}</pre>
    <div className="cmd-row">{CLICMDS.map((k) => <button type="button" key={k} className="btn small mono" onClick={() => set(type(c, k))}>{k}</button>)}<button type="button" className="btn ghost small" onClick={() => set(CLI)}>Start again</button></div>
    <dl className="facts"><Fact name="You are here">{mode[c.mode]}</Fact><Fact name="Active and stored">{safe ? <>the same</> : <>different</>}</Fact></dl>
    <p role="status" className={`decision ${!c.ok ? 'deny' : safe ? 'allow' : 'ask'}`}><span>{!c.ok ? 'The command exists, but not in this mode. The prompt tells you where you are.' : safe ? c.log.length ? 'Nothing would be lost if the device restarted now.' : 'Name the port g0/5 “Printer”, and make sure that the name survives a restart.' : 'The change is active but not stored. A power failure would undo it.'}</span></p>
  </div>
}
