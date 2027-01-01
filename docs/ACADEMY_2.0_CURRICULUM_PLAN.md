# Academy 2.0: curriculum plan

Status: audit and target structure for all 21 modules. All of them are built to this plan.

The numbers of submodules and lessons below are targets that follow from the topics. They are not quotas. If a topic turns out to need less, it gets less.

## 1. Result of the audit

Everything that makes up a module was read or measured: lessons, explanations in plain words, exercises, real-tool labs, simulator labs, questions, tests and the progression engine.

**What is good and stays.** The course is complete in breadth, technically sound and fully bilingual. Every lesson has goals, terms, an example, a check with an explanation for each answer. Filters, packet counts, PowerShell commands and captures of the exercises are verified by programs in the tests. No submodule has to be removed.

**What limits it:**

1. **The uniform frame.** Every module had ten submodules with two lessons and one challenge. Large fields were squeezed (routing protocols, security, and ten technologies in module 21), while small ones were filled to the same size.
2. **Density.** A lesson has about 310 words of theory on average. Several concepts often share one lesson. Flow control, bandwidth-delay product, window scaling and congestion control stood in a single lesson of 316 words.
3. **Little practice inside lessons.** From module 5 on, most modules have one to three guided practice steps in 20 lessons. Short exercises and real-tool labs are good but optional.
4. **Uneven simulator use.** IPv6 and Monitoring have no simulator lab; Ethernet, Wireless and Advanced have one each.
5. **Few visuals in the middle of the course.** IPv4, Routing Fundamentals, DHCP, DNS, NAT and Troubleshooting have one or two figures in 20 lessons.
6. **Troubleshooting is uneven.** Eight modules have a submodule of their own for it. The others mention faults only in examples.
7. **Questions are mostly single choice.** Calculation, ordering, and reading evidence are used less than the engine allows.
8. **Topics that are missing in the whole course:** configuring an address on Windows and Linux, SSH keys, TCP options, retransmission timers, QUIC beyond a mention, IGMPv3 and multicast routing, BFD, SASE, cellular networks as an access line.

## 2. Target size

| # | Module | Submodules | Lessons | Short exercises | In-lesson practice | Simulator labs | Figures | Priority |
|---|---|---|---|---|---|---|---|---|
| 1 | Networking Fundamentals | 10 → **12** | 20 → **24** | 21 → 26 | 7 → 10 | 2 → 3 | 16 → 20 | 3 |
| 2 | Network Devices | 10 → **11** | 20 → **22** | 19 → 24 | 5 → 8 | 5 → 5 | 6 → 8 | 3 |
| 3 | The OSI Model | 10 → **10** | 20 → **21** | 19 → 24 | 5 → 8 | 3 → 3 | 7 → 9 | 3 |
| 4 | TCP/IP Model | 10 → **15** | 20 → **32** | 21 → 39 | 7 → 19 | 4 → 5 | 17 → 27 | 1 |
| 5 | Ethernet and MAC Addresses | 10 → **11** | 20 → **23** | 20 → 26 | 3 → 7 | 1 → 3 | 3 → 10 | 2 |
| 6 | IPv4 Addressing | 10 → **12** | 20 → **25** | 20 → 28 | 2 → 8 | 3 → 4 | 1 → 11 | 2 |
| 7 | Subnetting | 10 → **10** | 20 → **21** | 14 → 20 | 3 → 8 | 2 → 3 | 7 → 10 | 3 |
| 8 | IPv6 Addressing | 10 → **13** | 20 → **28** | 16 → 28 | 3 → 9 | 0 → 3 | 5 → 12 | 1 |
| 9 | Switching | 10 → **13** | 20 → **28** | 16 → 28 | 1 → 8 | 2 → 5 | 4 → 13 | 2 |
| 10 | VLANs and Trunking | 10 → **12** | 20 → **25** | 21 → 26 | 2 → 7 | 4 → 6 | 5 → 12 | 3 |
| 11 | Routing Fundamentals | 10 → **12** | 20 → **25** | 18 → 26 | 2 → 8 | 3 → 6 | 2 → 12 | 2 |
| 12 | Routing Protocols | 10 → **17** | 20 → **36** | 16 → 38 | 2 → 10 | 2 → 7 | 3 → 16 | 1 |
| 13 | DHCP | 10 → **11** | 20 → **23** | 19 → 24 | 2 → 6 | 2 → 4 | 2 → 11 | 3 |
| 14 | DNS | 10 → **13** | 20 → **28** | 22 → 30 | 1 → 8 | 2 → 4 | 2 → 14 | 2 |
| 15 | NAT and PAT | 10 → **11** | 20 → **22** | 19 → 24 | 2 → 7 | 3 → 5 | 2 → 12 | 3 |
| 16 | Network Services | 10 → **14** | 20 → **28** | 25 → 34 | 1 → 7 | 2 → 4 | 4 → 15 | 2 |
| 17 | Wireless Networking | 10 → **13** | 20 → **28** | 19 → 28 | 3 → 8 | 1 → 4 | 5 → 14 | 2 |
| 18 | Network Security | 10 → **18** | 20 → **36** | 25 → 40 | 1 → 10 | 2 → 7 | 6 → 18 | 1 |
| 19 | Troubleshooting | 10 → **14** | 20 → **29** | 26 → 34 | 2 → 9 | 5 → 10 | 1 → 14 | 2 |
| 20 | Monitoring and Analysis | 10 → **13** | 20 → **27** | 28 → 32 | 3 → 8 | 0 → 3 | 3 → 13 | 2 |
| 21 | Advanced Networking | 10 → **18** | 20 → **38** | 25 → 40 | 1 → 12 | 1 → 6 | 4 → 18 | 1 |
| | **Total** | 210 → **273** | 420 → **569** | 429 → 619 | 58 → 185 | 49 → 100 | 105 → 289 | |

Priority 1 needs the most work, priority 3 the least. "In-lesson practice" counts guided practice steps, which belong to progression. Short exercises are the optional Wireshark and PowerShell boxes.

## 3. Standard for a lesson

A lesson explains **why** something exists, **how** it works step by step, **when** it is used and **how it fails**. It uses those of the following elements that help: goals, prerequisites, plain words with an everyday example, theory, sequence of events, technical details, visual, real situation, configuration, exercise, troubleshooting, common mistakes, check, challenge.

- New lessons are usually 450 to 800 words. This is a range for planning, not a target to fill.
- One lesson, one main question. If a lesson needs two different figures for two different ideas, it is probably two lessons.
- A check asks for understanding: predict, calculate, order, read evidence, choose a next step. At most half of the questions of a new lesson ask for a fact.
- Every wrong option that stands for a typical misconception says why it is wrong.
- A topic has **one home**. Other modules link to it in words and add only what is new. Homes: fragmentation in module 6, MTU faults in 5 and 19, TLS in 18 (operation in 16), HTTP versions in 16, QUIC as a transport in 4, NAT in 15, 802.1X in 18.

### Accuracy

- Facts are checked against the RFC, IEEE standard or vendor documentation before they are written. New lessons name the document where it helps the learner to look it up.
- Three kinds of statement are kept apart in the text: what a **standard** says, what is **specific to a vendor or system** ("Linux", "Cisco IOS", "Windows"), and what only the **simulator** does in a simplified way.
- Output is either produced by a program in the tests, taken from the simulator, or clearly marked as an example.

### Practice

- Order of preference: simulator or prepared capture (needs nothing), tools that the system already has (PowerShell, Linux commands), free programs (Wireshark, Python, Docker, Packet Tracer, Nmap, iperf3).
- Every exercise says what to do, what to observe, why, and the expected result if it is always the same. It says what to check if the result differs.
- Scans and attacks run only against the learner's own containers or machines, and the text says so each time.
- No step that is needed for progress depends on installed software.

## 4. Bilingual requirements

