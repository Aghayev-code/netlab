/** Scenes of the network visualiser: every step says what moves where, what is inside the packet and what each side knows afterwards. */
export type Kind = 'eth' | 'ip' | 'tcp' | 'data'
export interface Layer { kind: Kind; name: string; fields: [string, string][] }
/** `paths`: the nodes a packet passes, one list per copy. A single node means that something happens there without sending. */
export interface VisStep { title: string; paths: string[][]; simple: string; example: string; layers?: Layer[]; state?: [string, string][]; lost?: boolean; tag?: string }
/** x and y from 0 to 1. `small`: another place on a narrow screen. */
export interface VisNode { id: string; label: string; sub?: string; x: number; y: number; small?: [number, number]; box?: boolean }
export interface Scene { id: string; title: string; about: string; nodes: VisNode[]; heads?: { label: string; x: number; y: number }[]; links: [string, string][]; variants: [string, string][]; build: (variant: string) => VisStep[]; module: string; field: string }

const eth = (dst: string, src: string, type = 'IPv4'): Layer => ({ kind: 'eth', name: 'Ethernet', fields: [['To (MAC)', dst], ['From (MAC)', src], ['Content', type]] })
const ip = (dst: string, src: string, ttl = 64, proto = 'TCP'): Layer => ({ kind: 'ip', name: 'IP', fields: [['To', dst], ['From', src], ['TTL', String(ttl)], ['Content', proto]] })
const udp = (dst: number, src: number): Layer => ({ kind: 'tcp', name: 'UDP', fields: [['To port', String(dst)], ['From port', String(src)]] })
const data = (name: string, ...fields: [string, string][]): Layer => ({ kind: 'data', name, fields })

// ---- models: the same message through seven or four layers
const PC = '192.168.1.10', WEB = '203.0.113.80', M = { pc: '02:00:00:00:00:0a', r1: '02:00:00:00:00:01', r2: '02:00:00:00:01:01', web: '02:00:00:00:01:50' }
const http = data('HTTP', ['Request', 'GET /index.html'], ['Host', 'www.example.com'], ['Size', '300 bytes'])
const seg: Layer = { kind: 'tcp', name: 'TCP', fields: [['To port', '80'], ['From port', '51000'], ['Seq', '1001']] }
const full = (hop: 1 | 2): Layer[] => [hop === 1 ? eth(M.r1, M.pc) : eth(M.web, M.r2), ip(WEB, PC, hop === 1 ? 64 : 63), seg, http]
const OSI = ['Physical', 'Data link', 'Network', 'Transport', 'Session', 'Presentation', 'Application'], TCPIP = ['Link', 'Internet', 'Transport', 'Application']
const column = (dev: string, x: number, names: string[], all: number, numbers: boolean): VisNode[] => names.map((label, i) => ({ id: `${dev}${i + 1}`, label: numbers ? `${i + 1} ${label}` : label, x, y: 1 - (i + 0.5) / (all + 0.6), box: true }))
const stairs = (dev: string, n: number): [string, string][] => Array.from({ length: n - 1 }, (_, i) => [`${dev}${i + 1}`, `${dev}${i + 2}`])

