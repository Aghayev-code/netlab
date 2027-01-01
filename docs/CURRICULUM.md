# Curriculum

21 modules with 215 submodules, all published. Every submodule has at least two lessons and ends with a challenge; every module ends with a final assessment. The number of submodules follows from the topic: module 4 has 15, the others have ten at present. What comes next is in [ACADEMY_2.0_CURRICULUM_PLAN.md](ACADEMY_2.0_CURRICULUM_PLAN.md).

## 1. Networking Fundamentals

What networks are made of, how data travels through them, and how to connect and test your first one. *Beginner, published.*

1. **What a Network Is**: Hosts, links and rules · From isolated computers to the Internet · Challenge: map an unknown network
2. **Network Types and Scale**: PAN, LAN, MAN and WAN · Internet, intranet, extranet and cloud · Challenge: connect a growing company
3. **Topologies**: Bus, ring, star and mesh · Physical and logical views · Challenge: choose a topology under pressure
4. **Transmission Media**: Copper and fibre · Wireless as a medium · Challenge: cable a vineyard
5. **How Data Travels**: Packets instead of reserved lines · Envelopes inside envelopes · Challenge: explain a strange delivery
6. **Names, Addresses and Ports**: Three addresses, three questions · Names for humans · Challenge: two desks, one address
7. **Numbers Networks Use**: Binary without fear · Hexadecimal and MAC addresses · Challenge: decode the label
8. **Speed, Delay and Quality**: Bandwidth, throughput and units · Latency, jitter and loss · Challenge: “the network is slow”
9. **Communication Patterns and Standards**: Client–server, peer-to-peer and delivery modes · Protocols and who defines them · Challenge: plan the information flows of a clinic
10. **Your First Working Network**: What a host needs to know · Ping, and thinking in steps · Challenge: build your first LAN
11. **Standards and Documents**: Which question belongs where · Reading an RFC and a manual · Challenge: settle three arguments
12. **Your Lab**: Simulator, capture, own computer · What you may record · Challenge: repair the practice network

## 2. Network Devices

What each box does to a frame or packet, and how to choose, place and configure it. *Beginner, published.*

1. **End Devices and Network Adapters**: The network interface card · Clients, servers and things · Challenge: diagnose at the network socket
2. **Repeaters, Hubs and Collisions**: Regenerate and repeat · Listen before you speak: CSMA · Challenge: replace the last hub
3. **Switches**: How a switch learns · Managed, unmanaged, Layer 3 · Challenge: separate staff and guests
4. **Routers**: What a router does · Reading a routing table · Challenge: connect two subnets
5. **Wireless Access Points**: What an access point does · Placing and controlling access points · Challenge: bring the clinic online
6. **Firewalls and Security Appliances**: Rules, state and zones · NGFW, IDS, IPS and proxies · Challenge: publish a server, protect the office
7. **Servers and Service Devices**: DHCP, DNS and friends · Load balancers, NAS and proxies · Challenge: who is missing?
8. **Modems, Gateways and Home Routers**: Modems and access technologies · Inside a home router · Challenge: find the fault at the edge
9. **Cabling, Power and Racks**: Structured cabling · PoE, UPS and the rack · Challenge: accept an installation
10. **Choosing, Placing and Managing Devices**: Access, distribution, core · Configure, monitor, document · Challenge: design a small office
11. **Device Access**: The first way in · Backing up and replacing a device · Challenge: replace the failed switch

## 3. OSI Model

Seven layers as a working tool: who does what, how data is wrapped, and where a fault lives. *Beginner, published.*

1. **Why Networks Are Built in Layers**: Services, interfaces and protocols · The seven layers at a glance · Challenge: sort a messy fault report
2. **Layer 1: Physical**: Signals, encoding and synchronisation · Faults at layer 1 · Challenge: dead link in the meeting room
3. **Layer 2: Data Link**: Frames, addresses and error detection · Other layer 2 technologies · Challenge: read the evidence
4. **Layer 3: Network**: Logical addressing and routing · TTL, fragmentation and ICMP · Challenge: local works, remote does not
5. **Layer 4: Transport**: Multiplexing, reliability, flow control · TCP or UDP? · Challenge: choose the transport
6. **Layer 5: Session**: What a session is · Sessions in practice · Challenge: the session detective
7. **Layer 6: Presentation**: Character sets, formats and compression · Encryption as representation · Challenge: representation or transport?
8. **Layer 7: Application**: Protocols that users rely on · When the network looks at the content · Challenge: which layer answers?
9. **Encapsulation in Detail**: Down the stack · Up the stack, and in between · Challenge: calculate and argue
10. **Troubleshooting with the Model**: Bottom-up, top-down, divide and conquer · One fault, three ways · Reading symptoms · Challenge: one building, four faults