- English stays the source, Azerbaijani has the same content: explanations, tables, questions, reasons for wrong answers, exercises, labs, figures and captions. A module with a dictionary has to be complete; a test stops the build otherwise, so no lesson can appear untranslated.
- The translation is written as Azerbaijani prose, not word by word. Established terms stay recognisable (router, switch, firewall, handshake); frame = kadr, packet = paket, segment = seqment, header = başlıq, route = marşrut, retransmission = təkrar göndərmə, congestion = tıxanma.
- Commands, field names, protocol names, program menus and terminal output are not translated. The tests compare numbers and code between both versions.
- On first use, a term that the learner will meet in English documentation is given in both languages.
- Everyday examples use names and situations that fit the language.

## 5. Technical changes for a variable number of submodules

What depended on the number ten, or on content never growing:

| Place | Finding | Change |
|---|---|---|
| `tests/content.test.ts` | Exactly ten submodules were required | Done: between 6 and 24, no repeated ids |
| `shared/progress.ts` | A lesson inserted early locked the unfinished lesson a learner was working on | Done: everything up to the learner's furthest place stays open; new earlier lessons are offered as open; the next lesson still opens. Nothing stored changes |
| `tests/core.test.ts` | Only one case of inserted content was tested | Done: inserted lesson before a started, a finished and the last stage, and a new step in a finished lesson |
| `web/src/styles.css` | The faceplate (one light per submodule) has ten columns | Wraps into a second row, which looks like a real switch. Checked at three widths |
| `content/load.ts`, `server/` | At least two lessons and a final challenge per submodule; no upper limit | No change needed |
| `README.md`, `docs/CURRICULUM.md` | Text says "ten submodules each" | Updated with the pilot |
| `shared/api.ts`, pages | Numbers are counted from the content | No change needed |

Rules that protect the progress of existing learners:

1. Ids of submodules and lessons are never renamed. Titles may change.
2. An existing lesson may get an additional step (practice, lab): whoever has completed the lesson keeps it completed, and the new step is simply there to try.
3. Reordering submodules is allowed, since passes are stored by id.
4. If a split has to move an existing lesson into another submodule, its old id must be kept. The parser has no field for that yet; an optional `id=` in the lesson head is added when the first module needs it. The pilot does not: it splits by adding submodules around the existing lesson.
5. Lowering pass marks or removing questions needs no migration; results already stored stay as they are.

## 6. Order of work

1. Pilot: module 4.
2. Priority 1: modules 12, 18, 21 and 8. Here the gaps are largest.
3. Priority 2 in learning order: 5, 6, 9, 11, 14, 16, 17, 19, 20.
4. Priority 3: 1, 2, 3, 7, 10, 13, 15. Mostly practice, visuals and single additions.

Each module goes through the same steps: read all existing texts, confirm the structure against this plan, write English, check facts, build exercises and run them, translate, test, publish.

### Definition of done for a module

- All ids that existed before still exist.
- Every new submodule has at least two lessons, a challenge and one short exercise.
- At least one visual for each process that has more than three steps.
- At least one exercise in which the learner finds a fault, with evidence.
- Every simulator lab is unsolved at the start and solved by its reference solution. Captures open in Wireshark without an error, typed answers equal what `tshark` prints, PowerShell output equals what PowerShell prints.
- Azerbaijani complete, all tests and the browser run pass.

## 7. The modules in detail

Actions: **keep** = structure stays, wording and examples are reviewed; **expand** = same place, more depth or an additional lesson; **split** = one broad topic becomes several submodules; **move** = new position, same id; **new** = missing topic. Submodules marked keep are the ones to preserve.

### Module 1: Networking Fundamentals

Built. 12 submodules, 24 lessons, 9 in-lesson practices, 3 simulator labs. Prerequisites: none.

New: four figures (who decides what, judging documents by their head, where an exercise belongs, units of a measured download), one simulator lab with three faults, three real-tool labs (find a rule in an RFC, measure a download, record sparingly). All quotations were compared with the original texts of the RFC Editor. The legal lesson names principles, not the law of one country.

| # | Submodule | Action | Lessons | What changes |
|---|---|---|---|---|
| 1.1 | What a Network Is (`what-is-a-network`) | keep | 2 |  |
| 1.2 | Network Types and Scale (`network-types`) | keep | 2 |  |
| 1.3 | Topologies (`topologies`) | keep | 2 |  |
| 1.4 | Transmission Media (`media`) | keep | 2 |  |
| 1.5 | How Data Travels (`packets`) | keep | 2 |  |
| 1.6 | Names, Addresses and Ports (`addresses`) | keep | 2 |  |
| 1.7 | Numbers Networks Use (`numbers`) | keep | 2 |  |
| 1.8 | Speed, Delay and Quality (`performance`) | keep | 2 |  |
| 1.9 | Communication Patterns and Standards (`communication`) | keep | 2 |  |
| 1.10 | Your First Working Network (`first-network`) | keep | 2 |  |
| 1.11 | Standards and documents (`standards-and-documents`) | new | 2 | Who decides (IETF, IEEE, ISO, TIA) and how to look a rule up in an RFC or a vendor manual |
| 1.12 | Your lab (`your-lab`) | new | 2 | Setting up a safe practice environment: Wireshark, a terminal, the simulator; what may and may not be captured |

- **Missing today:** reading standards and manuals; a guided set-up of the practice tools; legal limits of capturing and scanning before the first capture.
- **Practical exercises:** find the rule in an RFC for a given claim; first capture and first filter on the learner's own computer; unit conversions with a measured download.
- **Visuals:** who-is-who of standards bodies; map of the practice environment (own computer, simulator, prepared captures).
- **Troubleshooting:** a first network that does not work: cable, address, mask, in this order.

### Module 2: Network Devices

Built. 11 submodules, 22 lessons, 6 in-lesson practices, 6 simulator labs. Prerequisites: module 1.

New: section on the connection table with a figure for stateful and stateless filtering; hub, switch and router from the inside, step by step; pin-out and cable test with five cables; finding faults on a device that stays dark; new submodule “Device Access” (console, command-line modes, backup, comparison, replacement) with a graded lab; field labs for Telnet against SSH in Wireshark, comparing configurations with Git, and replacing a switch in Packet Tracer; all older questions revised with reasons. The Git steps and the capture were run here; the Cisco commands and the Packet Tracer steps were not.

| # | Submodule | Action | Lessons | What changes |
|---|---|---|---|---|
| 2.1 | End Devices and Network Adapters (`end-devices`) | keep | 2 |  |
| 2.2 | Repeaters, Hubs and Collisions (`hubs`) | keep | 2 |  |
| 2.3 | Switches (`switches`) | keep | 2 |  |
| 2.4 | Routers (`routers`) | keep | 2 |  |
| 2.5 | Wireless Access Points (`access-points`) | keep | 2 |  |
| 2.6 | Firewalls and Security Appliances (`firewalls`) | expand | 2 | Explain the connection table step by step; compare the same packet at a stateless and a stateful filter |
| 2.7 | Servers and Service Devices (`servers-services`) | keep | 2 |  |
| 2.8 | Modems, Gateways and Home Routers (`edge-devices`) | keep | 2 |  |
| 2.9 | Cabling, Power and Racks (`infrastructure`) | expand | 2 | Connectors, T568A/B, patch panel and cable test as a procedure |
| 2.10 | Choosing, Placing and Managing Devices (`design`) | keep | 2 |  |
| 2.11 | Device access (`device-access`) | new | 2 | Getting into a device: console, SSH, web interface; modes of a command line; saving and backing up a configuration |

- **Missing today:** first access to a managed device; running and start-up configuration; replacing a failed device from a backup.
- **Practical exercises:** console session in the simulator; compare interface counters before and after a transfer; Packet Tracer: replace a switch from a saved configuration.
- **Visuals:** cut-away of a switch and a router with the path of one frame; firewall connection table that fills while packets pass; T568B pin-out with test result.
- **Troubleshooting:** device does not boot, no console output, wrong transceiver, PoE budget exceeded.

### Module 3: The OSI Model

Built. 10 submodules, 21 lessons, 6 in-lesson practices, 3 simulator labs. Prerequisites: modules 1, 2.

New: lesson that follows one fault with three strategies, what a result proves, and the test that separates two causes, with two figures (three searches side by side; eight causes behind one symptom); a capture with messages of known size to predict and then measure; a command-line lab with five different answers; all older questions revised with reasons.

