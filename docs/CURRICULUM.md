# Curriculum

21 modules with ten submodules each. Published modules have two lessons and a challenge per submodule, plus a final assessment. Lesson outcomes for the others are in `content/outline/`.

## Delivery plan

| Step | Modules | Engineering needed first |
|---|---|---|
| Done | 1–4 | Course engine, simulator, 14 labs |
| 1 | 5–7 Ethernet, IPv4, subnetting | Generated subnetting drills with a timer |
| 2 | 9–11 Switching, VLANs, routing | Spanning tree, link aggregation, sub-interfaces and SVIs in the simulator |
| 3 | 13–15 DHCP, DNS, NAT | NAT, DHCP relay, DNS delegation |
| 4 | 8, 16, 18, 19 IPv6, services, security, troubleshooting | IPv6 and Neighbor Discovery |
| 5 | 12, 17, 20, 21 Routing protocols, wireless, monitoring, advanced | OSPF and BGP models, pcap import |

The learning order stays 1–21. A module published out of order opens as soon as the published modules before it are complete.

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
10. **Troubleshooting with the Model**: Bottom-up, top-down, divide and conquer · Reading symptoms · Challenge: one building, four faults

## 4. TCP/IP Model

The protocols the Internet really runs on, from ARP to HTTP, down to the header fields. *Beginner, published.*

1. **The TCP/IP Architecture**: Four layers instead of seven · The narrow waist and the end-to-end principle · Challenge: explain the design
2. **The Link Layer and ARP**: ARP step by step · Trust without proof: ARP risks · Challenge: ARP under the magnifying glass
3. **The Internet Layer: IPv4**: The IPv4 header · Private, public and special addresses · Challenge: header forensics
4. **Local or Remote: The Host’s Decision**: The mask and the AND operation · The host’s routing table · Challenge: three networks, two routers
5. **ICMP: The Network Reports Back**: Message types and their meaning · How traceroute works · Challenge: where is it broken?
6. **TCP: Opening and Closing**: The three-way handshake · Ending connections and states · Challenge: three failed connections
7. **TCP: Reliable and Fair**: Sequence numbers and acknowledgements · Windows and congestion control · Challenge: the slow transfer
8. **UDP, Ports and Sockets**: UDP in detail · Port ranges, sockets and listening services · Challenge: audit a server
9. **Application Services: DNS and DHCP at Work**: How a name becomes an address · How a host gets its configuration · Challenge: everyone has 169.254
10. **End to End: The Whole Journey**: What happens when you open a web page? · Test like a professional · Challenge: from bare metal to web page

## 5. Ethernet & MAC Addressing

Frames, addresses, speeds and errors on the technology that carries nearly every LAN. *Beginner, in preparation.*

1. **From Shared Cable to Switched Fabric**: Coax, hubs and half duplex · The move to switched full duplex · Reading IEEE 802.3 names
2. **Frame Anatomy in Depth**: Ethernet II versus 802.3 framing · Preamble, inter-frame gap and wire efficiency · Padding, runts and giants
3. **MAC Address Structure**: OUI, NIC-specific part and registry blocks · Unicast, multicast and local bits · Randomised and virtual addresses
4. **Multicast and Broadcast at Layer 2**: Mapping IP multicast to MAC addresses · IGMP and IGMP snooping · Measuring broadcast load
5. **Speed, Duplex and Auto-Negotiation**: Fast link pulses and capability exchange · Duplex mismatch in detail · Multi-gigabit and energy-efficient Ethernet
6. **10 to 800 Gigabit Ethernet**: Transceivers from SFP to OSFP · Lanes, breakout cables and PAM4 · Forward error correction
7. **Counters and Error Analysis**: CRC, alignment and symbol errors · Drops, overruns and buffers · Building an error baseline
8. **MTU and Jumbo Frames**: Layer 2 MTU versus IP MTU · When jumbo frames help · Diagnosing MTU mismatches
9. **Ethernet beyond the LAN**: E-Line, E-LAN and E-Tree · Q-in-Q and provider bridging · Ethernet OAM
10. **Designing an Ethernet LAN**: Counting ports and growth · Uplinks and oversubscription · Acceptance and documentation

