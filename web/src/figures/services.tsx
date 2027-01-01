import { useState, type ReactNode } from 'react'
import { aaa, buildChain, CAP, httpTime, pool, tunnel, visit, type Aaa, type Chain, type Http, type Probe, type Srv, type Tunnel, type Visit } from '../../../shared/servicetools.ts'

type Opts = Record<string, string>
const Check = ({ on, set, children }: { on: boolean; set: (v: boolean) => void; children: ReactNode }) => <label className="check"><input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} />{children}</label>

export function KerberosVisit({ opts }: { opts: Opts }) {
  const [v, setV] = useState<Visit>({ skew: +(opts.skew ?? 0), by: (opts.by as 'name') ?? 'name', key: (opts.key as 'same') ?? 'same', dns: opts.dns !== 'off' }), r = visit(v)
  const ask = [<>The PC proves the password to the KDC</>, <>The PC asks the KDC for a ticket</>, <>The PC shows the ticket to the file server</>]
  const got = { ok: [<>Ticket-granting ticket for 10 hours</>, <>Ticket for cifs/files.firm.test</>, <>“You are Anna. Come in.”</>], nokdc: <>No KDC found: the SRV records are missing</>, skew: <>Clock skew too great</>, noname: <>Server cifs/10.1.0.20 not found in the database</>, modified: <>The server cannot decrypt the ticket: it has another key</>, skip: <span className="muted">not reached</span> }
  return <div>
    <div className="controls"><label>Clock of the PC is wrong by<select value={v.skew} onChange={(e) => setV({ ...v, skew: +e.target.value })}><option value={0}>Nothing, it is right</option><option value={3}>3 minutes</option><option value={7}>7 minutes</option></select></label>
      <label>Anna opens<select value={v.by} onChange={(e) => setV({ ...v, by: e.target.value as 'name' })}><option value="name">{'\\\\files.firm.test\\sales'}</option><option value="ip">{'\\\\10.1.0.20\\sales'}</option></select></label>
      <label>Key of the file server<select value={v.key} onChange={(e) => setV({ ...v, key: e.target.value as 'same' })}><option value="same">The same as in the KDC</option><option value="old">Different, the server was replaced</option></select></label></div>
    <div className="controls checks"><Check on={v.dns} set={(x) => setV({ ...v, dns: x })}>The PC asks the DNS server of the domain</Check></div>
    <div className="table-wrap"><table className="data"><thead><tr><th>Step</th><th>What happens</th><th>Answer</th></tr></thead><tbody>{r.steps.map((s, k) => <tr key={k}><td>{k + 1}</td><td>{ask[k]}</td><td className={s === 'ok' ? 'ok-text' : s === 'skip' ? '' : 'err'}>{s === 'ok' ? got.ok[k] : got[s]}</td></tr>)}</tbody></table></div>
    <p role="status" className={`decision ${r.end === 'kerberos' ? 'allow' : r.end === 'ntlm' ? 'ask' : 'deny'}`}><span>{r.end === 'kerberos' ? 'Anna is in without typing her password again. The file server has asked nobody.' : r.end === 'ntlm' ? 'There is no ticket for an address. Windows falls back to the older NTLM, and the share may still open.' : r.steps[2] === 'modified' ? 'By name it fails, by address it may work. That looks like DNS, but it is the key.' : 'The password is right, and the sign-in fails anyway.'}</span></p>
  </div>
}

export function RadiusExchange({ opts }: { opts: Opts }) {
  const [a, setA] = useState<Aaa>({ first: (opts.first as 'ok') ?? 'ok', second: (opts.second as 'ok') ?? 'ok', user: (opts.user as 'right') ?? 'right', local: opts.local !== 'off' }), r = aaa(a)
  return <div>
    <div className="controls"><label>Server 1<select value={a.first} onChange={(e) => setA({ ...a, first: e.target.value as 'ok' })}><option value="ok">It answers</option><option value="down">Switched off</option><option value="secret">Has another shared secret</option></select></label>
      <label>Server 2<select value={a.second} onChange={(e) => setA({ ...a, second: e.target.value as 'ok' })}><option value="ok">It answers</option><option value="down">Switched off</option><option value="none">Not configured</option></select></label>
      <label>Password<select value={a.user} onChange={(e) => setA({ ...a, user: e.target.value as 'right' })}><option value="right">Right password</option><option value="wrong">Wrong password</option></select></label></div>
    <div className="controls checks"><Check on={a.local} set={(x) => setA({ ...a, local: x })}>A local emergency account exists</Check></div>
    <dl className="facts"><div><dt>Who decides?</dt><dd>{r.by === 1 ? <>Server 1</> : r.by === 2 ? <>Server 2</> : a.local ? <>The switch itself</> : <>Nobody</>}</dd></div><div><dt>Waiting time before</dt><dd className="mono">{`${r.seconds} s`}</dd></div></dl>
    <p role="status" className={`decision ${r.end === 'accept' ? 'allow' : r.end === 'local' ? 'ask' : 'deny'}`}><span>{{ accept: r.seconds ? 'Access-Accept from the second server. It works, but every sign-in takes 15 seconds longer.' : 'Access-Accept. The switch opens the session with the rights that the server has sent.', reject: 'Access-Reject. This is an answer, so neither the other server nor the local account is tried.', local: 'Nobody has answered. Only now may the local account be used.', locked: 'Nobody has answered, and there is no local account. You need the console cable, and even that asks for a password.' }[r.end]}</span></p>
    {a.first === 'secret' && <p className="muted small">A server that receives a wrong shared secret stays silent. From the switch, this looks exactly like a server that is switched off.</p>}
  </div>
}

