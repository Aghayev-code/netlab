%% switch-internals | Inside a Switch | From ingress to egress in microseconds.
== forwarding-methods | Store-and-forward, cut-through and fast lookups | 12
@goals
- Compare latency and error propagation of both forwarding methods
- Explain why lookups take constant time
- Distinguish CAM and TCAM
@terms
- Store-and-forward: receive the frame completely, check it, then send it on
- Cut-through: start sending as soon as the destination address has been read
- ASIC: chip built for one purpose, here for forwarding frames
- CAM: memory that is searched by content instead of by address
- TCAM: CAM with a third state “does not matter”, for prefixes and rules
@theory
### Wait or start at once?
**Store-and-forward** receives the complete frame, calculates the checksum and discards damaged frames. The delay grows with frame size: 1518 bytes at 1 Gbit/s take 12 µs, at 10 Gbit/s 1.2 µs.

**Cut-through** reads the first 14 bytes and already starts sending while the rest is still arriving. The delay is well below a microsecond, regardless of size. The price: a damaged frame has already been passed on when the checksum arrives at its end. It also works only if both ports have the same speed.

| | Store-and-forward | Cut-through |
|---|---|---|
| Damaged frames | are discarded | travel on to the receiver |
| Delay | depends on size | constant, very small |
| Different speeds | yes | no |
| Used in | offices, campus | trading, computing clusters |

In an office, 12 µs do not matter: opening a web page takes thousands of times longer.
### Thousands of addresses in one step
A program searches a list entry by entry. A switch must look up 1.5 million frames per second *per gigabit port*. For this it has specialised chips (**ASICs**) and **CAM** memory: you submit a MAC address, and all cells compare simultaneously. The answer comes after one step, whether 10 or 100,000 entries are stored.

For routes and access rules an exact match is not enough: “10.1.0.0/16” means that the last 16 bits do not matter. **TCAM** knows 0, 1 and *don’t care*. It is expensive and power-hungry, and therefore small. If you load more rules than fit in, the switch rejects them or, worse, processes them in the slow main processor.
@example 4,000 rules
A security team loads an access list with 4,000 lines onto an access switch. Afterwards everything on this switch is sluggish, and the CPU runs at 98 %. The TCAM had space for 1,500 entries. The rest is processed in software. The list is moved to the firewall, where it belongs, and the switch returns to 6 % CPU load.
@check
? Which method discards damaged frames?
+ Store-and-forward
- Cut-through :: It has already started sending when the checksum arrives.
- Both
- Neither, that is the job of TCP
= The checksum is at the end of the frame.
? Why can a CAM find an address in constant time?
+ All cells compare simultaneously
- The table is sorted alphabetically
- It only contains ten entries
- The CPU helps
= The search does not go through a list.
? What does TCAM offer in addition?
+ “Don’t care” bits, as needed for prefixes and access rules
- More storage at a lower price
- Encryption
- Longer MAC addresses
= Routes and rules match ranges, not single values.

== buffers-microbursts | Buffers and microbursts | 12
@goals
- Relate microbursts to drops on links that seem idle
- Explain head-of-line blocking
- Read the relevant counters
@terms
- Buffer: memory in which frames wait until the port is free
- Microburst: a very short overload, often under a millisecond
- Output drop: a frame discarded because the queue was full
- Head-of-line blocking: a waiting frame holds up others that could already go
@theory
### Averages lie
Monitoring shows 12 % load on a port, and nevertheless frames are dropped. How is this possible? The value is an average over five minutes. Ethernet has no 12 %: at any instant a port is sending at full speed or not at all. If ten servers answer *at the same moment*, 10 × 1 Gbit/s want to leave through one port with 1 Gbit/s. Nine tenths must wait in the **buffer**.

A calculation: a switch with 1.5 MB of buffer for the port. 9 Gbit/s surplus fill it in 1.5 MB × 8 / 9 Gbit/s ≈ 1.3 ms. After that, drops begin. In the five-minute average, 1.3 ms are invisible.
### Where it happens
- **Many to one**: several servers answer one client or one storage system.
- **Fast to slow**: 10 Gbit/s in, 1 Gbit/s out. Even a single transfer comes in bursts.
- **Uplinks**: 48 ports share one or two uplinks.

TCP reacts to drops by sending more slowly, and users feel this as jerky transfers. In voice and video, words are missing.
### Head-of-line blocking
If frames wait in *one* queue at the input, the first one may block all others: its output is busy, theirs are free, but they cannot overtake. Modern switches therefore keep a separate virtual queue for each output.
### Reading the counters
`show interfaces` shows *output drops*. A growing number with low average load means microbursts. Remedies: a faster uplink, link aggregation, spreading the load, separate queues for voice, or a switch with larger buffers. More buffer is not always better, because long queues mean long delays.
@example The backup at 1 a.m.
Every night at 1 o’clock video cameras lose images, although the uplink shows only 12 %. At 1 o’clock, 30 servers start their backup in the same second. The start is a single burst of requests and answers. The administrators distribute the start times over 20 minutes. The average load stays the same, but the drops disappear.
@check
? A port with 12 % average load drops frames. What is the most plausible explanation?
+ Short bursts overfill the buffer, and the average hides them
- The cable is too long
- 12 % is the maximum for Ethernet
- The MAC table is empty
= Within milliseconds the load is 100 %.
?input A 1.5 MB buffer (12 Mbit) is filled by a surplus of 6 Gbit/s. After how many milliseconds is it full?
+ 2
+ 2 ms
= 12 Mbit / 6000 Mbit/s = 0.002 s.
? Which measure helps against a burst caused by 30 simultaneous backups without new hardware?
+ Staggering the start times
- Longer cables
- Half duplex
- A smaller MTU
= The amount remains, the simultaneity disappears.

== challenge | Challenge: drops at 12 percent | 9
@text
```
SW-FLOOR3# show interfaces g0/48   (uplink)
  5 minute input rate  210 Mbit/s, output rate 118 Mbit/s
  Speed 1000 Mbit/s, full duplex
  0 input errors, 0 CRC
  Output queue: 0/40, total output drops: 184,223
  (one hour earlier: 171,010)
```
Behind the uplink are 46 PCs. In the same hour, users report interruptions in video calls. Large project files are saved to the server by several people at the same time.
@quiz
? What do the CRC errors tell you?
+ Cable and connectors are not the cause
- The cable must be replaced
- Autonegotiation has failed
- The port is half duplex
= 0 CRC errors and full duplex: layer 1 is fine.
?input How many frames were dropped in this hour?
+ 13213
+ 13,213
= 184,223 − 171,010.
? Why does the output queue show 0/40?
+ It is a snapshot; between bursts the queue is empty
- The queue is defective
- There are no drops
- The switch does not have a buffer
= Exactly one instant is displayed.
? Which two measures are sensible? Choose all that apply.
+ Prioritise voice and video in a queue of their own
+ Increase the capacity of the uplink, for instance to 10 Gbit/s or a bundle
- Set the uplink to half duplex
- Switch off the MAC table
= Protect what is sensitive, and widen the bottleneck.

%% mac-table-operations | MAC Table Operations | Learning, ageing, pinning.
== ageing-static | Ageing, static and sticky entries | 11
@goals
- Predict flooding after a change
- Decide when an address should be pinned
- Read an address table with entry types
@terms
- Ageing time: entries without traffic are deleted after it, usually 300 seconds
- Static entry: entered by hand, never expires
- Sticky entry: learned automatically and then written to the configuration
- Topology change: message that shortens the ageing time in all switches
@theory
### Forgetting is a function
A switch learns by the source address and deletes an entry after 300 seconds without traffic. If you plug a laptop into another port, there are two cases:

- The laptop **sends** something (it practically always does): the switch immediately relearns the address on the new port.
- The laptop is **silent**: frames to it go to the old port until the entry expires.

If the entry is missing, the switch *floods*. That is not an error, but it costs bandwidth, and the frames can be read at every port.
### When Spanning Tree changes something
If a link fails, the way to many devices changes in one fell swoop. 300 seconds would be too long. Therefore the switches report a **topology change**, and all of them shorten the ageing time (to 15 seconds) or delete entries immediately. As a consequence, a short wave of flooding goes through the network. If this happens constantly, look for the cause: usually PC ports that are not configured as edge ports, so every switched-on PC triggers a change.
### Pinning
| Type | Origin | Use |
|---|---|---|
| dynamic | learned | normal case |
| static | by hand | devices that hardly ever send, special systems |
| sticky | learned, then fixed | port security |

A fixed address is a promise: this device stays here. If it is moved, nobody will reach it until the entry is changed. So pin only what really stays in place, and document it.