## 6. IPv4 Addressing

Address structure, scopes, special ranges and address planning. *Beginner, in preparation.*

1. **Structure of an IPv4 Address**: Bits, octets and dotted decimal · Network and host portion · Prefix notation and masks
2. **From Classes to CIDR**: Classes A to E · How classful allocation wasted space · CIDR and prefix allocation
3. **Private and Public Space**: RFC 1918 in practice · IANA, RIRs and ISPs · Overlapping networks after a merger
4. **Special-Use Ranges in Depth**: Loopback and link-local behaviour · Multicast ranges and scopes · Bogons and filtering
5. **Unicast, Broadcast and Anycast**: Limited and directed broadcasts · Anycast on IPv4 · Broadcast-dependent applications
6. **Static, Dynamic and Reserved**: Choosing an assignment method · Address conflict detection · Naming and address conventions
7. **Address Planning**: Hierarchical plans by site and function · Reserving growth · IP address management tools
8. **Addresses on Interfaces**: Primary, secondary and loopback addresses · Switch management interfaces · Point-to-point links with /30 and /31
9. **IPv4 Header in Practice**: DSCP and precedence values · Fragmentation fields · IP options and why they are filtered
10. **IPv4 Address Troubleshooting**: Mask and gateway mistakes · Duplicate addresses and stale ARP · Proxy ARP that hides faults

## 7. Subnetting

Divide and summarise address space quickly and without mistakes. *Intermediate, in preparation.*

1. **Why Subnet at All**: Broadcast domains and performance · Security boundaries · Costs of too many subnets
2. **The Binary Method**: Borrowing bits · Finding network and broadcast in binary · Powers of two without hesitation
3. **The Block-Size Method**: The interesting octet · Networks in the fourth octet · Networks in the second and third octet
4. **From Requirements to Prefix**: Designing for hosts · Designing for networks · When both constraints collide
5. **Equal-Sized Subnets**: Dividing a block evenly · Subnet zero and the last subnet · Waste in fixed-length plans
6. **Variable-Length Subnet Masks**: Largest first · Point-to-point links inside the plan · Checking for overlaps
7. **Route Summarisation**: Finding a summary by binary comparison · Exact and overreaching summaries · Designing for summarisation
8. **Wildcard Masks**: Calculating wildcards · Matching ranges and single hosts · Non-contiguous wildcards
9. **Troubleshooting Subnet Errors**: Asymmetric masks · Overlapping subnets on a router · Migrating a live subnet to a new size
10. **Speed and Exam Practice**: Mental shortcuts · Typical exam wordings · Checking your result

## 8. IPv6 Addressing

128-bit addressing, autoconfiguration, neighbour discovery and coexistence with IPv4. *Intermediate, in preparation.*

1. **Why IPv6**: Exhaustion and its costs · What was changed and what was dropped · Adoption today
2. **Writing IPv6 Addresses**: Hextets and leading zeros · The double colon · Canonical form per RFC 5952
3. **Address Types and Scopes**: Global, unique local and link-local · Multicast instead of broadcast · Anycast addresses
4. **The IPv6 Header**: Eight fields · Extension headers · No fragmentation by routers
5. **Neighbor Discovery**: Neighbor solicitation and advertisement · Router advertisements · Duplicate address detection
6. **SLAAC and DHCPv6**: Stateless autoconfiguration · Stateless and stateful DHCPv6 · Privacy extensions
7. **Subnetting IPv6**: Why /64 · Structuring a /48 · Prefix delegation
8. **Routing IPv6**: Static and default routes · Overview of dynamic protocols · First-hop redundancy
9. **Coexistence and Transition**: Dual stack and Happy Eyeballs · NAT64 and DNS64 · Tunnels
10. **Operating IPv6 Safely**: Firewalling ICMPv6 correctly · First-hop security · Troubleshooting dual-stack faults