| # | Submodule | Action | Lessons | What changes |
|---|---|---|---|---|
| 3.1 | Why Networks Are Built in Layers (`why-layers`) | keep | 2 |  |
| 3.2 | Layer 1: Physical (`physical`) | keep | 2 |  |
| 3.3 | Layer 2: Data Link (`data-link`) | keep | 2 |  |
| 3.4 | Layer 3: Network (`network-layer`) | keep | 2 |  |
| 3.5 | Layer 4: Transport (`transport`) | keep | 2 |  |
| 3.6 | Layer 5: Session (`session`) | keep | 2 |  |
| 3.7 | Layer 6: Presentation (`presentation`) | keep | 2 |  |
| 3.8 | Layer 7: Application (`application-layer`) | keep | 2 |  |
| 3.9 | Encapsulation in Detail (`encapsulation`) | keep | 2 |  |
| 3.10 | Troubleshooting with the Model (`osi-troubleshooting`) | expand | 3 | One fault followed through three strategies, with the evidence after each test |

- **Missing today:** nothing essential; the module is an overview and should stay one. Session and presentation stay short because few real protocols map to them cleanly.
- **Practical exercises:** assign captured packets to layers; predict frame sizes, then measure them in the capture; mixed fault cards ordered by layer.
- **Visuals:** animated descent and ascent with real header bytes; layer map in which a fault can be placed.
- **Troubleshooting:** same symptom, three possible layers: which test separates them.

### Module 4: TCP/IP Model

15 submodules, 32 lessons. Priority 1. Prerequisites: modules 1 to 3.

| # | Submodule | Action | Lessons | What changes |
|---|---|---|---|---|
| 4.1 | The TCP/IP Architecture (`tcpip-architecture`) | keep | 2 |  |
| 4.2 | The Link Layer and ARP (`link-arp`) | keep | 2 |  |
| 4.3 | The Internet Layer: IPv4 (`ipv4-header`) | keep | 2 |  |
| 4.4 | Local or Remote: The Host’s Decision (`addressing-decision`) | keep | 2 |  |
| 4.5 | ICMP: The Network Reports Back (`icmp`) | keep | 2 |  |
| 4.6 | UDP, Ports and Sockets (`udp-ports`) | move | 2 | Before TCP: ports and the 5-tuple are needed to understand a connection |
| 4.7 | TCP: Handshake and Header (`tcp-segment`) | new | 3 | Begins with the handshake lesson (moved here, id unchanged). The TCP header field by field; options agreed in the handshake (MSS, window scale, SACK, timestamps) |
| 4.8 | TCP: Closing and Breaking Off (`tcp-connection`) | expand | 2 | New lesson: resets, timers and half-open connections, keepalives |
| 4.9 | TCP: Reliable and Fair (`tcp-reliability`) | expand | 3 | New lesson: retransmission timer, fast retransmit, SACK. The windows lesson concentrates on flow control |
| 4.10 | TCP congestion (`tcp-congestion`) | split | 2 | Out of the windows lesson: slow start and avoidance; CUBIC, BBR, queues and ECN |
| 4.11 | Modern transport (`modern-transport`) | new | 2 | Head-of-line blocking and multiplexing; QUIC and HTTP/3. Directly after congestion control, on which it builds |
| 4.12 | Application Services: DNS and DHCP at Work (`app-services`) | keep | 2 |  |
| 4.13 | Packet reading (`packet-reading`) | new | 2 | Decode a packet from its bytes; follow one conversation through a capture |
| 4.14 | TCP/IP troubleshooting (`tcpip-troubleshooting`) | new | 2 | Refused, reset, silent, unreachable; a method from symptom to layer |
| 4.15 | End to End: The Whole Journey (`end-to-end`) | keep | 2 |  |

- **Missing today:** TCP header and options; retransmission timer; congestion control as its own topic; connection failures after the handshake; QUIC; reading raw bytes; troubleshooting as a skill.
- **Practical exercises:** decode a hex dump; compute a retransmission timer; capture with losses, resets and a zero window; Python client and server; simulator lab with independent faults at several layers.
- **Visuals:** congestion window over time with adjustable loss; sequence diagrams for QUIC, resets and keepalive; byte map of a packet.
- **Troubleshooting:** decision table from symptom to layer, lab with four faults, capture of four failing connections.

### Module 5: Ethernet and MAC Addresses

Built. 11 submodules, 23 lessons, 8 in-lesson practices, 3 simulator labs. Prerequisites: modules 2, 3.

Done: PoE submodule, IGMP querier lesson, counters read before and after a repair, two simulator labs with speed, duplex and error counters.

| # | Submodule | Action | Lessons | What changes |
|---|---|---|---|---|
| 5.1 | From Shared Cable to Switched Fabric (`ethernet-evolution`) | keep | 2 |  |
| 5.2 | Frame Anatomy in Depth (`frame-anatomy`) | keep | 2 |  |
| 5.3 | MAC Address Structure (`mac-addresses`) | keep | 2 |  |
| 5.4 | Multicast and Broadcast at Layer 2 (`ethernet-multicast`) | expand | 3 | IGMPv2 and v3 reports, querier election and what happens without a querier |
| 5.5 | Speed, Duplex and Auto-Negotiation (`autonegotiation`) | keep | 2 |  |
| 5.6 | 10 to 800 Gigabit Ethernet (`high-speed-ethernet`) | keep | 2 |  |
| 5.7 | Counters and Error Analysis (`ethernet-errors`) | expand | 2 | Worked reading of a full counter output, before and after the repair |
| 5.8 | MTU and Jumbo Frames (`jumbo-mtu`) | keep | 2 |  |
| 5.9 | Ethernet beyond the LAN (`carrier-ethernet`) | keep | 2 |  |
| 5.10 | Designing an Ethernet LAN (`ethernet-design`) | keep | 2 |  |
| 5.11 | Power over ethernet (`power-over-ethernet`) | new | 2 | IEEE 802.3af, at and bt: classes, detection, budget, cable heating |

- **Missing today:** PoE as a calculation and as a fault source; IGMPv3 and the querier; reading counters in context.
- **Practical exercises:** calculate a PoE budget; identify an error type from counters; capture with IGMP joins; iperf3 before and after a duplex mismatch.
- **Visuals:** frame on the wire with preamble and gap; multicast tree with and without snooping; PoE budget meter.
- **Troubleshooting:** duplex mismatch, dirty fibre, missing querier, overloaded PoE switch.

### Module 6: IPv4 Addressing

Built. 12 submodules, 25 lessons, 8 in-lesson practices, 4 simulator labs. Prerequisites: module 4.

Done: a submodule on setting addresses in Windows, Linux and routers, the life of an ARP entry, two default gateways, a worked plan for three sites, four interactive figures, a capture with an address conflict, and a simulator lab that renumbers a branch. Linux commands (ip, netplan, nmcli) were run in a container; Windows, router and Packet Tracer steps were not run here.

| # | Submodule | Action | Lessons | What changes |
|---|---|---|---|---|
| 6.1 | Structure of an IPv4 Address (`address-structure`) | keep | 2 |  |
| 6.2 | From Classes to CIDR (`classful-history`) | keep | 2 |  |
| 6.3 | Private and Public Space (`private-public`) | keep | 2 |  |
| 6.4 | Special-Use Ranges in Depth (`special-ranges`) | keep | 2 |  |
| 6.5 | Unicast, Broadcast and Anycast (`unicast-broadcast`) | keep | 2 |  |
| 6.6 | Static, Dynamic and Reserved (`address-assignment`) | keep | 2 |  |
| 6.7 | Host configuration (`host-configuration`) | new | 3 | Setting an address on Windows (PowerShell), Linux (ip, netplan, NetworkManager) and a router; temporary and permanent changes |
| 6.8 | Address Planning (`address-planning`) | expand | 2 | One complete plan for a company with three sites, from requirements to register |
| 6.9 | Addresses on Interfaces (`ip-on-interfaces`) | keep | 2 |  |
| 6.10 | IPv4 Header in Practice (`header-in-practice`) | keep | 2 |  |
| 6.11 | Neighbour and duplicate (`neighbour-and-duplicate`) | split | 2 | Out of troubleshooting: duplicate detection, stale ARP and proxy ARP with captures |
| 6.12 | IPv4 Address Troubleshooting (`ipv4-troubleshooting`) | expand | 2 | A fixed order of tests with expected output for each fault |

