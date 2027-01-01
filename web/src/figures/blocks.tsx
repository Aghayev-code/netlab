import { useState, type ReactNode } from 'react'
import { fmtIp, parseCidr } from '../../../shared/ip.ts'
import { BLOCK, flaw, PLANS, ruler, slip, solution, spot, subnetTask, type Flaw, type Kind, type Slip } from '../../../shared/subnettools.ts'

type Opts = Record<string, string>
export function BlockRuler({ opts }: { opts: Opts }) {
  const [text, setText] = useState(opts.cidr ?? '192.168.1.150/28'), c = parseCidr(text.trim()), ok = !!c && c.prefix >= 8 && c.prefix <= 30, r = ok ? ruler(c.ip, c.prefix) : null, mine = r?.blocks.find((b) => b.mine)
  return <div>
    <div className="controls"><label>Address with prefix<input className="mono" value={text} maxLength={18} spellCheck={false} aria-invalid={!ok} onChange={(e) => setText(e.target.value)} /></label>
      {ok && <><button type="button" className="btn" disabled={c.prefix <= 8} onClick={() => setText(`${fmtIp(c.ip)}/${c.prefix - 1}`)}>Larger blocks</button><button type="button" className="btn" disabled={c.prefix >= 30} onClick={() => setText(`${fmtIp(c.ip)}/${c.prefix + 1}`)}>Smaller blocks</button></>}</div>
    {!ok && <p className="err small">An IPv4 address with a prefix from /8 to /30, for example 10.20.30.77/28.</p>}
    {r && mine && <><div className="blockruler">{r.blocks.map((b) => <div key={b.first} className={b.mine ? 'mine' : ''}><b className="mono">{b.first}</b>{b.mine && <i style={{ left: `${Math.min(97, r.at * 100)}%` }} aria-hidden="true" />}<span className="mono">{b.last}</span></div>)}</div>
      <p role="status" className="decision allow"><span>{`The blocks are ${r.size} addresses apart. Your address lies between ${mine.first} and ${mine.last}: the first of them is the network address, the last one the broadcast address.`}</span></p></>}
  </div>
}

export function WrongAnswer({ opts }: { opts: Opts }) {
  const [level, setL] = useState(+(opts.level ?? 1)), [t, setT] = useState(() => subnetTask(+(opts.level ?? 1), Math.random)), [v, setV] = useState(''), [res, setR] = useState<Slip | null>(null), [n, setN] = useState({ all: 0, right: 0 })
  const ask: Record<Kind, string> = { network: 'Network address', broadcast: 'Broadcast address', last: 'Last usable host' }, a = `${fmtIp(t.ip)}/${t.prefix}`, size = 2 ** ((32 - t.prefix) % 8 || 8), oct = Math.ceil(t.prefix / 8)
  const say: Record<Slip, string> = {
    right: 'Correct.', format: 'This is not an IPv4 address. Four numbers from 0 to 255 are needed, without a prefix.', fill: 'The decisive octet may be right, but the octets behind it are not: 0 in a network address, 255 in a broadcast address.', next: 'You have gone one block too far. This address already belongs to the next network.', before: 'You have stopped one block too early. Count on once more.',
    swapped: 'You have given the other end of the block: network and broadcast address are mixed up.', host: 'Missed by one: remember the order network, first host, last host, broadcast.', double: 'You have calculated with blocks twice as large, as if the prefix were one shorter.', half: 'You have calculated with blocks half as large, as if the prefix were one longer.', itself: 'This is the address from the question. It lies in the middle of its block.', other: 'No typical mistake. Write down the block size first, then count the blocks.',
  }
  const next = (l = level) => { setT(subnetTask(l, Math.random)); setV(''); setR(null) }
  return <div>
    <div className="controls"><label>Level<select value={level} onChange={(e) => { const l = +e.target.value; setL(l); setN({ all: 0, right: 0 }); next(l) }}><option value={1}>1: fourth octet</option><option value={2}>2: third octet</option><option value={3}>3: everything mixed</option></select></label></div>
    <p className="case-says"><span>{ask[t.kind]}</span>: <span className="mono">{a}</span></p>
    <form className="controls" onSubmit={(e) => { e.preventDefault(); if (!v.trim() || res === 'right') return; const s = slip(t.kind, t.ip, t.prefix, v); if (s !== 'format' && res === null) setN({ all: n.all + 1, right: n.right + (s === 'right' ? 1 : 0) }); setR(s === 'format' && res ? res : s) }}>
      <label>Your answer<input className="mono" value={v} maxLength={15} autoComplete="off" spellCheck={false} onChange={(e) => setV(e.target.value)} /></label><button className="btn primary">Check</button><button type="button" className="btn ghost" onClick={() => next()}>Next task</button></form>
    {res && <p role="status" className={`decision ${res === 'right' ? 'allow' : 'deny'}`}><span>{say[res]}</span> {res !== 'right' && res !== 'format' && <span>{`The block size is ${size} in octet ${oct}. Try again, or compare: ${solution(t.kind, t.ip, t.prefix)}.`}</span>}</p>}
    <p className="muted small">{`Right at the first attempt: ${n.right} of ${n.all}`}</p>
  </div>
}

