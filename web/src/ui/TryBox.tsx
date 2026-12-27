import { Check, Copy, Download, SquareTerminal, Waypoints } from 'lucide-react'
import { useState } from 'react'
import type { TryIt } from '../../../shared/api.ts'
import { Inline } from './Markdown.tsx'

function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, set] = useState<'' | 'ok' | 'no'>('')
  const copy = () => navigator.clipboard.writeText(text).then(() => set('ok'), () => set('no')).finally(() => setTimeout(() => set(''), 1800))
  const say = state === 'ok' ? 'Copied' : state === 'no' ? 'Copying is not allowed here. Select the text instead.' : `Copy ${label}`
  return <button type="button" className="icon-btn" onClick={copy} title={say} aria-label={say}>{state === 'ok' ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}</button>
}

/** A short exercise under a theory section: display filters for Wireshark or commands for PowerShell. */
export function TryBox({ t }: { t: TryIt }) {
  const shark = t.tool === 'wireshark'
  return (
    <aside className="try">
      <p className="tool">{shark ? <Waypoints aria-hidden="true" /> : <SquareTerminal aria-hidden="true" />}{shark ? 'Try it in Wireshark' : 'Try it in PowerShell on Windows'}</p>
      <h3><Inline text={t.title} /></h3>
      {t.intro && <p><Inline text={t.intro} /></p>}
      {t.capture && <p><a className="btn small" href={`/api/captures/${t.capture}.pcap`} download><Download aria-hidden="true" /> netlab-{t.capture}.pcap</a></p>}
      {shark
        ? <div className="cmds">{t.commands.map((c) => <div className="cmd" key={c.text}><code>{c.text}</code>{c.count !== undefined && <span>{c.count} {c.count === 1 ? 'packet' : 'packets'}</span>}<CopyButton text={c.text} label="filter" /></div>)}</div>
        : <div className="code"><pre>{t.commands.map((c) => <span key={c.text}>{c.text}</span>)}</pre><CopyButton text={t.commands.map((c) => c.text).join('\n')} label="commands" /></div>}
      {t.output && <div><p className="muted small">The result</p><pre className="out">{t.output}</pre></div>}
      <p><Inline text={t.note} /></p>
    </aside>
  )
}
