import { useState } from 'react'
import { availability, CLOUD_OK, cloudReach, KUBE_OK, kubeReach, rest, VLANS, type CloudState, type CloudStep, type KubeState, type Method, type Part, type Token } from '../../../shared/advanced.ts'

type Opts = Record<string, string>
const n = (v: number, d = 1) => v.toLocaleString('en-US', { maximumFractionDigits: d })

const CLOUD: [CloudStep, string][] = [['publicIp', 'Public address'], ['route', 'Route table'], ['aclIn', 'Network ACL, incoming'], ['sg', 'Security group'], ['service', 'Service on the instance'], ['aclOut', 'Network ACL, outgoing']]
const RESULT = { answer: 'The page opens', timeout: 'Timeout', refused: 'Connection refused' }
export function CloudPath({ opts }: { opts: Opts }) {
  const start: CloudState = { ...CLOUD_OK, ...(opts.route ? { route: opts.route as CloudState['route'] } : {}), ...(opts.acl === 'out' ? { aclOut: false } : {}), ...(opts.service ? { service: opts.service as CloudState['service'] } : {}) }
  const [s, set] = useState(start), r = cloudReach(s), up = (p: Partial<CloudState>) => set({ ...s, ...p })
  const bad: Record<CloudStep, boolean> = { publicIp: !s.publicIp, route: s.route !== 'igw', aclIn: !s.aclIn, sg: s.sg === 'closed', service: s.service !== 'all', aclOut: !s.aclOut }
  return <div>
    <div className="controls radio-inputs">
      <label>0.0.0.0/0 in the route table<select value={s.route} onChange={(e) => up({ route: e.target.value as CloudState['route'] })}><option value="igw">to the Internet gateway</option><option value="nat">to the NAT gateway</option><option value="none">missing</option></select></label>
      <label>Security group, TCP 443 from<select value={s.sg} onChange={(e) => up({ sg: e.target.value as CloudState['sg'] })}><option value="office">the office only</option><option value="open">anywhere</option><option value="closed">nowhere</option></select></label>
      <label>The service<select value={s.service} onChange={(e) => up({ service: e.target.value as CloudState['service'] })}><option value="all">listens on 0.0.0.0</option><option value="local">listens on 127.0.0.1</option><option value="off">is not running</option></select></label>
      <label className="check"><input type="checkbox" checked={s.publicIp} onChange={(e) => up({ publicIp: e.target.checked })} />Public address assigned</label>
      <label className="check"><input type="checkbox" checked={s.aclIn} onChange={(e) => up({ aclIn: e.target.checked })} />Network ACL permits incoming 443</label>
      <label className="check"><input type="checkbox" checked={s.aclOut} onChange={(e) => up({ aclOut: e.target.checked })} />Network ACL permits outgoing 1024–65535</label>
    </div>
    <ol className="zlist">{CLOUD.map(([k, t]) => <li key={k} className={bad[k] ? 'hit' : 'safe'}><b>{t}</b></li>)}</ol>
    <p role="status" className={`decision ${r.result === 'answer' ? 'allow' : r.result === 'refused' ? 'ask' : 'deny'}`}><b>{RESULT[r.result]}</b> <span>{r.result === 'answer' ? 'Request and answer pass every step.' : r.result === 'refused' ? 'An answer came back, so the whole path works. Look at the operating system.' : 'No answer at all. The fault lies on the path, in the settings of the cloud.'}</span></p>
    <p className="muted small">The caller sits in the office and calls the public address. The names follow AWS; other providers have the same building blocks under other names.</p>
  </div>
}