## 9. Switching

Forwarding logic, loop prevention, link aggregation and protection of the access layer. *Intermediate, in preparation.*

1. **Inside a Switch**: Store-and-forward and cut-through · ASICs, CAM and TCAM · Buffers and head-of-line blocking
2. **MAC Table Operations**: Ageing and topology changes · Static and sticky entries · Table overflow
3. **Loops and Broadcast Storms**: Anatomy of a storm · Symptoms and emergency response · Storm control
4. **Spanning Tree Fundamentals**: Root bridge election · Port roles and path cost · States and timers
5. **Rapid and Multiple Spanning Tree**: Proposal and agreement · Edge ports · MST regions and instances
6. **Protecting Spanning Tree**: BPDU guard and BPDU filter · Root guard and loop guard · Placing the root deliberately
7. **Link Aggregation**: LACP negotiation · Hashing and distribution · Multi-chassis aggregation
8. **Securing Access Ports**: Port security and violation modes · DHCP snooping and ARP inspection · 802.1X
9. **Operating Switches**: Stacking and virtual chassis · Port mirroring · Firmware and configuration lifecycle
10. **Campus Switching Design**: Where to end layer 2 · Redundancy without idle links · Failure analysis

## 10. VLANs & Trunking

Segment one physical network into many, and route between them. *Intermediate, in preparation.*

1. **Why VLANs**: Broadcast domains by configuration · Grouping by function, not by floor · VLAN ranges and special IDs
2. **Access Ports and Membership**: Assigning ports · Voice VLANs · Dynamic assignment
3. **802.1Q Tagging**: Tag structure · Native VLAN · MTU and tagged frames
4. **Trunk Links**: Configuring trunks · Dynamic trunk negotiation and why to disable it · Pruning
5. **Router on a Stick**: Subinterfaces · Following a packet between VLANs · The bottleneck
6. **Layer 3 Switches and SVIs**: Switched virtual interfaces · Routed ports · Migrating from router to layer 3 switch
7. **VLAN Distribution Protocols**: VTP modes and revision numbers · MVRP as the open alternative · Automation instead
8. **Isolation within a VLAN**: Protected ports · Private VLAN roles · Use cases
9. **VLAN Security**: Switch spoofing and double tagging · Hardening rules · Rules between VLANs
10. **VLAN Troubleshooting**: Mismatches at trunk ends · Missing VLANs on the path · A method for layer 2 paths

## 11. Routing Fundamentals

Routing tables, longest match, static routes and first-hop redundancy. *Intermediate, in preparation.*

1. **How Routers Work Inside**: Three planes · Process switching to hardware forwarding · Router boot and configuration
2. **The Routing Table in Depth**: Source, prefix, distance and metric · Administrative distance · Recursive lookups
3. **Longest Prefix Match**: Matching in binary · Host routes and default routes · Traffic engineering with specific prefixes
4. **Static Routing in Depth**: Next hop, exit interface or both · Floating static routes · Null routes
5. **Default and Edge Routing**: Designing the default route · Two providers · Tracking reachability
6. **A Packet’s Walk through the Network**: Address changes hop by hop · Asymmetric routing · Load balancing per flow
7. **First-Hop Redundancy**: VRRP and HSRP · Tracking and pre-emption · Load sharing between gateways
8. **Policy-Based Routing and VRFs**: Routing by source or application · Virtual routing tables · Route leaking
9. **Loops and Black Holes**: How static loops arise · Black holes and missing return paths · Tools and patterns
10. **Designing Routed Networks**: Hierarchy and summarisation points · Choosing static or dynamic · Documenting intent

## 12. Routing Protocols

How routers learn paths by themselves: RIP, EIGRP, OSPF, IS-IS and BGP. *Advanced, in preparation.*