- **Missing today:** how an address is actually configured on the common systems; what survives a restart; a full worked address plan.
- **Practical exercises:** configure and roll back an address on Windows and Linux; duplicate address in a capture; plan with the register template; Packet Tracer: renumber a site.
- **Visuals:** decision diagram of the host with the wrong mask; address plan as a map; header fields used in this module only.
- **Troubleshooting:** wrong mask, wrong gateway, duplicate address, two default gateways.

### Module 7: Subnetting

Built. 10 submodules, 21 lessons, 4 in-lesson practices, 3 simulator labs. Prerequisites: module 6.

New: a lesson on learning from wrong answers with three training levels, worked examples for requirements, a VLSM plan with growth, the figures block ruler, wrong answer and plan with a fault, the lab “The subnet that grew too far”, and a field lab on the own subnet. All choice questions were revised. Not tried here: the Windows commands of the field lab and Packet Tracer.

| # | Submodule | Action | Lessons | What changes |
|---|---|---|---|---|
| 7.1 | Why Subnet at All (`why-subnet`) | keep | 2 |  |
| 7.2 | The Binary Method (`binary-method`) | keep | 2 |  |
| 7.3 | The Block-Size Method (`block-size`) | keep | 2 |  |
| 7.4 | From Requirements to Prefix (`subnet-requirements`) | expand | 2 | Three graded examples with the full reasoning |
| 7.5 | Equal-Sized Subnets (`flsm`) | keep | 2 |  |
| 7.6 | Variable-Length Subnet Masks (`vlsm`) | expand | 2 | A longer plan with growth and a mistake to find |
| 7.7 | Route Summarisation (`summarisation`) | keep | 2 |  |
| 7.8 | Wildcard Masks (`wildcard-masks`) | keep | 2 |  |
| 7.9 | Troubleshooting Subnet Errors (`subnet-troubleshooting`) | keep | 2 |  |
| 7.10 | Speed and Exam Practice (`subnetting-mastery`) | expand | 3 | Timed mixed training, explanation of typical wrong answers |

- **Missing today:** enough graded repetition; the subject is complete, practice is what it lacks.
- **Practical exercises:** drill with increasing difficulty; calculate a plan and build it in the simulator; check own results with PowerShell.
- **Visuals:** block ruler that shows neighbouring networks; VLSM area map; overlap display.
- **Troubleshooting:** overlap after an extension, unequal masks, summary that attracts foreign addresses.

### Module 8: IPv6 Addressing

Built. 13 submodules, 28 lessons, 7 in-lesson practices, 3 simulator labs. Prerequisites: modules 6, 7.

**Done.** 13 submodules, 28 lessons. The simulator now speaks IPv6 (neighbour discovery, router advertisements, SLAAC, static routes, RA Guard) with three labs; four new figures; a DHCPv6 capture; final assessment extended. Not simulated: DHCPv6, privacy addresses, dynamic routing for IPv6.

| # | Submodule | Action | Lessons | What changes |
|---|---|---|---|---|
| 8.1 | Why IPv6 (`why-ipv6`) | keep | 2 |  |
| 8.2 | Writing IPv6 Addresses (`ipv6-notation`) | keep | 2 |  |
| 8.3 | Address Types and Scopes (`ipv6-types`) | keep | 2 |  |
| 8.4 | The IPv6 Header (`ipv6-header`) | keep | 2 |  |
| 8.5 | ICMPv6 (`icmpv6`) | new | 2 | The messages IPv6 cannot work without, compared with ICMP and ARP |
| 8.6 | Neighbor Discovery (`neighbor-discovery`) | keep | 2 |  |
| 8.7 | SLAAC and DHCPv6 (`slaac-dhcpv6`) | expand | 3 | The A, M and O flags as a decision table; DNS by router advertisement (RFC 8106) |
| 8.8 | IPv6 hosts (`ipv6-hosts`) | new | 2 | Several addresses on one interface: source selection, privacy addresses, configuration on Windows and Linux |
| 8.9 | Subnetting IPv6 (`ipv6-subnetting`) | keep | 2 |  |
| 8.10 | Routing IPv6 (`ipv6-routing`) | keep | 2 |  |
| 8.11 | Coexistence and Transition (`transition`) | keep | 2 |  |
| 8.12 | IPv6 deployment (`ipv6-deployment`) | new | 2 | Introducing IPv6 beside IPv4 in a real network, in steps with a way back |
| 8.13 | Operating IPv6 Safely (`ipv6-security-ops`) | split | 3 | Security and troubleshooting separated into lessons of their own |

- **Missing today:** ICMPv6 as a topic; address selection on hosts; an introduction plan; hands-on labs (today there are none).
- **Practical exercises:** simulator support for IPv6 addressing and neighbour discovery; capture of SLAAC and DHCPv6; PowerShell: explain every address of an interface.
- **Visuals:** flags of a router advertisement and their effect; address life cycle; dual-stack decision of a client.
- **Troubleshooting:** router advertisement missing or forged, blocked Packet Too Big, broken IPv6 behind a working IPv4.

### Module 9: Switching

Built. 13 submodules, 28 lessons, 7 in-lesson practices, 3 simulator labs. Prerequisites: module 5.

Added beyond the list: six interactive figures (a tree that recalculates, a learning table, the hash of a bundle, LACP modes, MST regions, the protection chain), an RSTP sequence, a capture of an LACP negotiation, a Packet Tracer base configuration and a lab with a tree in the wrong shape. The simulator now offers the path cost of a port. Router and switch commands follow vendor syntax and were not run on a device; the simulator has no bundles, MST, port security or ARP inspection, so these are taught with figures.

| # | Submodule | Action | Lessons | What changes |
|---|---|---|---|---|
| 9.1 | Inside a Switch (`switch-internals`) | keep | 2 |  |
| 9.2 | MAC Table Operations (`mac-table-operations`) | keep | 2 |  |
| 9.3 | Loops and Broadcast Storms (`loops-storms`) | keep | 2 |  |
| 9.4 | Spanning Tree Fundamentals (`stp-fundamentals`) | expand | 3 | Election, path cost and port roles calculated in one topology before any command |
| 9.5 | Rapid and Multiple Spanning Tree (`rstp-mst`) | expand | 3 | Proposal and agreement step by step; MST regions |
| 9.6 | Protecting Spanning Tree (`stp-protection`) | keep | 2 |  |
| 9.7 | Link Aggregation (`link-aggregation`) | expand | 2 | LACP modes, a table of which combinations work, hashing with an example |
| 9.8 | Securing Access Ports (`port-security`) | split | 2 | Port security alone |
| 9.9 | Access layer protection (`access-layer-protection`) | split | 2 | DHCP snooping, ARP inspection and source guard as one chain |
| 9.10 | Operating Switches (`switch-management`) | keep | 2 |  |
| 9.11 | Switch configuration (`switch-configuration`) | new | 2 | From a blank switch to a documented one: names, management address, ports, saving |
| 9.12 | Campus Switching Design (`switching-design`) | keep | 2 |  |
| 9.13 | Switching troubleshooting (`switching-troubleshooting`) | new | 2 | Blocked ports, flapping MAC addresses, one-sided bundles |

- **Missing today:** a base configuration from zero; STP calculation practice; troubleshooting as a topic.
- **Practical exercises:** calculate roles, then compare with the simulator; bundle with one wrong side; MAC flapping in a log; Packet Tracer: base configuration.
- **Visuals:** spanning tree that recalculates when a link is cut; MAC table filling frame by frame; hash of flows onto bundle members.
- **Troubleshooting:** loop behind a desk switch, root in the wrong place, bundle that forwards only one way.

