import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Net } from '../../../shared/sim/engine.ts'
import { cli, firstSession, hasCli, promptIn, suggestions, type Session } from '../../../shared/sim/ios.ts'
import { commandsOf, exec, promptOf } from '../../../shared/sim/terminal.ts'
import type { Device, OpResult } from '../../../shared/sim/types.ts'

const isLinux = (d: Device) => ['pc', 'laptop', 'server'].includes(d.type) && d.os !== 'windows'
interface Line { text: string; cmd?: boolean }
/** `net` may be replaced when the configuration changes; the screen content stays. */
export function Terminal({ net, dev, locked = false, onDevice, onRun, onOp }: { net: Net; dev: string; locked?: boolean; onDevice?: (d: Device) => void; onRun?: (cmd: string) => void; onOp?: (r: OpResult) => void }) {
  const d = net.device(dev), [screens, setScreens] = useState<Record<string, Line[]>>({}), [sessions, setSessions] = useState<Record<string, Session>>({}), [line, setLine] = useState('')
  const history = useRef<string[]>([]), pos = useRef(0), out = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null)
  const lines = screens[dev] ?? []
  useEffect(() => { if (out.current) out.current.scrollTop = out.current.scrollHeight }, [lines.length, dev])
  if (!d) return <p className="muted">Select a device to open its terminal.</p>
  if (d.type === 'hub') return <p className="muted">A hub has no terminal: it has nothing to configure and nothing to report.</p>
  const session = sessions[dev] ?? firstSession(d), conf = hasCli(d) && !!onDevice, prompt = conf ? promptIn(d, session) : promptOf(d), secret = conf && session.ask === 'enable'
  /** Several lines, as pasted from a prepared configuration, run one after the other, each on the result of the one before. */
  const run = (typed: string[]) => {
    if (conf || isLinux(d)) {
      let n = net, s = session, last: Device | undefined, op: OpResult | undefined, text: Line[] = [], wipe = false
      for (const t of typed) {
        const now = n.device(dev)!, r = cli(n, dev, t, s, locked), ask = s.ask === 'enable', cmd = t.trim(), change = r.device && onDevice && !locked ? r.device : undefined
        if (cmd && !s.ask) history.current.push(cmd)
        if (r.log) onRun?.(r.log)
        if (r.clear) { text = []; wipe = true } else text.push({ text: `${conf ? promptIn(now, s) : promptOf(now)} ${ask ? '' : t}`, cmd: true }, ...(r.device && !change ? ['This device cannot be changed here.'] : r.out).map((x) => ({ text: x })))
        if (change) { last = change; n = new Net(structuredClone({ ...n.topo, devices: n.topo.devices.map((x) => (x.id === dev ? change : x)) })) }
        s = r.session; op = r.op ?? op
      }
      pos.current = history.current.length
      setSessions((all) => ({ ...all, [dev]: s })); setScreens((all) => ({ ...all, [dev]: [...(wipe ? [] : all[dev] ?? []), ...text].slice(-300) })); setLine('')
      if (last) onDevice?.(last)
      else if (op) onOp?.(op)
      return
    }
    const cmd = line.trim(), r = exec(net, dev, line)
    if (cmd) { history.current.push(cmd); onRun?.(cmd) }
    pos.current = history.current.length
    setScreens((s) => ({ ...s, [dev]: r.clear ? [] : [...(s[dev] ?? []), { text: `${promptOf(d)} ${line}`, cmd: true }, ...r.out.map((text) => ({ text }))].slice(-300) }))
    setLine('')
    if (r.op) onOp?.(r.op)
  }
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Enter') { e.preventDefault(); run([line]) }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); pos.current = Math.max(0, Math.min(history.current.length, pos.current + (e.key === 'ArrowUp' ? -1 : 1))); setLine(history.current[pos.current] ?? '') }
  }
  return (
    <div className="term" onClick={() => { if (!getSelection()?.toString()) input.current?.focus({ preventScroll: true }) }}>
      <div className="term-out" ref={out} role="log" aria-label={`Output of ${d.name}`} tabIndex={0}>
        {!lines.length && <div className="muted">Simulated terminal of {d.name}. Type “help” to see what it supports.</div>}{!lines.length && conf && <div className="muted">A question mark lists what is possible at this point. Invent passwords for the exercises, and never use a real one.</div>}
        {lines.map((l, i) => <div key={i} className={l.cmd ? 'cmd' : /^\s*(%|\(|This )/.test(l.text) ? 'say' : ''}>{l.text || '\u00a0'}</div>)}
      </div>
      <label className="term-in"><span>{prompt}</span><input ref={input} type={secret ? 'password' : 'text'} value={line} onPaste={(e) => { const t = e.clipboardData.getData('text').split(/\r?\n/).map((x) => x.slice(0, 200)); if (conf && t.filter((x) => x.trim()).length > 1) { e.preventDefault(); run(t.filter((x) => x.trim()).slice(0, 80)) } }} onChange={(e) => setLine(e.target.value)} onKeyDown={key} maxLength={200} autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="go" aria-label={`Command for ${d.name}`} /></label>
      <div className="term-keys" role="group" aria-label="Insert a command">{(conf ? suggestions(d, session) : commandsOf(d)).filter((c) => !['help', 'clear', 'cls'].includes(c)).map((c) => <button key={c} type="button" onClick={(e) => { e.stopPropagation(); setLine(`${c} `.replace(/^(show .*) $/, '$1')); input.current?.focus({ preventScroll: true }) }}>{c}</button>)}</div>
    </div>
  )
}