function osi(v: string): VisStep[] {
  const s: VisStep[] = [
    { title: 'Layer 7: the message is created', paths: [['pc7']], layers: [http], simple: 'The browser writes a request: “Please give me this page.” So far, there are no addresses on it.', example: 'You write a letter to a friend. The envelope is still in the drawer.' },
    { title: 'Layer 6: a common form', paths: [['pc7', 'pc6']], layers: [http], simple: 'The text becomes bytes that both sides read in the same way. With HTTPS it would be encrypted here. In real programs, the application does this work itself.', example: 'You write in a language that your friend can read too.' },
    { title: 'Layer 5: part of a dialogue', paths: [['pc6', 'pc5']], layers: [http], simple: 'The message is assigned to a conversation, so that question and answer stay together. On the Internet, this too is done by the application.', example: 'You write “about your question from Monday” at the top.' },
    { title: 'Layer 4: ports are added', paths: [['pc5', 'pc4']], layers: [seg, http], simple: 'TCP adds the numbers of the programs: 80 for the web server, 51000 for this browser. It also counts the bytes, so that nothing goes missing.', example: 'The name of the person in the building, and “page 1 of 3”.' },
    { title: 'Layer 3: IP addresses are added', paths: [['pc4', 'pc3']], layers: [ip(WEB, PC), seg, http], simple: 'Now the packet knows which computer in the world it wants to reach, and where it comes from.', example: 'Street, town and country on the envelope, and your own address on the back.' },
    { title: 'Layer 2: MAC addresses are added', paths: [['pc3', 'pc2']], layers: full(1), simple: 'The frame gets the address of the next device only. Here it is the router, because the server is in another network.', example: 'You give the letter to the post office at the corner, not to your friend directly.' },
    { title: 'Layer 1: bits on the cable', paths: [['pc2', 'pc1']], layers: full(1), simple: 'Frame, packet and message become electrical signals: 358 bytes, one bit after the other.', example: 'The van drives off. It does not care what is in the letters.' },
    { title: 'The switch reads layer 2', paths: [['pc1', 'sw1', 'sw2', 'sw1']], layers: full(1), simple: 'The switch looks only at the destination MAC address and picks the right socket. It changes nothing.', example: 'The porter reads the room number and does not open the letter.' },
    { title: 'The router unpacks up to layer 3', paths: [['sw1', 'r1', 'r2', 'r3']], layers: [ip(WEB, PC), seg, http], simple: 'The router removes the frame, reads the destination IP address and chooses the next way.', example: 'The sorting centre empties the sack and reads the town on every letter.' },
    { title: 'A new frame for the next stretch', paths: [['r3', 'r2', 'r1']], layers: full(2), simple: 'The packet gets a new frame with new MAC addresses. The TTL falls from 64 to 63. The IP addresses remain the same.', example: 'The letter goes into another sack for another van. The envelope is still the same.' },
  ]
  if (v === 'damaged') return [...s,
    { title: 'Damaged on the way', paths: [['r1', 'web1']], layers: full(2), simple: 'A bad cable flips one bit. Layer 1 cannot notice that: it simply passes on what arrives.', example: 'Rain has blurred one digit on the letter. The van driver has not noticed.' },
    { title: 'Layer 2 discards the frame', paths: [['web1', 'web2']], layers: full(2), simple: 'The checksum at the end of the frame does not match. The network card throws the frame away without a word.', example: 'A parcel with a broken seal is not handed out.', state: [['Web server', 'has seen nothing'], ['Error counter', '+1']] },
    { title: 'TCP repairs it', paths: [['pc4']], layers: [seg, http], simple: 'No acknowledgement arrives at the PC. So layer 4 sends the same bytes again, and the browser never hears about it.', example: 'No answer to your registered letter? Then you send a copy.' }]
  const up = (n: number, title: string, layers: Layer[], simple: string, example: string): VisStep => ({ title, paths: [n === 1 ? ['r1', 'web1'] : [`web${n - 1}`, `web${n}`]], layers, simple, example })
  return [...s,
    up(1, 'Layer 1: signals arrive', full(2), 'The server’s network card turns signals back into bits.', 'The van arrives at your friend’s house.'),
    up(2, 'Layer 2: frame checked and removed', [ip(WEB, PC, 63), seg, http], 'Is this my MAC address, and does the checksum match? Then the frame is no longer needed.', 'The caretaker takes the letter out of the sack.'),
    up(3, 'Layer 3: is this my IP address?', [seg, http], 'The destination address is correct. The packet is opened and its content is passed on to TCP.', 'The address is right, so the envelope may be opened.'),
    up(4, 'Layer 4: which program?', [http], 'Port 80 belongs to the web server program. TCP confirms the bytes and puts them in the right order.', 'The letter is handed to the person whose name is on it.'),
    up(5, 'Layer 5: which dialogue?', [http], 'The request is assigned to the right visitor.', 'Your friend sees: this is about Monday.'),
    up(6, 'Layer 6: bytes become text', [http], 'The bytes are turned into characters again, and decrypted if necessary.', 'Your friend can read your handwriting.'),
    up(7, 'Layer 7: the server understands', [http], 'The program reads “GET /index.html” and prepares the page. The answer takes the same way back.', 'Your friend has read the letter and reaches for the pen.')]
}
function tcpip(v: string): VisStep[] {
  const low = v === 'ttl', p = (ttl: number) => ip(WEB, PC, ttl)
  const s: VisStep[] = [
    { title: 'Application: the message', paths: [['pc4']], layers: [http], simple: 'One layer does the work of three OSI layers: the browser creates, encodes and, if necessary, encrypts the request.', example: 'You write the letter, choose the language and seal it. All by yourself.' },
    { title: 'Transport: ports', paths: [['pc4', 'pc3']], layers: [seg, http], simple: 'TCP adds the ports of both programs and a number for the bytes.', example: 'Name of the recipient and page number.' },
    { title: 'Internet: IP addresses', paths: [['pc3', 'pc2']], layers: [p(low ? 1 : 64), seg, http], simple: low ? 'The packet gets its addresses and, in this example, a lifetime of only one router.' : 'The packet gets the addresses that are valid worldwide, and a lifetime: at most 64 routers.', example: low ? 'A parcel with a note: hand on only once.' : 'The full postal address on the envelope.' },
    { title: 'Link: the next device', paths: [['pc2', 'pc1']], layers: [eth(M.r1, M.pc), p(low ? 1 : 64), seg, http], simple: 'Ethernet or Wi-Fi brings the packet to the router. OSI separates this into two layers, here it is one.', example: 'On foot or by bicycle: the way to the post office is your own choice.' },
    { title: 'The router: up to the Internet layer', paths: [['pc1', 'r1', 'r2']], layers: [p(low ? 1 : 64), seg, http], simple: 'A router knows only the two lower layers. It does not know that a web page is being requested.', example: 'The sorting centre reads addresses, not letters.' },
  ]
  if (low) return [...s,
    { title: 'The lifetime is used up', paths: [['r2']], layers: [p(0), seg, http], simple: 'The router subtracts one, and zero is left. It discards the packet, so that nothing can circle for ever.', example: 'The parking ticket has expired: end of the journey.' },
    { title: 'The router reports back', paths: [['r2', 'r1', 'pc1', 'pc2']], layers: [eth(M.pc, M.r1), ip(PC, '192.168.1.1', 64, 'ICMP'), data('ICMP', ['Type', '11'], ['Meaning', 'Time to live exceeded'])], simple: 'An ICMP message tells the PC who discarded the packet. The program `tracert` uses exactly this to find all routers on the way.', example: 'The letter comes back with a stamp: “not delivered, sorting centre 1”.' }]
  return [...s,
    { title: 'On to the next network', paths: [['r2', 'r1', 'web1']], layers: [eth(M.web, M.r2), p(63), seg, http], simple: 'New frame, same packet, one less on the counter.', example: 'Another van, the same envelope.' },
    { title: 'Link: arrived', paths: [['web1', 'web2']], layers: [p(63), seg, http], simple: 'The frame has done its duty and is removed.', example: 'The sack stays in the van.' },
    { title: 'Internet: the right host', paths: [['web2', 'web3']], layers: [seg, http], simple: 'The IP address belongs to this server, so the content goes up to TCP.', example: 'Right house, the envelope is opened.' },
    { title: 'Transport: the right program', paths: [['web3', 'web4']], layers: [http], simple: 'Port 80 leads to the web server. It gets exactly the text that the browser wrote.', example: 'The letter is on the right desk, unchanged.' }]
}

