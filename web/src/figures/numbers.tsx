import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { fmtIp, maskOf, networkOf, parseCidr, parseIp, planVlsm, splitSubnet, subnetInfo, toBinary, type SubnetInfo } from '../../../shared/ip.ts'
import { tr } from '../i18n/index.ts'

/** Preset names stand in text boxes, which the JSX translation does not reach. */
const word = (s: string) => tr(s) ?? s

type Opts = Record<string, string>
const num = (n: number) => n.toLocaleString('en-US')
export function Bits({ opts }: { opts: Opts }) {
  const [v, setV] = useState(+(opts.value ?? 0)), set = [7, 6, 5, 4, 3, 2, 1, 0]
  return (
    <div className="fig-bits">
      <div className="bits">{set.map((b) => { const on = !!(v & (1 << b)); return <button key={b} className={on ? 'on' : ''} aria-pressed={on} aria-label={`Bit worth ${1 << b}`} onClick={() => setV(v ^ (1 << b))}><small>{1 << b}</small>{on ? 1 : 0}</button> })}</div>
      <p className="sum mono" role="status">{set.filter((b) => v & (1 << b)).map((b) => 1 << b).join(' + ') || '0'} = <b>{v}</b></p>
      <dl className="kv"><div><dt>Decimal</dt><dd><input className="mono" type="number" min={0} max={255} aria-label="Decimal value" value={v} onChange={(e) => setV(Math.max(0, Math.min(255, Math.trunc(+e.target.value) || 0)))} /></dd></div><div><dt>Binary</dt><dd className="mono">{v.toString(2).padStart(8, '0')}</dd></div><div><dt>Hexadecimal</dt><dd className="mono">0x{v.toString(16).toUpperCase().padStart(2, '0')}</dd></div></dl>
    </div>
  )
}

const BitRow = ({ label, bits, prefix }: { label: string; bits: string; prefix: number }) => <div className="bitrow"><span>{label}</span><code>{[0, 8, 16, 24].map((o) => <span key={o}>{[...bits.slice(o, o + 8)].map((b, i) => <i key={i} className={o + i < prefix ? 'net' : 'host'}>{b}</i>)}</span>)}</code></div>
export function Subnet({ opts }: { opts: Opts }) {
  const c = parseCidr(opts.cidr ?? '192.168.1.10/24')!, [text, setText] = useState(fmtIp(c.ip)), [prefix, setPrefix] = useState(c.prefix), pasted = parseCidr(text), ip = parseIp(text) ?? (text.includes('/') ? pasted?.ip ?? null : null)
  const s = ip === null ? null : subnetInfo(ip, prefix)
  return (
    <div className="fig-subnet">
      <div className="controls">
        <label>IPv4 address<input className="mono" value={text} maxLength={18} spellCheck={false} autoCapitalize="off" aria-invalid={!s} onChange={(e) => { setText(e.target.value); const p = e.target.value.includes('/') && parseCidr(e.target.value); if (p) { setPrefix(p.prefix); setText(fmtIp(p.ip)) } }} /></label>
        <label className="grow">Prefix length /{prefix}<input type="range" min={0} max={32} value={prefix} onChange={(e) => setPrefix(+e.target.value)} /></label>
      </div>
      {!s ? <p className="err" role="status">Enter four numbers from 0 to 255, separated by dots.</p> : <>
        <div className="bitrows"><BitRow label="Address" bits={toBinary(ip!)} prefix={prefix} /><BitRow label="Mask" bits={toBinary(maskOf(prefix))} prefix={prefix} /><BitRow label="Network" bits={toBinary(networkOf(ip!, prefix))} prefix={prefix} /></div>
        <p className="legend"><span className="net">{prefix} network bits</span><span className="host">{32 - prefix} host bits</span></p>
        <dl className="kv">{([['Network address', `${s.network}/${prefix}`], ['Broadcast address', prefix >= 31 ? 'none (all addresses usable)' : s.broadcast], ['First host', s.first], ['Last host', s.last], ['Usable hosts', num(s.usable)], ['Subnet mask', s.mask], ['Wildcard mask', s.wildcard], ['Type', s.scope]] as const).map(([k, v]) => <div key={k}><dt>{k}</dt><dd className="mono">{v}</dd></div>)}</dl>
      </>}
    </div>
  )
}