const WORD: Record<number, string> = { 200: 'OK', 201: 'Created', 204: 'No Content', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 409: 'Conflict', 422: 'Unprocessable Content' }
export function RestApi({ opts }: { opts: Opts }) {
  const [vlans, setVlans] = useState(VLANS), [method, setMethod] = useState<Method>((opts.method as Method) ?? 'GET'), [path, setPath] = useState(opts.path ?? '/api/vlans'), [body, setBody] = useState('{ "id": 40, "name": "cameras" }'), [token, setToken] = useState<Token>('write'), [log, setLog] = useState<{ line: string; status: number; body?: unknown; changed: boolean }[]>([])
  const send = () => { const r = rest(vlans, { method, path, body, token }); setVlans(r.vlans); setLog((l) => [{ line: `${method} ${path}`, status: r.status, body: r.body, changed: r.changed }, ...l].slice(0, 5)) }
  return <div>
    <form onSubmit={(e) => { e.preventDefault(); send() }}>
      <div className="controls radio-inputs"><label>Method<select translate="no" value={method} onChange={(e) => setMethod(e.target.value as Method)}>{(['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const).map((m) => <option key={m}>{m}</option>)}</select></label>
        <label>Path<input className="mono" size={20} value={path} onChange={(e) => setPath(e.target.value)} spellCheck={false} /></label>
        <label>Token<select value={token} onChange={(e) => setToken(e.target.value as Token)}><option value="write">may read and write</option><option value="read">may only read</option><option value="none">missing</option></select></label></div>
      {method !== 'GET' && method !== 'DELETE' && <label className="restbody">Body<textarea className="mono" rows={2} value={body} onChange={(e) => setBody(e.target.value)} spellCheck={false} /></label>}
      <div className="controls"><button className="btn primary small">Send request</button><button type="button" className="btn ghost small" onClick={() => { setVlans(VLANS); setLog([]) }}>Restore original</button></div>
    </form>
    <div className="table-wrap"><table className="data"><thead><tr><th>VLAN</th><th>Name</th><th>Ports</th></tr></thead><tbody>{vlans.map((v) => <tr key={v.id}><td className="mono">{v.id}</td><td translate="no">{v.name}</td><td className="mono">{v.ports.join(', ') || '–'}</td></tr>)}</tbody></table></div>
    <ol className="restlog" aria-live="polite">{log.map((l, i) => <li key={`${log.length}-${i}`}><p><code>{l.line}</code> <b className={l.status < 300 ? 'ok' : 'bad'} translate="no">{l.status} {WORD[l.status]}</b> <span className="muted">{l.changed ? 'The switch was changed.' : 'Nothing was changed.'}</span></p>{l.body !== undefined && <pre translate="no">{JSON.stringify(l.body, null, 1).replace(/\n\s*/g, ' ')}</pre>}</li>)}</ol>
  </div>
}

const WHY = { label: 'The selector of the service fits no pod. So the service leads nowhere.', ready: 'The pod runs but reports that it is not ready, so it is left out of the service.', policy: 'A policy selects the database and does not name this caller.', port: 'The packet reaches the pod, but nobody listens on this port there.' }
export function KubePath({ opts }: { opts: Opts }) {
  const [s, set] = useState<KubeState>({ ...KUBE_OK, ...(opts.label ? { label: opts.label } : {}), ...(opts.target ? { targetPort: +opts.target } : {}) }), r = kubeReach(s), up = (p: Partial<KubeState>) => set({ ...s, ...p })
  return <div>
    <div className="controls radio-inputs">
      <label>Service “db”: selector app=<input className="mono" size={10} value={s.selector} onChange={(e) => up({ selector: e.target.value })} spellCheck={false} /></label>
      <label>Service “db”: targetPort<input type="number" min={1} max={65535} value={s.targetPort} onChange={(e) => up({ targetPort: +e.target.value })} /></label>
      <label>Pod: label app=<input className="mono" size={10} value={s.label} onChange={(e) => up({ label: e.target.value })} spellCheck={false} /></label>
      <label>Pod: the program listens on<input type="number" min={1} max={65535} value={s.listen} onChange={(e) => up({ listen: +e.target.value })} /></label>
      <label>NetworkPolicy for the database<select value={s.policy} onChange={(e) => up({ policy: e.target.value as KubeState['policy'] })}><option value="none">does not exist</option><option value="shop">permits app=shop</option><option value="other">permits app=admin only</option></select></label>
      <label>The CNI plug-in<select value={s.cni} onChange={(e) => up({ cni: e.target.value as KubeState['cni'] })}><option value="enforces">enforces policies</option><option value="ignores">ignores policies</option></select></label>
      <label className="check"><input type="checkbox" checked={s.ready} onChange={(e) => up({ ready: e.target.checked })} />Pod reports “ready”</label>
    </div>
    <pre className="term" translate="no">{`$ kubectl get endpoints db\nNAME   ENDPOINTS\ndb     ${r.endpoints ? `10.244.1.17:${s.targetPort}` : '<none>'}\n\n$ kubectl exec shop -- nc -vz db 5432\n${r.result === 'answer' ? 'db (10.96.14.8:5432) open' : r.result === 'refused' ? 'nc: db (10.96.14.8:5432): Connection refused' : 'nc: db (10.96.14.8:5432): Connection timed out'}`}</pre>
    <p role="status" className={`decision ${r.result === 'answer' ? 'allow' : r.result === 'refused' ? 'ask' : 'deny'}`}><b>{r.result === 'answer' ? 'The database answers' : RESULT[r.result]}</b> <span>{r.stop ? WHY[r.stop] : 'Service, pod, port and policy fit together.'}</span></p>
    <p className="muted small">The caller is a pod with the label app=shop in the same namespace. Without endpoints, most clusters reject the connection at once; some setups drop it silently.</p>
  </div>
}

const CHAIN = ['Router', 'Internet line', 'Firewall', 'Switch', 'Server']
export function Availability({ opts }: { opts: Opts }) {
  const start: Part[] = [99.9, 99.5, 99.9, 99.95, 99.9].map((a, i) => ({ a, copies: opts.double?.split(',').includes(String(i + 1)) ? 2 : 1 }))
  const [ps, set] = useState(start), [common, setCommon] = useState(+(opts.common ?? 0)), r = availability(ps, common), up = (i: number, p: Partial<Part>) => set((x) => x.map((y, j) => (j === i ? { ...y, ...p } : y)))
  return <div>
    <div className="table-wrap"><table className="data avail"><thead><tr><th>Component</th><th>Availability in %</th><th>Number</th><th>Together in %</th></tr></thead><tbody>{ps.map((p, i) => <tr key={i}><td>{CHAIN[i]}</td><td><input type="number" aria-label={`${CHAIN[i]}: Availability in %`} min={0} max={100} step={0.01} value={p.a} onChange={(e) => up(i, { a: Math.min(100, Math.max(0, +e.target.value || 0)) })} /></td><td><select aria-label={`${CHAIN[i]}: Number`} value={p.copies} onChange={(e) => up(i, { copies: +e.target.value })}><option>1</option><option>2</option></select></td><td className="mono">{n(r.each[i], 4)}</td></tr>)}</tbody></table></div>
    <div className="controls radio-inputs"><label>Shared cause takes out both, in % of the time<input type="number" min={0} max={10} step={0.01} value={common} onChange={(e) => setCommon(Math.min(10, Math.max(0, +e.target.value || 0)))} /></label><button className="btn ghost small" onClick={() => { set(start); setCommon(+(opts.common ?? 0)) }}>Restore original</button></div>
    <div className="table-wrap"><table className="data"><tbody><tr><th scope="row">Availability of the whole chain</th><td className="mono"><b>{n(r.total, 3)} %</b></td></tr><tr><th scope="row">Expected downtime per year</th><td className="mono"><b>{r.hours >= 1 ? `${n(r.hours)} h` : `${n(r.hours * 60)} min`}</b></td></tr></tbody></table></div>
  </div>
}