1. **Dynamic Routing Concepts**: Why dynamic · Distance vector, link state, path vector · Convergence and metrics
2. **RIP and the Distance-Vector Idea**: How distances spread · Count to infinity and its cures · RIPv2 and RIPng
3. **EIGRP**: Composite metric · Successor and feasible successor · DUAL and query scope
4. **OSPF Fundamentals**: Hello, neighbours and adjacency · Link-state database and SPF · Cost
5. **OSPF Areas and LSAs**: Backbone and area border routers · LSA types · Stub and NSSA areas
6. **OSPF Troubleshooting**: Stuck states · MTU, timers and authentication · Designated router effects
7. **IS-IS**: Levels and NET addresses · Comparison with OSPF · IS-IS in data-centre fabrics
8. **BGP Fundamentals**: Autonomous systems and policy · eBGP and iBGP sessions · Announcing prefixes
9. **BGP Path Selection and Policy**: Attributes in order · Influencing outbound and inbound traffic · Route leaks, hijacks and RPKI
10. **Redistribution and Protocol Choice**: One-way and mutual redistribution · Filtering and tagging · Selecting a protocol

## 13. DHCP

Automatic configuration from lease timers to relays, failover and rogue servers. *Intermediate, in preparation.*

1. **DHCP Messages in Depth**: Packet format · All eight message types · Broadcast flag and unicast replies
2. **The Lease Lifecycle**: T1, T2 and expiry · Choosing lease times · What happens after a server outage
3. **Scopes and Pools**: Ranges and exclusions · Reservations · Utilisation and alerts
4. **DHCP Options**: Essential options · Options for phones and network boot · Vendor and user classes
5. **DHCP Relay**: How the relay works · Configuration on routers and switches · Option 82
6. **DHCP High Availability**: Split scopes · Failover and synchronisation · Backup and restore of leases
7. **DHCP Security**: Rogue servers · Starvation attacks · DHCP snooping in depth
8. **DHCPv6**: DUID and IAID · SARR message exchange · Prefix delegation in practice
9. **DHCP and DNS Together**: Dynamic updates · Stale records and scavenging · Secure updates
10. **DHCP Troubleshooting**: Which message is missing · Right address, wrong options · Intermittent failures

## 14. DNS

The naming system of the Internet: hierarchy, records, caching, operation and security. *Intermediate, in preparation.*

1. **The DNS Tree**: Root, TLDs, domains and zones · Delegation and glue records · Registries, registrars and registrants
2. **Resource Records**: A, AAAA, CNAME and PTR · MX, SRV, TXT and CAA · SOA and NS
3. **Resolution in Depth**: Stub resolver and search domains · Forwarders and conditional forwarding · Following a query with dig
4. **Caching and TTL Strategy**: Caches at each level · Negative caching · TTL planning for changes
5. **Running Authoritative DNS**: Primary, secondary and zone transfers · Zone file syntax · Availability and anycast
6. **DNS inside Organisations**: Split-horizon DNS · Active Directory and SRV records · Reverse lookup zones
7. **DNS Security**: Cache poisoning and spoofing · DNSSEC · Tunnelling and exfiltration
8. **Encrypted DNS**: DoT, DoH and DoQ · Consequences for company networks · Oblivious approaches
9. **DNS for Mail Delivery**: MX selection · SPF, DKIM and DMARC · Reputation and reverse lookup
10. **DNS Troubleshooting**: Reading RCODEs · Comparing servers · Intermittent faults

## 15. NAT & PAT

Address translation, its tables, its side effects and its alternatives. *Intermediate, in preparation.*