export function Split({ opts = {} }: { opts?: Opts }) {
  const [text, setText] = useState(opts.block ?? '192.168.1.0/24'), [to, setTo] = useState(+(opts.to ?? 26)), c = parseCidr(text), np = c ? Math.max(c.prefix, Math.min(32, to)) : to
  const rows = c ? splitSubnet(c.ip, c.prefix, np) : [], count = c ? 2 ** (np - c.prefix) : 0
  return (
    <div>
      <div className="controls"><label>Block<input className="mono" value={text} maxLength={18} spellCheck={false} aria-invalid={!c} onChange={(e) => setText(e.target.value)} /></label><label className="grow">New prefix length /{np}<input type="range" min={c?.prefix ?? 0} max={Math.min(32, (c?.prefix ?? 0) + 10)} value={np} onChange={(e) => setTo(+e.target.value)} /></label></div>
      {!c ? <p className="err">Enter a block such as 192.168.1.0/24.</p> : <>
        <p><b>{num(count)}</b> {count === 1 ? 'subnet' : 'subnets'}, each with <b>{num(rows[0].usable)}</b> usable hosts.{count > rows.length ? ` The first ${rows.length} are listed.` : ''}</p>
        <div className="blocks" aria-hidden="true">{rows.slice(0, 64).map((r, i) => <span key={r.network} className={i % 2 ? 'odd' : ''}>{rows.length <= 16 ? r.network.split('.').slice(-1)[0] : ''}</span>)}</div>
        <SubnetTable rows={rows.map((r, i) => [String(i + 1), r])} head="No." /></>}
    </div>
  )
}
const SubnetTable = ({ rows, head }: { rows: [string, SubnetInfo][]; head: string }) => <div className="table-wrap tall" tabIndex={0}><table className="data"><thead><tr><th>{head}</th><th>Network</th><th>First host</th><th>Last host</th><th>Broadcast</th><th>Hosts</th></tr></thead><tbody>{rows.map(([n, r]) => <tr key={r.network + n}><td>{n}</td><td className="mono">{r.network}/{r.prefix}</td><td className="mono">{r.first}</td><td className="mono">{r.last}</td><td className="mono">{r.broadcast}</td><td>{num(r.usable)}</td></tr>)}</tbody></table></div>

export function Vlsm({ opts = {} }: { opts?: Opts }) {
  const [text, setText] = useState(opts.block ?? '192.168.10.0/24'), [needs, setNeeds] = useState(opts.needs ? opts.needs.split(',').map((x) => { const [name, h] = x.split(':'); return { name: word(name.replaceAll('_', ' ')), hosts: +h } }) : [{ name: word('Office'), hosts: 100 }, { name: word('Production'), hosts: 50 }, { name: word('Management'), hosts: 12 }, { name: word('Link to branch'), hosts: 2 }]), c = parseCidr(text)
  const plan = c ? planVlsm(c.ip, c.prefix, needs) : null, total = c ? 2 ** (32 - c.prefix) : 1, base = c ? networkOf(c.ip, c.prefix) : 0, used = plan?.rows.reduce((a, r) => a + r.subnet.total, 0) ?? 0
  const upd = (i: number, p: object) => setNeeds(needs.map((n, k) => (k === i ? { ...n, ...p } : n)))
  return (
    <div>
      <div className="controls"><label>Available block<input className="mono" value={text} maxLength={18} spellCheck={false} aria-invalid={!c} onChange={(e) => setText(e.target.value)} /></label></div>
      <div className="needs">{needs.map((n, i) => <div className="rule" key={i}><div className="field grow"><label>Network<input value={n.name} maxLength={30} onChange={(e) => upd(i, { name: e.target.value })} /></label></div><div className="field"><label>Hosts<input type="number" min={1} max={65534} value={n.hosts} onChange={(e) => upd(i, { hosts: Math.max(1, Math.min(65534, Math.trunc(+e.target.value) || 1)) })} /></label></div><button className="icon-btn" aria-label={`Remove ${n.name}`} disabled={needs.length === 1} onClick={() => setNeeds(needs.filter((_, k) => k !== i))}><Trash2 /></button></div>)}
        <button className="btn small" disabled={needs.length >= 20} onClick={() => setNeeds([...needs, { name: word(`Network ${needs.length + 1}`), hosts: 10 }])}><Plus /> Add network</button></div>
      {!plan ? <p className="err">Enter a block such as 192.168.10.0/24.</p> : <>
        {plan.error && <p className="err" role="status">{plan.error}</p>}
        <div className="vlsm-bar" role="img" aria-label={`${num(used)} of ${num(total)} addresses allocated`}>{plan.rows.map((r, i) => <span key={i} style={{ left: `${((parseIp(r.subnet.network)! - base) / total) * 100}%`, width: `${(r.subnet.total / total) * 100}%` }} title={`${r.name} ${r.subnet.network}/${r.subnet.prefix}`}>{r.subnet.total / total > 0.1 ? r.name : ''}</span>)}</div>
        <p className="muted small">{num(used)} of {num(total)} addresses allocated, largest network first.</p>
        <SubnetTable head="Network name" rows={plan.rows.map((r) => [r.name, r.subnet])} /></>}
    </div>
  )
}

