import { useState, type ReactNode } from 'react'
import { BODIES, DECIDES, DOCS, measured, PLANS, SPOTS, VERDICTS, type Body, type Spot, type Verdict } from '../../../shared/starttools.ts'

type Opts = Record<string, string>
const Fact = ({ name, children }: { name: ReactNode; children: ReactNode }) => <div><dt>{name}</dt><dd className="mono">{children}</dd></div>
const Range = ({ label, show, ...p }: { label: ReactNode; show: ReactNode; min: number; max: number; step: number; value: number; set: (v: number) => void }) => <label>{label}<span className="range"><input type="range" min={p.min} max={p.max} step={p.step} value={p.value} onChange={(e) => p.set(+e.target.value)} /><b className="mono">{show}</b></span></label>
const Next = ({ n, of, set }: { n: number; of: number; set: (n: number) => void }) => <p><button type="button" className="btn" onClick={() => set((n + 1) % of)}>Next one</button> <span className="muted mono">{`${n + 1} / ${of}`}</span></p>

export function WhoDecides({ opts }: { opts: Opts }) {
  const [n, setN] = useState(Math.min(DECIDES.length, Math.max(1, +(opts.case ?? 1))) - 1), [pick, setP] = useState<Body | null>(null), right = DECIDES[n]
  const ask = ['How does TCP repeat a lost segment?', 'How fast may Wi-Fi send on a channel of 80 MHz?', 'Which colour goes to pin 1 of a network plug?', 'Who may use port number 443 for which service?', 'With which command does this switch show its neighbours?', 'May I record the traffic of other people?', 'How is a VLAN tag built into the Ethernet frame?', 'Which addresses are reserved for private networks?']
  const why = ['TCP is an Internet protocol. Its rules are in an RFC of the IETF.', 'Everything about Wi-Fi as a technology is in IEEE 802.11. The Wi-Fi Alliance only tests the products.', 'Cabling and pin assignment: TIA-568, or ISO/IEC 11801 internationally.', 'IANA keeps the lists: port numbers, protocol numbers, address blocks.', 'Commands are not standardised. Only the manual of this model and this software version counts.', 'No technical document answers this. The law of your country and the rules of the network’s owner do.', 'Ethernet and everything in its frame belongs to the IEEE: 802.3 and, for VLANs, 802.1Q.', 'RFC 1918 of the IETF. IANA administers the list, but the rule is in the RFC.']
  const name: Record<Body, ReactNode> = { ietf: <>IETF: an RFC</>, ieee: <>IEEE 802</>, tia: <>TIA or ISO/IEC: cabling</>, iana: <>IANA: a list of numbers</>, vendor: <>The manual of the vendor</>, law: <>Law and owner of the network</> }
  return <div>
    <p className="case-says">{ask[n]}</p><p className="muted">Where do you look it up?</p>
    <ul className="chips">{BODIES.map((b) => <li key={b}><button type="button" className={pick === b ? 'on' : ''} aria-pressed={pick === b} onClick={() => setP(b)}>{name[b]}</button></li>)}</ul>
    {pick && <p role="status" className={`decision ${pick === right ? 'allow' : 'deny'}`}><span>{pick === right ? why[n] : 'This body decides other questions. Ask yourself: Internet protocol, local network, cable, number, device, or people?'}</span></p>}
    <Next n={n} of={DECIDES.length} set={(k) => { setN(k); setP(null) }} />
  </div>
}

export function RfcCard({ opts }: { opts: Opts }) {
  const [n, setN] = useState(Math.min(DOCS.length, Math.max(1, +(opts.doc ?? 1))) - 1), [pick, setP] = useState<Verdict | null>(null), d = DOCS[n]
  const name: Record<Verdict, ReactNode> = { read: <>A valid standard: rely on it</>, successor: <>Replaced: read the successor</>, advice: <>Recognised practice: follow it</>, info: <>Information, not a standard</>, joke: <>An April Fools’ joke</>, draft: <>A draft: do not build on it</> }
  const why: Record<Verdict, string> = { read: 'Standards Track with an STD number: the highest degree. It also names what it replaces.', successor: '“Obsoleted by” ends the matter. The old text stays online for ever, and search engines love it.', advice: 'A Best Current Practice has been agreed upon like a standard. It says how something should be operated.', info: 'The IETF publishes it so that everybody knows about it. These addresses are nevertheless used in every good example, also here.', joke: 'Look at the date. “Avian carriers” are pigeons. Yet the document has a genuine RFC number.', draft: 'A draft expires after six months and may say the opposite tomorrow. Anybody can submit one.' }
  return <div>
    <pre className="ringcmd" translate="no">{[d.id, ...d.lines.map(([k, v]) => `${k}:`.padEnd(14) + v)].join('\n')}</pre>
    <p className="muted">A colleague bases a decision on this document. What do you say?</p>
    <ul className="chips">{VERDICTS.map((v) => <li key={v}><button type="button" className={pick === v ? 'on' : ''} aria-pressed={pick === v} onClick={() => setP(v)}>{name[v]}</button></li>)}</ul>
    {pick && <p role="status" className={`decision ${pick === d.verdict ? 'allow' : 'deny'}`}><span>{pick === d.verdict ? why[d.verdict] : <>Look at this line again: <code translate="no">{d.lines[d.clue].join(': ')}</code></>}</span></p>}
    <Next n={n} of={DOCS.length} set={(k) => { setN(k); setP(null) }} />
  </div>
}

