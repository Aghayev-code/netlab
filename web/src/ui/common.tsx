import { ArrowLeft } from 'lucide-react'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { ModuleView, Plain, StageLink } from '../../../shared/api.ts'
import type { State } from '../../../shared/progress.ts'
import { lang, locale, setLang, tr } from '../i18n/index.ts'
import { api, type ApiFailure } from '../api.ts'
import { Inline } from './Markdown.tsx'

export function useApi<T>(url: string) {
  const [s, setS] = useState<{ url: string; data?: T; error?: ApiFailure }>({ url })
  const load = useCallback(() => api.get<T>(url).then((data) => setS({ url, data }), (error) => setS((o) => ({ url, data: o.url === url ? o.data : undefined, error }))), [url])
  useEffect(() => { void load() }, [load])
  return s.url === url ? { ...s, reload: load } : { url, reload: load, data: undefined, error: undefined }
}
export function useTitle(t: string) { useEffect(() => { document.title = `${tr(t) ?? t} · NETLAB` }, [t]) }
export const Loading = () => <p className="muted loading" role="status">Loading …</p>
export function Failure({ e, retry }: { e: ApiFailure; retry?: () => void }) {
  return <div className="panel failure" role="alert"><h2>{e.code === 'locked' ? 'This is still locked' : e.status === 404 ? 'Not found' : 'This did not load'}</h2><p>{e.message}</p><div className="actions">{e.code === 'locked' || e.status === 404 ? <Link className="btn primary" to="/path">Go to the learning path</Link> : retry && <button className="btn primary" onClick={retry}>Try again</button>}</div></div>
}
export const STATE: Record<State, string> = { locked: 'Locked', open: 'Ready to start', started: 'In progress', done: 'Completed' }
/** Signature element: a module drawn as a switch faceplate, one port LED per submodule. */
export function Faceplate({ m, big }: { m: ModuleView; big?: boolean }) {
  const n = m.subs.filter((s) => s.state === 'done').length
  return <span className={`faceplate ${big ? 'big' : ''}`} role="img" aria-label={m.ready ? `${n} of ${m.subs.length} submodules completed` : 'In preparation'}>{m.subs.map((s) => <i key={s.id} className={m.ready ? s.state : 'off'} title={`${s.title}: ${m.ready ? STATE[s.state] : 'in preparation'}`} />)}</span>
}
export const moduleState = (m: ModuleView) => (m.ready ? STATE[m.state] : 'In preparation')
export const stageKind = (s: { kind: StageLink['kind']; lab?: boolean }) => (s.kind === 'exam' ? 'Final assessment' : s.kind === 'challenge' ? 'Challenge' : s.lab ? 'Lesson with lab' : 'Lesson')
export const KIND: Record<string, string> = { check: 'Knowledge check', practice: 'Practice', lab: 'Lab', challenge: 'Challenge', exam: 'Final assessment', theory: 'Theory', field: 'Real-tool lab' }
export const attemptLink = (r: { stage: string; kind: string; step?: string }) => (r.kind === 'field' ? `/${r.stage}` : `/learn/${r.stage}?step=${r.step ?? r.kind}`)
/** A visible way back to the page above. Always the same target, whatever the browser history holds. */
export const Back = ({ to, children }: { to: string; children: ReactNode }) => <p className="back"><Link className="btn small" to={to}><ArrowLeft aria-hidden="true" /> {children}</Link></p>
export const PlainNote = ({ p }: { p: Plain }) => <aside className="plain"><p><b>In plain words</b> <Inline text={p.simple} /></p><p className="life"><b>From everyday life</b> <Inline text={p.example} /></p></aside>
export const when = (iso: string) => new Date(iso).toLocaleString(locale, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
/** Language switch. The names stay in their own language. */
/** Shown where the chosen language has no translation of a module yet. */
export const InEnglish = () => <p className="note">This module has not been translated yet. Its texts are in English.</p>
export const LangSwitch = () => <div className="seg lang" role="group" aria-label="Language">{([['en', 'EN', 'English'], ['az', 'AZ', 'Azərbaycanca']] as const).map(([l, short, name]) => <button key={l} type="button" lang={l} aria-label={name} title={name} aria-pressed={lang === l} onClick={() => lang !== l && setLang(l)}>{short}</button>)}</div>
