import { ChevronLeft, ChevronRight, Pause, Play, SkipBack } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Net } from '../../../shared/sim/engine.ts'
import type { Frame, OpResult, TraceStep } from '../../../shared/sim/types.ts'

export interface Player { result: OpResult | null; moments: TraceStep[][]; index: number; now: TraceStep[]; playing: boolean; go: (i: number) => void; toggle: () => void }
/** Turns a finished simulation into something that can be stepped through. Steps with the same time belong together. */
export function usePlayer(result: OpResult | null, autoplay = true): Player {
  const moments = useMemo(() => { const m = new Map<number, TraceStep[]>(); for (const s of result?.trace ?? []) { if (!m.has(s.t)) m.set(s.t, []); m.get(s.t)!.push(s) } return [...m.entries()].sort((a, b) => a[0] - b[0]).map(([, s]) => s) }, [result])
  const [index, setIndex] = useState(0), [playing, setPlaying] = useState(false)
  useEffect(() => { setIndex(0); setPlaying(!!result && autoplay) }, [result, autoplay])
  useEffect(() => {
    if (!playing) return
    if (index >= moments.length - 1) { setPlaying(false); return }
    const t = setTimeout(() => setIndex(index + 1), 1000)
    return () => clearTimeout(t)
  }, [playing, index, moments.length])
  return { result, moments, index, now: moments[index] ?? [], playing, go: (i) => { setPlaying(false); setIndex(Math.max(0, Math.min(moments.length - 1, i))) }, toggle: () => { if (!playing && index >= moments.length - 1) setIndex(0); setPlaying(!playing) } }
}

export function TraceControls({ p }: { p: Player }) {
  const n = p.moments.length
  if (!p.result || !n) return null
  return (
    <div className="player">
      <button className="icon-btn" onClick={() => p.go(0)} disabled={p.index === 0} aria-label="Back to start"><SkipBack /></button>
      <button className="icon-btn" onClick={() => p.go(p.index - 1)} disabled={p.index === 0} aria-label="Previous step"><ChevronLeft /></button>
      <button className="icon-btn primary" onClick={p.toggle} aria-label={p.playing ? 'Pause' : 'Play'}>{p.playing ? <Pause /> : <Play />}</button>
      <button className="icon-btn" onClick={() => p.go(p.index + 1)} disabled={p.index >= n - 1} aria-label="Next step"><ChevronRight /></button>
      <input type="range" min={0} max={n - 1} value={p.index} onChange={(e) => p.go(+e.target.value)} aria-label="Step" />
      <span className="mono small">{p.index + 1}/{n}</span>
    </div>
  )
}

const LAYER: Record<number, string> = { 1: 'L1', 2: 'L2', 3: 'L3', 4: 'L4', 7: 'L7' }
export function TraceLog({ p }: { p: Player }) {
  const box = useRef<HTMLOListElement>(null), [open, setOpen] = useState<TraceStep | null>(null)
  useEffect(() => { setOpen(null) }, [p.result])
  useEffect(() => { const e = box.current?.querySelector<HTMLElement>('.now'); if (e && box.current) box.current.scrollTop = e.offsetTop - box.current.clientHeight / 2 }, [p.index])
  if (!p.result) return <p className="muted">Nothing has been sent yet.</p>
  const done = p.index >= p.moments.length - 1
  return (
    <div className="trace">
      <ol className="trace-log" ref={box} tabIndex={0} aria-label="Event log">
        {p.moments.slice(0, p.index + 1).map((m, i) => m.map((s, j) => (
          <li key={`${i}-${j}`} className={`${i === p.index ? 'now' : ''} k-${s.kind}`}>
            <span className="layer" title={`Layer ${s.layer}`}>{LAYER[s.layer]}</span>
            {s.frame ? <button className="link-btn" onClick={() => setOpen(open === s ? null : s)} aria-expanded={open === s}>{s.text}</button> : <span>{s.text}</span>}
          </li>
        )))}
      </ol>
      {done && <p className={`result ${p.result.ok ? 'ok' : 'bad'}`} role="status">{p.result.reason}</p>}
      {open?.frame ? <FrameView f={open.frame} close={() => setOpen(null)} /> : <p className="muted small">Select an entry to look inside its frame.</p>}
    </div>
  )
}