::terminal net=lan dev=SW1 | Try: show mac address-table. First let two PCs talk to each other.
@example The silent sensor
A temperature sensor only answers when asked, once per hour. The switch has forgotten it by then, so every query is flooded through 14 switches. That alone does no harm. But 900 sensors are queried in the same second, and Wi-Fi in the hall falters each time. The solution: a VLAN of their own for the sensors; the flooding ends at its boundary.
@check
? A silent device is moved to another port. What happens to frames addressed to it?
+ They go to the old port until the entry expires
- They reach the new port immediately
- The switch asks by ARP
- They are sent to the router
= The switch relearns only when the device sends something.
? What does a topology change trigger in the switches?
+ They shorten the ageing time or delete entries, so flooding increases briefly
- They restart
- They delete the configuration
- They switch off all ports
= Old entries could point in the wrong direction.
? A server with a static MAC entry is moved to another switch port and is unreachable. Why?
+ The static entry still points to the old port
- Servers cannot be moved
- The ARP cache of the switch is full
- The IP address changed
= Static entries do not learn.

== overflow-and-tracing | Overflow and finding devices | 12
@goals
- Explain what a full table does to privacy and load
- Trace a device from switch to switch
- Distinguish an uplink from an access port in the table
@terms
- MAC flooding: an attacker fills the table with invented addresses
- Tracing: following a MAC address from switch to switch
- Uplink port: a port behind which many addresses are learned
@theory
### If the table is full
A table has space for perhaps 16,000 entries. A simple program generates 100,000 invented source addresses per minute. If the table is full, the switch cannot learn new addresses and **floods** all frames to them. The attacker then receives conversations that are none of their business, and the network slows down as if it had hubs.

Protection: limit the number of addresses per port (**port security**, later in this module). A PC needs one, a PC with a phone two or three.

It does not always require an attacker. A network with several thousand virtual machines in one large broadcast domain can fill small access switches quite legitimately.
### Where is this device?
You know the IP address 10.2.0.77 and want to know the socket:

1. **ARP** on the router: 10.2.0.77 → `02:00:5e:00:00:4d`
2. `show mac address-table address 02:00:5e:00:00:4d` on the core switch → port g0/3
3. Who is at g0/3? `show cdp neighbors` or `show lldp neighbors` → switch SW-B
4. The same query on SW-B → port g0/1 → next switch …
5. … until you come to a port with **only one** address and no neighbouring switch. The device is there.
### Reading ports
If 200 addresses have been learned on one port, a switch is behind it. If there is one, it is an end device. If there are five on an office port, somebody has connected a small switch or a virtualisation host. This simple count already reveals much about the network, even without a plan.
@example Seven minutes to the printer
A device with an unknown address sends spam. The search: router → MAC, core → g0/7, SW-3 → g0/2, SW-3B → fa0/19. According to the socket list, fa0/19 is the meeting room on the third floor. There stands a forgotten mini PC behind the screen. From the report until it was unplugged, seven minutes passed. Without `lldp` and a socket list it would have been an afternoon.
@check
? Which effect does a full MAC table have?
+ Frames to addresses not learned are flooded to all ports
- The switch turns itself off
- The addresses are stored on the router
- All VLANs merge
= The switch behaves like a hub for these addresses.
? Port g0/5 shows 180 learned addresses. What is behind it?
+ Another switch
- A single PC
- A defective cable
- A printer
= One end device normally has one address.
?order Put the steps for finding a device in order.
+ Determine the MAC address from the ARP table of the router
+ Look up the port on the core switch
+ Identify the neighbouring switch by LLDP or CDP
+ Repeat the query there
+ Find the port with only one address
= From the centre to the edge.

== challenge | Challenge: track a device through four switches | 11
@text
Wanted: the device 10.2.0.77.

```
R1#      show arp | include 10.2.0.77
         10.2.0.77   02:00:5e:00:00:4d   Vlan20

CORE#    mac 02:00:5e:00:00:4d → g0/3       lldp: g0/1 DIST-A, g0/2 DIST-B, g0/3 DIST-C
DIST-A#  mac 02:00:5e:00:00:4d → g0/24      lldp: g0/24 CORE, g0/1 ACC-1, g0/2 ACC-2
DIST-C#  mac 02:00:5e:00:00:4d → g0/6       lldp: g0/24 CORE, g0/5 ACC-7, g0/6 ACC-8
ACC-8#   mac 02:00:5e:00:00:4d → fa0/14     lldp: g0/1 DIST-C
ACC-8#   show mac address-table interface fa0/14
         02:00:5e:00:00:4d   02:00:5e:00:01:10   02:00:5e:00:01:11
```
@quiz
? Which path leads from the core to the device?
+ CORE → DIST-C → ACC-8 → fa0/14
- CORE → DIST-A → ACC-1
- CORE → DIST-C → ACC-7
- CORE → DIST-B
= Follow the port on each switch, and look up the neighbour.
? DIST-A also knows the address. Why on g0/24?
+ From its point of view the device lies behind the core
- The device is connected twice
- The table is outdated
- g0/24 is a PC port
= Every switch only knows the direction.
? What do the three addresses on fa0/14 suggest?
+ A small switch or a host with virtual machines is connected there
- The port is an uplink to the core
- The cable is defective
- A duplicate IP address
= LLDP shows no managed neighbour, so it is an unknown device.
? What do you check on site?
+ What is plugged into the socket belonging to ACC-8 fa0/14
- The core switch
- The DNS server
- The router’s power supply
= The search ends at the socket.

%% loops-storms | Loops and Broadcast Storms | How one cable stops a building.
== storm-anatomy | Anatomy of a storm | 12
@goals
- Calculate how fast a loop fills a link
- Explain why frames circle endlessly
- Describe the three damages caused by a loop
@terms
- Layer 2 loop: more than one active path between two switches
- Broadcast storm: broadcasts multiply until links and processors are saturated
- MAC flapping: an address is learned on alternating ports
@theory
### No way out
An IP packet has a TTL. **An Ethernet frame has none.** If two switches are connected by two paths, a broadcast circulates forever: SW1 sends it over both cables, SW2 receives it twice and sends each copy back over the other cable. With three or more switches in a mesh, the number of copies grows with every round.

How fast? One round trip through two switches takes about 20 µs. That is 50,000 rounds per second for a *single* broadcast. A gigabit link carries at most 1.49 million minimum-size frames per second. Thirty different broadcasts are enough to fill it, and a normal office produces more than that in one second. **From plugging in the cable to standstill takes less than a second.**
### Three damages at once
1. **Full links**: useful frames find no room.
2. **MAC flapping**: a frame from PC A arrives now on port 1, now on port 2. The switch relearns constantly, and frames to A go in the wrong direction. The log says `MACFLAP: Host … is flapping between port g0/1 and port g0/2`.
3. **Overloaded hosts**: each PC must process every broadcast. The CPU of switches rises to 100 %, and you may no longer be able to log on.

::flow net=redundant from=A to=B | The simulator shows a redundant network with Spanning Tree: one port is blocked.

Even unicast frames can circle if their destination is unknown and they are flooded.
@example A tidy colleague
During cleaning, someone finds a loose patch cable hanging from a switch in the conference room and “helpfully” plugs it into the free port beside it. Both ends are now in the same switch. Eight seconds later the phones in three buildings are dead. The storm runs through all switches, because they form one broadcast domain. The search takes two hours, the repair one second.
@check
? Why does a frame circle endlessly while an IP packet does not?
+ Ethernet has no counterpart to the TTL
- Frames are smaller
- Switches repair frames
- IP packets are encrypted
= Nothing counts the rounds.
? What does the message “host is flapping between port 1 and port 2” suggest?
+ A loop: the same sender appears in two directions
- A broken power supply
- A PC with two IP addresses
- A full hard disk
= Copies arrive over both paths.
?input A frame needs 20 µs for one round. How many rounds does it make per second?
+ 50000
+ 50,000
= 1 s / 20 µs.

== emergency-control | Emergency response and storm control | 12
@goals
- Find and cut a loop under pressure
- Set thresholds that do not harm normal traffic
- Prevent a recurrence
@terms
- Storm control: a port limits broadcasts to a set share
- Err-disabled: a port that was switched off by a protective function
- Out-of-band access: management access that does not depend on the disturbed network
@theory
### Recognising it
Typical: *everything* fails at the same time, all port LEDs flicker in unison, pings are partly answered and with huge delays, switches respond sluggishly. No single server or router fault looks like this.
### Acting in order
1. **Go to the core**, by console cable if the network no longer lets you in.
2. Look at the load or the LEDs: which *uplinks* carry the storm?
3. **Cut in halves**: disconnect one uplink. If the rest calms down, the loop is behind it. If not, reconnect it and take the next.
4. Continue in the affected part until only one switch remains.
5. Find the cable that closes the ring. Ask: “What was plugged in last?”

