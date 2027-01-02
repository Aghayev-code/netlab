import { Check, ChevronDown, ChevronUp, GripVertical, X } from 'lucide-react'
import { useEffect, useState, type DragEvent } from 'react'
import type { SubmitResult, StepView } from '../../../shared/api.ts'
import { answered, type Answer, type Opt, type PublicQuestion, type QuestionResult } from '../../../shared/questions.ts'
import { api, ApiFailure } from '../api.ts'
import { Inline } from './Markdown.tsx'

type P<T extends PublicQuestion['type']> = { q: Extract<PublicQuestion, { type: T }>; a: Answer | undefined; set: (a: Answer) => void; off: boolean }
function Choice({ q, a, set, off }: P<'single' | 'multi'>) {
  const multi = q.type === 'multi', on = (id: string) => (multi ? Array.isArray(a) && a.includes(id) : a === id)
  return <div className="opts" role={multi ? 'group' : 'radiogroup'}>{q.options.map((o) => <label key={o.id} className={on(o.id) ? 'on' : ''}><input type={multi ? 'checkbox' : 'radio'} name={q.id} checked={on(o.id)} disabled={off} onChange={() => set(multi ? (on(o.id) ? (a as string[]).filter((x) => x !== o.id) : [...((a as string[]) ?? []), o.id]) : o.id)} /><span><Inline text={o.text} /></span></label>)}</div>
}
function Match({ q, a, set, off }: P<'match'>) {
  const m = (a ?? {}) as Record<string, string>
  return <div className="match">{q.left.map((l) => <label key={l.id}><span><Inline text={l.text} /></span><select value={m[l.id] ?? ''} disabled={off} onChange={(e) => set({ ...m, [l.id]: e.target.value })}><option value="" disabled>Choose …</option>{q.right.map((r) => <option key={r.id} value={r.id} translate="no">{r.text.replace(/[`*]/g, '')}</option>)}</select></label>)}</div>
}
function Order({ q, a, set, off }: P<'order'>) {
  const ids = (a as string[] | undefined) ?? q.items.map((i) => i.id), [drag, setDrag] = useState<string | null>(null), text = (id: string) => q.items.find((i) => i.id === id)!.text
  // The shown order counts as an answer only after the learner touched it or confirmed it.
  const move = (id: string, to: number) => { const r = ids.filter((x) => x !== id); r.splice(Math.max(0, Math.min(r.length, to)), 0, id); set(r) }
  return (
    <div>
      <ol className="order">{ids.map((id, i) => <li key={id} draggable={!off} className={drag === id ? 'drag' : ''} onDragStart={(e) => { setDrag(id); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', id) }} onDragEnd={() => setDrag(null)} onDragOver={(e) => { e.preventDefault(); if (drag && drag !== id) move(drag, i) }} onDrop={(e) => e.preventDefault()}>
        <GripVertical className="grip" /><b>{i + 1}</b><span><Inline text={text(id)} /></span>
        {!off && <><button className="icon-btn" disabled={i === 0} aria-label={`Move “${text(id)}” up`} onClick={() => move(id, i - 1)}><ChevronUp /></button><button className="icon-btn" disabled={i === ids.length - 1} aria-label={`Move “${text(id)}” down`} onClick={() => move(id, i + 1)}><ChevronDown /></button></>}
      </li>)}</ol>
      {!a && !off && <button className="btn small" onClick={() => set(ids)}>Keep this order</button>}
    </div>
  )
}
function Sort({ q, a, set, off }: P<'sort'>) {
  const m = (a ?? {}) as Record<string, string>, [held, setHeld] = useState<string | null>(null), [over, setOver] = useState('')
  const put = (item: string | null, g: string) => { if (!item || off) return; const n = { ...m }; if (g) n[item] = g; else delete n[item]; set(n); setHeld(null); setOver('') }
  const chip = (o: Opt) => <button key={o.id} type="button" className={`chip ${held === o.id ? 'held' : ''}`} disabled={off} aria-pressed={held === o.id} draggable={!off} onDragStart={(e) => { e.dataTransfer.setData('text/plain', o.id); e.dataTransfer.effectAllowed = 'move'; setHeld(o.id) }} onClick={(e) => { e.stopPropagation(); setHeld(held === o.id ? null : o.id) }}><Inline text={o.text} /></button>
  const drop = (g: string) => ({ onDragOver: (e: DragEvent) => { e.preventDefault(); setOver(g || 'pool') }, onDragLeave: () => setOver(''), onDrop: (e: DragEvent) => { e.preventDefault(); put(e.dataTransfer.getData('text/plain'), g) }, onClick: () => put(held, g) })
  const free = q.items.filter((i) => !m[i.id])
  return (
    <div className="sort">
      <div className={`pool ${over === 'pool' ? 'over' : ''}`} {...drop('')}>{free.map(chip)}{!free.length && <span className="muted small">All items are assigned.</span>}</div>
      <div className="bins">{q.groups.map((g) => <div key={g.id} className={`bin ${over === g.id ? 'over' : ''} ${held ? 'ready' : ''}`} {...drop(g.id)}><button type="button" className="bin-head" disabled={off || !held} onClick={(e) => { e.stopPropagation(); put(held, g.id) }}><Inline text={g.text} />{held ? <small>place here</small> : null}</button>{q.items.filter((i) => m[i.id] === g.id).map(chip)}</div>)}</div>
      {!off && <p className="muted small">Drag an item into a group, or select the item and then the group.</p>}
    </div>
  )
}
function Input({ q, a, set, off }: P<'input'>) {
  return <input className="mono answer" value={(a as string) ?? ''} disabled={off} maxLength={120} placeholder={q.placeholder} aria-label="Your answer" spellCheck={false} autoCapitalize="off" autoComplete="off" onChange={(e) => set(e.target.value)} />
}
function Question({ q, n, a, set, r, off }: { q: PublicQuestion; n: number; a: Answer | undefined; set: (a: Answer) => void; r?: QuestionResult; off: boolean }) {
  const id = `q${n}`
  return (
    <section className={`question ${r ? (r.correct ? 'ok' : 'bad') : ''}`} aria-labelledby={id}>
      <h3 id={id}><span>{n}</span><span><Inline text={q.prompt} /></span></h3>
      {q.type === 'multi' && <p className="muted small">Choose {q.pick}.</p>}
      {q.code && <pre tabIndex={0}>{q.code}</pre>}
      {q.type === 'match' ? <Match {...{ q, a, set, off }} /> : q.type === 'order' ? <Order {...{ q, a, set, off }} /> : q.type === 'sort' ? <Sort {...{ q, a, set, off }} /> : q.type === 'input' ? <Input {...{ q, a, set, off }} /> : <Choice {...{ q, a, set, off }} />}
      {r && <div className="feedback"><p className="verdict">{r.correct ? <><Check /> Correct</> : <><X /> Not correct</>}</p>
        {!r.correct && (q.type === 'single' || q.type === 'multi') && r.notes.map((x) => <p key={x}><Inline text={x} /></p>)}
        {r.held && <>{r.held.wrong > 0 && <p>{r.held.wrong} of {r.held.of} are in the wrong place.</p>}<p className="muted">The answer stays hidden, so that the next try is your own.</p></>}
        {!r.correct && !r.held && (r.notes.length && (q.type === 'match' || q.type === 'sort') ? <><p>Correct would have been:</p><ul>{r.notes.map((x) => <li key={x}><Inline text={x} /></li>)}</ul></> : <p><b>Answer:</b> <Inline text={r.solution} /></p>)}
        {r.explain && <p><Inline text={r.explain} /></p>}</div>}
    </section>
  )
}

/** Any step that consists of questions: knowledge check, practice, challenge or exam. */
export function QuestionSet({ step, onDone, footer }: { step: StepView; onDone: (r: SubmitResult) => void; footer: (r: SubmitResult, retry: () => void) => React.ReactNode }) {
  const [attempt, setAttempt] = useState(step), draft = `draft:${attempt.id}:${attempt.attempts}`
  const [ans, setAns] = useState<Record<string, Answer>>(() => { try { return JSON.parse(sessionStorage.getItem(draft) ?? '{}') } catch { return {} } }), [res, setRes] = useState<SubmitResult | null>(null), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  useEffect(() => { try { if (!res) sessionStorage.setItem(draft, JSON.stringify(ans)) } catch { /* drafts are a convenience only */ } }, [ans, draft, res])
  const qs = attempt.questions!, open = qs.filter((q) => !answered(q, ans[q.id])).length
  const retry = () => { setAttempt(step); setAns({}); setRes(null); setErr(''); document.getElementById('questions')?.scrollIntoView() }
  const submit = async () => {
    if (open) { const i = qs.findIndex((q) => !answered(q, ans[q.id])); setErr(`${open} ${open === 1 ? 'question is' : 'questions are'} still open.`); document.getElementById(`q${i + 1}`)?.scrollIntoView({ block: 'center' }); return }
    setBusy(true); setErr('')
    try {
      const r = await api.post<SubmitResult>(`/api/step/answers?id=${encodeURIComponent(attempt.id)}`, { attempt: attempt.attempts, answers: Object.fromEntries(qs.map((q) => [q.id, ans[q.id]])) })
      sessionStorage.removeItem(draft); setRes(r); onDone(r)
      setTimeout(() => { const e = document.getElementById('outcome'); e?.scrollIntoView({ block: 'start' }); e?.focus({ preventScroll: true }) })
    } catch (e) { setErr((e as ApiFailure).message) } finally { setBusy(false) }
  }
  return (
    <div id="questions">
      {res && <div id="outcome" tabIndex={-1} className={`outcome ${res.passed ? 'ok' : 'bad'}`} role="status"><h2>{res.passed ? 'Passed' : 'Not passed yet'}: {res.score} of {res.total} correct</h2><p>{res.passed ? 'Read the explanations below, also for what you got right.' : res.answersAfter ? `${res.passMark} correct answers are needed.` : `You need ${res.passMark}. The explanations below show what to look at again.`}</p>
        {res.answersAfter && <p>{res.answersAfter === 'second' ? 'Go back to the lesson for the questions marked below, then try again. After the second try you see the right answers.' : res.results ? 'You see the right answers as soon as you have passed.' : 'An exam only tells you the result. You see the right answers as soon as you have passed.'}</p>}
        {!!res.review?.length && <><p>Review these lessons:</p><ul>{res.review.map((l) => <li key={l.id}><a href={`/learn/${l.id}`}>{l.title}</a></li>)}</ul></>}<div className="actions">{footer(res, retry)}</div></div>}
      {qs.map((q, i) => <Question key={q.id} q={q} n={i + 1} a={ans[q.id]} set={(a) => { setErr(''); setAns((x) => ({ ...x, [q.id]: a })) }} off={!!res} r={res?.results?.find((r) => r.id === q.id)} />)}
      {!res ? <div className="submit"><button className="btn primary big" disabled={busy} onClick={submit}>{busy ? 'Checking …' : 'Check answers'}</button><span className="muted">{qs.length - open} of {qs.length} answered. {attempt.passMark} correct to pass.</span>{err && <p className="err" role="alert">{err}</p>}</div>
        : <div className="actions">{footer(res, retry)}</div>}
    </div>
  )
}
