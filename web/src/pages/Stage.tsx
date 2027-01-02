import { ArrowLeft, ArrowRight, Check, Lock } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import type { PublicLab } from '../../../shared/labs.ts'
import type { StageView, StepView, SubmitResult } from '../../../shared/api.ts'
import { api, type ApiFailure } from '../api.ts'
import { Figure } from '../figures/index.tsx'
import { useWorkspace, Workspace } from '../sim/Workspace.tsx'
import { Back, Failure, InEnglish, PlainNote, Loading, useApi, useTitle } from '../ui/common.tsx'
import { TryBox } from '../ui/TryBox.tsx'
import { Inline, Markdown } from '../ui/Markdown.tsx'
import { tr } from '../i18n/index.ts'
import { QuestionSet } from '../ui/Questions.tsx'
import { StateIcon } from './Path.tsx'
import { SimNote } from './Tools.tsx'

export function Stage() {
  const loc = useLocation(), id = loc.pathname.replace(/^\/learn\//, ''), s = useApi<StageView>(`/api/stage?id=${encodeURIComponent(id)}`), [q, setQ] = useSearchParams(), d = s.data
  // The step is chosen once per visit, so finishing one does not move the page away from under the feedback.
  const auto = useRef<{ id: string; kind: string } | null>(null)
  if (d && auto.current?.id !== d.id) auto.current = { id: d.id, kind: (d.steps.find((x) => x.state === 'open') ?? d.steps[0]).id.split('#')[1] }
  useTitle(d?.title ?? 'Lesson')
  if (!d) return s.error ? <Failure e={s.error} retry={s.reload} /> : <Loading />
  const wanted = d.steps.find((x) => x.id.split('#')[1] === (q.get('step') ?? auto.current!.kind) && x.state !== 'locked') ?? d.steps.find((x) => x.state !== 'locked')!, i = d.steps.indexOf(wanted)
  const open = (k: string) => setQ({ step: k }), nextStep = d.steps[i + 1]
  const prevStep = d.steps[i - 1]
  const footer = (r: SubmitResult, retry?: () => void) => (r.passed ? <>{r.stageDone ? (r.next ? <Link className="btn primary" to={`/learn/${r.next.id}`}>Next: {r.next.title} <ArrowRight /></Link> : <Link className="btn primary" to="/">Back to the dashboard</Link>) : nextStep && <button className="btn primary" onClick={() => open(nextStep.id.split('#')[1])}>Continue: {nextStep.title} <ArrowRight /></button>}</>
    : <>{retry && <button className="btn primary" onClick={retry}>Try again</button>}{d.steps[0].kind === 'theory' && <button className="btn" onClick={() => open('theory')}>Back to the theory</button>}</>)
  return (
    <div className={`page lesson ${wanted.kind === 'lab' ? 'wide' : ''}`}>
      <Back to={`/path/${d.module.id}`}>Module {d.module.num}: {d.module.title}</Back>
      <p className="crumbs"><Link to="/path">Learning path</Link> › <Link to={`/path/${d.module.id}`}>{d.module.num}. {d.module.title}</Link>{d.sub ? ` › ${d.sub.title}` : ''}</p>
      <header className="page-head"><h1>{d.title}</h1><p className="muted">{d.state === 'done' ? 'Completed. ' : ''}About {d.minutes} minutes</p></header>
      {d.module.english && <InEnglish />}
      {d.steps.length > 1 && <nav className="steps" aria-label="Steps of this lesson">{d.steps.map((x, k) => <button key={x.id} disabled={x.state === 'locked'} aria-current={x === wanted ? 'step' : undefined} className={x.state} onClick={() => open(x.id.split('#')[1])}><b>{x.state === 'done' ? <Check /> : x.state === 'locked' ? <Lock /> : k + 1}</b><span>{x.title}</span></button>)}</nav>}
      <div className="lesson-body">
        <div className="lesson-main" key={wanted.id}>
          {wanted.kind === 'theory' ? <Theory step={wanted} next={nextStep} onDone={async () => { await s.reload(); if (nextStep) open(nextStep.id.split('#')[1]) }} />
            : wanted.kind === 'lab' ? <Lab step={wanted} lab={wanted.lab!} onDone={() => void s.reload()} footer={footer} />
              : <>{wanted.intro && <div className="intro"><Markdown src={wanted.intro} /></div>}{wanted.fig && <Figure fig={wanted.fig} />}{wanted.kind === 'exam' && <p className="note">You can refer to your lessons at any time. Drafts are kept in this browser tab until you submit.</p>}{wanted.best && <p className="muted small">{wanted.attempts} {wanted.attempts === 1 ? 'attempt' : 'attempts'} so far, best result {wanted.best.score} of {wanted.best.total}.</p>}<QuestionSet step={wanted} onDone={() => void s.reload()} footer={footer} /></>}
          <nav className="pager" aria-label="Previous and next">{prevStep ? <button className="btn" onClick={() => open(prevStep.id.split('#')[1])}><ArrowLeft aria-hidden="true" /> Back: {prevStep.title}</button> : d.prev ? <Link className="btn" to={`/learn/${d.prev.id}`}><ArrowLeft aria-hidden="true" /> Previous: {d.prev.title}</Link> : <Link className="btn" to={`/path/${d.module.id}`}><ArrowLeft aria-hidden="true" /> Back to the module</Link>}{d.next && d.next.state !== 'locked' && <Link className="btn" to={`/learn/${d.next.id}`}>Next: {d.next.title} <ArrowRight aria-hidden="true" /></Link>}</nav>
        </div>
        {wanted.kind !== 'lab' && d.siblings.length > 1 && <aside className="rail"><h2>{d.sub?.title}</h2><ul>{d.siblings.map((x) => <li key={x.id} className={x.id === d.id ? 'here' : ''}>{x.state === 'locked' ? <span><StateIcon s={x.state} />{x.title}</span> : <Link to={`/learn/${x.id}`} aria-current={x.id === d.id ? 'page' : undefined}><StateIcon s={x.state} />{x.title}</Link>}</li>)}</ul><Link className="btn small" to={`/path/${d.module.id}`}>Real-tool labs of this module</Link></aside>}
      </div>
    </div>
  )
}

/** The prefix is added by the loader, so it belongs to the interface; the rest is course text. */
const sectionTitle = (t: string) => t.replace(/^In practice(?=: )/, (x) => tr(x) ?? x)
function Theory({ step, next, onDone }: { step: StepView; next?: StepView; onDone: () => Promise<void> }) {
  const secs = step.sections!, done = step.state === 'done', [seen, setSeen] = useState<Set<string>>(new Set()), [err, setErr] = useState(''), [busy, setBusy] = useState(false), root = useRef<HTMLDivElement>(null)
  useEffect(() => { // a section counts as read once its end has been on screen
    const o = new IntersectionObserver((es) => { const ids = es.filter((e) => e.isIntersecting).map((e) => (e.target as HTMLElement).dataset.end!); if (ids.length) setSeen((s) => new Set([...s, ...ids])) })
    root.current!.querySelectorAll('[data-end]').forEach((e) => o.observe(e))
    return () => o.disconnect()
  }, [step.id])
  const missing = done ? [] : secs.filter((s) => !seen.has(s.id))
  const go = async () => { setBusy(true); setErr(''); try { if (!done) await api.post(`/api/step/theory?id=${encodeURIComponent(step.id)}`, { sections: [...seen] }); await onDone() } catch (e) { setErr((e as ApiFailure).message); setBusy(false) } }
  return (
    <article ref={root} className="theory">
      <section className="goals"><h2>After this lesson you can</h2><ul>{step.goals!.map((g) => <li key={g}><Inline text={g} /></li>)}</ul></section>
      {secs.map((s) => { const ex = s.title.startsWith('In practice'); return <section key={s.id} id={s.id} className={ex ? 'example' : ''}><h2><Inline text={sectionTitle(s.title)} /></h2><Markdown src={s.body} />{s.plain && <PlainNote p={s.plain} />}{s.tries?.map((t) => <TryBox key={t.title} t={t} />)}<i data-end={s.id} /></section> })}
      <section className="terms"><h2>Key terms</h2><dl>{step.terms!.map(([t, x]) => <div key={t}><dt translate="no">{t}</dt><dd><Inline text={x} /></dd></div>)}</dl></section>
      <div className="submit"><button className="btn primary big" disabled={busy || missing.length > 0} onClick={go}>{next ? `Continue: ${next.title}` : 'Finish'} <ArrowRight /></button>
        {missing.length > 0 && <p className="muted">Not read yet: {missing.map((m, i) => <span key={m.id}>{i > 0 && ', '}<a href={`#${m.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(m.id)?.scrollIntoView() }}>{sectionTitle(m.title).replace(/[`*]/g, '')}</a></span>)}</p>}{err && <p className="err" role="alert">{err}</p>}</div>
    </article>
  )
}

