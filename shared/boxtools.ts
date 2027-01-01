/** Logic behind the figures of module 2: connection table of a firewall, a frame inside hub, switch and router, cable test, modes of a command line. */
export interface Seg { s: string; sp: number; d: string; dp: number; flag: 'SYN' | 'SYN, ACK' | 'ACK' | 'FIN' }
const PC = '192.168.1.10', WEB = '198.51.100.7', EVIL = '203.0.113.66'
export const SEGS: Seg[] = [
  { s: PC, sp: 50001, d: WEB, dp: 443, flag: 'SYN' }, { s: WEB, sp: 443, d: PC, dp: 50001, flag: 'SYN, ACK' }, { s: PC, sp: 50001, d: WEB, dp: 443, flag: 'ACK' },
  { s: EVIL, sp: 40222, d: PC, dp: 22, flag: 'SYN' }, { s: EVIL, sp: 443, d: PC, dp: 3389, flag: 'SYN' }, { s: PC, sp: 50001, d: WEB, dp: 443, flag: 'FIN' }, { s: WEB, sp: 443, d: PC, dp: 50001, flag: 'ACK' },
]
export type Why = 'out' | 'table' | 'high' | 'none'
const inside = (a: string) => a.startsWith('192.168.1.'), key = (x: Seg) => `${x.s}:${x.sp} → ${x.d}:${x.dp}`, back = (x: Seg) => `${x.d}:${x.dp} → ${x.s}:${x.sp}`
/** Both firewalls permit “inside → any, port 443”. The stateless one needs a second rule for the replies: from port 443 to ports above 1023. */
export function firewall(stateful: boolean, n: number) {
  const table = new Map<string, string>(), log: { seg: Seg; pass: boolean; why: Why }[] = []
  for (const seg of SEGS.slice(0, n)) {
    const k = table.has(key(seg)) ? key(seg) : table.has(back(seg)) ? back(seg) : null
    let why: Why = 'none'
    if (stateful && k) why = 'table'
    else if (inside(seg.s) && seg.dp === 443 && (!stateful || seg.flag === 'SYN')) why = 'out'
    else if (!stateful && seg.sp === 443 && seg.dp > 1023) why = 'high'
    if (stateful && why !== 'none') { const id = k ?? key(seg); if (seg.flag === 'FIN') table.delete(id); else table.set(id, k ? 'established' : 'new') }
    log.push({ seg, pass: why !== 'none', why })
  }
  return { log, table: [...table] }
}

export type Box = 'hub' | 'switch' | 'router'
export const STAGES: Record<Box, string[]> = { hub: ['in', 'refresh', 'all'], switch: ['in', 'fcs', 'learn', 'mac', 'queue', 'out'], router: ['in', 'mine', 'strip', 'route', 'ttl', 'wrap', 'queue', 'out'] }
export interface Heads { smac: string; dmac: string; sip: string; dip: string; ttl: number; eth: boolean }
/** What the headers look like after stage `n` (0-based). */
export function inside2(box: Box, n: number): Heads {
  const at = (id: string) => STAGES[box].indexOf(id) >= 0 && n >= STAGES[box].indexOf(id), h: Heads = { smac: 'PC1', dmac: box === 'router' ? 'R1 (g0/0)' : 'SRV', sip: '192.168.1.10', dip: box === 'router' ? '10.0.0.10' : '192.168.1.20', ttl: 128, eth: true }
  if (box === 'router') { if (at('strip')) h.eth = false; if (at('ttl')) h.ttl = 127; if (at('wrap')) { h.eth = true; h.smac = 'R1 (g0/1)'; h.dmac = 'SRV' } }
  return h
}

export type Cable = 'good' | 'cross' | 'open' | 'split' | 'long'
export const CABLES: Cable[] = ['good', 'cross', 'open', 'split', 'long']
/** Wire on each of the eight pins: pair (colour) and whether it is the one with the white stripe. */
const B = ['wo', 'o', 'wg', 'b', 'wb', 'g', 'wn', 'n'], A = ['wg', 'g', 'wo', 'b', 'wb', 'o', 'wn', 'n'], BYCOLOUR = ['wo', 'o', 'wg', 'g', 'wb', 'b', 'wn', 'n']
export function cable(c: Cable) {
  const left = c === 'split' ? BYCOLOUR : B, right = c === 'cross' ? A : left, cut = c === 'open' ? ['b', 'wb'] : []
  const lamps = left.map((w) => (cut.includes(w) ? 0 : right.indexOf(w) + 1)), pair = (w: string) => w.replace('w', '')
  const pairs = ([[1, 2], [3, 6], [4, 5], [7, 8]] as const).every(([p, q]) => pair(left[p - 1]) === pair(left[q - 1]))
  return { left, right, lamps, straight: lamps.every((l, i) => l === i + 1), pairs, metres: c === 'long' ? 112 : 38, rate: c === 'open' ? 100 : 1000, errors: !pairs || c === 'long' }
}

export type Mode = 'user' | 'exec' | 'config' | 'if'
export interface Cli { mode: Mode; run: { host: string; desc: string }; start: { host: string; desc: string }; log: string[]; ok: boolean }
export const CLI: Cli = { mode: 'user', run: { host: 'SW1', desc: '' }, start: { host: 'SW1', desc: '' }, log: [], ok: true }
export const CLICMDS = ['enable', 'configure terminal', 'interface g0/5', 'description Printer', 'hostname SW-OG2', 'show running-config', 'end', 'copy running-config startup-config']
export const prompt = (c: Cli) => c.run.host + { user: '>', exec: '#', config: '(config)#', if: '(config-if)#' }[c.mode]
export function type(c: Cli, cmd: string): Cli {
  const line = `${prompt(c)} ${cmd}`, done = (x: Partial<Cli>, ...out: string[]): Cli => ({ ...c, ok: true, ...x, log: [...c.log, line, ...out].slice(-12) }), conf = c.mode === 'config' || c.mode === 'if'
  if (cmd === 'enable' && !conf) return done({ mode: 'exec' })
  if (cmd === 'configure terminal' && c.mode === 'exec') return done({ mode: 'config' })
  if (cmd === 'interface g0/5' && conf) return done({ mode: 'if' })
  if (cmd.startsWith('description') && c.mode === 'if') return done({ run: { ...c.run, desc: cmd.slice(12) } })
  if (cmd.startsWith('hostname') && conf) return done({ mode: 'config', run: { ...c.run, host: cmd.slice(9) } })
  if (cmd === 'end' && conf) return done({ mode: 'exec' })
  if (cmd === 'show running-config' && c.mode === 'exec') return done({}, `hostname ${c.run.host}`, 'interface GigabitEthernet0/5', ...(c.run.desc ? [` description ${c.run.desc}`] : []))
  if (cmd.startsWith('copy') && c.mode === 'exec') return done({ start: c.run }, '[OK]')
  return { ...done({}, '% Invalid input detected at \'^\' marker.'), ok: false }
}
export const saved = (c: Cli) => c.run.host === c.start.host && c.run.desc === c.start.desc
