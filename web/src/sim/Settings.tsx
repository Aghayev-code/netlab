import { Plus, Trash2 } from 'lucide-react'
import { useEffect, useId, useState, type ReactNode } from 'react'
import { notAHost, parseCidr, parseIp } from '../../../shared/ip.ts'
import { DEVICE_LABEL, isHost, isRouter, subIface, validVlanList } from '../../../shared/sim/build.ts'
import { parse6, short6 } from '../../../shared/ip6.ts'
import type { Net } from '../../../shared/sim/engine.ts'
import { cidr6 } from '../../../shared/sim/six.ts'
import type { AclRule, Device, DhcpPool, Iface, NatStatic, Phy } from '../../../shared/sim/types.ts'

export const isIp = (s: string) => parseIp(s) !== null, isNet = (s: string) => s === 'any' || isIp(s) || !!parseCidr(s)
/** Text field that commits on blur or Enter and refuses invalid input visibly instead of silently. */
export function Field({ label, value, onCommit, valid = () => true, error = 'Not valid', placeholder, max = 40, mono = true, hideLabel }: { label: string; value: string; onCommit: (v: string) => void; valid?: (v: string) => boolean; error?: string; placeholder?: string; max?: number; mono?: boolean; hideLabel?: boolean }) {
  const [v, setV] = useState(value), id = useId(), bad = v.trim() !== '' && !valid(v.trim())
  useEffect(() => setV(value), [value])
  const commit = () => { const t = v.trim(); if (!bad && t !== value) onCommit(t) }
  return (
    <div className={`field ${bad ? 'bad' : ''}`}>
      <label htmlFor={id} className={hideLabel ? 'sr' : ''}>{label}</label>
      <input id={id} className={mono ? 'mono' : ''} value={v} placeholder={placeholder} maxLength={max} spellCheck={false} autoCapitalize="off" autoComplete="off" aria-invalid={bad} aria-describedby={bad ? `${id}e` : undefined} onChange={(e) => setV(e.target.value)} onBlur={commit} onKeyDown={(e) => { if (e.key === 'Enter') commit() }} />
      {bad && <span id={`${id}e`} className="err small">{error}</span>}
    </div>
  )
}
const Check = ({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) => <label className="check"><input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} /> {label}</label>
const Group = ({ title, children }: { title: string; children: ReactNode }) => <fieldset className="group"><legend>{title}</legend>{children}</fieldset>
const isNext6 = (v: string) => { const [a, z, x] = v.split('%'), g = parse6(a); return !!g && x === undefined && (z === undefined || /^[\w/.]{1,20}$/.test(z)) }, tidy6 = (v: string) => { const c = cidr6(v); return c ? `${short6(c.ip)}/${c.prefix}` : v }
const IP_ERR = 'Four numbers from 0 to 255, separated by dots'
const HOST_ERR = { network: 'This is the network address of the subnet. It names the network and cannot belong to a device.', broadcast: 'This is the broadcast address of the subnet. It means “everyone” and cannot belong to a device.', range: 'No device may use an address that begins with 0, 127 or 224 and above.' }