## 4. TCP/IP Model

The protocols the Internet really runs on, from ARP to HTTP, down to the header fields. *Beginner, published.*

1. **The TCP/IP Architecture**: Four layers instead of seven · The narrow waist and the end-to-end principle · Challenge: explain the design
2. **The Link Layer and ARP**: ARP step by step · Trust without proof: ARP risks · Challenge: ARP under the magnifying glass
3. **The Internet Layer: IPv4**: The IPv4 header · Private, public and special addresses · Challenge: header forensics
4. **Local or Remote: The Host’s Decision**: The mask and the AND operation · The host’s routing table · Challenge: three networks, two routers
5. **ICMP: The Network Reports Back**: Message types and their meaning · How traceroute works · Challenge: where is it broken?
6. **UDP, Ports and Sockets**: UDP in detail · Port ranges, sockets and listening services · Challenge: audit a server
7. **The TCP Segment**: The TCP header, field by field · Options: what both sides agree on · Challenge: read the small print
8. **TCP: Opening and Closing**: The three-way handshake · Ending connections and states · Resets, timeouts and half-open connections · Challenge: three failed connections
9. **TCP: Reliability and Flow Control**: Sequence numbers and acknowledgements · When to repeat: timers, duplicates, SACK · The receive window and the full line · Challenge: the slow transfer
10. **Congestion Control**: Slow start and careful probing · CUBIC, BBR and full queues · Challenge: who is braking?
11. **Application Services: DNS and DHCP at Work**: How a name becomes an address · How a host gets its configuration · Challenge: everyone has 169.254
12. **QUIC: a Modern Transport**: One connection, many files · QUIC and HTTP/3 · Challenge: TCP or QUIC?
13. **Reading Packets**: A packet by hand · From packets to a story · Challenge: packet C
14. **Troubleshooting with TCP/IP**: Refused, reset, silent, unreachable · From symptom to layer · Challenge: four tickets, one morning
15. **End to End: The Whole Journey**: What happens when you open a web page? · Test like a professional · Challenge: from bare metal to web page

## 5. Ethernet & MAC Addressing

Frames, addresses, speeds and errors on the technology that carries nearly every LAN. *Beginner, published.*

1. **From Shared Cable to Switched Fabric**: From shared cable to switched fabric · Reading IEEE 802.3 names · Challenge: take over a rack
2. **Frame Anatomy in Depth**: Ethernet II and 802.3 framing · Overhead and frame rate · Challenge: six suspicious frames
3. **MAC Address Structure**: Vendor part and special bits · Randomised and virtual addresses · Challenge: clean up an inventory
4. **Multicast and Broadcast at Layer 2**: From IP group to MAC group · IGMP, snooping and broadcast load · Queriers and streams that stop · Challenge: the hotel’s television
5. **Speed, Duplex and Auto-Negotiation**: How ports agree · Duplex mismatch in detail · Challenge: three links, three faults
6. **10 to 800 Gigabit Ethernet**: Transceivers and lanes · Forward error correction and optical budget · Challenge: order the right optics
7. **Counters and Error Analysis**: CRC, alignment and symbol errors · Drops, buffers and baselines · Challenge: eight ports, one afternoon
8. **MTU and Jumbo Frames**: Layer 2 MTU, IP MTU and jumbo frames · Diagnosing MTU mismatches · Challenge: the switch left at 1500
9. **Ethernet beyond the LAN**: E-Line, E-LAN and E-Tree · Q-in-Q and Ethernet OAM · Challenge: four sites, one contract
10. **Power over Ethernet**: From detection to full power · Budget, priority and faults · Challenge: the dark third floor
11. **Designing an Ethernet LAN**: Counting ports, power and uplinks · Acceptance and documentation · Challenge: three floors

## 6. IPv4 Addressing

Address structure, scopes, special ranges and address planning. *Beginner, published.*