// ---- DNS
const NAME = 'www.example.com', RES = '192.168.1.53', ask = (q = NAME) => data('DNS question', ['Name', q], ['Type', 'A (IPv4 address)'])
const dns = (dst: string, src: string, d: Layer, answer = false): Layer[] => [ip(dst, src, 64, 'UDP'), answer ? udp(52100, 53) : udp(53, 52100), d]
function dnsScene(v: string): VisStep[] {
  const q = v === 'missing' ? 'wwww.example.com' : NAME, A: Record<string, string> = { root: '198.51.100.1', tld: '198.51.100.2', auth: '198.51.100.3' }
  const s: VisStep[] = [
    { title: 'Look in your own memory', paths: [['pc']], tag: 'cache?', simple: 'The PC first checks whether it already knows the address. This time it does not.', example: 'You first look for the number in your own phone.', state: [['PC', 'empty']] },
    { title: 'Ask the resolver', paths: [['pc', 'res']], tag: 'question', layers: dns(RES, PC, ask(q)), simple: `“What is the address of ${q}? Please do everything necessary.” That is a recursive question.`, example: 'You ask the information desk to find the number for you.', state: [['PC', 'waiting']] }]
  if (v === 'cached') return [...s,
    { title: 'The resolver remembers', paths: [['res']], tag: 'cache!', simple: 'Somebody asked for this name a short time ago. The answer may still be used for 212 seconds.', example: 'The man at the desk has just looked it up for someone else.', state: [['Resolver', `${NAME} = ${WEB}, 212 s left`]] },
    { title: 'Answer at once', paths: [['res', 'pc']], tag: 'answer', layers: dns(PC, RES, data('DNS answer', ['Address', WEB], ['TTL', '212 s']), true), simple: 'Three more questions were saved. That is why the second visit to a site starts faster.', example: 'You get the number immediately.', state: [['PC', `${NAME} = ${WEB}, 212 s left`]] }]
  const pair = (id: string, who: string, t1: string, s1: string, e1: string, ans: Layer, t2: string, s2: string, e2: string, know: [string, string][]): VisStep[] => [
    { title: t1, paths: [['res', id]], tag: 'question', layers: dns(A[id], RES, ask(q)), simple: s1, example: e1, state: [['Resolver', `asks ${who}`]] },
    { title: t2, paths: [[id, 'res']], tag: 'answer', layers: dns(RES, A[id], ans, true), simple: s2, example: e2, state: know }]
  s.push(
    ...pair('root', 'the root', 'Ask the root', 'The resolver knows nothing yet, so it begins at the top.', 'You ask at the entrance of a huge library.', data('DNS referral', ['Responsible for', 'com'], ['Ask at', A.tld]), '“Ask the servers for com”', 'The root does not know the address, but it knows who is responsible for names ending in com.', '“Phone books? Second floor.”', [['Resolver', `com: ${A.tld}`]]),
    ...pair('tld', 'com', 'Ask the server for com', 'The same question again, one level further down.', 'You ask on the second floor.', data('DNS referral', ['Responsible for', 'example.com'], ['Ask at', A.auth]), '“Ask the servers of example.com”', 'This server too only points the way. It knows the servers of the domain, not the single computer.', '“Shelf E, at the back on the left.”', [['Resolver', `com: ${A.tld}, example.com: ${A.auth}`]]))
  if (v === 'missing') return [...s,
    ...pair('auth', 'example.com', 'Ask the responsible server', 'Now the question reaches the place that really knows.', 'You are standing in front of the right shelf.', data('DNS answer', ['Code', 'NXDOMAIN'], ['Meaning', 'This name does not exist']), '“This name does not exist”', 'One w too many. The answer is final and not a fault of the network.', 'There is no such name in the book.', [['Resolver', `${q}: does not exist`]]),
    { title: 'The bad news is remembered too', paths: [['res', 'pc']], tag: 'NXDOMAIN', layers: dns(PC, RES, data('DNS answer', ['Code', 'NXDOMAIN']), true), simple: 'The browser reports that the site was not found. For a while, the resolver answers this name with “no” straight away.', example: 'The desk notes: “does not exist, no need to look again today”.', state: [['PC', 'name not found']] }]
  return [...s,
    ...pair('auth', 'example.com', 'Ask the responsible server', 'Now the question reaches the place that really knows.', 'You are standing in front of the right shelf.', data('DNS answer', ['Address', WEB], ['TTL', '300 s']), 'The address at last', 'This server is responsible for the zone, so its answer counts. It may be kept for 300 seconds.', 'There it is, in black and white.', [['Resolver', `${NAME} = ${WEB}, 300 s left`]]),
    { title: 'The answer for the PC', paths: [['res', 'pc']], tag: 'answer', layers: dns(PC, RES, data('DNS answer', ['Address', WEB], ['TTL', '300 s']), true), simple: 'The PC notes the address and can finally connect. All of this usually takes less than a tenth of a second.', example: 'You save the number and dial.', state: [['PC', `${NAME} = ${WEB}`], ['Resolver', 'remembers it for everybody']] }]
}

