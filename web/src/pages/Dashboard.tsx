import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { HistoryRow, PathView } from '../../../shared/api.ts'
import { useSession } from '../App.tsx'
import { attemptLink, Faceplate, Failure, KIND, Loading, moduleState, useApi, useTitle, when } from '../ui/common.tsx'

export function Dashboard() {
  const { user } = useSession(), p = useApi<PathView>('/api/path'), h = useApi<HistoryRow[]>('/api/history')
  useTitle('Dashboard')
  if (!p.data) return p.error ? <Failure e={p.error} retry={p.reload} /> : <Loading />
  const d = p.data, pct = Math.round((d.completed / d.available) * 100), mod = d.modules.find((m) => m.title === d.current?.module), live = d.modules.filter((m) => m.ready), tools = d.modules.flatMap((m) => m.field)
  const tests = (h.data ?? []).filter((x) => x.kind !== 'lab' && x.kind !== 'field'), labs = (h.data ?? []).filter((x) => x.kind === 'lab' || x.kind === 'field'), first = tests.filter((x) => x.passed).length
  return (
    <div className="page">
      <header className="page-head"><h1>{d.completed ? `Welcome back, ${user.name}` : `Welcome, ${user.name}`}</h1></header>
      <div className="dash-top">
        <section className="continue panel">
          {d.current ? <><p className="muted">{mod ? `Module ${mod.num}, ${mod.title}` : ''} › {d.current.sub}</p><h2>{d.current.title}</h2><Link className="btn primary big" to={`/learn/${d.current.id}`}>{d.completed ? 'Continue learning' : 'Start the first lesson'} <ArrowRight /></Link></>
            : <><h2>{live.length === d.modules.length ? "You have completed the whole course" : "You have completed all published modules"}</h2><p>{live.length < d.modules.length ? `Modules ${live.length + 1} to ${d.modules.length} are in preparation. ` : ""}Everything you finished stays open for review, and the tools are always available.</p><Link className="btn primary big" to="/tools">Open the tools <ArrowRight /></Link></>}
        </section>
        <section className="panel progress-panel"><h2>Progress</h2><p className="bigfig">{pct}<small>%</small></p><progress max={d.available} value={d.completed} aria-label="Overall progress" /><p className="muted">{d.completed} of {d.available} stages in the {live.length} published modules. {live.filter((m) => m.state === 'done').length} modules completed.</p></section>
      </div>
      <section><div className="sec-head"><h2>Learning path</h2><Link to="/path">Show details</Link></div>
        <ol className="rack">{d.modules.map((m) => <li key={m.id} className={m.ready ? m.state : 'prep'}><Link to={`/path/${m.id}`}><b className="num">{m.num}</b><span className="t">{m.title}</span><Faceplate m={m} /><span className="st">{moduleState(m)}</span></Link></li>)}</ol>
      </section>
      <section className="panel realtools"><h2>Practise with real tools</h2><p>{tools.filter((f) => f.done).length} of {tools.length} labs with Wireshark, Packet Tracer, Nmap and other programs completed. They are open from the first day.</p><Link className="btn" to="/labs">Open the real-tool labs</Link></section>
      <div className="dash-two">
        <section className="panel"><div className="sec-head"><h2>Recent assessments</h2>{tests.length > 0 && <Link to="/results">All results</Link>}</div><Rows rows={tests.slice(0, 5)} empty="Knowledge checks, challenges and final assessments will appear here." />{tests.length > 0 && <p className="muted small">{first} of {tests.length} attempts passed.</p>}</section>
        <section className="panel"><div className="sec-head"><h2>Recent labs</h2>{labs.length > 0 && <Link to="/results">All results</Link>}</div><Rows rows={labs.slice(0, 5)} empty="Every lab you submit for checking will appear here." /></section>
      </div>
    </div>
  )
}
const Rows = ({ rows, empty }: { rows: HistoryRow[]; empty: string }) => (rows.length ? <ul className="rows">{rows.map((r) => <li key={r.id}><span><Link to={attemptLink(r)}>{r.title}</Link><small className="muted">{KIND[r.kind]}, {when(r.at)}</small></span><span className={r.passed ? 'good' : 'warn'}>{r.score}/{r.total} {r.passed ? 'passed' : 'not passed'}</span></li>)}</ul> : <p className="muted">{empty}</p>)

export function Results() {
  const h = useApi<HistoryRow[]>('/api/history'), [kind, setKind] = useState('')
  useTitle('Results')
  if (!h.data) return h.error ? <Failure e={h.error} retry={h.reload} /> : <Loading />
  const rows = h.data.filter((r) => !kind || r.kind === kind)
  return (
    <div className="page"><header className="page-head"><h1>Results</h1><p className="muted">Every attempt is kept{h.data.length === 200 ? '; the latest 200 are shown' : ''}.</p></header>
      {!h.data.length ? <div className="panel"><p>You have not submitted anything yet.</p><Link className="btn primary" to="/">Go to your current lesson</Link></div> : <>
        <div className="controls"><label>Show<select value={kind} onChange={(e) => setKind(e.target.value)}><option value="">All attempts</option>{['check', 'practice', 'lab', 'field', 'challenge', 'exam'].map((k) => <option key={k} value={k}>{KIND[k]}</option>)}</select></label></div>
        <div className="table-wrap" tabIndex={0}><table className="data"><thead><tr><th>Date</th><th>Title</th><th>Module</th><th>Type</th><th>Score</th><th>Result</th></tr></thead><tbody>{rows.map((r) => <tr key={r.id}><td>{when(r.at)}</td><td><Link to={attemptLink(r)}>{r.title}</Link></td><td>{r.module}</td><td>{KIND[r.kind]}</td><td>{r.score}/{r.total}</td><td className={r.passed ? 'good' : 'warn'}>{r.passed ? 'Passed' : 'Not passed'}</td></tr>)}{!rows.length && <tr><td colSpan={6} className="muted">No attempts of this type yet.</td></tr>}</tbody></table></div></>}
    </div>
  )
}