1. **Structure of an IPv4 Address**: 32 bits, four octets, one boundary · Prefix, mask and wildcard · Challenge: mixed notation
2. **From Classes to CIDR**: Classes A to E · CIDR and prefix allocation · Challenge: re-planning a classful company
3. **Private and Public Space**: Private ranges and public allocation · When two networks are the same · Challenge: two companies, one address space
4. **Special-Use Ranges in Depth**: Loopback, link-local and multicast · Bogons and filtering · Challenge: clean the edge log
5. **Unicast, Broadcast and Anycast**: Limited and directed broadcast · One address, many places · Challenge: what will the router do?
6. **Static, Dynamic and Reserved**: Choosing an assignment method · Address conflicts · Challenge: static addresses in the pool
7. **Setting an Address on Real Systems**: Windows: reading, setting, going back · Linux: for the moment and for good · Routers, and changing without locking yourself out · Challenge: a branch gets new addresses
8. **Address Planning**: Hierarchical plans · IPAM: the register of addresses · Challenge: six sites and room to double
9. **Addresses on Interfaces**: Loopback, secondary and management addresses · Point-to-point links · Challenge: address a network from a plan
10. **IPv4 Header in Practice**: Marking traffic: DSCP · Fragmentation and options · Challenge: one path fails
11. **Neighbours and Duplicates**: The life of an ARP entry · Duplicates, stale ARP and proxy ARP · Challenge: who answers for .60?
12. **IPv4 Address Troubleshooting**: Mask and gateway mistakes · Two cards, two gateways · Challenge: six hosts, six faults

## 7. Subnetting

Divide and summarise address space quickly and without mistakes. *Intermediate, published.*

1. **Why Subnet at All**: Size, load and order · Where to draw boundaries · Challenge: a hospital floor
2. **The Binary Method**: Borrowing bits · Network and broadcast in binary · Challenge: with the bits hidden
3. **The Block-Size Method**: Block size in the fourth octet · Second and third octet · Challenge: against the clock
4. **From Requirements to Prefix**: Designing for hosts · Designing for networks, and both at once · Challenge: one /22 for an organisation
5. **Equal-Sized Subnets**: Dividing a block evenly · Subnet zero and waste · Challenge: eight classrooms
6. **Variable-Length Subnet Masks**: Largest first · Transit links and overlap checks · Challenge: headquarters and branches from one /23
7. **Route Summarisation**: Finding a summary · Overreaching summaries and design · Challenge: from forty entries to four
8. **Wildcard Masks**: Calculating and matching · Ranges and unusual patterns · Challenge: five rules that match too much
9. **Troubleshooting Subnet Errors**: Unequal masks and overlaps · Changing a live subnet · Challenge: three wrong prefixes
10. **Speed and Exam Practice**: Mental shortcuts · Reading exam questions · Learning from wrong answers · Challenge: final drill

## 8. IPv6 Addressing

128-bit addressing, autoconfiguration, neighbour discovery and coexistence with IPv4. *Intermediate, published.*

1. **Why IPv6**: Scarcity, its price and a new design · IPv6 today · Challenge: audit a connection
2. **Writing IPv6 Addresses**: Hextets and the double colon · One address, one spelling · Challenge: twenty spellings, how many hosts?
3. **Address Types and Scopes**: Global, unique local and link-local · Multicast instead of broadcast, and anycast · Challenge: label a host’s addresses
4. **The IPv6 Header**: Eight fields in 40 bytes · Extension headers and packet size · Challenge: find the payload
5. **ICMPv6 Messages**: One protocol, three jobs · Reading error messages · Challenge: five outputs, five causes
6. **Neighbor Discovery**: Finding neighbours and checking addresses · Router advertisements · Challenge: the rogue router
7. **SLAAC and DHCPv6**: Stateless autoconfiguration and privacy · Stateless and stateful DHCPv6 · DNS, lifetimes and a change of prefix · Challenge: three subnets, three methods
8. **IPv6 on the Host**: Several addresses, one choice · Reading and setting IPv6 on Windows and Linux · Challenge: explain every address
9. **Subnetting IPv6**: /64 for every LAN, /48 for every site · Prefix delegation · Challenge: a university with a /48
10. **Routing IPv6**: Static routes and dynamic protocols · When the gateway fails · Challenge: connect three sites
11. **Coexistence and Transition**: Dual stack and Happy Eyeballs · NAT64, DNS64 and tunnels · Challenge: choose a strategy
12. **Introducing IPv6**: The right order · Pilot, switch-on and the way back · Challenge: the switch-on plan
13. **Security and Troubleshooting**: Firewall rules for IPv6 · Protecting the local link · Troubleshooting dual-stack faults · Challenge: slow only over IPv6

## 9. Switching

Forwarding logic, loop prevention, link aggregation and protection of the access layer. *Intermediate, published.*