### Module 10: VLANs and Trunking

Built. 12 submodules, 25 lessons, 3 in-lesson practices, 5 simulator labs. Prerequisites: module 9.

New: the submodules VLAN design and VLAN build, a lesson on six faults and their output, a table of port modes, the figures port modes, tag on its way and VLANs on a chain of trunks, the lab “One office, from plan to test”, and two field labs (a leaking native VLAN in Wireshark, a tagged frame built in Python). All choice questions were revised. Not tried here: the Cisco commands, the Linux VLAN interface (the kernel of the test machine has no support for it) and Packet Tracer.

| # | Submodule | Action | Lessons | What changes |
|---|---|---|---|---|
| 10.1 | Why VLANs (`vlan-concepts`) | keep | 2 |  |
| 10.2 | Access Ports and Membership (`access-ports`) | keep | 2 |  |
| 10.3 | 802.1Q Tagging (`dot1q`) | keep | 2 |  |
| 10.4 | Trunk Links (`trunks`) | expand | 2 | Which side decides what: a table of port modes and the resulting state |
| 10.5 | Router on a Stick (`inter-vlan-router`) | keep | 2 |  |
| 10.6 | Layer 3 Switches and SVIs (`svi-routing`) | keep | 2 |  |
| 10.7 | VLAN design (`vlan-design`) | split | 2 | Numbering, naming and how many VLANs, out of the first submodule |
| 10.8 | VLAN Distribution Protocols (`vlan-protocols`) | keep | 2 |  |
| 10.9 | Isolation within a VLAN (`private-vlans`) | keep | 2 |  |
| 10.10 | VLAN Security (`vlan-security`) | keep | 2 |  |
| 10.11 | VLAN build (`vlan-build`) | new | 2 | One office from plan to working VLANs, with a check after each step |
| 10.12 | VLAN Troubleshooting (`vlan-troubleshooting`) | expand | 3 | A path method port by port; six typical faults with their output |

- **Missing today:** one continuous build from plan to test; result table of port modes; notes where syntax is specific to one vendor.
- **Practical exercises:** complete build in the simulator; find a missing VLAN on a chain of trunks; capture with tagged and untagged frames; Linux VLAN interface.
- **Visuals:** frame at each point of a path, with and without tag; trunk matrix of permitted VLANs.
- **Troubleshooting:** native VLAN mismatch, VLAN not created, VLAN not permitted, SVI down.

### Module 11: Routing Fundamentals

Built. 12 submodules, 25 lessons, 3 in-lesson practices, 4 simulator labs. Prerequisites: modules 7, 10.

VRF became a submodule of its own with route leaking, policy routing got a lesson on Linux rules and tables, and troubleshooting (no route, wrong route, no way back) is new. Six figures with a tested model (`shared/routetools.ts`), one capture with two ways, a field lab with Linux namespaces and the simulator lab `two-ends`. The Linux commands and outputs in the lessons were run on a real kernel. Not run: the router commands (Cisco syntax), and a Linux VRF device, because the kernel here has none.

| # | Submodule | Action | Lessons | What changes |
|---|---|---|---|---|
| 11.1 | How Routers Work Inside (`router-internals`) | keep | 2 |  |
| 11.2 | The Routing Table in Depth (`routing-table-depth`) | keep | 2 |  |
| 11.3 | Longest Prefix Match (`longest-match`) | keep | 2 |  |
| 11.4 | Static Routing in Depth (`static-routing`) | expand | 2 | Complete example with both directions and the resulting tables |
| 11.5 | Default and Edge Routing (`default-routing`) | keep | 2 |  |
| 11.6 | A Packet’s Walk through the Network (`packet-walk`) | expand | 2 | The same packet with all addresses at each hop, to be filled in by the learner |
| 11.7 | First-Hop Redundancy (`first-hop-redundancy`) | keep | 2 |  |
| 11.8 | Policy-Based Routing and VRFs (`policy-routing`) | keep | 2 |  |
| 11.9 | VRF (`vrf`) | split | 2 | Several routers in one: VRF as its own topic, with route leaking |
| 11.10 | Loops and Black Holes (`routing-loops`) | keep | 2 |  |
| 11.11 | Designing Routed Networks (`routing-design`) | keep | 2 |  |
| 11.12 | Routing troubleshooting (`routing-troubleshooting`) | new | 3 | No route, wrong route, no way back: reading tables on both ends |

- **Missing today:** troubleshooting; VRF as a topic; routing on a Linux host; few visuals (2 figures in 20 lessons).
- **Practical exercises:** fill in a packet walk; floating route that takes over; Linux namespaces as routers; asymmetric path in two captures.
- **Visuals:** longest-match viewer; packet walk with changing frame; VRRP change-over.
- **Troubleshooting:** missing return route, recursive next hop, black hole by a summary, asymmetric path at a firewall.

### Module 12: Routing Protocols

Built. 17 submodules, 36 lessons, 15 in-lesson practices, 7 simulator labs, 18 figures in the text. Prerequisites: module 11. The order differs from the first plan: configuration comes before areas, and BGP security before path selection.

| # | Submodule | Action | Lessons | What changed |
|---|---|---|---|---|
| 12.1 | Dynamic Routing Concepts (`dynamic-concepts`) | kept | 2 | Questions reworked |
| 12.2 | RIP and the Distance-Vector Idea (`rip`) | kept | 2 | Practice: count to infinity round by round |
| 12.3 | EIGRP (`eigrp`) | kept | 2 | Feasible distance corrected, questions reworked |
| 12.4 | OSPF: Hello and Neighbours (`ospf-neighbours`) | split | 2 | Hello, neighbour states, reading the neighbour table |
| 12.5 | OSPF: Map and Cost (`ospf-basics`) | split | 2 | Link-state database, Dijkstra and cost, calculated by hand |
| 12.6 | OSPF: Kinds of Links (`ospf-networks`) | new | 2 | Network types, DR and BDR election, passive interfaces |
| 12.7 | OSPF Configuration (`ospf-configuration`) | new | 2 | Single area from zero, verified step by step; authentication |
| 12.8 | OSPF Areas and LSAs (`ospf-areas`) | kept | 2 |  |
| 12.9 | OSPF Troubleshooting (`ospf-troubleshooting`) | kept | 2 | Table of stuck states corrected |
| 12.10 | IS-IS (`isis`) | kept | 2 |  |
| 12.11 | BGP: Partners and Sessions (`bgp-sessions`) | split | 2 | Autonomous systems, session states |
| 12.12 | BGP: Announcing Networks (`bgp-basics`) | split | 2 | Announcing prefixes, next hop, full mesh and route reflectors |
| 12.13 | BGP: Trust and Filters (`bgp-security`) | split | 2 | Leaks, hijacks, RPKI and prefix filters |
| 12.14 | BGP: Path Selection and Policy (`bgp-path-selection`) | expanded | 3 | Order of attributes, comparing paths, communities |
| 12.15 | Redistribution and Protocol Choice (`redistribution`) | kept | 2 |  |
| 12.16 | Fast Recovery (`fast-convergence`) | new | 2 | BFD, timers, loop-free alternates and graceful restart |
| 12.17 | Multicast Routing (`multicast-routing`) | new | 3 | From IGMP to PIM sparse mode: rendezvous point, both trees, reverse path check |

- **Questions:** 97 % of the wrong answers say why they are wrong; the right answer is the longest one in about a fifth of the questions. `tests/quality.test.ts` checks both.
- **Simulator labs:** all seven use OSPF. The simulator does not speak RIP, EIGRP, BGP or PIM; these have interactive figures and practices instead.
- **Open:** BGP with FRRouting in Docker. The existing container lab covers OSPF only.

### Module 13: DHCP

Built. 11 submodules, 23 lessons, 2 in-lesson practices, 3 simulator labs. Prerequisites: modules 4, 10.