Do not pull all cables at once. You would stop the storm but lose the trace, and it would return when plugging in again.
### Storm control
A port can limit broadcasts to a share of its bandwidth:

```
interface g0/1
 storm-control broadcast level 1.00
 storm-control action shutdown
```

What is the right value? **Measure first.** Normal broadcast load on an access port is far below 0.1 %. With 1 % at 1 Gbit/s, 10 Mbit/s are still allowed: plenty for normal operation and harmless for the rest. On uplinks, set higher values and use a *trap* instead of a shutdown; otherwise the protection itself cuts off an entire floor.

Storm control limits damage. It does not remove the loop. Spanning Tree does that, together with edge port protection.
@example Halving saves time
20 access switches hang on a core; everything is at a standstill. The first administrator walks from switch to switch: about 5 minutes each. The second disconnects uplinks 1–10 on the core: silence. Reconnects 1–5: still silence. Five steps later the switch is found, after four minutes in total. It is the same idea as searching in a phone book.
@check
? The network is down, all LEDs flash in unison. What is your first measure?
+ At the core, disconnect uplinks step by step and observe when it becomes calm
- Restart all PCs
- Replace the DNS server
- Pull all cables in the building :: Then the trace is lost.
= Halving narrows down the location quickly.
? Why should storm control on uplinks not shut the port down immediately?
+ The protection would then disconnect all devices behind it
- Uplinks have no broadcasts
- Because uplinks are slower
- Because STP forbids it
= Here a limit with an alarm is better.
? How do you find a good threshold?
+ Measure the normal load and set the limit clearly above it
- Always 50 %
- Always 0 %
- Guess
= The threshold must tolerate everyday peaks.

== challenge | Challenge: stop the storm | 22
@lab storm-stop

%% stp-fundamentals | Spanning Tree Fundamentals | A tree out of a mesh.
== root-election | Root bridge election | 12
@goals
- Determine the root from bridge IDs
- Explain why the default setting gives a random root
- Read show spanning-tree
@terms
- Spanning Tree Protocol (STP): blocks redundant paths so that exactly one path remains
- BPDU: message exchanged by switches for this purpose
- Bridge ID: priority plus MAC address; the lowest one wins
- Root bridge: the switch from which all paths are calculated
@theory
### Redundancy without a ring
Two paths are good against failures and bad because of loops. **Spanning Tree** combines both: all cables remain plugged in, but the switches *block* individual ports until the rest forms a tree. If an active link fails, a blocked one is opened.

First a common reference point is needed: the **root bridge**. All switches send **BPDUs** with their **bridge ID**:

```
Bridge ID = priority (default 32768) + MAC address
```

The **lowest** ID wins. The priority is compared first, the MAC address only if priorities are equal. Priorities are set in steps of 4096: 0, 4096, 8192 … 61440. (In networks with a separate tree per VLAN, the VLAN number is added: 32768 + 10 = 32778.)
### The default is a lottery
If nobody sets a priority, all have 32768, and the lowest *MAC address* decides. Manufacturers assign addresses in ascending order, so this is often the **oldest** switch in the house. The whole traffic then possibly runs through a ten-year-old device in a storage room. Therefore set it deliberately:

- core switch 1: priority 4096 (root)
- core switch 2: priority 8192 (successor)
- all others: default

### Looking at it
::terminal net=redundant dev=SW2 | Enter: show spanning-tree. Which switch is the root, and which port leads to it?

The most important line is “root bridge”. If it says “this bridge is the root” on a switch in the cellar, you have found something to do.
@example Slow since the reconstruction
After a conversion, file transfers between two floors are limited to 100 Mbit/s, although all new switches have gigabit ports. The old switch from the archive was reconnected “for the time being”. It has the lowest MAC address, became root, and all traffic between the floors runs through its 100 Mbit/s ports. One command (`priority 4096` on the core), and the path is right.
@check
? Three switches: A priority 32768, MAC …:30; B priority 32768, MAC …:10; C priority 36864, MAC …:01. Who becomes root?
+ B
- A
- C :: Its MAC address is the lowest, but the priority is compared first.
- Nobody
= A and B have the lower priority; of these B has the lower MAC address.
? Why is an election without configured priorities risky?
+ The lowest MAC address decides, often the oldest switch
- The election then never ends
- All ports are blocked
- STP switches itself off
= Technically correct, but not sensible.
? Which value is a valid priority?
+ 8192
- 5000
- 1
- 70000
= Only multiples of 4096 up to 61440.

== roles-costs-states | Port roles, path cost and states | 14
@goals
- Calculate root, designated and blocked ports
- Apply the tie-break rules
- Explain why classic convergence takes up to 50 seconds
@terms
- Root port: on every non-root switch, the port with the cheapest path to the root
- Designated port: on every link, the port that is responsible for it
- Path cost: sum of the costs to the root; faster links cost less
- Convergence: time until the network has settled again after a change
@theory
### Three questions per network
1. **Who is root?** All its ports are *designated*.
2. **Root port**: which port of each other switch has the lowest cost to the root? Exactly one per switch.
3. **Designated port**: on each remaining link, whose side is nearer to the root? This side forwards. The opposite side is **blocked**, if it is not a root port.

Classic costs: 100 Mbit/s = 19, 1 Gbit/s = 4, 10 Gbit/s = 2. For faster links there is a newer scale with larger numbers; all switches must use the same one.
### Equal costs
In case of a tie, decide in this order: lower bridge ID of the *neighbour*, then the lower port priority and port number of the neighbour.
### Calculated
SW1 is root. SW1–SW2, SW1–SW3 and SW2–SW3, all cost 19.

- SW2: direct 19, via SW3 38 → root port towards SW1. SW3 likewise.
- Link SW2–SW3: both have cost 19. SW2 has the lower bridge ID → its port is designated, **SW3’s port is blocked**.

A check: *n* switches need exactly *n* − 1 active links. Here 3 links, 2 active, 1 blocked. ✓
### States and the 50 seconds
In the classic version (802.1D) a port does not go straight into operation:

| State | Duration | What happens |
|---|---|---|
| Blocking | up to 20 s | waits for BPDUs to be missing |
| Listening | 15 s | role is determined |
| Learning | 15 s | MAC addresses are learned |
| Forwarding | – | normal operation |

20 + 15 + 15 = **50 seconds** in the worst case. And a freshly plugged-in PC waits 30 seconds until it gets a connection; many DHCP clients have given up by then.
@example The morning DHCP failure
PCs show 169.254 addresses in the morning, and after a restart everything works. The switch ports go through listening and learning: 30 seconds. Windows asks for an address a few times during this period and then gives up. After setting the ports as edge ports (`portfast`), they forward immediately, and the fault never returns.
@check
? How many root ports does a non-root switch have?
+ Exactly one
- None
- One per link
- As many as there are VLANs :: Per tree it is one.
= The port with the cheapest path.
? Seven switches are connected by nine links. How many links are blocked?
+ 3
- 2
- 6
- 9
= 7 − 1 = 6 active, 9 − 6 = 3 blocked.
? A link has the cost of 4 on both sides, and both switches are equally far from the root. Whose port is blocked?
+ That of the switch with the higher bridge ID
- That of the switch with the lower bridge ID
- Both
- Neither
= The lower ID becomes designated.
@practice Read the tree | terminal net=redundant dev=SW3
Run `show spanning-tree` on SW3 and then switch to the other switches.
? Which port of SW3 is blocked?
+ fa0/3
- fa0/1
- fa0/2
- None
= The link SW2–SW3: SW2 has the lower bridge ID.
? What is SW1’s priority?
+ 4096
- 32768
- 0
- 8192
= That is why it is root.

== challenge | Challenge: compute five switches | 24
@lab stp-five

%% rstp-mst | Rapid and Multiple Spanning Tree | Faster, and for many VLANs.
== rstp | Rapid Spanning Tree | 12
@goals
- Follow RSTP’s handshake
- Configure access ports safely as edge ports
- Name the roles alternate and backup
@terms
- RSTP: Rapid Spanning Tree Protocol, 802.1w
- Alternate port: a ready replacement for the root port
- Edge port: a port to an end device that forwards at once, Cisco’s name: PortFast
- Proposal and agreement: question and consent between two switches
@theory
### Asking instead of waiting
Classic STP waits for timers because it does not know whether all others have finished. **RSTP** asks the neighbour directly:

1. A new link comes up. SW1: “I propose that my port be designated.” (*proposal*)
2. SW2 briefly blocks all its other non-edge ports, so no loop can arise.
3. SW2: “Agreed.” (*agreement*)
4. Both ports forward **immediately**. SW2 then conducts the same dialogue with the switches below.

Like a wave, this runs through the network in milliseconds per hop. The handshake requires a **point-to-point link**, thus full duplex. If a link runs at half duplex, RSTP falls back to the timers.
### The spare is ready
| Role | Meaning |
|---|---|
| Root, designated | as before |
| **Alternate** | second-best path to the root; takes over immediately if the root port fails |
| **Backup** | second port on the same segment, rare |

The states are reduced to three: *discarding*, *learning*, *forwarding*. Failure of a neighbour is noticed after three missing BPDUs, i.e. 6 seconds instead of 20, and immediately if the link goes down.
### Edge ports
A port to a PC can never form a loop, as long as a PC is really connected. As an **edge port** it forwards at once and triggers no topology change when it goes up or down.

```
interface range fa0/1-24
 spanning-tree portfast
 spanning-tree bpduguard enable
```

If you forget this, two things happen: PCs wait 30 seconds, and *every* PC switched on clears MAC tables all over the network. Never set it on ports to switches without protection by **BPDU guard**.
@example 30 seconds down to nothing
In a network with classic STP, an uplink is pulled for a test: 31 seconds without phones. After changing to rapid mode on all switches, the same test results in one lost ping. No hardware was purchased. The function had been in the devices for twelve years and was not switched on.
@check
? Why can RSTP put a link into operation so quickly?
+ Both neighbours agree directly instead of waiting for timers
- It has shorter cables
- It ignores loops
- It uses IP routing
= Proposal and agreement.
? What is an alternate port?
+ A blocked port that immediately replaces the root port if necessary
- A port for end devices
- A defective port
- The console port
= The second-best path is already known.
? Which port may be an edge port?
+ A port to a PC or printer
- An uplink to the core
- A port to a neighbouring switch
- Every port without exception
= There must be no switch behind it.

== mst | Many VLANs, few trees | 11
@goals
- Balance VLANs across uplinks
- Compare PVST+ with MST
- Name the conditions for a common MST region
@terms
- PVST+: a separate tree for every VLAN, Cisco’s procedure
- MST: Multiple Spanning Tree, 802.1s, several VLANs share one tree
- Instance: one tree within MST
- Region: switches with identical MST configuration
@theory
### One blocked cable for all
With *one* tree for all VLANs, every second uplink is permanently unused. That is a pity: half of the bandwidth paid for lies idle. If there are several trees, VLAN 10 can use the left and VLAN 20 the right uplink. If one fails, both use the remaining one.
### A tree per VLAN
**PVST+** (and its fast version Rapid PVST+) calculates a separate tree for each VLAN. For VLAN 10 core 1 is root, for VLAN 20 core 2. Easy to understand, but with 300 VLANs 300 trees are calculated and BPDUs are sent for each. Small switches support only 128.
### Several VLANs per tree
**MST** groups VLANs into **instances**. For two uplinks, two trees are enough, no matter how many VLANs there are:

```
spanning-tree mst configuration
 name CAMPUS
 revision 3
 instance 1 vlan 10,30,50
 instance 2 vlan 20,40,60
```

Switches only form a common **region** if *name, revision and mapping* match exactly. A single forgotten VLAN on one switch puts it in a region of its own; it then sees all others as one large switch, and load sharing no longer works at this point. This is the most frequent MST fault. Therefore: assign all VLANs from 1 to 4094 to instances from the beginning, then you never have to change the mapping again.
### Which one?
| Situation | Choice |
|---|---|
| Few VLANs, one manufacturer | Rapid PVST+ |
| Many VLANs or different manufacturers | MST |
| No redundant paths on layer 2 | RSTP as a safeguard |
@example 200 VLANs, 200 trees
A computer centre with 200 VLANs notices high CPU load in its access switches after every failure. For each link that goes down, 200 trees are recalculated. After the conversion to MST with two instances there are only two. Both uplinks are used, and the CPU load stays unremarkable.
@check
? What is the purpose of having different roots for different VLANs?
+ Both uplinks are used
- More broadcasts
- Fewer MAC addresses
- Encryption of VLANs
= One link is blocked per tree, but not the same one.
? Which values must match for a common MST region? Choose all that apply.
+ Name
+ Revision number
+ Mapping of VLANs to instances
- The switches’ IP addresses
= A single difference leads to separate regions.
? 300 VLANs, two uplinks, switches from three manufacturers. Which procedure?
+ MST with two instances
- PVST+ with 300 trees
- No Spanning Tree
- Classic STP with one tree
= Two trees are enough for two paths, and MST is an open standard.

== challenge | Challenge: from 30 seconds to under one | 10
@text
A company runs classic STP (802.1D) on 14 switches. Findings:

- If an uplink fails, phones are silent for about 30 seconds.
- PCs receive no DHCP address after a cold start.
- The logs contain about 900 topology changes per day, mostly between 8 and 9 a.m.
- One uplink (SW-9) runs at half duplex because one side is fixed manually.
- Root is SW-12, a switch in a store room, with the default priority.
@quiz
?match Which measure solves which finding?
+ 30 seconds of silence after a failure -> Rapid mode on all switches
+ No DHCP address after a cold start -> Edge ports on PC ports
+ SW-9 converges slowly despite RSTP -> Correct autonegotiation, full duplex
+ Traffic runs through the store room -> Set the priority on the core
= Four causes, four measures.
? What causes the 900 topology changes in the morning?
+ PCs being switched on at ports that are not edge ports
- A storm every morning
- The DHCP server
- The change from half to full duplex
= Each link state change counts as a topology change.
? With which measure do you begin?
+ Setting the root deliberately, because all paths depend on it
- Replacing SW-12
- Edge ports on the uplinks
- Switching off STP
= First the reference point, then speed.
? What must accompany edge ports?
+ BPDU guard
- Storm control at 100 %
- A static MAC address for each PC
- A second DHCP server
= If someone connects a switch, the port shuts down.

%% stp-protection | Protecting Spanning Tree | Keep the root where it belongs.
== bpdu-root-loop-guard | BPDU guard, root guard, loop guard | 13
@goals
- Choose the right guard for every port
- Explain the danger of BPDU filter
- Place each function in a topology
@terms
- BPDU guard: shuts a port down as soon as a BPDU arrives
- BPDU filter: suppresses BPDUs, and thereby loop protection
- Root guard: blocks a port if a better root appears behind it
- Loop guard: keeps a port blocked if BPDUs suddenly stop
@theory
### STP trusts everyone
Any device that sends BPDUs takes part in the election. An old switch with priority 4096, or a laptop with suitable software, can become root and pull the traffic through itself. There are four functions, one of which is dangerous:

| Function | Where | Reaction |
|---|---|---|
| **BPDU guard** | access ports | port is switched off (err-disabled) |
| **Root guard** | core/distribution ports towards access switches | port is blocked while a better BPDU arrives |
| **Loop guard** | root and alternate ports | port stays blocked if BPDUs stop |
| **BPDU filter** | practically nowhere | ignores BPDUs |
### BPDU guard: nobody here should be a switch
A PC does not send BPDUs. If one arrives at an access port, somebody has connected a switch. The port shuts down, and only this one socket is affected. Afterwards you clarify the reason and reactivate it, or have it reactivated automatically after some minutes.
### BPDU filter: the false friend
The name sounds similar, but the effect is the opposite: BPDUs are neither sent nor evaluated on this port. If a loop arises there, STP **does not see it**. Some people use it to “get rid of annoying err-disabled ports”. They remove the smoke detector because it beeps.
### Loop guard: silence is suspicious
In a fibre link, one of the two strands breaks. SW2 sends, but receives nothing. Its blocked port no longer hears BPDUs, concludes that the path is free, and opens: loop. **Loop guard** says instead: whoever has received BPDUs so far and suddenly hears none stays blocked. **UDLD** complements this by checking whether a link works in both directions.
@example Smoke detector removed
A technician connects a mini switch in a meeting room; the port goes to err-disabled. After the third call they replace BPDU guard with BPDU filter: “now it is quiet”. Three months later someone connects both ends of a cable to the mini switch and the wall socket beside it. The storm paralyses the building for 50 minutes, since STP was blind on both ports.
@check
? Which function belongs on a port to a PC?
+ BPDU guard
- BPDU filter
- Root guard
- Loop guard
= There no switch is expected.
? Why is BPDU filter dangerous?
+ The port ignores the messages by which loops would be detected
- It uses a lot of CPU
- It shuts the port down
- It encrypts BPDUs
= STP becomes blind at this point.
? A fibre works in one direction only. Which function prevents a blocked port from opening?
+ Loop guard
- BPDU guard
- Edge port
- Port security
= Missing BPDUs are treated as a fault, not as an all-clear.