1. **Inside a Switch**: Store-and-forward, cut-through and fast lookups · Buffers and microbursts · Challenge: drops at 12 percent
2. **MAC Table Operations**: Ageing, static and sticky entries · Overflow and finding devices · Challenge: track a device through four switches
3. **Loops and Broadcast Storms**: Anatomy of a storm · Emergency response and storm control · Challenge: stop the storm
4. **Spanning Tree Fundamentals**: Root bridge election · Port roles, path cost and states · Calculating a tree by hand · Challenge: compute five switches
5. **Rapid and Multiple Spanning Tree**: Rapid Spanning Tree · Many VLANs, few trees · MST regions without surprises · Challenge: from 30 seconds to under one
6. **Protecting Spanning Tree**: BPDU guard, root guard, loop guard · Placing the root deliberately · Challenge: an old switch wants to be root
7. **Link Aggregation**: Bundles, LACP and load distribution · Bundles across two switches · Challenge: only one of four carries traffic
8. **Securing Access Ports**: Port security · When a port has shut itself down · Challenge: the docking station
9. **Protecting the Access Layer**: DHCP snooping, ARP inspection and 802.1X · One chain, switched on in the right order · Challenge: five attacks, five countermeasures
10. **Operating Switches**: Stacks and port mirroring · Firmware and configuration · Challenge: upgrade a redundant pair
11. **Setting Up a Switch**: The first hour of a switch · Ports that explain themselves · Challenge: accept a switch or send it back
12. **Campus Switching Design**: Where to end layer 2 · Failure analysis · Challenge: redesign a daisy chain
13. **Troubleshooting Switching**: Link up, no way through · Addresses that jump, bundles that limp · Challenge: a tree that grew by itself

## 10. VLANs & Trunking

Segment one physical network into many, and route between them. *Intermediate, published.*

1. **Why VLANs**: One switch, several networks · Designing VLANs · Challenge: from floor plan to VLAN concept
2. **Access Ports and Membership**: Assigning and verifying ports · Voice VLANs and dynamic assignment · Challenge: move a department
3. **802.1Q Tagging**: The structure of the tag · The native VLAN · Challenge: ten frames on a trunk
4. **Trunk Links**: Configuring trunks deliberately · Pruning: only where needed · Challenge: three of five VLANs
5. **Router on a Stick**: Sub-interfaces · A packet between VLANs, and the bottleneck · Challenge: three VLANs routed, a fourth isolated
6. **Layer 3 Switches and SVIs**: SVIs and routed ports · Moving gateways · Challenge: ten minutes for the cutover
7. **VLAN Design**: A scheme for numbers and names · How far a VLAN reaches, and who may talk to whom · Challenge: the VLAN sheet of a library
8. **VLAN Distribution Protocols**: VTP and its revision number · MVRP and automation · Challenge: reconstruct a VTP accident
9. **Isolation within a VLAN**: Protected ports · Private VLANs · Challenge: hotel rooms on two switches
10. **VLAN Security**: VLAN hopping · Hardening and rules between VLANs · Challenge: close every gap
11. **VLAN Build**: Build in steps, check every step · VLANs on a server, and the handover · Challenge: one office, from plan to test
12. **VLAN Troubleshooting**: Mismatches and missing VLANs · A method for layer 2 paths · Six faults and how they look · Challenge: five VLANs, four switches, six faults

## 11. Routing Fundamentals

Routing tables, longest match, static routes and first-hop redundancy. *Intermediate, published.*

1. **How Routers Work Inside**: Three planes · Start-up and configuration · Challenge: which plane is failing?
2. **The Routing Table in Depth**: Source, prefix, distance and metric · Recursive lookups · Challenge: ten packets, one table
3. **Longest Prefix Match**: Matching in binary · Steering with specific prefixes · Challenge: move one server with one route
4. **Static Routing in Depth**: Next hop, exit interface or both · Floating routes and null routes · Challenge: a branch with automatic fallback
5. **Default and Edge Routing**: Placing default routes · Tracking reachability · Challenge: failure beyond the first hop
6. **A Packet’s Walk through the Network**: What changes at every hop · Asymmetric paths and load balancing · Challenge: a five-hop path from memory
7. **First-Hop Redundancy**: VRRP and HSRP · Tracking, pre-emption and load sharing · Challenge: make the gateway redundant
8. **Policy-Based Routing**: Routing by source or application · Several tables on a Linux host · Challenge: who takes which line?
9. **VRF: Several Routers in One**: VRFs: several routers in one · Doors between the tables · Challenge: two customers, identical addresses
10. **Loops and Black Holes**: How loops and black holes arise · Reading patterns · Challenge: three faults in one network
11. **Designing Routed Networks**: Hierarchy and summarisation points · Static or dynamic, and why · Challenge: routing for a retailer with 60 branches
12. **Troubleshooting Routing**: No route, or not in the table · A route exists, but the wrong one · Look from both ends · Challenge: look from both ends

## 12. Routing Protocols

How routers learn paths by themselves: RIP, EIGRP, OSPF, IS-IS and BGP. *Advanced, published.*