New: the submodule DHCP server setup (Kea, Windows Server, Cisco router), a lesson that reads the server log beside the capture, the figures lease as a line, DHCP through the relay and log beside capture, the lab “An empty server and two networks”, and two field labs (a capture with NAK, Decline and an empty pool; an own Kea server in network namespaces). All choice questions were revised. The Kea configuration, its error messages, the four faults and the NAK timing were measured with Kea 2.4.1 on Ubuntu 24.04. Not tried here: the Windows Server and Cisco commands, Docker and Packet Tracer.

| # | Submodule | Action | Lessons | What changes |
|---|---|---|---|---|
| 13.1 | DHCP Messages in Depth (`dhcp-messages`) | keep | 2 |  |
| 13.2 | The Lease Lifecycle (`lease-lifecycle`) | keep | 2 |  |
| 13.3 | Scopes and Pools (`dhcp-scopes`) | keep | 2 |  |
| 13.4 | DHCP Options (`dhcp-options`) | keep | 2 |  |
| 13.5 | DHCP Relay (`dhcp-relay`) | keep | 2 |  |
| 13.6 | DHCP server setup (`dhcp-server-setup`) | new | 2 | A server from zero on Windows Server, Linux (Kea) and a router |
| 13.7 | DHCP High Availability (`dhcp-high-availability`) | keep | 2 |  |
| 13.8 | DHCP Security (`dhcp-security`) | keep | 2 |  |
| 13.9 | DHCPv6 (`dhcpv6`) | keep | 2 |  |
| 13.10 | DHCP and DNS Together (`dhcp-dns-integration`) | keep | 2 |  |
| 13.11 | DHCP Troubleshooting (`dhcp-troubleshooting`) | expand | 3 | Decision path from the missing message; server log beside the capture |

- **Missing today:** building a server; server logs; capture evidence for each failure.
- **Practical exercises:** Kea in Docker; relay with a wrong helper address in the simulator; captures of NAK, Decline and a rogue server.
- **Visuals:** lease as a time line with T1 and T2; message path through a relay with the giaddr field.
- **Troubleshooting:** no offer, NAK loop, wrong scope through the relay, exhausted pool.

### Module 14: DNS

Built. 13 submodules, 28 lessons, 5 in-lesson practices, 3 simulator labs. Prerequisites: module 4.

Two new submodules take the message itself and the records of the zone apart; DNSSEC became a submodule of its own. New tools: a DNS message byte by byte, the delegated tree with broken glue, the chain of trust, large answers over UDP and TCP, and serial numbers. Lame delegations, old and missing glue, expired signatures and a wrong DS were reproduced with BIND 9.18 on Ubuntu 24.04, and the signing lab was run command by command there, not inside Docker. The Windows commands that need a real resolver were not run on Windows.

| # | Submodule | Action | Lessons | What changes |
|---|---|---|---|---|
| 14.1 | The DNS Tree (`dns-hierarchy`) | keep | 2 |  |
| 14.2 | DNS message (`dns-message`) | new | 2 | Header, flags, sections, EDNS and why DNS also uses TCP |
| 14.3 | Resource Records (`dns-records`) | split | 2 | Address records, alias and reverse |
| 14.4 | DNS service records (`dns-service-records`) | split | 2 | MX, TXT, SRV, CAA, HTTPS/SVCB, SOA and NS |
| 14.5 | Resolution in Depth (`dns-resolution`) | keep | 2 |  |
| 14.6 | Caching and TTL Strategy (`dns-caching`) | keep | 2 |  |
| 14.7 | Running Authoritative DNS (`authoritative-dns`) | expand | 3 | Build a zone, check it, transfer it |
| 14.8 | DNS inside Organisations (`internal-dns`) | keep | 2 |  |
| 14.9 | DNSSEC (`dnssec`) | split | 2 | Chain of trust from the root, validation and its failures |
| 14.10 | DNS Security (`dns-security`) | expand | 2 | Spoofing, tunnelling, amplification and protective measures |
| 14.11 | Encrypted DNS (`encrypted-dns`) | keep | 2 |  |
| 14.12 | DNS for Mail Delivery (`dns-and-mail`) | keep | 2 |  |
| 14.13 | DNS Troubleshooting (`dns-troubleshooting`) | expand | 3 | dig and Resolve-DnsName read line by line; delegation faults |

- **Missing today:** the message itself; HTTPS/SVCB records; DNSSEC as a topic; building and checking a zone.
- **Practical exercises:** BIND or NSD in Docker; follow a delegation with dig +trace; validate and break DNSSEC on a test zone; truncated answer in a capture.
- **Visuals:** DNS message by field; delegation tree with glue; chain of trust.
- **Troubleshooting:** lame delegation, SERVFAIL by DNSSEC, stale cache, split-horizon confusion.

### Module 15: NAT and PAT

Built. 11 submodules, 24 lessons, 2 in-lesson practices, 3 simulator labs. Prerequisites: modules 4, 11.

New: NAT traversal as a submodule of its own (the lesson on STUN, TURN and ICE, a lesson on mapping and filtering after RFC 4787, a challenge), and lessons on NAT with nftables, on helpers, and on both sides of the router in one view. New figures: NAT seen from both sides, and two people behind NAT. Two new field labs: a capture with one successful and one failing hole punch, and an own NAT router in network namespaces. All choice questions were revised. Measured on Linux with nftables: port preservation and collision, the three hairpin results, the packet trace, active FTP without a helper, hole punching with fixed and random ports. Not tried here: the effect of an FTP helper (this kernel has no such module, only the syntax was checked), Cisco and ASA commands, AWS, and Packet Tracer.

| # | Submodule | Action | Lessons | What changes |
|---|---|---|---|---|
| 15.1 | Why NAT Exists (`nat-motivation`) | keep | 2 |  |
| 15.2 | Static NAT (`static-nat`) | keep | 2 |  |
| 15.3 | Dynamic NAT (`dynamic-nat`) | keep | 2 |  |
| 15.4 | Port Address Translation (`pat`) | keep | 2 |  |
| 15.5 | Port Forwarding and Hairpinning (`port-forwarding`) | expand | 3 | NAT on Linux with nftables |
| 15.6 | Reading Translation Tables (`nat-tables`) | keep | 2 |  |
| 15.7 | Protocols that Break (`nat-problems`) | split | 2 | Protocols with addresses inside, and their helpers |
| 15.8 | NAT traversal (`nat-traversal`) | split | 2 | STUN, TURN, ICE, and how NAT behaviour is described (RFC 4787) |
| 15.9 | Carrier-Grade NAT (`cgnat`) | keep | 2 |  |
| 15.10 | NAT and IPv6 (`nat-ipv6`) | keep | 2 |  |
| 15.11 | NAT Troubleshooting (`nat-troubleshooting`) | expand | 3 | Both sides of the device in one view; order of operations marked as vendor-specific |

- **Missing today:** mapping and filtering behaviour of NAT devices; configuration on Linux (nftables).
- **Practical exercises:** nftables masquerade between two namespaces; find the user for a public port; capture on both sides of the device.
- **Visuals:** translation table that fills live, both directions; hairpin path; ICE candidates.
- **Troubleshooting:** missing return rule, exhausted ports, hairpin failure, rule in the wrong order.

### Module 16: Network Services

Built. 14 submodules, 28 lessons, 5 in-lesson practices, 2 simulator labs. Prerequisites: module 14.

Notes: the recordings for RADIUS and Kerberos contain messages of a real FreeRADIUS 3.2 and MIT Kerberos 1.20. Certificate chain, nginx reload, HAProxy checks, SSH jump host, forwarding, restricted keys and user certificates were rehearsed with the real programs in an isolated test network. The three Docker labs use the same configurations but were not run inside Docker. The PowerShell commands that need the Internet or a Windows domain were only checked for syntax.