== root-placement | Placing the root deliberately | 11
@goals
- Align layer 2 root and layer 3 gateway
- Choose primary and secondary root
- Predict detours caused by a misplaced root
@terms
- Primary and secondary root: planned root and planned successor
- Suboptimal path: a detour through additional switches
@theory
### Where does the traffic go?
In the office, most traffic does not go from PC to PC, but to the **gateway**: to servers and the Internet. Therefore the root bridge belongs where the gateway is. Then the tree’s paths lead directly to it.

If core 1 is the gateway but core 2 is root, the frames travel: access → core 2 → core 1. An unnecessary hop, and the link between the two cores becomes a bottleneck.

With redundant gateways (HSRP, VRRP) the following applies per VLAN:

| VLAN | Root | Active gateway | Secondary for both |
|---|---|---|---|
| 10, 30 | core 1 | core 1 | core 2 |
| 20, 40 | core 2 | core 2 | core 1 |

If you change one of them, change the other as well. That is a typical oversight during maintenance: the gateway was moved, the root was not.
### Setting the values
```
core1(config)# spanning-tree vlan 10,30 priority 4096
core1(config)# spanning-tree vlan 20,40 priority 8192
core2(config)# spanning-tree vlan 20,40 priority 4096
core2(config)# spanning-tree vlan 10,30 priority 8192
```

Why not 0? Then there would be no lower value in reserve. If one day you need to put a new core switch in front, 0 is still free. In addition, activate **root guard** on the ports to the access switches: even if somebody sets priority 0 there, the root stays put.
### Checking
After every change, look at all switches: who is root, does the root port point in the expected direction, and is the *planned* port blocked? Draw the active paths in the plan, not just the cables.
@example The detour through the store room
Ping times between two offices on the same floor are 0.4 ms instead of 0.1 ms, and transfers falter at noon. `show spanning-tree` names the switch in the store room as root. The path between both offices leads via three switches, over the 1-gigabit link into the store room. After setting the priorities on the two core switches, it leads across the 10-gigabit backbone.
@check
? Where should the root bridge be for a VLAN?
+ On the switch that is also the active gateway of this VLAN
- On the oldest switch
- On the switch with the most free ports
- On an access switch
= Most traffic goes to the gateway.
? Why do you set 4096 rather than 0?
+ To keep a lower value in reserve
- 0 is not allowed :: It is a valid priority.
- 0 switches STP off
- 4096 is faster
= A later replacement can thus take over without touching the old one.
? The gateway for VLAN 20 is moved to core 2, the root remains on core 1. What is the consequence?
+ Frames take a detour via core 1 and the link between the cores
- VLAN 20 no longer works
- A loop arises
- STP moves the root by itself
= Both settings belong together.

== challenge | Challenge: an old switch wants to be root | 11
@text
Topology: CORE1 (priority 4096, gateway), CORE2 (8192), access switches ACC1–ACC6 (32768), each with an uplink to both cores. A technician brings an old switch from the training room, priority **0**, and connects it to a wall socket on ACC3 (port fa0/17, no protection active).
@quiz
? What happens?
+ The old switch becomes root of the entire network
- Nothing, because CORE1 was first
- Only ACC3 is affected
- The old switch switches itself off
= The lowest bridge ID always wins, at any time.
? Which consequence do the users feel?
+ A short interruption and then paths through ACC3 and its access port
- All PCs get new IP addresses
- Wi-Fi becomes faster
- None at all
= The tree is aligned with the new root.
? Which function on ACC3 fa0/17 would have prevented it?
+ BPDU guard
- BPDU filter
- A longer cable
- Storm control
= The first BPDU would have switched the port off.
? And which function on the cores protects even if ACC3 has been forgotten?
+ Root guard on the ports to the access switches
- Loop guard on the access ports
- Edge ports on the uplinks
- DHCP snooping
= Better BPDUs from below are not accepted.
? With both protections active, someone connects the switch again. Extent of the fault?
+ One switched-off wall socket
- The entire building
- All devices on ACC3
- CORE1 restarts
= The damage remains where it was caused.

%% link-aggregation | Link Aggregation | Many cables, one link.
== lacp-and-hashing | Bundles, LACP and load distribution | 13
@goals
- Bring up a bundle and read its state
- Predict why a single flow stays on one member
- Choose a suitable hash
@terms
- Link aggregation: several physical links act as one logical link
- LACP: Link Aggregation Control Protocol, 802.3ad, negotiates the bundle
- Hash: calculation that assigns each conversation to a link
- Active / passive: LACP begins by itself / only answers
@theory
### Four cables, one link
Spanning Tree would block three of four parallel cables. **Link aggregation** (EtherChannel, port channel, bond, LAG) combines them into *one* logical port. STP sees only one link, and all four carry traffic. If one fails, the rest continue without recalculation.

Conditions: same speed, same duplex, same VLAN settings on all members.
### Negotiating
**LACP** checks whether both sides mean the same bundle:

| Side A | Side B | Bundle? |
|---|---|---|
| active | active | yes |
| active | passive | yes |
| passive | passive | **no**, both wait |
| on (without LACP) | active | **no** |
| on | on | yes, but unchecked |

Avoid *on*: if only one side is configured as a bundle, a loop can arise, without any warning.

`show etherchannel summary` shows letters: **P** = in the bundle, **I** = stand-alone, **s** = suspended, **D** = down. The goal is `Po1(SU)` with all ports `(P)`.
### 4 × 1 is not 4
Frames of one conversation must not overtake each other. Therefore a **hash** over addresses (and ports) decides which link a conversation uses. All frames of the same conversation take the *same* link.

So a single file transfer reaches at most 1 Gbit/s, even with four cables. 40 users together may come close to 4 Gbit/s. If you hash only by MAC address and all traffic goes to one router, everything lands on *one* cable. Choose a hash with IP addresses and ports: `port-channel load-balance src-dst-ip-port`.
@example Four cables, no more speed
A server is connected with 4 × 1 Gbit/s. The nightly backup to a single storage system still runs at 940 Mbit/s. The bundle is healthy, all four ports show (P). A single transfer is one conversation. After the backup software is set to eight parallel streams, 2.9 Gbit/s are reached. Not 4, because the hash distributes unevenly.
@check
? Both sides are set to “passive”. What happens?
+ No bundle is formed, since nobody begins
- The bundle forms after 50 seconds
- A loop arises immediately
- The bundle is twice as fast
= At least one side must be active.
? Four links with 1 Gbit/s each, one single file transfer. Maximum speed?
+ about 1 Gbit/s
- 4 Gbit/s :: One conversation stays on one link.
- 250 Mbit/s
- 2 Gbit/s
= The hash assigns the whole conversation to one link.
? Why is the static mode “on” risky?
+ Errors at the other end are not noticed and can lead to a loop
- It uses more power
- It only allows two links
- It requires IPv6
= LACP checks the opposite side, “on” does not.

== mlag | Bundles across two switches | 11
@goals
- Explain multi-chassis aggregation
- Compare it with redundancy by Spanning Tree
- Name the typical risk: a split pair
@terms
- MLAG: Multi-Chassis Link Aggregation, a bundle ends at two switches (vPC, VSX and others)
- Peer link: connection between the two switches of the pair
- Split brain: both switches believe they are alone
@theory
### The remaining weak point
A bundle protects against a broken cable, but not against the failure of the switch at its end. Two uplinks to *two* core switches would be better. But a normal bundle cannot be divided between two devices, and Spanning Tree would block one uplink.

**MLAG** solves this: two core switches coordinate and pretend to be **one** LACP partner. The access switch or server sees an ordinary bundle and notices nothing.

| | STP redundancy | MLAG |
|---|---|---|
| Usable uplinks | one (per VLAN) | both |
| Switchover | RSTP: under 1 s to several seconds | immediately, only the hash changes |
| Device failure | covered | covered |
| Complexity | low, standard | higher, manufacturer-specific |
### What lies between them
The pair needs a **peer link** to exchange MAC tables and carry traffic. In addition there should be a *second, independent* path on which each checks whether the other is still alive (keepalive).