1. **Dynamic Routing Concepts**: Why dynamic, and what each family knows · Convergence and metrics · Challenge: one failure, three families
2. **RIP and the Distance-Vector Idea**: How distances spread · RIPv2, RIPng and today’s judgement · Challenge: count and stop
3. **EIGRP**: Metric, successor and feasible successor · DUAL and the range of queries · Challenge: instant or recalculate?
4. **OSPF Fundamentals**: Hello, neighbours and adjacency · Map, Dijkstra and cost · Challenge: predict every path
5. **OSPF Areas and LSAs**: Areas and border routers · LSA types, stub and NSSA · Challenge: 200 routers, five regions
6. **OSPF Troubleshooting**: Stuck states · DR effects and strange paths · Challenge: five adjacencies, five mismatches
7. **IS-IS**: Levels and NET addresses · Compared with OSPF, and in fabrics · Challenge: translate an OSPF design
8. **BGP Fundamentals**: Autonomous systems and policy · Sessions and announcing prefixes · Challenge: connect to two providers
9. **BGP Path Selection and Policy**: Attributes in order · Leaks, hijacks and RPKI · Challenge: shift traffic to the cheaper provider
10. **Redistribution and Protocol Choice**: One-way and mutual redistribution · Filtering, tags and the choice of protocol · Challenge: merge without loops

## 13. DHCP

Automatic configuration from lease timers to relays, failover and rogue servers. *Intermediate, published.*

1. **DHCP Messages in Depth**: The packet and its fields · All eight message types · Challenge: a client’s history
2. **The Lease Lifecycle**: T1, T2 and expiry · Choosing lease times · Challenge: office, café, training centre
3. **Scopes and Pools**: Ranges, exclusions and reservations · Utilisation and alerts · Challenge: the scope that is full on Wednesdays
4. **DHCP Options**: Essential options · Phones, network boot and classes · Challenge: phones and PCs from one server
5. **DHCP Relay**: How the relay works · Placement, redundancy and option 82 · Challenge: one server for all VLANs
6. **Setting Up a DHCP Server**: A server on Linux with Kea · Windows Server, the router, and a good handover · Challenge: an empty server, two networks
7. **DHCP High Availability**: Split scopes and failover · Backup and restoring leases · Challenge: failure during ongoing renewals
8. **DHCP Security**: Rogue servers and starvation · DHCP snooping in depth · Challenge: the home router in the office
9. **DHCPv6**: DUID, IAID and SARR · Prefix delegation in practice · Challenge: dual stack for one VLAN
10. **DHCP and DNS Together**: Dynamic updates · Stale records and scavenging · Challenge: names pointing to yesterday
11. **DHCP Troubleshooting**: Which message is missing? · Partial and intermittent failures · The server log beside the capture · Challenge: five tickets

## 14. DNS

The naming system of the Internet: hierarchy, records, caching, operation and security. *Intermediate, published.*

1. **The DNS Tree**: Root, domains and zones · Delegation, glue and who changes what · Challenge: three delegation paths
2. **The DNS Message**: One form for question and answer · Large answers: EDNS and TCP · Challenge: read five answers
3. **Resource Records**: A, AAAA, CNAME and wildcards · From address to name · Challenge: six requests, six records
4. **Records for Services and the Zone Itself**: MX, TXT, SRV, CAA and HTTPS · SOA and NS: the zone about itself · Challenge: a complete zone
5. **Resolution in Depth**: Stub resolver and search domains · Forwarders, and following a query · Challenge: one name, two answers
6. **Caching and TTL Strategy**: Caches at each level · Planning TTLs for changes · Challenge: a move without old addresses
7. **Running Authoritative DNS**: Primary, secondary and zone transfer · Zone file syntax and placement · Build, check, hand over · Challenge: seven errors in one zone
8. **DNS inside Organisations**: Split-horizon DNS · Active Directory, SRV and reverse zones · Challenge: two views of one domain
9. **DNSSEC**: The chain of trust · When the check fails · Challenge: gone for a third of the world
10. **DNS Security**: Cache poisoning and spoofing · Tunnels and amplification · Challenge: which answers do you trust?
11. **Encrypted DNS**: DoT, DoH and DoQ · Consequences for company networks · Challenge: a DNS policy for a school
12. **DNS for Mail Delivery**: MX selection · SPF, DKIM, DMARC and reputation · Challenge: a rejected newsletter
13. **DNS Troubleshooting**: Reading response codes · Comparing servers and intermittent faults · Faults between parent and child · Challenge: four complaints, two of them not DNS

## 15. NAT & PAT