export function PlanFault({ opts }: { opts: Opts }) {
  const [i, setI] = useState(Math.max(0, +(opts.plan ?? 1) - 1)), [pick, setP] = useState<number | null>(null), rows = PLANS[i], f = flaw(rows), good = pick !== null && pick === (f ? f.row : -1)
  const nm: Record<string, ReactNode> = { 'Wi-Fi': <>Wi-Fi</>, Office: <>Office</>, Servers: <>Servers</>, Phones: <>Phones</>, Guests: <>Guests</>, Link: <>Link</>, Cameras: <>Cameras</> }
  const why: Record<Flaw, string> = { align: 'This network does not begin at a multiple of its size. The prefix would make it begin somewhere else, in the middle of its neighbour.', overlap: 'This network lies inside one that has already been assigned.', small: 'The network is one address too small: 126 usable addresses for 127 devices, gateway included.', outside: 'This network lies behind the end of the block. It belongs to somebody else.' }
  return <div>
    <ul className="chips">{PLANS.map((_, k) => <li key={k}><button type="button" className={k === i ? 'on' : ''} aria-pressed={k === i} onClick={() => { setI(k); setP(null) }}>{`Plan ${k + 1}`}</button></li>)}</ul>
    <p className="small">{`Block ${BLOCK.net}/${BLOCK.prefix}. “Needed” includes the gateway. Click on the wrong line.`}</p>
    <div className="table-wrap"><table className="data"><thead><tr><th>Network</th><th>Needed</th><th>Address</th><th /></tr></thead><tbody>{rows.map((r, k) => <tr key={r.name}><td>{nm[r.name]}</td><td className="mono">{r.need}</td><td className="mono">{r.net}/{r.prefix}</td><td><button type="button" className="btn small" aria-pressed={pick === k} onClick={() => setP(k)}>This one</button></td></tr>)}</tbody></table></div>
    <p><button type="button" className="btn" aria-pressed={pick === -1} onClick={() => setP(-1)}>The plan is right</button></p>
    {pick !== null && <><div className="planbar" aria-hidden="true">{rows.map((r, k) => { const s = spot(r); return <i key={r.name} className={f?.row === k && good ? 'bad' : ''} style={{ left: `${Math.min(s.left, 97)}%`, width: `${Math.min(s.width, 100 - Math.min(s.left, 97))}%`, top: k * 20 }}>{nm[r.name]}</i> })}</div>
      <p role="status" className={`decision ${good ? 'allow' : 'deny'}`}><span>{good ? (f ? why[f.why] : 'Right: every network is aligned, large enough, separate and inside the block.') : pick === -1 ? 'One line breaks a rule. Look at the bars: where do two of them lie above each other, or stick out?' : 'This line is in order. Check the others for size, multiple, overlap and end of the block.'}</span></p></>}
  </div>
}
