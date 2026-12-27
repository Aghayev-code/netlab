export interface ModuleMeta { id: string; num: number; title: string; level: 'Beginner' | 'Intermediate' | 'Advanced'; summary: string }
const m = (num: number, id: string, title: string, level: ModuleMeta['level'], summary: string): ModuleMeta => ({ num, id, title, level, summary })
/** Order here is the learning order. A module with a file in content/modules is playable; otherwise content/outline is shown. */
export const CURRICULUM: ModuleMeta[] = [
  m(1, 'networking-fundamentals', 'Networking Fundamentals', 'Beginner', 'What networks are made of, how data travels through them, and how to connect and test your first one.'),
  m(2, 'network-devices', 'Network Devices', 'Beginner', 'What each box does to a frame or packet, and how to choose, place and configure it.'),
  m(3, 'osi-model', 'OSI Model', 'Beginner', 'Seven layers as a working tool: who does what, how data is wrapped, and where a fault lives.'),
  m(4, 'tcp-ip-model', 'TCP/IP Model', 'Beginner', 'The protocols the Internet really runs on, from ARP to HTTP, down to the header fields.'),
  m(5, 'ethernet-mac', 'Ethernet & MAC Addressing', 'Beginner', 'Frames, addresses, speeds and errors on the technology that carries nearly every LAN.'),
  m(6, 'ipv4-addressing', 'IPv4 Addressing', 'Beginner', 'Address structure, scopes, special ranges and address planning.'),
  m(7, 'subnetting', 'Subnetting', 'Intermediate', 'Divide and summarise address space quickly and without mistakes.'),
  m(8, 'ipv6-addressing', 'IPv6 Addressing', 'Intermediate', '128-bit addressing, autoconfiguration, neighbour discovery and coexistence with IPv4.'),
  m(9, 'switching', 'Switching', 'Intermediate', 'Forwarding logic, loop prevention, link aggregation and protection of the access layer.'),
  m(10, 'vlans-trunking', 'VLANs & Trunking', 'Intermediate', 'Segment one physical network into many, and route between them.'),
  m(11, 'routing-fundamentals', 'Routing Fundamentals', 'Intermediate', 'Routing tables, longest match, static routes and first-hop redundancy.'),
  m(12, 'routing-protocols', 'Routing Protocols', 'Advanced', 'How routers learn paths by themselves: RIP, EIGRP, OSPF, IS-IS and BGP.'),
  m(13, 'dhcp', 'DHCP', 'Intermediate', 'Automatic configuration from lease timers to relays, failover and rogue servers.'),
  m(14, 'dns', 'DNS', 'Intermediate', 'The naming system of the Internet: hierarchy, records, caching, operation and security.'),
  m(15, 'nat-pat', 'NAT & PAT', 'Intermediate', 'Address translation, its tables, its side effects and its alternatives.'),
  m(16, 'network-services', 'Network Services', 'Intermediate', 'Web, mail, files, time, directory, remote access and load balancing.'),
  m(17, 'wireless-networking', 'Wireless Networking', 'Intermediate', 'Radio fundamentals, 802.11 operation, design, security and fault finding.'),
  m(18, 'network-security', 'Network Security', 'Advanced', 'Threats, segmentation, firewalls, VPNs, access control and hardening.'),
  m(19, 'troubleshooting', 'Network Troubleshooting', 'Advanced', 'A repeatable method, the right tool for each question, and practice on broken networks.'),
  m(20, 'monitoring-analysis', 'Network Monitoring & Packet Analysis', 'Advanced', 'See what the network is doing with SNMP, flows, logs and captures.'),
  m(21, 'advanced-networking', 'Advanced Networking', 'Advanced', 'Quality of service, overlays, data centres, automation, SDN and cloud.'),
]