// ---- DHCP
const ALL = '255.255.255.255', SRV = '192.168.1.1', BC = 'ff:ff:ff:ff:ff:ff', S = '02:00:00:00:00:01'
function dhcp(v: string): VisStep[] {
  const everyone = [['pc', 'sw', 'srv'], ['pc', 'sw', 'other']], toPc = [['srv', 'sw', 'pc']], c = (...f: [string, string][]) => data('DHCP', ...f)
  const out = (l: Layer) => [eth(BC, M.pc), ip(ALL, '0.0.0.0', 64, 'UDP'), udp(67, 68), l], back = (l: Layer) => [eth(M.pc, S), ip(PC, SRV, 64, 'UDP'), udp(68, 67), l]
  if (v === 'renew') {
    const own: [string, string] = ['PC', `${PC}, 4 of 8 hours left`]
    return [
      { title: 'Half the time is over', paths: [['pc']], simple: 'The address is only borrowed. After half of the lease, the PC asks for an extension, although nothing is wrong yet.', example: 'You extend the library book before it is due.', state: [own] },
      { title: 'Request, straight to the server', paths: [['pc', 'sw', 'srv']], tag: 'Request', layers: [eth(S, M.pc), ip(SRV, PC, 64, 'UDP'), udp(67, 68), c(['Type', 'Request'], ['My address', PC])], simple: 'The PC has an address and knows the server. So it no longer has to shout at everybody.', example: 'You call the library directly instead of asking around.', state: [own] },
      { title: 'Confirmed', paths: toPc, tag: 'ACK', layers: back(c(['Type', 'ACK'], ['Lease', '8 hours'])), simple: 'The clock starts again at eight hours. Two packets were enough, and you noticed nothing.', example: 'New return date, same book.', state: [['PC', `${PC}, 8 hours left`]] }]
  }
  const discover: VisStep = { title: 'Discover: is there a server?', paths: everyone, tag: 'Discover', layers: out(c(['Type', 'Discover'], ['Who', M.pc])), simple: 'The PC has no address and knows nobody. So it calls into the whole network. The other PC hears it as well and ignores it.', example: 'New at the hotel, you call into the hall: “Is there a reception here?”', state: [['PC', 'no address']] }
  const start: VisStep = { title: 'Connected, but without an address', paths: [['pc']], simple: 'The cable is plugged in and the lamp is on. Without an IP address, the PC still cannot do anything.', example: 'You have arrived at the hotel, but you have no room yet.', state: [['PC', 'no address']] }
  if (v === 'none') return [start,
    { ...discover, paths: [['pc', 'sw', 'other']], title: 'Discover: nobody answers', simple: 'The call reaches the other PC, but the DHCP server is switched off.', example: 'You call into the hall, but the reception is empty.' },
    { ...discover, paths: [['pc', 'sw', 'other']], title: 'Try again, and again', simple: 'The PC repeats its question several times and waits a little longer each time.', example: 'You ring the bell again.' },
    { title: 'The PC helps itself', paths: [['pc']], tag: '169.254…', simple: 'It chooses a random address beginning with 169.254. With it, only neighbours can be reached, not the Internet. If you see this address, look for the DHCP server.', example: 'You sleep on the sofa in the lobby. Better than nothing, but not a room.', state: [['PC', '169.254.83.12, no gateway']] }]
  return [start, discover,
    { title: 'Offer: you can have this one', paths: toPc, tag: 'Offer', layers: back(c(['Type', 'Offer'], ['Your address', PC], ['Lease', '8 hours'])), simple: 'The server looks for a free address, reserves it for a moment and offers it.', example: '“I have room 10, for one night.”', state: [['PC', 'has an offer'], ['Server', `${PC} reserved`]] },
    { title: 'Request: I take it', paths: everyone, tag: 'Request', layers: out(c(['Type', 'Request'], ['Wanted', PC], ['From server', SRV])), simple: 'The PC says it to everybody again. If a second server had also made an offer, it now knows that it was not chosen.', example: 'You say aloud: “I take room 10.” So the hotel next door knows as well.', state: [['PC', 'waiting for confirmation'], ['Server', `${PC} reserved`]] },
    { title: 'ACK: it is yours', paths: toPc, tag: 'ACK', layers: back(c(['Type', 'ACK'], ['Your address', PC], ['Mask', '255.255.255.0'], ['Gateway', SRV], ['DNS', RES], ['Lease', '8 hours'])), simple: 'Only now may the PC use the address. Mask, gateway and DNS server come in the same packet.', example: 'You get the key, the Wi-Fi password and the breakfast times.', state: [['Server', `${PC} belongs to ${M.pc}`]] },
    { title: 'Check, then use', paths: [['pc', 'sw', 'other'], ['pc', 'sw', 'srv']], tag: 'ARP', layers: [eth(BC, M.pc, 'ARP'), data('ARP', ['Question', `Is anybody using ${PC}?`])], simple: 'To be on the safe side, the PC asks whether somebody already has this address. Silence is good news.', example: 'You knock before you unlock the room.', state: [['PC', `${PC}, 8 hours left`]] }]
}