Address translation, its tables, its side effects and its alternatives. *Intermediate, published.*

1. **Why NAT Exists**: Scarcity and the four address terms · What NAT is not · Challenge: label every address
2. **Static NAT**: Publishing a server · Limits and address calculation · Challenge: publish two, protect the third
3. **Dynamic NAT**: Pools and exhaustion · Timeouts and tuning · Challenge: the 31st user
4. **Port Address Translation**: Following several flows · Capacity, ICMP and protocols without ports · Challenge: predict the table
5. **Port Forwarding and Hairpinning**: Forwarding rules · Hairpin NAT and automatic rules · NAT on Linux with nftables · Challenge: one name, inside and outside
6. **Reading Translation Tables**: Interpreting a live table · From the public port to the user · Challenge: find the infected host
7. **Protocols that Break**: FTP, SIP, IPsec and their helpers · Helpers: when do they help, when do they harm? · Challenge: restore one-way audio
8. **NAT Traversal**: NAT traversal: STUN, TURN and ICE · How NAT devices behave · Challenge: three calls, three paths
9. **Carrier-Grade NAT**: Double translation and its consequences · Port blocks and traceability · Challenge: explain it to a customer
10. **NAT and IPv6**: NAT64 and DNS64 in depth · NPTv6 and security without NAT · Challenge: from NAT rules to an IPv6 policy
11. **NAT Troubleshooting**: Order of operations and verification · Both sides in one view · Connecting overlapping networks · Challenge: four independent faults

## 16. Network Services

Web, mail, files, time, directory, remote access and load balancing. *Intermediate, published.*

1. **Web Services**: Reading an HTTP exchange · Virtual hosts and certificates · Challenge: the wrong certificate
2. **HTTP Versions**: Three generations of HTTP · Versions in operation · Challenge: fast in the office, slow on the train
3. **Certificates in Operation**: The chain that the server sends · Renew, load, watch · Challenge: a renewal at three in the morning
4. **Mail Services**: SMTP step by step · Submission, mailboxes and queues · Challenge: a mail gets lost
5. **File Services**: SMB, NFS and the FTP family · File shares over long distances · Challenge: a branch 90 milliseconds away
6. **Time Synchronisation**: NTP: strata, offset and good sources · Effects of wrong time, and precision · Challenge: an incident with wrong clocks
7. **Directory and Authentication**: LDAP: the company’s address book · Kerberos: tickets instead of passwords · Challenge: three people, three messages
8. **AAA Services**: RADIUS and TACACS+ · RADIUS on the wire · Challenge: twenty devices, one login
9. **Remote Access Services**: SSH: keys and identities · Jump hosts and tunnels · Challenge: one door instead of three
10. **Remote Desktops and Single Applications**: Remote desktops and zero trust · One application instead of the whole network · Challenge: four requests for access
11. **Load Balancing in Depth**: Layer 4, layer 7 and algorithms · Persistence, health checks and distribution worldwide · Challenge: maintenance without losing a session
12. **Proxies, Caches and CDNs**: Forward and reverse proxies · Cache headers and CDNs · Challenge: halve the loading time
13. **Voice and Video Services**: SIP, RTP and codecs · Quality: delay, jitter, loss · Challenge: forty calls on one line
14. **Running Services Reliably**: Dependencies and service level objectives · Migrating and retiring services · Challenge: after the power failure

## 17. Wireless Networking

Radio fundamentals, 802.11 operation, design, security and fault finding. *Intermediate, published.*

1. **Radio Fundamentals**: Waves and decibels · Noise, SNR and link budget · Challenge: a link across the courtyard
2. **Propagation**: Reflection, absorption and diffraction · Several paths, one place · Challenge: three floors of an old house
3. **Antennas**: Gain, patterns and polarisation · Outdoor links · Challenge: a warehouse with metal shelves
4. **802.11 Standards**: Generations and names · MIMO, OFDMA and old clients · Wi-Fi 6, 6E and 7 in detail · Challenge: will an upgrade help?
5. **Bands and Channel Planning**: Channels, bands and width · DFS, power and automatic planning · Challenge: twelve access points, three floors
6. **Wi-Fi Frames**: Three kinds of frames · What a beacon tells · Challenge: fifty-four frames
7. **How Clients Join and Roam**: Scanning, authentication, association · Roaming, sticky clients and 802.11k/v/r · Challenge: calls that drop in the corridor
8. **Airtime and Medium Access**: CSMA/CA and its price · Airtime fairness · Challenge: seventy percent less
9. **Wi-Fi Security**: WPA2: proving the passphrase · WPA3, OWE and protected management frames · 802.1X, EAP and foreign access points · Challenge: from one passphrase to individual logins
10. **Wireless Architectures**: Autonomous, controller or cloud · Mesh and wireless bridges · Challenge: a building without cables
11. **Site Surveys and Design**: Coverage and capacity · Surveys and special environments · Challenge: an auditorium for 300
12. **Wireless Troubleshooting**: Client, air or wire? · Spectrum analysis and interference · Challenge: four complaints, all “Wi-Fi”
13. **Other Wireless**: Bluetooth, Zigbee and Thread · LoRaWAN, 4G and 5G · Challenge: one technology for each task