| # | Submodule | Action | Lessons | What changes |
|---|---|---|---|---|
| 16.1 | Web Services (`web-services`) | keep | 2 |  |
| 16.2 | HTTP versions (`http-versions`) | new | 2 | HTTP/1.1, 2 and 3 compared; builds on QUIC from module 4 |
| 16.3 | TLS services (`tls-services`) | split | 2 | Certificates in operation: issue, renew, chain, name, revocation |
| 16.4 | Mail Services (`mail-services`) | keep | 2 |  |
| 16.5 | File Services (`file-services`) | keep | 2 |  |
| 16.6 | Time Synchronisation (`time-services`) | keep | 2 |  |
| 16.7 | Directory and Authentication (`directory-services`) | split | 2 | LDAP and Kerberos |
| 16.8 | AAA services (`aaa-services`) | split | 2 | RADIUS and TACACS+, accounting |
| 16.9 | Remote Access Services (`remote-access`) | split | 2 | SSH with keys, agents and jump hosts |
| 16.10 | Remote desktops (`remote-desktops`) | split | 2 | Remote desktops and zero-trust access |
| 16.11 | Load Balancing in Depth (`load-balancing`) | keep | 2 |  |
| 16.12 | Proxies, Caches and CDNs (`proxy-cdn`) | keep | 2 |  |
| 16.13 | Voice and Video Services (`voice-video`) | keep | 2 |  |
| 16.14 | Running Services Reliably (`service-operations`) | keep | 2 |  |

- **Missing today:** SSH keys in practice; certificate life cycle; RADIUS and Kerberos message flows.
- **Practical exercises:** SSH key login to a container; reverse proxy with two back ends; issue a certificate from an own test CA; read an NTP source list.
- **Visuals:** Kerberos tickets; RADIUS exchange; load balancer with a failing back end; certificate chain.
- **Troubleshooting:** expired or incomplete chain, clock skew, health check that lies, mail queue that grows.

### Module 17: Wireless Networking

Built. 13 submodules, 28 lessons, 7 in-lesson practices, 3 simulator labs. Prerequisites: modules 2, 5.

The module goes from the wave to the building: path loss, obstacles, antennas and outdoor links, generations, channels, the frames themselves, joining and roaming, airtime, security from WPA2 to 802.1X, architectures, design, troubleshooting, and what to use when Wi-Fi is the wrong tool. Eight new figures (cost of a frame, three addresses, a walk along the corridor, room at 6 GHz, whom the laptop trusts, what a scanner does not see, a floor plan, LoRa airtime). Three new captures: joining with a right and a wrong passphrase, roaming with a gap, and three logins at a RADIUS server. Honest limits: no radio hardware was available. The captures of joining and roaming are generated by a script with real WPA2 keys and encryption (Wireshark decrypts them), not recorded from the air; signal strengths and times in them are chosen. The RADIUS capture is a recording of a real FreeRADIUS server with eapol_test; its commands for the Docker lab were run on Ubuntu 24.04 without Docker. Figures for walls, reach, airtime and floor plans are simple models for comparison and do not replace a survey. The simulator has one network name per access point and knows neither signal strength nor interference.

| # | Submodule | Action | Lessons | What changes |
|---|---|---|---|---|
| 17.1 | Radio Fundamentals (`rf-fundamentals`) | keep | 2 |  |
| 17.2 | Propagation and Antennas (`propagation`) | keep | 2 |  |
| 17.3 | Antennas (`antennas`) | split | 2 | Gain, patterns, polarisation and outdoor links |
| 17.4 | 802.11 Standards (`wifi-standards`) | expand | 3 | 802.11ax and 802.11be: what the amendments add and what clients must support |
| 17.5 | Bands and Channel Planning (`channels`) | expand | 2 | The 6 GHz band, preferred scanning channels, regional rules |
| 17.6 | Wi-Fi frames (`wifi-frames`) | new | 2 | Management, control and data frames; what a beacon tells |
| 17.7 | How Clients Join and Roam (`wifi-operation`) | keep | 2 |  |
| 17.8 | Airtime and Medium Access (`medium-access`) | keep | 2 |  |
| 17.9 | Wi-Fi Security (`wifi-security`) | expand | 3 | SAE, OWE, protected management frames; 802.1X in detail |
| 17.10 | Wireless Architectures (`wifi-architecture`) | keep | 2 |  |
| 17.11 | Site Surveys and Design (`wifi-design`) | keep | 2 |  |
| 17.12 | Wireless Troubleshooting (`wifi-troubleshooting`) | expand | 2 | Evidence from client, controller and air side by side |
| 17.13 | Other wireless (`other-wireless`) | new | 2 | Bluetooth, Zigbee and Thread, LoRaWAN, private and public 4G/5G as an access line |

- **Missing today:** frame types; 6 GHz in detail; other radio technologies and cellular access; more labs (one today).
- **Practical exercises:** beacon and roaming captures; link budget for two buildings; channel plan for a floor; netsh and iw output.
- **Visuals:** floor plan with coverage and overlap; frame exchange with airtime; spectrum with neighbours.
- **Troubleshooting:** sticky client, hidden node, DFS change, wrong certificate in 802.1X.

### Module 18: Network Security

Built. 18 submodules, 36 lessons, 13 in-lesson practices, 5 simulator labs. Prerequisites: modules 4, 9 to 11, 14, 16.

Not built: Nmap against own containers and WireGuard between two containers as Docker labs. They could not be run where the course is written, and only tested exercises are published. Interactive figures, sequences and simulator labs take their place.

| # | Submodule | Action | Lessons | What changes |
|---|---|---|---|---|
| 18.1 | Principles of Network Security (`security-principles`) | keep | 2 |  |
| 18.2 | Reconnaissance (`reconnaissance`) | split | 2 | What can be learned from outside, and how to see it: authorised Nmap in an own lab |
| 18.3 | Common Network Attacks (`attack-types`) | split | 2 | Spoofing and man in the middle |
| 18.4 | Denial of service (`denial-of-service`) | split | 2 | Volume, protocol and application attacks; what the operator and the provider can do |
| 18.5 | Segmentation (`segmentation`) | expand | 2 | Zones to rules: a matrix that becomes a policy |
| 18.6 | ACLs and Firewall Policy (`acl-firewall-policy`) | split | 2 | Standard and extended lists, order and direction |
| 18.7 | Firewall operations (`firewall-operations`) | split | 2 | Stateful policy, application control, review and removal of rules |
| 18.8 | Cryptography for Network Engineers (`cryptography-for-networks`) | split | 2 | Ciphers, hashes, signatures, key exchange (moved before VPN) |
| 18.9 | PKI TLS (`pki-tls`) | split | 2 | Certificates, trust, TLS 1.3 settings |
| 18.10 | VPN Technologies (`vpn`) | split | 2 | IPsec: IKEv2, ESP, modes |
| 18.11 | VPN remote access (`vpn-remote-access`) | split | 2 | TLS VPN, WireGuard, sites and people |
| 18.12 | Network Access Control (`network-access-control`) | keep | 2 |  |
| 18.13 | Wireless DNS mail security (`wireless-dns-mail-security`) | new | 2 | Where each service is protected, as an overview with links to modules 13, 14, 16 and 17 |
| 18.14 | Intrusion Detection and Prevention (`ids-ips`) | keep | 2 |  |
| 18.15 | Hardening Network Devices (`device-hardening`) | keep | 2 |  |
| 18.16 | Vulnerability management (`vulnerability-management`) | new | 2 | Scanning, rating and patching; exposure of network devices |
| 18.17 | Zero trust SASE (`zero-trust-sase`) | split | 2 | Zero trust as an architecture (NIST SP 800-207), SASE as a market term |
| 18.18 | Responding to Incidents (`incident-response`) | keep | 2 |  |

- **Missing today:** cryptography before VPN; firewall operations; vulnerability management; SASE explained soberly; legal frame for every offensive exercise.
- **Practical exercises:** Nmap against own containers; write and test a zone policy; WireGuard between two containers; inspect a TLS handshake; triage an alert list.
- **Visuals:** attack path and where it is interrupted; policy matrix; IKEv2 and WireGuard exchanges; certificate validation.
- **Troubleshooting:** rule never hit, asymmetric path at a stateful firewall, VPN phase that fails, false positives.

### Module 19: Troubleshooting

Built. 14 submodules, 29 lessons, 2 in-lesson practices, 7 simulator labs. Prerequisites: modules 4 to 18.