export function ChainBuild({ opts }: { opts: Opts }) {
  const [c, setC] = useState<Chain>({ sends: (opts.sends as 'full') ?? 'full', knows: (opts.knows as 'nothing') ?? 'nothing', root: opts.root !== 'off' }), r = buildChain(c)
  const inter = { sent: <>sent by the server</>, stored: <>found in the client’s own store</>, missing: <>missing</> }, root = { trusted: <>trusted by the client</>, unknown: <>not trusted by the client</>, unreached: <>not reached</> }
  return <div>
    <div className="controls"><label>The server sends<select value={c.sends} onChange={(e) => setC({ ...c, sends: e.target.value as 'full' })}><option value="full">Its own and the intermediate certificate</option><option value="leaf">Only its own certificate</option><option value="wrong">Its own and the root certificate</option></select></label>
      <label>The client<select value={c.knows} onChange={(e) => setC({ ...c, knows: e.target.value as 'nothing' })}><option value="nothing">A program: knows only root certificates</option><option value="inter">A browser: has seen the intermediate before</option></select></label></div>
    <div className="controls checks"><Check on={c.root} set={(x) => setC({ ...c, root: x })}>The client trusts the root</Check></div>
    <div className="table-wrap"><table className="data"><thead><tr><th>Certificate</th><th>Signed by</th><th>Where from?</th></tr></thead><tbody>
      <tr><td className="mono">www.firm.test</td><td className="mono">Issuing CA</td><td className="ok-text">{inter.sent}</td></tr>
      <tr><td className="mono">Issuing CA</td><td className="mono">Root CA</td><td className={r.inter === 'missing' ? 'err' : 'ok-text'}>{inter[r.inter]}</td></tr>
      <tr><td className="mono">Root CA</td><td className="mono">Root CA</td><td className={r.root === 'trusted' ? 'ok-text' : r.root === 'unknown' ? 'err' : 'muted'}>{root[r.root]}</td></tr></tbody></table></div>
    <p role="status" className={`decision ${!r.ok ? 'deny' : r.inter === 'stored' ? 'ask' : 'allow'}`}><span>{r.ok ? (r.inter === 'stored' ? 'It works, but only on this client. The server is still configured wrongly.' : 'The chain is complete. Every client that trusts the root accepts the certificate.') : r.inter === 'missing' ? 'unable to get local issuer certificate. The client cannot find out who signed this certificate.' : 'The chain is complete, but it ends at a root that the client does not know.'}</span></p>
  </div>
}

export function PoolCheck({ opts }: { opts: Opts }) {
  const [s, setS] = useState<Srv[]>(['good', 'good', (opts.third as Srv) ?? 'good']), [p, setP] = useState<Probe>((opts.check as Probe) ?? 'tcp'), [a, setA] = useState<'rr' | 'least'>((opts.algo as 'rr') ?? 'rr'), load = 750, r = pool(s, p, a, load)
  return <div>
    <div className="controls"><label>Health check<select value={p} onChange={(e) => setP(e.target.value as Probe)}><option value="none">No check</option><option value="tcp">TCP connection to the port</option><option value="http">GET on a page that uses the database</option></select></label>
      <label>Distribution<select value={a} onChange={(e) => setA(e.target.value as 'rr')}><option value="rr">In turn</option><option value="least">Least connections</option></select></label></div>
    <div className="controls">{s.map((x, k) => <label key={k}>{`Server W${k + 1}`}<select value={x} onChange={(e) => setS(s.map((y, j) => (j === k ? (e.target.value as Srv) : y)))}><option value="good">Healthy</option><option value="fast">Answers at once with an error</option><option value="dead">Switched off</option></select></label>)}</div>
    <div className="table-wrap"><table className="data"><thead><tr><th>Server</th><th>In the pool</th><th>Requests per second</th></tr></thead><tbody>{s.map((x, k) => <tr key={k}><td className="mono">{`W${k + 1}`}</td><td className={r.on[k] === (x === 'good') ? 'ok-text' : 'err'}>{r.on[k] ? <>takes part</> : <>taken out</>}</td><td className={x === 'good' && r.share[k] <= CAP ? 'mono' : r.share[k] ? 'mono err' : 'mono'}>{r.share[k]}</td></tr>)}</tbody></table></div>
    <dl className="facts"><div><dt>Requests in total</dt><dd className="mono">{`${load}/s`}</dd></div><div><dt>Failed requests</dt><dd className="mono">{`${r.errors} %`}</dd></div></dl>
    <p role="status" className={`decision ${r.errors ? 'deny' : 'allow'}`}><span>{!r.errors ? 'Nobody notices anything.' : !r.on.some(Boolean) ? 'No server is left. The load balancer answers 503 itself.' : r.over ? 'The healthy servers are overloaded: one manages 400 requests per second.' : a === 'least' ? 'The broken server always has the fewest connections, so it gets almost everything.' : 'The broken server stays in the pool and gets its full share.'}</span></p>
  </div>
}

