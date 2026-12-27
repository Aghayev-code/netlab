import type { Lab } from '../shared/labs.ts'
import { net } from '../shared/sim/build.ts'

/** Labs of modules 5 to 21. Every one has a reference solution in tests/solutions.ts. */
export const MORE_LABS: Lab[] = [
  {
    id: 'mtu-hunt', title: 'The switch left at 1500', minutes: 16, quietFeedback: true,
    scenario: 'A storage network was converted to jumbo frames last night. Both servers and all switches were to be set to an MTU of 9000. Since then backups start and freeze. A normal ping between HOST1 and STORAGE works.',
    objectives: ['Prove an MTU fault with ping and the DF bit', 'Narrow down the section', 'Correct only what is wrong'],
    start: net()
      .add('server', 'HOST1', 70, 220, { ip: '10.77.0.11/24', ports: { eth0: { mtu: 9000 } } })
      .add('switch', 'SW1', 220, 220, { ports: { 'fa0/1': { mtu: 9000 }, 'fa0/2': { mtu: 9000 }, 'fa0/3': { mtu: 9000 } } })
      .add('switch', 'SW2', 400, 220, { ports: { 'fa0/1': { mtu: 9000 } } })
      .add('switch', 'SW3', 580, 220, { ports: { 'fa0/1': { mtu: 9000 }, 'fa0/2': { mtu: 9000 }, 'fa0/3': { mtu: 9000 } } })
      .add('server', 'STORAGE', 730, 220, { ip: '10.77.0.50/24', ports: { eth0: { mtu: 9000 } } })
      .add('server', 'TEST1', 220, 370, { ip: '10.77.0.21/24', ports: { eth0: { mtu: 9000 } } }).add('server', 'TEST3', 580, 370, { ip: '10.77.0.23/24', ports: { eth0: { mtu: 9000 } } })
      .wire('HOST1 SW1:fa0/1', 'SW1:fa0/2 SW2:fa0/1', 'SW2:fa0/2 SW3:fa0/1', 'SW3:fa0/2 STORAGE', 'TEST1 SW1:fa0/3', 'TEST3 SW3:fa0/3').done(),
    palette: [], locked: ['HOST1', 'STORAGE', 'TEST1', 'TEST3'], tools: ['Terminal', 'Device settings', 'Packet view'],
    tasks: [
      { id: 't1', text: 'Send a 9000-byte packet with “don’t fragment” from HOST1 to STORAGE (10.77.0.50).', hint: 'On Linux: ping -M do -s 8972 10.77.0.50', checks: [{ is: 'ran', dev: 'HOST1', cmd: '^ping .*-s\\s*8972' }] },
      { id: 't2', text: 'Test HOST1 → TEST1 and TEST3 → STORAGE in the same way. What do the results prove?', options: ['The fault lies between SW1 and SW3', 'HOST1 has the wrong MTU', 'STORAGE has the wrong MTU', 'The IP addresses overlap'], checks: [{ is: 'choice', answer: 'The fault lies between SW1 and SW3' }], explain: 'Large packets pass within SW1 and within SW3. Only the way across the middle fails.' },
      { id: 't3', text: 'A 9000-byte packet passes from HOST1 to STORAGE and back.', hint: 'Compare the MTU column of all switch ports on the path.', checks: [{ is: 'pingSize', from: 'HOST1', to: 'STORAGE', size: 9000 }, { is: 'pingSize', from: 'STORAGE', to: 'HOST1', size: 9000 }] },
    ],
    debrief: 'A single port left at 1500 bytes stops every large frame, and a switch reports nothing. The proof came from pings of different sizes, the location from testing sections. Note that only the direction in which the large frame enters this port is affected, which is why you always test both ways.',
  },
  {
    id: 'pool-overlap', title: 'Static addresses in the pool', minutes: 16,
    scenario: 'In a tax office two employees lose their connection at random. The DHCP server SRV1 distributes 10.44.0.10 to 10.44.0.60. The printer and the scanner were set up by hand years ago, and nobody wrote down their addresses. The rule for the new plan: static devices below .50, DHCP pool from .100 to .199.',
    objectives: ['Find conflicts between leases and static addresses', 'Separate the static range and the pool', 'Verify every client'],
    start: net().add('pc', 'ANNA', 110, 90, { dhcp: true }).add('pc', 'BORIS', 110, 220, { dhcp: true }).add('pc', 'CLARA', 110, 350, { dhcp: true }).add('switch', 'SW1', 370, 220)
      .add('server', 'PRINTER', 620, 90, { ip: '10.44.0.10/24', services: { http: true } }).add('server', 'SCANNER', 620, 220, { ip: '10.44.0.12/24' }).add('server', 'SRV1', 620, 350, { ip: '10.44.0.5/24', services: { ssh: true, dhcp: { start: '10.44.0.10', end: '10.44.0.60', prefix: 24, dns: '10.44.0.5' } } })
      .wire('ANNA SW1', 'BORIS SW1', 'CLARA SW1', 'PRINTER SW1', 'SCANNER SW1', 'SRV1 SW1').done(),
    palette: [], locked: ['PRINTER', 'SCANNER'], tools: ['Terminal', 'Device settings'],
    tasks: [
      { id: 't1', text: 'Read the addresses of all three clients with ipconfig.', checks: ['ANNA', 'BORIS', 'CLARA'].map((dev) => ({ is: 'ran' as const, dev, cmd: '^ipconfig' })) },
      { id: 't2', text: 'Which clients share an address with another device?', options: ['ANNA with the printer, CLARA with the scanner', 'BORIS with the server', 'All three with the printer', 'None'], checks: [{ is: 'choice', answer: 'ANNA with the printer, CLARA with the scanner' }], explain: 'The pool begins at .10, exactly where the printer lives. The scanner sits on .12, the third address handed out.' },
      { id: 't3', text: 'Move the pool to 10.44.0.100 – 10.44.0.199.', checks: ['ANNA', 'BORIS', 'CLARA'].map((dev) => ({ is: 'leased' as const, dev, cidr: '10.44.0.96/27' })) },
      { id: 't4', text: 'No address is used twice, and every client reaches the printer page and the scanner.', checks: [{ is: 'uniqueIps' }, { is: 'http', from: 'ANNA', target: 'PRINTER' }, { is: 'http', from: 'CLARA', target: 'PRINTER' }, { is: 'ping', from: 'BORIS', to: 'SCANNER' }, { is: 'ping', from: 'CLARA', to: 'SCANNER' }] },
    ],
    debrief: 'Static addresses inside a pool are a conflict waiting for its day. The repair was one change on the server, because the clients obtain their addresses automatically. In practice you would now also turn printer and scanner into reservations and enter both in the register.',
  },
  {
    id: 'address-from-plan', title: 'Address a network from a plan', minutes: 22,
    scenario: 'The written plan for a new branch: office LAN 10.81.10.0/24, server LAN 10.81.30.0/26, transit link between R1 and R2 10.255.0.4/30. Gateways take the first usable address of their LAN, R1 the lower address of the link. Hosts: PC1 takes .50 in the office, SRV1 takes the last usable address of the server LAN.',
    objectives: ['Turn a plan into interface addresses', 'Calculate the last host of a /26', 'Complete the path with routes'],
    start: net().add('pc', 'PC1', 90, 220).add('router', 'R1', 290, 220).add('router', 'R2', 510, 220).add('server', 'SRV1', 710, 220, { services: { http: true } }).wire('PC1 R1:g0/0', 'R1:g0/1 R2:g0/1', 'R2:g0/0 SRV1').done(),
    palette: [], locked: [], tools: ['Device settings', 'Terminal', 'Subnet visualiser'],
    tasks: [
      { id: 't1', text: 'Address the office LAN: R1 g0/0 and PC1, including its gateway.', checks: [{ is: 'addressIn', dev: 'R1', cidr: '10.81.10.0/24' }, { is: 'addressIn', dev: 'PC1', cidr: '10.81.10.0/24' }, { is: 'pingIp', from: 'PC1', ip: '10.81.10.1' }] },
      { id: 't2', text: 'Address the link between R1 (lower address) and R2.', hint: 'The block of four starts at .4; the first and the last address are not usable.', checks: [{ is: 'addressIn', dev: 'R1', cidr: '10.255.0.4/30' }, { is: 'addressIn', dev: 'R2', cidr: '10.255.0.4/30' }, { is: 'pingIp', from: 'R2', ip: '10.255.0.5' }] },
      { id: 't3', text: 'Address the server LAN: R2 g0/0 and SRV1, including its gateway.', hint: 'A /26 has 64 addresses: 0 to 63.', checks: [{ is: 'addressIn', dev: 'SRV1', cidr: '10.81.30.0/26' }, { is: 'pingIp', from: 'SRV1', ip: '10.81.30.1' }, { is: 'pingIp', from: 'R2', ip: '10.81.30.62' }] },
      { id: 't4', text: 'PC1 opens the web page on SRV1, and SRV1 can ping PC1.', hint: 'Both routers need a route to the LAN behind the other one.', checks: [{ is: 'http', from: 'PC1', target: 'SRV1' }, { is: 'ping', from: 'SRV1', to: 'PC1' }] },
    ],
    debrief: 'Conventions such as “gateway takes the first address” turned a short text into a complete configuration without a single question. That is what a good address plan achieves.',
  },
  {
    id: 'six-faults', title: 'Six hosts, six faults', minutes: 24, quietFeedback: true,
    scenario: 'After an office move nothing is as it was. The office uses 10.1.5.0/24 with gateway 10.1.5.1; the server APP (10.1.7.9) is in the neighbouring subnet. DNS server is 10.1.7.9 as well (app.corp.test). Only HOST7 works perfectly: leave it as it is, and use it for comparison.',
    objectives: ['Compare with a working neighbour', 'Tell mask, gateway, address and DNS faults apart', 'Repair without collateral damage'],
    start: net()
      .add('pc', 'HOST1', 60, 60, { ip: '10.1.5.11/24', gateway: '10.1.5.2', dns: '10.1.7.9' }).add('pc', 'HOST2', 60, 180, { ip: '10.1.5.12/16', gateway: '10.1.5.1', dns: '10.1.7.9' }).add('pc', 'HOST3', 60, 300, { ip: '10.1.6.13/24', gateway: '10.1.5.1', dns: '10.1.7.9' })
      .add('pc', 'HOST4', 200, 400, { ip: '10.1.5.200/25', gateway: '10.1.5.1', dns: '10.1.7.9' }).add('pc', 'HOST5', 340, 400, { ip: '10.1.5.17/24', gateway: '10.1.5.1', dns: '10.1.7.9' }).add('pc', 'HOST6', 340, 40, { ip: '10.1.5.16/24', gateway: '10.1.5.1', dns: '10.1.7.99' })
      .add('pc', 'HOST7', 200, 40, { ip: '10.1.5.17/24', gateway: '10.1.5.1', dns: '10.1.7.9' }).add('switch', 'SW1', 270, 220).add('router', 'R1', 480, 220, { ips: { 'g0/0': '10.1.5.1/24', 'g0/1': '10.1.7.1/24' } }).add('server', 'APP', 680, 220, { ip: '10.1.7.9/24', gateway: '10.1.7.1', services: { http: true, dns: { 'app.corp.test': '10.1.7.9' } } })
      .wire('HOST1 SW1', 'HOST2 SW1', 'HOST3 SW1', 'HOST4 SW1', 'HOST5 SW1', 'HOST6 SW1', 'HOST7 SW1', 'SW1 R1:g0/0', 'R1:g0/1 APP').done(),
    palette: [], locked: ['HOST7', 'R1', 'APP'], tools: ['Terminal', 'Device settings'],
    tasks: [
      { id: 't1', text: 'HOST1 reaches http://app.corp.test.', checks: [{ is: 'http', from: 'HOST1', target: 'app.corp.test' }] },
      { id: 't2', text: 'HOST2 reaches it too, and has the correct prefix.', checks: [{ is: 'http', from: 'HOST2', target: 'app.corp.test' }, { is: 'addressIn', dev: 'HOST2', cidr: '10.1.5.0/24' }] },
      { id: 't3', text: 'HOST3 reaches it too.', checks: [{ is: 'http', from: 'HOST3', target: 'app.corp.test' }, { is: 'addressIn', dev: 'HOST3', cidr: '10.1.5.0/24' }] },
      { id: 't4', text: 'HOST4 reaches it too.', checks: [{ is: 'http', from: 'HOST4', target: 'app.corp.test' }, { is: 'addressIn', dev: 'HOST4', cidr: '10.1.5.0/24' }] },
      { id: 't5', text: 'HOST5 reaches it, without disturbing HOST7.', checks: [{ is: 'http', from: 'HOST5', target: 'app.corp.test' }, { is: 'uniqueIps' }, { is: 'http', from: 'HOST7', target: 'app.corp.test' }] },
      { id: 't6', text: 'HOST6 reaches it too.', checks: [{ is: 'http', from: 'HOST6', target: 'app.corp.test' }] },
    ],
    debrief: 'Wrong gateway, mask too short, wrong network, mask too long, duplicate address, wrong DNS server: six mistakes, each of them one digit. The comparison with a working neighbour revealed every one of them faster than any theory.',
  },
  {
    id: 'vlsm-build', title: 'One /23 for the whole company', minutes: 26,
    scenario: 'A company receives 10.30.0.0/23 and nothing else. Headquarters (HQ) needs room for 200 hosts, branch East for 100, branch West for 50. Each link from HQ to a branch gets a /30 from the block 10.30.1.224/27. Assign the LANs from the beginning of the block, largest first. Hosts and routers are cabled; no address is set.',
    objectives: ['Create a VLSM plan', 'Reserve transit networks', 'Implement the plan and prove it'],
    start: net().add('pc', 'HQ1', 80, 100).add('router', 'R-HQ', 280, 100).add('router', 'R-EAST', 520, 60).add('pc', 'EAST1', 720, 60).add('router', 'R-WEST', 280, 330).add('pc', 'WEST1', 520, 330)
      .wire('HQ1 R-HQ:g0/0', 'R-HQ:g0/1 R-EAST:g0/1', 'R-HQ:g0/2 R-WEST:g0/1', 'R-EAST:g0/0 EAST1', 'R-WEST:g0/0 WEST1').done(),
    palette: [], locked: [], tools: ['VLSM planner', 'Device settings', 'Terminal'],
    tasks: [
      { id: 't1', text: 'Address the LAN of headquarters: R-HQ g0/0 and HQ1.', hint: '200 hosts need a /24; the largest subnet comes first.', checks: [{ is: 'addressIn', dev: 'HQ1', cidr: '10.30.0.0/24' }, { is: 'addressIn', dev: 'R-HQ', cidr: '10.30.0.0/24' }] },
      { id: 't2', text: 'Address the LAN of branch East.', checks: [{ is: 'addressIn', dev: 'EAST1', cidr: '10.30.1.0/25' }, { is: 'addressIn', dev: 'R-EAST', cidr: '10.30.1.0/25' }] },
      { id: 't3', text: 'Address the LAN of branch West.', checks: [{ is: 'addressIn', dev: 'WEST1', cidr: '10.30.1.128/26' }, { is: 'addressIn', dev: 'R-WEST', cidr: '10.30.1.128/26' }] },
      { id: 't4', text: 'Use the first /30 of the transit block for HQ–East and the second for HQ–West.', checks: [{ is: 'addressIn', dev: 'R-EAST', cidr: '10.30.1.224/30' }, { is: 'addressIn', dev: 'R-HQ', cidr: '10.30.1.224/30' }, { is: 'addressIn', dev: 'R-WEST', cidr: '10.30.1.228/30' }, { is: 'addressIn', dev: 'R-HQ', cidr: '10.30.1.228/30' }, { is: 'uniqueIps' }] },
      { id: 't5', text: 'All three LANs reach each other.', hint: 'The branches manage with a single default route each.', checks: [{ is: 'ping', from: 'HQ1', to: 'EAST1' }, { is: 'ping', from: 'HQ1', to: 'WEST1' }, { is: 'ping', from: 'EAST1', to: 'WEST1' }] },
    ],
    debrief: '/24, /25, /26 and two /30 from a single /23, and 10.30.1.192 to .223 is still free for growth. The branches needed only one default route, headquarters one route per branch: the plan keeps the tables small.',
  },
  {
    id: 'prefix-hunt', title: 'Three wrong prefixes', minutes: 20, quietFeedback: true,
    scenario: 'The subnet 10.7.0.0/23 was enlarged from /24 last weekend: gateway R1 is 10.7.0.1/23. Since then there have been complaints. Everybody should reach everybody, and the server ARCHIVE behind R1. Three devices still have a wrong prefix. R1 filters nothing, so some connections work by a detour and hide the fault.',
    objectives: ['Recognise a wrong prefix from symptoms', 'Read the configuration of hosts systematically', 'Correct exactly the wrong ones'],
    start: net()
      .add('pc', 'PC1', 60, 80, { ip: '10.7.0.20/23', gateway: '10.7.0.1' }).add('pc', 'PC2', 60, 220, { ip: '10.7.0.60/24', gateway: '10.7.0.1' }).add('pc', 'PC3', 60, 360, { ip: '10.7.1.30/23', gateway: '10.7.0.1' }).add('pc', 'PC4', 220, 400, { ip: '10.7.1.90/24', gateway: '10.7.0.1' }).add('pc', 'PC5', 380, 400, { ip: '10.7.1.140/23', gateway: '10.7.0.1' })
      .add('server', 'FILES', 220, 40, { ip: '10.7.0.10/25', gateway: '10.7.0.1', services: { http: true } }).add('server', 'PRINT', 380, 40, { ip: '10.7.1.10/23', gateway: '10.7.0.1' }).add('switch', 'SW1', 270, 220).add('router', 'R1', 480, 220, { ips: { 'g0/0': '10.7.0.1/23', 'g0/1': '10.7.8.1/24' } }).add('server', 'ARCHIVE', 690, 220, { ip: '10.7.8.10/24', gateway: '10.7.8.1' })
      .wire('PC1 SW1', 'PC2 SW1', 'PC3 SW1', 'PC4 SW1', 'PC5 SW1', 'FILES SW1', 'PRINT SW1', 'SW1 R1:g0/0', 'R1:g0/1 ARCHIVE').done(),
    palette: [], locked: ['R1', 'PC1', 'PC3', 'PC5', 'PRINT', 'ARCHIVE'], tools: ['Terminal', 'Device settings', 'Packet view'],
    tasks: [
      { id: 't1', text: 'Trace the path from PC2 to PC3 (tracert 10.7.1.30).', checks: [{ is: 'ran', dev: 'PC2', cmd: '^tracert\\s+10\\.7\\.1\\.30' }] },
      { id: 't2', text: 'What does the additional hop 10.7.0.1 prove?', options: ['PC2 considers PC3 remote: its prefix is too long', 'PC3 has the wrong gateway', 'R1 has a wrong route', 'The switch uses VLANs'], checks: [{ is: 'choice', answer: 'PC2 considers PC3 remote: its prefix is too long' }], explain: 'Two hosts of the same subnet should reach each other directly. A detour through the router shows that the sender sees a smaller subnet.' },
      { id: 't3', text: 'PC2 uses the right prefix.', checks: [{ is: 'addressIn', dev: 'PC2', cidr: '10.7.0.0/23' }, { is: 'path', from: 'PC2', to: 'PC3', via: [] }] },
      { id: 't4', text: 'PC4 reaches ARCHIVE and has the right prefix.', checks: [{ is: 'ping', from: 'PC4', to: 'ARCHIVE' }, { is: 'addressIn', dev: 'PC4', cidr: '10.7.0.0/23' }] },
      { id: 't5', text: 'The remaining wrong device is repaired as well.', hint: 'Servers belong to the subnet too. On Linux: ip addr', checks: [{ is: 'addressIn', dev: 'FILES', cidr: '10.7.0.0/23' }, { is: 'path', from: 'FILES', to: 'PC3', via: [] }] },
    ],
    debrief: 'Only PC4 really failed, because its gateway lay outside its own view. The other two faults were hidden by a detour through the router. traceroute between two neighbours is the quickest test: more than zero routers in between means that somebody has the wrong mask.',
  },
  {
    id: 'storm-stop', title: 'Stop the storm', minutes: 22, quietFeedback: true,
    scenario: 'Monday, 8:05: nothing works any more in three buildings. The switches CORE, BLDG-A, BLDG-B and BLDG-C run without Spanning Tree. The link BLDG-A – BLDG-B was laid at the weekend as an additional safeguard. In the conference room, somebody has connected the small unmanaged switch DESK twice. It does not support Spanning Tree and cannot be configured.',
    objectives: ['Recognise loops from the topology and from frames that return', 'Cut only as much as necessary', 'Make redundancy safe with Spanning Tree'],
    start: net().add('switch', 'CORE', 380, 90).add('switch', 'BLDG-A', 140, 230).add('switch', 'BLDG-B', 380, 260).add('switch', 'BLDG-C', 630, 230).add('switch', 'DESK', 510, 390)
      .add('pc', 'ANA', 50, 370, { ip: '10.9.0.11/24' }).add('pc', 'BEN', 280, 390, { ip: '10.9.0.12/24' }).add('pc', 'CIM', 740, 370, { ip: '10.9.0.13/24' }).add('pc', 'GUEST', 640, 460, { ip: '10.9.0.14/24' }).add('server', 'SRV1', 600, 60, { ip: '10.9.0.5/24', services: { http: true } })
      .wire('CORE BLDG-A', 'CORE BLDG-B', 'CORE BLDG-C', 'BLDG-A BLDG-B', 'BLDG-B DESK', 'BLDG-C DESK', 'BLDG-A ANA', 'BLDG-B BEN', 'BLDG-C CIM', 'DESK GUEST', 'CORE SRV1').done(),
    palette: [], locked: ['DESK', 'SRV1', 'ANA', 'BEN', 'CIM', 'GUEST'], tools: ['Packet view', 'Terminal', 'Device settings'],
    tasks: [
      { id: 't1', text: 'Send a ping from ANA to 10.9.0.5 and look at the hops.', checks: [{ is: 'ran', dev: 'ANA', cmd: '^ping\\s+10\\.9\\.0\\.5' }] },
      { id: 't2', text: 'How many independent loops does the network contain?', options: ['One', 'Two', 'Three', 'None'], checks: [{ is: 'choice', answer: 'Two' }], explain: 'Five switches need four links for a tree. There are six: two too many.' },
      { id: 't3', text: 'Remove the loop through DESK. GUEST must remain connected.', hint: 'One of the two cables of DESK is superfluous.', checks: [{ is: 'noLoop' }, { is: 'ping', from: 'GUEST', to: 'SRV1' }, { is: 'ping', from: 'GUEST', to: 'CIM' }] },
      { id: 't4', text: 'Keep the new link BLDG-A – BLDG-B as a safeguard: with Spanning Tree on the four managed switches and CORE as root.', hint: 'Set a lower priority on CORE than on the others.', checks: [{ is: 'linked', a: 'BLDG-A', b: 'BLDG-B' }, { is: 'root', dev: 'CORE' }, { is: 'noLoop' }, { is: 'ping', from: 'ANA', to: 'BEN' }, { is: 'ping', from: 'ANA', to: 'CIM' }] },
    ],
    debrief: 'One cable removed, one kept: whoever pulls both would be safe today and without redundancy tomorrow. Spanning Tree alone would not have helped with DESK, because an unmanaged switch does not take part in it. In practice, BPDU guard on the sockets of the conference room would have limited the event to two ports.',
  },
  {
    id: 'stp-five', title: 'Five switches, one tree', minutes: 24,
    scenario: 'S1 and S2 are the new core switches, S3, S4 and S5 are on the floors. All links have the cost 19. Somebody once set the priority of S3 to 24576, all others have 32768. The MAC addresses rise with the number of the switch. First calculate on paper, then check with show spanning-tree, and finally place the root properly.',
    objectives: ['Elect the root by hand', 'Determine root ports and blocked ports', 'Place primary and secondary root'],
    start: net().add('switch', 'S1', 250, 80, { stp: 32768 }).add('switch', 'S2', 530, 80, { stp: 32768 }).add('switch', 'S3', 120, 290, { stp: 24576 }).add('switch', 'S4', 390, 290, { stp: 32768 }).add('switch', 'S5', 660, 290, { stp: 32768 })
      .add('pc', 'PC3', 60, 430, { ip: '10.12.0.3/24' }).add('pc', 'PC4', 390, 430, { ip: '10.12.0.4/24' }).add('pc', 'PC5', 720, 430, { ip: '10.12.0.5/24' })
      .wire('S1 S2', 'S1 S3', 'S1 S4', 'S2 S4', 'S2 S5', 'S3 S5', 'S3 PC3', 'S4 PC4', 'S5 PC5').done(),
    palette: [], locked: ['PC3', 'PC4', 'PC5'], tools: ['Paper and pencil', 'Terminal', 'Device settings'],
    tasks: [
      { id: 't1', text: 'By hand: which switch is root at the beginning?', options: ['S1', 'S2', 'S3', 'S5'], checks: [{ is: 'choice', answer: 'S3' }], explain: 'S3 has the lowest priority. MAC addresses are only compared if priorities are equal.' },
      { id: 't2', text: 'By hand: which two ends are blocked at the beginning?', options: ['S2 towards S5 and S4 towards S2', 'S1 towards S2 and S4 towards S1', 'S5 towards S2 and S2 towards S4', 'S3 towards S5 and S1 towards S4'], hint: 'Costs to the root: S1 and S5 19, S2 and S4 38. S2 has two equally good paths; the lower bridge ID of the neighbour decides.', checks: [{ is: 'choice', answer: 'S2 towards S5 and S4 towards S2' }], explain: 'S2 takes S1 as its root port because S1 has the lower bridge ID than S5. On the link S2–S5, S5 is nearer to the root. On S2–S4 both have 38, and S2 has the lower ID.' },
      { id: 't3', text: 'Check your result with show spanning-tree on S2 and S4.', checks: [{ is: 'ran', dev: 'S2', cmd: '^sh(ow)?\\s+span' }, { is: 'ran', dev: 'S4', cmd: '^sh(ow)?\\s+span' }] },
      { id: 't4', text: 'Make S1 the root and set S2 as its successor. All PCs stay connected.', checks: [{ is: 'root', dev: 'S1' }, { is: 'noLoop' }, { is: 'ping', from: 'PC3', to: 'PC5' }, { is: 'ping', from: 'PC4', to: 'PC5' }] },
      { id: 't5', text: 'With S1 (4096) as root and S2 (8192) as successor: which way does a frame from PC4 to PC5 take?', options: ['S4 – S1 – S2 – S5', 'S4 – S2 – S5', 'S4 – S1 – S3 – S5', 'S4 – S1 – S5'], checks: [{ is: 'choice', answer: 'S4 – S1 – S2 – S5' }], explain: 'The link S4–S2 is blocked at S4, and S5 reaches the root through S2. The tree guarantees freedom from loops, not the shortest way between two leaves.' },
    ],
    debrief: 'Five switches, six links, four active: the arithmetic check always works. Before the change, all traffic between the floors ran through a floor switch; now it runs through the core.',
  },
]
