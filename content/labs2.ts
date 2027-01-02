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
      { id: 't2', text: 'Test HOST1 → TEST1 and TEST3 → STORAGE in the same way. What do the results prove?', options: ['The fault lies between SW1 and SW3', 'The MTU of HOST1 is smaller than that of the others', 'STORAGE refuses large packets from HOST1', 'Two of the devices share one IP address'], checks: [{ is: 'choice', answer: 'The fault lies between SW1 and SW3' }], explain: 'Large packets pass within SW1 and within SW3. Only the way across the middle fails.' },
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
      { id: 't2', text: 'Which clients share an address with another device?', options: ['ANNA with the printer, CLARA with the scanner', 'BORIS with the server, ANNA with the scanner', 'CLARA with the printer, BORIS with the scanner', 'None of them, all the addresses are different'], checks: [{ is: 'choice', answer: 'ANNA with the printer, CLARA with the scanner' }], explain: 'The pool begins at .10, exactly where the printer lives. The scanner sits on .12, the third address handed out.' },
      { id: 't3', text: 'Move the pool to 10.44.0.100 – 10.44.0.199.', checks: [{ is: 'range', dev: 'SRV1', start: '10.44.0.100', end: '10.44.0.199' }, ...['ANNA', 'BORIS', 'CLARA'].map((dev) => ({ is: 'leased' as const, dev, cidr: '10.44.0.96/27' }))] },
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
      { id: 't1', text: 'Address the office LAN: R1 g0/0 and PC1, including its gateway.', checks: [{ is: 'addressIn', dev: 'R1', cidr: '10.81.10.0/24' }, { is: 'address', dev: 'PC1', ip: '10.81.10.50/24' }, { is: 'address', dev: 'R1', ip: '10.81.10.1/24' }, { is: 'pingIp', from: 'PC1', ip: '10.81.10.1' }] },
      { id: 't2', text: 'Address the link between R1 (lower address) and R2.', hint: 'The block of four starts at .4; the first and the last address are not usable.', checks: [{ is: 'addressIn', dev: 'R1', cidr: '10.255.0.4/30' }, { is: 'addressIn', dev: 'R2', cidr: '10.255.0.4/30' }, { is: 'address', dev: 'R1', ip: '10.255.0.5/30' }, { is: 'pingIp', from: 'R2', ip: '10.255.0.5' }] },
      { id: 't3', text: 'Address the server LAN: R2 g0/0 and SRV1, including its gateway.', hint: 'A /26 has 64 addresses: 0 to 63.', checks: [{ is: 'addressIn', dev: 'SRV1', cidr: '10.81.30.0/26' }, { is: 'pingIp', from: 'SRV1', ip: '10.81.30.1' }, { is: 'address', dev: 'SRV1', ip: '10.81.30.62/26' }, { is: 'address', dev: 'R2', ip: '10.81.30.1/26' }] },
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
      { id: 't2', text: 'What does the additional hop 10.7.0.1 prove?', options: ['PC2 considers PC3 remote: its prefix is too long', 'PC3 answers through R1: its gateway is wrong', 'R1 attracts the traffic: it has a wrong route', 'The switch separates the two: it uses VLANs'], checks: [{ is: 'choice', answer: 'PC2 considers PC3 remote: its prefix is too long' }], explain: 'Two hosts of the same subnet should reach each other directly. A detour through the router shows that the sender sees a smaller subnet.' },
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
      { id: 't4', text: 'Keep the new link BLDG-A – BLDG-B as a safeguard: with Spanning Tree on the four managed switches and CORE as root.', hint: 'Set a lower priority on CORE than on the others.', checks: [{ is: 'linked', a: 'BLDG-A', b: 'BLDG-B' }, { is: 'stp', devs: ['CORE', 'BLDG-A', 'BLDG-B', 'BLDG-C'] }, { is: 'root', dev: 'CORE' }, { is: 'noLoop' }, { is: 'ping', from: 'ANA', to: 'BEN' }, { is: 'ping', from: 'ANA', to: 'CIM' }] },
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
      { id: 't4', text: 'Make S1 the root and set S2 as its successor. All PCs stay connected.', checks: [{ is: 'root', dev: 'S1' }, { is: 'root', dev: 'S2', without: 'S1' }, { is: 'noLoop' }, { is: 'ping', from: 'PC3', to: 'PC5' }, { is: 'ping', from: 'PC4', to: 'PC5' }] },
      { id: 't5', text: 'With S1 (4096) as root and S2 (8192) as successor: which way does a frame from PC4 to PC5 take?', options: ['S4 – S1 – S2 – S5', 'S4 – S2 – S5', 'S4 – S1 – S3 – S5', 'S4 – S1 – S5'], checks: [{ is: 'choice', answer: 'S4 – S1 – S2 – S5' }], explain: 'The link S4–S2 is blocked at S4, and S5 reaches the root through S2. The tree guarantees freedom from loops, not the shortest way between two leaves.' },
    ],
    debrief: 'Five switches, six links, four active: the arithmetic check always works. Before the change, all traffic between the floors ran through a floor switch; now it runs through the core.',
  },
  {
    id: 'trunk-five', title: 'Three of five VLANs', minutes: 20,
    scenario: 'Two buildings are connected by the trunk between SW1 and SW2 (fa0/8 on both). Since yesterday’s change, VLANs 10, 20 and 30 work across it, 40 and 50 do not. VLAN 60 was only a laboratory and must no longer be carried.',
    objectives: ['Compare both ends of a trunk', 'Correct allowed lists', 'Prune what is not needed'],
    start: net().add('switch', 'SW1', 290, 250, { ports: { 'fa0/1': { vlan: 10 }, 'fa0/2': { vlan: 20 }, 'fa0/3': { vlan: 40 }, 'fa0/4': { vlan: 50 }, 'fa0/8': { mode: 'trunk', allowed: '10,20,30,40,60' } } }).add('switch', 'SW2', 510, 250, { ports: { 'fa0/1': { vlan: 10 }, 'fa0/2': { vlan: 20 }, 'fa0/3': { vlan: 40 }, 'fa0/4': { vlan: 50 }, 'fa0/8': { mode: 'trunk', allowed: '10,20,30,50,60' } } })
      .add('pc', 'A10', 80, 70, { ip: '10.5.10.1/24' }).add('pc', 'A20', 80, 190, { ip: '10.5.20.1/24' }).add('pc', 'A40', 80, 310, { ip: '10.5.40.1/24' }).add('pc', 'A50', 80, 430, { ip: '10.5.50.1/24' })
      .add('pc', 'B10', 720, 70, { ip: '10.5.10.2/24' }).add('pc', 'B20', 720, 190, { ip: '10.5.20.2/24' }).add('pc', 'B40', 720, 310, { ip: '10.5.40.2/24' }).add('pc', 'B50', 720, 430, { ip: '10.5.50.2/24' })
      .wire('A10 SW1:fa0/1', 'A20 SW1:fa0/2', 'A40 SW1:fa0/3', 'A50 SW1:fa0/4', 'B10 SW2:fa0/1', 'B20 SW2:fa0/2', 'B40 SW2:fa0/3', 'B50 SW2:fa0/4', 'SW1:fa0/8 SW2:fa0/8').done(),
    palette: [], locked: ['A10', 'A20', 'A40', 'A50', 'B10', 'B20', 'B40', 'B50'], tools: ['Terminal', 'Device settings', 'Packet view'],
    tasks: [
      { id: 't1', text: 'Compare both ends with show interfaces trunk.', checks: [{ is: 'ran', dev: 'SW1', cmd: '^sh(ow)?\\s+int\\S*\\s+trunk' }, { is: 'ran', dev: 'SW2', cmd: '^sh(ow)?\\s+int\\S*\\s+trunk' }] },
      { id: 't2', text: 'Why does VLAN 40 fail although SW1 permits it?', options: ['SW2 does not permit it on its end', 'SW2 has no port in VLAN 40', 'VLAN 40 is the native VLAN', 'The cable carries at most three VLANs'], checks: [{ is: 'choice', answer: 'SW2 does not permit it on its end' }], explain: 'A VLAN passes only if both ends permit it. SW1 sends the frame, SW2 discards it on arrival.' },
      { id: 't3', text: 'VLANs 40 and 50 work across the trunk, and 10 and 20 still do.', checks: [{ is: 'ping', from: 'A40', to: 'B40' }, { is: 'ping', from: 'A50', to: 'B50' }, { is: 'ping', from: 'A10', to: 'B10' }, { is: 'ping', from: 'A20', to: 'B20' }] },
      { id: 't4', text: 'The trunk carries exactly 10, 20, 30, 40 and 50 at both ends. VLAN 60 and VLAN 1 are pruned.', checks: [{ is: 'trunk', a: 'SW1', b: 'SW2', vlans: [10, 20, 30, 40, 50], not: [1, 60] }] },
    ],
    debrief: 'Each end had forgotten a different VLAN. Looking at only one switch would have revealed only half of the fault. Emptying the list would have made everything work too, and brought every VLAN with all its broadcasts into both buildings.',
  },
  {
    id: 'stick-build', title: 'Router on a stick', minutes: 24,
    scenario: 'A company wants VLAN 10 (staff, 10.6.10.0/24), VLAN 20 (servers, 10.6.20.0/24) and VLAN 30 (printers, 10.6.30.0/24) to be routed by R1 over a single cable. VLAN 66 (laboratory) must stay isolated. All hosts are addressed and use .1 as their gateway.',
    objectives: ['Assign access ports', 'Set up a trunk with an allowed list', 'Create sub-interfaces as gateways'],
    start: net().add('router', 'R1', 400, 70).add('switch', 'SW1', 400, 230)
      .add('pc', 'STAFF1', 90, 250, { ip: '10.6.10.11/24', gateway: '10.6.10.1' }).add('server', 'FILES', 210, 400, { ip: '10.6.20.5/24', gateway: '10.6.20.1', services: { http: true } }).add('pc', 'PRINTER', 560, 400, { ip: '10.6.30.9/24', gateway: '10.6.30.1' }).add('pc', 'LAB1', 710, 250, { ip: '10.6.66.7/24', gateway: '10.6.66.1' })
      .wire('STAFF1 SW1:fa0/1', 'FILES SW1:fa0/2', 'PRINTER SW1:fa0/3', 'LAB1 SW1:fa0/4', 'R1:g0/0 SW1:fa0/8').done(),
    palette: [], locked: ['STAFF1', 'FILES', 'PRINTER', 'LAB1'], tools: ['Device settings', 'Terminal', 'Packet view'],
    tasks: [
      { id: 't1', text: 'Assign the access ports: STAFF1 to VLAN 10, FILES to 20, PRINTER to 30, LAB1 to 66.', checks: [{ is: 'vlan', dev: 'STAFF1', vlan: 10 }, { is: 'vlan', dev: 'FILES', vlan: 20 }, { is: 'vlan', dev: 'PRINTER', vlan: 30 }, { is: 'vlan', dev: 'LAB1', vlan: 66 }] },
      { id: 't2', text: 'Make fa0/8 a trunk that carries VLANs 10, 20 and 30, but not 66.', checks: [{ is: 'trunk', a: 'SW1', b: 'R1', vlans: [10, 20, 30], not: [66] }] },
      { id: 't3', text: 'Create the three gateways on R1.', hint: 'Device settings of R1 → sub-interfaces. Use the first address of each subnet.', checks: [{ is: 'addressIn', dev: 'R1', cidr: '10.6.10.0/24' }, { is: 'addressIn', dev: 'R1', cidr: '10.6.20.0/24' }, { is: 'addressIn', dev: 'R1', cidr: '10.6.30.0/24' }, { is: 'pingIp', from: 'STAFF1', ip: '10.6.10.1' }] },
      { id: 't4', text: 'Staff open the web page on FILES and reach the printer.', checks: [{ is: 'http', from: 'STAFF1', target: 'FILES' }, { is: 'ping', from: 'STAFF1', to: 'PRINTER' }] },
      { id: 't5', text: 'LAB1 remains isolated from everyone.', checks: [{ is: 'vlan', dev: 'LAB1', vlan: 66 }, { is: 'ping', from: 'LAB1', to: 'STAFF1', ok: false }, { is: 'ping', from: 'LAB1', to: 'FILES', ok: false }, { is: 'ping', from: 'STAFF1', to: 'LAB1', ok: false }] },
    ],
    debrief: 'Access port, trunk, sub-interface: if one of the three does not match, the VLAN is dead. VLAN 66 is isolated twice, by the missing gateway and by the allowed list. Between 10, 20 and 30, on the other hand, everything is open: a router connects, it does not restrict.',
  },
  {
    id: 'hotel-isolation', title: 'Rooms that cannot see each other', minutes: 18,
    scenario: 'A hotel has four rooms on two switches, all in the same VLAN and subnet. Rooms must reach the Internet (WEB), but not each other. SW-A is the central switch: the router R1 and SW-B are connected to it. Addresses and VLANs stay as they are.',
    objectives: ['Isolate ports of one switch', 'Extend the isolation across two switches', 'Keep the gateway reachable'],
    start: net().add('switch', 'SW-A', 350, 180).add('switch', 'SW-B', 350, 370).add('router', 'R1', 540, 100, { ips: { 'g0/0': '10.8.0.1/24', 'g0/1': '203.0.113.1/24' } }).add('server', 'WEB', 710, 100, { ip: '203.0.113.80/24', gateway: '203.0.113.1', services: { http: true } })
      .add('pc', 'ROOM1', 100, 90, { ip: '10.8.0.11/24', gateway: '10.8.0.1' }).add('pc', 'ROOM2', 100, 220, { ip: '10.8.0.12/24', gateway: '10.8.0.1' }).add('pc', 'ROOM3', 100, 350, { ip: '10.8.0.13/24', gateway: '10.8.0.1' }).add('pc', 'ROOM4', 100, 460, { ip: '10.8.0.14/24', gateway: '10.8.0.1' })
      .wire('ROOM1 SW-A:fa0/1', 'ROOM2 SW-A:fa0/2', 'ROOM3 SW-B:fa0/1', 'ROOM4 SW-B:fa0/2', 'SW-A:fa0/7 SW-B:fa0/8', 'SW-A:fa0/8 R1:g0/0', 'R1:g0/1 WEB').done(),
    palette: [], locked: ['ROOM1', 'ROOM2', 'ROOM3', 'ROOM4', 'R1', 'WEB'], tools: ['Device settings', 'Terminal'],
    tasks: [
      { id: 't1', text: 'ROOM1 and ROOM2 can no longer reach each other.', hint: 'The column “Isolated” in the port table.', checks: [{ is: 'ping', from: 'ROOM1', to: 'ROOM2', ok: false }, { is: 'ping', from: 'ROOM1', to: 'WEB' }] },
      { id: 't2', text: 'ROOM3 and ROOM4 can no longer reach each other.', checks: [{ is: 'ping', from: 'ROOM3', to: 'ROOM4', ok: false }, { is: 'ping', from: 'ROOM3', to: 'WEB' }] },
      { id: 't3', text: 'Rooms on different switches cannot reach each other either.', hint: 'Which ports does a frame from ROOM3 pass on SW-A on its way to ROOM1?', checks: [{ is: 'ping', from: 'ROOM1', to: 'ROOM3', ok: false }, { is: 'ping', from: 'ROOM4', to: 'ROOM2', ok: false }] },
      { id: 't4', text: 'All rooms still open the page on WEB.', checks: ['ROOM1', 'ROOM2', 'ROOM3', 'ROOM4'].map((from) => ({ is: 'http' as const, from, target: 'WEB' })) },
    ],
    debrief: 'The decisive port was the one from SW-A to SW-B. Isolated there as well, SW-B can only reach the router. The router’s port is never isolated, otherwise nobody would have a gateway. On a real router you would add a rule against traffic from the guest network back into the guest network.',
  },
  {
    id: 'vlan-six', title: 'Five VLANs, four switches, six faults', minutes: 28, quietFeedback: true,
    scenario: 'After a weekend of work on the network, no VLAN works completely. CORE connects ACC1, ACC2 and ACC3 with trunks (fa0/8 on the access switches). According to the plan: every trunk carries VLANs 10 to 50, native VLAN 1 everywhere. The last digit pair in a host’s name is its VLAN, and its address is 10.3.VLAN.x. Six faults are hidden. No host is wrongly configured.',
    objectives: ['Test one VLAN at a time', 'Compare both ends of every trunk', 'Repair without causing new faults'],
    start: net().add('switch', 'CORE', 400, 90, { ports: { 'fa0/1': { mode: 'trunk', allowed: '10,20,40,50' }, 'fa0/2': { mode: 'trunk' }, 'fa0/3': { mode: 'trunk' } } })
      .add('switch', 'ACC1', 150, 240, { ports: { 'fa0/1': { vlan: 1 }, 'fa0/2': { vlan: 20 }, 'fa0/3': { vlan: 30 }, 'fa0/4': { vlan: 40 }, 'fa0/8': { mode: 'trunk' } } }).add('switch', 'ACC2', 400, 270, { ports: { 'fa0/1': { vlan: 10 }, 'fa0/2': { vlan: 20, up: false }, 'fa0/3': { vlan: 50 }, 'fa0/8': { mode: 'trunk', allowed: '10,20,30,40' } } }).add('switch', 'ACC3', 650, 240, { ports: { 'fa0/1': { vlan: 30 }, 'fa0/2': { vlan: 40 }, 'fa0/3': { vlan: 5 }, 'fa0/8': { mode: 'trunk', native: 40 } } })
      .add('pc', 'A10', 40, 380, { ip: '10.3.10.1/24' }).add('pc', 'A20', 115, 460, { ip: '10.3.20.1/24' }).add('pc', 'A30', 195, 380, { ip: '10.3.30.1/24' }).add('pc', 'A40', 265, 460, { ip: '10.3.40.1/24' })
      .add('pc', 'B10', 345, 380, { ip: '10.3.10.2/24' }).add('pc', 'B20', 415, 460, { ip: '10.3.20.2/24' }).add('pc', 'B50', 490, 380, { ip: '10.3.50.2/24' }).add('pc', 'C30', 575, 460, { ip: '10.3.30.3/24' }).add('pc', 'C40', 660, 380, { ip: '10.3.40.3/24' }).add('pc', 'C50', 750, 460, { ip: '10.3.50.3/24' })
      .wire('CORE:fa0/1 ACC1:fa0/8', 'CORE:fa0/2 ACC2:fa0/8', 'CORE:fa0/3 ACC3:fa0/8', 'A10 ACC1:fa0/1', 'A20 ACC1:fa0/2', 'A30 ACC1:fa0/3', 'A40 ACC1:fa0/4', 'B10 ACC2:fa0/1', 'B20 ACC2:fa0/2', 'B50 ACC2:fa0/3', 'C30 ACC3:fa0/1', 'C40 ACC3:fa0/2', 'C50 ACC3:fa0/3').done(),
    palette: [], locked: ['A10', 'A20', 'A30', 'A40', 'B10', 'B20', 'B50', 'C30', 'C40', 'C50'], tools: ['Terminal', 'Device settings', 'Packet view'],
    tasks: [
      { id: 't1', text: 'VLAN 10: A10 reaches B10.', checks: [{ is: 'ping', from: 'A10', to: 'B10' }, { is: 'vlan', dev: 'A10', vlan: 10 }] },
      { id: 't2', text: 'VLAN 20: A20 reaches B20.', checks: [{ is: 'ping', from: 'A20', to: 'B20' }, { is: 'vlan', dev: 'B20', vlan: 20 }] },
      { id: 't3', text: 'VLAN 30: A30 reaches C30.', checks: [{ is: 'ping', from: 'A30', to: 'C30' }] },
      { id: 't4', text: 'VLAN 40: A40 reaches C40.', checks: [{ is: 'ping', from: 'A40', to: 'C40' }] },
      { id: 't5', text: 'VLAN 50: B50 reaches C50.', checks: [{ is: 'ping', from: 'B50', to: 'C50' }, { is: 'vlan', dev: 'C50', vlan: 50 }] },
      { id: 't6', text: 'All three trunks follow the plan.', checks: [{ is: 'trunk', a: 'CORE', b: 'ACC1', vlans: [10, 20, 30, 40, 50] }, { is: 'trunk', a: 'CORE', b: 'ACC2', vlans: [10, 20, 30, 40, 50] }, { is: 'trunk', a: 'CORE', b: 'ACC3', vlans: [10, 20, 30, 40, 50] }] },
    ],
    debrief: 'Two wrong access ports, one port switched off, two incomplete allowed lists and one different native VLAN. Every fault affected only one VLAN, which is typical: the pattern of what works leads to the place faster than reading four configurations.',
  },
  {
    id: 'branch-backup', title: 'A branch with automatic fallback', minutes: 26,
    scenario: 'The branch router BR is connected to HQ by fibre (10.255.1.0/30) and, over the provider router LTE, by a second path (10.255.2.0/30 and 10.255.3.0/30). The main path works. The backup is cabled and addressed, but no route uses it.',
    objectives: ['Add floating static routes on both sides', 'Complete the backup path', 'Prove the switchover'],
    start: net().add('pc', 'TILL1', 70, 200, { ip: '10.20.1.10/24', gateway: '10.20.1.1' }).add('router', 'BR', 240, 200, { ips: { 'g0/0': '10.20.1.1/24', 'g0/1': '10.255.1.1/30', 'g0/2': '10.255.2.1/30' }, routes: [{ dest: '10.20.0.0/24', nextHop: '10.255.1.2' }] })
      .add('router', 'LTE', 400, 360, { ips: { 'g0/0': '10.255.2.2/30', 'g0/1': '10.255.3.1/30' } }).add('router', 'HQ', 560, 200, { ips: { 'g0/0': '10.20.0.1/24', 'g0/1': '10.255.1.2/30', 'g0/2': '10.255.3.2/30' }, routes: [{ dest: '10.20.1.0/24', nextHop: '10.255.1.1' }] }).add('server', 'ERP', 730, 200, { ip: '10.20.0.10/24', gateway: '10.20.0.1', services: { http: true } })
      .wire('TILL1 BR:g0/0', 'BR:g0/1 HQ:g0/1', 'BR:g0/2 LTE:g0/0', 'LTE:g0/1 HQ:g0/2', 'HQ:g0/0 ERP').done(),
    palette: [], locked: ['TILL1', 'ERP'], tools: ['Device settings', 'Terminal'],
    tasks: [
      { id: 't1', text: 'Look at the routing table of BR.', checks: [{ is: 'ran', dev: 'BR', cmd: '^sh(ow)?\\s+ip\\s+route' }] },
      { id: 't2', text: 'Give LTE the routes to both LANs, so that the backup path is complete.', hint: '10.20.0.0/24 via HQ, 10.20.1.0/24 via BR.', checks: [{ is: 'pingIp', from: 'LTE', ip: '10.20.0.10' }, { is: 'pingIp', from: 'LTE', ip: '10.20.1.10' }] },
      { id: 't3', text: 'If the fibre BR–HQ fails, TILL1 still reaches ERP and vice versa.', hint: 'The second route needs a higher distance, and both sides need one.', checks: [{ is: 'survives', cut: ['BR', 'HQ'], from: 'TILL1', to: 'ERP' }, { is: 'survives', cut: ['BR', 'HQ'], from: 'ERP', to: 'TILL1' }] },
      { id: 't4', text: 'In normal operation, traffic takes only the fibre.', checks: [{ is: 'path', from: 'TILL1', to: 'ERP', via: ['BR', 'HQ'] }, { is: 'path', from: 'ERP', to: 'TILL1', via: ['HQ', 'BR'] }] },
      { id: 't5', text: 'The fibre is severed behind the provider’s modem, and all interfaces stay up. What happens with this configuration?', options: ['Traffic is lost, because the main route stays valid', 'The backup takes over after three seconds', 'Both paths are used, because both routes are valid', 'HQ informs BR, which then removes the main route'], checks: [{ is: 'choice', answer: 'Traffic is lost, because the main route stays valid' }], explain: 'A static route only notices whether its own link is up. For failures further away you need tracking or a routing protocol.' },
    ],
    debrief: 'Four routes, two of them invisible in normal operation. Try switching off the port g0/1 on BR and looking at the routing table: the floating route appears. In reality, tracking would be added, because most failures happen behind the modem.',
  },
  {
    id: 'vrrp-gateway', title: 'A gateway that may fail', minutes: 24,
    scenario: 'All computers in the office use the gateway 10.40.0.1. Until now this was the address of a single router. Now R1 (10.40.0.2) and R2 (10.40.0.3) are installed, and 10.40.0.1 belongs to nobody. R1 is to be used normally. ISP already knows both routers.',
    objectives: ['Set up a virtual gateway address', 'Choose priorities', 'Track the uplink'],
    start: net().add('pc', 'DESK1', 70, 120, { ip: '10.40.0.21/24', gateway: '10.40.0.1' }).add('pc', 'DESK2', 70, 320, { ip: '10.40.0.22/24', gateway: '10.40.0.1' }).add('switch', 'SW1', 210, 220)
      .add('router', 'R1', 370, 110, { ips: { 'g0/0': '10.40.0.2/24', 'g0/1': '203.0.113.2/30' }, routes: [{ dest: '0.0.0.0/0', nextHop: '203.0.113.1' }] }).add('router', 'R2', 370, 330, { ips: { 'g0/0': '10.40.0.3/24', 'g0/1': '203.0.113.6/30' }, routes: [{ dest: '0.0.0.0/0', nextHop: '203.0.113.5' }] })
      .add('router', 'ISP', 560, 220, { ips: { 'g0/0': '203.0.113.1/30', 'g0/1': '203.0.113.5/30', 'g0/2': '198.51.100.1/24' }, routes: [{ dest: '10.40.0.0/24', nextHop: '203.0.113.2' }, { dest: '10.40.0.0/24', nextHop: '203.0.113.6', distance: 10 }] }).add('server', 'WEB', 720, 220, { ip: '198.51.100.7/24', gateway: '198.51.100.1', services: { http: true } })
      .wire('DESK1 SW1', 'DESK2 SW1', 'SW1 R1:g0/0', 'SW1 R2:g0/0', 'R1:g0/1 ISP:g0/0', 'R2:g0/1 ISP:g0/1', 'ISP:g0/2 WEB').done(),
    palette: [], locked: ['DESK1', 'DESK2', 'ISP', 'WEB'], tools: ['Device settings', 'Terminal'],
    tasks: [
      { id: 't1', text: 'Set up 10.40.0.1 as the VRRP address on both routers. The office reaches WEB again.', hint: 'Router → interface g0/0 → More settings.', checks: [{ is: 'http', from: 'DESK1', target: 'WEB' }, { is: 'ping', from: 'DESK2', to: 'WEB' }] },
      { id: 't2', text: 'In normal operation the traffic goes through R1.', checks: [{ is: 'path', from: 'DESK1', to: 'WEB', via: ['R1', 'ISP'] }, { is: 'ran', dev: 'R1', cmd: '^sh(ow)?\\s+vrrp' }] },
      { id: 't3', text: 'If R1 fails completely, R2 takes over.', checks: [{ is: 'survives', down: 'R1', from: 'DESK1', to: 'WEB' }] },
      { id: 't4', text: 'If only the line R1–ISP fails, R2 takes over as well.', hint: 'R1 must notice the loss of its uplink. In the simulator, tracking lowers the priority by 30.', checks: [{ is: 'survives', cut: ['R1', 'ISP'], from: 'DESK1', to: 'WEB' }, { is: 'survives', cut: ['R1', 'ISP'], from: 'DESK2', to: 'WEB' }] },
      { id: 't5', text: 'If R2 fails, nothing changes for the office.', checks: [{ is: 'survives', down: 'R2', from: 'DESK2', to: 'WEB' }] },
    ],
    debrief: 'No setting was changed on the computers. The decisive part was the fourth task: without tracking, R1 remains master and loses every packet, although a working router stands next to it. If the difference in priority were greater than 30, tracking would have no effect.',
  },
  {
    id: 'routing-faults', title: 'Three of four destinations fail', minutes: 26, quietFeedback: true,
    scenario: 'PC1 should reach S3, S4, S5 and S6. Only S3 (10.50.3.10) works. The other three (10.50.4.10, 10.50.5.10, 10.50.6.10) fail for three different reasons. There are only static routes. Find each cause before you change anything.',
    objectives: ['Tell loop, black hole and missing return path apart', 'Read traceroute patterns', 'Repair without new exceptions'],
    start: net().add('pc', 'PC1', 60, 220, { ip: '10.50.1.10/24', gateway: '10.50.1.1' }).add('router', 'R1', 200, 220, { ips: { 'g0/0': '10.50.1.1/24', 'g0/1': '10.0.12.1/30' }, routes: ['3', '4', '5', '6'].map((n) => ({ dest: `10.50.${n}.0/24`, nextHop: '10.0.12.2' })) })
      .add('router', 'R2', 370, 220, { ips: { 'g0/0': '10.0.12.2/30', 'g0/1': '10.0.23.1/30', 'g0/2': '10.0.24.1/30' }, routes: [{ dest: '10.50.1.0/24', nextHop: '10.0.12.1' }, { dest: '10.50.3.0/24', nextHop: '10.0.23.2' }, { dest: '10.50.4.0/24', nextHop: '10.0.12.1' }, { dest: '10.50.5.0/24', nextHop: '10.0.24.2' }, { dest: '10.50.6.0/24', nextHop: '10.0.24.2' }, { dest: '10.50.6.0/27', nextHop: 'null0' }] })
      .add('router', 'R3', 540, 110, { ips: { 'g0/0': '10.0.23.2/30', 'g0/1': '10.50.3.1/24', 'g0/2': '10.50.4.1/24' }, routes: [{ dest: '10.50.1.0/24', nextHop: '10.0.23.1' }] }).add('router', 'R4', 540, 330, { ips: { 'g0/0': '10.0.24.2/30', 'g0/1': '10.50.5.1/24', 'g0/2': '10.50.6.1/24' }, routes: [{ dest: '10.50.0.0/24', nextHop: '10.0.24.1' }, { dest: '10.0.12.0/30', nextHop: '10.0.24.1' }] })
      .add('server', 'S3', 720, 60, { ip: '10.50.3.10/24', gateway: '10.50.3.1' }).add('server', 'S4', 720, 170, { ip: '10.50.4.10/24', gateway: '10.50.4.1' }).add('server', 'S5', 720, 280, { ip: '10.50.5.10/24', gateway: '10.50.5.1' }).add('server', 'S6', 720, 390, { ip: '10.50.6.10/24', gateway: '10.50.6.1' })
      .wire('PC1 R1:g0/0', 'R1:g0/1 R2:g0/0', 'R2:g0/1 R3:g0/0', 'R2:g0/2 R4:g0/0', 'R3:g0/1 S3', 'R3:g0/2 S4', 'R4:g0/1 S5', 'R4:g0/2 S6').done(),
    palette: [], locked: ['PC1', 'S3', 'S4', 'S5', 'S6'], tools: ['Terminal', 'Packet view', 'Device settings'],
    tasks: [
      { id: 't1', text: 'Trace the path from PC1 to 10.50.4.10.', checks: [{ is: 'ran', dev: 'PC1', cmd: '^tracert\\s+10\\.50\\.4\\.10' }] },
      { id: 't2', text: 'What is wrong with S4?', options: ['R1 and R2 send the packets to each other', 'The server at the end is switched off', 'R3 has no route back to the sender', 'A null route on R1 discards the packets'], checks: [{ is: 'choice', answer: 'R1 and R2 send the packets to each other' }], explain: 'Two alternating addresses in the traceroute are the picture of a loop.' },
      { id: 't3', text: 'PC1 reaches S4.', checks: [{ is: 'ping', from: 'PC1', to: 'S4' }] },
      { id: 't4', text: 'PC1 reaches S5.', checks: [{ is: 'ping', from: 'PC1', to: 'S5' }] },
      { id: 't5', text: 'PC1 reaches S6.', checks: [{ is: 'ping', from: 'PC1', to: 'S6' }] },
      { id: 't6', text: 'S3 still works, and no router received more routes than it had.', checks: [{ is: 'ping', from: 'PC1', to: 'S3' }, { is: 'routeCount', dev: 'R1', max: 4 }, { is: 'routeCount', dev: 'R2', max: 6 }, { is: 'routeCount', dev: 'R4', max: 2 }] },
    ],
    debrief: 'S4: a loop between R1 and R2. S5: the request arrived, but R4 knew 10.50.0.0/24 instead of 10.50.1.0/24, so there was no way back. S6: a forgotten null route, more specific than the right one. The third one is also affected by the missing return path: whoever repaired S5 first had already solved half of it.',
  },
  {
    id: 'ospf-build', title: 'One area, two paths', minutes: 26,
    scenario: 'Four routers form a ring. The links over R2 are fibre (1 Gbit/s), those over R3 are radio (100 Mbit/s). There are no routes yet. The whole network is to use OSPF in area 0. R4 has a static default route to the provider, ISP.',
    objectives: ['Bring up OSPF adjacencies', 'Steer paths with cost in both directions', 'Distribute a default route'],
    start: net().add('pc', 'PC1', 60, 220, { ip: '10.7.1.10/24', gateway: '10.7.1.1' }).add('router', 'R1', 200, 220, { ips: { 'g0/0': '10.7.1.1/24', 'g0/1': '10.255.13.1/30', 'g0/2': '10.255.12.1/30' } }).add('router', 'R2', 370, 90, { ips: { 'g0/0': '10.255.12.2/30', 'g0/1': '10.255.24.1/30' } }).add('router', 'R3', 370, 350, { ips: { 'g0/0': '10.255.13.2/30', 'g0/1': '10.255.34.1/30' } })
      .add('router', 'R4', 540, 220, { ips: { 'g0/0': '10.255.34.2/30', 'g0/1': '10.255.24.2/30', 'g0/2': '10.7.4.1/24', 'g0/3': '203.0.113.2/30' }, routes: [{ dest: '0.0.0.0/0', nextHop: '203.0.113.1' }] }).add('server', 'SRV', 620, 380, { ip: '10.7.4.10/24', gateway: '10.7.4.1', services: { http: true } })
      .add('router', 'ISP', 660, 90, { ips: { 'g0/0': '203.0.113.1/30', 'g0/1': '198.51.100.1/24' }, routes: [{ dest: '10.7.0.0/16', nextHop: '203.0.113.2' }] }).add('server', 'WEB', 750, 220, { ip: '198.51.100.7/24', gateway: '198.51.100.1', services: { http: true } })
      .wire('PC1 R1:g0/0', 'R1:g0/1 R3:g0/0', 'R1:g0/2 R2:g0/0', 'R3:g0/1 R4:g0/0', 'R2:g0/1 R4:g0/1', 'R4:g0/2 SRV', 'R4:g0/3 ISP:g0/0', 'ISP:g0/1 WEB').done(),
    palette: [], locked: ['PC1', 'SRV', 'ISP', 'WEB'], tools: ['Device settings', 'Terminal'],
    tasks: [
      { id: 't1', text: 'Enable OSPF on R1 to R4 and check the neighbours on R1.', checks: [{ is: 'adjacent', a: 'R1', b: 'R2' }, { is: 'adjacent', a: 'R1', b: 'R3' }, { is: 'adjacent', a: 'R4', b: 'R2' }, { is: 'adjacent', a: 'R4', b: 'R3' }, { is: 'ran', dev: 'R1', cmd: '^sh(ow)?\\s+ip\\s+ospf\\s+neighbor' }] },
      { id: 't2', text: 'With a reference bandwidth of 1 Gbit/s, which costs follow for fibre and radio?', options: ['Fibre 1, radio 10', 'Fibre 10, radio 1', 'Both 1', 'Fibre 1000, radio 100'], checks: [{ is: 'choice', answer: 'Fibre 1, radio 10' }], explain: 'Cost = reference / bandwidth: 1000 / 1000 = 1 and 1000 / 100 = 10.' },
      { id: 't3', text: 'Set the costs so that PC1 ↔ SRV uses the fibre over R2 in both directions.', hint: 'The cost counts on the outgoing interface. Each radio link has two ends.', checks: [{ is: 'path', from: 'PC1', to: 'SRV', via: ['R1', 'R2', 'R4'] }, { is: 'path', from: 'SRV', to: 'PC1', via: ['R4', 'R2', 'R1'] }] },
      { id: 't4', text: 'If R2 fails, everything still works over the radio links.', checks: [{ is: 'survives', down: 'R2', from: 'PC1', to: 'SRV' }] },
      { id: 't5', text: 'PC1 opens the page on WEB. R1, R2 and R3 get no static routes.', hint: 'R4 should advertise its default route.', checks: [{ is: 'http', from: 'PC1', target: 'WEB' }, { is: 'routeCount', dev: 'R1', max: 0 }, { is: 'routeCount', dev: 'R2', max: 0 }, { is: 'routeCount', dev: 'R3', max: 0 }] },
    ],
    debrief: 'Not a single route was entered by hand for the internal network, and the backup came for free. If the cost is changed on one side only, the way there uses the fibre and the way back the radio link. A ping does not reveal this; a traceroute from both sides does.',
  },
  {
    id: 'ospf-neighbours', title: 'Five adjacencies, five mismatches', minutes: 26, quietFeedback: true,
    scenario: 'Six routers in a row, all planned for OSPF area 0, /30 on every link, MTU 1500, advertising towards every neighbour. Not one of the five adjacencies comes up. Each has a different cause. All neighbours can ping each other or nearly so. That proves little.',
    objectives: ['Compare both ends of a link', 'Recognise five typical mismatches', 'Restore end-to-end reachability'],
    start: net().add('pc', 'WEST', 70, 380, { ip: '10.61.0.10/24', gateway: '10.61.0.1' }).add('router', 'R1', 70, 200, { ips: { 'g0/0': '10.61.0.1/24', 'g0/1': '10.60.12.1/30' }, ospf: {} }).add('router', 'R2', 205, 120, { ips: { 'g0/0': '10.60.12.2/30', 'g0/1': '10.60.23.1/30' }, ports: { 'g0/0': { area: 1 } }, ospf: {} }).add('router', 'R3', 340, 200, { ips: { 'g0/0': '10.60.23.2/30', 'g0/1': '10.60.34.1/30' }, ports: { 'g0/0': { mtu: 9000 } }, ospf: {} })
      .add('router', 'R4', 475, 120, { ips: { 'g0/0': '10.60.34.2/29', 'g0/1': '10.60.45.1/30' }, ospf: {} }).add('router', 'R5', 610, 200, { ips: { 'g0/0': '10.60.45.2/30', 'g0/1': '10.60.56.1/30' }, ports: { 'g0/0': { passive: true } }, ospf: {} }).add('router', 'R6', 740, 120, { ips: { 'g0/0': '10.60.56.2/30', 'g0/1': '10.66.0.1/24' } }).add('pc', 'EAST', 740, 380, { ip: '10.66.0.10/24', gateway: '10.66.0.1' })
      .wire('WEST R1:g0/0', 'R1:g0/1 R2:g0/0', 'R2:g0/1 R3:g0/0', 'R3:g0/1 R4:g0/0', 'R4:g0/1 R5:g0/0', 'R5:g0/1 R6:g0/0', 'R6:g0/1 EAST').done(),
    palette: [], locked: ['WEST', 'EAST'], tools: ['Terminal', 'Device settings'],
    tasks: [
      { id: 't1', text: 'R1 and R2 become neighbours.', checks: [{ is: 'adjacent', a: 'R1', b: 'R2' }] },
      { id: 't2', text: 'R2 and R3 become neighbours.', checks: [{ is: 'adjacent', a: 'R2', b: 'R3' }] },
      { id: 't3', text: 'R3 and R4 become neighbours.', checks: [{ is: 'adjacent', a: 'R3', b: 'R4' }] },
      { id: 't4', text: 'R4 and R5 become neighbours.', checks: [{ is: 'adjacent', a: 'R4', b: 'R5' }] },
      { id: 't5', text: 'R5 and R6 become neighbours.', checks: [{ is: 'adjacent', a: 'R5', b: 'R6' }] },
      { id: 't6', text: 'WEST reaches EAST without static routes.', checks: [{ is: 'ping', from: 'WEST', to: 'EAST' }, { is: 'routeCount', dev: 'R1', max: 0 }, { is: 'routeCount', dev: 'R6', max: 0 }] },
      { id: 't7', text: 'On real routers, one of the five pairs would have hung in ExStart instead of not appearing at all. Which one?', options: ['R2–R3', 'R1–R2', 'R3–R4', 'R4–R5'], checks: [{ is: 'choice', answer: 'R2–R3' }], explain: 'With a different MTU the small hellos get through. Only the exchange of the tables of contents fails.' },
    ],
    debrief: 'Area, MTU, prefix length, passive interface, OSPF not enabled: except for the MTU, all of them lead to the same symptom, “no neighbour”. That is why the comparison of both ends, line by line, is quicker than guessing. The simulator shows the settled state only and does not model hello timers or authentication.',
  },
  {
    id: 'central-dhcp', title: 'One DHCP server for four VLANs', minutes: 26,
    scenario: 'DHCP1 (10.90.99.5, VLAN 99) is to serve VLANs 10, 20 and 30. R1 routes between all VLANs over a trunk. VLAN 10 already works. PC20 and PC30 have no address. The printer must always receive 10.90.10.60. DHCP1 itself has no Internet access and needs none.',
    objectives: ['Place relays on the right interfaces', 'Create one pool per subnet', 'Reserve an address by MAC'],
    start: net().add('router', 'R1', 400, 70, { subs: { 'g0/0.10': '10.90.10.1/24', 'g0/0.20': '10.90.20.1/24', 'g0/0.30': '10.90.30.1/24', 'g0/0.99': '10.90.99.1/24' }, ports: { 'g0/0.10': { helper: '10.90.99.5' } } }).add('switch', 'SW1', 400, 230, { ports: { 'fa0/1': { vlan: 10 }, 'fa0/2': { vlan: 10 }, 'fa0/3': { vlan: 20 }, 'fa0/4': { vlan: 30 }, 'fa0/5': { vlan: 99 }, 'fa0/8': { mode: 'trunk' } } })
      .add('pc', 'PC10', 80, 150, { dhcp: true }).add('pc', 'PRINTER', 80, 300, { dhcp: true }).add('pc', 'PC20', 230, 400, { dhcp: true }).add('pc', 'PC30', 420, 400, { dhcp: true }).add('server', 'DHCP1', 690, 230, { ip: '10.90.99.5/24', gateway: '10.90.99.1', services: { http: true, dhcp: { start: '10.90.10.100', end: '10.90.10.199', prefix: 24, gateway: '10.90.10.1', dns: '10.90.99.5' } } })
      .wire('PC10 SW1:fa0/1', 'PRINTER SW1:fa0/2', 'PC20 SW1:fa0/3', 'PC30 SW1:fa0/4', 'DHCP1 SW1:fa0/5', 'R1:g0/0 SW1:fa0/8').done(),
    palette: [], locked: ['SW1'], tools: ['Device settings', 'Terminal', 'Packet view'],
    tasks: [
      { id: 't1', text: 'Which field tells DHCP1 that a request comes from VLAN 20?', options: ['giaddr, the address of the relay in the client subnet', 'The VLAN tag in the frame that reaches the server', 'chaddr, the MAC address of the client in the request', 'The UDP port from which the relay has sent it'], checks: [{ is: 'choice', answer: 'giaddr, the address of the relay in the client subnet' }], explain: 'The router removes the tag. Only the relay address reveals the subnet.' },
      { id: 't2', text: 'PC20 receives a lease from 10.90.20.0/24.', hint: 'Two things are missing: the relay on R1’s sub-interface and a pool on DHCP1.', checks: [{ is: 'leased', dev: 'PC20', cidr: '10.90.20.0/24' }] },
      { id: 't3', text: 'PC30 receives a lease from 10.90.30.0/24.', checks: [{ is: 'leased', dev: 'PC30', cidr: '10.90.30.0/24' }] },
      { id: 't4', text: 'All clients receive the right gateway: they open the page on DHCP1.', checks: ['PC10', 'PC20', 'PC30'].map((from) => ({ is: 'http' as const, from, target: 'DHCP1' })) },
      { id: 't5', text: 'PRINTER is always given 10.90.10.60 by DHCP.', hint: 'Reservation on DHCP1. The MAC address is shown in the settings of PRINTER.', checks: [{ is: 'leased', dev: 'PRINTER', ip: '10.90.10.60' }] },
      { id: 't6', text: 'The server remains the only DHCP server, and no client was configured by hand.', checks: [{ is: 'leased', dev: 'PC10', cidr: '10.90.10.0/24' }, { is: 'uniqueIps' }] },
    ],
    debrief: 'Relay, pool, return route: all three are required for each VLAN. Two further VLANs would mean two lines on the router and two pools on the server. The printer keeps its address although nothing is set on it. If its network card is replaced, the reservation has to be adapted.',
  },
  {
    id: 'rogue-server', title: 'The home router in the office', minutes: 24, quietFeedback: true,
    scenario: 'Some employees on the first floor cannot reach the file server FILES (10.95.0.8). The official DHCP server DHCP1 distributes 10.95.0.100 and upwards. Somebody on the first floor has connected a home router. You cannot go there at the moment: the room is locked, the cable stays plugged in.',
    objectives: ['Prove a second DHCP server', 'Locate it through the MAC address table', 'Protect the network with DHCP snooping'],
    start: net().add('switch', 'SW-0', 520, 220).add('switch', 'SW-1', 270, 220).add('server', 'DHCP1', 710, 120, { ip: '10.95.0.5/24', services: { dhcp: { start: '10.95.0.100', end: '10.95.0.199', prefix: 24, gateway: '10.95.0.1', dns: '10.95.0.5' } } }).add('server', 'FILES', 710, 320, { ip: '10.95.0.8/24', services: { http: true } })
      .add('pc', 'EVA', 80, 90, { dhcp: true }).add('pc', 'FINN', 80, 220, { dhcp: true }).add('server', 'BOX', 150, 390, { ip: '192.168.0.1/24', services: { http: true, dhcp: { start: '192.168.0.10', end: '192.168.0.99', prefix: 24, gateway: '192.168.0.1', dns: '192.168.0.1' } } }).add('pc', 'GRETA', 470, 400, { dhcp: true })
      .wire('EVA SW-1:fa0/1', 'FINN SW-1:fa0/2', 'BOX SW-1:fa0/5', 'SW-1:fa0/8 SW-0:fa0/8', 'DHCP1 SW-0:fa0/1', 'FILES SW-0:fa0/2', 'GRETA SW-0:fa0/3').done(),
    palette: [], locked: ['EVA', 'FINN', 'GRETA', 'BOX', 'DHCP1', 'FILES'], tools: ['Terminal', 'Device settings', 'Packet view'],
    tasks: [
      { id: 't1', text: 'Compare the configuration of EVA and GRETA.', checks: [{ is: 'ran', dev: 'EVA', cmd: '^ipconfig' }, { is: 'ran', dev: 'GRETA', cmd: '^ipconfig' }] },
      { id: 't2', text: 'What is the cause?', options: ['A second DHCP server answers first', 'The pool of DHCP1 is exhausted', 'FILES has the wrong mask', 'SW-1 is in another VLAN'], checks: [{ is: 'choice', answer: 'A second DHCP server answers first' }], explain: 'EVA has an address from a foreign range. With an exhausted pool it would be 169.254.' },
      { id: 't3', text: 'Find the port of the foreign server: ping 192.168.0.1 from EVA, look at arp -a, then at the MAC address table of SW-1.', checks: [{ is: 'ran', dev: 'EVA', cmd: '^arp' }, { is: 'ran', dev: 'SW-1', cmd: '^sh(ow)?\\s+mac' }] },
      { id: 't4', text: 'Protect SW-1 with DHCP snooping. EVA and FINN receive addresses from DHCP1.', hint: 'Server answers must still be able to arrive through one port. Which one?', checks: [{ is: 'snooping', dev: 'SW-1' }, { is: 'leased', dev: 'EVA', cidr: '10.95.0.0/24' }, { is: 'leased', dev: 'FINN', cidr: '10.95.0.0/24' }] },
      { id: 't5', text: 'Protect SW-0 in the same way. GRETA still receives an address.', checks: [{ is: 'snooping', dev: 'SW-0' }, { is: 'leased', dev: 'GRETA', cidr: '10.95.0.0/24' }] },
      { id: 't6', text: 'Everyone reaches FILES.', checks: ['EVA', 'FINN', 'GRETA'].map((from) => ({ is: 'http' as const, from, target: 'FILES' })) },
    ],
    debrief: 'The home router is still connected and still answers, but the switch no longer lets its offers through. On SW-1 the uplink is trusted, on SW-0 the port of DHCP1. If you had trusted the port of the home router, the first floor would have been in the wrong network again. In practice, switching off fa0/5 would be the immediate measure and snooping the permanent one.',
  },
  {
    id: 'dns-differs', title: 'One name, two answers', minutes: 18, quietFeedback: true,
    scenario: 'Since yesterday’s move, portal.firm.test has been running on NEW (10.71.0.30). LENA sees the new portal, MARCO and NORA do not. OLD (10.71.0.20) still runs and shows the old portal. There are two DNS servers: NS1 (10.71.0.5) and NS2 (10.71.0.6).',
    objectives: ['Query DNS servers directly and compare', 'Separate server faults from client faults', 'Give every client a consistent configuration'],
    start: net().add('switch', 'SW1', 400, 220).add('pc', 'LENA', 90, 80, { ip: '10.71.0.101/24', dns: '10.71.0.5' }).add('pc', 'MARCO', 90, 220, { ip: '10.71.0.102/24', dns: '10.71.0.6' }).add('pc', 'NORA', 90, 360, { ip: '10.71.0.103/24', dns: '10.71.0.20' })
      .add('server', 'NS1', 400, 60, { ip: '10.71.0.5/24', services: { dns: { 'portal.firm.test': '10.71.0.30', 'ns1.firm.test': '10.71.0.5', 'ns2.firm.test': '10.71.0.6' } } }).add('server', 'NS2', 400, 390, { ip: '10.71.0.6/24', services: { dns: { 'portal.firm.test': '10.71.0.20', 'ns1.firm.test': '10.71.0.5', 'ns2.firm.test': '10.71.0.6' } } })
      .add('server', 'OLD', 700, 110, { ip: '10.71.0.20/24', services: { http: true } }).add('server', 'NEW', 700, 330, { ip: '10.71.0.30/24', services: { http: true } })
      .wire('LENA SW1', 'MARCO SW1', 'NORA SW1', 'NS1 SW1', 'NS2 SW1', 'OLD SW1', 'NEW SW1').done(),
    palette: [], locked: ['OLD', 'NEW', 'LENA'], tools: ['Terminal', 'Device settings'],
    tasks: [
      { id: 't1', text: 'From LENA, ask both DNS servers directly for portal.firm.test.', hint: 'nslookup portal.firm.test 10.71.0.5, then the same with 10.71.0.6', checks: [{ is: 'ran', dev: 'LENA', cmd: '^nslookup\\s+portal\\.firm\\.test\\.?\\s+10\\.71\\.0\\.5$' }, { is: 'ran', dev: 'LENA', cmd: '^nslookup\\s+portal\\.firm\\.test\\.?\\s+10\\.71\\.0\\.6$' }] },
      { id: 't2', text: 'What have the two queries proved?', options: ['NS2 delivers outdated data', 'MARCO’s cache is outdated', 'NEW is unreachable', 'The TTL has not expired yet'], checks: [{ is: 'choice', answer: 'NS2 delivers outdated data' }], explain: 'You asked the servers directly. Client caches are not involved.' },
      { id: 't3', text: 'NS2 gives the same answer as NS1. MARCO opens the new portal by name.', checks: [{ is: 'resolve', from: 'MARCO', name: 'portal.firm.test', answer: '10.71.0.30' }, { is: 'http', from: 'MARCO', target: 'portal.firm.test' }] },
      { id: 't4', text: 'NORA resolves the name too.', hint: 'Which server does NORA ask? Does DNS run there?', checks: [{ is: 'resolve', from: 'NORA', name: 'portal.firm.test', answer: '10.71.0.30' }, { is: 'http', from: 'NORA', target: 'portal.firm.test' }] },
      { id: 't5', text: 'Both servers know the name, also when asked by others.', checks: [{ is: 'resolve', from: 'LENA', name: 'portal.firm.test', answer: '10.71.0.30' }, { is: 'resolve', from: 'NS2', name: 'ns1.firm.test', answer: '10.71.0.5' }] },
    ],
    debrief: 'Two people, two different causes with nearly the same complaint: an outdated secondary and a client that asked a computer without a DNS service. In a real network NS2 would fetch the zone itself; there you would look for a serial number that was not increased or a blocked transfer. The last task requires NS2 itself to have a DNS server configured, which is often forgotten.',
  },
  {
    id: 'dns-or-not', title: 'It is DNS. Or is it?', minutes: 24, quietFeedback: true,
    scenario: 'Four users report: “DNS is broken.” TOM cannot open wiki.lab.test, UTA cannot open shop.lab.test, VERA cannot open crm.lab.test, WIM can open nothing at all by name. DNS server: NS (10.72.0.5). WIKI and CRM are in the local network, SHOP is behind R1. Only two of the four complaints have anything to do with DNS.',
    objectives: ['Separate name resolution from reachability', 'Repair the actual cause', 'Avoid treating symptoms'],
    start: net().add('switch', 'SW1', 300, 220).add('pc', 'TOM', 70, 70, { ip: '10.72.0.11/24', gateway: '10.72.0.1', dns: '10.72.0.5' }).add('pc', 'UTA', 70, 170, { ip: '10.72.0.12/24', gateway: '10.72.0.254', dns: '10.72.0.5' }).add('pc', 'VERA', 70, 270, { ip: '10.72.0.13/24', gateway: '10.72.0.1', dns: '10.72.0.5' }).add('pc', 'WIM', 70, 380, { ip: '10.72.0.14/24', gateway: '10.72.0.1', dns: '10.72.0.50' })
      .add('server', 'NS', 300, 50, { ip: '10.72.0.5/24', gateway: '10.72.0.1', services: { dns: { 'shop.lab.test': '172.31.7.10', 'crm.lab.test': '10.72.0.8', 'ns.lab.test': '10.72.0.5' } } }).add('server', 'WIKI', 230, 400, { ip: '10.72.0.7/24', services: { http: true } }).add('server', 'CRM', 390, 400, { ip: '10.72.0.8/24', services: { ssh: true } })
      .add('router', 'R1', 510, 220, { ips: { 'g0/0': '10.72.0.1/24', 'g0/1': '172.31.7.1/24' } }).add('server', 'SHOP', 700, 220, { ip: '172.31.7.10/24', gateway: '172.31.7.1', services: { http: true } })
      .wire('TOM SW1', 'UTA SW1', 'VERA SW1', 'WIM SW1', 'NS SW1', 'WIKI SW1', 'CRM SW1', 'R1:g0/0 SW1', 'R1:g0/1 SHOP').done(),
    palette: [], locked: ['R1', 'SHOP', 'WIKI'], tools: ['Terminal', 'Device settings', 'Packet view'],
    tasks: [
      { id: 't1', text: 'Which two complaints are not caused by DNS? Test before you answer.', options: ['UTA and VERA', 'TOM and WIM', 'TOM and UTA', 'VERA and WIM'], checks: [{ is: 'choice', answer: 'UTA and VERA' }], explain: 'For UTA and VERA, nslookup returns the right address. What follows fails.' },
      { id: 't2', text: 'Prove it: use nslookup on UTA for shop.lab.test and on VERA for crm.lab.test.', checks: [{ is: 'ran', dev: 'UTA', cmd: '^nslookup\\s+shop\\.lab\\.test' }, { is: 'ran', dev: 'VERA', cmd: '^nslookup\\s+crm\\.lab\\.test' }] },
      { id: 't3', text: 'TOM opens wiki.lab.test.', checks: [{ is: 'http', from: 'TOM', target: 'wiki.lab.test' }] },
      { id: 't4', text: 'UTA opens shop.lab.test.', checks: [{ is: 'http', from: 'UTA', target: 'shop.lab.test' }] },
      { id: 't5', text: 'VERA opens crm.lab.test.', hint: '“Connection refused” is an answer. From whom, and what does it say?', checks: [{ is: 'http', from: 'VERA', target: 'crm.lab.test' }] },
      { id: 't6', text: 'WIM opens all three pages by name.', checks: ['wiki', 'shop', 'crm'].map((n) => ({ is: 'http' as const, from: 'WIM', target: `${n}.lab.test` })) },
    ],
    debrief: 'TOM: the record was missing (non-existent domain). WIM: wrong DNS server (timeout). UTA: wrong gateway, the name resolved perfectly. VERA: the web service on CRM was off (connection refused). Three commands separate the cases: nslookup, ping, curl.',
  },
  {
    id: 'static-publish', title: 'Publish two servers, protect the third', minutes: 22,
    scenario: 'The provider has assigned the block 203.0.113.0/29 on the link: ISP is .1, R1 is .2. WEB (10.12.0.80) is to appear as 203.0.113.3, MAIL (10.12.0.25) as 203.0.113.4. DB (10.12.0.90) must remain unreachable from outside, but may use the Internet with R1’s own address.',
    objectives: ['Set up 1:1 mappings', 'Combine them with PAT', 'Verify from outside'],
    start: net().add('server', 'WEB', 80, 90, { ip: '10.12.0.80/24', gateway: '10.12.0.1', services: { http: true } }).add('server', 'MAIL', 80, 220, { ip: '10.12.0.25/24', gateway: '10.12.0.1', services: { http: true, ssh: true } }).add('server', 'DB', 80, 350, { ip: '10.12.0.90/24', gateway: '10.12.0.1', services: { http: true } }).add('switch', 'SW1', 240, 220)
      .add('router', 'R1', 400, 220, { ips: { 'g0/0': '10.12.0.1/24', 'g0/1': '203.0.113.2/29' }, routes: [{ dest: '0.0.0.0/0', nextHop: '203.0.113.1' }] }).add('router', 'ISP', 560, 220, { ips: { 'g0/0': '203.0.113.1/29', 'g0/1': '198.51.100.1/24' } }).add('pc', 'VISITOR', 720, 120, { ip: '198.51.100.77/24', gateway: '198.51.100.1' }).add('server', 'PARTNER', 720, 330, { ip: '198.51.100.9/24', gateway: '198.51.100.1', services: { http: true } }).add('switch', 'NET', 650, 220)
      .wire('WEB SW1', 'MAIL SW1', 'DB SW1', 'SW1 R1:g0/0', 'R1:g0/1 ISP:g0/0', 'ISP:g0/1 NET', 'VISITOR NET', 'PARTNER NET').done(),
    palette: [], locked: ['WEB', 'MAIL', 'DB', 'ISP', 'VISITOR', 'PARTNER'], tools: ['Device settings', 'Terminal', 'Packet view'],
    tasks: [
      { id: 't1', text: 'Enable NAT on R1 with g0/1 as the outside interface. DB reaches PARTNER and appears there as 203.0.113.2.', checks: [{ is: 'natted', from: 'DB', to: 'PARTNER', as: '203.0.113.2' }] },
      { id: 't2', text: 'VISITOR opens WEB at 203.0.113.3.', hint: 'A static entry without ports maps the entire address.', checks: [{ is: 'http', from: 'VISITOR', target: '203.0.113.3' }] },
      { id: 't3', text: 'MAIL is reachable from outside at 203.0.113.4 and also appears with this address when it starts a connection itself.', checks: [{ is: 'http', from: 'VISITOR', target: '203.0.113.4' }, { is: 'natted', from: 'MAIL', to: 'PARTNER', as: '203.0.113.4' }] },
      { id: 't4', text: 'Look at the translation table of R1.', checks: [{ is: 'ran', dev: 'R1', cmd: '^sh(ow)?\\s+ip\\s+nat' }] },
      { id: 't5', text: 'DB is not reachable from outside at any of the public addresses.', checks: [{ is: 'http', from: 'VISITOR', target: '203.0.113.2', ok: false }, { is: 'natted', from: 'DB', to: 'PARTNER', as: '203.0.113.2' }] },
      { id: 't6', text: 'VISITOR also reaches SSH on MAIL (port 22) at 203.0.113.4. Why?', options: ['1:1 NAT maps all ports, a filter is missing', 'SSH is always permitted from the outside', 'R1 forwards port 22 to all servers', 'VISITOR has used the correct password'], checks: [{ is: 'choice', answer: '1:1 NAT maps all ports, a filter is missing' }], explain: 'Translation is not permission. An access rule must restrict what may be reached.' },
    ],
    debrief: 'Two addresses appear on no interface, and yet R1 answers ARP requests for them. DB is protected only because no entry exists for it. In a real network you would add rules: 80/443 to WEB, 25 to MAIL, nothing else.',
  },
  {
    id: 'camera-one-name', title: 'One name, inside and outside', minutes: 24,
    scenario: 'The workshop’s web service on CAM (192.168.7.90) is to be reachable by everyone under cam.shop.test: from outside through R1’s only public address 203.0.113.18, from inside on the direct path. PUBDNS serves the Internet, INDNS the office. OFFICE uses INDNS, CLIENT uses PUBDNS. R1 does not support hairpin NAT.',
    objectives: ['Write a port forwarding rule', 'Provide split DNS', 'Publish no more than necessary'],
    start: net().add('pc', 'OFFICE', 80, 90, { ip: '192.168.7.20/24', gateway: '192.168.7.1', dns: '192.168.7.5' }).add('server', 'INDNS', 80, 210, { ip: '192.168.7.5/24', gateway: '192.168.7.1', services: { dns: { 'cam.shop.test': '203.0.113.18' } } }).add('server', 'CAM', 80, 350, { ip: '192.168.7.90/24', gateway: '192.168.7.1', services: { http: true, ssh: true } }).add('switch', 'SW1', 240, 220)
      .add('router', 'R1', 390, 220, { ips: { 'g0/0': '192.168.7.1/24', 'g0/1': '203.0.113.18/30' }, routes: [{ dest: '0.0.0.0/0', nextHop: '203.0.113.17' }], nat: { outside: 'g0/1', overload: true, statics: [] } }).add('router', 'ISP', 540, 220, { ips: { 'g0/0': '203.0.113.17/30', 'g0/1': '198.51.100.1/24' } }).add('switch', 'NET', 640, 220).add('server', 'PUBDNS', 730, 100, { ip: '198.51.100.53/24', gateway: '198.51.100.1', services: { dns: { 'www.example.test': '198.51.100.7' } } }).add('pc', 'CLIENT', 730, 340, { ip: '198.51.100.60/24', gateway: '198.51.100.1', dns: '198.51.100.53' })
      .wire('OFFICE SW1', 'INDNS SW1', 'CAM SW1', 'SW1 R1:g0/0', 'R1:g0/1 ISP:g0/0', 'ISP:g0/1 NET', 'PUBDNS NET', 'CLIENT NET').done(),
    palette: [], locked: ['OFFICE', 'CAM', 'ISP', 'CLIENT'], tools: ['Device settings', 'Terminal', 'Packet view'],
    tasks: [
      { id: 't1', text: 'Forward TCP 80 of the public address to CAM. CLIENT opens http://203.0.113.18.', checks: [{ is: 'http', from: 'CLIENT', target: '203.0.113.18' }] },
      { id: 't2', text: 'CLIENT opens the page as cam.shop.test.', hint: 'Which DNS server does CLIENT ask?', checks: [{ is: 'http', from: 'CLIENT', target: 'cam.shop.test' }] },
      { id: 't3', text: 'OFFICE uses the same name, but the public address does not work from inside. Why?', options: ['R1 only translates packets arriving on the outside interface', 'CAM refuses connections that come from its own network', 'The name does not exist for computers inside', 'OFFICE has the wrong gateway for public addresses'], checks: [{ is: 'choice', answer: 'R1 only translates packets arriving on the outside interface' }], explain: 'That is the hairpin problem. The rule applies to visitors from outside.' },
      { id: 't4', text: 'OFFICE opens cam.shop.test on the direct path.', checks: [{ is: 'resolve', from: 'OFFICE', name: 'cam.shop.test', answer: '192.168.7.90' }, { is: 'http', from: 'OFFICE', target: 'cam.shop.test' }] },
      { id: 't5', text: 'SSH on CAM cannot be reached from outside.', checks: [{ is: 'http', from: 'CLIENT', target: '203.0.113.18', port: 22, ok: false }, { is: 'http', from: 'CLIENT', target: '203.0.113.18' }] },
    ],
    debrief: 'One rule for one port, and two DNS views. Split DNS requires the external and internal port to be the same, as DNS does not know any ports. For a real camera, which only your own people need to see, a VPN would be the better choice: then nothing is published at all.',
  },
  {
    id: 'nat-faults', title: 'Translation or routing?', minutes: 26, quietFeedback: true,
    scenario: 'A new router R1 was installed. Nobody has Internet access, and the web server SHOP (10.14.0.80), which should be reachable at 203.0.113.35, is not accessible either. According to the plan: outside interface g0/1 (203.0.113.34/29), provider .33, PAT for all, 1:1 for SHOP. Four independent faults are waiting.',
    objectives: ['Work through a checklist', 'Tell missing translation from missing routes', 'Verify inbound and outbound separately'],
    start: net().add('pc', 'PC1', 80, 100, { ip: '10.14.0.10/24', gateway: '10.14.0.1' }).add('server', 'SHOP', 80, 340, { ip: '10.14.0.80/24', gateway: '10.14.0.254', services: { http: true } }).add('switch', 'SW1', 240, 220)
      .add('router', 'R1', 400, 220, { ips: { 'g0/0': '10.14.0.1/24', 'g0/1': '203.0.113.34/29' }, routes: [{ dest: '0.0.0.0/0', nextHop: '203.0.113.43' }], nat: { outside: 'g0/0', overload: true, statics: [{ ext: '203.0.113.35', int: '10.14.0.8' }] } }).add('router', 'ISP', 560, 220, { ips: { 'g0/0': '203.0.113.33/29', 'g0/1': '198.51.100.1/24' } }).add('server', 'WEB', 730, 220, { ip: '198.51.100.7/24', gateway: '198.51.100.1', services: { http: true } })
      .wire('PC1 SW1', 'SHOP SW1', 'SW1 R1:g0/0', 'R1:g0/1 ISP:g0/0', 'ISP:g0/1 WEB').done(),
    palette: [], locked: ['PC1', 'ISP', 'WEB'], tools: ['Terminal', 'Device settings', 'Packet view'],
    tasks: [
      { id: 't1', text: 'R1 itself reaches WEB (198.51.100.7). Check this first: without routing there is no translation.', checks: [{ is: 'pingIp', from: 'R1', ip: '198.51.100.7' }] },
      { id: 't2', text: 'PC1 opens the page on WEB, translated to 203.0.113.34.', checks: [{ is: 'http', from: 'PC1', target: 'WEB' }, { is: 'natted', from: 'PC1', to: 'WEB', as: '203.0.113.34' }] },
      { id: 't3', text: 'SHOP appears outside as 203.0.113.35.', checks: [{ is: 'natted', from: 'SHOP', to: 'WEB', as: '203.0.113.35' }] },
      { id: 't4', text: 'WEB opens the shop at 203.0.113.35.', checks: [{ is: 'http', from: 'WEB', target: '203.0.113.35' }] },
      { id: 't5', text: 'Look at the translation table. What does an empty table after an attempt by PC1 mean?', options: ['The packet was never translated: route, marking or list', 'The remote server is off, so nothing was entered', 'The reply was lost, so the entry was deleted', 'PC1 has asked too often and was blocked'], checks: [{ is: 'choice', answer: 'The packet was never translated: route, marking or list' }, { is: 'ran', dev: 'R1', cmd: '^sh(ow)?\\s+ip\\s+nat' }], explain: 'If the server were off or the reply lost, there would nevertheless be an entry.' },
    ],
    debrief: 'Wrong next hop, wrong outside interface, wrong internal address in the static entry, wrong gateway on the server. The last one only affects the server: its replies went to an address that does not exist. Checking in the order route, marking, entry, way back finds all four without guessing.',
  },
  {
    id: 'bastion-host', title: 'One door instead of three', minutes: 22,
    scenario: 'An audit complains: administrators reach WEB, DB and FILES directly from the Internet by SSH. In future there is to be a single entrance: the bastion host JUMP (172.18.5.10) in the DMZ. ADMIN is a home-office PC on the Internet. The rules on FW1 were made “temporarily” three years ago.',
    objectives: ['Replace broad rules by precise ones', 'Permit administration only through a jump host', 'Keep the service running during the change'],
    start: net().add('server', 'DB', 90, 100, { ip: '10.33.0.20/24', gateway: '10.33.0.1', services: { ssh: true } }).add('server', 'FILES', 90, 340, { ip: '10.33.0.30/24', gateway: '10.33.0.1', services: { ssh: true, http: true } }).add('switch', 'SW1', 230, 220)
      .add('firewall', 'FW1', 400, 220, { ips: { inside: '10.33.0.1/24', outside: '203.0.113.1/24', dmz: '172.18.5.1/24' }, acl: [{ action: 'permit', proto: 'tcp', src: 'any', dst: '10.33.0.0/24', port: 22 }, { action: 'permit', proto: 'any', src: 'any', dst: '172.18.5.0/24' }, { action: 'permit', proto: 'any', src: '10.33.0.0/24', dst: 'any' }] })
      .add('switch', 'SW2', 400, 380).add('server', 'JUMP', 280, 450, { ip: '172.18.5.10/24', gateway: '172.18.5.1', services: { ssh: true } }).add('server', 'WEB', 530, 450, { ip: '172.18.5.80/24', gateway: '172.18.5.1', services: { http: true, ssh: true } })
      .add('switch', 'NET', 600, 220).add('pc', 'ADMIN', 740, 120, { ip: '203.0.113.50/24', gateway: '203.0.113.1' }).add('pc', 'STRANGER', 740, 320, { ip: '203.0.113.99/24', gateway: '203.0.113.1' })
      .wire('DB SW1', 'FILES SW1', 'SW1 FW1:inside', 'FW1:dmz SW2', 'JUMP SW2', 'WEB SW2', 'FW1:outside NET', 'ADMIN NET', 'STRANGER NET').done(),
    palette: [], locked: ['DB', 'FILES', 'JUMP', 'WEB', 'ADMIN', 'STRANGER'], tools: ['Device settings', 'Terminal', 'Packet view'],
    tasks: [
      { id: 't1', text: 'From outside, nobody reaches DB or FILES any more, neither by SSH nor in any other way. Not even ADMIN.', checks: [...['ADMIN', 'STRANGER'].flatMap((f) => ['10.33.0.20', '10.33.0.30'].map((t) => ({ is: 'http' as const, from: f, target: t, port: 22, ok: false }))), { is: 'closed', dev: 'FW1', from: '203.0.113.0/24', to: '10.33.0.0/24' }] },
      { id: 't2', text: 'The website on WEB remains accessible to everyone, and DB still reaches the outside.', checks: [{ is: 'http', from: 'STRANGER', target: '172.18.5.80' }, { is: 'http', from: 'ADMIN', target: '172.18.5.80' }, { is: 'ping', from: 'DB', to: 'ADMIN' }] },
      { id: 't3', text: 'Apart from the website on WEB, only SSH to JUMP is open from outside. WEB itself cannot be reached by SSH.', checks: [{ is: 'http', from: 'ADMIN', target: '172.18.5.10', port: 22 }, { is: 'http', from: 'ADMIN', target: '172.18.5.80', port: 22, ok: false }, { is: 'http', from: 'STRANGER', target: '172.18.5.80', port: 22, ok: false }, { is: 'closed', dev: 'FW1', from: '203.0.113.0/24', to: '172.18.5.0/24', except: [{ proto: 'tcp', port: 80, dst: 'WEB' }, { proto: 'tcp', port: 22, dst: 'JUMP' }] }] },
      { id: 't4', text: 'JUMP reaches DB and FILES by SSH. Nothing else in the DMZ reaches the inside.', hint: 'WEB and JUMP are in the same network. A rule for the entire DMZ would be too broad.', checks: [{ is: 'http', from: 'JUMP', target: '10.33.0.20', port: 22 }, { is: 'http', from: 'JUMP', target: '10.33.0.30', port: 22 }, { is: 'http', from: 'WEB', target: '10.33.0.20', port: 22, ok: false }, { is: 'http', from: 'WEB', target: '10.33.0.30', port: 22, ok: false }, { is: 'closed', dev: 'FW1', from: '172.18.5.0/24', to: '10.33.0.0/24', except: [{ src: 'JUMP' }] }] },
      { id: 't5', text: 'STRANGER can still open a connection to port 22 of JUMP. What protects it now?', options: ['Keys and a second factor, plus monitoring', 'Its address, which nobody outside can know', 'The implicit deny at the end of the rules', 'The DMZ, because it is a network of its own'], checks: [{ is: 'choice', answer: 'Keys and a second factor, plus monitoring' }], explain: 'The door is open so that someone can knock. Who gets in is decided by the login. If administrators have fixed addresses, restrict the source as well.' },
    ],
    debrief: 'Three broad rules have become a few precise ones. The simulator only checks whether port 22 is reachable, not the login itself. WEB in the DMZ can still reach JUMP directly, since both are in the same network and the firewall does not see that traffic: private VLANs or a DMZ of its own would close this gap.',
  },
  {
    id: 'cold-start', title: 'After the power failure', minutes: 26, quietFeedback: true,
    scenario: 'The whole building was without power for four hours. Everything is running again, but not properly: the DHCP server INFRA has lost its unsaved address and services, NS1 answers no names, and the intranet does not open. DESK1 and DESK2 obtain their addresses automatically. Plan: router 10.45.0.1, NS1 10.45.0.5, INFRA 10.45.0.6, INTRA 10.45.0.80, pool 10.45.0.100–199.',
    objectives: ['Start services in the order of their dependencies', 'Restore a DHCP and DNS service from a plan', 'Derive measures against a repetition'],
    start: net().add('switch', 'SW1', 380, 220).add('pc', 'DESK1', 100, 120, { dhcp: true }).add('pc', 'DESK2', 100, 320, { dhcp: true }).add('server', 'NS1', 380, 60, { ip: '10.45.0.5/24', gateway: '10.45.0.1' }).add('server', 'INFRA', 620, 90, {}).add('server', 'INTRA', 620, 350, { ip: '10.45.0.80/24', gateway: '10.45.0.1' }).add('router', 'R1', 380, 390, { ips: { 'g0/0': '10.45.0.1/24' }, ports: { 'g0/0': { up: false } } })
      .wire('DESK1 SW1', 'DESK2 SW1', 'NS1 SW1', 'INFRA SW1', 'INTRA SW1', 'R1:g0/0 SW1').done(),
    palette: [], locked: [], tools: ['Terminal', 'Device settings'],
    tasks: [
      { id: 't1', text: 'In which order do you proceed?', options: ['Network, DNS, DHCP, application', 'Application, DHCP, DNS, network', 'DHCP, application, network, DNS', 'All PCs first'], checks: [{ is: 'choice', answer: 'Network, DNS, DHCP, application' }], explain: 'Each level needs those before it. DHCP distributes the DNS address, so DNS should already be answering.' },
      { id: 't2', text: 'NS1 reaches the router.', checks: [{ is: 'ping', from: 'NS1', to: 'R1' }] },
      { id: 't3', text: 'NS1 answers intra.office.test with 10.45.0.80.', checks: [{ is: 'resolve', from: 'NS1', name: 'intra.office.test', answer: '10.45.0.80' }] },
      { id: 't4', text: 'INFRA has its planned address again and supplies DESK1 and DESK2 completely.', hint: 'Range, prefix, gateway and DNS server of the pool.', checks: [{ is: 'address', dev: 'INFRA', ip: '10.45.0.6/24' }, { is: 'range', dev: 'INFRA', start: '10.45.0.100', end: '10.45.0.199', gateway: '10.45.0.1', dns: '10.45.0.5' }, { is: 'leased', dev: 'DESK1', cidr: '10.45.0.0/24' }, { is: 'leased', dev: 'DESK2', cidr: '10.45.0.0/24' }, { is: 'ping', from: 'DESK1', to: 'INFRA' }, { is: 'pingIp', from: 'DESK1', ip: '10.45.0.6' }] },
      { id: 't5', text: 'Both desks open the intranet by name.', checks: ['DESK1', 'DESK2'].map((f) => ({ is: 'http' as const, from: f, target: 'intra.office.test' })) },
      { id: 't6', text: 'What prevents this from happening next time?', options: ['Save configurations, start services automatically, test the restart once a year', 'Replace the router by a faster one that restarts within a few seconds', 'Set longer leases, so that the computers keep their addresses for a week', 'Restart all the devices every night and check the lights in the morning'], checks: [{ is: 'choice', answer: 'Save configurations, start services automatically, test the restart once a year' }], explain: 'All the faults had existed for a long time. The power failure only made them visible.' },
    ],
    debrief: 'Settings that exist only in memory and services nobody has set to start automatically remain hidden for years. A written start order, a UPS and a planned restart test turn a lost day into half an hour.',
  },
  {
    id: 'wifi-four', title: '“Wi-Fi is bad”, four times', minutes: 26, quietFeedback: true,
    scenario: 'Four people complain about the Wi-Fi called STUDIO (passphrase Green-Lamp-58). IDA cannot connect at all, JON is connected but has no usable address, KIM has an address but cannot open anything by name, and LEO cannot open the Internet page WEB although all internal pages work. AP1 and AP2 are access points in VLAN 20, SRV (10.52.0.5) provides DHCP, DNS and the intranet, R1 (10.52.0.1) leads to WEB.',
    objectives: ['Assign each complaint to client, air or wire', 'Repair the cause and not the symptom', 'Verify from the point of view of each user'],
    start: net().add('laptop', 'IDA', 70, 70, { dhcp: true, wifi: { ssid: 'STUDIO', key: 'green-lamp-58' } }).add('laptop', 'KIM', 70, 180, { dhcp: true, dns: '10.52.0.50', wifi: { ssid: 'STUDIO', key: 'Green-Lamp-58' } }).add('laptop', 'JON', 70, 290, { dhcp: true, wifi: { ssid: 'STUDIO', key: 'Green-Lamp-58' } }).add('laptop', 'LEO', 70, 400, { ip: '10.52.0.44/24', gateway: '10.52.0.11', dns: '10.52.0.5', wifi: { ssid: 'STUDIO', key: 'Green-Lamp-58' } })
      .add('ap', 'AP1', 230, 120, { wifi: { ssid: 'STUDIO', key: 'Green-Lamp-58' } }).add('ap', 'AP2', 230, 350, { wifi: { ssid: 'STUDIO', key: 'Green-Lamp-58' } })
      .add('switch', 'SW1', 400, 230, { ports: { 'fa0/1': { vlan: 20 }, 'fa0/2': { vlan: 20 }, 'fa0/3': { vlan: 20 }, 'fa0/4': { vlan: 20 } } }).add('ap', 'AP3', 230, 235, { wifi: { ssid: 'STUDIO', key: 'Green-Lamp-58' } })
      .add('server', 'SRV', 560, 100, { ip: '10.52.0.5/24', gateway: '10.52.0.1', services: { http: true, dhcp: { start: '10.52.0.100', end: '10.52.0.149', prefix: 24, gateway: '10.52.0.1', dns: '10.52.0.5' }, dns: { 'intra.studio.test': '10.52.0.5', 'web.example.test': '198.51.100.7' } } }).add('router', 'R1', 560, 350, { ips: { 'g0/0': '10.52.0.1/24', 'g0/1': '198.51.100.1/24' } }).add('server', 'WEB', 730, 350, { ip: '198.51.100.7/24', gateway: '198.51.100.1', services: { http: true } })
      .wire('SW1:fa0/1 AP1', 'SW1:fa0/2 AP2', 'SW1:fa0/3 SRV', 'SW1:fa0/4 R1:g0/0', 'SW1:fa0/5 AP3', 'R1:g0/1 WEB', 'IDA AP1', 'KIM AP1', 'JON AP3', 'LEO AP2').done(),
    palette: [], locked: ['AP1', 'AP2', 'AP3', 'SRV', 'R1', 'WEB'], tools: ['Terminal', 'Device settings', 'Packet view'],
    tasks: [
      { id: 't1', text: 'Which complaint is really located in the radio part, i.e. before DHCP?', options: ['IDA', 'JON', 'KIM', 'LEO'], checks: [{ is: 'choice', answer: 'IDA' }], explain: 'IDA fails when joining. All the others are associated; their faults lie on the wire or in the settings.' },
      { id: 't2', text: 'IDA receives an address and opens intra.studio.test.', checks: [{ is: 'leased', dev: 'IDA', cidr: '10.52.0.0/24' }, { is: 'http', from: 'IDA', target: 'intra.studio.test' }] },
      { id: 't3', text: 'JON receives an address and opens intra.studio.test.', hint: 'JON is the only one on AP3. Follow the cable to the switch.', checks: [{ is: 'leased', dev: 'JON', cidr: '10.52.0.0/24' }, { is: 'http', from: 'JON', target: 'intra.studio.test' }] },
      { id: 't4', text: 'KIM opens intra.studio.test and web.example.test.', checks: [{ is: 'http', from: 'KIM', target: 'intra.studio.test' }, { is: 'http', from: 'KIM', target: 'web.example.test' }] },
      { id: 't5', text: 'LEO opens web.example.test, with an address from the DHCP server like everyone else.', checks: [{ is: 'leased', dev: 'LEO', cidr: '10.52.0.0/24' }, { is: 'http', from: 'LEO', target: 'web.example.test' }] },
    ],
    debrief: 'One wrong letter in a passphrase, one switch port in the wrong VLAN, one manually entered DNS server, one manually entered gateway. Four “Wi-Fi” complaints, one of which concerned Wi-Fi. The simulator does not model signal strength or interference; in reality you would additionally check RSSI, SNR and the retry rate.',
  },
  {
    id: 'flat-network', title: 'One infected PC and the backup', minutes: 28,
    scenario: 'In the workshop’s flat network, every PC reaches the BACKUP server. That must end. The firewall FW1 already has a second interface (dmz), connected to the server-room switch SW2; the cable from there to SW1 (fa0/7) is already in VLAN 20. Move FILES and BACKUP into a server zone: VLAN 20, network 10.61.20.0/24, gateway 10.61.20.1. Office: VLAN 10, 10.61.0.0/24, gateway 10.61.0.1. ADMIN (10.61.0.10) administers the servers by SSH; all others only need the web interface of FILES.',
    objectives: ['Divide a flat network into zones', 'Translate a zone matrix into rules', 'Check what must no longer work'],
    start: net().add('pc', 'ADMIN', 80, 80, { ip: '10.61.0.10/24', gateway: '10.61.0.1' }).add('pc', 'DESK1', 80, 210, { ip: '10.61.0.21/24', gateway: '10.61.0.1' }).add('pc', 'DESK2', 80, 340, { ip: '10.61.0.22/24', gateway: '10.61.0.1' })
      .add('switch', 'SW1', 300, 210, { ports: { 'fa0/1': { vlan: 10 }, 'fa0/2': { vlan: 10 }, 'fa0/3': { vlan: 10 }, 'fa0/4': { vlan: 10 }, 'fa0/5': { vlan: 10 }, 'fa0/6': { vlan: 10 }, 'fa0/7': { vlan: 20 } } })
      .add('switch', 'SW2', 480, 360, { ports: { 'fa0/1': { vlan: 20 }, 'fa0/2': { vlan: 20 } } })
      .add('server', 'FILES', 300, 60, { ip: '10.61.0.50/24', gateway: '10.61.0.1', services: { http: true, ssh: true } }).add('server', 'BACKUP', 300, 380, { ip: '10.61.0.60/24', gateway: '10.61.0.1', services: { ssh: true, http: true } })
      .add('firewall', 'FW1', 530, 210, { ips: { inside: '10.61.0.1/24', dmz: '10.61.20.1/24', outside: '198.51.100.1/24' }, acl: [{ action: 'permit', proto: 'any', src: '10.61.0.0/24', dst: 'any' }] }).add('server', 'INTERNET', 740, 210, { ip: '198.51.100.7/24', gateway: '198.51.100.1', services: { http: true } })
      .wire('ADMIN SW1:fa0/1', 'DESK1 SW1:fa0/2', 'DESK2 SW1:fa0/3', 'FILES SW1:fa0/4', 'BACKUP SW1:fa0/5', 'FW1:inside SW1:fa0/6', 'SW1:fa0/7 SW2:fa0/1', 'FW1:dmz SW2:fa0/2', 'FW1:outside INTERNET').done(),
    palette: [], locked: ['ADMIN', 'DESK1', 'DESK2', 'SW2', 'INTERNET'], tools: ['Device settings', 'Terminal', 'Packet view'],
    tasks: [
      { id: 't1', text: 'FILES and BACKUP are in VLAN 20 with addresses from 10.61.20.0/24 and reach their new gateway.', checks: [{ is: 'vlan', dev: 'FILES', vlan: 20 }, { is: 'vlan', dev: 'BACKUP', vlan: 20 }, { is: 'addressIn', dev: 'FILES', cidr: '10.61.20.0/24' }, { is: 'addressIn', dev: 'BACKUP', cidr: '10.61.20.0/24' }, { is: 'pingIp', from: 'FILES', ip: '10.61.20.1' }, { is: 'pingIp', from: 'BACKUP', ip: '10.61.20.1' }] },
      { id: 't2', text: 'DESK1 and DESK2 open the web interface of FILES.', checks: [{ is: 'http', from: 'DESK1', target: 'FILES' }, { is: 'http', from: 'DESK2', target: 'FILES' }] },
      { id: 't3', text: 'Apart from the web interface of FILES, the desks reach nothing in the server zone: neither BACKUP nor SSH on FILES.', checks: [...['DESK1', 'DESK2'].flatMap((f) => [{ is: 'ping' as const, from: f, to: 'BACKUP', ok: false }, { is: 'http' as const, from: f, target: 'BACKUP', port: 22, ok: false }, { is: 'http' as const, from: f, target: 'BACKUP', ok: false }, { is: 'http' as const, from: f, target: 'FILES', port: 22, ok: false }]), { is: 'closed', dev: 'FW1', from: '10.61.0.0/24', to: '10.61.20.0/24', except: [{ src: 'ADMIN' }, { proto: 'tcp', port: 80, dst: 'FILES' }] }] },
      { id: 't4', text: 'ADMIN reaches both servers by SSH, and BACKUP can fetch data from FILES by SSH.', checks: [{ is: 'http', from: 'ADMIN', target: 'FILES', port: 22 }, { is: 'http', from: 'ADMIN', target: 'BACKUP', port: 22 }, { is: 'http', from: 'BACKUP', target: 'FILES', port: 22 }] },
      { id: 't5', text: 'All desks still reach the Internet, the servers do not. Nothing comes in from the Internet.', checks: [{ is: 'http', from: 'DESK1', target: 'INTERNET' }, { is: 'http', from: 'ADMIN', target: 'INTERNET' }, { is: 'http', from: 'BACKUP', target: 'INTERNET', ok: false }, { is: 'http', from: 'FILES', target: 'INTERNET', ok: false }, { is: 'closed', dev: 'FW1', from: '10.61.20.0/24', to: '198.51.100.0/24' }, { is: 'closed', dev: 'FW1', from: '198.51.100.0/24', to: '10.61.0.0/16' }] },
      { id: 't6', text: 'FILES could still reach BACKUP directly. Why does the firewall not prevent this?', options: ['Both are in the same VLAN, the traffic never passes the firewall', 'The rule for ADMIN also permits SSH between the two servers', 'Servers are always permitted to open SSH to each other', 'The implicit deny is missing at the end of the rule set'], checks: [{ is: 'choice', answer: 'Both are in the same VLAN, the traffic never passes the firewall' }], explain: 'For a real network, BACKUP deserves a zone of its own. Microsegmentation or a private VLAN would be alternatives.' },
    ],
    debrief: 'An infected desk now only sees one web page of the file server. VLANs alone would not have achieved this, only the rules between them do. The simulator does not check who logs in; if ADMIN is taken over, everything is open, which is why administrators use a separate, specially protected computer.',
  },
  {
    id: 'contain-outbreak', title: 'Twenty minutes', minutes: 26, quietFeedback: true,
    scenario: '14:02: The monitoring reports that DESK3 (10.66.0.23) scans the network and contacts C2 (198.51.100.66) every minute. The till POS and the web server SHOP must remain in operation. FORENSICS (10.66.0.90) is already connected in the quarantine VLAN 99 (fa0/8 of SW1). FW1 separates the inside from the Internet.',
    objectives: ['Isolate a host without switching it off', 'Cut off the control server for everyone', 'Keep unaffected services running'],
    start: net().add('pc', 'DESK1', 70, 70, { ip: '10.66.0.21/24', gateway: '10.66.0.1' }).add('pc', 'DESK3', 70, 200, { ip: '10.66.0.23/24', gateway: '10.66.0.1' }).add('pc', 'POS', 70, 330, { ip: '10.66.0.40/24', gateway: '10.66.0.1' }).add('switch', 'SW1', 280, 200, { ports: { 'fa0/8': { vlan: 99 } } }).add('pc', 'FORENSICS', 280, 380, { ip: '10.66.0.90/24' }).add('server', 'SHOP', 280, 50, { ip: '10.66.0.80/24', gateway: '10.66.0.1', services: { http: true } })
      .add('firewall', 'FW1', 480, 200, { ips: { inside: '10.66.0.1/24', outside: '198.51.100.1/24' }, acl: [{ action: 'permit', proto: 'any', src: '10.66.0.0/24', dst: 'any' }, { action: 'permit', proto: 'tcp', src: 'any', dst: '10.66.0.80', port: 80 }] }).add('switch', 'NET', 610, 200).add('server', 'C2', 750, 90, { ip: '198.51.100.66/24', gateway: '198.51.100.1', services: { http: true } }).add('server', 'BANK', 750, 310, { ip: '198.51.100.20/24', gateway: '198.51.100.1', services: { http: true } })
      .wire('DESK1 SW1:fa0/1', 'DESK3 SW1:fa0/3', 'POS SW1:fa0/4', 'SHOP SW1:fa0/5', 'FORENSICS SW1:fa0/8', 'FW1:inside SW1:fa0/7', 'FW1:outside NET', 'C2 NET', 'BANK NET').done(),
    palette: [], locked: ['DESK1', 'DESK3', 'POS', 'SHOP', 'FORENSICS', 'C2', 'BANK'], tools: ['Device settings', 'Terminal', 'Packet view'],
    tasks: [
      { id: 't1', text: 'What is the right first step?', options: ['Isolate DESK3 at the switch and leave it running', 'Switch DESK3 off', 'Restore DESK3 from the backup', 'Disconnect the whole company from the Internet'], checks: [{ is: 'choice', answer: 'Isolate DESK3 at the switch and leave it running' }], explain: 'Memory and connections are evidence. And only one host is known to be affected.' },
      { id: 't2', text: 'DESK3 no longer reaches DESK1, POS, SHOP or the Internet.', checks: [...['DESK1', 'POS', 'SHOP', 'BANK', 'C2'].map((t) => ({ is: 'ping' as const, from: 'DESK3', to: t, ok: false }))] },
      { id: 't3', text: 'FORENSICS reaches DESK3 to secure evidence.', hint: 'A port that is shut down isolates too, but nobody can get to it any more.', checks: [{ is: 'ping', from: 'FORENSICS', to: 'DESK3' }] },
      { id: 't4', text: 'Nobody inside can contact C2 any more, not even hosts that have not yet been noticed.', checks: [...['DESK1', 'POS', 'SHOP'].flatMap((f) => [{ is: 'ping' as const, from: f, to: 'C2', ok: false }, { is: 'http' as const, from: f, target: 'C2', ok: false }]), { is: 'closed', dev: 'FW1', from: '10.66.0.0/24', to: '198.51.100.66' }] },
      { id: 't5', text: 'POS still reaches BANK, and visitors still open SHOP. Nothing else has been opened from the Internet.', checks: [{ is: 'http', from: 'POS', target: 'BANK' }, { is: 'http', from: 'BANK', target: 'SHOP' }, { is: 'http', from: 'DESK1', target: 'BANK' }, { is: 'closed', dev: 'FW1', from: '198.51.100.0/24', to: '10.66.0.0/24', except: [{ proto: 'tcp', port: 80, dst: 'SHOP' }] }] },
      { id: 't6', text: 'What do you check next?', options: ['Which other hosts have contacted 198.51.100.66', 'Whether DESK3 can go back into the office VLAN', 'How often POS has contacted BANK since then', 'Nothing more, the incident ends with the block'], checks: [{ is: 'choice', answer: 'Which other hosts have contacted 198.51.100.66' }], explain: 'The hit counter of your new block and the DNS and flow logs show further affected hosts.' },
    ],
    debrief: 'One port, one rule, and the business kept running. Eradication comes next: reinstall DESK3, change all passwords used on it, close the entry point, and only then restore. In reality, C2 often uses several addresses and names, so block by name in DNS as well.',
  },
  {
    id: 'one-pc', title: 'One PC, one service', minutes: 15,
    scenario: 'NINA cannot open the ERP system (erp.corp.test). OTTO at the next desk can. NINA’s Internet access and the internal DNS server work. Two colleagues have already “checked the firewall”.',
    objectives: ['Compare a faulty host with a working one', 'Explain why only one destination is affected', 'Change only what is wrong'],
    start: net().add('pc', 'NINA', 80, 110, { ip: '10.81.1.20/16', gateway: '10.81.1.1', dns: '10.81.1.5' }).add('pc', 'OTTO', 80, 320, { ip: '10.81.1.21/24', gateway: '10.81.1.1', dns: '10.81.1.5' }).add('switch', 'SW1', 250, 210).add('server', 'NS', 250, 60, { ip: '10.81.1.5/24', gateway: '10.81.1.1', services: { dns: { 'erp.corp.test': '10.81.5.10', 'www.example.test': '198.51.100.7' } } })
      .add('router', 'R1', 430, 210, { ips: { 'g0/0': '10.81.1.1/24', 'g0/1': '10.81.5.1/24', 'g0/2': '198.51.100.1/24' } }).add('server', 'ERP', 660, 110, { ip: '10.81.5.10/24', gateway: '10.81.5.1', services: { http: true } }).add('server', 'WEB', 660, 320, { ip: '198.51.100.7/24', gateway: '198.51.100.1', services: { http: true } })
      .wire('NINA SW1', 'OTTO SW1', 'NS SW1', 'SW1 R1:g0/0', 'R1:g0/1 ERP', 'R1:g0/2 WEB').done(),
    palette: [], locked: ['OTTO', 'NS', 'R1', 'ERP', 'WEB'], tools: ['Terminal', 'Device settings', 'Packet view'],
    tasks: [
      { id: 't1', text: 'Compare the IP configuration of NINA and OTTO.', checks: [{ is: 'ran', dev: 'NINA', cmd: '^(ipconfig|ip\\s+a)' }, { is: 'ran', dev: 'OTTO', cmd: '^(ipconfig|ip\\s+a)' }] },
      { id: 't2', text: 'Why does only the ERP system fail for NINA?', hint: 'Would NINA send a packet for 10.81.5.10 to the gateway?', options: ['Because of the mask, NINA considers 10.81.5.10 local and asks by ARP', 'The router has no route to 10.81.5.0/24 and discards the packets', 'The DNS server gives NINA a different address than it gives OTTO', 'ERP blocks the address of NINA after too many failed logins'], checks: [{ is: 'choice', answer: 'Because of the mask, NINA considers 10.81.5.10 local and asks by ARP' }], explain: 'With /16, everything from 10.81.0.0 to 10.81.255.255 is “in the same LAN”. 198.51.100.7 is not, and therefore works.' },
      { id: 't3', text: 'NINA opens erp.corp.test.', checks: [{ is: 'http', from: 'NINA', target: 'erp.corp.test' }] },
      { id: 't4', text: 'NINA still reaches the Internet and OTTO, and keeps the address 10.81.1.20.', checks: [{ is: 'http', from: 'NINA', target: 'www.example.test' }, { is: 'ping', from: 'NINA', to: 'OTTO' }, { is: 'pingIp', from: 'OTTO', ip: '10.81.1.20' }] },
    ],
    debrief: 'Two outputs side by side, one different number. ERP itself, the firewall and the router were never the problem. Distributing addresses by DHCP prevents this class of fault altogether.',
  },
  {
    id: 'access-faults', title: 'Four faults in the access network', minutes: 22, quietFeedback: true,
    scenario: 'After a weekend of construction work, the campus is at a standstill. VLAN 10 (10.70.10.0/24) and VLAN 20 (10.70.20.0/24) run across CORE, ACC1 and ACC2. SRV10 and SRV20 are the respective servers. Someone has added a cable between ACC1 and ACC2 “for redundancy”. It may stay, but only safely.',
    objectives: ['Stop a loop first', 'Check VLANs along the path', 'Verify each repair on its own'],
    start: net().add('switch', 'CORE', 400, 90, { ports: { 'fa0/1': { mode: 'trunk' }, 'fa0/2': { mode: 'trunk' }, 'fa0/3': { vlan: 10 }, 'fa0/4': { vlan: 20 } } }).add('switch', 'ACC1', 210, 240, { ports: { 'fa0/1': { vlan: 10, up: false }, 'fa0/2': { vlan: 10 }, 'fa0/7': { mode: 'trunk' }, 'fa0/8': { mode: 'trunk' } } }).add('switch', 'ACC2', 590, 240, { ports: { 'fa0/1': { vlan: 10 }, 'fa0/2': { vlan: 20 }, 'fa0/7': { mode: 'trunk', allowed: '10' }, 'fa0/8': { mode: 'trunk', allowed: '10' } } })
      .add('server', 'SRV10', 280, 40, { ip: '10.70.10.5/24' }).add('server', 'SRV20', 530, 40, { ip: '10.70.20.5/24' }).add('pc', 'ALMA', 110, 390, { ip: '10.70.10.11/24' }).add('pc', 'BORA', 270, 390, { ip: '10.70.20.12/24' }).add('pc', 'CARA', 510, 390, { ip: '10.70.10.13/24' }).add('pc', 'DANA', 680, 390, { ip: '10.70.20.14/24' })
      .wire('CORE:fa0/1 ACC1:fa0/8', 'CORE:fa0/2 ACC2:fa0/8', 'ACC1:fa0/7 ACC2:fa0/7', 'SRV10 CORE:fa0/3', 'SRV20 CORE:fa0/4', 'ALMA ACC1:fa0/1', 'BORA ACC1:fa0/2', 'CARA ACC2:fa0/1', 'DANA ACC2:fa0/2').done(),
    palette: [], locked: ['SRV10', 'SRV20', 'ALMA', 'BORA', 'CARA', 'DANA'], tools: ['Terminal', 'Device settings', 'Packet view'],
    tasks: [
      { id: 't1', text: 'What do you do first?', options: ['Break the loop', 'Correct BORA’s VLAN', 'Switch on ALMA’s port', 'Restart SRV10'], checks: [{ is: 'choice', answer: 'Break the loop' }], explain: 'As long as frames are circling, no other test result can be trusted.' },
      { id: 't2', text: 'The network has no loop any more. The additional cable remains connected, with CORE as the root of the Spanning Tree.', checks: [{ is: 'noLoop' }, { is: 'linked', a: 'ACC1', b: 'ACC2' }, { is: 'root', dev: 'CORE' }] },
      { id: 't3', text: 'ALMA reaches SRV10.', checks: [{ is: 'ping', from: 'ALMA', to: 'SRV10' }] },
      { id: 't4', text: 'BORA reaches SRV20.', checks: [{ is: 'ping', from: 'BORA', to: 'SRV20' }, { is: 'vlan', dev: 'BORA', vlan: 20 }] },
      { id: 't5', text: 'DANA reaches SRV20, and CARA still reaches SRV10.', hint: 'show interfaces trunk on ACC2', checks: [{ is: 'ping', from: 'DANA', to: 'SRV20' }, { is: 'ping', from: 'CARA', to: 'SRV10' }] },
      { id: 't6', text: 'If the cable between CORE and ACC2 fails, DANA still reaches SRV20 over ACC1.', checks: [{ is: 'survives', cut: ['CORE', 'ACC2'], from: 'DANA', to: 'SRV20' }, { is: 'survives', cut: ['CORE', 'ACC1'], from: 'ALMA', to: 'SRV10' }] },
    ],
    debrief: 'A loop, a port that was switched off, a wrong access VLAN and an allowed list with a gap. The order matters: a storm distorts everything else. And redundancy only counts if every path carries the same VLANs, which is why the last task tests the failure.',
  },
  {
    id: 'five-sites', title: 'Five sites, seven faults', minutes: 32, quietFeedback: true,
    scenario: 'Five sites are connected by static routes: HQ in the middle, R2, R3 and R4 directly connected, R5 behind R4. LANs: 10.1.0.0/24 to 10.5.0.0/24. Links: HQ–R2 10.255.0.0/30, HQ–R3 10.255.0.4/30, HQ–R4 10.255.0.8/30, R4–R5 10.255.0.12/30 (the lower address is always on the side closer to HQ). After a change by an external service provider, hardly anything works. Seven faults, no log.',
    objectives: ['Test there and back separately', 'Read routing tables router by router', 'Prove an MTU fault'],
    start: net().add('router', 'HQ', 400, 170, { ips: { 'g0/0': '10.1.0.1/24', 'g0/1': '10.255.0.1/30', 'g0/2': '10.255.0.5/30', 'g0/3': '10.255.0.9/30' }, routes: [{ dest: '10.2.0.0/24', nextHop: '10.255.0.2' }, { dest: '10.2.0.128/25', nextHop: '10.255.0.6' }, { dest: '10.4.0.0/24', nextHop: '10.255.0.10' }, { dest: '10.5.0.0/24', nextHop: '10.255.0.10' }] })
      .add('router', 'R2', 170, 170, { ips: { 'g0/0': '10.2.0.1/24', 'g0/1': '10.255.0.2/30' }, routes: [{ dest: '0.0.0.0/0', nextHop: '10.255.0.3' }] }).add('router', 'R3', 400, 330, { ips: { 'g0/0': '10.3.0.1/24', 'g0/1': '10.255.0.6/30' }, routes: [{ dest: '0.0.0.0/0', nextHop: '10.255.0.5' }], ports: { 'g0/1': { up: false } } })
      .add('router', 'R4', 580, 170, { ips: { 'g0/0': '10.4.0.1/24', 'g0/1': '10.255.0.10/30', 'g0/2': '10.255.0.13/30' }, routes: [{ dest: '0.0.0.0/0', nextHop: '10.255.0.9' }] }).add('router', 'R5', 700, 310, { ips: { 'g0/0': '10.5.0.1/24', 'g0/1': '10.255.0.14/30' }, routes: [{ dest: '0.0.0.0/0', nextHop: '10.255.0.13' }], ports: { 'g0/1': { mtu: 1300 } } })
      .add('pc', 'H1', 400, 40, { ip: '10.1.0.10/24', gateway: '10.1.0.1' }).add('pc', 'H2', 60, 290, { ip: '10.2.0.200/24', gateway: '10.2.0.1' }).add('pc', 'H3', 240, 420, { ip: '10.3.0.10/24', gateway: '10.3.0.1' }).add('pc', 'H4', 620, 50, { ip: '10.4.0.10/24', gateway: '10.4.0.1' }).add('pc', 'H5', 560, 430, { ip: '10.5.0.10/24', gateway: '10.5.0.254' })
      .wire('HQ:g0/0 H1', 'HQ:g0/1 R2:g0/1', 'HQ:g0/2 R3:g0/1', 'HQ:g0/3 R4:g0/1', 'R4:g0/2 R5:g0/1', 'R2:g0/0 H2', 'R3:g0/0 H3', 'R4:g0/0 H4', 'R5:g0/0 H5').done(),
    palette: [], locked: ['H1', 'H2', 'H3', 'H4'], tools: ['Terminal', 'Device settings', 'Packet view'],
    tasks: [
      { id: 't1', text: 'Before you change anything: read the routing table of HQ.', checks: [{ is: 'ran', dev: 'HQ', cmd: '^sh(ow)?\\s+ip\\s+ro' }] },
      { id: 't2', text: 'H1 and H2 reach each other.', hint: 'Two faults. One is in the way there and concerns only half of the network 10.2.0.0/24.', checks: [{ is: 'ping', from: 'H1', to: 'H2' }, { is: 'ping', from: 'H2', to: 'H1' }] },
      { id: 't3', text: 'H1 and H3 reach each other.', checks: [{ is: 'ping', from: 'H1', to: 'H3' }, { is: 'ping', from: 'H3', to: 'H1' }] },
      { id: 't4', text: 'H4 and H5 reach each other.', checks: [{ is: 'ping', from: 'H4', to: 'H5' }, { is: 'ping', from: 'H5', to: 'H4' }] },
      { id: 't5', text: 'All five sites reach each other: H2 ↔ H5, H3 ↔ H4, H1 ↔ H5.', checks: [{ is: 'ping', from: 'H2', to: 'H5' }, { is: 'ping', from: 'H3', to: 'H4' }, { is: 'ping', from: 'H1', to: 'H5' }, { is: 'ping', from: 'H5', to: 'H3' }] },
      { id: 't6', text: 'Packets of 1,500 bytes also get from H1 to H5 without fragmentation.', hint: 'ping -f -l 1472', checks: [{ is: 'pingSize', from: 'H1', to: 'H5', size: 1500 }, { is: 'pingSize', from: 'H5', to: 'H1', size: 1500 }] },
      { id: 't7', text: 'The clean-up: HQ has no more than four static routes, one per remote site.', checks: [{ is: 'routeCount', dev: 'HQ', max: 4 }, { is: 'ping', from: 'H1', to: 'H2' }] },
    ],
    debrief: 'A /25 that stole half a network, a default route to a broadcast address, a missing route and an interface that was off, a missing route on R4, a host with the wrong gateway, and an MTU of 1,300. A routing protocol would have avoided four of them. A nightly copy of the routing tables would have shown all of them in one comparison.',
  },
  {
    id: 'ticket-queue', title: 'A morning’s ticket queue', minutes: 26, quietFeedback: true,
    scenario: '08:30, four tickets. (A) BOSS: “The intranet shows an error since the server was replaced yesterday.” (B) DESK1, DESK2 and others: “No page opens by name.” (C) DESK3, new employee: “I have no network at all.” (D) Customers by telephone: “Your web shop does not open!” (public address 203.0.113.10). INFRA (10.83.0.5) provides DHCP and DNS, INTRA has had the address 10.83.0.81 since yesterday, SHOP is 10.83.0.80.',
    objectives: ['Order tickets by impact', 'Recognise shared causes', 'Repair at the source instead of on each client'],
    start: net().add('pc', 'DESK1', 60, 60, { dhcp: true }).add('pc', 'DESK2', 60, 160, { dhcp: true }).add('pc', 'DESK3', 60, 260, { dhcp: true }).add('pc', 'BOSS', 60, 370, { ip: '10.83.0.20/24', gateway: '10.83.0.1', dns: '10.83.0.5' }).add('switch', 'SW1', 260, 210)
      .add('server', 'INFRA', 260, 50, { ip: '10.83.0.5/24', gateway: '10.83.0.1', services: { dhcp: { start: '10.83.0.100', end: '10.83.0.101', prefix: 24, gateway: '10.83.0.1', dns: '10.83.0.50' }, dns: { 'intra.trade.test': '10.83.0.8', 'www.example.test': '198.51.100.7' } } }).add('server', 'INTRA', 200, 410, { ip: '10.83.0.81/24', gateway: '10.83.0.1', services: { http: true } }).add('server', 'SHOP', 340, 410, { ip: '10.83.0.80/24', gateway: '10.83.0.1', services: { ssh: true } })
      .add('router', 'R1', 430, 210, { ips: { 'g0/0': '10.83.0.1/24', 'g0/1': '203.0.113.10/29' }, routes: [{ dest: '0.0.0.0/0', nextHop: '203.0.113.9' }], nat: { outside: 'g0/1', overload: true, statics: [{ ext: '203.0.113.10', extPort: 80, int: '10.83.0.80', intPort: 80 }] } }).add('router', 'ISP', 580, 210, { ips: { 'g0/0': '203.0.113.9/29', 'g0/1': '198.51.100.1/24' } }).add('switch', 'NET', 670, 210).add('server', 'WEB', 750, 100, { ip: '198.51.100.7/24', gateway: '198.51.100.1', services: { http: true } }).add('pc', 'CUSTOMER', 750, 320, { ip: '198.51.100.60/24', gateway: '198.51.100.1' })
      .wire('DESK1 SW1', 'DESK2 SW1', 'DESK3 SW1', 'BOSS SW1', 'INFRA SW1', 'INTRA SW1', 'SHOP SW1', 'SW1 R1:g0/0', 'R1:g0/1 ISP:g0/0', 'ISP:g0/1 NET', 'WEB NET', 'CUSTOMER NET').done(),
    palette: [], locked: ['DESK1', 'DESK2', 'DESK3', 'BOSS', 'INTRA', 'R1', 'ISP', 'WEB', 'CUSTOMER'], tools: ['Terminal', 'Device settings', 'Packet view'],
    tasks: [
      { id: 't1', text: 'In which order do you work?', options: ['D, B, A, C', 'A, B, C, D', 'C, A, B, D', 'A, D, C, B'], checks: [{ is: 'choice', answer: 'D, B, A, C' }], explain: 'Customers and sales first, then everyone in the office, then the intranet, then one person. The loudest or first ticket is not automatically the most important.' },
      { id: 't2', text: 'Ticket D: CUSTOMER opens the shop at 203.0.113.10.', checks: [{ is: 'http', from: 'CUSTOMER', target: '203.0.113.10' }] },
      { id: 't3', text: 'Ticket B: DESK1 and DESK2 open www.example.test.', hint: 'The desks are locked: repair where their settings come from.', checks: [{ is: 'http', from: 'DESK1', target: 'www.example.test' }, { is: 'http', from: 'DESK2', target: 'www.example.test' }] },
      { id: 't4', text: 'Ticket A: BOSS opens intra.trade.test, at its new address.', checks: [{ is: 'resolve', from: 'BOSS', name: 'intra.trade.test', answer: '10.83.0.81' }, { is: 'http', from: 'BOSS', target: 'intra.trade.test' }] },
      { id: 't5', text: 'Ticket C: DESK3 receives an address and works like the others.', checks: [{ is: 'leased', dev: 'DESK3', cidr: '10.83.0.0/24' }, { is: 'http', from: 'DESK3', target: 'www.example.test' }] },
      { id: 't6', text: 'Final check: all three desks have leases at the same time, and all addresses are unique.', checks: [{ is: 'leased', dev: 'DESK1' }, { is: 'leased', dev: 'DESK2' }, { is: 'leased', dev: 'DESK3' }, { is: 'uniqueIps' }] },
    ],
    debrief: 'A service that was off, a wrong option in the DHCP pool, an outdated DNS record and a pool with two addresses. Three of the four were repaired on INFRA, none on a client. In reality, the desks would only notice the new DNS option when they renew their lease.',
  },
  {
    id: 'four-tickets', title: 'Four tickets, four kinds of failure', minutes: 28, quietFeedback: true,
    scenario: 'Monday morning at a parts dealer. ANN (10.90.1.10) reports four pages that do not open: web.tickets.test, app.tickets.test, store.tickets.test and time.tickets.test. The firewall FW1 connects the office (10.90.1.0/24) with the servers (10.90.2.0/24) and, through R2, with the warehouse (10.90.3.0/24). STORE stands in the warehouse at 10.90.3.30, the time recording TIMEREC at 10.90.2.40. Each page has exactly one fault, and no two faults are of the same kind. Let the kind of failure lead you, not the order of the tickets.',
    objectives: ['Tell refusal, silence, a reported missing route and a missing name apart', 'Decide from the evidence on which device to continue', 'Repair each fault with the smallest change and prove that nothing else was opened'],
    start: net().add('pc', 'ANN', 60, 220, { ip: '10.90.1.10/24', gateway: '10.90.1.1', dns: '10.90.2.53' }).add('firewall', 'FW1', 250, 220, { ips: { inside: '10.90.1.1/24', dmz: '10.90.2.1/24', outside: '10.255.9.1/30' }, acl: [{ action: 'permit', proto: 'icmp', src: '10.90.0.0/16', dst: '10.90.0.0/16' }, { action: 'permit', proto: 'udp', src: '10.90.1.0/24', dst: '10.90.2.53', port: 53 }, { action: 'permit', proto: 'tcp', src: '10.90.1.0/24', dst: '10.90.2.10', port: 80 }, { action: 'permit', proto: 'tcp', src: '10.90.1.0/24', dst: '10.90.2.40', port: 80 }, { action: 'permit', proto: 'tcp', src: '10.90.1.0/24', dst: '10.90.3.30', port: 80 }] })
      .add('switch', 'SW2', 400, 350).add('server', 'WEB1', 240, 440, { ip: '10.90.2.10/24', gateway: '10.90.2.1', services: { ssh: true } }).add('server', 'APP1', 360, 470, { ip: '10.90.2.20/24', gateway: '10.90.2.1', services: { http: true, ssh: true } }).add('server', 'TIMEREC', 490, 470, { ip: '10.90.2.40/24', gateway: '10.90.2.1', services: { http: true } }).add('server', 'NS1', 610, 440, { ip: '10.90.2.53/24', gateway: '10.90.2.1', services: { dns: { 'web.tickets.test': '10.90.2.10', 'app.tickets.test': '10.90.2.20', 'store.tickets.test': '10.90.3.30' } } })
      .add('router', 'R2', 480, 130, { ips: { 'g0/0': '10.255.9.2/30', 'g0/1': '10.90.3.1/24' }, routes: [{ dest: '10.90.0.0/16', nextHop: '10.255.9.1' }] }).add('server', 'STORE', 700, 130, { ip: '10.90.3.30/24', gateway: '10.90.3.1', services: { http: true } })
      .wire('ANN FW1:inside', 'FW1:dmz SW2', 'WEB1 SW2', 'APP1 SW2', 'TIMEREC SW2', 'NS1 SW2', 'FW1:outside R2:g0/0', 'R2:g0/1 STORE').done(),
    palette: [], locked: ['ANN', 'TIMEREC', 'R2', 'STORE'], tools: ['Terminal', 'Device settings', 'Firewall rules', 'Packet view'],
    tasks: [
      { id: 't1', text: 'Collect evidence before you change anything: on ANN, open all four pages with curl and ping APP1 (10.90.2.20) and STORE (10.90.3.30).', hint: 'For example: curl http://web.tickets.test', checks: [...['web', 'app', 'store', 'time'].map((n) => ({ is: 'ran' as const, dev: 'ANN', cmd: `^curl\\s+(http://)?${n}\\.tickets\\.test` })), { is: 'ran', dev: 'ANN', cmd: '^ping\\s+10\\.90\\.2\\.20' }, { is: 'ran', dev: 'ANN', cmd: '^ping\\s+10\\.90\\.3\\.30' }] },
      { id: 't2', text: 'APP1 answers ping, but the page app.tickets.test ends with a timeout. What fits this evidence best?', options: ['A filter on the way discards TCP port 80 without a message', 'The web service on APP1 is switched off or has crashed', 'APP1 has the wrong default gateway for its answers', 'The name points to the address of another computer'], checks: [{ is: 'choice', answer: 'A filter on the way discards TCP port 80 without a message' }], explain: 'Ping proves the way there and back. A service that is off would answer with a reset at once. Silence on one port alone means that somebody discards it.' },
      { id: 't3', text: 'Who reports that STORE cannot be reached, and what does this device lack?', options: ['FW1 (10.90.1.1): it has no route to 10.90.3.0/24', 'R2 (10.255.9.2): it receives no ARP answer from STORE', 'STORE itself: its web service is off', 'NS1 (10.90.2.53): the name is missing'], checks: [{ is: 'choice', answer: 'FW1 (10.90.1.1): it has no route to 10.90.3.0/24' }], explain: 'The sender of the ICMP message is half the message. “Net unreachable” from the first device means that the search ends right there.' },
      { id: 't4', text: 'Ticket 1: ANN opens web.tickets.test.', hint: 'Refused at once: the host answers, the service does not.', checks: [{ is: 'http', from: 'ANN', target: 'web.tickets.test' }] },
      { id: 't5', text: 'Ticket 2: ANN opens app.tickets.test.', checks: [{ is: 'http', from: 'ANN', target: 'app.tickets.test' }] },
      { id: 't6', text: 'Ticket 3: ANN opens store.tickets.test.', checks: [{ is: 'http', from: 'ANN', target: 'store.tickets.test' }] },
      { id: 't7', text: 'Ticket 4: ANN opens time.tickets.test, the time recording TIMEREC.', checks: [{ is: 'resolve', from: 'ANN', name: 'time.tickets.test', answer: '10.90.2.40' }, { is: 'http', from: 'ANN', target: 'time.tickets.test' }] },
      { id: 't8', text: 'Negative test: from the office, web pages (TCP 80), DNS and ping work, and nothing else is open. SSH (TCP 22) on APP1 and WEB1 stays closed.', checks: [{ is: 'http', from: 'ANN', target: 'APP1' }, { is: 'ping', from: 'ANN', to: 'APP1' }, { is: 'ping', from: 'ANN', to: 'STORE' }, { is: 'http', from: 'ANN', target: 'APP1', port: 22, ok: false }, { is: 'http', from: 'ANN', target: 'WEB1', port: 22, ok: false }, { is: 'noSpare', dev: 'FW1' }, { is: 'closed', dev: 'FW1', from: '10.90.1.0/24', to: '10.90.2.0/24', except: [{ proto: 'icmp' }, { proto: 'tcp', port: 80 }, { port: 53 }] }, { is: 'closed', dev: 'FW1', from: '10.90.1.0/24', to: '10.90.3.0/24', except: [{ proto: 'icmp' }, { proto: 'tcp', port: 80 }, { port: 53 }] }, { is: 'closed', dev: 'FW1', from: '10.90.2.0/23', to: '10.90.1.0/24', except: [{ proto: 'icmp' }] }] },
    ],
    debrief: 'Four times the user saw the same thing: “The page does not open.” The network told you four different things. A reset came from the server itself, so the way was fine and the service was off. Silence on one port despite a working ping pointed to the filter. “Net unreachable” named the device without a route. “Could not resolve host” never reached a web server at all. The kind of failure chose the device, and every repair was a single small change.',
  },
  {
    id: 'final-ten', title: 'Ten hidden faults', minutes: 45, quietFeedback: true,
    scenario: 'The company has moved, and nothing works. Plan: VLAN 10 staff 10.84.10.0/24, VLAN 20 workshop 10.84.20.0/24, VLAN 30 servers 10.84.30.0/24. R1 routes on a stick (g0/0.10, .20, .30, each address .1), relays DHCP to SRV (10.84.30.5) and translates to 203.0.113.18 (provider .17). SW1 fa0/8 leads to R1, SW1 fa0/7 to SW2. ANN and BEA are staff, CEM is in the workshop. SRV provides DHCP and DNS; FILES (10.84.30.9) is the file server files.move.test. There are ten independent faults. Work along the path of one packet.',
    objectives: ['Work systematically despite many faults', 'Interpret changing error messages as progress', 'Prove restoration completely'],
    start: net().add('pc', 'ANN', 60, 90, { dhcp: true }).add('pc', 'BEA', 60, 220, { ip: '10.84.10.12/24', gateway: '10.84.10.1', dns: '10.84.30.5' }).add('pc', 'CEM', 60, 350, { dhcp: true })
      .add('switch', 'SW1', 240, 220, { ports: { 'fa0/1': { vlan: 10, up: false }, 'fa0/2': { vlan: 10 }, 'fa0/3': { vlan: 10 }, 'fa0/7': { mode: 'trunk', allowed: '10,20' }, 'fa0/8': { mode: 'trunk' } } }).add('switch', 'SW2', 300, 390, { ports: { 'fa0/1': { vlan: 30 }, 'fa0/2': { vlan: 30 }, 'fa0/8': { mode: 'trunk' } } })
      .add('server', 'SRV', 470, 430, { ip: '10.84.30.5/24', gateway: '10.84.30.1', services: { dhcp: { start: '10.84.10.100', end: '10.84.10.150', prefix: 24, gateway: '10.84.10.1', dns: '10.84.30.5' }, pools: [{ start: '10.84.20.100', end: '10.84.20.150', prefix: 24, gateway: '10.84.20.254', dns: '10.84.30.5' }], dns: { 'files.move.test': '10.84.30.90', 'www.example.test': '198.51.100.7' } } }).add('server', 'FILES', 470, 330, { ip: '10.84.30.9/24', gateway: '10.84.30.254', services: { http: true } })
      .add('router', 'R1', 420, 130, { ips: { 'g0/1': '203.0.113.18/30' }, subs: { 'g0/0.10': '10.84.10.1/24', 'g0/0.20': '10.84.21.1/24', 'g0/0.30': '10.84.30.1/24' }, ports: { 'g0/0.10': { helper: '10.84.30.50' }, 'g0/0.20': { helper: '10.84.30.5' } }, routes: [{ dest: '0.0.0.0/0', nextHop: '203.0.113.19' }], nat: { outside: 'g0/0.30', overload: true, statics: [] } }).add('router', 'ISP', 590, 130, { ips: { 'g0/0': '203.0.113.17/30', 'g0/1': '198.51.100.1/24' } }).add('server', 'WEB', 740, 130, { ip: '198.51.100.7/24', gateway: '198.51.100.1', services: { http: true } })
      .wire('ANN SW1:fa0/1', 'BEA SW1:fa0/2', 'CEM SW1:fa0/3', 'SW1:fa0/7 SW2:fa0/8', 'SW1:fa0/8 R1:g0/0', 'SRV SW2:fa0/1', 'FILES SW2:fa0/2', 'R1:g0/1 ISP:g0/0', 'ISP:g0/1 WEB').done(),
    palette: [], locked: ['ANN', 'BEA', 'CEM', 'ISP', 'WEB'], tools: ['Terminal', 'Device settings', 'Packet view'],
    tasks: [
      { id: 't1', text: 'BEA reaches SRV.', checks: [{ is: 'ping', from: 'BEA', to: 'SRV' }] },
      { id: 't2', text: 'ANN receives an address in VLAN 10.', hint: 'Two faults: one at the socket, one at the router.', checks: [{ is: 'leased', dev: 'ANN', cidr: '10.84.10.0/24' }] },
      { id: 't3', text: 'CEM is in VLAN 20, receives a suitable address and reaches SRV.', hint: 'Three faults.', checks: [{ is: 'vlan', dev: 'CEM', vlan: 20 }, { is: 'leased', dev: 'CEM', cidr: '10.84.20.0/24' }, { is: 'ping', from: 'CEM', to: 'SRV' }] },
      { id: 't4', text: 'ANN, BEA and CEM open files.move.test.', checks: ['ANN', 'BEA', 'CEM'].map((f) => ({ is: 'http' as const, from: f, target: 'files.move.test' })) },
      { id: 't5', text: 'ANN, BEA and CEM open www.example.test.', checks: ['ANN', 'BEA', 'CEM'].map((f) => ({ is: 'http' as const, from: f, target: 'www.example.test' })) },
      { id: 't6', text: 'To the outside, everyone appears as 203.0.113.18.', checks: [{ is: 'natted', from: 'BEA', to: 'WEB', as: '203.0.113.18' }, { is: 'natted', from: 'CEM', to: 'WEB', as: '203.0.113.18' }] },
      { id: 't7', text: 'Acceptance: the staff and workshop networks reach each other, and the servers reach the Internet.', checks: [{ is: 'ping', from: 'ANN', to: 'CEM' }, { is: 'ping', from: 'CEM', to: 'BEA' }, { is: 'http', from: 'FILES', target: '198.51.100.7' }, { is: 'http', from: 'SRV', target: '198.51.100.7' }] },
    ],
    debrief: 'Port off, wrong access VLAN, VLAN 30 missing on the trunk, wrong gateway address on the router, wrong relay target, wrong gateway in the pool, wrong DNS record, wrong gateway on FILES, wrong next hop, wrong NAT interface. None of them was difficult. The difficulty was that each hid the next. Whoever follows one packet from the socket to the service and starts again after each repair finds all ten.',
  },
  {
    id: 'capstone', title: 'Capstone: four sites that survive failures', minutes: 55, quietFeedback: true,
    scenario: 'You take over a half-finished network. Head office (10.10.0.0/24) and three branches B1, B2, B3 (10.21.0.0/24, 10.22.0.0/24, 10.23.0.0/24). Requirements of the management: (1) every site reaches the server SRV and the Internet, (2) the failure of any single router at the head office, of any single WAN link or of any single provider line must not interrupt a site, (3) the head office PCs keep one fixed gateway: 10.10.0.1, (4) no static routes between sites. R1 is running; R2 stands in the rack, unconfigured. Reserved: R2 LAN 10.10.0.3/24, provider link R2–ISP 203.0.113.6/30 (provider .5), link B3–R2 10.255.0.12/30 (.13 on B3, .14 on R2). The ring R1–B1–B2–B3 is already cabled and addressed.',
    objectives: ['Turn requirements into a design', 'Combine OSPF, VRRP, NAT and physical redundancy', 'Prove every requirement by a failure test'],
    start: net().add('router', 'ISP', 400, 40, { ips: { 'g0/0': '203.0.113.1/30', 'g0/1': '203.0.113.5/30', 'g0/2': '198.51.100.1/24' } }).add('server', 'WEB', 620, 40, { ip: '198.51.100.7/24', gateway: '198.51.100.1', services: { http: true } })
      .add('router', 'R1', 250, 130, { ips: { 'g0/0': '10.10.0.2/24', 'g0/1': '203.0.113.2/30', 'g0/2': '10.255.0.1/30' }, routes: [{ dest: '0.0.0.0/0', nextHop: '203.0.113.1' }], nat: { outside: 'g0/1', overload: true, statics: [] } }).add('router', 'R2', 550, 130)
      .add('switch', 'SW1', 320, 230).add('switch', 'SW2', 480, 230).add('pc', 'HQPC', 330, 330, { ip: '10.10.0.50/24', gateway: '10.10.0.1' }).add('server', 'SRV', 480, 330, { ip: '10.10.0.10/24', gateway: '10.10.0.1', services: { http: true } })
      .add('router', 'B1', 100, 250, { ips: { 'g0/0': '10.21.0.1/24', 'g0/1': '10.255.0.2/30', 'g0/2': '10.255.0.5/30' } }).add('router', 'B2', 400, 430, { ips: { 'g0/0': '10.22.0.1/24', 'g0/1': '10.255.0.6/30', 'g0/2': '10.255.0.9/30' } }).add('router', 'B3', 700, 250, { ips: { 'g0/0': '10.23.0.1/24', 'g0/1': '10.255.0.10/30' } })
      .add('pc', 'PC1', 60, 390, { ip: '10.21.0.10/24', gateway: '10.21.0.1' }).add('pc', 'PC2', 560, 460, { ip: '10.22.0.10/24', gateway: '10.22.0.1' }).add('pc', 'PC3', 740, 390, { ip: '10.23.0.10/24', gateway: '10.23.0.1' })
      .wire('ISP:g0/0 R1:g0/1', 'ISP:g0/2 WEB', 'R1:g0/0 SW1', 'SW1 SW2', 'HQPC SW1', 'SRV SW2', 'R1:g0/2 B1:g0/1', 'B1:g0/2 B2:g0/1', 'B2:g0/2 B3:g0/1', 'B1:g0/0 PC1', 'B2:g0/0 PC2', 'B3:g0/0 PC3').done(),
    palette: [], locked: ['ISP', 'WEB', 'HQPC', 'SRV', 'PC1', 'PC2', 'PC3'], tools: ['Cables', 'Device settings', 'Terminal', 'Packet view'],
    tasks: [
      { id: 't1', text: 'Justify the design: which routing between the sites fits the requirements?', options: ['OSPF on all routers of the ring, default route announced by R1 and R2', 'Static routes in both directions around the ring', 'One large VLAN across all sites', 'OSPF only at the head office, branches with static default routes to R1'], checks: [{ is: 'choice', answer: 'OSPF on all routers of the ring, default route announced by R1 and R2' }], explain: 'Only a dynamic protocol finds the other way around the ring by itself, and requirement 4 excludes static routes.' },
      { id: 't2', text: 'R1, B1, B2 and B3 exchange routes by OSPF. PC1, PC2 and PC3 reach SRV.', hint: 'SRV uses the gateway 10.10.0.1. Who has this address?', checks: [{ is: 'adjacent', a: 'R1', b: 'B1' }, { is: 'adjacent', a: 'B1', b: 'B2' }, { is: 'adjacent', a: 'B2', b: 'B3' }, { is: 'http', from: 'PC1', target: '10.10.0.10' }, { is: 'http', from: 'PC2', target: '10.10.0.10' }, { is: 'http', from: 'PC3', target: '10.10.0.10' }] },
      { id: 't3', text: 'R2 is cabled and addressed as planned: to SW2, to the ISP and to B3, and takes part in OSPF.', checks: [{ is: 'linked', a: 'R2', b: 'SW2' }, { is: 'linked', a: 'R2', b: 'ISP' }, { is: 'linked', a: 'R2', b: 'B3' }, { is: 'adjacent', a: 'R2', b: 'B3' }, { is: 'pingIp', from: 'HQPC', ip: '10.10.0.3' }] },
      { id: 't4', text: 'All sites open the web server 198.51.100.7 on the Internet.', checks: ['HQPC', 'PC1', 'PC2', 'PC3'].map((f) => ({ is: 'http' as const, from: f, target: '198.51.100.7' })) },
      { id: 't5', text: 'Failure test 1: with R1 or R2 switched off, the head office and all branches keep SRV and the Internet.', hint: 'R2 needs everything that R1 has: shared gateway, NAT, default route.', checks: [{ is: 'survives', down: 'R1', from: 'HQPC', to: 'WEB' }, { is: 'survives', down: 'R1', from: 'PC1', to: 'SRV' }, { is: 'survives', down: 'R1', from: 'PC2', to: 'WEB' }, { is: 'survives', down: 'R2', from: 'HQPC', to: 'WEB' }, { is: 'survives', down: 'R2', from: 'PC3', to: 'SRV' }, { is: 'survives', down: 'R2', from: 'PC3', to: 'WEB' }] },
      { id: 't6', text: 'Failure test 2: every single WAN link and every provider line may fail.', checks: [{ is: 'survives', cut: ['R1', 'B1'], from: 'PC1', to: 'SRV' }, { is: 'survives', cut: ['B1', 'B2'], from: 'PC1', to: 'PC2' }, { is: 'survives', cut: ['B2', 'B3'], from: 'PC2', to: 'WEB' }, { is: 'survives', cut: ['R2', 'B3'], from: 'PC3', to: 'SRV' }, { is: 'survives', cut: ['R1', 'ISP'], from: 'HQPC', to: 'WEB' }, { is: 'survives', cut: ['R1', 'ISP'], from: 'PC1', to: 'WEB' }, { is: 'survives', cut: ['R2', 'ISP'], from: 'PC3', to: 'WEB' }] },
      { id: 't7', text: 'The review panel asks: which single failure is still not covered for the head office?', options: ['The failure of a head office switch or of the link between SW1 and SW2', 'The failure of R1, because only R1 knows the way to the provider', 'The failure of the line from R1 to the provider, as it exists once', 'The failure of the link B1–B2, which cuts off both branches'], checks: [{ is: 'choice', answer: 'The failure of a head office switch or of the link between SW1 and SW2' }], explain: 'HQPC and SRV each have only one switch. In addition, both lines lead to the same provider. Naming this yourself, with the price of closing the gap, is part of a good design.' },
      { id: 't8', text: 'There are no static routes between the sites: branches have none at all, R1 and R2 only their default route.', checks: [{ is: 'routeCount', dev: 'B1', max: 0 }, { is: 'routeCount', dev: 'B2', max: 0 }, { is: 'routeCount', dev: 'B3', max: 0 }, { is: 'routeCount', dev: 'R1', max: 1 }, { is: 'routeCount', dev: 'R2', max: 1 }] },
    ],
    debrief: 'A ring gives every branch two directions for the price of one additional line. OSPF finds the way, VRRP keeps the gateway, NAT on both edge routers keeps the Internet. You did not claim that it works, you tested every failure, and you know what is not covered. That is the difference between a drawing and a design.',
  },
]