export function SafeLab({ opts }: { opts: Opts }) {
  const [n, setN] = useState(Math.min(PLANS.length, Math.max(1, +(opts.case ?? 1))) - 1), [pick, setP] = useState<Spot | null>(null), ok = PLANS[n], best = ok[0]
  const plan = ['See what my own browser sends when I open a page', 'Pull out the cable of a router and watch what happens', 'See how a password looks in unencrypted traffic', 'Change the IP address of a network card', 'Scan the printers at work for open ports', 'Record the Wi-Fi of the café in order to see what the others are doing', 'Record the connection of a colleague who has asked for help', 'Practise display filters']
  const place: Record<Spot, ReactNode> = { sim: <>In the simulator</>, file: <>In a prepared capture</>, own: <>On my own computer and network</>, ask: <>Only with written permission</>, never: <>Nowhere</> }
  const why = ['Your own computer, your own traffic. Keep the file to yourself all the same: it contains cookies and names.', 'Nothing breaks in the simulator, and you can try it ten times.', 'Passwords of real people have no place in an exercise. Prepared files contain invented ones.', 'Your own computer. Write down the old value first, then you can always get back.', 'The network belongs to your employer. A scan can look like an attack and can disturb old devices. First the permission, with date and scope.', 'The others have not agreed, and in many countries this is a criminal offence. Curiosity is not a reason.', 'The request by word of mouth is a good beginning. Note purpose, time and who may see the file, because it can contain things of third parties as well.', 'Any capture of your own or a prepared one will do.']
  return <div>
    <p className="case-says">{plan[n]}</p>
    <ul className="chips">{SPOTS.map((s) => <li key={s}><button type="button" className={pick === s ? 'on' : ''} aria-pressed={pick === s} onClick={() => setP(s)}>{place[s]}</button></li>)}</ul>
    {pick && <p role="status" className={`decision ${pick === best ? 'allow' : ok.includes(pick) ? 'ask' : 'deny'}`}><span>{ok.includes(pick) ? why[n] : pick === 'never' ? 'There is a place for this exercise. Who owns the network, and whose data would you see?' : best === 'never' ? 'Whose conversations would you be reading there?' : best === 'ask' ? 'This network or this conversation does not belong to you. What is missing?' : 'This is not the right place. What could break, and whose data would you see?'}</span></p>}
    <Next n={n} of={PLANS.length} set={(k) => { setN(k); setP(null) }} />
  </div>
}

export function UnitCheck({ opts }: { opts: Opts }) {
  const [mb, setMb] = useState(+(opts.mb ?? 250)), [sec, setS] = useState(+(opts.seconds ?? 22)), [line, setL] = useState(+(opts.line ?? 100)), m = measured(mb, sec, line)
  return <div>
    <div className="controls"><Range label="Downloaded" show={`${mb} MB`} min={10} max={1000} step={10} value={mb} set={setMb} /><Range label="Time" show={`${sec} s`} min={1} max={120} step={1} value={sec} set={setS} /><label>Rate in the contract<select value={line} onChange={(e) => setL(+e.target.value)}>{[16, 50, 100, 250, 1000].map((k) => <option key={k} value={k}>{k} Mbit/s</option>)}</select></label></div>
    <div className="table-wrap"><table className="data"><thead><tr><th>Shown by</th><th>Unit</th><th>Value</th></tr></thead><tbody><tr><td>Contract, router, speed test</td><td className="mono">Mbit/s</td><td className="mono">{m.mbit.toFixed(1)}</td></tr><tr><td>Browser, file sizes on macOS</td><td className="mono">MB/s</td><td className="mono">{m.mbs.toFixed(2)}</td></tr><tr><td>Windows Explorer (writes MB, means MiB)</td><td className="mono">MiB/s</td><td className="mono">{m.mibs.toFixed(2)}</td></tr></tbody></table></div>
    <dl className="facts"><Fact name="Share of the contract">{`${m.share.toFixed(0)} %`}</Fact><Fact name="Possible at most, after all headers">{`${m.best.toFixed(0)} %`}</Fact></dl>
    <p role="status" className={`decision ${m.share > m.best ? 'ask' : m.share > 80 ? 'allow' : 'deny'}`}><span>{m.share > m.best ? 'More than the line can carry. Check units and time: has MB been confused with MiB, or was part of it in the cache?' : m.share > 80 ? 'This is a full line. The missing percent are headers and pauses.' : 'Clearly less than agreed. Measure again by cable, at another time and from another server before you complain.'}</span></p>
  </div>
}