export function FrameView({ f, close }: { f: Frame; close?: () => void }) {
  const p = f.ip, d = p?.data
  const rows: [string, [string, string][]][] = [['Ethernet', [['Destination', f.dst], ['Source', f.src], ...(f.vlan ? [['VLAN tag', String(f.vlan)] as [string, string]] : []), ['Type', f.arp ? '0x0806 (ARP)' : p?.dst.includes(':') ? '0x86DD (IPv6)' : '0x0800 (IPv4)']]]]
  if (f.arp) rows.push(['ARP', [['Operation', f.arp.op], ['Sender', `${f.arp.sip} (${f.arp.smac})`], ['Target', `${f.arp.tip} (${f.arp.tmac ?? 'unknown'})`]]])
  if (p?.dst.includes(':')) rows.push(['IPv6', [['Source', p.src], ['Destination', p.dst], ['Hop limit', String(p.ttl)], ['Next header', p.proto === 'ICMP' ? '58 (ICMPv6)' : p.proto]]])
  else if (p) rows.push(['IPv4', [['Source', p.src], ['Destination', p.dst], ['TTL', String(p.ttl)], ['Protocol', p.proto]]])
  if (p?.nd) rows.push(['ICMPv6', [['Type', { RS: '133, router solicitation', RA: '134, router advertisement', NS: '135, neighbour solicitation', NA: '136, neighbour advertisement' }[p.nd.op]], ...Object.entries({ Target: p.nd.target, 'Link-layer address': p.nd.mac, Prefix: p.nd.prefix, Preference: p.nd.op === 'RA' ? (p.nd.high ? 'high' : 'medium') : undefined }).filter((x): x is [string, string] => !!x[1])]])
  if (p?.icmp) rows.push(['ICMP', [['Type', p.icmp.type.replace('-', ' ')], ...(p.icmp.code ? [['Code', p.icmp.code] as [string, string]] : []), ['Sequence', String(p.icmp.seq)]]])
  if (p?.sport !== undefined) rows.push([p.proto, [['Source port', String(p.sport)], ['Destination port', String(p.dport)], ...(p.flags ? [['Flags', p.flags] as [string, string]] : [])]])
  if (d && 'dns' in d) rows.push(['DNS', [['Name', d.dns.name], ['Answer', d.dns.answer ?? d.dns.rcode ?? '(query)']]])
  if (d && 'dhcp' in d) rows.push(['DHCP', Object.entries(d.dhcp).filter(([, v]) => v !== undefined).map(([k, v]) => [k, String(v)])])
  if (d && 'http' in d) rows.push(['HTTP', [['Message', d.http]]])
  return (
    <div className="frame-view">
      {close && <button className="link-btn small right" onClick={close}>Close</button>}
      {rows.map(([name, fs]) => <div key={name} className={`hdr h-${name.toLowerCase()}`}><b>{name}</b><dl>{fs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd className="mono">{v}</dd></div>)}</dl></div>)}
    </div>
  )
}

export type MacRow = { mac: string; iface: string; vlan: number }
export const macRows = (net: Net, sw: string): MacRow[] => [...(net.mac.get(sw)?.values() ?? [])].map(({ mac, iface, vlan }) => ({ mac, iface, vlan }))
/** The switch table as it was at the current moment: the state before sending plus everything learned so far. */
export function MacTable({ net, sw, before, p }: { net: Net; sw: string; before: MacRow[]; p: Player }) {
  const rows = [...before], owner = (mac: string) => net.topo.devices.find((d) => d.ifaces.some((i) => i.mac === mac))?.name ?? '?'
  for (const s of p.moments.slice(0, p.index + 1).flat()) if (s.kind === 'learn' && s.dev === sw && s.frame) {
    const m = /on port (\S+?)(?: \(VLAN (\d+)\))?\.$/.exec(s.text); if (!m) continue
    const row = { mac: s.frame.src, iface: m[1], vlan: +(m[2] ?? 1) }, i = rows.findIndex((r) => r.mac === row.mac && r.vlan === row.vlan)
    if (i < 0) rows.push(row); else rows[i] = row
  }
  return (
    <table className="data"><caption>MAC table of {net.device(sw)?.name}</caption>
      <thead><tr><th>VLAN</th><th>MAC address</th><th>Port</th><th>Device</th></tr></thead>
      <tbody>{rows.length ? rows.map((r) => <tr key={r.mac + r.vlan}><td>{r.vlan}</td><td className="mono">{r.mac}</td><td className="mono">{r.iface}</td><td>{owner(r.mac)}</td></tr>) : <tr><td colSpan={4} className="muted">Empty: the switch has not seen any frame yet.</td></tr>}</tbody>
    </table>
  )
}
