import { Check, CircleDot, Download, ExternalLink, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import type { FieldLink, FieldView } from '../../../shared/api.ts'
import { CaptureError, MAX_BYTES, readCapture } from '../../../shared/pcap.ts'
import { countPackets, MAX_PROOF, type PublicProof } from '../../../shared/proof.ts'
import { REAL_TOOLS } from '../../../shared/realtools.ts'
import { api } from '../api.ts'
import { Back, Failure, InEnglish, Loading, PlainNote, useApi, useTitle } from '../ui/common.tsx'
import { Inline, Markdown } from '../ui/Markdown.tsx'
import { QuestionSet } from '../ui/Questions.tsx'

export const FieldRows = ({ labs, here }: { labs: FieldLink[]; here?: string }) => <ul className="stages">{labs.map((f) => <li key={f.id}><Link className="stage" to={`/${f.id}`} aria-current={f.id === here ? 'page' : undefined}>{f.done ? <Check className="si done" aria-label="Completed" /> : <CircleDot className="si open" aria-label="Open" />}<span className="t">{f.title}</span><span className="muted small">{f.tools.map((t) => <span key={t}><span>{REAL_TOOLS[t].name}</span>{', '}</span>)}<span>{f.minutes} min</span>{f.proven && <span>, with evidence</span>}</span></Link></li>)}</ul>
export const ToolList = ({ ids = Object.keys(REAL_TOOLS) }: { ids?: string[] }) => <ul className="realtool-list">{ids.map((id) => { const t = REAL_TOOLS[id]; return <li key={id}><div><h3>{t.name}</h3><p>{t.what}</p><p className="muted small"><span>{t.systems}</span>.{t.note && <> <span>{t.note}</span></>}</p><p className="muted small">{t.tested}</p></div>{t.url.startsWith('/') ? <Link className="btn small" to={t.url}>Prepare your lab</Link> : <a className="btn small" href={t.url} target="_blank" rel="noreferrer noopener">{id === 'terminal' || id === 'powershell' || id === 'browser' ? 'Guide' : 'Download page'} <ExternalLink aria-hidden="true" /></a>}</li> })}</ul>

/** Evidence of the work itself: pasted output goes to the server and is forgotten there, a recording never leaves the browser. */
function Evidence({ id, proof, onDone }: { id: string; proof: PublicProof; onDone: () => void }) {
  const [text, setText] = useState(''), [res, setRes] = useState<{ passed: boolean; results: boolean[] } | null>(null), [error, setError] = useState(''), [busy, setBusy] = useState(false)
  const send = async (body: { text?: string; counts?: number[] }) => {
    if ((body.text?.length ?? 0) > MAX_PROOF) { setRes(null); setError('This is too long. Paste only the part the list asks for.'); return }
    setBusy(true); setError('')
    try { const r = await api.post<{ passed: boolean; results: boolean[] }>(`/api/step/proof?id=${encodeURIComponent(id)}`, body); setRes(r); if (r.passed) onDone() } catch (e) { setRes(null); setError(e instanceof Error ? e.message : 'The evidence could not be checked.') } finally { setBusy(false) }
  }
  const open = async (f: File | undefined) => {
    if (!f) return
    if (f.size > MAX_BYTES) { setRes(null); setError('This file is too large. Save a part of it with File › Export Specified Packets.'); return }
    try { await send({ counts: countPackets(proof.rules, readCapture(new Uint8Array(await f.arrayBuffer()), f.name).packets) }) } catch (e) { setRes(null); setError(e instanceof CaptureError ? e.message : 'The file could not be read.') }
  }
  const ok = res?.passed || (proof.done && !res)
  return (
    <section className="evidence"><h2>Show your work</h2>
      <p>{proof.kind === 'text' ? 'Paste here what your computer has shown:' : 'Open here the file you have recorded:'} <Inline text={proof.ask} /></p>
      {proof.kind === 'text' ? <><textarea className="mono" rows={9} value={text} spellCheck={false} autoCapitalize="off" aria-label="Your output" onChange={(e) => setText(e.target.value)} /><div><button type="button" className="btn primary" disabled={busy || !text.trim()} onClick={() => void send({ text })}>Check my output</button></div></>
        : <label className="filepick">Recording (.pcap or .pcapng)<input type="file" accept=".pcap,.pcapng,.cap" disabled={busy} onChange={(e) => { void open(e.target.files?.[0]); e.target.value = '' }} /></label>}
      <div role="status">{error && <p className="result bad">{error}</p>}{ok && <p className="result ok"><Check aria-hidden="true" /> Evidence accepted.</p>}{res && !res.passed && <p className="result bad">Something is still missing. Look at the list and do the step again.</p>}</div>
      <ul className="rules">{proof.rules.map((r, i) => { const good = res ? res.results[i] : proof.done; return <li key={i} className={good ? 'ok' : res ? 'bad' : ''}>{good ? <Check aria-label="Found" /> : res ? <X aria-label="Missing" /> : <CircleDot aria-hidden="true" />}<span><Inline text={r.label} />{r.filter && <> <code translate="no">{r.filter}</code></>}</span></li> })}</ul>
      <p className="muted small">{proof.kind === 'text' ? 'Remove passwords, names and public addresses first. The text is checked and then discarded; NETLAB stores only that you have passed.' : 'The file stays in your browser. NETLAB receives only the number of packets for each filter above.'}</p><p className="muted small">This check notices a forgotten step. It cannot notice output copied from somebody else.</p>
    </section>
  )
}

export function Field() {
  const id = decodeURIComponent(useLocation().pathname.slice(1)), s = useApi<FieldView>(`/api/field?id=${encodeURIComponent(id)}`), d = s.data
  useTitle(d?.title ?? 'Lab')
  if (!d) return s.error ? <><Back to="/labs">All labs</Back><Failure e={s.error} retry={s.reload} /></> : <Loading />
  const next = d.others.find((x) => !x.done && x.id !== d.id)
  return (
    <div className="page lesson">
      <Back to={`/path/${d.module.id}`}>Module {d.module.num}: {d.module.title}</Back>
      <header className="page-head"><h1>{d.title}</h1><p className="muted">{d.done ? 'Questions answered. ' : ''}{d.proof?.done ? 'Evidence accepted. ' : ''}Real-tool lab, about {d.minutes} minutes</p></header>
      <div className="lesson-body"><div className="lesson-main" key={d.id}>
        {d.module.english && <InEnglish />}<Markdown src={d.intro} />
        <section><h2>What you need</h2><ToolList ids={d.tools} />
          <p className="muted small">Something is missing or does not start? The preparation page shows how to install everything and what common error messages mean. <Link to="/prepare">Prepare your lab</Link></p>
          {d.capture && <p><a className="btn primary" href={`/api/captures/${d.capture}.pcap`} download><Download aria-hidden="true" /> Download netlab-{d.capture}.pcap</a></p>}
          {d.capture && d.capture !== 'wifi' && <p className="muted small">On a phone or a computer where you may not install anything, download the file and open it in the <Link to="/tools/import">capture file analyser</Link>. It knows fewer protocols than Wireshark.</p>}</section>
        <section className="steps-text"><h2>Do it</h2><Markdown src={d.how} /></section>
        {d.compare && <details className="more"><summary>Compare with our configuration</summary><p className="muted small">Try it yourself first. Enter it in configuration mode, device by device. There is no Packet Tracer file to download, because we cannot create one.</p><Markdown src={d.compare} /></details>}
        <PlainNote p={d.plain} />
        {d.proof && <Evidence key={`e${d.id}`} id={d.id} proof={d.proof} onDone={() => void s.reload()} />}
        <h2>What did you find?</h2>
        {!d.proof && <p className="muted small">{d.capture ? 'You find the answers in the file above.' : 'NETLAB cannot see your computer, and the output of this lab would be too personal to send. It checks these answers, not the work itself.'}</p>}
        <QuestionSet key={d.id} step={d.step} onDone={() => void s.reload()} footer={(r, retry) => (r.passed ? <Link className="btn primary" to={next ? `/${next.id}` : `/path/${d.module.id}`}>{next ? `Next: ${next.title}` : 'Back to the module'}</Link> : <button className="btn primary" onClick={retry}>Try again</button>)} />
      </div>
      <aside className="rail"><h2>Real-tool labs in this module</h2><ul>{d.others.map((f) => <li key={f.id} className={f.id === d.id ? 'here' : ''}><Link to={`/${f.id}`} aria-current={f.id === d.id ? 'page' : undefined}>{f.done ? <Check className="si done" aria-label="Completed" /> : <CircleDot className="si open" aria-label="Open" />}<Inline text={f.title} /></Link></li>)}</ul><Link className="btn small" to="/labs">All labs</Link></aside></div>
    </div>
  )
}
