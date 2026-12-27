import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { Net } from '../../../shared/sim/engine.ts'
import { commandsOf, exec, promptOf } from '../../../shared/sim/terminal.ts'
import type { OpResult } from '../../../shared/sim/types.ts'

interface Line { text: string; cmd?: boolean }
/** `net` may be replaced when the configuration changes; the screen content stays. */
export function Terminal({ net, dev, onRun, onOp }: { net: Net; dev: string; onRun?: (cmd: string) => void; onOp?: (r: OpResult) => void }) {
  const d = net.device(dev), [screens, setScreens] = useState<Record<string, Line[]>>({}), [line, setLine] = useState('')
  const history = useRef<string[]>([]), pos = useRef(0), out = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null)
  const lines = screens[dev] ?? []
  useEffect(() => { if (out.current) out.current.scrollTop = out.current.scrollHeight }, [lines.length, dev])
  if (!d) return <p className="muted">Select a device to open its terminal.</p>
  if (d.type === 'hub') return <p className="muted">A hub has no terminal: it has nothing to configure and nothing to report.</p>
  const run = () => {
    const cmd = line.trim(), r = exec(net, dev, line)
    if (cmd) { history.current.push(cmd); onRun?.(cmd) }
    pos.current = history.current.length
    setScreens((s) => ({ ...s, [dev]: r.clear ? [] : [...(s[dev] ?? []), { text: `${promptOf(d)} ${line}`, cmd: true }, ...r.out.map((text) => ({ text }))].slice(-300) }))
    setLine('')
    if (r.op) onOp?.(r.op)
  }
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Enter') { e.preventDefault(); run() }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); pos.current = Math.max(0, Math.min(history.current.length, pos.current + (e.key === 'ArrowUp' ? -1 : 1))); setLine(history.current[pos.current] ?? '') }
  }
  return (
    <div className="term" onClick={() => { if (!getSelection()?.toString()) input.current?.focus({ preventScroll: true }) }}>
      <div className="term-out" ref={out} role="log" aria-label={`Output of ${d.name}`} tabIndex={0}>
        {!lines.length && <div className="muted">Simulated terminal of {d.name}. Type “help” to see what it supports.</div>}
        {lines.map((l, i) => <div key={i} className={l.cmd ? 'cmd' : ''}>{l.text || '\u00a0'}</div>)}
      </div>
      <label className="term-in"><span>{promptOf(d)}</span><input ref={input} value={line} onChange={(e) => setLine(e.target.value)} onKeyDown={key} maxLength={200} autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="go" aria-label={`Command for ${d.name}`} /></label>
      <div className="term-keys" role="group" aria-label="Insert a command">{commandsOf(d).filter((c) => !['help', 'clear', 'cls'].includes(c)).map((c) => <button key={c} type="button" onClick={(e) => { e.stopPropagation(); setLine(`${c} `.replace(/^(show .*) $/, '$1')); input.current?.focus({ preventScroll: true }) }}>{c}</button>)}</div>
    </div>
  )
}
