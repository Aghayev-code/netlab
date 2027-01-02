import { Check, CircleDot, FlaskConical, Lock } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import type { ModuleView, PathView, StageLink } from '../../../shared/api.ts'
import type { State } from '../../../shared/progress.ts'
import { useSession } from '../App.tsx'
import { FieldRows, ToolList } from './Field.tsx'
import { Back, Faceplate, Failure, InEnglish, Loading, moduleState, stageKind, STATE, useApi, useTitle } from '../ui/common.tsx'

export const StateIcon = ({ s }: { s: State }) => (s === 'done' ? <Check className="si done" aria-label="Completed" /> : s === 'locked' ? <Lock className="si locked" aria-label="Locked" /> : <CircleDot className={`si ${s}`} aria-label={STATE[s]} />)
export function Path() {
  const { user } = useSession(), p = useApi<PathView>('/api/path')
  useTitle('Learning path')
  if (!p.data) return p.error ? <Failure e={p.error} retry={p.reload} /> : <Loading />
  const groups = ['Beginner', 'Intermediate', 'Advanced'], subs = p.data.modules.reduce((a, m) => a + m.subs.length, 0)
  return (
    <div className="page"><header className="page-head"><h1>Learning path</h1><p className="muted">{p.data.modules.length} modules, {subs} submodules. {p.data.modules.every((m) => m.ready) ? '' : `Modules 1 to ${p.data.modules.filter((m) => m.ready).length} are published; for the others you can read the full plan. `}{user.admin ? 'As an administrator you can open every stage.' : 'Each stage unlocks the next.'}</p></header>
      <div className="legend-leds"><span><i className="done" />Completed</span><span><i className="started" />In progress</span><span><i className="open" />Ready</span><span><i />Locked or in preparation</span></div>
      {groups.map((g) => { const ms = p.data!.modules.filter((m) => m.level === g); return ms.length > 0 && <section key={g}><h2>{g}</h2><ol className="mods">{ms.map((m) => <li key={m.id} className={m.ready ? m.state : 'prep'}><Link to={`/path/${m.id}`}><b className="num">{m.num}</b><div><h3>{m.title}</h3><p>{m.summary}</p></div><div className="right"><Faceplate m={m} /><span className="st">{moduleState(m)}{m.ready && m.done > 0 && m.state !== 'done' ? `, ${m.done} of ${m.total}` : ''}</span></div></Link></li>)}</ol></section> })}
    </div>
  )
}
const Row = ({ s }: { s: StageLink }) => { const body = <><StateIcon s={s.state} /><span className="t">{s.title}</span><span className="muted small">{stageKind(s)}, {s.minutes} min</span></>; return <li>{s.state === 'locked' ? <span className="stage locked">{body}</span> : <Link className="stage" to={`/learn/${s.id}`}>{body}</Link>}</li> }
export function ModulePage() {
  const { id } = useParams(), p = useApi<PathView>('/api/path'), m: ModuleView | undefined = p.data?.modules.find((x) => x.id === id)
  useTitle(m?.title ?? 'Module')
  if (!p.data) return p.error ? <Failure e={p.error} retry={p.reload} /> : <Loading />
  if (!m) return <div className="panel failure"><h1>Module not found</h1><Link className="btn primary" to="/path">Go to the learning path</Link></div>
  const all = [...m.subs.flatMap((s) => s.stages), ...(m.exam ? [m.exam] : [])], next = all.find((s) => s.state === 'open' || s.state === 'started')
  return (
    <div className="page"><Back to="/path">Learning path</Back>
      <header className="page-head mod-head"><div><h1>{m.title}</h1><p>{m.summary}</p>{m.ready ? <p className="muted">{m.level}. {m.done} of {m.total} stages completed, about {Math.round(all.reduce((a, s) => a + s.minutes, 0) / 60)} hours.</p> : <p className="note">In preparation. This is the complete plan of the module; its lessons, assessments and labs are not published yet.</p>}</div><Faceplate m={m} big /></header>
      {m.english && <InEnglish />}
      {next && <p><Link className="btn primary" to={`/learn/${next.id}`}>{m.done ? 'Continue' : 'Start'}: {next.title}</Link></p>}
      {m.ready && m.state === 'locked' && <p className="note">Complete Module {m.num - 1} first. Until then you can see what awaits you.</p>}
      <ol className="subs">{m.subs.map((s, i) => <li key={s.id} className={`panel ${m.ready ? s.state : 'prep'}`}><header><b className="num">{m.num}.{i + 1}</b><div><h2>{s.title}</h2><p className="muted">{s.summary}</p></div></header>
        {s.outline ? <><ul className="plan">{s.outline.lessons.map((l) => <li key={l.title}><b>{l.title}</b><span>{l.goal}.</span></li>)}</ul><p className="plan-lab"><FlaskConical aria-hidden="true" /> <span>Practical: {s.outline.practice}</span></p></> : <ul className="stages">{s.stages.map((x) => <Row key={x.id} s={x} />)}</ul>}</li>)}
        {m.field.length > 0 && <li className="panel"><header><div><h2>Real-tool labs</h2><p className="muted">Optional, open at any time: practise this module with real programs on your own computer.</p></div></header><FieldRows labs={m.field} /></li>}
        {m.exam && <li className="panel exam"><header><div><h2>{m.exam.title}</h2><p className="muted">Questions from the whole module. 80 percent to pass, as many attempts as you like.</p></div></header><ul className="stages"><Row s={m.exam} /></ul></li>}
      </ol>
    </div>
  )
}
export function Labs() {
  const p = useApi<PathView>('/api/path')
  useTitle('Labs')
  if (!p.data) return p.error ? <Failure e={p.error} retry={p.reload} /> : <Loading />
  const ready = p.data.modules.filter((m) => m.ready), all = ready.flatMap((m) => m.field), done = all.filter((f) => f.done).length
  return (
    <div className="page"><header className="page-head"><h1>Labs</h1><p className="muted">Real programs on your own computer, and the simulator in your browser.</p></header>
      <nav className="actions" aria-label="On this page"><a className="btn small" href="#real">Real-tool labs</a><a className="btn small" href="#setup">Programs to install</a><a className="btn small" href="#simulator">Simulator labs</a></nav>
      <h2 id="real">Real-tool labs</h2><p className="muted">{done} of {all.length} completed, {all.filter((f) => f.proven).length} with evidence. Open at any time. You work in the real program, show what it has printed and answer questions about it.</p>
      {ready.map((m) => <section key={m.id}><h3>{m.num}. {m.title}</h3><div className="panel"><FieldRows labs={m.field} /></div></section>)}
      <h2 id="setup">Programs to install</h2><p className="muted">All free. Start with Wireshark; install the others when a lab asks for them.</p><p><Link className="btn" to="/prepare">Prepare your lab</Link></p><ToolList />
      <h2 id="simulator">Simulator labs</h2><p className="muted">They belong to lessons and open when you reach them. To build freely at any time, use the <Link to="/tools/sandbox">sandbox</Link>.</p>
      {ready.map((m) => { const l = m.subs.flatMap((s) => s.stages.filter((x) => x.lab).map((x) => ({ x, sub: s.title }))); return l.length > 0 && <section key={m.id}><h3>{m.num}. {m.title}</h3><ul className="stages panel">{l.map(({ x, sub }) => { const b = <><StateIcon s={x.state} /><span className="t">{x.title}</span><span className="muted small">{sub}</span></>; return <li key={x.id}>{x.state === 'locked' ? <span className="stage locked">{b}</span> : <Link className="stage" to={`/learn/${x.id}?step=lab`}>{b}</Link>}</li> })}</ul></section> })}
    </div>
  )
}