export function Transfer({ opts }: { opts: Opts }) {
  const [size, setSize] = useState(opts.size ?? '100'), [rate, setRate] = useState(opts.rate ?? '100'), [rtt, setRtt] = useState(opts.rtt ?? '20'), a = +size, b = +rate, c = +rtt, ok = a > 0 && b > 0 && c >= 0
  const send = (a * 8) / b, trips = (4 * c) / 1000, sum = send + trips, f = (s: number) => (s < 1 ? `${+(s * 1000).toFixed(1)} ms` : s < 120 ? `${+s.toFixed(2)} s` : `${num(+s.toFixed(1))} s (${(s / 60).toFixed(1)} min)`)
  const inp = (l: string, v: string, set: (s: string) => void) => <label>{l}<input type="number" min={0} step="any" value={v} onChange={(e) => set(e.target.value)} /></label>
  return (
    <div>
      <div className="controls">{inp('Size in MB', size, setSize)}{inp('Rate in Mbit/s', rate, setRate)}{inp('RTT in ms', rtt, setRtt)}</div>
      {!ok ? <p className="err">Enter positive numbers.</p> : <div role="status">
        <div className="stack-bar" aria-hidden="true"><span className="a" style={{ flexGrow: trips }} /><span className="b" style={{ flexGrow: send }} /></div>
        <dl className="kv"><div><dt><i className="sw a" />Four round trips before content</dt><dd className="mono">{f(trips)}</dd></div><div><dt><i className="sw b" />Pure transfer, size × 8 ÷ rate</dt><dd className="mono">{f(send)}</dd></div><div><dt>Total</dt><dd className="mono"><b>{f(sum)}</b></dd></div></dl>
        <p className="muted small">A simplified estimate: headers, congestion control and queues are left out.</p></div>}
    </div>
  )
}

export function Signal({ opts }: { opts: Opts }) {
  const [t, setT] = useState(opts.bits ?? '1011001'), bits = [...t].filter((x) => x === '0' || x === '1').slice(0, 12), w = 700 / Math.max(bits.length, 1), X = (i: number) => 90 + i * w
  const nrz = (y: number) => bits.map((b, i) => `${i ? 'L' : 'M'}${X(i)} ${y + (b === '1' ? 0 : 40)}L${X(i + 1)} ${y + (b === '1' ? 0 : 40)}`).join('')
  const man = (y: number) => bits.map((b, i) => { const [p, q] = b === '1' ? [40, 0] : [0, 40]; return `${i ? 'L' : 'M'}${X(i)} ${y + p}L${X(i) + w / 2} ${y + p}L${X(i) + w / 2} ${y + q}L${X(i + 1)} ${y + q}` }).join('')
  return (
    <div>
      <div className="controls"><label>Bits (up to 12)<input className="mono" inputMode="numeric" value={t} maxLength={12} onChange={(e) => setT(e.target.value.replace(/[^01]/g, ''))} /></label></div>
      <div className="topo-scroll"><svg className="signal" viewBox="0 0 800 220" role="img" aria-label={`Signals for ${bits.join('')}`}>
        {bits.map((b, i) => <g key={i}><line x1={X(i)} x2={X(i)} y1={30} y2={210} /><text x={X(i) + w / 2} y={20} textAnchor="middle">{b}</text></g>)}
        <text x={4} y={70}>NRZ</text><path d={nrz(48)} /><text x={4} y={170}>Manchester</text><path className="two" d={man(148)} />
      </svg></div>
      <p className="muted small">NRZ: high is 1, low is 0. Manchester (IEEE 802.3): a rising edge in the middle of the bit is 1, a falling edge is 0, so every bit carries its own clock.</p>
    </div>
  )
}
