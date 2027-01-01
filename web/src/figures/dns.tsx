import { useMemo, useState, type ReactNode } from 'react'
import { descend, detour, FLAGS, MESSAGES, parseMsg, serial, SERIAL, transport, validate, type Big, type Chain, type Hop, type Part, type Tree } from '../../../shared/dnstools.ts'

type Opts = Record<string, string>
const Check = ({ on, set, children }: { on: boolean; set: (v: boolean) => void; children: ReactNode }) => <label className="check"><input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} />{children}</label>

export function DnsMessage({ opts }: { opts: Opts }) {
  const [id, setId] = useState(opts.id ?? 'answer'), [on, setOn] = useState(2), b = useMemo(() => MESSAGES[id](), [id]), m = useMemo(() => parseMsg(b), [b]), f = m.fields.find((x) => on >= x.at && on < x.at + x.len)!
  const part: Record<Part, string> = { header: 'Header', question: 'Question', answer: 'Answer', authority: 'Authority', additional: 'Additional' }, cls: Record<Part, string> = { header: 'eth', question: 'ip', answer: 'data', authority: 'l4', additional: 'extra' }
  const means = { QR: m.flags.QR ? <>this is an answer</> : <>this is a question</>, AA: m.flags.AA ? <>from a server responsible for the zone</> : <>not from the responsible server itself</>, TC: m.flags.TC ? <>cut off, ask again over TCP</> : <>complete</>, RD: m.flags.RD ? <>please do the whole search</> : <>only tell me what you know</>, RA: m.flags.RA ? <>this server searches for others</> : <>this server does not search for others</>, AD: m.flags.AD ? <>signatures checked</> : <>no statement about signatures</>, CD: m.flags.CD ? <>do not check signatures</> : <>checking as usual</> }
  return <div>
    <div className="controls"><label>Message<select value={id} onChange={(e) => { setId(e.target.value); setOn(2) }}><option value="query">Query of the PC</option><option value="answer">Answer with an alias</option><option value="nx">The name does not exist</option><option value="referral">Referral from the parent zone</option><option value="cut">Answer was too large</option></select></label></div>
    <div className="table-wrap"><table className="hexmap"><tbody>{Array.from({ length: Math.ceil(b.length / 16) }, (_, r) => <tr key={r}><th scope="row">{r * 16}</th>{Array.from({ length: 16 }, (_, c) => { const o = r * 16 + c, x = m.fields.find((y) => o >= y.at && o < y.at + y.len); return <td key={c}>{x && <button type="button" className={`${cls[x.part]} ${x === f ? 'on' : ''}`} aria-label={`Byte ${o}: ${b[o].toString(16).padStart(2, '0')}`} aria-pressed={x === f} onClick={() => setOn(o)}>{b[o].toString(16).padStart(2, '0')}</button>}</td> })}</tr>)}</tbody></table></div>
    <p className="hexkey small">{(Object.keys(part) as Part[]).filter((k) => m.fields.some((x) => x.part === k)).map((k) => <span key={k}><i className={cls[k]} />{part[k]}</span>)}</p>
    <p role="status" className="decision"><span>{part[f.part]} · <b>{f.name}</b> · <span className="mono">{f.value}</span></span></p>
    {f.name === 'Flags' && <div className="table-wrap"><table className="data"><thead><tr><th>Flag</th><th>Bit</th><th>Meaning here</th></tr></thead><tbody>{FLAGS.map(([n]) => <tr key={n}><td className="mono">{n}</td><td className="mono">{m.flags[n] ? 1 : 0}</td><td>{means[n]}</td></tr>)}<tr><td className="mono">RCODE</td><td /><td className="mono">{m.rcode}</td></tr></tbody></table></div>}
    <p className="muted small">{`The whole message has ${m.size} bytes. Names that occur twice are replaced by a pointer of two bytes beginning with c0.`}</p>
  </div>
}

