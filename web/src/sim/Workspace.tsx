import { Cable, MousePointer2, RotateCcw, Trash2, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { LabSubmission } from '../../../shared/labs.ts'
import { connect, DEVICE_LABEL, makeDevice } from '../../../shared/sim/build.ts'
import { Net } from '../../../shared/sim/engine.ts'
import { hasCli } from '../../../shared/sim/ios.ts'
import type { Device, DeviceType, OpResult, Topology } from '../../../shared/sim/types.ts'
import { api } from '../api.ts'
import { Settings } from './Settings.tsx'
import { Terminal } from './Terminal.tsx'
import { ICON, TopologyView } from './TopologyView.tsx'
import { TraceControls, TraceLog, usePlayer } from './Trace.tsx'

export type SaveState = 'loading' | 'saved' | 'saving' | 'error'
/** Loads and auto-saves a workspace on the server. */
export function useWorkspace(key: string, start: () => Topology) {
  const [ws, setWs] = useState<LabSubmission | null>(null), [save, setSave] = useState<SaveState>('loading'), dirty = useRef(false), latest = useRef<LabSubmission | null>(null)
  useEffect(() => {
    let live = true
    dirty.current = false; setWs(null); setSave('loading')
    api.get<{ state: LabSubmission | null }>(`/api/workspace/${key}`).then((r) => { if (live) { setWs(r.state ?? { net: start(), log: [], answers: {} }); setSave('saved') } }).catch(() => { if (live) { setWs({ net: start(), log: [], answers: {} }); setSave('error') } })
    return () => { live = false; if (dirty.current && latest.current) void api.put(`/api/workspace/${key}`, latest.current).catch(() => {}) }
    // `start` only matters when there is no stored state for this key
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  latest.current = ws
  useEffect(() => {
    if (!ws || !dirty.current) return
    setSave('saving')
    const t = setTimeout(() => { api.put(`/api/workspace/${key}`, ws).then(() => { if (latest.current === ws) { dirty.current = false; setSave('saved') } }).catch(() => setSave('error')) }, 700)
    return () => clearTimeout(t)
  }, [ws, key])
  const update = useCallback((f: (w: LabSubmission) => LabSubmission) => { dirty.current = true; setWs((w) => (w ? f(w) : w)) }, [])
  return { ws, update, save }
}

type Tab = 'tasks' | 'settings' | 'terminal' | 'packets'
const TABS: [Tab, string][] = [['tasks', 'Tasks'], ['settings', 'Settings'], ['terminal', 'Terminal'], ['packets', 'Packet view']]
export function Workspace({ ws, update, save, palette, locked = [], fixed = [], onReset, title, tasks, cli }: { cli?: boolean; ws: LabSubmission; update: (f: (w: LabSubmission) => LabSubmission) => void; save: SaveState; palette: DeviceType[]; locked?: string[]; fixed?: string[]; onReset: () => void; title: string; tasks?: ReactNode }) {
  const topo = ws.net, [tool, setTool] = useState<'select' | 'cable'>('select'), [sel, setSel] = useState<string>(), [link, setLink] = useState<string>(), [from, setFrom] = useState<string>(), [msg, setMsg] = useState(''), [tab, setTab] = useState<Tab>(tasks ? 'tasks' : 'settings'), [op, setOp] = useState<OpResult | null>(null), [confirm, setConfirm] = useState(false)
  // Positions do not influence the simulation, so moving a device must not wipe learned tables.
  const config = JSON.stringify({ d: topo.devices.map(({ x: _x, y: _y, ...d }) => d), l: topo.links })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const net = useMemo(() => new Net(structuredClone(topo)), [config])
  useEffect(() => setOp(null), [config])
  const player = usePlayer(op), dev = topo.devices.find((d) => d.id === sel)
  const edit = (f: (t: Topology) => Topology) => update((w) => ({ ...w, net: f(w.net) }))
  const pick = (id: string) => {
    setLink(undefined); setMsg('')
    if (tool === 'select') { setSel(id); if (tab === 'tasks') setTab('settings'); return }
    if (!from || from === id) { setFrom(from === id ? undefined : id); return }
    const r = connect(topo, from, id)
    if (r.link) edit((t) => ({ ...t, links: [...t.links, r.link!] })); else setMsg(r.error!)
    setFrom(undefined)
  }
  const add = (type: DeviceType) => {
    const base = { pc: 'PC', laptop: 'LAPTOP', server: 'SRV', switch: 'SW', hub: 'HUB', router: 'R', firewall: 'FW', ap: 'AP' }[type]
    let n = 1; while (topo.devices.some((d) => d.id === `${base}${n}` || d.name === `${base}${n}`)) n++
    const used = topo.devices.flatMap((d) => d.ifaces.map((i) => parseInt(i.mac.slice(9, 11), 16) * 256 + parseInt(i.mac.slice(12, 14), 16))), k = Math.max(0, ...used) + 1
    let x = 100, y = 90
    for (let i = 0; i < 40 && topo.devices.some((d) => Math.hypot(d.x - x, d.y - y) < 85); i++) { x += 120; if (x > 720) { x = 100; y = y > 330 ? 60 : y + 100 } }
    const d = makeDevice(type, `${base}${n}`, k, x, y, type === 'ap' || type === 'laptop' ? { wifi: { ssid: '', key: '' } } : {})
    edit((t) => ({ ...t, devices: [...t.devices, d] })); setSel(d.id); setTab('settings'); setTool('select'); setLink(undefined)
  }
  const remove = (id: string) => { edit((t) => ({ devices: t.devices.filter((d) => d.id !== id), links: t.links.filter((l) => l.a[0] !== id && l.b[0] !== id) })); setSel(undefined) }
  const unplug = () => { edit((t) => ({ ...t, links: t.links.filter((l) => l.id !== link) })); setLink(undefined) }
  const cable = topo.links.find((l) => l.id === link), nm = (id: string) => topo.devices.find((d) => d.id === id)?.name
  const cableInfo = cable && net.device(cable.a[0]) ? net.linkState(net.device(cable.a[0])!, net.device(cable.a[0])!.ifaces.find((i) => i.id === cable.a[1])!) : undefined
  return (
    <section className="workspace" aria-label={title}>
      <div className="toolbar">
        <div className="seg" role="group" aria-label="Tool">
          <button aria-pressed={tool === 'select'} onClick={() => { setTool('select'); setFrom(undefined) }}><MousePointer2 /> Select</button>
          <button aria-pressed={tool === 'cable'} onClick={() => { setTool('cable'); setSel(undefined); setLink(undefined) }}><Cable /> Cable</button>
        </div>
        {palette.length > 0 && <div className="palette" role="group" aria-label="Add a device">{palette.map((t) => { const I = ICON[t]; return <button key={t} className="btn small" disabled={topo.devices.length >= 24} onClick={() => add(t)} title={`Add: ${DEVICE_LABEL[t]}`}><I /> {DEVICE_LABEL[t].replace(' (Wi-Fi)', '')}</button> })}</div>}
        <div className="tb-end"><span className={`save ${save}`} role="status">{save === 'saved' ? 'Saved' : save === 'saving' ? 'Saving …' : save === 'error' ? 'Not saved: no connection' : 'Loading …'}</span>
        {confirm ? <span className="confirm">Discard your changes? <button className="btn small danger" onClick={() => { onReset(); setConfirm(false); setSel(undefined); setLink(undefined); setOp(null) }}>Reset</button><button className="btn small" onClick={() => setConfirm(false)}>Keep</button></span> : <button className="btn small" onClick={() => setConfirm(true)}><RotateCcw /> Reset</button>}</div>
      </div>
      <div className="ws-body">
        <div className="ws-canvas">
          <TopologyView net={net} topo={topo} now={player.now} label={title} selected={sel} selectedLink={link} pending={from} onDevice={pick} onLink={(id) => { if (tool === 'select') { setLink(id); setSel(undefined) } }} onBackground={() => { setSel(undefined); setLink(undefined); setFrom(undefined) }} onMove={(id, x, y) => edit((t) => ({ ...t, devices: t.devices.map((d) => (d.id === id ? { ...d, x, y } : d)) }))} />
          {!topo.devices.length && <p className="empty-canvas">Add a device to begin.</p>}
          <div className="ws-hint" role="status">
            {msg ? <span className="err">{msg} <button className="icon-btn" aria-label="Dismiss" onClick={() => setMsg('')}><X /></button></span>
              : cable ? <span>{nm(cable.a[0])} {cable.a[1]} – {nm(cable.b[0])} {cable.b[1]}: {cableInfo?.up ? 'link is up' : `link is down, ${cableInfo?.why}`} <button className="btn small danger" onClick={unplug}><Trash2 /> Unplug</button></span>
                : tool === 'cable' ? (from ? `Now click the device to connect ${nm(from)} to.` : 'Click the first device, then the second.') : net.loopDetected ? <span className="err">Frames are circling in a loop. Remove one cable, or turn on Spanning Tree on the switches.</span> : 'Click a device to configure it. Drag to arrange.'}
          </div>
          <TraceControls p={player} />
        </div>
        <div className="ws-side">
          <div className="tabs" role="tablist">{TABS.filter(([k]) => k !== 'tasks' || tasks).map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{l}</button>)}</div>
          <div className="ws-panel" role="tabpanel">
            {tasks && <div hidden={tab !== 'tasks'}>{tasks}</div>}
            {(tab === 'settings' || tab === 'terminal') && !dev && <p className="muted">Select a device in the diagram.</p>}
            {tab === 'settings' && dev && cli && hasCli(dev) ? <div className="settings"><header><h3>{dev.name}</h3><span className="muted">{DEVICE_LABEL[dev.type]}</span></header><p className="note">In this lab you configure routers and switches as you would on site: in the terminal.</p><button type="button" className="btn" onClick={() => setTab('terminal')}>Open the terminal</button></div> : tab === 'settings' && dev && <Settings key={dev.id} d={dev} net={net} locked={locked.includes(dev.id)} names={topo.devices.filter((x) => x.id !== dev.id).map((x) => x.name)} onChange={(d: Device) => edit((t) => ({ ...t, devices: t.devices.map((x) => (x.id === d.id ? { ...d, x: x.x, y: x.y } : x)) }))} onRemove={fixed.includes(dev.id) ? undefined : () => remove(dev.id)} />}
            <div hidden={tab !== 'terminal'}>{dev && <Terminal net={net} dev={dev.id} locked={locked.includes(dev.id)} onDevice={(d) => edit((t) => ({ ...t, devices: t.devices.map((x) => (x.id === d.id ? { ...d, x: x.x, y: x.y } : x)) }))} onRun={(cmd) => update((w) => ({ ...w, log: [...w.log, { dev: dev.id, cmd }].slice(-400) }))} onOp={(r) => { if (r.trace.length) setOp(r) }} />}{dev && op && <p className="muted small">The diagram is replaying this command. Details are under “Packet view”.</p>}</div>
            {tab === 'packets' && (op ? <TraceLog p={player} /> : <p className="muted">Run a command such as ping or curl in a terminal. Every frame it causes appears here and in the diagram.</p>)}
          </div>
        </div>
      </div>
    </section>
  )
}