Why? If only the peer link fails, both switches are still running, but no longer coordinated: **split brain**. Both would forward, tables would drift apart. Thanks to the second path, they recognise that the partner is alive, and the subordinate switch turns off its bundle ports. Without this path, neither knows. So never put peer link and keepalive in the same cable duct.
### Still use STP
MLAG does not make Spanning Tree superfluous. It remains switched on as a safeguard against wrong cabling. It should just no longer have to block anything in normal operation.
@example Update at noon
Two core switches with MLAG serve 30 access switches. A security update has to be installed. The administrator takes the second switch out of the pair, updates it, takes it back and repeats this with the first. Users notice nothing, all bundles continue on the other half. With only one core switch, the same update would have required a night.
@check
? What does an access switch see that is connected to an MLAG pair?
+ One ordinary bundle to one partner
- Two separate uplinks of which one is blocked
- A router
- A hub
= The pair poses as one device.
? What is the danger if only the peer link fails?
+ Both switches work on uncoordinated
- Both switches switch themselves off
- The access switches lose their configuration
- The cables overheat
= Hence the second, independent keepalive path.
? Why does STP remain active despite MLAG?
+ As protection against wrongly plugged cables
- It is not possible to deactivate it
- It increases the bandwidth
- Because LACP requires it
= It is a safety net without a role in normal operation.

== challenge | Challenge: only one of four carries traffic | 10
@text
```
SW-A# show etherchannel summary
Po1(SU)   LACP   Gi0/1(P)  Gi0/2(s)  Gi0/3(s)  Gi0/4(D)

SW-A                         SW-B
Gi0/1  1000/full trunk 10,20   Gi0/1  1000/full trunk 10,20
Gi0/2  1000/full trunk 10      Gi0/2  1000/full trunk 10,20
Gi0/3   100/full trunk 10,20   Gi0/3  auto      trunk 10,20
Gi0/4  no link                 Gi0/4  administratively down
load-balance: src-mac          all traffic comes from one router
```
@quiz
?match Assign cause and link.
+ Gi0/2 -> Different VLANs on the trunk
+ Gi0/3 -> Different speed
+ Gi0/4 -> Port switched off on the other side
= Members of a bundle must be identical and active.
? After the repair all four show (P), but only one carries traffic. Why?
+ The hash uses the source MAC address, and everything comes from one router
- Three cables are broken
- LACP uses only one link as a rule
- STP blocks three of them
= The same input gives the same result.
? What do you change?
+ Hash by IP addresses and ports
- Hash by destination MAC only
- Set the bundle to “on”
- Speed to 100 Mbit/s
= There are many different IP and port combinations.
? What speed does a single download achieve afterwards at most?
+ 1 Gbit/s
- 4 Gbit/s
- 400 Mbit/s
- 2 Gbit/s
= One conversation, one link.

%% port-security | Securing Access Ports | The socket in the lobby.
== port-security-modes | Port security | 11
@goals
- Limit the number of addresses on a port
- Choose between protect, restrict and shutdown
- Judge what port security can and cannot do
@terms
- Port security: limits which or how many MAC addresses are allowed on a port
- Violation mode: reaction to a forbidden address
- Sticky learning: the first address is stored permanently
@theory
### Who may plug in here?
Every wall socket in the lobby is an entrance. **Port security** restricts it:

```
interface fa0/5
 switchport mode access
 switchport port-security
 switchport port-security maximum 2
 switchport port-security mac-address sticky
 switchport port-security violation restrict
```

At most two addresses, for example PC and phone. The first ones are remembered (*sticky*).
### Three reactions
| Mode | Foreign frames | Known devices | Message | Use |
|---|---|---|---|---|
| protect | discarded | continue to work | none | hardly ever: nobody notices |
| **restrict** | discarded | continue to work | yes, counter rises | offices |
| **shutdown** | port off | also cut off | yes | public areas |

*shutdown* is the default. It is the strictest and generates the most calls: an employee connects a second laptop, and their phone is dead too.
### What it is good for
- **MAC flooding** is prevented completely: nobody can bring in 100,000 addresses.
- **Mini switches** on the desk are noticed.
- **Moving devices** without permission is noticed.

### What it is not
A MAC address is not an identity card. Anyone who reads the label on the printer can set its address on their laptop and gets in. Port security keeps order and prevents accidents; it does not stop a determined intruder. For real checks of who is connecting, you need **802.1X**.

In an environment where people change desks daily, sticky addresses only create work. There you limit the *number* and check the identity by 802.1X.
@example Sticky and flexible desks
A company introduces free choice of desk and leaves sticky port security with shutdown switched on. On the first Monday, 60 of 200 ports are off by 9 a.m. The help desk works through until the afternoon. The sticky addresses are removed, a maximum of 3 with *restrict* remains, and 802.1X takes over the identity check.
@check
? Which mode discards foreign frames, reports it and leaves known devices working?
+ restrict
- protect :: It does not report anything.
- shutdown
- sticky
= Restrict is the usual middle way.
? Which attack does a maximum number of addresses prevent reliably?
+ MAC flooding
- Imitating the printer’s MAC address
- Listening in on Wi-Fi
- A DNS attack
= The table can no longer be filled from one port.
? Why is port security not real authentication?
+ MAC addresses can be changed freely
- Switches forget addresses
- It works only with IPv6
- It is only available on routers
= Whoever knows the address can use it.

== snooping-dai-dot1x | DHCP snooping, ARP inspection and 802.1X | 14
@goals
- Explain how two protections use one binding table
- Describe supplicant, authenticator and server
- Decide which ports are trusted
@terms
- DHCP snooping: the switch checks DHCP messages and notes who received which address
- Binding table: MAC address, IP address, VLAN and port
- Dynamic ARP Inspection (DAI): checks ARP messages against the binding table
- 802.1X: login at the port before any traffic is allowed
@theory
### Snooping: who may distribute addresses?
Switch ports are **untrusted** by default. DHCP *offers* and *acknowledgements* are only permitted on **trusted** ports, i.e. towards the real server. A home router plugged into a wall socket can ask, but not answer.

In passing, the switch notes every lease:

```
MAC                IP           VLAN  Port
02:00:5e:00:00:0a  10.1.10.50   10    fa0/5
```
### Inspection: does the claim match?
With **ARP spoofing**, a device claims “10.1.10.1 is me”. **DAI** compares every ARP message with the binding table. The claim does not match → discarded. *IP source guard* does the same for ordinary packets.

The order matters: without snooping there is no table. If you switch on DAI first, *all* ARP messages are discarded, and the VLAN is dead. Devices with static addresses do not appear in the table; they need a manual entry.
### 802.1X: who are you at all?
::seq id=dot1x | Follow a login and then switch to rejected credentials.

| Role | Who | Task |
|---|---|---|
| Supplicant | laptop | proves its identity |
| Authenticator | switch | opens or closes the port, passes messages on |
| Authentication server | RADIUS | decides, and can assign a VLAN |

Before login, the port lets only login messages (EAPOL) through. Devices that cannot do 802.1X, such as printers, are let in by their MAC address (**MAB**), but then into a VLAN with tight rules, as this address can be forged.
@example Order of activation
An administrator activates `ip arp inspection vlan 10` on Monday morning. Thirty seconds later nobody in VLAN 10 can reach the gateway. The binding table is empty, since snooping was never activated. The right order: switch on snooping, set the uplink as trusted, wait one lease period until the table is filled, enter static devices, and only then switch on inspection.
@check
? Which port is “trusted” in DHCP snooping?
+ The port towards the real DHCP server, usually the uplink
- All PC ports
- The port with the most traffic
- None
= Only there may answers come from.
? Against what does Dynamic ARP Inspection check?
+ The binding table from DHCP snooping
- The routing table
- The DNS server
- The switch’s ARP cache
= Without snooping there is nothing to compare with.
?match Assign the 802.1X roles.
+ Laptop -> Supplicant
+ Switch -> Authenticator
+ RADIUS -> Authentication server
= The switch passes on, the server decides.
? A printer does not support 802.1X. What is the usual solution?
+ Admission by MAC address into a restricted VLAN
- Leave its port completely open
- Remove the printer
- Give it the RADIUS password of an employee
= Because MAC addresses can be forged, this VLAN may do only what is necessary.

== challenge | Challenge: five attacks, five countermeasures | 10
@text
During a security test, the testers try five things at a wall socket:

1. They send frames with 50,000 invented source addresses.
2. They connect a home router that distributes addresses.
3. They claim by ARP to be the gateway.
4. They connect a switch with STP priority 0.
5. They connect a private laptop and surf in the staff network.
@quiz
?match Assign the most suitable countermeasure.
+ 50,000 source addresses -> Port security with a maximum
+ Foreign DHCP server -> DHCP snooping
+ Forged gateway by ARP -> Dynamic ARP Inspection
+ Switch with priority 0 -> BPDU guard
+ Private laptop in the staff network -> 802.1X
= One function per attack, all on the access switch.
? Which two of them depend on each other?
+ ARP inspection needs the table from DHCP snooping
- BPDU guard needs 802.1X
- Port security needs DNS
- DHCP snooping needs BPDU guard
= First snooping, then inspection.
? After activation, the server with the static address 10.1.10.5 is unreachable. Why?
+ It has no entry in the binding table, so its ARP replies are discarded
- Its cable was pulled
- Port security has deleted the IP address
- 802.1X blocks servers on principle
= It needs a manual entry, or its port must be trusted.
? How do you test the result properly?
+ Repeat all five attempts and check message and effect of each
- Read the configuration once
- Wait for an attack
- Restart the switch
= A protection counts only when it has been seen to work.

%% switch-management | Operating Switches | Daily work with many devices.
== stacking-mirroring | Stacks and port mirroring | 12
@goals
- Weigh the simplicity of a stack against a shared failure domain
- Set up a capture without losing packets
- Name legal limits of capturing
@terms
- Stack: several switches act as one device with one configuration
- Shared failure domain: devices affected by the same fault at once
- Port mirroring (SPAN): the switch copies the traffic of one port to another
- TAP: device that passively copies the signal on a link
@theory
### Eight devices, one address
A **stack** connects up to eight or so switches with special cables. They have one configuration, one management address and one MAC table. Port 2/0/14 means: device 2, port 14. Bundles can be spread across several members, so an uplink survives the failure of one.

The price: **one** operating system. A software error affects all members, and during an update everything often restarts together: five to ten minutes without a network for the whole floor.

| | Stack | MLAG pair |
|---|---|---|
| Configuration | once | twice, kept in sync |
| Software error | hits all | hits one |
| Update without interruption | rarely | yes |
| Place | access layer | core, data centre |
### Watching without disturbing
In a switched network, a capturing PC sees only its own traffic and broadcasts. A **mirror port** supplies copies:

```
monitor session 1 source interface g0/5 both
monitor session 1 destination interface g0/24
```

Three traps:

1. **Too much**: a gigabit port in full duplex carries up to 2 Gbit/s (both directions). A gigabit mirror port loses the rest, *without a message*. The capture then shows gaps that do not exist in reality.
2. **Mirroring has low priority.** Under load, the switch drops copies first.
3. **Damaged frames** are not copied. Those looking for cable faults need the counters or a **TAP**.

The destination port no longer works as a normal port during this. And afterwards: switch off the session.
### Allowed?
Captures contain personal data. Capture only with a mandate, only what is necessary, and delete it afterwards. In many countries, listening in without authorisation is a criminal offence, even for administrators.
@example Losses that do not exist
A capture on a mirror port shows hundreds of missing segments. The provider is accused. But the receiver never asked for retransmission: its TCP confirms all bytes. The segments were only missing in the *copy*. The mirrored link had 1.3 Gbit/s in both directions together, the mirror port 1 Gbit/s.
@check
? What is the main disadvantage of a stack?
+ One software error or update affects all members at the same time
- It needs one IP address per device
- It has fewer ports than single switches
- It does not support VLANs
= Simplicity and common failure go together.
? A capture shows missing segments, but the receiver confirms everything. Conclusion?
+ The mirror port lost copies
- The Internet is broken
- TCP does not work
- The receiver is lying
= The gap is in the copy, not on the network.
? You are looking for damaged frames. What do you use?
+ Interface counters or a TAP
- A mirror port :: Damaged frames are not copied.
- DNS
- A stack
= Switches discard defective frames before copying.

== firmware-lifecycle | Firmware and configuration | 11
@goals
- Plan an upgrade with a way back
- Handle running and saved configuration correctly
- Keep configurations versioned
@terms
- Running configuration: active now, lost after a restart
- Startup configuration: saved, loaded at the next start
- Rollback: return to the last working state
- Release notes: list of changes, known errors and requirements
@theory
### Two configurations
A change takes effect immediately in the *running-config*. Only `copy running-config startup-config` saves it. If you forget this, the network works for 400 days until a power cut: then the switch starts with last year’s configuration. A nightly comparison of both finds such cases.

Conversely, not saving is useful during risky changes: `reload in 10` before the change. If you lock yourself out, the switch restarts after ten minutes with the old configuration. If everything goes well, `reload cancel`.
### Backup and versions
Every night a tool fetches all configurations and stores them in version control. This gives three things: a restore after a defect, an answer to “what was changed on Tuesday?”, and a comparison of actual and target state. Configurations contain passwords: restrict access accordingly.
### Upgrading
1. **Why?** Close a security gap, correct an error, obtain a function. “New” is not a reason in itself.
2. **Read the release notes**: known errors, memory, permitted intermediate versions.
3. **Test** on one device, ideally in a laboratory.
4. **Back up** the configuration and the *old* software image.
5. **Order**: first an unimportant switch, then access, last the core. In redundant pairs, one after the other.
6. **Check** after each device: uplinks, neighbours, STP root, MAC table, sample connections.
7. **Rollback criterion** decided in advance: “If phones have not registered after 15 minutes, we go back.”

Between the first device and the rest, a few days should pass. Many errors only show up after hours of operation.
@example Locked out at 11 p.m.
From home, an administrator changes the VLAN of the management interface and loses the connection. Drive to the office: 50 minutes. The colleague always enters `reload in 10` before such changes. When the same thing happens to them, they wait ten minutes, the switch comes back with the saved configuration, and they try again with the right order.
@check
? A change works for months and is gone after a power cut. What was forgotten?
+ Saving the running configuration
- Setting the clock
- Restarting the PCs
- An IP address
= Only the startup configuration survives a restart.
? What is the use of “reload in 10” before a risky change?
+ If you lock yourself out, the switch returns to the saved state by itself
- The change runs faster
- It saves the configuration
- It upgrades the software
= Provided the change has not been saved yet.
?order Put the upgrade of a redundant network in order.
+ Read the release notes
+ Test on one device
+ Back up configuration and old image
+ Upgrade access switches
+ Upgrade the core switches one after another
= From the harmless to the important.

== challenge | Challenge: upgrade a redundant pair | 10
@text
CORE1 (STP root, active gateway) and CORE2 (secondary) serve 12 access switches, each with one uplink to both. The upgrade takes 8 minutes per device including the restart. Users must not notice more than a brief flicker.
@quiz
?order Put the steps in order.
+ Back up configurations and images, define the rollback criterion
+ Upgrade CORE2 while CORE1 carries everything
+ Check CORE2: uplinks, STP, neighbours, gateway standby
+ Move root and gateway to CORE2 in a controlled way
+ Upgrade CORE1
+ Check CORE1 and move root and gateway back
= First the passive device, then swap.
? Why move the roles deliberately before restarting CORE1, instead of simply restarting it?
+ A controlled change takes a moment, a failure has to be detected first
- Because CORE1 would otherwise be deleted
- To save electricity
- Because CORE2 cannot take over by itself
= Failure detection costs seconds.
? After the upgrade, CORE2 shows only 11 of 12 uplinks. What do you do?
+ Stop and clarify before touching CORE1
- Continue, 11 are enough :: One access switch would lose all connections when CORE1 restarts.
- Restart CORE1 to compare
- Remove the 12th access switch
= Never give up redundancy that you have not verified.
? What do you wait for before upgrading the same software in other buildings?
+ Some days of stable operation
- The next power cut
- Nothing
- A new software version
= Some errors only appear after hours or days.

%% switching-design | Campus Switching Design | Layer 2 as small as possible.
== ending-layer-two | Where to end layer 2 | 12
@goals
- Compare routed access with switched access
- Argue for small broadcast domains
- Use all uplinks without blocking
@terms
- Switched access: uplinks are trunks, the gateway is in the distribution layer
- Routed access: the access switch itself routes, uplinks are layer 3 links
- ECMP: Equal-Cost Multi-Path, several equal routes are used simultaneously
@theory
### The bigger, the more fragile
A VLAN across the whole campus is convenient: every device works everywhere. But then *one* loop or *one* storm affects the entire campus, and Spanning Tree must hold everything together. Hence the guiding principle: **layer 2 as small as possible, layer 3 as early as possible.**
### Two designs
**Switched access.** Access switches connect their VLANs via trunks to a pair of distribution switches; the gateway is there. VLANs can span several access switches. Redundancy by RSTP or MLAG.

**Routed access.** Each access switch is itself the gateway for its VLANs. Uplinks are routed links; a routing protocol (usually OSPF) finds the paths. There is no VLAN beyond the switch, so there can be no loop between switches.