The module now starts before the fault: documentation and recorded normal values, because without them nobody can say what is different. Then the tools, layer by layer, the cases, faults that come and go (one time line, ring buffer, good day against bad day) and ten case files with increasing difficulty. Six new figures (case files, incident on one line, ping patterns, the same path measured from both ends, normal band against fixed threshold, ring buffer), two new simulator labs, two new captures and four field labs, among them a three-room network from Linux network namespaces with four faults. Honest limits: the two captures are generated by a script. The namespace lab and the Python lab were run completely; the Cisco commands and Packet Tracer were not run here.

| # | Submodule | Action | Lessons | What changes |
|---|---|---|---|---|
| 19.1 | A Repeatable Method (`method`) | keep | 2 |  |
| 19.2 | Documentation baseline (`documentation-baseline`) | new | 2 | What must be known before the fault: diagrams, normal values, change log |
| 19.3 | Connectivity Tools in Depth (`tools-connectivity`) | split | 2 | ping and its options |
| 19.4 | Tools path (`tools-path`) | split | 2 | traceroute, pathping, mtr, port tests |
| 19.5 | Host Tools (`tools-host`) | split | 2 | The Windows toolset |
| 19.6 | Tools Linux (`tools-linux`) | split | 2 | ip, ss, dig, journalctl, tcpdump |
| 19.7 | Cases on Layers 1 and 2 (`layer1-2-cases`) | keep | 2 |  |
| 19.8 | Cases on Layer 3 (`layer3-cases`) | keep | 2 |  |
| 19.9 | Cases on Services (`service-cases`) | keep | 2 |  |
| 19.10 | Performance Problems (`performance-cases`) | keep | 2 |  |
| 19.11 | Remote Users (`wireless-vpn-cases`) | split | 2 | The home network, VPN and calls |
| 19.12 | Intermittent faults (`intermittent-faults`) | new | 2 | Faults that are gone when you look: time lines, rings, comparison |
| 19.13 | Documentation and Escalation (`documentation-escalation`) | keep | 2 |  |
| 19.14 | Full Troubleshooting Scenarios (`full-scenarios`) | expand | 3 | More complete scenarios with graded difficulty |

- **Missing today:** baseline before the fault; intermittent faults; mtr; Linux tools with equal weight; only one figure in the module.
- **Practical exercises:** ten case files with evidence to order; simulator labs with two or three independent faults; capture from a good and a bad day side by side.
- **Visuals:** fault tree that closes branches with each test; time line of an incident.
- **Troubleshooting:** this module is the troubleshooting of the course: every other module gets its own submodule or lesson, this one trains combinations.

### Module 20: Monitoring and Analysis

Built. 13 submodules, 27 lessons, 4 in-lesson practices, 3 simulator labs. Prerequisites: modules 4, 19.

New: six figures on watching (mean against percentiles, test interval, error budget, which probe notices what, three recorded slow transfers, drop counters of a host), three simulator labs, two captures, labs with Prometheus and with the counters of the kernel. The three transfers were really recorded between two Linux namespaces; the Prometheus configuration and the alert rule were run with the real programs, but not inside Docker; Grafana was not run.

| # | Submodule | Action | Lessons | What changes |
|---|---|---|---|---|
| 20.1 | Monitoring Strategy (`monitoring-strategy`) | keep | 2 |  |
| 20.2 | SNMP (`snmp`) | keep | 2 |  |
| 20.3 | Syslog and Central Logging (`syslog-logging`) | keep | 2 |  |
| 20.4 | Flow Monitoring (`flow-monitoring`) | keep | 2 |  |
| 20.5 | Streaming Telemetry (`streaming-telemetry`) | keep | 2 |  |
| 20.6 | Synthetic monitoring (`synthetic-monitoring`) | new | 2 | Active tests from the user's point of view; what they miss |
| 20.7 | Dashboards alerts (`dashboards-alerts`) | new | 2 | Percentiles, thresholds, alert rules that someone acts on, service levels |
| 20.8 | Capturing Packets (`capture-methods`) | keep | 2 |  |
| 20.9 | Working with Wireshark (`wireshark-skills`) | keep | 2 |  |
| 20.10 | TCP Analysis (`tcp-analysis`) | expand | 3 | Loss, slow receiver, slow server: three captures compared |
| 20.11 | Analysing Application Protocols (`protocol-analysis`) | keep | 2 |  |
| 20.12 | Security Analysis of Traffic (`security-analysis`) | keep | 2 |  |
| 20.13 | Host observability (`host-observability`) | new | 2 | Counters, processes and eBPF on the host beside the network's view |

- **Missing today:** active tests; building an alert; host-side view; simulator labs (today there are none).
- **Practical exercises:** Prometheus and Grafana with the SNMP or node exporter in Docker; write an alert and trigger it; compare three slow transfers.
- **Visuals:** percentile against average; polling interval against a microburst; expert view of a TCP stream.
- **Troubleshooting:** monitoring that is wrong itself: counter wrap, clock offset, missing packets in a capture.

### Module 21: Advanced Networking

Built. 18 submodules, 38 lessons, 9 in-lesson practices, 2 simulator labs. Prerequisites: modules 11, 12, 18, 20.

Notes: the Docker Compose exercise, the namespace and bridge commands and the iptables rule were run for real before they were written down. Not built for this module: a Kubernetes cluster and an EVPN fabric with FRR; those outputs follow the documentation and are kept short. New visuals: queue weights, label path, EVPN routes, cloud path, REST conversation, service path in Kubernetes, availability calculator. New simulator lab: replacing a switch without forgetting a device.

| # | Submodule | Action | Lessons | What changes |
|---|---|---|---|---|
| 21.1 | Quality of Service (`qos`) | split | 2 | Classify, mark, queue |
| 21.2 | QoS shaping (`qos-shaping`) | split | 2 | Shaping, policing, active queue management, a policy along the whole path |
| 21.3 | MPLS (`mpls`) | split | 2 | Labels and label-switched paths |
| 21.4 | MPLS VPN (`mpls-vpn`) | split | 2 | Layer 3 VPNs, traffic engineering, outlook on segment routing |
| 21.5 | SD-WAN (`sd-wan`) | expand | 2 | Path choice with measured values; cellular as a second line |
| 21.6 | VXLAN and EVPN (`vxlan-evpn`) | expand | 3 | Route types 2, 3 and 5 with one example each |
| 21.7 | Data-Centre Fabrics (`datacenter-fabrics`) | keep | 2 |  |
| 21.8 | Cloud Networking (`cloud-networking`) | split | 2 | Virtual networks, route tables, security groups |
| 21.9 | Cloud connectivity (`cloud-connectivity`) | split | 2 | Peering, transit hubs, hybrid connections, private endpoints |
| 21.10 | Software-Defined Networking (`sdn`) | keep | 2 |  |
| 21.11 | Network Automation (`network-automation`) | split | 2 | Data formats, NETCONF, RESTCONF and YANG |
| 21.12 | Automation practice (`automation-practice`) | split | 3 | Python with Netmiko or an HTTP API, Ansible, tests before rollout |
| 21.13 | Linux networking (`linux-networking`) | split | 2 | Namespaces, bridges and veth pairs |
| 21.14 | Virtual and Container Networking (`container-networking`) | split | 2 | Docker networks |
| 21.15 | Kubernetes networking (`kubernetes-networking`) | split | 2 | Pods, Services, Ingress and network policies |
| 21.16 | Network change (`network-change`) | new | 2 | Planning, staging, rolling back a change in a live network |
| 21.17 | Availability design (`availability-design`) | split | 2 | Calculating availability, failure domains |
| 21.18 | Designing for Resilience (`resilience-capstone`) | expand | 2 | Complete review of one company network |

- **Missing today:** depth: ten large fields are treated in two lessons each; cloud, Kubernetes and automation need practice of their own.
- **Practical exercises:** namespaces and bridges by hand; Docker and a small Kubernetes cluster; Python script with a dry run; fabric with FRRouting and EVPN for those who have the memory for it.
- **Visuals:** EVPN route types on a fabric; packet path into a pod; change plan with points of no return.
- **Troubleshooting:** overlay works but underlay drops large packets, security group against route table, service without endpoints.