export function DelegationWalk({ opts }: { opts: Opts }) {
  const [t, setT] = useState<Tree>({ glue: (opts.glue as 'right') ?? 'right', serves: opts.serves !== 'off', second: opts.second === 'on' }), r = descend(t)
  const who = { root: '.', tld: 'test.', ns1: 'ns1.bakery.test', ns2: 'ns2.bakery.test' }, ip = { root: '198.51.100.1', tld: '198.51.100.12', ns1: t.glue === 'none' ? '?' : t.glue === 'old' ? '203.0.113.99' : '203.0.113.53', ns2: '192.0.2.53' }
  const says = (h: Hop) => ({ refer: <>“Ask the servers of test.”</>, glue: <>“Ask ns1. Here is its address.”</>, noglue: <>“Ask ns1.” No address is supplied.</>, answer: <>www has the address 203.0.113.10.</>, silent: <>Nothing. Nobody lives at this address any more.</>, refused: <>REFUSED: “I am not responsible for this zone.”</>, unknown: <>Cannot be asked: its name lies in the very zone it should open.</> })[h.got]
  return <div>
    <div className="controls"><label>Glue for ns1 in the zone test<select value={t.glue} onChange={(e) => setT({ ...t, glue: e.target.value as 'right' })}><option value="right">Right address</option><option value="old">Old address</option><option value="none">Missing</option></select></label></div>
    <div className="controls checks"><Check on={t.serves} set={(v) => setT({ ...t, serves: v })}>ns1 has loaded the zone bakery.test</Check><Check on={t.second} set={(v) => setT({ ...t, second: v })}>A second, healthy server ns2 is entered</Check></div>
    <div className="table-wrap"><table className="data"><thead><tr><th>Step</th><th>The resolver asks</th><th>It gets</th></tr></thead><tbody>{r.hops.map((h, k) => <tr key={h.ask} className={h.got === 'answer' ? 'best' : ''}><td>{k + 1}</td><td className="mono">{who[h.ask]}<br /><span className="muted small">{ip[h.ask]}</span></td><td className={['silent', 'refused', 'unknown'].includes(h.got) ? 'err' : ''}>{says(h)}</td></tr>)}</tbody></table></div>
    <p role="status" className={`decision ${!r.ok ? 'deny' : r.hops.length > 3 ? 'ask' : 'allow'}`}><span>{!r.ok ? 'The PC gets SERVFAIL. The website itself is running without any problem.' : r.hops.length === 3 ? 'The PC gets its address. The next question for bakery.test goes straight to step 3.' : r.slow ? 'It works because of ns2, but every now and then a visitor waits for the silent server first.' : 'It works because of ns2. The fault stays hidden until ns2 fails as well.'}</span></p>
  </div>
}

export function TrustChain({ opts }: { opts: Opts }) {
  const [c, setC] = useState<Chain>({ ds: (opts.ds as 'right') ?? 'right', sig: (opts.sig as 'valid') ?? 'valid', forged: opts.forged === 'on', check: opts.check !== 'off' }), r = validate(c), gone = r.verdict === 'insecure' || r.verdict === 'unchecked'
  const mark = (ok: boolean, skip: boolean) => (skip ? <span className="muted">not checked</span> : ok ? <span className="ok-text">fits</span> : <span className="err">does not fit</span>)
  const ds = r.at === 'ds', sig = ds || r.at === 'sig'
  return <div>
    <div className="controls"><label>DS in the zone test<select value={c.ds} onChange={(e) => setC({ ...c, ds: e.target.value as 'right' })}><option value="right">Fits the key</option><option value="wrong">From an old key</option><option value="none">None</option></select></label>
      <label>Signatures of bakery.test<select value={c.sig} onChange={(e) => setC({ ...c, sig: e.target.value as 'valid' })}><option value="valid">Valid</option><option value="expired">Expired</option><option value="none">None</option></select></label></div>
    <div className="controls checks"><Check on={c.forged} set={(v) => setC({ ...c, forged: v })}>An attacker changes the address on the way</Check><Check on={c.check} set={(v) => setC({ ...c, check: v })}>The resolver checks signatures</Check></div>
    <div className="table-wrap"><table className="data"><thead><tr><th>Link of the chain</th><th>Result</th></tr></thead><tbody>
      <tr><td>Root key, built into the resolver</td><td>{mark(true, !c.check)}</td></tr><tr><td>DS of test, signed by the root</td><td>{mark(true, !c.check)}</td></tr>
      <tr><td>DS of bakery.test, signed by test</td><td>{c.check && c.ds === 'none' ? <>there is none, and test signs this fact</> : mark(!ds, gone)}</td></tr><tr><td>Keys and signatures of bakery.test</td><td>{ds ? mark(false, true) : mark(!sig, gone)}</td></tr><tr><td>The address itself</td><td>{sig ? mark(false, true) : mark(r.at !== 'data', gone)}</td></tr></tbody></table></div>
    <dl className="facts"><div><dt>Answer to the PC</dt><dd className="mono">{r.address ?? 'SERVFAIL'}</dd></div><div><dt>Flag ad</dt><dd className="mono">{r.verdict === 'secure' ? 1 : 0}</dd></div></dl>
    <p role="status" className={`decision ${r.verdict === 'secure' ? 'allow' : r.verdict === 'bogus' ? (c.forged ? 'allow' : 'deny') : c.forged ? 'deny' : 'ask'}`}><span>{r.verdict === 'secure' ? 'Every link fits. The answer is genuine, and the PC is told so.' : r.verdict === 'bogus' ? (c.forged ? 'The forgery does not get through. No answer is better than a false one.' : 'Nobody is attacking. The owner has broken the chain, and all checking resolvers refuse the domain.') : c.forged ? 'The forged address reaches the PC, and nobody notices.' : r.verdict === 'insecure' ? 'Unsigned domain: everything works, but without any proof.' : 'The signatures may be there, but this resolver ignores them.'}</span></p>
  </div>
}