| | Switched access | Routed access |
|---|---|---|
| Uplinks used | one per VLAN, or both with MLAG | both, by ECMP |
| Reaction to failure | RSTP: up to seconds | routing: well under a second |
| VLAN across several switches | yes | no |
| Requirement | simple switches | layer 3 switches, more expensive licence |
| Typical fault | loop, wrong root | missing route |
### Do we need large VLANs?
The usual objection: “Our Wi-Fi users have to keep their address when walking.” In Wi-Fi a controller solves this, whatever the cables do. Real requirements for large VLANs are old applications that search by broadcast, and moving virtual machines in the data centre. For the latter there is VXLAN: layer 2 as an overlay on a routed network.
### Safe middle way
If switched access is necessary: a VLAN *only on one* access switch, distribution pair with MLAG, root and gateway in the same place, all protective functions on. Then STP has nothing to block, and a fault stays small.
@example The campus as one VLAN
A university of applied sciences has the staff VLAN in all 26 buildings. Twice a year a loop stops everything. After the conversion each building has its own subnets and routed uplinks. When someone in building 12 connects two sockets with each other, a floor in building 12 is disturbed. The other 25 only learn of it from the maintenance report.
@check
? What is the most important advantage of routed access?
+ Loops and storms cannot spread beyond one access switch
- VLANs reach across the entire campus
- It needs no IP addresses
- Cheaper switches
= Layer 2 ends at the access switch.
? What allows routed access to use both uplinks?
+ ECMP, several equal routes at the same time
- Spanning Tree
- Half duplex
- Port mirroring
= Routing does not have to block anything.
? Which argument really favours a VLAN across several switches?
+ An old application that finds its partners only by broadcast
- “It has always been like that”
- Wi-Fi roaming :: The controller handles this independently of the cabling.
- Larger numbers look better
= Real requirements justify exceptions.

== failure-analysis | Failure analysis | 11
@goals
- Predict the impact of each component failing
- Find single points of failure
- Quantify an improvement
@terms
- Single point of failure: a component whose failure stops everything behind it
- Blast radius: number of devices affected by a fault
- Daisy chain: switches connected one behind the other
@theory
### Asking systematically
Take the plan and cross out each component in turn: every switch, every cable, every power supply, also the supply *behind* it. Note for each: **how many devices are affected, and for how long?**

| Component | Affected | Duration | Acceptable? |
|---|---|---|---|
| Access switch | 48 | until replaced, 1 h | yes, spare device available |
| One uplink | 0 | – | yes |
| Distribution switch 1 | 0 | 1 s | yes |
| Fibre duct building B | 400 | days | **no** |

The last line is the typical find: two fibres, both in the same duct. An excavator does not know the word redundancy.
### Daisy chains
SW1 – SW2 – SW3 – SW4 – SW5: if SW2 fails, SW3 to SW5 are cut off too. In a chain of five with 40 devices each, the average failure affects many times what is necessary. And all traffic passes through the first cable.

With a **star with double uplinks** a failed access switch affects its own 40 devices only.

| Failed switch | Chain: affected | Star: affected |
|---|---|---|
| SW1 (nearest to the core) | 200 | 40 |
| SW2 | 160 | 40 |
| SW3 | 120 | 40 |
| SW4 | 80 | 40 |
| SW5 | 40 | 40 |
| **Average** | **120** | **40** |

You can use such numbers to justify a purchase: “With 2,000 € for fibre and modules we reduce the average effect of a failure to a third.”
### Calculating redundancy correctly
Two devices only help if they fail *independently*: separate power circuits, separate rooms, separate cable routes, ideally not the same software version on the same day. And redundancy that has never been tested is a hope.
@example Redundant in the same socket
Both core switches have two power supplies each: four in total. All four are connected to the same distribution strip. A cleaner’s vacuum cleaner trips the fuse, and four redundant power supplies fail simultaneously. The repair: one extension cable to the second circuit. Someone would have noticed it with one question: “What is behind it?”
@check
?input Chain SW1 to SW4, SW1 nearest to the core, 30 devices each. How many devices are affected if SW2 fails?
+ 90
= SW2, SW3 and SW4.
? Two uplinks run in the same cable duct. How do you assess this?
+ Good against a broken connector, useless against damage to the duct
- Complete redundancy
- Prohibited
- Better than separate paths
= Independence decides, not the number.
? When is redundancy considered proven?
+ When the failure has actually been tested
- When it is on the plan
- When it was expensive
- When both devices are the same colour
= Untested redundancy often fails at the first need.

== challenge | Challenge: redesign a daisy chain | 11
@text
A factory has six access switches in a chain: CORE – A – B – C – D – E – F, 24 devices each, all links 1 Gbit/s. Three spare fibre pairs run from the core room to the location of each switch. VLAN 1 for everything, STP default, no protection. Budget: one additional core switch and fibre modules, no new access switches.
@quiz
?input How many devices are affected today if switch B fails?
+ 120
= B, C, D, E and F: 5 × 24.
?input How many are affected after conversion to a star with two uplinks per switch, if B fails?
+ 24
= Only those directly connected.
? What does the second core switch achieve?
+ The core is no longer a single point of failure
- It doubles the number of devices
- It replaces Spanning Tree
- It makes VLANs superfluous
= Each access switch gets one uplink to each core.
? Which steps do you take along with the conversion? Choose all that apply.
+ Set STP priorities on the two core switches
+ Edge ports with BPDU guard on all device ports
- Set BPDU filter on the uplinks
- Remove the second uplinks so that STP has nothing to do
= Redundancy needs a defined root and protected access ports.
? In which order do you convert so that production continues?
+ Build up the new core and new uplinks one switch at a time, starting at the end of the chain (F)
- Pull the whole chain apart, then connect everything anew
- Start with A :: Everything behind it would be cut off.
- Convert all switches simultaneously at noon
= F has nobody behind it; each converted switch shortens the chain.

%% exam | Switching: final assessment
? What does cut-through forwarding risk?
+ Damaged frames are passed on
- Higher delay
- Full tables
- Loss of VLANs
= The checksum is at the end of the frame.
? A port with 10 % average load drops frames. Cause?
+ Microbursts
- Too little load
- Too many VLANs
- A wrong DNS server
= Averages hide peaks in the millisecond range.
? Why does a loop on layer 2 lead to collapse within a second?
+ Frames have no TTL and multiply
- Switches restart
- IP addresses are used twice
- Cables overheat
= Nothing ends the circulation.
? Switch X: priority 8192, Y: 4096, Z: 32768. Who is root?
+ Y
- X
- Z
- The one with the most ports
= The lowest bridge ID wins.
?input Eight switches, eleven links. How many links does STP block?
+ 4
= 7 active, 11 − 7.
? Which port of a non-root switch is the root port?
+ The one with the lowest path cost to the root
- The one with the lowest number
- Every uplink
- The one to the PC
= Exactly one per switch.
? What does RSTP do instead of waiting for timers?
+ Agree with the neighbour by proposal and agreement
- Ignore BPDUs
- Restart the switch
- Use IP addresses
= Therefore less than a second.
? Which function shuts down an access port as soon as a switch is connected?
+ BPDU guard
- BPDU filter
- Loop guard
- Storm control
= A BPDU on an access port is a violation.
? Bundle: A active, B passive. Result?
+ The bundle comes up
- No bundle
- A loop
- Only with “on”
= One active side is enough.
? Why does a single transfer over 4 × 1 Gbit/s not run faster than 1 Gbit/s?
+ The hash keeps each conversation on one link
- LACP uses three links for control
- TCP allows only 1 Gbit/s
- STP blocks three
= Frames must not overtake each other.
? On what does Dynamic ARP Inspection depend?
+ The binding table of DHCP snooping
- BPDU guard
- 802.1X
- OSPF
= Without a table there is nothing to compare.
? What does root guard do?
+ It prevents a better root from appearing behind this port
- It makes this switch root
- It deletes BPDUs
- It protects the console
= It belongs on ports towards access switches.
? Where does the gateway of a VLAN ideally lie?
+ On the same switch as the STP root of this VLAN
- As far away from it as possible
- On an access port
- On the DHCP server
= Otherwise frames take detours.
? Which statement about mirror ports is right?
+ They can lose copies under load without reporting it
- They also copy damaged frames
- They increase bandwidth
- They encrypt the copy
= Gaps in the capture may come from this.
? Why does routed access limit faults?
+ Broadcast domains and loops end at the access switch
- It has no uplinks
- It needs no switches
- All devices share one VLAN
= Layer 3 begins directly at the edge.