// ---- TCP
function tcp(v: string): VisStep[] {
  const st = (c: string, s: string): [string, string][] => [['Client', c], ['Server', s]]
  const up = (flags: string, seq: number, ack?: number, len?: number): Layer[] => [ip(WEB, PC), { kind: 'tcp', name: 'TCP', fields: [['Flags', flags], ['Seq', String(seq)], ...(ack ? [['Ack', String(ack)] as [string, string]] : []), ['Ports', '51000 to 80']] }, ...(len ? [data('Content', ['Bytes', String(len)])] : [])]
  const down = (flags: string, seq: number, ack?: number, len?: number): Layer[] => [ip(PC, WEB), { kind: 'tcp', name: 'TCP', fields: [['Flags', flags], ['Seq', String(seq)], ...(ack ? [['Ack', String(ack)] as [string, string]] : []), ['Ports', '80 to 51000']] }, ...(len ? [data('Content', ['Bytes', String(len)])] : [])]
  const C = [['c', 's']], R = [['s', 'c']]
  const syn: VisStep = { title: 'SYN: may I talk to you?', paths: C, tag: 'SYN', layers: up('SYN', 1000), simple: 'The client would like a connection and names the number at which it begins to count: 1000.', example: 'You dial, and it rings at the other end.', state: st('SYN-SENT', v === 'closed' ? 'nobody listening' : 'LISTEN') }
  if (v === 'closed') return [syn, { title: 'RST: nobody here', paths: R, tag: 'RST', layers: down('RST, ACK', 0, 1001), simple: 'The computer is reachable, but no program is listening on this port. The refusal comes at once: “connection refused”.', example: '“The number you have dialled is not in use.” Annoying, but clear.', state: st('CLOSED', 'nobody listening') }]
  const open: VisStep[] = [syn,
    { title: 'SYN, ACK: yes, and I would like to as well', paths: R, tag: 'SYN, ACK', layers: down('SYN, ACK', 5000, 1001), simple: 'The server confirms with 1000 + 1 and names its own first number: 5000.', example: '“Hello, I can hear you. Can you hear me too?”', state: st('SYN-SENT', 'SYN-RECEIVED') },
    { title: 'ACK: the connection is open', paths: C, tag: 'ACK', layers: up('ACK', 1001, 5001), simple: 'Now both sides know that the other one hears them. Three packets, and no data yet.', example: '“Yes, I hear you well.” Now the conversation can begin.', state: st('ESTABLISHED', 'ESTABLISHED') },
    { title: 'The request: 80 bytes', paths: C, tag: '80 bytes', layers: up('PSH, ACK', 1001, 5001, 80), simple: 'The client sends bytes 1001 to 1080.', example: 'You ask your question.', state: st('ESTABLISHED', 'ESTABLISHED') }]
  const E = st('ESTABLISHED', 'ESTABLISHED')
  if (v === 'loss') return [...open,
    { title: 'Answer, part 1', paths: R, tag: '1000 bytes', layers: down('ACK', 5001, 1081, 1000), simple: 'The number 1081 says: everything up to 1080 has arrived. The first 1,000 bytes of the answer travel with it.', example: '“Understood. First point: …”', state: E },
    { title: 'Part 2 gets lost', paths: R, tag: '1000 bytes', lost: true, layers: down('PSH, ACK', 6001, 1081, 1000), simple: 'A router on the way was overloaded and dropped the packet. Nobody tells the server.', example: 'A lorry drives past, and one sentence is lost.', state: E },
    { title: 'ACK 6001: I am still missing the rest', paths: C, tag: 'ACK 6001', layers: up('ACK', 1081, 6001), simple: 'The client confirms only what is really there: everything up to 6000.', example: '“I understood you up to the first point.”', state: E },
    { title: 'The timer runs out', paths: [['s']], tag: 'timer', simple: 'No confirmation arrives for part 2. The server kept a copy for exactly this case.', example: 'No “aha” from the other end? Then you say it again.', state: E },
    { title: 'Send again', paths: R, tag: 'again', layers: down('PSH, ACK', 6001, 1081, 1000), simple: 'The same bytes with the same number 6001. The client puts them into the gap.', example: 'You repeat only the sentence that was lost.', state: E },
    { title: 'ACK 7001: everything is there', paths: C, tag: 'ACK 7001', layers: up('ACK', 1081, 7001), simple: 'The page is complete. The user has noticed at most a short delay.', example: '“Now I have everything.”', state: E }]
  return [...open,
    { title: 'The answer: 1,200 bytes', paths: R, tag: '1200 bytes', layers: down('PSH, ACK', 5001, 1081, 1200), simple: 'The number 1081 says: everything up to 1080 has arrived. The page travels in the same packet.', example: '“Understood. The answer is: …”', state: E },
    { title: 'Received', paths: C, tag: 'ACK 6201', layers: up('ACK', 1081, 6201), simple: '5001 + 1200 = 6201. The client always names the next byte that it expects.', example: 'You nod and say: “Go on.”', state: E },
    { title: 'FIN: I have finished', paths: C, tag: 'FIN', layers: up('FIN, ACK', 1081, 6201), simple: 'The client has nothing more to say. It could still listen.', example: '“That is all from me.”', state: st('FIN-WAIT-1', 'CLOSE-WAIT') },
    { title: 'Confirmed', paths: R, tag: 'ACK', layers: down('ACK', 6201, 1082), simple: 'One direction is closed. The server may still finish its own work.', example: '“All right, one moment.”', state: st('FIN-WAIT-2', 'CLOSE-WAIT') },
    { title: 'FIN: so have I', paths: R, tag: 'FIN', layers: down('FIN, ACK', 6201, 1082), simple: 'Now the server closes its side as well.', example: '“That is all from me too. Goodbye!”', state: st('TIME-WAIT', 'LAST-ACK') },
    { title: 'The last ACK', paths: C, tag: 'ACK', layers: up('ACK', 1082, 6202), simple: 'The client waits a little longer in case this last confirmation is lost. Then everything is forgotten.', example: '“Goodbye!” You hold the phone to your ear for one more second.', state: st('TIME-WAIT', 'CLOSED') }]
}