export function BigAnswer({ opts }: { opts: Opts }) {
  const [x, setX] = useState<Big>({ size: +(opts.size ?? 1650), client: +(opts.edns ?? 1232), server: 1232, frag: opts.frag !== 'off', tcp: opts.tcp !== 'off' }), r = transport(x), n = (v: number) => `${v} bytes`
  return <div>
    <div className="controls"><label>Size of the answer<select value={x.size} onChange={(e) => setX({ ...x, size: +e.target.value })}>{[90, 714, 1650, 3200].map((v) => <option key={v} value={v}>{n(v)}</option>)}</select></label>
      <label>The client accepts over UDP<select value={x.client} onChange={(e) => setX({ ...x, client: +e.target.value })}><option value={0}>512 bytes, no EDNS</option><option value={1232}>{n(1232)}</option><option value={4096}>{n(4096)}</option></select></label>
      <label>The server sends over UDP up to<select value={x.server} onChange={(e) => setX({ ...x, server: +e.target.value })}><option value={1232}>{n(1232)}</option><option value={4096}>{n(4096)}</option></select></label></div>
    <div className="controls checks"><Check on={x.tcp} set={(v) => setX({ ...x, tcp: v })}>The firewall permits TCP 53</Check><Check on={x.frag} set={(v) => setX({ ...x, frag: v })}>The firewall lets fragments through</Check></div>
    <dl className="facts"><div><dt>Limit for UDP</dt><dd className="mono">{n(r.limit)}</dd></div><div><dt>Way of the answer</dt><dd>{r.how === 'udp' ? <>one UDP packet</> : r.how === 'fragments' || r.how === 'lost-fragments' ? <>UDP in fragments</> : <>UDP with TC, then TCP</>}</dd></div></dl>
    <p role="status" className={`decision ${!r.works ? 'deny' : r.how === 'fragments' ? 'ask' : 'allow'}`}><span>{{ udp: 'It fits into one packet. One question, one answer.', tcp: 'The server sends a short answer with the TC flag. The client asks the same question again over TCP and gets everything.', fragments: 'It arrives, but in pieces. If one piece is lost, the whole answer is lost.', 'lost-fragments': 'The pieces are discarded on the way, and no TC flag tells the client about it. It waits until the timeout.', 'lost-tcp': 'The client learns that the answer is too large, but it cannot open TCP. Only names with long answers fail.' }[r.how]}</span></p>
  </div>
}

export function SerialCheck({ opts }: { opts: Opts }) {
  const [a, setA] = useState(opts.have ?? '2026050401'), [b, setB] = useState(opts.next ?? '2026050402'), ok = (s: string) => /^\d{1,10}$/.test(s) && +s < SERIAL, good = ok(a) && ok(b), r = good ? serial(+a, +b) : null, step = detour(+a)
  return <div>
    <div className="controls radio-inputs"><label>Serial of the secondary<input className="mono" inputMode="numeric" value={a} maxLength={10} aria-invalid={!ok(a)} onChange={(e) => setA(e.target.value.trim())} /></label><label>Serial of the primary<input className="mono" inputMode="numeric" value={b} maxLength={10} aria-invalid={!ok(b)} onChange={(e) => setB(e.target.value.trim())} /></label></div>
    {!r ? <p className="warn">Enter whole numbers from 0 to 4294967295.</p> : <>
      <p role="status" className={`decision ${r === 'newer' ? 'allow' : r === 'same' ? 'ask' : 'deny'}`}><span>{{ newer: 'The primary is newer. The secondary fetches the zone.', same: 'Both numbers are equal. The secondary fetches nothing, even if the contents differ.', older: 'For the secondary, this number is older. It ignores the zone.', undefined: 'The distance is exactly half of the circle. The order is undefined: avoid this case.' }[r]}</span></p>
      {r === 'older' && <div className="table-wrap"><table className="data"><thead><tr><th>Step</th><th>Serial of the primary</th><th>The secondary</th></tr></thead><tbody>{[step, +b].map((v, k) => <tr key={k}><td>{k + 1}</td><td className="mono">{v}</td><td>{serial(k ? step : +a, v) === 'newer' ? <span className="ok-text">fetches</span> : <span className="err">ignores</span>}</td></tr>)}</tbody></table></div>}
      {r === 'older' && <p className="muted small">The way back in two steps: first go forward by 2147483647, wait until all secondaries have fetched this, and then enter the number you want.</p>}</>}
  </div>
}