1. **Why NAT Exists**: Address scarcity · Inside, outside, local, global · What NAT is not
2. **Static NAT**: Publishing a server · Translation in both directions · Limits
3. **Dynamic NAT**: Pools and access lists · Exhaustion · Timeouts
4. **Port Address Translation**: Port mapping · Capacity of one public address · ICMP and protocols without ports
5. **Port Forwarding and Hairpinning**: Destination NAT · Hairpin NAT · UPnP and PCP
6. **Reading Translation Tables**: Table entries and timers · Matching logs to users · Clearing entries
7. **Protocols that Break**: FTP, SIP and IPsec · Application layer gateways · NAT traversal
8. **Carrier-Grade NAT**: Double translation · Consequences for users · Port block allocation and logging
9. **NAT and IPv6**: NAT64 in depth · NPTv6 · Security without NAT
10. **NAT Troubleshooting**: Order of operations · Overlapping networks · Systematic verification

## 16. Network Services

Web, mail, files, time, directory, remote access and load balancing. *Intermediate, in preparation.*

1. **Web Services**: Methods, headers and status codes · Persistent connections, multiplexing and HTTP/3 · Virtual hosts and TLS certificates
2. **Mail Services**: SMTP step by step · IMAP, POP3 and submission · Queues and bounces
3. **File Services**: SMB and NFS · FTP, SFTP and FTPS · Performance over WANs
4. **Time Synchronisation**: NTP hierarchy · Effects of wrong time · PTP for precision
5. **Directory and Authentication**: LDAP and directory structure · Kerberos in outline · RADIUS and TACACS+
6. **Remote Access Services**: SSH in depth · RDP and VNC safely · Bastion hosts and zero-trust access
7. **Load Balancing in Depth**: Layer 4 and layer 7 balancing · Persistence and health checks · Global load balancing
8. **Proxies, Caches and CDNs**: Forward and reverse proxies · Cache headers · Content delivery networks
9. **Voice and Video Services**: SIP and RTP · Codecs and bandwidth · Quality measurement
10. **Running Services Reliably**: Dependencies · Service level objectives · Migration and retirement

## 17. Wireless Networking

Radio fundamentals, 802.11 operation, design, security and fault finding. *Intermediate, in preparation.*

1. **Radio Fundamentals**: Frequency, wavelength and amplitude · Decibels, dBm and dBi · Noise and SNR
2. **Propagation and Antennas**: Reflection, absorption, diffraction · Antenna types and patterns · Fresnel zone and line of sight
3. **802.11 Standards**: Generations and names · MIMO, OFDMA and channel width · Backwards compatibility
4. **Bands and Channel Planning**: Channels at 2.4, 5 and 6 GHz · Channel width · DFS and regulation
5. **How Clients Join and Roam**: Scanning, authentication, association · Roaming decisions · 802.11k, v and r
6. **Airtime and Medium Access**: CSMA/CA in detail · Hidden and exposed nodes · Airtime fairness
7. **Wi-Fi Security**: WPA2 and WPA3 handshakes · 802.1X and EAP methods · Rogue and evil-twin access points
8. **Wireless Architectures**: Autonomous, controller, cloud · CAPWAP and tunnelling · Mesh and wireless bridges
9. **Site Surveys and Design**: Coverage and capacity · Predictive and active surveys · Special environments
10. **Wireless Troubleshooting**: Client, air or wire? · Spectrum analysis · Reading client statistics

## 18. Network Security

Threats, segmentation, firewalls, VPNs, access control and hardening. *Advanced, in preparation.*

1. **Principles of Network Security**: Confidentiality, integrity, availability · Threat, vulnerability, risk · Defence in depth and zero trust
2. **Common Network Attacks**: Reconnaissance and scanning · Spoofing and man-in-the-middle · Denial of service
3. **Segmentation**: Zones and trust levels · Microsegmentation · Isolating OT and IoT
4. **ACLs and Firewall Policy**: Standard and extended ACLs · Building a policy · Rule review
5. **VPN Technologies**: IPsec building blocks · TLS VPN and WireGuard · Site-to-site and remote access
6. **Network Access Control**: 802.1X in wired networks · Posture assessment and guest access · Exceptions for simple devices
7. **Intrusion Detection and Prevention**: Signatures and anomalies · Placement and visibility · Tuning
8. **Hardening Network Devices**: Secure management · Protecting the control plane · Secure configuration baseline
9. **Cryptography for Network Engineers**: Ciphers, hashes and signatures · Certificates and PKI · Choosing TLS versions and suites
10. **Responding to Incidents**: Phases of response · Containment on the network · Learning from incidents