## 18. Network Security

Threats, segmentation, firewalls, VPNs, access control and hardening. *Advanced, published.*

1. **Principles of Network Security**: Protection goals, threats and risk · Defence in depth and zero trust · Challenge: ten findings, one small budget
2. **Reconnaissance**: What is public anyway · Port scans, and how to see them · Challenge: the view from outside
3. **Spoofing and the Man in the Middle**: Spoofing: whoever claims it is believed · In the middle, unnoticed · Challenge: read an attack from a capture
4. **Denial of Service**: Three kinds of overload · Before, during and after an attack · Challenge: Friday, 18:40
5. **Segmentation**: Zones and trust levels · Microsegmentation, OT and IoT · Challenge: one infected PC and the backup
6. **ACLs and Firewall Policy**: Standard and extended access lists · Building and reviewing a policy · Challenge: a rule set that has grown for ten years
7. **Firewalls in Operation**: The memory of the firewall · Recognising applications, and where it ends · Challenge: the morning after the change
8. **Cryptography for Network Engineers**: Ciphers, hashes, signatures · Keys: agree, use, renew · Challenge: five promises
9. **Certificates, PKI and TLS**: Certificates, PKI and TLS settings · Trust, revocation and renewal · Challenge: four certificate faults
10. **VPN between Sites: IPsec**: IPsec building blocks · Inside the tunnel, and finding its faults · Challenge: a tunnel with four disagreements
11. **Remote Access: TLS VPN and WireGuard**: TLS VPN, WireGuard, sites and remote access · WireGuard, line by line · Challenge: three people without access
12. **Network Access Control**: 802.1X in wired networks · Posture, guests and simple devices · Challenge: access control for one floor
13. **Wi-Fi, DNS and Mail under Attack**: Protecting what goes through walls · The name and the letter · Challenge: one Monday, three reports
14. **Intrusion Detection and Prevention**: Signatures, anomalies and rates of error · Placement and tuning · Challenge: tune ten rules
15. **Hardening Network Devices**: Secure management · Control plane and baseline · Challenge: bring a switch up to standard
16. **Vulnerability Management**: Finding gaps and putting them in order · Patching without standing still · Challenge: Tuesday, 14:00, two hours
17. **Zero Trust and SASE**: How a zero trust decision is made · SASE: what the term means and what it does not · Challenge: a plan for the next year
18. **Responding to Incidents**: Phases and roles · Containment, evidence and lessons · Challenge: twenty minutes

## 19. Network Troubleshooting

A repeatable method, the right tool for each question, and practice on broken networks. *Advanced, published.*

1. **A Repeatable Method**: From complaint to testable statement · Hypotheses, evidence and control of changes · Challenge: interview a user
2. **Before the Fault**: What you must know beforehand · Normal values, recorded · Challenge: the documented branch
3. **Connectivity Tools in Depth**: ping with options · Four pings are no measurement · Challenge: which of the two is healthy?
4. **Path and Port Tools**: Reading traceroute and mtr · Is the service reachable? · Challenge: on which section are packets lost?
5. **Host Tools**: The Windows toolset · Faults that sit in one device · Challenge: one PC, one service
6. **Linux Tools**: Addresses, routes and sockets · dig, journalctl and tcpdump · Challenge: five outputs, one server
7. **Cases on Layers 1 and 2**: Intermittent links and port counters · VLAN faults, loops and storms · Challenge: four faults in the access network
8. **Cases on Layer 3**: One-way connectivity and route changes · MTU faults and other classics · Challenge: five sites, seven faults
9. **Cases on Services**: “The Internet is down” · Authentication, time and hidden dependencies · Challenge: a morning’s ticket queue
10. **Performance Problems**: Bandwidth, latency, loss or server? · Measuring with iperf, and bufferbloat · Challenge: find the bottleneck
11. **Remote Users**: The home network as an unknown · VPN connects, nothing works – and calls from home · Challenge: three home offices by phone
12. **Faults that Hide**: One line from many sources · Recording in advance, comparing afterwards · Challenge: every evening at ten past nine
13. **Documentation and Escalation**: Useful tickets and good escalation · Post-incident reviews · Challenge: from chat chaos to a report
14. **Full Troubleshooting Scenarios**: Working under time pressure · Several independent faults · Ten case files · Final scenario: ten hidden faults