function Lab({ step, lab, onDone, footer }: { step: StepView; lab: PublicLab; onDone: () => void; footer: (r: SubmitResult) => React.ReactNode }) {
  const { ws, update, save } = useWorkspace(lab.id, () => structuredClone(lab.start)), [res, setRes] = useState<SubmitResult | null>(null), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  if (!ws) return <Loading />
  const check = async () => { setBusy(true); setErr(''); try { const r = await api.post<SubmitResult>(`/api/step/lab?id=${encodeURIComponent(step.id)}`, ws); setRes(r); onDone(); if (r.passed) setTimeout(() => document.getElementById('outcome')?.scrollIntoView({ block: 'start' })) } catch (e) { setErr((e as ApiFailure).message) } finally { setBusy(false) } }
  const tasks = (
    <div className="tasks">
      <ol>{lab.tasks.map((t) => { const r = res?.lab?.find((x) => x.id === t.id); return (
        <li key={t.id} className={r ? (r.ok ? 'ok' : 'bad') : ''}><p>{t.keep && <span className="keep">Already so, keep it</span>} <Inline text={tr(t.text) ?? t.text} /></p>
          {t.options && <div className="opts">{t.options.map((o) => <label key={o} className={ws.answers[t.id] === o ? 'on' : ''}><input type="radio" name={t.id} checked={ws.answers[t.id] === o} onChange={() => update((w) => ({ ...w, answers: { ...w.answers, [t.id]: o } }))} /><span>{o}</span></label>)}</div>}
          {t.input && <label className="field lab-answer">{t.input}<input className="mono" value={ws.answers[t.id] ?? ''} maxLength={100} spellCheck={false} autoCapitalize="off" autoComplete="off" onChange={(e) => { const v = e.target.value; update((w) => ({ ...w, answers: { ...w.answers, [t.id]: v } })) }} /></label>}
          {r && <p className="task-result">{r.ok ? (t.keep ? 'Still so. ' : 'Done. ') : 'Open. '}{r.message}</p>}
          {t.hint && !r?.ok && <details><summary>Hint</summary><p><Inline text={tr(t.hint) ?? t.hint} /></p></details>}</li>) })}</ol>
      <button className="btn primary" disabled={busy} onClick={check}>{busy ? 'Testing your network …' : 'Check my network'}</button>
      {res && !res.passed && <p className="warn small" role="status">{res.score} of {res.total} tasks complete.</p>}{err && <p className="err" role="alert">{err}</p>}
    </div>
  )
  return (
    <div className="lab">
      {res?.passed && <div id="outcome" className="outcome ok" role="status" tabIndex={-1}><h2>Lab completed</h2><p>{res.debrief}</p><div className="actions">{footer(res)}</div></div>}
      <div className="lab-brief"><div><h2>Scenario</h2><p>{lab.scenario}</p></div><div><h2>Objectives</h2><ul>{lab.objectives.map((o) => <li key={o}>{o}</li>)}</ul></div></div>
      <Workspace ws={ws} update={update} save={save} palette={lab.palette} locked={lab.locked} fixed={lab.start.devices.map((x) => x.id)} title={lab.title} cli={lab.cli} tasks={tasks} onReset={() => { setRes(null); update(() => ({ net: structuredClone(lab.start), log: [], answers: {} })) }} />
      <p className="muted small">Your network is checked on the server by running the tests again in the same simulator.</p><SimNote />
    </div>
  )
}
