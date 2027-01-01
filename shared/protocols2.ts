import type { SeqStep, Sequence } from './protocols.ts'

/** Walk-throughs used by modules 5 to 21. */
export const MORE_SEQUENCES: Record<string, Sequence> = {
  igmp: {
    id: 'igmp', title: 'IGMP: how a switch learns who wants a stream', actors: ['TV 192.168.1.30', 'Switch', 'Router (querier)', 'IPTV source'],
    options: [{ id: 'snoop', label: 'IGMP snooping', values: [['on', 'On'], ['off', 'Off']] }],
    build: (o) => [
      { from: 2, to: 0, label: 'General query', note: 'The querier regularly asks all hosts: “Which groups do you want?”', fields: [['Dst IP', '224.0.0.1'], ['Dst MAC', '01:00:5E:00:00:01']] },
      { from: 0, to: 2, label: 'Membership report 239.1.1.5', note: o.snoop === 'on' ? 'The TV joins the group. The switch reads the report in passing and notes the port.' : 'The TV joins the group. The switch does not look into the message.', fields: [['Group', '239.1.1.5'], ['Group MAC', '01:00:5E:01:01:05']], state: o.snoop === 'on' ? [['239.1.1.5', 'port 3']] : [] },
      { from: 3, to: 2, label: 'Stream', note: 'The router now forwards the stream into this LAN, once.' },
      { from: 2, to: 1, label: 'Stream', note: 'One copy arrives at the switch.', fields: [['Dst MAC', '01:00:5E:01:01:05']] },
      { from: 1, to: 0, label: o.snoop === 'on' ? 'Stream to port 3 only' : 'Stream to every port', note: o.snoop === 'on' ? 'Only ports with members, and the port towards the router, receive the stream.' : 'Without snooping, multicast is flooded like a broadcast. Every PC in the VLAN carries the load.' }],
  },
  querier: {
    id: 'querier', title: 'IGMP: election of the querier', actors: ['Switch A 10.4.0.2', 'Router 10.4.0.1', 'TV', 'PC'],
    options: [{ id: 'who', label: 'The router', values: [['up', 'Is running'], ['down', 'Fails']] }],
    build: (o) => [
      { from: 0, to: 2, label: 'General query from 10.4.0.2', note: 'After starting, every candidate asks at once. Switch A has an address of its own for this.', fields: [['Dst IP', '224.0.0.1'], ['TTL', '1'], ['Max. response time', '10 s']], state: [['Switch A', 'querier']] },
      { from: 1, to: 0, label: 'General query from 10.4.0.1', note: 'The router asks as well. Its address is lower, so it wins. Switch A hears the query and falls silent.', state: [['Switch A', 'silent, listening'], ['Router', 'querier']] },
      { from: 2, to: 1, label: 'Membership report 239.20.1.17', note: 'The TV waits a random time within 10 seconds and then reports its group. The PC wants no group and says nothing.', fields: [['Dst IP', '239.20.1.17'], ['TTL', '1']] },
      ...(o.who === 'up' ? [
        { from: 1, to: 2, label: 'General query, 125 s later', note: 'The round repeats every 125 seconds. Each report refreshes the entry in the switch for another 260 seconds.' },
        { from: 2, to: 1, label: 'Membership report 239.20.1.17', note: 'The entry stays alive, the stream keeps running.' }] as SeqStep[] : [
        { from: 1, to: 2, label: 'General query, 125 s later', note: 'The router has failed. No query comes.', lost: true, state: [['Switch A', 'silent, waiting'], ['Router', 'switched off']] },
        { from: 0, to: 2, label: 'General query from 10.4.0.2', note: 'After 255 seconds without a query Switch A takes over. That is 5 seconds before the first entry would expire.', state: [['Switch A', 'querier'], ['Router', 'switched off']] },
        { from: 2, to: 0, label: 'Membership report 239.20.1.17', note: 'The stream inside the LAN continues. The user has noticed nothing.' }] as SeqStep[]),
    ],
  },
  poe: {
    id: 'poe', title: 'PoE: from the plug to full power', actors: ['Switch port', 'Connected device'],
    options: [{ id: 'dev', label: 'Connected', values: [['ap', 'Access point, class 4'], ['pc', 'PC without PoE'], ['old', 'Access point, budget spent']] }],
    build: (o) => [
      { from: 0, to: 1, label: 'Detection: 2.7–10 V', note: 'The port applies a harmless low voltage and measures the resistance.', fields: [['Looks for', 'about 25 kΩ']] },
      ...(o.dev === 'pc' ? [
        { from: 1, to: 0, label: 'No 25 kΩ', note: 'A network card without PoE does not show this resistance.', state: [['Port', 'no voltage']] },
        { from: 0, to: 1, label: 'Data only', note: 'The link comes up as usual. That is why a PC can be plugged into a PoE port without risk.' }] as SeqStep[] : [
        { from: 1, to: 0, label: 'Signature 25 kΩ', note: 'The device identifies itself as one that wants power.', state: [['Port', 'device found']] },
        { from: 0, to: 1, label: 'Classification: 15.5–20.5 V', note: 'The port raises the voltage and measures the current, twice for class 4.' },
        { from: 1, to: 0, label: 'Class 4', note: 'The device states by its current how much it may need.', fields: [['Reserve', '30 W']] },
        ...(o.dev === 'old' ? [{ from: 0, to: 1, label: 'Power denied', note: 'Only 18 W are left in the budget. The port stays without voltage and writes a log entry. The device stays dark, although cable and port are fine.', lost: true, state: [['Port', 'power-deny'], ['Budget', '18 W free']] }] as SeqStep[] : [
          { from: 0, to: 1, label: 'Full voltage: 50–57 V', note: 'Now the device starts. The port watches the current all the time.', state: [['Port', 'delivers'], ['Budget', '30 W reserved']] },
          { from: 1, to: 0, label: 'LLDP: I need 22.5 W', note: 'Once the software runs, the device can report its exact demand in steps of 0.1 W. The switch releases the rest.', state: [['Budget', '22.5 W reserved']] },
          { from: 1, to: 0, label: 'Unplugged', note: 'If the current falls below about 10 mA for 0.3 to 0.4 seconds, the port switches off. So the next device never gets 50 V without being asked.', state: [['Port', 'no voltage']] }] as SeqStep[])] as SeqStep[]),
    ],
  },
  dad: {
    id: 'dad', title: 'Is this address free?', actors: ['New PC 10.1.5.50', 'Printer', 'Neighbour PC'],
    options: [{ id: 'other', label: 'The printer', values: [['free', 'Has another address'], ['taken', 'Already uses 10.1.5.50'], ['asleep', 'Uses 10.1.5.50, but is switched off']] }],
    build: (o) => ([
      { from: 0, to: 2, label: 'ARP probe: who has 10.1.5.50?', note: 'The question goes to everybody. The sender address is 0.0.0.0, so that nobody stores a wrong entry.', fields: [['Sender IP', '0.0.0.0'], ['Target IP', '10.1.5.50']], state: [['New PC', 'address not in use yet']] },
      ...(o.other === 'taken' ? [
        { from: 1, to: 0, label: '10.1.5.50 is at …:22', note: 'Somebody answers, so the address is taken.', state: [['New PC', 'conflict, address rejected']] },
        { from: 0, to: 0, label: 'Message or next attempt', note: 'With a static address Windows reports a conflict. A DHCP client declines the address and asks the server for another one.' }] as SeqStep[] : [
        { from: 0, to: 2, label: 'ARP probe, second and third', note: 'The question is repeated at intervals of one to two seconds, since a broadcast can be lost.' },
        { from: 0, to: 2, label: 'ARP announcement: 10.1.5.50 is at …:11', note: 'Nobody has answered. Now the PC uses the address and tells everybody.', state: [['New PC', 'uses 10.1.5.50']] },
        ...(o.other === 'asleep' ? [
          { from: 1, to: 2, label: '10.1.5.50 is at …:22', note: 'An hour later the printer is switched on. Like many simple devices it does not ask first.', state: [['Printer', 'uses 10.1.5.50']] },
          { from: 2, to: 1, label: 'Data for 10.1.5.50', note: 'The neighbour stores the latest answer. What is meant for the PC now goes to the printer, until the entry changes again.', lost: true, state: [['Neighbour', '10.1.5.50 = …:22']] }] as SeqStep[] : [
          { from: 2, to: 0, label: 'Data for 10.1.5.50', note: 'One address, one device. Everything arrives where it should.', state: [['Neighbour', '10.1.5.50 = …:11']] }] as SeqStep[])] as SeqStep[]),
    ] as SeqStep[]),
  },
  rstpsync: {
    id: 'rstpsync', title: 'RSTP: asking instead of waiting', actors: ['CORE (root)', 'ACC1', 'ACC2 (below ACC1)'],
    options: [{ id: 'link', label: 'Link CORE–ACC1', values: [['full', 'Full duplex'], ['half', 'Half duplex']] }],
    build: (o) => (o.link === 'half' ? [
      { from: 0, to: 1, label: 'The link comes up', note: 'Both ports begin in the state discarding.', state: [['CORE', 'discarding'], ['ACC1', 'discarding']] },
      { from: 0, to: 1, label: 'BPDU without a proposal', note: 'At half duplex there could be more than two switches on this cable. One answer would not prove anything, so nobody asks.' },
      { from: 0, to: 0, label: '15 seconds', note: 'The old timer runs. The port stays closed.', state: [['CORE', 'learning']] },
      { from: 0, to: 0, label: '15 more seconds', note: 'Only now does the port forward. The users have waited for 30 seconds because of one wrong duplex setting.', state: [['CORE', 'forwarding']] },
    ] : [
      { from: 0, to: 1, label: 'The link comes up', note: 'Both ports begin in the state discarding.', state: [['CORE', 'discarding'], ['ACC1', 'discarding']] },
      { from: 0, to: 1, label: 'Proposal', note: 'CORE suggests: my port is designated, yours leads to the root.' },
      { from: 1, to: 1, label: 'Close the ports below', note: 'ACC1 blocks its links to other switches for a moment. Edge ports to PCs may stay open. Now no loop can arise, whatever happens.', state: [['ACC1', 'ports below: discarding']] },
      { from: 1, to: 0, label: 'Agreement', note: 'ACC1 accepts.', state: [['ACC1', 'root port: forwarding'], ['CORE', 'forwarding']] },
      { from: 1, to: 2, label: 'Proposal', note: 'The same conversation moves one level down.' },
      { from: 2, to: 1, label: 'Agreement', note: 'A few milliseconds per level. Nobody has waited for a timer.', state: [['ACC2', 'root port: forwarding'], ['ACC1', 'ports below: forwarding']] },
    ]) as SeqStep[],
  },
  arplife: {
    id: 'arplife', title: 'The life of an ARP entry', actors: ['PC 10.1.5.20', 'Server 10.1.5.30'],
    options: [{ id: 'card', label: 'The server', values: [['same', 'Keeps its network card'], ['new', 'Gets a new network card']] }],
    build: (o) => ([
      { from: 0, to: 1, label: 'Who has 10.1.5.30?', note: 'There is no entry yet. The question goes to everybody in the network.', state: [['Entry', 'Incomplete']] },
      { from: 1, to: 0, label: '10.1.5.30 is at …:30', note: 'The answer goes straight to the PC.', state: [['Entry', '…:30, Reachable']] },
      { from: 0, to: 1, label: 'Data', note: 'For about 30 seconds the PC uses the entry without asking.' },
      { from: 0, to: 0, label: 'The time is up', note: 'The entry is not deleted, it is only no longer certain.', state: [['Entry', '…:30, Stale']] },
      ...(o.card === 'new' ? [
        { from: 1, to: 1, label: 'New card …:77', note: 'The server is repaired. Its IP address stays, its MAC address changes.', state: [['Server', '…:77']] },
        { from: 0, to: 1, label: 'Data to …:30', note: 'The PC tries the old entry first. Nobody has this address any more.', lost: true, state: [['Entry', '…:30, Delay']] },
        { from: 0, to: 1, label: 'Still at …:30?', note: 'Three questions directly to the old MAC address stay unanswered.', lost: true, state: [['Entry', '…:30, Probe']] },
        { from: 0, to: 1, label: 'Who has 10.1.5.30?', note: 'Now the PC starts from the beginning and asks everybody.', state: [['Entry', 'Incomplete']] },
        { from: 1, to: 0, label: '10.1.5.30 is at …:77', note: 'After a few seconds the PC has the new address. A router that keeps entries for four hours without checking would take far longer.', state: [['Entry', '…:77, Reachable']] }] as SeqStep[] : [
        { from: 0, to: 1, label: 'Data to …:30', note: 'The PC uses the old entry and waits five seconds for a sign that it is still right.', state: [['Entry', '…:30, Delay']] },
        { from: 0, to: 1, label: 'Still at …:30?', note: 'If there is no sign, it asks, but directly and not by broadcast.', state: [['Entry', '…:30, Probe']] },
        { from: 1, to: 0, label: 'Yes, …:30', note: 'The entry is fresh again.', state: [['Entry', '…:30, Reachable']] }] as SeqStep[]),
    ] as SeqStep[]),
  },
  pim: {
    id: 'pim', title: 'PIM sparse mode: how a stream finds its receivers', actors: ['TV', 'R4 (receiver side)', 'R3 (rendezvous point)', 'R1 (source side)', 'Source 10.1.0.10'],
    options: [{ id: 'rp', label: 'Rendezvous point', values: [['up', 'Working'], ['down', 'Switched off']] }],
    build: (o) => o.rp === 'down' ? [
      { from: 0, to: 1, label: 'Membership report 239.1.1.5', note: 'The TV orders the group with IGMP. This works as always.', state: [['R4', 'group wanted on the LAN']] },
      { from: 1, to: 2, label: 'Join (*, 239.1.1.5)', note: 'R4 asks in the direction of the RP, but nobody is there.', lost: true, state: [['R4', '(*,G), waiting']] },
      { from: 4, to: 3, label: 'Stream', note: 'The source sends, whether anyone is listening or not.' },
      { from: 3, to: 2, label: 'Register', note: 'R1 tries to report the source to the RP. No answer.', lost: true, state: [['R1', 'source known, no exit']] },
      { from: 1, to: 1, label: 'Screen stays black', note: 'R4 knows the receiver, R1 knows the source, and nobody introduces them. Streams that already ran on the shortest path would continue.' },
    ] : [
      { from: 0, to: 1, label: 'Membership report 239.1.1.5', note: 'The TV orders the group with IGMP.', state: [['R4', 'group wanted on the LAN']] },
      { from: 1, to: 2, label: 'Join (*, 239.1.1.5)', note: 'R4 does not know a source. It asks at the meeting point, hop by hop.', state: [['R4', '(*,G), entrance towards R3'], ['R3', '(*,G), exit towards R4']] },
      { from: 4, to: 3, label: 'Stream', note: 'The source begins to send. R1 is its first router.' },
      { from: 3, to: 2, label: 'Register', note: 'R1 packs the first packets into unicast and so reports the source to the RP.', fields: [['Outer', '10.255.0.1 → 10.255.0.3'], ['Inside', '10.1.0.10 → 239.1.1.5']] },
      { from: 2, to: 1, label: 'Stream', note: 'The RP unpacks and sends the stream down the shared tree. The TV has a picture.', state: [['R4', '(*,G) is flowing'], ['R3', '(S,G) known']] },
      { from: 2, to: 3, label: 'Join (10.1.0.10, 239.1.1.5)', note: 'The RP orders the stream directly, so that it no longer needs to be packed.' },
      { from: 2, to: 3, label: 'Register-stop', note: 'The stream now arrives without packing. R1 can stop registering.' },
      { from: 1, to: 3, label: 'Join (10.1.0.10, 239.1.1.5)', note: 'From the first packet R4 knows the source and orders it on the shortest path.', state: [['R4', '(S,G), entrance towards R1'], ['R1', '(S,G), exits towards R3 and R4']] },
      { from: 3, to: 1, label: 'Stream', note: 'The stream now arrives on the short path.' },
      { from: 1, to: 2, label: 'Prune (10.1.0.10, 239.1.1.5)', note: 'R4 cancels the copy from the RP. The RP has done its work.', state: [['R4', '(S,G), entrance towards R1'], ['R3', 'no exit towards R4']] },
    ],
  },
  mitm: {
    id: 'mitm', title: 'Man in the middle: two forged ARP replies', actors: ['PC 192.168.1.10', 'Attacker …:66', 'Router 192.168.1.1'],
    options: [{ id: 'web', label: 'The page uses', values: [['http', 'HTTP'], ['https', 'HTTPS']] }, { id: 'dai', label: 'ARP inspection in the switch', values: [['off', 'Off'], ['on', 'On']] }],
    build: (o) => o.dai === 'on' ? [
      { from: 1, to: 0, label: 'ARP: 192.168.1.1 is at …:66', note: 'The switch compares the reply with its list of leased addresses. 192.168.1.1 does not belong to this port, so it discards the reply and writes a log entry.', lost: true },
      { from: 1, to: 2, label: 'ARP: 192.168.1.10 is at …:66', note: 'The second forgery fails for the same reason.', lost: true },
      { from: 0, to: 2, label: 'Request', note: 'The PC still knows the genuine address of the router. Nobody sits in between.', state: [['PC: 192.168.1.1', '…:01']] },
    ] : [
      { from: 1, to: 0, label: 'ARP: 192.168.1.1 is at …:66', note: 'Nobody had asked. The PC believes the reply and overwrites its entry for the router.', state: [['PC: 192.168.1.1', '…:66']] },
      { from: 1, to: 2, label: 'ARP: 192.168.1.10 is at …:66', note: 'The router is deceived in the same way. Now both directions lead through the attacker.', state: [['PC: 192.168.1.1', '…:66'], ['Router: 192.168.1.10', '…:66']] },
      o.web === 'http' ? { from: 0, to: 1, label: 'POST /login', note: 'The PC thinks it is talking to the router. The attacker reads the user name and the password in clear text.', fields: [['Dst IP', '203.0.113.80'], ['Dst MAC', '…:66'], ['Readable', 'everything']] }
        : { from: 0, to: 1, label: 'TLS: Client Hello', note: 'The attacker sees the name of the server, the time and the amount of data. The content stays encrypted.', fields: [['Dst IP', '203.0.113.80'], ['Dst MAC', '…:66'], ['Readable', 'server name, amount']] },
      { from: 1, to: 2, label: 'Passed on', note: 'The attacker forwards everything, so that nobody notices a failure.' },
      { from: 2, to: 1, label: 'Answer', note: 'The way back leads through the attacker as well.' },
      o.web === 'http' ? { from: 1, to: 0, label: 'Answer, possibly changed', note: 'With HTTP the content can be changed on the way, for example a bank account number.' }
        : { from: 1, to: 0, label: 'Answer, unchanged', note: 'A changed byte would break the connection. With a certificate of their own, the attacker would trigger a warning in the browser. The protection ends where somebody clicks it away.' },
    ],
  },
  stateful: {
    id: 'stateful', title: 'A firewall that remembers', actors: ['PC 10.1.0.10', 'Firewall', 'Web server 198.51.100.7'],
    options: [{ id: 'fw', label: 'Filter', values: [['state', 'Stateful'], ['acl', 'Without memory']] }, { id: 'path', label: 'The request passes', values: [['same', 'through the firewall'], ['other', 'by another path']] }],
    build: (o) => {
      const rule: [string, string][] = [['Rule', 'permit tcp 10.1.0.0/24 any 443']], st = (v: string): [string, string][] => [['Connection table', v]]
      if (o.path === 'other') return [
        { from: 0, to: 2, label: 'SYN, past the firewall', note: 'A second router leads to the same server. The firewall sees nothing of this packet.', fields: [['Ports', '50112 → 443']] },
        { from: 2, to: 1, label: 'SYN, ACK', note: o.fw === 'state' ? 'The answer comes back through the firewall. It looks for the connection in its table and finds nothing.' : 'The answer comes back through the filter, which checks it against the rules alone.', fields: [['Ports', '443 → 50112']], ...(o.fw === 'state' ? { state: st('empty') } : {}) },
        { from: 1, to: 1, label: 'Discarded', note: o.fw === 'state' ? 'An answer without a question: “no matching session”. The PC waits, although all rules are correct. This is the sign of an asymmetric path.' : 'No rule permits packets from outside to port 50112.' }]
      return [
        { from: 0, to: 1, label: 'SYN', note: 'The firewall checks the rules from top to bottom. The connection is permitted.', fields: [['Ports', '50112 → 443'], ...rule], ...(o.fw === 'state' ? { state: st('10.1.0.10:50112 ↔ 198.51.100.7:443') } : {}) },
        { from: 1, to: 2, label: 'SYN', note: 'The packet goes on to the server.' },
        { from: 2, to: 1, label: 'SYN, ACK', note: o.fw === 'state' ? 'The firewall finds the connection in its table. The rules are not consulted any more.' : 'The filter knows nothing about the question. It only sees a packet from outside to port 50112.', fields: [['Ports', '443 → 50112']] },
        o.fw === 'state' ? { from: 1, to: 0, label: 'SYN, ACK', note: 'The answer passes without a rule of its own.' } : { from: 1, to: 1, label: 'Discarded', note: 'No rule permits it. A filter without memory needs a second rule for the way back, and this rule is also open to strangers.' },
        ...(o.fw === 'state' ? [{ from: 2, to: 1, label: 'SYN to port 22', note: 'Now the server itself opens a connection. There is no entry and no rule: discarded. Only the side that is allowed to begin may begin.', lost: true }] : [])]
    },
  },
  wireguard: {
    id: 'wireguard', title: 'WireGuard: a tunnel after one round trip', actors: ['Laptop 10.99.0.2', 'Gateway 203.0.113.1:51820', 'Server 10.1.0.20'],
    options: [{ id: 'key', label: 'The key of the laptop is', values: [['yes', 'Known to the gateway'], ['no', 'Unknown']] }, { id: 'net', label: 'The laptop', values: [['no', 'Stays in the Wi-Fi'], ['yes', 'Changes to the mobile network']] }],
    build: (o) => [
      { from: 0, to: 1, label: 'Handshake initiation, 148 bytes', note: 'The laptop already knows the public key of the gateway. Its own key is contained in encrypted form.', fields: [['Transport', 'UDP 51820']] },
      ...(o.key === 'no' ? [{ from: 1, to: 1, label: 'Silence', note: 'The gateway discards the packet without an answer. So a scan does not even reveal that WireGuard is running. But it also means: a wrong key looks exactly like a broken line.' }] : [
        { from: 1, to: 0, label: 'Handshake response, 92 bytes', note: 'After one round trip both have session keys. They are renewed every two minutes.', state: [['Laptop', '198.51.100.20:41000'], ['AllowedIPs', '10.99.0.2/32']] as [string, string][] },
        { from: 0, to: 1, label: 'Data: 10.99.0.2 → 10.1.0.20', note: 'The gateway decrypts and checks whether the sender inside matches the AllowedIPs of this key. Anything else is discarded.' },
        { from: 1, to: 2, label: '10.99.0.2 → 10.1.0.20', note: 'Inside, it is an ordinary packet again. Here the rules of the firewall apply.' },
        ...(o.net === 'yes' ? [{ from: 0, to: 1, label: 'Data, from a new address', note: 'The laptop is now in the mobile network. The gateway recognises the key, not the address, and simply remembers the new address. No new login, the connections inside survive.', state: [['Laptop', '100.64.7.9:52311']] as [string, string][] }] : [])])],
  },
  autoneg: {
    id: 'autoneg', title: 'Auto-negotiation: how two ports agree', actors: ['PC', 'Switch'],
    options: [{ id: 'peer', label: 'The switch port is', values: [['auto', 'Automatic'], ['fixed', 'Fixed to 100 Mbit/s, full duplex']] }],
    build: (o) => o.peer === 'auto' ? [
      { from: 0, to: 1, label: 'Fast link pulses', note: 'The PC announces everything it can do.', fields: [['Offers', '1000 full, 100 full/half, 10 full/half']] },
      { from: 1, to: 0, label: 'Fast link pulses', note: 'The switch does the same at the same time.', fields: [['Offers', '1000 full, 100 full/half']] },
      { from: 0, to: 0, label: 'Best common mode', note: 'Both sides apply the same priority list and reach the same result without a further question.', state: [['PC', '1000 full'], ['Switch', '1000 full']] }] : [
      { from: 0, to: 1, label: 'Fast link pulses', note: 'The PC announces its capabilities.', fields: [['Offers', '1000 full, 100 full/half']] },
      { from: 1, to: 0, label: 'Plain 100 Mbit/s signal', note: 'A port with fixed settings does not negotiate. The PC recognises the speed from the signal, but nothing tells it the duplex mode.' },
      { from: 0, to: 0, label: 'Falls back to half duplex', note: 'The standard demands half duplex in this case. Result: a duplex mismatch. The link is up and slow, with late collisions on the PC and CRC errors on the switch.', state: [['PC', '100 half'], ['Switch', '100 full']] }],
  },
  ndp: {
    id: 'ndp', title: 'Neighbor Discovery: the IPv6 successor of ARP', actors: ['Host A fe80::a', 'Switch', 'Host B 2001:db8:1::b'],
    options: [{ id: 'b', label: 'Host B is', values: [['on', 'Switched on'], ['off', 'Switched off']] }],
    build: (o) => [
      { from: 0, to: 0, label: 'Compute the group', note: 'A derives B’s solicited-node group from the last 24 bits of the address.', state: [['Group', 'ff02::1:ff00:b'], ['MAC', '33:33:FF:00:00:0B']] },
      { from: 0, to: 2, label: 'Neighbor Solicitation', note: 'ICMPv6 type 135, sent by multicast. Only hosts whose address ends the same way have to look at it.', fields: [['Dst IP', 'ff02::1:ff00:b'], ['Target', '2001:db8:1::b'], ['Option', 'source MAC']], lost: o.b === 'off' },
      ...(o.b === 'off' ? [{ from: 0, to: 0, label: 'Unreachable', note: 'After three attempts A reports “address unreachable”.' }] : [
        { from: 2, to: 0, label: 'Neighbor Advertisement', note: 'ICMPv6 type 136, by unicast, with B’s MAC address.', fields: [['Target', '2001:db8:1::b'], ['Option', 'target MAC']] as [string, string][] },
        { from: 0, to: 0, label: 'Neighbor cache', note: 'The entry is REACHABLE for a short time and then STALE; before the next use it is verified.', state: [['2001:db8:1::b', 'REACHABLE']] as [string, string][] }])],
  },
  slaac: {
    id: 'slaac', title: 'SLAAC: an address without a server', actors: ['Host', 'Router fe80::1'],
    options: [{ id: 'm', label: 'Router flags', values: [['a', 'A: autoconfiguration'], ['o', 'A + O: other settings by DHCPv6'], ['m', 'M: addresses by DHCPv6']] }],
    build: (o) => [
      { from: 0, to: 0, label: 'Link-local address', note: 'The host forms an address in fe80::/64 by itself.', state: [['Link-local', 'fe80::21a:2bff:fe3c:4d5e']] },
      { from: 0, to: 1, label: 'NS for own address', note: 'Duplicate Address Detection: the host asks for its own address. Silence means it is free.', fields: [['Src IP', '::'], ['Target', 'fe80::21a:2bff:fe3c:4d5e']] },
      { from: 0, to: 1, label: 'Router Solicitation', note: '“Is there a router?” to all routers.', fields: [['Dst IP', 'ff02::2']] },
      { from: 1, to: 0, label: 'Router Advertisement', note: 'The router names the prefix and says how addresses are to be obtained.', fields: [['Prefix', '2001:db8:1::/64'], ['Flags', o.m === 'a' ? 'A=1 M=0 O=0' : o.m === 'o' ? 'A=1 M=0 O=1' : 'A=0 M=1'], ['Lifetime', '1800 s']] },
      ...(o.m === 'm' ? [{ from: 0, to: 1, label: 'DHCPv6 Solicit … Reply', note: 'The address comes from a DHCPv6 server, reached over ff02::1:2. The default gateway still comes from the Router Advertisement.' }] : [{ from: 0, to: 0, label: 'Prefix + interface ID', note: 'The host completes the prefix with its own 64 bits, usually random, and checks for duplicates.', state: [['Global', '2001:db8:1::/64 + interface ID'], ['Gateway', 'fe80::1']] as [string, string][] }]),
      ...(o.m === 'o' ? [{ from: 0, to: 1, label: 'DHCPv6 Information-Request', note: 'Only additional settings such as DNS servers are requested.' }] : [])],
  },
  ospf: {
    id: 'ospf', title: 'OSPF: from strangers to neighbours', actors: ['R1 1.1.1.1', 'R2 2.2.2.2'],
    options: [{ id: 'fault', label: 'Configuration', values: [['ok', 'Matching'], ['area', 'Different areas'], ['mtu', 'Different MTU']] }],
    build: (o) => {
      const hello: SeqStep[] = [{ from: 0, to: 1, label: 'Hello', note: 'Sent every 10 seconds to 224.0.0.5. R1 does not know anybody yet.', fields: [['Router ID', '1.1.1.1'], ['Area', '0'], ['Hello/Dead', '10/40 s'], ['Neighbours', 'none']], state: [['R1', 'Down'], ['R2', 'Init']] }]
      if (o.fault === 'area') return [...hello, { from: 1, to: 1, label: 'Hello discarded', note: 'R2 expects area 1 on this link. Area, timers, subnet and authentication must match, otherwise the Hello is ignored: no neighbour ever appears.', state: [['R2', 'Down']] }]
      const two: SeqStep[] = [...hello, { from: 1, to: 0, label: 'Hello, seen 1.1.1.1', note: 'R2 lists R1 as a neighbour. Both now know that traffic passes in both directions.', state: [['R1', '2-Way'], ['R2', '2-Way']] }, { from: 0, to: 1, label: 'Database Description', note: 'They negotiate who leads and exchange tables of contents of their databases.', fields: [['MTU', '1500']], state: [['R1', 'ExStart'], ['R2', 'ExStart']] }]
      if (o.fault === 'mtu') return [...two, { from: 1, to: 1, label: 'MTU does not match', note: 'R2 has MTU 1400 and ignores the description. The neighbours stay in ExStart/Exchange, a typical picture of this fault.', state: [['R1', 'ExStart'], ['R2', 'Exchange']] }]
      return [...two, { from: 1, to: 0, label: 'Link State Request', note: 'R2 asks for the entries it lacks.', state: [['R1', 'Loading'], ['R2', 'Loading']] }, { from: 0, to: 1, label: 'Link State Update', note: 'The requested LSAs arrive and are confirmed by an acknowledgement.' }, { from: 0, to: 0, label: 'Full, run SPF', note: 'Both databases are identical. Each router now calculates the shortest paths from its own point of view.', state: [['R1', 'Full'], ['R2', 'Full']] }]
    },
  },
  bgp: {
    id: 'bgp', title: 'BGP: two providers exchange routes', actors: ['AS 64500', 'AS 64501', 'AS 64502'],
    options: [{ id: 'what', label: 'Show', values: [['normal', 'Normal announcement'], ['loop', 'Loop prevention'], ['down', 'Withdrawal']] }],
    build: (o) => [
      { from: 0, to: 1, label: 'TCP to port 179', note: 'BGP neighbours are configured by hand and use an ordinary TCP connection.' }, { from: 0, to: 1, label: 'OPEN', note: 'AS number, router ID and capabilities.', fields: [['My AS', '64500'], ['Hold time', '90 s']] },
      { from: 0, to: 1, label: 'UPDATE 203.0.113.0/24', note: 'AS 64500 announces its own prefix.', fields: [['Prefix', '203.0.113.0/24'], ['AS path', '64500'], ['Next hop', '192.0.2.1']] },
      { from: 1, to: 2, label: 'UPDATE 203.0.113.0/24', note: 'AS 64501 passes the route on and puts its own number in front.', fields: [['AS path', '64501 64500']] },
      ...(o.what === 'loop' ? [{ from: 2, to: 0, label: 'UPDATE 203.0.113.0/24', note: 'AS 64502 offers the route to AS 64500 over another link.', fields: [['AS path', '64502 64501 64500']] as [string, string][] }, { from: 0, to: 0, label: 'Own AS in the path', note: 'AS 64500 finds its own number and rejects the route. That is how BGP prevents loops.' }] : []),
      ...(o.what === 'down' ? [{ from: 0, to: 1, label: 'UPDATE: withdrawn', note: 'The prefix disappears at AS 64500.', fields: [['Withdrawn', '203.0.113.0/24']] as [string, string][] }, { from: 1, to: 2, label: 'UPDATE: withdrawn', note: 'The withdrawal spreads step by step. Until it has arrived everywhere, some traffic runs into a dead end.' }] : [])],
  },
  tls: {
    id: 'tls', title: 'TLS 1.3: proving identity, agreeing on keys', actors: ['Client', 'Server'],
    options: [{ id: 'cert', label: 'The certificate is', values: [['ok', 'Valid'], ['name', 'For another name'], ['old', 'Expired']] }],
    build: (o) => [
      { from: 0, to: 1, label: 'ClientHello', note: 'Offered cipher suites, a public key share and the desired server name.', fields: [['SNI', 'shop.example.test'], ['Key share', 'X25519']] },
      { from: 1, to: 0, label: 'ServerHello', note: 'With both key shares, each side calculates the same secret. Nobody in between can.', fields: [['Cipher', 'TLS_AES_128_GCM_SHA256'], ['Key share', 'X25519']] },
      { from: 1, to: 0, label: '{Certificate, signature}', note: 'Already encrypted. The signature proves that the server owns the private key.', fields: [['Name', o.cert === 'name' ? 'www.other.test' : 'shop.example.test'], ['Valid until', o.cert === 'old' ? 'last month' : 'in 60 days']] },
      ...(o.cert === 'ok' ? [{ from: 0, to: 1, label: '{Finished}', note: 'Name, period of validity and chain of trust are correct. Application data may follow after a single round trip.' }] : [{ from: 0, to: 1, label: 'Alert, connection closed', note: o.cert === 'name' ? 'The certificate was issued for another name. This may be a configuration error or an attacker: the client cannot tell and stops.' : 'The certificate has expired. The client stops and shows a warning.' }])],
  },
  wpa: {
    id: 'wpa', title: 'Wi-Fi: joining a protected network', actors: ['Laptop', 'Access point'],
    options: [{ id: 'key', label: 'Passphrase', values: [['ok', 'Correct'], ['bad', 'Wrong']] }],
    build: (o) => [
      { from: 1, to: 0, label: 'Beacon', note: 'About ten times a second the access point announces its network and its security settings.', fields: [['SSID', 'OFFICE'], ['Security', 'WPA2-Personal']] },
      { from: 0, to: 1, label: 'Authentication, Association', note: 'The laptop registers with the access point. No secret has been checked yet.' },
      { from: 1, to: 0, label: '1: ANonce', note: 'The four-way handshake begins. The access point sends a random number.' },
      { from: 0, to: 1, label: '2: SNonce + MIC', note: 'The laptop calculates the session key from passphrase, SSID, both random numbers and both MAC addresses, and signs with it. The passphrase itself is never sent.' },
      ...(o.key === 'bad' ? [{ from: 1, to: 1, label: 'MIC wrong', note: 'The access point calculates another value. The laptop is rejected and usually asks for the password again.' }] : [
        { from: 1, to: 0, label: '3: group key + MIC', note: 'The access point proves that it knows the passphrase too, and delivers the key for broadcasts.' }, { from: 0, to: 1, label: '4: Confirm', note: 'From now on all data is encrypted. Only now does DHCP begin.' }])],
  },
  dot1x: {
    id: 'dot1x', title: '802.1X: log in before the port opens', actors: ['Laptop (supplicant)', 'Switch (authenticator)', 'RADIUS server'],
    options: [{ id: 'user', label: 'Credentials', values: [['ok', 'Valid'], ['bad', 'Rejected']] }],
    build: (o) => [
      { from: 0, to: 1, label: 'EAPOL Start', note: 'The port is closed to everything except authentication.' }, { from: 1, to: 0, label: 'EAP identity request', note: '“Who are you?”' }, { from: 0, to: 1, label: 'EAP identity', note: 'The switch does not judge the answer; it only passes it on.' },
      { from: 1, to: 2, label: 'RADIUS Access-Request', note: 'EAP messages are packed into RADIUS over UDP 1812.' }, { from: 2, to: 0, label: 'EAP-TLS exchange', note: 'Server and client show each other certificates through the switch.' },
      ...(o.user === 'ok' ? [{ from: 2, to: 1, label: 'Access-Accept, VLAN 20', note: 'The server accepts and names the VLAN for this user.', state: [['Port', 'authorised'], ['VLAN', '20']] as [string, string][] }, { from: 1, to: 0, label: 'EAP Success', note: 'The port opens. DHCP follows.' }] : [{ from: 2, to: 1, label: 'Access-Reject', note: 'The port stays closed or is moved to a guest VLAN.', state: [['Port', 'unauthorised']] as [string, string][] }])],
  },
  relay: {
    id: 'relay', title: 'DHCP relay: one server for many subnets', actors: ['Client VLAN 20', 'Router 10.0.20.1', 'DHCP server 10.0.99.5'],
    options: [{ id: 'relay', label: 'Relay on the router', values: [['on', 'Configured'], ['off', 'Missing']] }],
    build: (o) => [{ from: 0, to: 1, label: 'DISCOVER (broadcast)', note: 'The broadcast ends at the router.', fields: [['Dst IP', '255.255.255.255']] },
      ...(o.relay === 'off' ? [{ from: 1, to: 1, label: 'Discarded', note: 'Routers do not forward broadcasts. The client receives no address, although the server is in perfect health.' }] : [
        { from: 1, to: 2, label: 'DISCOVER (unicast)', note: 'The router packs the request into a unicast and enters its own address in that subnet as giaddr.', fields: [['Dst IP', '10.0.99.5'], ['giaddr', '10.0.20.1']] as [string, string][] },
        { from: 2, to: 1, label: 'OFFER 10.0.20.57', note: 'From giaddr the server recognises which pool is meant.', fields: [['giaddr', '10.0.20.1']] as [string, string][] }, { from: 1, to: 0, label: 'OFFER', note: 'The router delivers the offer into the client’s subnet. REQUEST and ACK take the same way.' }])],
  },
  vpn: {
    id: 'vpn', title: 'IPsec: a tunnel between two sites', actors: ['PC 10.1.0.10', 'Gateway A 203.0.113.1', 'Gateway B 198.51.100.1', 'Server 10.2.0.20'],
    options: [{ id: 'psk', label: 'Parameters', values: [['ok', 'Match'], ['bad', 'Different pre-shared key']] }],
    build: (o) => [{ from: 0, to: 1, label: '10.1.0.10 → 10.2.0.20', note: 'An ordinary packet. The PC knows nothing about the tunnel.' }, { from: 1, to: 2, label: 'IKE_SA_INIT', note: 'UDP 500. Both gateways agree on algorithms and calculate a shared key.', fields: [['Proposal', 'AES-256-GCM, SHA-384, DH 20']] },
      ...(o.psk === 'bad' ? [{ from: 2, to: 1, label: 'AUTHENTICATION_FAILED', note: 'The keys differ. No tunnel is created and the packet is discarded.' }] : [{ from: 1, to: 2, label: 'IKE_AUTH', note: 'They prove their identity and define which networks may use the tunnel.', fields: [['Selectors', '10.1.0.0/24 ↔ 10.2.0.0/24']] as [string, string][] },
        { from: 1, to: 2, label: 'ESP (encrypted)', note: 'The whole original packet is encrypted and gets a new outer header.', fields: [['Outer', '203.0.113.1 → 198.51.100.1'], ['Inner', '10.1.0.10 → 10.2.0.20 (invisible)']] as [string, string][] }, { from: 2, to: 3, label: '10.1.0.10 → 10.2.0.20', note: 'Gateway B unpacks and delivers the original.' }])],
  },
  smtp: {
    id: 'smtp', title: 'E-mail: from sender to mailbox', actors: ['Mail program', 'Sender’s server', 'DNS', 'Recipient’s server'],
    options: [{ id: 'spf', label: 'The sending server is', values: [['ok', 'Listed in SPF'], ['bad', 'Not listed']] }],
    build: (o) => [{ from: 0, to: 1, label: 'Submission, TCP 587', note: 'The user logs in and hands over the message, protected by TLS.' }, { from: 1, to: 2, label: 'MX example.org?', note: 'Which server accepts mail for the recipient’s domain?' }, { from: 2, to: 1, label: 'mx1.example.org', note: 'The MX record with the lowest preference value comes first.' },
      { from: 1, to: 3, label: 'SMTP, TCP 25', note: 'Server to server: EHLO, MAIL FROM, RCPT TO, DATA.' }, { from: 3, to: 2, label: 'SPF, DKIM, DMARC?', note: 'The recipient checks whether this server may send for the domain.' },
      { from: 3, to: 1, label: o.spf === 'ok' ? '250 accepted' : '550 rejected', note: o.spf === 'ok' ? 'The message goes to the mailbox, where the recipient reads it with IMAP.' : 'The sender’s address is not authorised. Depending on the DMARC policy the message is rejected or marked as spam.' }],
  },
  quic: {
    id: 'quic', title: 'Secure connection: TCP with TLS, or QUIC', actors: ['Browser', 'Server :443'],
    options: [{ id: 'how', label: 'Transport', values: [['tcp', 'TCP with TLS 1.3'], ['quic', 'QUIC, first visit'], ['zero', 'QUIC, repeated visit (0-RTT)']] }],
    build: (o) => o.how === 'tcp' ? [
      { from: 0, to: 1, label: 'SYN', note: 'First round trip: TCP alone. Nothing is encrypted yet, and nothing has been requested.', fields: [['Transport', 'TCP 443']], state: [['Round trips so far', '0']] },
      { from: 1, to: 0, label: 'SYN, ACK', note: 'The connection is open. The server knows nothing about TLS or about the page.', state: [['Round trips so far', '1']] },
      { from: 0, to: 1, label: 'ACK, ClientHello', note: 'Second round trip: TLS 1.3 sends its key share together with the last step of TCP.' },
      { from: 1, to: 0, label: 'ServerHello, certificate, Finished', note: 'From here on both sides have keys.', state: [['Round trips so far', '2']] },
      { from: 0, to: 1, label: 'Finished, GET /', note: 'The request leaves after two round trips.' },
      { from: 1, to: 0, label: '200 OK', note: 'The first byte of the page arrives after three round trips.', state: [['Round trips so far', '3']] }]
      : o.how === 'quic' ? [
        { from: 0, to: 1, label: 'Initial: ClientHello', note: 'The first UDP datagram already contains the TLS key share. It is padded to at least 1200 bytes, among other things so that QUIC is of little use for amplification.', fields: [['Transport', 'UDP 443'], ['Connection ID', '8b1f…']], state: [['Round trips so far', '0']] },
        { from: 1, to: 0, label: 'Initial, Handshake: ServerHello, certificate', note: 'Transport and encryption are agreed in the same round trip.', state: [['Round trips so far', '1']] },
        { from: 0, to: 1, label: 'Finished, GET /', note: 'The request leaves after only one round trip.' },
        { from: 1, to: 0, label: '200 OK', note: 'The first byte of the page arrives after two round trips, one less than with TCP and TLS 1.3.', state: [['Round trips so far', '2']] }]
        : [{ from: 0, to: 1, label: 'Initial: ClientHello + 0-RTT: GET /', note: 'The browser still has a ticket from its last visit and sends the request at once, encrypted with a key from back then.', fields: [['Transport', 'UDP 443']], state: [['Round trips so far', '0']] },
          { from: 1, to: 0, label: 'ServerHello, 200 OK', note: 'The page arrives after a single round trip. The price: an attacker could send a copy of this first datagram again. So servers accept only requests in it that change nothing.', state: [['Round trips so far', '1']] }],
  },
  hol: {
    id: 'hol', title: 'One lost packet, three files', actors: ['Server', 'Browser (transport)', 'Browser (page)'],
    options: [{ id: 'over', label: 'The files travel over', values: [['tcp', 'One TCP connection (HTTP/2)'], ['quic', 'One QUIC connection (HTTP/3)']] }],
    build: (o) => {
      const tcp = o.over === 'tcp'
      return [
        { from: 0, to: 1, label: 'Part of the style sheet', lost: true, note: 'This packet is lost on the way.' },
        { from: 0, to: 1, label: 'Part of the picture', note: 'The packet with the picture arrives undamaged.' },
        ...(tcp ? [{ from: 1, to: 1, label: 'Wait', note: 'TCP promises one stream in the right order. It knows nothing about files, only that bytes are missing before these. So the finished picture stays in the buffer.', state: [['In the buffer', 'picture']] as [string, string][] }] : [{ from: 1, to: 2, label: 'Picture', note: 'In QUIC every file is a stream of its own with its own order. The picture is complete, so the page gets it at once.' }]),
        { from: 0, to: 1, label: 'Part of the script', note: 'The packet with the script arrives undamaged as well.' },
        ...(tcp ? [{ from: 1, to: 1, label: 'Wait', note: 'It waits too, although nothing is missing from it.', state: [['In the buffer', 'picture, script']] as [string, string][] }] : [{ from: 1, to: 2, label: 'Script', note: 'The script is passed on as well.' }]),
        { from: 1, to: 0, label: 'Something is missing', note: 'The receiver reports the gap, and the sender repeats only what is missing.' },
        { from: 0, to: 1, label: 'Style sheet, repeated', note: 'One round trip later the gap is closed.' },
        { from: 1, to: 2, label: tcp ? 'Style sheet, picture, script' : 'Style sheet', note: tcp ? 'Only now does the page receive all three. One lost packet has held up everything.' : 'Only the file that was affected is late.' }]
    },
  },
  tcpend: {
    id: 'tcpend', title: 'TCP: when a connection dies', actors: ['Client', 'Firewall', 'Server'],
    options: [{ id: 'why', label: 'What happens', values: [['crash', 'The program crashes'], ['restart', 'The server restarts'], ['idle', 'The firewall forgets the connection'], ['alive', 'The same, with keepalives']] }],
    build: (o) => {
      const on: SeqStep = { from: 0, to: 2, label: 'Data', note: 'An established connection. Both ends hold its state, and so does the firewall.', state: [['Client', 'ESTABLISHED'], ['Server', 'ESTABLISHED']] }
      if (o.why === 'crash') return [on, { from: 2, to: 2, label: 'Program ends', note: 'The program crashes. The operating system is still running and cleans up after it.' }, { from: 2, to: 0, label: 'FIN or RST', note: 'The client hears about it at once: with FIN if everything had been read, with RST if unread data was left over.', state: [['Client', 'informed'], ['Server', 'CLOSED']] }]
      if (o.why === 'restart') return [on, { from: 2, to: 2, label: 'Power failure', note: 'The whole server disappears. Nobody can send a FIN any more.', state: [['Client', 'ESTABLISHED'], ['Server', '–']] }, { from: 0, to: 0, label: 'Silence', note: 'The client notices nothing. A TCP connection without traffic sends nothing, so nothing can be missing.' }, { from: 0, to: 2, label: 'Data', note: 'Minutes later the client sends again. The server is back, but no longer knows this connection.' }, { from: 2, to: 0, label: 'RST', note: '“I know nothing of this connection.” The user reads “Connection reset by peer”.', state: [['Client', 'CLOSED'], ['Server', 'CLOSED']] }]
      if (o.why === 'idle') return [on, { from: 1, to: 1, label: 'Entry deleted', note: 'Nobody has sent anything for an hour. The firewall deletes the entry to save memory and tells no one.', state: [['Client', 'ESTABLISHED'], ['Firewall', 'no entry'], ['Server', 'ESTABLISHED']] }, { from: 0, to: 1, label: 'Data', lost: true, note: 'The next packet belongs to no known connection and is discarded silently.' }, { from: 0, to: 1, label: 'Data, repeated', lost: true, note: 'TCP repeats with growing pauses. The program hangs, often for many minutes, before it reports a timeout.' }]
      return [on, { from: 0, to: 2, label: 'Keepalive', note: 'After a quiet period the client sends a probe without new data. Its sequence number is one less than the next one, so the server has to answer.', fields: [['Len', '0']] }, { from: 2, to: 0, label: 'ACK', note: 'The server is alive, and the firewall has seen traffic: its clock starts again.', state: [['Firewall', 'entry renewed']] }, { from: 0, to: 2, label: 'Data', note: 'An hour later the connection still works. The interval must be shorter than the shortest idle limit on the way.' }]
    },
  },
  mpls: {
    id: 'mpls', title: 'MPLS: one packet, two labels', actors: ['CE 1', 'PE1', 'P1', 'P2', 'PE2', 'CE 2'],
    options: [{ id: 'php', label: 'The outer label is removed', values: [['yes', 'by P2, the last but one'], ['no', 'by PE2 itself']] }],
    build: (o) => [
      { from: 0, to: 1, label: 'IP 10.5.0.7 → 10.6.0.9', note: 'An ordinary packet. The customer’s router knows nothing of MPLS.', fields: [['Labels', 'none']] },
      { from: 1, to: 2, label: '[17] [301] IP', note: 'PE1 finds the destination in the customer’s own table. It puts on the inner label 301 for the customer and the outer label 17 for the way to PE2.', fields: [['Outer', '17'], ['Inner', '301']], state: [['PE1', 'push 301, push 17']] },
      { from: 2, to: 3, label: '[42] [301] IP', note: 'P1 reads only the outer label and exchanges it. It has no route to 10.6.0.0.', fields: [['Outer', '42'], ['Inner', '301']], state: [['P1', 'swap 17 → 42']] },
      ...(o.php === 'yes' ? [{ from: 3, to: 4, label: '[301] IP', note: 'P2 already removes the outer label. So PE2 needs only one lookup.', fields: [['Outer', 'removed'], ['Inner', '301']] as [string, string][], state: [['P2', 'pop 42']] as [string, string][] }] : [{ from: 3, to: 4, label: '[55] [301] IP', note: 'P2 exchanges the label as well. PE2 has to look twice: once for itself, once for the customer.', fields: [['Outer', '55'], ['Inner', '301']] as [string, string][], state: [['P2', 'swap 42 → 55']] as [string, string][] }]),
      { from: 4, to: 5, label: 'IP 10.5.0.7 → 10.6.0.9', note: 'The inner label says which customer it is. PE2 removes it and delivers an ordinary packet.', fields: [['Labels', 'none']], state: [['PE2', 'pop 301']] }],
  },
  evpn: {
    id: 'evpn', title: 'EVPN: a machine moves', actors: ['VM', 'Leaf 2', 'Leaf 9', 'Other leaves'],
    options: [{ id: 'by', label: 'Addresses are learned', values: [['evpn', 'by EVPN'], ['flood', 'from the traffic only']] }],
    build: (o) => {
      const ev = o.by === 'evpn'
      return [
        { from: 0, to: 1, label: 'First frame', note: 'The machine runs behind leaf 2. The leaf learns its MAC address at the port, like any switch.', state: [['Leaf 2', 'MAC at port 7']] },
        ...(ev ? [{ from: 1, to: 3, label: 'BGP: type 2, sequence 0', note: 'Leaf 2 tells all others: this MAC and IP are with me. They know it before the first packet.', fields: [['MAC', '02:00:00:00:00:0a'], ['IP', '10.1.10.5'], ['Next hop', '10.255.0.2']] as [string, string][], state: [['Other leaves', 'MAC behind leaf 2']] as [string, string][] }] : [{ from: 1, to: 3, label: 'Frame to all leaves', note: 'Nobody has announced anything. The others learn from the first frame that reaches them.', state: [['Other leaves', 'MAC behind leaf 2']] as [string, string][] }]),
        { from: 0, to: 2, label: 'The VM moves and sends', note: 'The machine has been moved to another rack and keeps its addresses. Now leaf 9 sees it at its own port.', state: [['Leaf 9', 'MAC at port 3']] },
        ...(ev ? [{ from: 2, to: 3, label: 'BGP: type 2, sequence 1', note: 'Leaf 9 announces the same address with a higher number. The higher number wins.', fields: [['Next hop', '10.255.0.9'], ['Sequence', '1']] as [string, string][], state: [['Other leaves', 'MAC behind leaf 9']] as [string, string][] }, { from: 2, to: 1, label: 'Withdraw', note: 'Leaf 2 sees the newer announcement and withdraws its own. The change is complete in well under a second.', state: [['Leaf 2', 'MAC behind leaf 9']] as [string, string][] }, { from: 3, to: 2, label: 'Data to the VM', note: 'Everyone sends to the right place.' }]
          : [{ from: 3, to: 1, label: 'Data to the VM', lost: true, note: 'The others still believe the old place. Leaf 2 no longer has the machine, and the data is lost.' }, { from: 0, to: 3, label: 'Gratuitous ARP', note: 'Only when the machine itself sends something to everyone, or the old entry expires after minutes, do the others learn the new place.', state: [['Other leaves', 'MAC behind leaf 9']] as [string, string][] }])]
    },
  },
  netconf: {
    id: 'netconf', title: 'NETCONF: change with a safety net', actors: ['Script', 'Router'],
    options: [{ id: 'ok', label: 'After the change the script', values: [['yes', 'still reaches the router'], ['no', 'has locked itself out']] }],
    build: (o) => [
      { from: 0, to: 1, label: '<hello>', note: 'Over SSH on port 830 both sides list what they can do.', fields: [['Capabilities', 'candidate, confirmed-commit, validate']] },
      { from: 0, to: 1, label: '<lock> candidate', note: 'Nobody else may change the draft now.', state: [['Draft', 'locked'], ['Running', 'old']] },
      { from: 0, to: 1, label: '<edit-config> candidate', note: 'The change goes into a draft. The router works on as before.', state: [['Draft', 'new'], ['Running', 'old']] },
      { from: 0, to: 1, label: '<validate>', note: 'The router checks the draft as a whole: types, references, missing parts.' },
      { from: 0, to: 1, label: '<commit> confirmed, 120 s', note: 'The draft becomes active, all at once. At the same time a clock starts.', state: [['Running', 'new'], ['Clock', '120 s']] },
      ...(o.ok === 'yes' ? [{ from: 0, to: 1, label: '<get> neighbours', note: 'The script opens the connection again and compares: as many neighbours as before.' }, { from: 0, to: 1, label: '<commit>', note: 'The confirmation stops the clock. The change is permanent.', state: [['Running', 'new'], ['Clock', 'stopped']] as [string, string][] }, { from: 0, to: 1, label: '<unlock>', note: 'The draft is free for others.' }]
        : [{ from: 0, to: 1, label: '<get> neighbours', lost: true, note: 'No answer. The change has cut off the script’s own way.' }, { from: 1, to: 1, label: 'Clock at zero', note: 'Nobody has confirmed. The router returns to the old configuration by itself.', state: [['Running', 'old'], ['Clock', 'expired']] as [string, string][] }, { from: 0, to: 1, label: '<get> neighbours', note: 'Two minutes later everything is as before. Nobody had to drive there.' }])],
  },
  container: {
    id: 'container', title: 'From one container to another', actors: ['web', 'Bridge, DNS', 'db'],
    options: [{ id: 'net', label: 'The containers are', values: [['same', 'in the same network of their own'], ['diff', 'in different networks'], ['def', 'both in the default network']] }, { id: 'host', label: 'The program calls', values: [['name', 'db:5432'], ['local', 'localhost:5432']] }],
    build: (o) => {
      if (o.host === 'local') return [{ from: 0, to: 0, label: 'SYN to 127.0.0.1:5432', note: 'In a container, localhost is the container itself. The packet does not leave it.' }, { from: 0, to: 0, label: 'RST', note: 'Nobody listens on port 5432 in the container web. The program reports “connection refused”.' }]
      const ask = { from: 0, to: 1, label: 'Address of db?', note: 'The program asks the name server that Docker puts into every container: 127.0.0.11.' }
      if (o.net !== 'same') return [ask, { from: 1, to: 0, label: 'Name not found', note: o.net === 'def' ? 'In the default network “bridge”, Docker does not resolve container names.' : 'The name server only knows containers that share a network with the one that asks.' }]
      return [ask, { from: 1, to: 0, label: '172.18.0.3', note: 'Both are in the same network, so the name is known.' }, { from: 0, to: 2, label: 'SYN to 172.18.0.3:5432', note: 'Through the veth pair to the bridge and through the next pair into the other container. Like two PCs on one switch.' }, { from: 2, to: 0, label: 'SYN, ACK', note: 'The database listens on 0.0.0.0:5432. No published port was necessary.' }]
    },
  },
}
