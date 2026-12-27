import { MORE_SEQUENCES } from './protocols2.ts'
/** Protocol walk-throughs. Each generator turns learner-chosen options into a sequence the player can step through. */
export interface SeqStep { from: number; to: number; label: string; note: string; fields?: [string, string][]; lost?: boolean; state?: [string, string][] }
export interface SeqOption { id: string; label: string; values: [string, string][] }
export interface Sequence { id: string; title: string; actors: string[]; options: SeqOption[]; build: (o: Record<string, string>) => SeqStep[] }

const B = 'FF:FF:FF:FF:FF:FF'
export const SEQUENCES: Record<string, Sequence> = {
  arp: {
    id: 'arp', title: 'ARP: from IP address to MAC address', actors: ['PC-A 192.168.1.10', 'Switch', 'PC-B 192.168.1.20'],
    options: [{ id: 'cache', label: 'PC-A’s ARP cache', values: [['empty', 'Empty'], ['known', 'Already contains PC-B']] }, { id: 'target', label: 'PC-B is', values: [['on', 'Switched on'], ['off', 'Switched off']] }],
    build: (o) => {
      const data: SeqStep = { from: 0, to: 2, label: 'IPv4 data', note: 'With the MAC address known, PC-A builds a unicast frame and the switch forwards it to PC-B’s port only.', fields: [['Dst MAC', '02:…:0B (PC-B)'], ['Dst IP', '192.168.1.20']], lost: o.target === 'off' }
      if (o.cache === 'known') return [{ from: 0, to: 0, label: 'Cache hit', note: 'PC-A checks its ARP cache first. The entry 192.168.1.20 → 02:…:0B exists, so no ARP traffic is needed at all.', state: [['192.168.1.20', '02:…:0B']] }, { ...data, note: o.target === 'off' ? 'The cached entry is stale: the frame leaves, but nobody receives it. ARP has no way to notice immediately.' : data.note }]
      const req: SeqStep[] = [
        { from: 0, to: 0, label: 'Cache miss', note: 'PC-A wants to reach 192.168.1.20 in its own subnet, but its ARP cache has no entry for that address.', state: [] },
        { from: 0, to: 1, label: 'ARP request', note: 'The request is a broadcast: “Who has 192.168.1.20? Tell 192.168.1.10.”', fields: [['Dst MAC', B], ['Src MAC', '02:…:0A'], ['Target IP', '192.168.1.20'], ['Target MAC', '00:00:00:00:00:00 (unknown)']] },
        { from: 1, to: 2, label: 'ARP request (flooded)', note: 'A broadcast is flooded out of every port in the VLAN, so every host on the LAN receives and examines it.', fields: [['Dst MAC', B]], lost: o.target === 'off' }]
      if (o.target === 'off') return [...req, { from: 0, to: 0, label: 'Timeout', note: 'No reply arrives. After a few retries PC-A reports “Destination host unreachable” – a message produced by PC-A itself.' }]
      return [...req,
        { from: 2, to: 2, label: 'Address match', note: 'PC-B recognises its own IP address. It also stores the sender’s mapping, because it will need it to answer.', state: [['192.168.1.10', '02:…:0A']] },
        { from: 2, to: 0, label: 'ARP reply', note: 'The reply is unicast: PC-B already knows who asked.', fields: [['Dst MAC', '02:…:0A'], ['Sender IP', '192.168.1.20'], ['Sender MAC', '02:…:0B']] },
        { from: 0, to: 0, label: 'Cache updated', note: 'PC-A stores the mapping for a limited time (from seconds to minutes, depending on the operating system).', state: [['192.168.1.20', '02:…:0B']] }, data]
    },
  },
  handshake: {
    id: 'handshake', title: 'TCP: opening and closing a connection', actors: ['Client :51000', 'Server :443'],
    options: [{ id: 'port', label: 'Server port 443 is', values: [['open', 'Open (listening)'], ['closed', 'Closed'], ['filtered', 'Blocked by a firewall']] }, { id: 'close', label: 'Show', values: [['open', 'Opening only'], ['full', 'Opening and closing']] }],
    build: (o) => {
      const syn: SeqStep = { from: 0, to: 1, label: 'SYN', note: 'The client asks to synchronise sequence numbers. It picks an initial sequence number (ISN), here 1000.', fields: [['Flags', 'SYN'], ['Seq', '1000'], ['Window', '64240'], ['Options', 'MSS 1460']], state: [['Client', 'SYN-SENT'], ['Server', 'LISTEN']] }
      if (o.port === 'closed') return [{ ...syn, state: [['Client', 'SYN-SENT'], ['Server', 'no listener']] }, { from: 1, to: 0, label: 'RST, ACK', note: 'The host is reachable but nothing listens on this port, so TCP answers with a reset. The user sees “Connection refused” immediately.', fields: [['Flags', 'RST, ACK'], ['Ack', '1001']], state: [['Client', 'CLOSED'], ['Server', 'no listener']] }]
      if (o.port === 'filtered') return [{ ...syn, lost: true, state: [['Client', 'SYN-SENT']] }, { ...syn, label: 'SYN (retry)', note: 'No answer at all: the client waits and retransmits, doubling the waiting time.', lost: true, state: [['Client', 'SYN-SENT']] }, { from: 0, to: 0, label: 'Timeout', note: 'After several retries the application reports “Connection timed out”. Silence points to filtering or a dead host; a reset points to a closed port.', state: [['Client', 'CLOSED']] }]
      const open: SeqStep[] = [syn,
        { from: 1, to: 0, label: 'SYN, ACK', note: 'The server acknowledges the client’s ISN (1000 + 1) and sends its own ISN, 5000. The SYN flag consumes one sequence number.', fields: [['Flags', 'SYN, ACK'], ['Seq', '5000'], ['Ack', '1001']], state: [['Client', 'SYN-SENT'], ['Server', 'SYN-RECEIVED']] },
        { from: 0, to: 1, label: 'ACK', note: 'The client acknowledges the server’s ISN. Both directions are now synchronised and data can flow.', fields: [['Flags', 'ACK'], ['Seq', '1001'], ['Ack', '5001']], state: [['Client', 'ESTABLISHED'], ['Server', 'ESTABLISHED']] }]
      return o.close !== 'full' ? open : [...open,
        { from: 0, to: 1, label: 'FIN, ACK', note: 'The client has nothing more to send and closes its direction.', fields: [['Flags', 'FIN, ACK'], ['Seq', '1001'], ['Ack', '5001']], state: [['Client', 'FIN-WAIT-1'], ['Server', 'CLOSE-WAIT']] },
        { from: 1, to: 0, label: 'ACK', note: 'The server confirms. The connection is half-closed: the server may still send data.', fields: [['Flags', 'ACK'], ['Ack', '1002']], state: [['Client', 'FIN-WAIT-2'], ['Server', 'CLOSE-WAIT']] },
        { from: 1, to: 0, label: 'FIN, ACK', note: 'When the server is finished too, it closes its own direction.', fields: [['Flags', 'FIN, ACK'], ['Seq', '5001'], ['Ack', '1002']], state: [['Client', 'TIME-WAIT'], ['Server', 'LAST-ACK']] },
        { from: 0, to: 1, label: 'ACK', note: 'Final acknowledgement. The client stays in TIME-WAIT for a while so that a lost last ACK can be repeated.', fields: [['Flags', 'ACK'], ['Ack', '5002']], state: [['Client', 'TIME-WAIT'], ['Server', 'CLOSED']] }]
    },
  },
  reliability: {
    id: 'reliability', title: 'TCP: sequence numbers, acknowledgements and loss', actors: ['Sender', 'Receiver'],
    options: [{ id: 'loss', label: 'Lose segment', values: [['none', 'None'], ['2', 'Segment 2'], ['ack', 'An acknowledgement']] }],
    build: (o) => {
      const seg = (n: number, extra: Partial<SeqStep> = {}): SeqStep => ({ from: 0, to: 1, label: `Seq ${1 + (n - 1) * 1000} · 1000 bytes`, note: `Segment ${n} carries bytes ${1 + (n - 1) * 1000}–${n * 1000}.`, fields: [['Seq', String(1 + (n - 1) * 1000)], ['Len', '1000']], ...extra })
      const ack = (v: number, note: string, extra: Partial<SeqStep> = {}): SeqStep => ({ from: 1, to: 0, label: `ACK ${v}`, note, fields: [['Ack', String(v)]], ...extra })
      if (o.loss === '2') return [seg(1), ack(1001, 'ACK 1001 means: “I have everything up to byte 1000, send 1001 next.”'), seg(2, { lost: true, note: 'Segment 2 is dropped by a congested router.' }), seg(3, { note: 'Segment 3 arrives out of order. The receiver buffers it, but there is a hole at byte 1001.' }), ack(1001, 'Duplicate ACK: the receiver can only repeat the next byte it is missing.'), seg(4), ack(1001, 'Another duplicate ACK.'), seg(5), ack(1001, 'Third duplicate ACK: the sender now concludes that segment 2 is lost.'), seg(2, { label: 'Seq 1001 · fast retransmit', note: 'Fast retransmit: the missing segment is resent without waiting for the timer to expire.' }), ack(5001, 'The hole is filled. Cumulative acknowledgement confirms segments 2 to 5 with a single number.')]
      if (o.loss === 'ack') return [seg(1), ack(1001, 'This acknowledgement gets lost on the way back.', { lost: true }), seg(2), ack(2001, 'Because acknowledgements are cumulative, ACK 2001 also confirms segment 1. Nothing needs to be resent.')]
      return [seg(1), ack(1001, '“I have everything up to byte 1000, send 1001 next.”'), seg(2), seg(3, { note: 'The sender may have several unacknowledged segments in flight, as long as the receiver’s window allows it.' }), ack(3001, 'One ACK can cover several segments.')]
    },
  },
  udp: {
    id: 'udp', title: 'UDP: send without a connection', actors: ['Caller', 'Callee'],
    options: [{ id: 'loss', label: 'Network', values: [['ok', 'Healthy'], ['loss', 'Loses datagram 2']] }],
    build: (o) => [1, 2, 3, 4].map((n) => ({ from: 0, to: 1, label: `Voice datagram ${n}`, lost: o.loss === 'loss' && n === 2, note: n === 1 ? 'No handshake: the very first packet already carries data.' : o.loss === 'loss' && n === 2 ? 'The datagram is lost. UDP neither notices nor repeats it.' : o.loss === 'loss' && n === 3 ? 'Transmission simply continues. For voice, a 20 ms gap is better than a late repetition.' : 'Each datagram is independent. UDP adds only ports, length and checksum: 8 bytes.', fields: [['Src port', '40000'], ['Dst port', '5004'], ['Length', '180'], ['Checksum', 'verified by receiver']] as [string, string][] })),
  },
  dhcp: {
    id: 'dhcp', title: 'DHCP: discover, offer, request, acknowledge', actors: ['Client', 'DHCP server 192.168.1.1'],
    options: [{ id: 'server', label: 'DHCP server is', values: [['up', 'Running'], ['down', 'Down'], ['full', 'Out of addresses']] }],
    build: (o) => {
      const d: SeqStep = { from: 0, to: 1, label: 'DISCOVER', note: 'The client has no address, so it sends from 0.0.0.0 to 255.255.255.255: “Is there a DHCP server?”', fields: [['Src IP', '0.0.0.0'], ['Dst IP', '255.255.255.255'], ['UDP', '68 → 67'], ['Client MAC', '02:…:0A']], lost: o.server === 'down' }
      if (o.server !== 'up') return [d, ...(o.server === 'full' ? [{ from: 1, to: 1, label: 'Pool exhausted', note: 'The server hears the request but every address is leased, so it stays silent.' }] : []), { from: 0, to: 0, label: 'No offer', note: 'After several attempts the client assigns itself a link-local address (169.254.x.x, called APIPA on Windows). It cannot reach a gateway with it.', state: [['Client address', '169.254.71.20/16']] }]
      return [d,
        { from: 1, to: 0, label: 'OFFER', note: 'The server reserves an address and offers it together with the other settings.', fields: [['Your IP', '192.168.1.57'], ['Mask', '255.255.255.0'], ['Router', '192.168.1.1'], ['DNS', '192.168.1.1'], ['Lease', '86400 s']] },
        { from: 0, to: 1, label: 'REQUEST', note: 'Still a broadcast: if several servers made offers, all of them must hear which one was chosen.', fields: [['Requested IP', '192.168.1.57'], ['Server ID', '192.168.1.1']] },
        { from: 1, to: 0, label: 'ACK', note: 'The lease is confirmed. The client may now use the address, and will try to renew at half of the lease time.', fields: [['Your IP', '192.168.1.57'], ['Lease', '86400 s']], state: [['Client address', '192.168.1.57/24'], ['Gateway', '192.168.1.1']] }]
    },
  },
  dns: {
    id: 'dns', title: 'DNS: resolving www.example.com', actors: ['Client', 'Resolver', 'Root', '.com TLD', 'example.com'],
    options: [{ id: 'cache', label: 'Resolver cache', values: [['cold', 'Empty'], ['warm', 'Contains the answer']] }, { id: 'name', label: 'The name', values: [['ok', 'Exists'], ['nx', 'Does not exist']] }],
    build: (o) => {
      const q: SeqStep = { from: 0, to: 1, label: 'www.example.com A?', note: 'The client sends one recursive query to its configured resolver and expects a final answer.', fields: [['Type', 'A'], ['RD', '1 (recursion desired)'], ['UDP', '→ 53']] }
      const fin: SeqStep = o.name === 'nx' ? { from: 1, to: 0, label: 'NXDOMAIN', note: 'The authoritative server said the name does not exist. That negative answer is cached as well.', fields: [['RCODE', 'NXDOMAIN']] } : { from: 1, to: 0, label: '192.0.2.80', note: o.cache === 'warm' ? 'Answered from cache in one round trip. The remaining TTL is passed on.' : 'The resolver returns the result and keeps it in cache for the TTL.', fields: [['A', '192.0.2.80'], ['TTL', o.cache === 'warm' ? '1874' : '3600']] }
      if (o.cache === 'warm') return [q, fin]
      return [q,
        { from: 1, to: 2, label: 'www.example.com?', note: 'The resolver works iteratively. It starts at a root server, whose addresses it knows in advance.' }, { from: 2, to: 1, label: 'Ask .com', note: 'A referral: the root does not know the answer, but it knows who is responsible for .com.', fields: [['NS', 'a.gtld-servers.net']] },
        { from: 1, to: 3, label: 'www.example.com?', note: 'The same question, now to a .com server.' }, { from: 3, to: 1, label: 'Ask example.com’s servers', note: 'Another referral, one level closer.', fields: [['NS', 'ns1.example.com']] },
        { from: 1, to: 4, label: 'www.example.com?', note: 'Finally the authoritative server for the domain.' }, { from: 4, to: 1, label: o.name === 'nx' ? 'NXDOMAIN' : 'A 192.0.2.80', note: 'This server is authoritative: it holds the zone data itself.', fields: o.name === 'nx' ? [['AA', '1'], ['RCODE', 'NXDOMAIN']] : [['AA', '1'], ['A', '192.0.2.80'], ['TTL', '3600']] }, fin]
    },
  },
  nat: {
    id: 'nat', title: 'PAT: many private hosts behind one public address', actors: ['PC 192.168.1.10', 'Home router 203.0.113.5', 'Web server 198.51.100.7'],
    options: [{ id: 'hosts', label: 'Traffic', values: [['one', 'One PC browses'], ['two', 'Two PCs use the same source port'], ['in', 'Unsolicited packet from outside']] }],
    build: (o) => {
      if (o.hosts === 'in') return [{ from: 2, to: 1, label: '→ 203.0.113.5:40022', note: 'A packet arrives that nobody inside asked for.' }, { from: 1, to: 1, label: 'No table entry', note: 'Without a translation entry (or a port-forwarding rule) the router does not know which inside host is meant and drops the packet. This is a side effect of NAT, not a replacement for a firewall.', state: [] }]
      const one: SeqStep[] = [
        { from: 0, to: 1, label: '192.168.1.10:50000 →', note: 'The packet leaves the PC with its private source address.', fields: [['Src', '192.168.1.10:50000'], ['Dst', '198.51.100.7:443']] },
        { from: 1, to: 2, label: '203.0.113.5:50000 →', note: 'The router replaces the private source with its public address and records the mapping.', fields: [['Src', '203.0.113.5:50000'], ['Dst', '198.51.100.7:443']], state: [['192.168.1.10:50000', '203.0.113.5:50000']] },
        { from: 2, to: 1, label: '→ 203.0.113.5:50000', note: 'The server only ever sees the public address.', fields: [['Src', '198.51.100.7:443'], ['Dst', '203.0.113.5:50000']] },
        { from: 1, to: 0, label: '→ 192.168.1.10:50000', note: 'The router looks up port 50000 in its table and restores the private destination.', state: [['192.168.1.10:50000', '203.0.113.5:50000']] }]
      return o.hosts === 'one' ? one : [...one.slice(0, 2), { from: 0, to: 1, label: '192.168.1.11:50000 →', note: 'A second PC happens to use the same source port.', fields: [['Src', '192.168.1.11:50000']] }, { from: 1, to: 2, label: '203.0.113.5:50001 →', note: 'Port 50000 is taken on the public side, so the router chooses another one. The port number is what keeps the two conversations apart.', state: [['192.168.1.10:50000', '203.0.113.5:50000'], ['192.168.1.11:50000', '203.0.113.5:50001']] }]
    },
  },
  http: {
    id: 'http', title: 'What happens when you open a web page', actors: ['Browser', 'DNS resolver', 'Web server'],
    options: [{ id: 'tls', label: 'Scheme', values: [['https', 'https (TLS 1.3)'], ['http', 'http (clear text)']] }],
    build: (o) => [
      { from: 0, to: 1, label: 'DNS query', note: 'The name must become an IP address first.' }, { from: 1, to: 0, label: 'DNS answer', note: 'Now the browser knows where to connect.' },
      { from: 0, to: 2, label: 'TCP SYN', note: `Transport: a connection to port ${o.tls === 'https' ? 443 : 80}.` }, { from: 2, to: 0, label: 'SYN, ACK', note: 'The server accepts.' }, { from: 0, to: 2, label: 'ACK', note: 'Connection established after one round trip.' },
      ...(o.tls === 'https' ? [{ from: 0, to: 2, label: 'TLS ClientHello', note: 'The client offers cipher suites, a key share and, visible on the wire, the server name (SNI).' }, { from: 2, to: 0, label: 'TLS ServerHello, certificate', note: 'The server proves its identity with a certificate; from here on the content is encrypted.' }, { from: 0, to: 2, label: 'TLS Finished', note: 'The client has verified the certificate.' }] : []),
      { from: 0, to: 2, label: o.tls === 'https' ? 'HTTP GET (encrypted)' : 'GET / HTTP/1.1', note: o.tls === 'https' ? 'An observer sees that data flows, but not which page is requested.' : 'Anyone on the path can read the request, including cookies and passwords.' },
      { from: 2, to: 0, label: o.tls === 'https' ? 'HTTP 200 (encrypted)' : '200 OK + HTML', note: 'The page arrives. Each embedded image, script or style sheet triggers further requests.' }],
  },
  vlan: {
    id: 'vlan', title: '802.1Q: a tag that exists only on the trunk', actors: ['PC (VLAN 10)', 'Switch 1', 'Switch 2', 'PC (VLAN 10)'],
    options: [{ id: 'native', label: 'The PCs are in', values: [['10', 'VLAN 10'], ['1', 'VLAN 1 (native)']] }],
    build: (o) => [
      { from: 0, to: 1, label: 'Untagged frame', note: 'A PC knows nothing about VLANs and sends an ordinary Ethernet frame.', fields: [['EtherType', '0x0800']] },
      o.native === '10' ? { from: 1, to: 2, label: 'Frame + tag VLAN 10', note: 'On the trunk, switch 1 inserts a 4-byte tag so that switch 2 knows which VLAN the frame belongs to.', fields: [['TPID', '0x8100'], ['PCP', '0'], ['VLAN ID', '10'], ['EtherType', '0x0800']] } : { from: 1, to: 2, label: 'Untagged frame', note: 'Frames of the native VLAN cross the trunk without a tag. Both ends must agree on which VLAN is native.', fields: [['EtherType', '0x0800']] },
      { from: 2, to: 3, label: 'Untagged frame', note: 'The access port removes the tag before delivery.' }],
  },
  ...MORE_SEQUENCES,
}