## 19. Network Troubleshooting

A repeatable method, the right tool for each question, and practice on broken networks. *Advanced, in preparation.*

1. **A Repeatable Method**: Problem definition · Hypotheses and evidence · Change control during incidents
2. **Connectivity Tools in Depth**: ping with options · mtr and path analysis · Testing ports
3. **Host Tools**: Windows toolset · Linux toolset · Local firewalls and hosts files
4. **Cases on Layers 1 and 2**: Intermittent links · VLAN and trunk faults · Loops and storms
5. **Cases on Layer 3**: One-way connectivity · Routing changes · MTU faults
6. **Cases on Services**: “The Internet is down” · Partial failures · Authentication and time
7. **Performance Problems**: Bandwidth, latency, loss or server? · Measuring with iperf · Bufferbloat and queues
8. **Remote Users**: The home network as an unknown · VPN connects, nothing works · Video calls from home
9. **Documentation and Escalation**: Writing useful tickets · Escalating well · Post-incident reviews
10. **Full Troubleshooting Scenarios**: Working under time pressure · Multiple independent faults · Restoring versus understanding

## 20. Network Monitoring & Packet Analysis

See what the network is doing with SNMP, flows, logs and captures. *Advanced, in preparation.*

1. **Monitoring Strategy**: What users notice · Baselines and thresholds · Alert fatigue
2. **SNMP**: Manager, agent, MIB and OID · Polling, traps and informs · SNMPv3
3. **Syslog and Central Logging**: Severity and facility · Correlating logs · Retention and integrity
4. **Flow Monitoring**: NetFlow, IPFIX and sFlow · Top talkers and conversations · Detecting anomalies
5. **Streaming Telemetry**: Models and encodings · Time-series databases and dashboards · Migration from SNMP
6. **Capturing Packets**: Mirror ports, TAPs and host captures · Capture filters and ring buffers · Privacy and permission
7. **Working with Wireshark**: Display filters in depth · Following streams and statistics · Profiles and colouring
8. **TCP Analysis**: Retransmissions, duplicates and resets · Window and throughput graphs · Response time analysis
9. **Analysing Application Protocols**: DNS and HTTP in captures · Encrypted traffic · Voice streams
10. **Security Analysis of Traffic**: Recognising scans and brute force · Command-and-control patterns · Extracting evidence

## 21. Advanced Networking

Quality of service, overlays, data centres, automation, SDN and cloud. *Advanced, in preparation.*

1. **Quality of Service**: Classification and marking · Queuing and scheduling · Shaping and policing
2. **MPLS**: Labels and label-switched paths · Layer 3 VPNs · Traffic engineering
3. **SD-WAN**: Overlay and underlay · Path selection by application · Migration from MPLS
4. **VXLAN and EVPN**: Limits of VLANs in data centres · VXLAN encapsulation · EVPN as control plane
5. **Data-Centre Fabrics**: From three tiers to Clos · Equal-cost multipath · Sizing a fabric
6. **Cloud Networking**: Virtual networks and subnets · Gateways, peering and security groups · Hybrid connections
7. **Software-Defined Networking**: Separating the planes · OpenFlow and intent · Failure of the controller
8. **Network Automation**: Data formats and APIs · Python and Ansible for networks · Source of truth and testing
9. **Virtual and Container Networking**: Virtual switches and bridges · Container networks · Kubernetes networking
10. **Designing for Resilience**: Availability calculation · Failure domains and change safety · Reviewing a design
