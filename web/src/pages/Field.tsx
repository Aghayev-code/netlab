import { Check, CircleDot, Download, ExternalLink } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import type { FieldLink, FieldView } from '../../../shared/api.ts'
import { REAL_TOOLS } from '../../../shared/realtools.ts'
import { Back, Failure, InEnglish, Loading, PlainNote, useApi, useTitle } from '../ui/common.tsx'
import { Inline, Markdown } from '../ui/Markdown.tsx'
import { QuestionSet } from '../ui/Questions.tsx'

export const FieldRows = ({ labs, here }: { labs: FieldLink[]; here?: string }) => <ul className="stages">{labs.map((f) => <li key={f.id}><Link className="stage" to={`/${f.id}`} aria-current={f.id === here ? 'page' : undefined}>{f.done ? <Check className="si done" aria-label="Completed" /> : <CircleDot className="si open" aria-label="Open" />}<span className="t">{f.title}</span><span className="muted small">{f.tools.map((t) => <span key={t}><span>{REAL_TOOLS[t].name}</span>{', '}</span>)}<span>{f.minutes} min</span></span></Link></li>)}</ul>
export const ToolList = ({ ids = Object.keys(REAL_TOOLS) }: { ids?: string[] }) => <ul className="realtool-list">{ids.map((id) => { const t = REAL_TOOLS[id]; return <li key={id}><div><h3>{t.name}</h3><p>{t.what}</p><p className="muted small"><span>{t.systems}</span>.{t.note && <> <span>{t.note}</span></>}</p></div><a className="btn small" href={t.url} target="_blank" rel="noreferrer noopener">{id === 'terminal' || id === 'powershell' || id === 'browser' ? 'Guide' : 'Download page'} <ExternalLink aria-hidden="true" /></a></li> })}</ul>

export function Field() {
  const id = decodeURIComponent(useLocation().pathname.slice(1)), s = useApi<FieldView>(`/api/field?id=${encodeURIComponent(id)}`), d = s.data
  useTitle(d?.title ?? 'Lab')
  if (!d) return s.error ? <><Back to="/labs">All labs</Back><Failure e={s.error} retry={s.reload} /></> : <Loading />
  const next = d.others.find((x) => !x.done && x.id !== d.id)
  return (
    <div className="page lesson">
      <Back to={`/path/${d.module.id}`}>Module {d.module.num}: {d.module.title}</Back>
      <header className="page-head"><h1>{d.title}</h1><p className="muted">{d.done ? 'Questions answered. ' : ''}Real-tool lab, about {d.minutes} minutes</p></header>
      <div className="lesson-body"><div className="lesson-main" key={d.id}>
        {d.module.english && <InEnglish />}<Markdown src={d.intro} />
        <section><h2>What you need</h2><ToolList ids={d.tools} />
          {d.capture && <p><a className="btn primary" href={`/api/captures/${d.capture}.pcap`} download><Download aria-hidden="true" /> Download netlab-{d.capture}.pcap</a></p>}
          {d.capture && d.capture !== 'wifi' && <p className="muted small">On a phone or a computer where you may not install anything, download the file and open it in the <Link to="/tools/import">capture file analyser</Link>. It knows fewer protocols than Wireshark.</p>}</section>
        <section className="steps-text"><h2>Do it</h2><Markdown src={d.how} /></section>
        <PlainNote p={d.plain} />
        <h2>What did you find?</h2>
        <p className="muted small">NETLAB cannot see your computer. It checks these answers, not the work itself: only you know whether you have done the steps.</p>
        <QuestionSet key={d.id} step={d.step} onDone={() => void s.reload()} footer={(r, retry) => (r.passed ? <Link className="btn primary" to={next ? `/${next.id}` : `/path/${d.module.id}`}>{next ? `Next: ${next.title}` : 'Back to the module'}</Link> : <button className="btn primary" onClick={retry}>Try again</button>)} />
      </div>
      <aside className="rail"><h2>Real-tool labs in this module</h2><ul>{d.others.map((f) => <li key={f.id} className={f.id === d.id ? 'here' : ''}><Link to={`/${f.id}`} aria-current={f.id === d.id ? 'page' : undefined}>{f.done ? <Check className="si done" aria-label="Completed" /> : <CircleDot className="si open" aria-label="Open" />}<Inline text={f.title} /></Link></li>)}</ul><Link className="btn small" to="/labs">All labs</Link></aside></div>
    </div>
  )
}
