/** Troubleshooting figures: case files, an incident time line, ping patterns, mtr from both ends, a normal band, a ring buffer. */

export interface Clue { ask: string; minutes: number; seen: string; out: number[] } // `out`: causes this observation rules out
export interface Case { title: string; level: 1 | 2 | 3; says: string; causes: string[]; right: number; clues: Clue[]; end: string }
export const CASES: Case[] = [
  { title: 'A room without a file server', level: 1, says: 'In room 214, nobody can open the server FILES. The Internet works.', right: 1,
    causes: ['The server FILES has failed', 'The room is in the wrong network', 'Name resolution is broken', 'The passwords have expired'],
    clues: [{ ask: 'Ask room 215', minutes: 1, seen: 'FILES opens there as usual.', out: [0] }, { ask: 'Ping FILES by its address', minutes: 1, seen: 'No answer. The sender of the message is the firewall.', out: [2, 3] },
      { ask: 'Compare ipconfig with room 215', minutes: 2, seen: 'Here 10.9.30.14, there 10.9.20.31.', out: [0, 2, 3] }, { ask: 'Restart the server', minutes: 15, seen: 'No change. 80 people were interrupted.', out: [0] }],
    end: 'The uplink of the room was patched to a port of the guest network. One comparison with a neighbour was enough.' },
  { title: 'Those who come late have no network', level: 1, says: 'Since 9:20, more and more people report “no Internet”. Others are working normally.', right: 2,
    causes: ['The internet line is down', 'The switch is overloaded', 'There are no addresses left', 'The DNS server is not answering'],
    clues: [{ ask: 'Ask who can still work', minutes: 1, seen: 'Everybody who came before nine.', out: [0, 1, 3] }, { ask: 'ipconfig on an affected PC', minutes: 1, seen: '169.254.18.7, no gateway.', out: [0, 3] },
      { ask: 'Look at the load of the switch', minutes: 3, seen: 'Processor at 8 %, no errors.', out: [1] }, { ask: 'Call the provider', minutes: 25, seen: '“Your line is perfect.”', out: [0] }],
    end: '200 addresses, 200 leases, and a trade fair with 60 guests in the same network. What is used up hits those who come last.' },
  { title: 'One PC, one direction', level: 1, says: 'A PC reaches everything, but nobody can reach its shared folder since the router was replaced.', right: 3,
    causes: ['The cable is damaged', 'The mask is wrong', 'The switch port is in another VLAN', 'The firewall of the PC considers the network public'],
    clues: [{ ask: 'Ping from the PC to a neighbour', minutes: 1, seen: 'Answer after 1 ms, no loss.', out: [0, 2] }, { ask: 'ipconfig on both PCs', minutes: 1, seen: 'Same network, same mask.', out: [1, 2] },
      { ask: 'Ping from the neighbour to the PC', minutes: 1, seen: 'Timeout, but its MAC address is in the ARP table.', out: [0, 2] }, { ask: 'Replace the cable', minutes: 10, seen: 'No change.', out: [0] }],
    end: 'An ARP entry and no answer to ping: the PC is there, but it does not want to answer. A new router means a new, “public” network for Windows.' },
  { title: 'Every third attempt', level: 2, says: 'The booking page sometimes shows an error. After reloading it usually works.', right: 0,
    causes: ['One of three web servers is broken', 'The internet line loses packets', 'The browser has old data', 'The database is overloaded'],
    clues: [{ ask: 'Open the page 30 times and count', minutes: 2, seen: '10 errors, in a strict rhythm: good, good, error.', out: [1, 2, 3] }, { ask: 'Run mtr to the page', minutes: 3, seen: '0 % loss up to the last line.', out: [1] },
      { ask: 'Try it on another device', minutes: 2, seen: 'Exactly the same.', out: [2] }, { ask: 'Look at the database', minutes: 8, seen: '12 % load, no waiting queries.', out: [3] }],
    end: 'A rhythm of three means three of something. The load balancer only checked the port, and the third server answered on it with errors.' },
  { title: 'Logging in works, then the page hangs', level: 2, says: 'In the branch, the login page of the accounting program opens. After that, the overview stays white.', right: 1,
    causes: ['The account has no permission', 'Large packets do not fit through the tunnel', 'The server is too slow', 'The port is blocked'],
    clues: [{ ask: 'The same account at head office', minutes: 2, seen: 'The overview opens in one second.', out: [0, 2] }, { ask: 'Ping with 1,300 and with 1,472 bytes', minutes: 1, seen: 'The small one is answered, the large one is not.', out: [0, 2, 3] },
      { ask: 'Test the port from the branch', minutes: 1, seen: 'Connected.', out: [3] }, { ask: 'Reinstall the program', minutes: 30, seen: 'No change.', out: [] }],
    end: 'The new tunnel takes 60 bytes, and a firewall discards the message about it. Small things pass, large ones vanish.' },
  { title: 'The report takes six seconds', level: 2, says: '“Since the new switch, the monthly report is slow.” Both teams changed something at the weekend.', right: 2,
    causes: ['The new switch', 'The line to the data centre', 'The database server', 'The PC of the person asking'],
    clues: [{ ask: 'Record one request', minutes: 4, seen: 'Confirmed after 2 ms, the first byte of the answer comes after 5.9 s.', out: [0, 1, 3] }, { ask: 'iperf3 to the data centre', minutes: 5, seen: '940 Mbit/s, one stream.', out: [0, 1] },
      { ask: 'Open the report on a second PC', minutes: 1, seen: 'Six seconds there as well.', out: [3] }, { ask: 'Put the old switch back', minutes: 40, seen: 'Six seconds as before.', out: [0] }],
    end: 'The request had arrived after 2 ms, and then there was silence. An index had been lost during the update of the database.' },
  { title: 'Calls break up in the evening', level: 2, says: 'Working from home: calls are fine in the morning, and from seven in the evening they stutter.', right: 3,
    causes: ['The Wi-Fi is too weak', 'The headset is faulty', 'The video service is overloaded', 'Somebody is filling the line'],
    clues: [{ ask: 'Ping to the router during a call', minutes: 1, seen: '2 to 4 ms, even.', out: [0] }, { ask: 'Ping to 9.9.9.9 during a call', minutes: 1, seen: 'From 15 to 900 ms.', out: [0, 1, 2] },
      { ask: 'Another headset', minutes: 5, seen: 'It stutters too.', out: [1] }, { ask: 'Ask the other participants', minutes: 1, seen: 'They hear each other perfectly.', out: [2] }],
    end: 'A game console was downloading an update. All packets queue behind it in the router. Queue management solves it, a faster line only postpones it.' },
  { title: 'The password is right, and yet it is wrong', level: 3, says: 'Since this morning, three people are rejected with “wrong password”, on Wi-Fi, on the file server and in the VPN.', right: 0,
    causes: ['The clock of a server is wrong', 'The three passwords have expired', 'The Wi-Fi controller is broken', 'Somebody is attacking the accounts'],
    clues: [{ ask: 'Read the three tickets side by side', minutes: 2, seen: 'Three services, one thing in common: the login server.', out: [2] }, { ask: 'Look at the accounts', minutes: 2, seen: 'Valid, last changed in March.', out: [1] },
      { ask: 'Look for failed logins from outside', minutes: 5, seen: 'None at all.', out: [3] }, { ask: 'Compare the time on the servers', minutes: 1, seen: 'The login server is eleven minutes behind.', out: [1, 2, 3] }],
    end: 'Kerberos rejects tickets if the clocks differ by more than five minutes. The program says what it noticed last, not what went wrong first.' },
  { title: 'Twice a day for ten seconds', level: 3, says: 'In the workshop, the scales lose their connection twice a day for about ten seconds.', right: 2,
    causes: ['The program of the scales crashes', 'The switch restarts', 'The cable runs next to a machine', 'The DHCP lease expires'],
    clues: [{ ask: 'Log of the switch', minutes: 2, seen: 'Port 9 down and up, all others stay up. The switch has been running for 212 days.', out: [1] }, { ask: 'Counters of port 9', minutes: 2, seen: '4,100 CRC errors, and only on this port.', out: [0, 1, 3] },
      { ask: 'Diary of the workshop', minutes: 5, seen: 'The large press starts at 7:40 and at 13:10. So do the failures.', out: [0, 3] }, { ask: 'Reinstall the program', minutes: 45, seen: 'No change on the next day.', out: [0] }],
    end: 'Somebody had laid the cable through the duct of the press. The network diary alone did not show it. The diary of the building did.' },
  { title: 'Only the new page does not open', level: 3, says: 'The branch cannot open portal.firm.test. All other pages work. Head office has no problem.', right: 1,
    causes: ['The portal has failed', 'The branch still has an old address for the name', 'The branch has no route to the portal', 'The certificate is not valid'],
    clues: [{ ask: 'Open the page at head office', minutes: 1, seen: 'It opens, the certificate is valid.', out: [0, 3] }, { ask: 'Ask the name server of the branch', minutes: 1, seen: '10.1.0.40. Head office answers 10.1.0.80.', out: [0, 2, 3] },
      { ask: 'Ping 10.1.0.80 from the branch', minutes: 1, seen: 'Answer after 18 ms.', out: [2] }, { ask: 'Restart the router of the branch', minutes: 10, seen: 'No change, and the tills were offline.', out: [] }],
    end: 'The portal moved yesterday. The server in the branch no longer received the zone. Comparing the answers of both servers took one minute.' },
]
/** Causes still possible after these observations, and the time they took. */
export function caseState(c: Case, asked: number[]) { const out = new Set(asked.flatMap((k) => c.clues[k].out)); return { left: c.causes.map((_, i) => i).filter((i) => !out.has(i)), minutes: asked.reduce((n, k) => n + c.clues[k].minutes, 0) } }
/** The cheapest set of observations that leaves only the cause. */
export function cheapest(c: Case): number {
  let best = Infinity
  for (let m = 0; m < 1 << c.clues.length; m++) { const s = caseState(c, c.clues.map((_, k) => k).filter((k) => m & (1 << k))); if (s.left.length === 1 && s.minutes < best) best = s.minutes }
  return best
}