export function SshPaths({ opts }: { opts: Opts }) {
  const [t, setT] = useState<Tunnel>((opts.kind as Tunnel) ?? 'J'), r = tunnel(t)
  const cmd = { J: 'ssh -J anna@jump anna@10.1.0.20', L: 'ssh -L 8443:10.1.0.9:443 anna@jump', R: 'ssh -R 9000:localhost:3000 anna@jump', D: 'ssh -D 1080 anna@jump' }[t]
  return <div>
    <div className="controls"><label>What do you want?<select value={t} onChange={(e) => setT(e.target.value as Tunnel)}><option value="J">A shell on an inner server</option><option value="L">The web interface of an inner device</option><option value="D">All inner websites in one browser</option><option value="R">Show others a service on my laptop</option></select></label></div>
    <pre tabIndex={0}>{cmd}</pre>
    <div className="table-wrap"><table className="data"><tbody>
      <tr><th scope="row">A new port opens on</th><td>{r.opens === 'none' ? <>no port at all</> : r.opens === 'you' ? <>your laptop, {t === 'L' ? <span className="mono">127.0.0.1:8443</span> : <span className="mono">127.0.0.1:1080</span>}</> : <>the jump host, <span className="mono">127.0.0.1:9000</span></>}</td></tr>
      <tr><th scope="row">The last connection is made by</th><td>{r.connects === 'jump' ? <>the jump host</> : <>your laptop</>}</td></tr>
      <tr><th scope="row">You then open</th><td className="mono">{{ J: 'anna@10.1.0.20', L: 'https://localhost:8443', D: 'SOCKS localhost:1080', R: 'http://localhost:9000' }[t]}</td></tr>
      <tr><th scope="row">Can the jump host read along?</th><td className={r.readable ? 'err' : 'ok-text'}>{r.readable ? <>Only what is not encrypted itself</> : <>No, it only passes on an encrypted session</>}</td></tr></tbody></table></div>
    <p role="status" className={`decision ${t === 'R' ? 'ask' : 'allow'}`}><span>{{ J: 'Two SSH sessions, one inside the other. Your key stays on your laptop.', L: 'The device sees a connection from the jump host and needs no route to you.', D: 'The browser hands over the names too, and they are resolved behind the jump host.', R: 'This opens a way inwards, past every firewall. Many companies forbid it on the jump host.' }[t]}</span></p>
  </div>
}

export function HttpRounds({ opts }: { opts: Opts }) {
  const [files, setFiles] = useState(+(opts.files ?? 40)), [rtt, setRtt] = useState(+(opts.rtt ?? 100)), [known, setKnown] = useState(opts.known === 'on'), rows = (['1.1', '2', '3'] as Http[]).map((v) => ({ v, ...httpTime(v, files, rtt, known) }))
  return <div>
    <div className="controls"><label>Small files on the page<input type="range" min={0} max={90} step={5} value={files} onChange={(e) => setFiles(+e.target.value)} /><span className="mono">{files}</span></label><label>Round trip time<input type="range" min={10} max={300} step={10} value={rtt} onChange={(e) => setRtt(+e.target.value)} /><span className="mono">{`${rtt} ms`}</span></label></div>
    <div className="controls checks"><Check on={known} set={setKnown}>The browser was here a short time ago</Check></div>
    <div className="table-wrap"><table className="data"><thead><tr><th>Version</th><th>Set-up</th><th>Page</th><th>Files</th><th>Waiting time</th></tr></thead><tbody>{rows.map((x) => <tr key={x.v}><td className="mono">{`HTTP/${x.v}`}</td><td className="mono">{x.setup}</td><td className="mono">1</td><td className="mono">{x.rounds}</td><td><span className="mono">{`${x.ms} ms`}</span></td></tr>)}</tbody></table></div>
    <p className="muted small">The columns in the middle count round trips. Transfer time and server time come on top and are the same for all three. Six connections per site are assumed for HTTP/1.1, and TLS 1.3 for all.</p>
  </div>
}