export function Settings({ d, net, locked, names, onChange, onRemove }: { d: Device; net: Net; locked: boolean; names: string[]; onChange: (d: Device) => void; onRemove?: () => void }) {
  const set = (p: Partial<Device>) => onChange({ ...d, ...p }), svc = (p: Partial<NonNullable<Device['services']>>) => set({ services: { ...d.services, ...p } })
  const iface = (id: string, p: Partial<Iface>) => set({ ifaces: d.ifaces.map((i) => (i.id === id ? { ...i, ...p } : i)) })
  const addrFields = (i: Iface) => (
    <div className="row2">
      <Field label="IP address" value={i.ip ?? ''} valid={isIp} error={IP_ERR} placeholder="192.168.1.10" max={15} onCommit={(v) => iface(i.id, { ip: v || undefined, prefix: v ? i.prefix ?? 24 : undefined })} />
      <Field label="Prefix" value={i.prefix === undefined ? '' : String(i.prefix)} valid={(v) => /^\/?\d+$/.test(v) && +v.replace('/', '') <= 32 && +v.replace('/', '') >= 1} error="1 to 32" placeholder="24" max={3} onCommit={(v) => iface(i.id, { prefix: v ? +v.replace('/', '') : undefined })} />
    </div>
  )
  const hint = (i: Iface) => { const n = parseIp(i.ip), why = n !== null && i.prefix !== undefined && notAHost(n, i.prefix); return why ? <p className="err small" role="alert">{HOST_ERR[why]}</p> : null }
  const nd = net.device(d.id), peer = (i: Iface) => { const s = nd && net.linkState(nd, i); return s?.peer?.name ?? 'not connected' }
  const lease = d.dhcp && nd ? net.addr(nd) : null
  return (
    <div className="settings" key={d.id}>
      <header><h3>{d.name}</h3><span className="muted">{DEVICE_LABEL[d.type]}</span></header>
      {locked && <p className="note">Managed by someone else in this scenario: you can look, but not change it.</p>}
      <fieldset disabled={locked} className="plain">
        {onRemove && <Field label="Name" value={d.name} mono={false} max={20} valid={(v) => /^[\w-]+$/.test(v) && !names.includes(v)} error="Letters, digits and hyphens; must be unique" onCommit={(v) => v && set({ name: v })} />}
        {isHost(d) && <Group title={d.type === 'laptop' ? 'Wi-Fi adapter' : 'Network adapter'}>
          <Check label="Adapter enabled" on={d.ifaces[0].up} set={(up) => iface(d.ifaces[0].id, { up })} />
          {d.type !== 'server' && <Check label="Obtain address automatically (DHCP)" on={!!d.dhcp} set={(dhcp) => set(dhcp ? { dhcp, dns: undefined } : { dhcp })} />}
          {d.dhcp ? <p className="small mono">{lease ? `Lease: ${lease.ip}/${lease.prefix} · gateway ${(nd && net.gatewayOf(nd)) || 'none'} · DNS ${(nd && net.dnsOf(nd)) || 'none'}` : 'No lease: no DHCP server answered.'}</p> : <>
            {addrFields(d.ifaces[0])}{hint(d.ifaces[0])}
            <Field label="Default gateway" value={d.gateway ?? ''} valid={isIp} error={IP_ERR} placeholder="none" max={15} onCommit={(v) => set({ gateway: v || undefined })} />
          </>}
          <Field label="DNS server" value={d.dns ?? ''} valid={isIp} error={IP_ERR} placeholder={d.dhcp ? 'from DHCP' : 'none'} max={15} onCommit={(v) => set({ dns: v || undefined })} />
          <Field label="MAC address" value={d.ifaces[0].mac} valid={(v) => /^([0-9a-f]{2}[:-]){5}[0-9a-f]{2}$/i.test(v)} error="Six pairs of hexadecimal digits, for example 02:00:5E:00:01:0A" max={17} onCommit={(v) => v && iface(d.ifaces[0].id, { mac: v.toUpperCase().replaceAll('-', ':') })} />
          {d.type !== 'laptop' && <label className="field">Speed and duplex<PhySel i={d.ifaces[0]} iface={iface} /></label>}
        </Group>}
        {isHost(d) && d.v6 && <Group title="IPv6">
          <Check label="Configure automatically from router advertisements" on={!!d.v6.auto} set={(auto) => set({ v6: { ...d.v6, auto: auto || undefined } })} />
          {!d.v6.auto && <><Field label="IPv6 address with prefix" value={d.ifaces[0].ip6 ?? ''} valid={(v) => !!cidr6(v)} error="For example 2001:db8:1::10/64" placeholder="2001:db8:1::10/64" max={43} onCommit={(v) => iface(d.ifaces[0].id, { ip6: v ? tidy6(v) : undefined })} />
            <Field label="Default gateway (IPv6)" value={d.v6.gateway ?? ''} valid={(v) => !!parse6(v)} error="An IPv6 address without prefix" placeholder="none" max={39} onCommit={(v) => set({ v6: { ...d.v6, gateway: v || undefined } })} /></>}
          {nd && <ul className="small mono addr-list">{net.six.addrs(nd).map((a) => <li key={short6(a.ip)}>{short6(a.ip)}/{a.prefix}</li>)}{net.six.gateway(nd) && <li>→ {net.six.gateway(nd)}</li>}</ul>}
        </Group>}
        {(d.type === 'laptop' || d.type === 'ap') && <Group title="Wi-Fi network">
          <Field label="Network name (SSID)" mono={false} value={d.wifi?.ssid ?? ''} max={32} onCommit={(ssid) => set({ wifi: { ssid, key: d.wifi?.key ?? '' } })} />
          <Field label="Passphrase" value={d.wifi?.key ?? ''} max={63} onCommit={(key) => set({ wifi: { ssid: d.wifi?.ssid ?? '', key } })} />
        </Group>}
        {isRouter(d) && <Group title="Interfaces">{d.ifaces.map((i) => <div className="iface" key={i.id}><div className="iface-head"><b className="mono">{i.id}</b><span className="muted small">{peer(i)}</span><Check label="Enabled" on={i.up} set={(up) => iface(i.id, { up })} /></div>{i.parent && <p className="muted small">Sub-interface for VLAN {i.vlan}. <button type="button" className="link-btn small" onClick={() => set({ ifaces: d.ifaces.filter((x) => x.id !== i.id) })}>Remove</button></p>}{addrFields(i)}{hint(i)}{d.v6 && <div className="row2"><Field label="IPv6 address with prefix" value={i.ip6 ?? ''} valid={(v) => !!cidr6(v)} error="For example 2001:db8:1::1/64" placeholder="2001:db8:1::1/64" max={43} onCommit={(v) => iface(i.id, { ip6: v ? tidy6(v) : undefined })} /><label className="field">Router advertisements<select value={i.ra ?? ''} onChange={(e) => iface(i.id, { ra: (e.target.value || undefined) as Iface['ra'] })}><option value="">off</option><option value="on">on</option><option value="high">on, high preference</option></select></label></div>}<IfaceMore d={d} i={i} iface={iface} set={set} /></div>)}</Group>}
        {isRouter(d) && <Group title="OSPF"><Check label="Run OSPF on all interfaces" on={!!d.ospf} set={(on) => set({ ospf: on ? {} : undefined })} />{d.ospf && <Check label="Advertise the default route to other routers" on={!!d.ospf.originate} set={(originate) => set({ ospf: { originate } })} />}</Group>}
        {isRouter(d) && <Nat d={d} set={set} />}
        {isRouter(d) && <Group title="Static routes">
          {(d.routes ?? []).map((r, n) => { const upd = (p: object) => set({ routes: d.routes!.map((x, k) => (k === n ? { ...x, ...p } : x)) }); return (
            <div className="rule" key={n}><Field label="Destination" value={r.dest} valid={(v) => !!parseCidr(v)} error="Network with prefix, for example 10.0.2.0/24" placeholder="10.0.2.0/24" max={18} onCommit={(dest) => upd({ dest })} /><Field label="Next hop" value={r.nextHop} valid={(v) => isIp(v) || v === 'null0'} error="An IP address, or null0 to discard" placeholder="10.0.0.2" max={15} onCommit={(nextHop) => upd({ nextHop })} /><Field label="Distance" value={String(r.distance ?? 1)} valid={(v) => /^\d+$/.test(v) && +v >= 1 && +v <= 254} error="1–254" max={3} onCommit={(v) => upd({ distance: +v > 1 ? +v : undefined })} /><button type="button" className="icon-btn" aria-label={`Remove route ${n + 1}`} onClick={() => set({ routes: d.routes!.filter((_, k) => k !== n) })}><Trash2 /></button></div>) })}
          <button type="button" className="btn small" disabled={(d.routes?.length ?? 0) >= 20} onClick={() => set({ routes: [...(d.routes ?? []), { dest: '', nextHop: '' }] })}><Plus /> Add route</button>
        </Group>}
        {isRouter(d) && d.v6 && <Group title="Static routes, IPv6">
          {(d.v6.routes ?? []).map((r, n) => { const upd = (p: object) => set({ v6: { ...d.v6, routes: d.v6!.routes!.map((x, k) => (k === n ? { ...x, ...p } : x)) } }); return (
            <div className="rule" key={n}><Field label="Destination" value={r.dest} valid={(v) => !!cidr6(v)} error="Network with prefix, for example 2001:db8:2::/64" placeholder="2001:db8:2::/64" max={43} onCommit={(v) => upd({ dest: tidy6(v) })} /><Field label="Next hop" value={r.nextHop} valid={isNext6} error="An IPv6 address; link-local ones with the interface, for example fe80::1%g0/1" placeholder="2001:db8:ff::2" max={50} onCommit={(nextHop) => upd({ nextHop })} /><button type="button" className="icon-btn" aria-label={`Remove route ${n + 1}`} onClick={() => set({ v6: { ...d.v6, routes: d.v6!.routes!.filter((_, k) => k !== n) } })}><Trash2 /></button></div>) })}
          <button type="button" className="btn small" disabled={(d.v6.routes?.length ?? 0) >= 20} onClick={() => set({ v6: { ...d.v6, routes: [...(d.v6!.routes ?? []), { dest: '', nextHop: '' }] } })}><Plus /> Add route</button>
        </Group>}
        {d.type === 'firewall' && <Group title="Rules, first match wins">
          {(d.acl ?? []).map((r, n) => { const upd = (p: Partial<AclRule>) => set({ acl: d.acl!.map((x, k) => (k === n ? { ...x, ...p } : x)) }), swap = () => { const a = [...d.acl!]; [a[n - 1], a[n]] = [a[n], a[n - 1]]; set({ acl: a }) }; return (
            <div className="acl" key={n}>
              <div className="acl-head"><b>{n + 1}</b>
                <select aria-label={`Rule ${n + 1} action`} value={r.action} onChange={(e) => upd({ action: e.target.value as AclRule['action'] })}><option>permit</option><option>deny</option></select>
                <select aria-label={`Rule ${n + 1} protocol`} value={r.proto} onChange={(e) => { const proto = e.target.value as AclRule['proto']; upd({ proto, ...(proto === 'any' || proto === 'icmp' ? { port: undefined } : {}) }) }}><option>any</option><option>icmp</option><option>tcp</option><option>udp</option></select>
                <button type="button" className="link-btn small" disabled={n === 0} onClick={swap}>Move up</button><button type="button" className="icon-btn" aria-label={`Remove rule ${n + 1}`} onClick={() => set({ acl: d.acl!.filter((_, k) => k !== n) })}><Trash2 /></button></div>
              <div className="row3"><Field label="Source" value={r.src} valid={isNet} error="any, address or network" max={18} onCommit={(v) => upd({ src: v || 'any' })} /><Field label="Destination" value={r.dst} valid={isNet} error="any, address or network" max={18} onCommit={(v) => upd({ dst: v || 'any' })} />
                {(r.proto === 'tcp' || r.proto === 'udp') && <Field label="Port" value={r.port ? String(r.port) : ''} placeholder="any" valid={(v) => /^\d+$/.test(v) && +v > 0 && +v < 65536} error="1 to 65535" max={5} onCommit={(v) => upd({ port: v ? +v : undefined })} />}</div>
            </div>) })}
          <button type="button" className="btn small" disabled={(d.acl?.length ?? 0) >= 30} onClick={() => set({ acl: [...(d.acl ?? []), { action: 'permit', proto: 'tcp', src: 'any', dst: 'any' }] })}><Plus /> Add rule</button>
          <p className="muted small">Implicit last rule: deny everything. Replies to permitted sessions are always allowed.</p>
        </Group>}
        {d.type === 'switch' && <Group title="Spanning Tree"><Check label="Enabled" on={d.stp !== undefined} set={(on) => set({ stp: on ? 32768 : undefined })} />{d.stp !== undefined && <label className="field">Bridge priority<select value={d.stp} onChange={(e) => set({ stp: +e.target.value })}>{Array.from({ length: 16 }, (_, n) => <option key={n}>{n * 4096}</option>)}</select></label>}{d.stp !== undefined && <div className="row2">{d.ifaces.filter((i) => net.linkState(d, i).peer?.type === 'switch').map((i) => <Field key={i.id} label={`${i.id} path cost`} value={String(i.cost ?? 19)} valid={(v) => /^\d+$/.test(v) && +v >= 1 && +v <= 65535} error="1–65535" max={5} onCommit={(v) => iface(i.id, { cost: +v === 19 ? undefined : +v })} />)}</div>}</Group>}
        {d.type === 'switch' && <Group title="Ports">
          <div className="table-wrap"><table className="data ports"><thead><tr><th>Port</th><th>Connected to</th><th>On</th><th>Mode</th><th>VLAN</th><th>Speed and duplex</th><th>MTU</th><th>Isolated</th>{(d.snooping || d.v6?.raGuard) && <th>Trusted</th>}</tr></thead><tbody>
            {d.ifaces.map((i) => <tr key={i.id}><td className="mono">{i.id}</td><td>{peer(i)}</td><td><input type="checkbox" aria-label={`${i.id} enabled`} checked={i.up} onChange={(e) => iface(i.id, { up: e.target.checked })} /></td>
              <td><select aria-label={`${i.id} mode`} value={i.mode ?? 'access'} onChange={(e) => iface(i.id, { mode: e.target.value as Iface['mode'] })}><option>access</option><option>trunk</option></select></td>
              <td>{i.mode === 'trunk' ? <div className="trunk"><Field label="Allowed" value={i.allowed ?? ''} placeholder="all" valid={validVlanList} error="e.g. 10,20-30" max={60} onCommit={(v) => iface(i.id, { allowed: v || undefined })} /><Field label="Native" value={String(i.native ?? 1)} valid={(v) => /^\d+$/.test(v) && +v >= 1 && +v <= 4094} error="1–4094" max={4} onCommit={(v) => iface(i.id, { native: +v || 1 })} /></div> : <Field hideLabel label={`${i.id} VLAN`} value={String(i.vlan ?? 1)} valid={(v) => /^\d+$/.test(v) && +v >= 1 && +v <= 4094} error="1–4094" max={4} onCommit={(v) => iface(i.id, { vlan: +v || 1 })} />}</td><td><PhySel i={i} iface={iface} /></td><td><Mtu i={i} iface={iface} /></td><td><input type="checkbox" aria-label={`${i.id} isolated`} checked={!!i.isolated} onChange={(e) => iface(i.id, { isolated: e.target.checked || undefined })} /></td>{(d.snooping || d.v6?.raGuard) && <td><input type="checkbox" aria-label={`${i.id} trusted`} checked={!!i.trusted} onChange={(e) => iface(i.id, { trusted: e.target.checked || undefined })} /></td>}</tr>)}
          </tbody></table></div><Check label="DHCP snooping: server answers only from trusted ports" on={!!d.snooping} set={(on) => set({ snooping: on || undefined })} />{d.v6 && <Check label="RA Guard: router advertisements only from trusted ports" on={!!d.v6.raGuard} set={(on) => set({ v6: { ...d.v6, raGuard: on || undefined } })} />}
        </Group>}
        {d.type === 'hub' && <p className="muted">A hub has no settings. It repeats every signal on all other ports.</p>}
        {d.hostfw && <p className="muted small">Firewall on this computer: {d.hostfw.on ? 'active' : 'inactive'}. Use ufw in the terminal to read and change it.</p>}
        {d.type === 'server' && <Services d={d} svc={svc} />}
        {onRemove && <button type="button" className="btn danger small" onClick={onRemove}><Trash2 /> Remove {d.name}</button>}
      </fieldset>
    </div>
  )
}
const PhySel = ({ i, iface }: { i: Iface; iface: (id: string, p: Partial<Iface>) => void }) => <select aria-label={`${i.id} speed and duplex`} value={i.phy ?? 'auto'} onChange={(e) => iface(i.id, { phy: e.target.value === 'auto' ? undefined : (e.target.value as Phy) })}><option value="auto">Automatic</option><option value="100full">100 Mbit/s, full</option><option value="100half">100 Mbit/s, half</option><option value="10half">10 Mbit/s, half</option></select>
const Mtu = ({ i, iface }: { i: Iface; iface: (id: string, p: Partial<Iface>) => void }) => <Field hideLabel label={`${i.id} MTU`} value={String(i.mtu ?? 1500)} valid={(v) => /^\d+$/.test(v) && +v >= 576 && +v <= 9216} error="576–9216" max={4} onCommit={(v) => iface(i.id, { mtu: !v || +v === 1500 ? undefined : +v })} />
function IfaceMore({ d, i, iface, set }: { d: Device; i: Iface; iface: (id: string, p: Partial<Iface>) => void; set: (p: Partial<Device>) => void }) {
  const [vlan, setVlan] = useState(''), n = +vlan, ok = /^\d+$/.test(vlan) && n >= 2 && n <= 4094 && !d.ifaces.some((x) => x.parent === i.id && x.vlan === n)
  return (
    <details className="more"><summary>More settings</summary>
      <Field label="DHCP relay to" value={i.helper ?? ''} placeholder="none" valid={isIp} error={IP_ERR} max={15} onCommit={(v) => iface(i.id, { helper: v || undefined })} />
      <div className="row3"><Field label="VRRP address" value={i.vrrp?.ip ?? ''} placeholder="none" valid={isIp} error={IP_ERR} max={15} onCommit={(v) => iface(i.id, { vrrp: v ? { priority: 100, ...i.vrrp, ip: v } : undefined })} />{i.vrrp && <><Field label="Priority" value={String(i.vrrp.priority)} valid={(v) => /^\d+$/.test(v) && +v >= 1 && +v <= 254} error="1–254" max={3} onCommit={(v) => iface(i.id, { vrrp: { ...i.vrrp!, priority: +v || 100 } })} /><label className="field">Track<select value={i.vrrp.track ?? ''} onChange={(e) => iface(i.id, { vrrp: { ...i.vrrp!, track: e.target.value || undefined } })}><option value="">nothing</option>{d.ifaces.filter((x) => x.id !== i.id && !x.parent).map((x) => <option key={x.id}>{x.id}</option>)}</select></label></>}</div>
      {!i.parent && <><div className="row2"><div className="field"><span className="small muted">MTU</span><Mtu i={i} iface={iface} /></div><div className="field"><span className="small muted">Speed and duplex</span><PhySel i={i} iface={iface} /></div></div>
        {d.ospf && <><div className="row2"><Field label="OSPF cost" value={String(i.cost ?? 1)} valid={(v) => /^\d+$/.test(v) && +v >= 1 && +v <= 65535} error="1–65535" max={5} onCommit={(v) => iface(i.id, { cost: +v || undefined })} /><Field label="OSPF area" value={String(i.area ?? 0)} valid={(v) => /^\d+$/.test(v) && +v <= 999} error="0–999" max={3} onCommit={(v) => iface(i.id, { area: +v || undefined })} /></div><Check label="Passive (no OSPF neighbours here)" on={!!i.passive} set={(passive) => iface(i.id, { passive: passive || undefined })} /></>}
        <div className="rule"><div className="field"><label>New sub-interface for VLAN<input className="mono" value={vlan} maxLength={4} placeholder="10" onChange={(e) => setVlan(e.target.value.trim())} /></label></div><button type="button" className="btn small" disabled={!ok || d.ifaces.length >= 20} onClick={() => { set({ ifaces: [...d.ifaces, subIface(d, i.id, n)] }); setVlan('') }}><Plus /> Add</button></div></>}
    </details>
  )
}
function Nat({ d, set }: { d: Device; set: (p: Partial<Device>) => void }) {
  const n = d.nat, num = (v: string) => /^\d+$/.test(v) && +v > 0 && +v < 65536
  const upd = (k: number, p: Partial<NatStatic>) => set({ nat: { ...n!, statics: n!.statics.map((x, j) => (j === k ? { ...x, ...p } : x)) } })
  return (
    <Group title="Address translation (NAT)">
      <Check label="Translate addresses" on={!!n} set={(on) => set({ nat: on ? { outside: d.ifaces[1].id, overload: false, statics: [] } : undefined })} />
      {n && <div className="sub">
        <label className="field">Outside interface<select value={n.outside} onChange={(e) => set({ nat: { ...n, outside: e.target.value } })}>{d.ifaces.map((i) => <option key={i.id}>{i.id}</option>)}</select></label>
        <Check label="PAT: share the outside address (overload)" on={n.overload} set={(overload) => set({ nat: { ...n, overload } })} />
        {n.statics.map((x, k) => <div className="acl" key={k}><div className="acl-head"><b>Fixed mapping {k + 1}</b><button type="button" className="icon-btn" aria-label={`Remove mapping ${k + 1}`} onClick={() => set({ nat: { ...n, statics: n.statics.filter((_, j) => j !== k) } })}><Trash2 /></button></div>
          <div className="row2"><Field label="Outside address" value={x.ext} valid={isIp} error={IP_ERR} max={15} onCommit={(ext) => upd(k, { ext })} /><Field label="Port" value={x.extPort ? String(x.extPort) : ''} placeholder="all" valid={num} error="1 to 65535" max={5} onCommit={(v) => upd(k, { extPort: v ? +v : undefined })} /></div>
          <div className="row2"><Field label="Inside address" value={x.int} valid={isIp} error={IP_ERR} max={15} onCommit={(int) => upd(k, { int })} /><Field label="Port" value={x.intPort ? String(x.intPort) : ''} placeholder="same" valid={num} error="1 to 65535" max={5} onCommit={(v) => upd(k, { intPort: v ? +v : undefined })} /></div></div>)}
        <button type="button" className="btn small" disabled={n.statics.length >= 20} onClick={() => set({ nat: { ...n, statics: [...n.statics, { ext: '', int: '' }] } })}><Plus /> Add fixed mapping</button>
      </div>}
    </Group>
  )
}
function PoolFields({ pool, p, n }: { pool: DhcpPool; p: (x: Partial<DhcpPool>) => void; n?: string }) {
  return <>{n && <b className="small">{n}</b>}
    <div className="row2"><Field label="First address" value={pool.start} valid={isIp} error={IP_ERR} max={15} onCommit={(v) => v && p({ start: v })} /><Field label="Last address" value={pool.end} valid={isIp} error={IP_ERR} max={15} onCommit={(v) => v && p({ end: v })} /></div>
    <div className="row3"><Field label="Prefix" value={String(pool.prefix)} valid={(v) => /^\d+$/.test(v) && +v >= 8 && +v <= 30} error="8 to 30" max={2} onCommit={(v) => v && p({ prefix: +v })} /><Field label="Gateway" value={pool.gateway ?? ''} placeholder="none" valid={isIp} error={IP_ERR} max={15} onCommit={(v) => p({ gateway: v || undefined })} /><Field label="DNS server" value={pool.dns ?? ''} placeholder="none" valid={isIp} error={IP_ERR} max={15} onCommit={(v) => p({ dns: v || undefined })} /></div></>
}
function Reserved({ map, set }: { map: Record<string, string>; set: (m: Record<string, string>) => void }) {
  const [mac, setMac] = useState(''), [ip, setIp] = useState(''), m = mac.trim().toUpperCase().replaceAll('-', ':'), ok = /^([0-9A-F]{2}:){5}[0-9A-F]{2}$/.test(m) && isIp(ip.trim())
  return <><b className="small">Reservations</b>
    {Object.entries(map).map(([k, v]) => <div className="rule" key={k}><span className="mono small grow">{k} → {v}</span><button type="button" className="icon-btn" aria-label={`Remove reservation ${k}`} onClick={() => set(Object.fromEntries(Object.entries(map).filter(([x]) => x !== k)))}><Trash2 /></button></div>)}
    <div className="rule"><div className="field grow"><label>MAC address<input className="mono" value={mac} maxLength={17} placeholder="02:00:5E:00:01:01" spellCheck={false} onChange={(e) => setMac(e.target.value)} /></label></div><div className="field"><label>Address<input className="mono" value={ip} maxLength={15} placeholder="10.0.0.20" onChange={(e) => setIp(e.target.value)} /></label></div></div>
    <button type="button" className="btn small" disabled={!ok} onClick={() => { set({ ...map, [m]: ip.trim() }); setMac(''); setIp('') }}><Plus /> Reserve</button></>
}
function Services({ d, svc }: { d: Device; svc: (p: Partial<NonNullable<Device['services']>>) => void }) {
  const s = d.services ?? {}, zone = Object.entries(s.dns ?? {}), pool = s.dhcp, [name, setName] = useState(''), [ip, setIp] = useState('')
  const okName = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(name.trim())
  const p = (x: object) => svc({ dhcp: { ...pool!, ...x } })
  return (
    <Group title="Services">
      <Check label="Web server (TCP 80)" on={!!s.http} set={(http) => svc({ http })} />
      <Check label="Web server with TLS (TCP 443)" on={!!s.https} set={(on) => svc({ https: on ? { name: 'www.example.test', issuer: 'self' } : undefined })} />
      {s.https && <div className="sub"><Field label="Name in the certificate" value={s.https.name} max={100} valid={(v) => /^(\*\.)?[a-z0-9-]+(\.[a-z0-9-]+)*$/i.test(v)} error="A host name, or *.domain" onCommit={(v) => v && svc({ https: { ...s.https!, name: v.toLowerCase() } })} />
        <label className="field">Issued by<select value={s.https.issuer} onChange={(e) => svc({ https: { ...s.https!, issuer: e.target.value as 'public' | 'self' } })}><option value="public">A public authority</option><option value="self">The server itself (self-signed)</option></select></label>
        {s.https.expired ? <p className="err small">This certificate has expired. <button type="button" className="link-btn small" onClick={() => svc({ https: { name: s.https!.name, issuer: s.https!.issuer } })}>Renew it</button></p> : <p className="muted small">The certificate is in date.</p>}</div>}
      <Check label="SSH (TCP 22)" on={!!s.ssh} set={(ssh) => svc({ ssh })} />
      <Check label="DNS server (UDP 53)" on={!!s.dns} set={(on) => svc({ dns: on ? {} : undefined })} />
      {s.dns && <div className="sub">
        {zone.map(([n, a]) => <div className="rule" key={n}><span className="mono small grow">{n}</span><Field hideLabel label={`Address of ${n}`} value={a} valid={isIp} error={IP_ERR} max={15} onCommit={(v) => v && svc({ dns: { ...s.dns, [n]: v } })} /><button type="button" className="icon-btn" aria-label={`Remove ${n}`} onClick={() => svc({ dns: Object.fromEntries(zone.filter(([x]) => x !== n)) })}><Trash2 /></button></div>)}
        <div className="rule"><div className="field grow"><label>New name<input className="mono" value={name} maxLength={100} placeholder="shop.example.test" spellCheck={false} autoCapitalize="off" onChange={(e) => setName(e.target.value)} /></label></div><div className="field"><label>Address<input className="mono" value={ip} maxLength={15} placeholder="10.0.0.5" onChange={(e) => setIp(e.target.value)} /></label></div></div>
        <button type="button" className="btn small" disabled={!okName || !isIp(ip.trim()) || zone.length >= 30} onClick={() => { svc({ dns: { ...s.dns, [name.trim().toLowerCase()]: ip.trim() } }); setName(''); setIp('') }}><Plus /> Add record</button>
      </div>}
      <Check label="DHCP server (UDP 67)" on={!!pool} set={(on) => svc({ dhcp: on ? { start: '192.168.1.100', end: '192.168.1.199', prefix: 24 } : undefined })} />
      {pool && <div className="sub">
        <PoolFields pool={pool} p={p} />
        {(s.pools ?? []).map((x, k) => { const all = s.pools!; return <div className="acl" key={k}><PoolFields n={`Pool ${k + 2}, reached through a relay`} pool={x} p={(y) => svc({ pools: all.map((z, j) => (j === k ? { ...z, ...y } : z)) })} /><button type="button" className="link-btn small" onClick={() => svc({ pools: all.filter((_, j) => j !== k) })}>Remove pool {k + 2}</button></div> })}
        <button type="button" className="btn small" disabled={(s.pools?.length ?? 0) >= 8} onClick={() => svc({ pools: [...(s.pools ?? []), { start: '192.168.2.100', end: '192.168.2.199', prefix: 24 }] })}><Plus /> Add pool for another subnet</button>
        <Reserved map={s.reserved ?? {}} set={(reserved) => svc({ reserved })} />
      </div>}
    </Group>
  )
}