export type Source = 'changes' | 'syslog' | 'monitoring' | 'tickets' | 'building'
export interface Happening { at: number; source: Source; text: string } // minutes after midnight, as written in the source
export const HAPPENINGS: Happening[] = [
  { at: 8 * 60 + 55, source: 'building', text: 'Lift maintenance begins' }, { at: 9 * 60 + 2, source: 'changes', text: 'CHG-420 on CORE-1: new area for OSPF' }, { at: 8 * 60 + 3, source: 'syslog', text: 'CORE-1: OSPF neighbours lost' }, { at: 9 * 60 + 41, source: 'syslog', text: 'CORE-1: OSPF neighbours are back' },
  { at: 9 * 60 + 19, source: 'tickets', text: 'First call: “the file server is gone”' }, { at: 9 * 60 + 24, source: 'tickets', text: 'Nine more calls from three floors' }, { at: 9 * 60 + 31, source: 'monitoring', text: 'Alarm: 14 devices not reachable' }, { at: 10 * 60 + 41, source: 'changes', text: 'CHG-420 rolled back' },
]
/** `utc`: the clock of CORE-1 shows UTC, one hour behind the wall clock. Corrected, its entries fall into place. */
export const line = (on: Source[], corrected: boolean) => HAPPENINGS.filter((h) => on.includes(h.source)).map((h) => ({ ...h, at: h.at + (h.source === 'syslog' && corrected ? 60 : 0) })).sort((a, b) => a.at - b.at)
export const clock = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

