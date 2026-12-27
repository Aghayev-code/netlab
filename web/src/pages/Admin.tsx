import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import type { AdminDetail, AdminUsers } from '../../../shared/api.ts'
import { api, type ApiFailure } from '../api.ts'
import { attemptLink, Back, Failure, KIND, Loading, moduleState, useApi, useTitle, when } from '../ui/common.tsx'

export function Admin() {
  const [text, setText] = useState(''), [q, setQ] = useState({ search: '', page: 0 }), a = useApi<AdminUsers>(`/api/admin/users?search=${encodeURIComponent(q.search)}&page=${q.page}`), d = a.data
  useTitle('Administration')
  return (
    <div className="page"><header className="page-head"><h1>Administration</h1><p className="muted">Learners, their progress and access to their accounts.</p></header>
      {d && <dl className="figures">{([['Users', d.total], ['New in the last 7 days', d.fresh], ['Active in the last 7 days', d.active]] as const).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
      <form className="controls" role="search" onSubmit={(e) => { e.preventDefault(); setQ({ search: text.trim(), page: 0 }) }}><label>Name or email<input type="search" value={text} maxLength={200} onChange={(e) => setText(e.target.value)} /></label><button className="btn">Search</button>{q.search && <button type="button" className="btn" onClick={() => { setText(''); setQ({ search: '', page: 0 }) }}>Show all</button>}</form>
      {!d ? a.error ? <Failure e={a.error} retry={a.reload} /> : <Loading /> : <>
        <div className="table-wrap" tabIndex={0}><table className="data people"><thead><tr><th>Name</th><th>Email</th><th>Signed up</th><th>Last active</th><th>Stages completed</th><th>Final assessments</th><th>Real-tool labs</th><th>Attempts</th></tr></thead>
          <tbody>{d.users.map((u) => <tr key={u.id}><td><Link to={`/admin/${u.id}`}>{u.name}</Link>{u.admin && <small className="muted"> Administrator</small>}</td><td>{u.email}</td><td>{when(u.createdAt)}</td><td>{when(u.lastActive)}</td><td>{u.completed} of {d.stages}</td><td>{u.exams} of {d.modules}</td><td>{u.field}</td><td>{u.attempts}</td></tr>)}
            {!d.users.length && <tr><td colSpan={8} className="muted">No user matches this search.</td></tr>}</tbody></table></div>
        {d.matches > 50 && <div className="actions"><button className="btn" disabled={!q.page} onClick={() => setQ({ ...q, page: q.page - 1 })}>Previous</button><span className="muted">{q.page * 50 + 1} to {Math.min(d.matches, (q.page + 1) * 50)} of {d.matches}</span><button className="btn" disabled={(q.page + 1) * 50 >= d.matches} onClick={() => setQ({ ...q, page: q.page + 1 })}>Next</button></div>}</>}
    </div>
  )
}
export function AdminUserPage() {
  const { id } = useParams(), a = useApi<AdminDetail>(`/api/admin/users/${id}`), d = a.data
  useTitle(d?.user.name ?? 'User')
  if (!d) return a.error ? <Failure e={a.error} retry={a.reload} /> : <Loading />
  const begun = d.path.modules.filter((m) => m.done > 0 || m.state === 'started')
  return (
    <div className="page"><Back to="/admin">All users</Back>
      <header className="page-head"><h1>{d.user.name}</h1><p className="muted">{d.user.email}. Signed up {when(d.user.createdAt)}, last active {when(d.user.lastActive)}.</p></header>
      <section className="panel"><h2>Progress</h2><progress max={d.path.available} value={d.path.completed} aria-label="Overall progress" /><p className="muted">{d.path.completed} of {d.path.available} stages completed.{d.path.current && ` Current: ${d.path.current.title} (${d.path.current.module}).`}</p>
        {begun.length > 0 && <ul className="rows">{begun.map((m) => <li key={m.id}><span>{m.num}. {m.title}</span><span className="muted">{m.done} of {m.total}, {moduleState(m).toLowerCase()}</span></li>)}</ul>}</section>
      {d.user.admin ? <section className="panel"><h2>Password</h2><p>This is an administrator. Administrators change their password on their own <Link to="/account">account page</Link>.</p></section> : <Reset id={d.user.id} name={d.user.name} />}
      <section><h2>Results</h2>{!d.history.length ? <p className="muted">Nothing submitted yet.</p> : <>{d.history.length === 200 && <p className="muted">The latest 200 attempts.</p>}<div className="table-wrap" tabIndex={0}><table className="data"><thead><tr><th>Date</th><th>Title</th><th>Module</th><th>Type</th><th>Score</th><th>Result</th></tr></thead><tbody>{d.history.map((r) => <tr key={r.id}><td>{when(r.at)}</td><td><Link to={attemptLink(r)}>{r.title}</Link></td><td>{r.module}</td><td>{KIND[r.kind]}</td><td>{r.score}/{r.total}</td><td className={r.passed ? 'good' : 'warn'}>{r.passed ? 'Passed' : 'Not passed'}</td></tr>)}</tbody></table></div></>}</section>
    </div>
  )
}
function Reset({ id, name }: { id: string; name: string }) {
  const [current, setCurrent] = useState(''), [res, setRes] = useState<{ password?: string; error?: string }>({}), [busy, setBusy] = useState(false)
  const go = async (e: FormEvent) => { e.preventDefault(); setBusy(true); try { setRes(await api.post<{ password: string }>(`/api/admin/users/${id}/password`, { current })); setCurrent('') } catch (x) { setRes({ error: (x as ApiFailure).message }) } setBusy(false) }
  return (
    <form className="panel" onSubmit={go}><h2>Forgotten password</h2>
      {res.password ? <div role="status"><p>The new password for {name} is shown only once:</p><p><code className="secret">{res.password}</code></p><p className="muted">Pass it on in private and ask for it to be changed on the account page. {name} was signed out everywhere.</p></div>
        : <><p>Creates a new random password and signs {name} out everywhere. The old password stops working at once.</p><label>Confirm with your own password<input type="password" required maxLength={200} value={current} autoComplete="current-password" onChange={(e) => setCurrent(e.target.value)} /></label>{res.error && <p className="err" role="alert">{res.error}</p>}<button className="btn" disabled={busy}>Set a new password</button></>}
    </form>
  )
}