export const SCENES: Record<string, Scene> = {
  osi: { id: 'osi', title: 'OSI model', about: 'A web request goes down seven layers, through a switch and a router, and up again.', module: 'osi-model', field: 'osi-model/five-stacks', variants: [['ok', 'Everything works'], ['damaged', 'A frame is damaged']], build: osi,
    nodes: [...column('pc', 0.122, OSI, 7, true), ...column('sw', 0.374, OSI.slice(0, 2), 7, true), ...column('r', 0.626, OSI.slice(0, 3), 7, true), ...column('web', 0.878, OSI, 7, true)], heads: [{ label: 'PC', x: 0.122, y: 7 / 7.6 }, { label: 'Switch', x: 0.374, y: 2 / 7.6 }, { label: 'Router', x: 0.626, y: 3 / 7.6 }, { label: 'Web server', x: 0.878, y: 7 / 7.6 }].map((h) => ({ ...h, y: 1 - h.y })),
    links: [...stairs('pc', 7), ...stairs('sw', 2), ...stairs('r', 3), ...stairs('web', 7), ['pc1', 'sw1'], ['sw1', 'r1'], ['r1', 'web1']] },
  tcpip: { id: 'tcpip', title: 'TCP/IP model', about: 'The same journey in the model that the Internet really uses.', module: 'tcp-ip-model', field: 'networking-fundamentals/wireshark-first-look', variants: [['ok', 'Everything works'], ['ttl', 'The TTL runs out']], build: tcpip,
    nodes: [...column('pc', 0.14, TCPIP, 4, false), ...column('r', 0.5, TCPIP.slice(0, 2), 4, false), ...column('web', 0.86, TCPIP, 4, false)], heads: [{ label: 'PC', x: 0.14, y: 1 - 4 / 4.6 }, { label: 'Router', x: 0.5, y: 1 - 2 / 4.6 }, { label: 'Web server', x: 0.86, y: 1 - 4 / 4.6 }],
    links: [...stairs('pc', 4), ...stairs('r', 2), ...stairs('web', 4), ['pc1', 'r1'], ['r1', 'web1']] },
  dns: { id: 'dns', title: 'DNS', about: 'How a name becomes an address.', module: 'dns', field: 'dns/dns-mix', variants: [['fresh', 'First visit'], ['cached', 'The resolver remembers it'], ['missing', 'The name has a typing error']], build: dnsScene,
    nodes: [{ id: 'pc', label: 'Your PC', sub: PC, x: 0.1, y: 0.5, small: [0.16, 0.95] }, { id: 'res', label: 'Resolver', sub: RES, x: 0.42, y: 0.5, small: [0.3, 0.45] }, { id: 'root', label: 'Root', sub: '“ . ”', x: 0.86, y: 0, small: [0.8, 0] }, { id: 'tld', label: 'Server for com', sub: 'top level', x: 0.86, y: 0.5, small: [0.8, 0.5] }, { id: 'auth', label: 'example.com', sub: 'responsible', x: 0.86, y: 1, small: [0.8, 1] }],
    links: [['pc', 'res'], ['res', 'root'], ['res', 'tld'], ['res', 'auth']] },
  dhcp: { id: 'dhcp', title: 'DHCP', about: 'How a device gets its address automatically.', module: 'dhcp', field: 'dhcp/two-dhcp-servers', variants: [['new', 'New in the network'], ['renew', 'Extending the lease'], ['none', 'The server is switched off']], build: dhcp,
    nodes: [{ id: 'pc', label: 'New PC', x: 0.12, y: 0.5, small: [0.16, 0.5] }, { id: 'sw', label: 'Switch', x: 0.46, y: 0.5, small: [0.5, 0.5] }, { id: 'srv', label: 'DHCP server', sub: SRV, x: 0.86, y: 0.12, small: [0.82, 0.12] }, { id: 'other', label: 'Other PC', sub: '192.168.1.20', x: 0.86, y: 0.88, small: [0.82, 0.88] }],
    links: [['pc', 'sw'], ['sw', 'srv'], ['sw', 'other']] },
  tcp: { id: 'tcp', title: 'TCP connection', about: 'Greeting, conversation and farewell, with every number.', module: 'tcp-ip-model', field: 'tcp-ip-model/three-answers', variants: [['full', 'A complete conversation'], ['loss', 'A packet gets lost'], ['closed', 'The port is closed']], build: tcp,
    nodes: [{ id: 'c', label: 'Client', sub: `${PC}:51000`, x: 0.14, y: 0.5, small: [0.2, 0.5] }, { id: 's', label: 'Server', sub: `${WEB}:80`, x: 0.86, y: 0.5, small: [0.8, 0.5] }], links: [['c', 's']] },
}