export type Pattern = 'calm' | 'buffer' | 'wifi' | 'cycle' | 'loss'
const noise = (i: number) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x) }
/** Round-trip times in ms, one per second; null = no answer. */
export function series(p: Pattern, n: number): (number | null)[] {
  return Array.from({ length: n }, (_, i) => {
    const a = noise(i), b = noise(i + 1000), base = 14 + a * 3
    if (p === 'buffer') { const k = i % 90; return Math.round((k > 25 && k < 70 ? base + Math.min(1, (k - 25) / 8) * (420 + a * 160) : base) * 10) / 10 }
    if (p === 'wifi') return b < 0.02 ? null : Math.round((b > 0.72 ? base + a * 180 : base) * 10) / 10
    if (p === 'cycle') return i % 60 >= 57 ? null : Math.round(base * 10) / 10
    if (p === 'loss') return b < 0.03 ? null : Math.round(base * 10) / 10
    return Math.round(base * 10) / 10
  })
}
export function stats(s: (number | null)[]) {
  const v = s.filter((x): x is number => x !== null).sort((a, b) => a - b), at = (q: number) => v[Math.min(v.length - 1, Math.floor(q * v.length))]
  return { min: v[0], mean: v.reduce((a, b) => a + b, 0) / v.length, median: at(0.5), p95: at(0.95), max: v.at(-1)!, lost: s.length - v.length, loss: ((s.length - v.length) / s.length) * 100 }
}