## 20. Network Monitoring & Packet Analysis

See what the network is doing with SNMP, flows, logs and captures. *Advanced, published.*

1. **Monitoring Strategy**: What users notice, and what is normal · Alarms that someone acts on · Challenge: monitoring for five services
2. **SNMP**: Manager, agent, MIB and OID · Polling, traps and SNMPv3 · Challenge: load from raw counters
3. **Syslog and Central Logging**: Severity, facility and correlation · Retention, integrity and structure · Challenge: an outage from six diaries
4. **Flow Monitoring**: NetFlow, IPFIX and sFlow · Detecting anomalies with flows · Challenge: what filled the line at 2:14?
5. **Streaming Telemetry**: Models, encodings and dashboards · Microbursts and migration from SNMP · Challenge: detect a microburst
6. **Synthetic Monitoring**: A test that behaves like a user · What tests do not see · Challenge: green inside, closed outside
7. **Percentiles, Dashboards and Alert Rules**: Percentiles without self-deception · Service levels and rules that call at the right time · Challenge: four red devices, one cause?
8. **Capturing Packets**: Mirror ports, TAPs and host captures · Capture filters, ring buffers and permission · Challenge: five hypotheses, five capture points
9. **Working with Wireshark**: Display filters in depth · Following streams, statistics and profiles · Challenge: ten questions about a capture file
10. **TCP Analysis**: Retransmissions, duplicates and resets · Window, throughput and response time · Three slow transfers, three causes · Challenge: “network or server?”
11. **Analysing Application Protocols**: DNS, HTTP and TLS in captures · File services and voice streams · Challenge: why does the page need eight seconds?
12. **Security Analysis of Traffic**: Scans, brute force and beacons · Preserving and describing evidence · Challenge: a suspicious host
13. **Inside the Server**: Counters that know where packets end · eBPF: asking the kernel directly · Challenge: delivered, but never received

## 21. Advanced Networking

Quality of service, overlays, data centres, automation, SDN and cloud. *Advanced, published.*

1. **Quality of Service: Classes and Queues**: Marking and queuing · From applications to classes · Challenge: clear calls on a full line
2. **Shaping, Policing and Short Queues**: Shaping and policing · Short queues, and a policy along the whole path · Challenge: three routers, three counters
3. **MPLS**: Labels and label-switched paths · Labels in operation and their faults · Challenge: the night of the new link
4. **MPLS Services and Segment Routing**: Layer 3 VPNs and traffic engineering · Layer 2 services and segment routing · Challenge: a customer packet through the core
5. **SD-WAN**: Overlay, underlay and path selection · Migrating from MPLS · Challenge: a policy for two lines
6. **VXLAN and EVPN**: VXLAN encapsulation · EVPN as the control plane · Reading EVPN routes · Challenge: one segment across two rows
7. **Data-Centre Fabrics**: From three tiers to Clos · Sizing a fabric · Challenge: a fabric for 1,200 servers
8. **Cloud Networks**: Virtual networks, gateways and security groups · Planning subnets and reading flow logs · Challenge: the shop after the move
9. **Connecting Clouds**: Peering and hybrid connections · Hubs, endpoints and two clouds · Challenge: office and cloud with the same addresses
10. **Software-Defined Networking**: Separating the planes · When the controller fails · Challenge: you are the controller
11. **Interfaces and Data Models**: Data formats, APIs and scripts · YANG, NETCONF and RESTCONF · Challenge: read the conversation
12. **Automation in Practice**: A script that first only looks · Ansible: inventory, template, check run · Source of truth, testing and rollout · Challenge: one VLAN, fifty switches
13. **Linux Networking**: Namespaces and virtual cables · The way out: routing and NAT · Challenge: four namespaces, four symptoms
14. **Virtual Switches and Docker**: Virtual switches, namespaces and Docker · Networks with Docker Compose · Challenge: two containers that do not see each other
15. **Kubernetes Networking**: Pods, services and ingress · Ports, policies and the way in · Challenge: three tickets from the cluster
16. **Planning and Carrying Out Changes**: A plan that others can follow · Carrying out, checking and finishing · Challenge: judge the plan
17. **Availability and Failure Domains**: Calculating availability · Failure domains, safe changes and review · Challenge: where does the money go?
18. **Designing for Resilience**: From wishes to numbers · The handover: documents, monitoring, test protocol · Capstone: a company with four sites