export type Spot = 'none' | 'handover' | 'last' | 'back'
export const HOPS = ['R-LYON', 'A-lyon', 'A-paris', 'B-hamburg', 'B-oslo', 'R-OSLO'] as const
export interface HopLine { name: string; loss: number; real: number; ms: number }
/** mtr from one end. Loss on a link hits every probe that crosses it, there or back. `limit`: A-paris answers only some probes itself. */
export function mtr(spot: Spot, limit: boolean, from: 'lyon' | 'oslo'): HopLine[] {
  const ms = [1, 3, 9, 15, 11, 2], at = { none: -1, handover: 3, last: 5, back: 4 }[spot] // the loss sits on the link in front of hop `at`, counted from Lyon
  const names = from === 'lyon' ? [...HOPS] : [...HOPS].reverse(), total = [0, 4, 9, 24, 39, 41], back = [1, 3, 18, 33, 38, 41]
  return names.map((name, i) => {
    const k = HOPS.indexOf(name), crossed = spot === 'none' ? false : spot === 'back' ? (from === 'lyon' ? k >= at : k <= 0) : from === 'lyon' ? k >= at : k < at
    const real = crossed ? 4 : 0
    return { name, loss: name === 'A-paris' && limit ? 41 : real, real, ms: from === 'lyon' ? Math.max(1, total[i]) : back[i] + ms[0] - 1 }
  })
}
/** First line whose loss continues to the end. A limit of the router itself does not count. */
export const realFrom = (t: HopLine[]) => t.find((h) => h.real > 0)?.name ?? null

export type Day = 'normal' | 'night' | 'drop'
export const BAND: [number, number][] = [[2, 10], [2, 10], [2, 10], [2, 10], [2, 10], [3, 12], [6, 20], [18, 42], [45, 78], [60, 90], [55, 85], [50, 80], [30, 62], [42, 74], [50, 80], [48, 78], [40, 70], [20, 50], [8, 28], [4, 18], [3, 14], [3, 12], [2, 10], [2, 10]]
export function day(d: Day): number[] { return BAND.map(([a, b], h) => { const m = Math.round(a + (b - a) * (0.55 + 0.25 * (noise(h + 7) - 0.5))); return d === 'night' && h >= 1 && h <= 4 ? 55 : d === 'drop' && h >= 11 && h <= 13 ? 6 : m }) }
/** Hours with an alarm: above a fixed limit, or anything outside the normal band for this hour. */
export const alarms = (v: number[], how: number | 'band') => v.flatMap((x, h) => (how !== 'band' ? x > how : x < BAND[h][0] || x > BAND[h][1]) ? [h] : [])
export const TROUBLE: Record<Day, number[]> = { normal: [], night: [1, 2, 3, 4], drop: [11, 12, 13] }

/** How far a ring of capture files reaches back, in minutes. Only headers: 96 of about 800 bytes, plus 16 bytes of file overhead each. */
export function ring(o: { files: number; mb: number; mbps: number; headers: boolean }) { const share = o.headers ? (96 + 16) / 800 : (800 + 16) / 800; return (o.files * o.mb * 8) / (o.mbps * share) / 60 }
