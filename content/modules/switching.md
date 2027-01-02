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
- Cut-through :: It has already started sending when the checksum arrives.
+ Store-and-forward
- Both, each at a different speed :: Only one of them waits for the checksum.
- Neither, that is the job of TCP :: TCP only repeats what was lost on the way.
= The checksum is at the end of the frame.
? Why can a CAM find an address in constant time?
- The table is sorted alphabetically :: Even a sorted list has to be searched.
- It never contains more than ten entries :: There are thousands of them.
- The CPU calculates the place beforehand :: The CPU is not involved.
+ All cells compare simultaneously
= The search does not go through a list.
? What does TCAM offer in addition?
+ “Don’t care” bits for prefixes and rules
- More storage at a much lower price per entry :: It is expensive and small.
- Encryption of the entries in the address table :: It only compares.
- Longer MAC addresses for the newest devices :: They always have 48 bits.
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
- The cable to this port is a little too long :: Then there would be CRC errors.
- 12 % is the maximum for an Ethernet port :: It can be loaded up to 100 %.
+ Short bursts fill the buffer
- The MAC table of the switch is empty :: Then frames would be flooded, not dropped.
= Within milliseconds the load is 100 %.
?input A 1.5 MB buffer (12 Mbit) is filled by a surplus of 6 Gbit/s. After how many milliseconds is it full?
+ 2
+ 2 ms
= 12 Mbit / 6000 Mbit/s = 0.002 s.
? Which measure helps against a burst caused by 30 simultaneous backups without new hardware?
- Using longer cables to the backup server :: The amount per moment stays the same.
+ Staggering the start times
- Setting the ports to half duplex :: It makes the bottleneck narrower.
- Choosing a smaller MTU on all 30 hosts :: More frames, but the same amount of data.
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
- The cable of the uplink must be replaced :: With a bad cable the counter would rise.
- Autonegotiation has failed on one side :: The port shows full duplex.
- The port is running at half duplex :: The output says full duplex.
= 0 CRC errors and full duplex: layer 1 is fine.
?input How many frames were dropped in this hour?
+ 13213
+ 13,213
= 184,223 − 171,010.
? Why does the output queue show 0/40?
- The queue is defective and has to be reset :: Thousands of drops prove that it was full.
- There are no drops on this port at all :: The counter has risen within one hour.
- The switch has no buffer for this port :: 40 is its size.
+ It is a snapshot between two bursts
= Exactly one instant is displayed.
? Which two measures are sensible? Choose all that apply.
- Set the uplink to half duplex :: That makes it worse.
+ Give voice and video a queue of their own
- Switch off the MAC table for this one port :: Then everything would be flooded.
+ Widen the uplink, for instance to 10 Gbit/s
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
- They reach the new port immediately :: The switch does not know about the move yet.
- The switch asks for the device by ARP :: A switch does not ask, it only learns.
+ They go to the old port for a while
- They are sent to the router instead :: The router plays no part within a subnet.
= The switch relearns only when the device sends something.
? What does a topology change trigger in the switches?
+ They forget learned addresses faster
- They restart one after another :: Only the address tables are affected.
- They delete their saved configuration :: No setting is changed.
- They switch off all ports to end devices :: The ports stay open.
= Old entries could point in the wrong direction.
? A server with a static MAC entry is moved to another switch port and is unreachable. Why?
- Servers cannot be moved while switched on :: With an updated entry it works.
- The ARP cache of the switch is full :: The switch forwards by the MAC table.
- The server now has a new IP address :: Moving a cable does not change it.
+ The entry still points to the old port
= Static entries do not learn.

@practice Teach the switch | maclearn from=A to=C
The table is empty. Follow the steps exactly and read the last line.
?input Send one frame from A to C. Through how many ports does it go out?
+ 3
= C is unknown, so the frame goes to all other ports in use.
?input Now send from C to A. Through how many ports does this frame go out?
+ 1
= The switch has learned A from the first frame.
? Plug C into another port and send from A to C. What happens?
- The frame is flooded to all ports :: The address is still in the table.
- The switch notices the move at once :: It only learns from frames that C sends.
- The frame is sent back to A :: A frame never leaves through its own port.
+ The frame goes to the old port and is lost
= Until C says something or the entry has aged.
? Which two events repair this by themselves?
+ C sends any frame
- A sends more frames to C :: They all go to the old port.
- D sends a broadcast to everybody :: It only confirms the place of D.
+ Five minutes without a frame from C
= Learn again or forget. That is why ageing exists.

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
- The switch turns itself off to protect the data :: It goes on working.
+ Frames to unknown addresses are flooded
- Further addresses are stored on the next router :: Nobody takes over the table.
- All the VLANs of the switch merge into one :: Flooding stays within the VLAN.
= The switch behaves like a hub for these addresses.
? Port g0/5 shows 180 learned addresses. What is behind it?
- One PC with many open programs :: Programs have ports, not MAC addresses.
- A defective cable :: It damages frames but invents no senders.
+ Another switch
- A printer :: It has one address.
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
- CORE → DIST-A → ACC-1 :: DIST-A itself points back to the core.
- CORE → DIST-C → ACC-7 :: DIST-C names g0/6, and ACC-8 is behind it.
- CORE → DIST-B → ACC-8 :: The core names g0/3, that is DIST-C.
+ CORE → DIST-C → ACC-8
= Follow the port on each switch, and look up the neighbour.
? DIST-A also knows the address. Why on g0/24?
+ For DIST-A the device lies behind the core
- The device is connected to two switches at once :: There is one place only, ACC-8.
- The table of DIST-A is outdated by now :: The entry is right as seen from there.
- A PC is connected to g0/24 of DIST-A :: LLDP shows the core there.
= Every switch only knows the direction.
? What do the three addresses on fa0/14 suggest?
- The port is an uplink to the core switch :: The uplink is g0/1.
- The cable to this socket is defective :: Then there would be errors, not addresses.
+ A small switch or a host with virtual machines
- Three devices share one IP address there :: MAC addresses say nothing about IP.
= LLDP shows no managed neighbour, so it is an unknown device.
? What do you check on site?
- The lamps of the core switch :: The core has already done its part.
+ The socket belonging to fa0/14
- The settings of the DNS server :: No name is involved here.
- The power supply of the router R1 :: It answers.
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
- Frames are much smaller than packets :: A frame even contains the packet.
- Switches repair frames on the way :: They forward them unchanged.
- IP packets are encrypted on the way :: That has nothing to do with the lifetime.
+ Ethernet has no counterpart to the TTL
= Nothing counts the rounds.
? What does the message “host is flapping between port 1 and port 2” suggest?
+ A loop: one sender in two directions
- A broken power supply in the switch :: Then there would be no message at all.
- A PC with two IP addresses on one card :: Its MAC address would stay on one port.
- A full hard disk on the log server :: It does not move addresses.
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
- Restart all the PCs on the affected floors :: The loop lies in the cabling.
+ Disconnect uplinks at the core one by one
- Replace the DNS server by the spare device :: It is only a victim of the storm.
- Pull out all the cables in the building at once :: Then the trace is lost.
= Halving narrows down the location quickly.
? Why should storm control on uplinks not shut the port down immediately?
- Uplinks carry no broadcasts at all :: They carry those of all the devices.
- Uplinks are too slow for a limit :: They are usually the fastest links.
+ All devices behind it would be cut off
- Spanning Tree forbids it on root ports :: The two functions are independent.
= Here a limit with an alarm is better.
? How do you find a good threshold?
- Always set 50 % on every port :: At 1 Gbit/s that would be 500 Mbit/s of broadcasts.
- Always set 0 % on every port :: Then ARP and DHCP would no longer work.
- Copy the value from another company :: Their load is not yours.
+ Measure, then go clearly above it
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
- A :: Same priority as B, but the higher MAC address.
+ B
- C :: Its MAC address is the lowest, but the priority is compared first.
- Nobody :: There is always exactly one root.
= A and B have the lower priority; of these B has the lower MAC address.
? Why is an election without configured priorities risky?
+ Often the oldest switch wins
- The election then never comes to an end :: It always ends, MAC addresses are unique.
- All ports of the network stay blocked :: The tree is formed as usual.
- Spanning Tree switches itself off :: It goes on with default values.
= Technically correct, but not sensible.
? Which value is a valid priority?
- 5000 :: Not a multiple of 4096.
- 1 :: Only steps of 4096 are possible.
+ 8192
- 70000 :: The highest value is 61440.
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
- None, only the root has one :: It is the other way round: the root has none.
- One for every link that is up :: The other ports are designated or blocked.
- One for every PC behind it :: PCs play no part in the tree.
+ Exactly one per tree
= The port with the cheapest path.
? Seven switches are connected by nine links. How many links are blocked?
+ 3
- 2 :: That would be 9 − 7. The tree needs only 6 links.
- 6 :: These are the active ones.
- 9 :: Then nobody would reach anybody.
= 7 − 1 = 6 active, 9 − 6 = 3 blocked.
? A link has the cost of 4 on both sides, and both switches are equally far from the root. Whose port is blocked?
- That of the switch with the lower bridge ID :: This one becomes designated.
- Both of them, until one of the two fails :: Then nobody would serve this link.
+ That of the switch with the higher bridge ID
- Neither of them, as the costs are equal :: Then a loop would remain.
= The lower ID becomes designated.
@practice Read the tree | terminal net=redundant dev=SW3
Run `show spanning-tree` on SW3 and then switch to the other switches.
? Which port of SW3 is blocked?
- fa0/1 :: This is the root port.
+ fa0/3
- fa0/2 :: There is a PC, and nothing contradicts forwarding.
- None :: Three switches in a ring always need one block.
= The link SW2–SW3: SW2 has the lower bridge ID.
? What is SW1’s priority?
- 32768 :: That is the default value.
- 0 :: Possible, but the output shows something else.
- 8192 :: This would be the next step.
+ 4096
= That is why it is root.

== calculate-tree | Calculating a tree by hand | 13
@goals
- Calculate roles and blocked ports before you type a command
- Predict the tree after a broken link
- Recognise a badly placed root from its consequences
@terms
- Received cost: the cost that a neighbour announces in its BPDU
- Tie: two equally good paths; the lower bridge ID of the neighbour decides
@theory
### Four lines on paper
1. **Root**: compare priority, then MAC address. Write cost 0 beside it.
2. **Costs**: go outwards from the root. Each switch takes the smallest sum of *cost of the neighbour + cost of the link*.
3. **Root ports**: mark the port through which the smallest sum came.
4. **The remaining links**: the side with the lower cost forwards, the other one blocks. With equal costs the lower bridge ID forwards.

Then the check: active links = switches − 1.
### An example with two speeds
::stpmap map=mixed | Cover the table, calculate, and only then compare.

S1 is root. Gigabit links cost 4, those with 100 Mbit/s cost 19.

| Switch | Possible paths | Cost | Root port towards |
|---|---|---|---|
| S2 | direct 4 | 4 | S1 |
| S4 | via S2: 4 + 4 | 8 | S2 |
| S3 | direct 19; via S4: 8 + 4 | 12 | S4 |
| S5 | via S2: 4 + 19; via S4: 8 + 19 | 23 | S2 |

S3 is surprising: it has a cable straight to the root and does not use it. Three fast links together cost less than one slow one. Two links remain. On S1–S3 the root forwards, and S3 blocks. On S4–S5, S4 (8) forwards, and S5 (23) blocks. Check: six links, four active, two blocked.
### Reading the tree backwards
::stpmap map=campus | Nobody has set a priority. Look at the 10-gigabit link between the two cores.

ACC2 is the oldest switch and becomes root. Both cores now reach the root with cost 4, and the link between them is no longer needed: **the fastest cable in the house is blocked**. Everything that goes from one core to the other passes through a switch on a floor.

That is how you recognise a wrong root without calculating: a port is blocked where you would never have expected it. Ask for the root first, then for the reason.
@example The slow backup line
A workshop is connected to the office by fibre (cost 4), and additionally by an old copper line with 100 Mbit/s (cost 19) as a spare. After a repair the fibre module is replaced, and an unattentive hand sets the port cost to 40. Everything works. Only the CAD files take ten times as long: 19 is less than 40, so the traffic takes the copper line and the fibre is blocked. Nobody gets an alarm, because nothing has failed.
@check
?input A switch hears two BPDUs: cost 4 over a link with cost 19, and cost 12 over a link with cost 4. What is its own cost?
+ 16
= 4 + 19 = 23 and 12 + 4 = 16. The smaller sum wins.
? On a link both switches have the cost 8. Which end is blocked?
- The one with the lower bridge ID :: This one is allowed to forward.
+ The one with the higher bridge ID
- The one that was switched on later :: The order in time plays no part.
- Both, until one of the two fails :: Then the segment would have no forwarder.
= If the sums are equal, the identity decides.
? In a campus network the fast link between the two cores is blocked. What do you suspect?
- The link is broken and was taken out of service :: A broken link is not blocked but down.
- The cores have a duplicate IP address :: Spanning Tree does not know IP addresses.
+ The root is on a floor, not in the core
- 10 gigabit is too fast for Spanning Tree :: It has the lowest cost and is preferred.
= Both cores have a cheaper way to the wrong root.
@practice Calculate, then look | stpmap map=mixed
Change only what the question says, and calculate before you look.
?input The link S2–S4 breaks. Which cost does S4 have now?
+ 23
= S1–S3 costs 19, S3–S4 another 4. The cable that had been blocked now carries everything.
? All links work, and S5 becomes root. How does S1 reach the root?
+ Via S2
- Via S3 and S4 :: That would cost 19 + 4 + 19 = 42.
- By a direct cable :: There is none.
- Via S2 and S4 :: 4 + 4 + 19 = 27, a detour.
= The sum is 19 + 4 = 23.
?input Network “Two cores, three floors”, nobody has a priority. How many ports are blocked?
+ 3
= Seven links, five switches: 7 − 4.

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

::seq id=rstpsync | Follow the wave downwards, then set the link to half duplex.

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
- It has a shorter message than the old version :: The length does not matter.
+ Both neighbours agree directly
- It ignores loops during the first few seconds :: It excludes them before it forwards.
- It uses the routing table of the gateway :: Spanning Tree knows no routes.
= Proposal and agreement.
? What is an alternate port?
- A port for end devices that may start at once :: That is an edge port.
- A defective port that the switch has given up :: It is healthy and only waits.
- The console port for emergency access :: This has no role in the tree.
+ The standby for the root port
= The second-best path is already known.
? Which port may be an edge port?
+ A port to a PC or printer
- An uplink to the core switch :: There a loop could arise.
- A port to a neighbouring switch :: It has to negotiate first.
- Every port without any exception :: Then nothing would be protected.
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
- More broadcasts reach every single VLAN :: Nobody wants that.
- The switches learn fewer MAC addresses :: The number stays the same.
+ Both uplinks carry traffic
- The VLANs are encrypted on the trunk :: Spanning Tree encrypts nothing.
= One link is blocked per tree, but not the same one.
? Which values must match for a common MST region? Choose all that apply.
+ Name
- IP address of the switch :: The region does not know any.
+ Revision number
+ Mapping of VLANs to instances
= A single difference leads to separate regions.
? 300 VLANs, two uplinks, switches from three manufacturers. Which procedure?
- PVST+ with one tree for each of the 300 VLANs :: 300 trees for two paths, and only from some makers.
- No Spanning Tree, since there are two uplinks :: Exactly then you need it.
- Classic STP with one tree for everything :: One uplink stays idle, and it is slow.
+ MST with two instances
= Two trees are enough for two paths, and MST is an open standard.

== mst-regions | MST regions without surprises | 12
@goals
- Explain how switches recognise that they belong together
- Find the one switch that differs
- Change a region without an outage
@terms
- Digest: short check value calculated from the whole mapping table
- Boundary port: a port towards another region or towards a switch without MST
- Instance 0: the basic tree that always exists and contains all VLANs not assigned
@theory
### How they recognise each other
No switch sends its whole list of VLANs. It sends name, revision and a **digest**, a check value calculated from the mapping of all 4094 VLANs. The neighbour compares. If all three are equal, it is the same region. If one differs, there is a boundary between them.

::mstregion fault=map | One VLAN is missing on SW3. Repair it, then try the other two values.

The comparison is strict: `CAMPUS` and `Campus` are two different names. The revision is an ordinary number that somebody has to raise by hand. It does not rise by itself.
### What a boundary does
For the outside, a region looks like **one large switch**. Across the boundary only the basic tree (instance 0) counts. All VLANs therefore take the same link there, and the load sharing planned so carefully is gone at this point.

No message appears, as the network works. Only the graph shows it: one uplink full, the other empty. You find the culprit like this:

```
ACC7# show spanning-tree mst configuration digest
Name      [CAMPUS]
Revision  3     Instances configured 3
Digest          0x6DA4B50C4FD587757EEF0356753605E1
```

Compare this line on all switches. The one that differs has a different mapping.
### Two traps
**VLANs without an instance** land in instance 0. If somebody creates VLAN 70 and forgets the mapping, it works, but follows the basic tree. So distribute all numbers from the beginning:

```
instance 1 vlan 1-2047
instance 2 vlan 2048-4094
```

**Trunks must fit the tree.** With PVST+ you can leave out VLAN 20 on the left uplink, since it has a tree of its own. In MST a tree belongs to *many* VLANs. If instance 2 forwards on the left uplink, and VLAN 20 is not permitted on this trunk, VLAN 20 is dead, although the right uplink would be free. Hence the rule: all VLANs of an instance on all links of the region.
@example One VLAN, one evening
An administrator adds VLAN 60 to instance 2, on the cores first and then on 20 access switches, one after the other. During these 40 minutes the network consists of two regions, and each switch recalculates twice. Users notice short interruptions. The next time everything is distributed in advance: all 4094 VLANs are already assigned, and a new VLAN needs no change to MST at all.
@check
? Two switches have the same name and the same mapping, but revisions 3 and 4. Result?
- One region, as the higher revision wins :: Nothing is taken over from the neighbour.
+ Two regions
- One region, and a warning every two seconds :: There is no warning.
- No Spanning Tree between the two of them :: The basic tree still works.
= All three values have to match.
? You find out that one uplink is full and the other empty, only at ACC7. Which step comes first?
- Replace the empty uplink by a new cable :: The link is up and is merely not used.
- Raise the priority of ACC7 to 61440 :: It has nothing to do with the root.
- Switch to PVST+ on this one switch :: That makes the boundary permanent.
+ Compare its digest with that of a neighbour
= A different digest means a region of its own.
? Instance 2 forwards on the left uplink. VLAN 20 belongs to it, but is permitted only on the right trunk. What happens?
- VLAN 20 uses the right uplink, since it is allowed there :: The tree blocks the right one.
- MST moves VLAN 20 to another instance by itself :: The mapping is fixed.
+ VLAN 20 has no connection
- A loop arises in VLAN 20 :: There is no path at all, and certainly not two.
= The tree asks for links, not for permitted VLANs.
@practice Find the odd one out | mstregion fault=rev
SW2 has received the last change, the others have not.
?input How many regions are there at the beginning?
+ 2
= SW1 and SW3 together, SW2 alone.
? You set SW1 to revision 4 as well. Which picture do you get?
- One region of three switches :: SW3 still has 3.
- Three regions of one switch each :: SW1 and SW2 are equal now.
- The same picture as before :: The groups have changed.
+ Now SW3 is alone
= During every change there are two regions, until the last switch has followed.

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
- A storm every morning between 8 and 9 a.m. :: Then nobody could work.
+ PCs starting on ports that are not edge ports
- The DHCP server handing out 900 addresses :: Leases do not touch the tree.
- The change from half to full duplex on SW-9 :: It is fixed by hand and does not change.
= Each link state change counts as a topology change.
? With which measure do you begin?
- With the replacement of the old SW-12 :: A priority elsewhere is enough.
- With edge ports on all of the uplinks :: There they are dangerous.
+ With the choice of the root
- With switching off STP for one night :: Redundant links would become a loop.
= First the reference point, then speed.
? What must accompany edge ports?
+ BPDU guard
- Storm control at 100 % :: A limit of 100 % limits nothing.
- A static MAC address for each PC :: It does not stop a switch.
- A second DHCP server :: It has nothing to do with loops.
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
- BPDU filter :: It only makes the port deaf.
- Root guard :: It belongs on ports towards other switches.
- Loop guard :: It waits for BPDUs, and a PC sends none.
+ BPDU guard
= There no switch is expected.
? Why is BPDU filter dangerous?
- It uses a great deal of processor time :: It even saves a little.
- It shuts the port down without a reason :: That would be BPDU guard, with a reason.
+ The port no longer notices loops
- It encrypts the BPDUs of the neighbour :: It throws them away.
= STP becomes blind at this point.
? A fibre works in one direction only. Which function prevents a blocked port from opening?
- BPDU guard :: It reacts to BPDUs that arrive, not to missing ones.
+ Loop guard
- Edge port :: It opens even faster.
- Port security :: It counts MAC addresses.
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
- On the switch that has been running the longest :: Age is no advantage here.
- On the switch with the most free ports :: Ports do not shorten the way.
- On the access switch with the most users :: Then the others take a detour through it.
+ On the active gateway of this VLAN
= Most traffic goes to the gateway.
? Why do you set 4096 rather than 0?
+ It leaves room for a better value
- 0 is not allowed as a bridge priority :: It is a valid priority.
- 0 switches Spanning Tree off on this switch :: It makes the switch the strongest candidate.
- 4096 makes the election a good deal faster :: The number does not change the speed.
= A later replacement can thus take over without touching the old one.
? The gateway for VLAN 20 is moved to core 2, the root remains on core 1. What is the consequence?
- VLAN 20 no longer works at all :: It works, only not in a straight line.
- A loop arises between the two cores :: The tree is still valid.
+ Frames take a detour via core 1
- Spanning Tree moves the root by itself :: It does not know where the gateway is.
= Both settings belong together.

== challenge | Challenge: an old switch wants to be root | 11
@text
Topology: CORE1 (priority 4096, gateway), CORE2 (8192), access switches ACC1–ACC6 (32768), each with an uplink to both cores. A technician brings an old switch from the training room, priority **0**, and connects it to a wall socket on ACC3 (port fa0/17, no protection active).
@quiz
? What happens?
- Nothing, because CORE1 was there first :: There is no seniority in the election.
+ The old switch becomes root of the network
- Only the users connected to ACC3 are affected :: The root concerns everybody.
- The old switch blocks its only link at once :: It has the best bridge ID.
= The lowest bridge ID always wins, at any time.
? Which consequence do the users feel?
- All PCs receive new IP addresses :: Spanning Tree knows no IP addresses.
- Only the Wi-Fi becomes slower for an hour :: Everything wired is affected as well.
- None, the change only appears in the log :: Traffic now runs through an access port.
+ A short interruption, then slow detours
= The tree is aligned with the new root.
? Which function on ACC3 fa0/17 would have prevented it?
+ BPDU guard
- BPDU filter :: It hides the switch instead of stopping it.
- Loop guard :: It watches for missing BPDUs.
- Storm control :: A few BPDUs are no storm.
= The first BPDU would have switched the port off.
? And which function on the cores protects even if ACC3 has been forgotten?
- Loop guard on the ports to the two gateways :: It does not stop a better root.
- Edge ports on the uplinks to the access switches :: That would be an additional risk.
+ Root guard on the ports to the access switches
- DHCP snooping on the VLANs of all access switches :: It checks DHCP messages only.
= Better BPDUs from below are not accepted.
? With both protections active, someone connects the switch again. Extent of the fault?
- The entire building, for about 30 seconds :: The BPDU never gets further than ACC3.
- All the devices connected to ACC3 :: Only one port is switched off.
- The two cores, as they elect a new root :: Nobody asks them.
+ One switched-off wall socket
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
::lacppair a=passive b=passive | Try all combinations, and then plug one cable into the wrong switch.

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
### What both sides say to each other
Every LACP message carries the same facts about the sender, and repeats what the sender has heard from the partner. Four of them decide:

| Field | Meaning | If it does not fit |
|---|---|---|
| System ID | which device am I | this cable belongs to another bundle |
| Key | which ports may go together on my side | the port stays out |
| Synchronization | I have put this port into the bundle | the partner still waits |
| Collecting, distributing | I receive, I send | no data yet on this cable |

Then the messages continue: every 30 seconds in the slow setting, every second in the fast one. Three missed messages, and the cable leaves the bundle: after 90 or after 3 seconds. That also covers a break that leaves the lamp on, for example behind a media converter. The mode *on* never notices it.
### 4 × 1 is not 4
::laghash traffic=office hash=mac | Change the hash first, then the traffic. When are all four cables busy?

Frames of one conversation must not overtake each other. Therefore a **hash** over addresses (and ports) decides which link a conversation uses. All frames of the same conversation take the *same* link.

So a single file transfer reaches at most 1 Gbit/s, even with four cables. 40 users together may come close to 4 Gbit/s. If you hash only by MAC address and all traffic goes to one router, everything lands on *one* cable. Choose a hash with IP addresses and ports: `port-channel load-balance src-dst-ip-port`.
@example Four cables, no more speed
A server is connected with 4 × 1 Gbit/s. The nightly backup to a single storage system still runs at 940 Mbit/s. The bundle is healthy, all four ports show (P). A single transfer is one conversation. After the backup software is set to eight parallel streams, 2.9 Gbit/s are reached. Not 4, because the hash distributes unevenly.
@check
? Both sides are set to “passive”. What happens?
- The bundle forms after 50 seconds :: Waiting does not help, nobody begins.
- A loop arises over all of the cables :: Spanning Tree blocks the spare links.
+ No bundle is formed
- The bundle forms, but without a check :: That would be the mode on.
= At least one side must be active.
? Four links with 1 Gbit/s each, one single file transfer. Maximum speed?
- 4 Gbit/s :: One conversation stays on one link.
+ about 1 Gbit/s
- 250 Mbit/s :: The conversation may use its link completely.
- 2 Gbit/s :: Sending and receiving are not added up.
= The hash assigns the whole conversation to one link.
? Why is the static mode “on” risky?
- It uses noticeably more power than LACP :: There is no such difference.
- It only allows two links in each bundle :: The number is the same.
- It works only with IPv6 on both sides :: Bundles do not care about IP.
+ Errors at the other end stay unnoticed
= LACP checks the opposite side, “on” does not.

@practice Spread the load | laghash traffic=office hash=mac
Four cables, 1000 Mbit/s each. Read the values from the figure.
? 8 users, hash over MAC addresses. Why does only one cable work?
- Spanning Tree has blocked the other three :: It sees the bundle as one link.
+ All frames go from one router to one server
- The users together need less than one cable carries :: They want 3200 Mbit/s.
- Three of the cables are plugged into the wrong switch :: All four are working.
= Behind a router all users have the same MAC address. Equal input, equal cable.
?input 8 users, hash over IP addresses, 4 cables. How many Mbit/s are reached?
+ 3200
= Two users per cable, 800 Mbit/s each: everything they want.
?input Backup with 8 streams, hash over IP addresses and ports, 4 cables. How many Mbit/s are reached?
+ 3000
= The streams are spread 2, 2, 1 and 3. One cable is too full, another is half empty.
? Now one stream only. Which hash helps?
- The one over IP addresses and ports :: One stream has only one pair of ports.
- The one over IP addresses alone :: There is only one pair of addresses.
- The one over MAC addresses :: There is only one pair here, too.
+ None of them
= One conversation, one cable. Only a faster cable helps.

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
- Two separate uplinks, one of them blocked :: That would be Spanning Tree without MLAG.
- A router with two different addresses :: MLAG works on layer 2.
- Two bundles with two cables in each :: It sees only a single one.
= The pair poses as one device.
? What is the danger if only the peer link fails?
- Both switches switch themselves off at once :: That would be safe, but nobody wants it.
+ Both go on working uncoordinated
- The access switches lose their configuration :: They do not notice anything.
- All bundles fall back to one single cable :: Their cables are still fine.
= Hence the second, independent keepalive path.
? Why does STP remain active despite MLAG?
- It cannot be switched off on a core switch :: It can, but should not be.
- It increases the bandwidth of the bundle :: It carries no data.
+ It protects against wrong cabling
- LACP does not start without Spanning Tree :: The two are independent.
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
- Three of the cables are broken :: Then they would not show (P).
- LACP uses one link and keeps three in reserve :: All members in (P) may carry traffic.
- Spanning Tree blocks three of the four :: It sees the bundle as one link.
+ All frames have the same source MAC
= The same input gives the same result.
? What do you change?
+ Hash by IP addresses and ports
- Hash by the destination MAC address only :: Towards the router this is always the same one, too.
- Set the bundle to the static mode “on” :: The hash stays the same.
- Set the speed of all ports to 100 Mbit/s :: That only makes everything slower.
= There are many different IP and port combinations.
? What speed does a single download achieve afterwards at most?
- 4 Gbit/s :: Only many conversations together come close to that.
- 400 Mbit/s :: It may fill its link.
+ 1 Gbit/s
- 2 Gbit/s :: One conversation never uses two links.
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
- protect :: It does not report anything.
- shutdown :: It also cuts off the known devices.
- sticky :: This is a way of learning, not a reaction.
+ restrict
= Restrict is the usual middle way.
? Which attack does a maximum number of addresses prevent reliably?
- Imitating the printer’s MAC address :: One copied address stays below the limit.
+ Flooding the MAC table
- Listening in on the Wi-Fi next door :: The switch port is not involved.
- Forged answers of a DNS server :: Port security does not read contents.
= The table can no longer be filled from one port.
? Why is port security not real authentication?
- Switches forget all addresses at night :: They forget by time, and sticky ones not at all.
- It works only in networks with IPv6 :: It does not look at IP.
+ Anyone can change a MAC address
- It is available on routers only :: It is a function of the switch.
= Whoever knows the address can use it.

== violations-recovery | When a port has shut itself down | 12
@goals
- Find out which function has shut a port and which device was the reason
- Bring a port back in the right order
- Choose limits that fit everyday life
@terms
- Err-disabled: switched off by the switch itself, not by a person
- Automatic recovery: the switch opens the port again after a set time
- Inactivity ageing: a silent device gives its place free again
@theory
### First ask who and why
To the user all dead ports look the same. For the switch there are three different words:

| show interfaces status | Who has done it | Next step |
|---|---|---|
| notconnect | nobody, there is no signal | cable, socket, device |
| disabled | a person, with `shutdown` | ask why before you open it |
| **err-disabled** | a protective function | read the reason |

The reason is in the log and in two commands:

```
SW3# show interfaces status err-disabled
Port    Name      Status         Reason
Fa0/9   desk 3.12 err-disabled   psecure-violation
SW3# show port-security interface fa0/9
Last Source Address:Vlan   : 0200.5e00.0c2f:10
Security Violation Count   : 1
```

Frequent reasons are `psecure-violation` (too many or foreign addresses), `bpduguard` (a switch is connected), `loopback` (the port hears itself) and `arp-inspection` (too many ARP messages per second). The *last source address* names the device that was too much.
### Open it, but in this order
1. **Remove the cause**: unplug the foreign device, or decide that it is permitted.
2. Adapt the setting, if the device is permitted: raise the limit or delete the old sticky address.
3. `shutdown`, then `no shutdown`. Only both together clear the state.
4. Look again after one minute.

If you begin with step 3, the port shuts down again at the next frame.

The switch can do it by itself: `errdisable recovery cause psecure-violation`, by default after 300 seconds. That is sensible for meeting rooms: the mini switch is unplugged, and five minutes later the socket works. For a *loop* it is risky, as the storm returns every five minutes.
### Limits that fit
| Workplace | Addresses | Setting |
|---|---|---|
| PC | 1, and 1 in reserve | maximum 2 |
| PC behind a phone | 2; some phones appear in both VLANs | maximum 3 |
| Laptop with docking station | 2, as both have an address | maximum 3 |
| Meeting room | changing | maximum 2, ageing by inactivity |
| Printer, camera | exactly 1 | maximum 1, sticky |

Without ageing, an address keeps its place as long as the link is up. Behind a phone the link never goes down. So the third visitor of the day is a violation, although only one laptop is connected. Two lines help: `switchport port-security aging time 2` and `switchport port-security aging type inactivity`.

And sticky addresses stand in the *running* configuration. If nobody saves it, the switch has forgotten them after a power cut and learns whoever comes first.
@example The port that failed every Tuesday
In a consulting room the port goes down every Tuesday at about 2 p.m. The technician opens it each time. The fourth time they read the *last source address*: always the same laptop. On Tuesdays a visiting doctor works there, as the third person of the day behind the same phone. The limit was 3, without ageing. Two lines of configuration end a fault that had “no cause” for a month.
@check
? A port shows *disabled*, not err-disabled. What do you know?
- The cable between socket and PC is broken :: Then it would say notconnect.
- A protective function has reacted to a device :: That would be err-disabled.
+ Somebody has shut it down on purpose
- Spanning Tree keeps it in the state blocking :: A blocked port is still connected.
= There is usually a reason. Ask or look into the change log.
? You enter `shutdown` and `no shutdown`, and seconds later the port is err-disabled again. Why?
- The switch needs a complete restart first :: The port did come up.
+ The device that caused it is still connected
- The commands were entered in the wrong order :: This order is right.
- The configuration had not been saved before :: Saving plays no part here.
= First the cause, then the port.
? For which cause is automatic recovery a bad idea?
+ For a loop
- For a foreign laptop :: If it is still there, only this port is hit.
- For a mini switch in a meeting room :: BPDU guard reacts again at once.
- For too many ARP messages :: After five minutes the limit applies again.
= The storm would return for a moment every five minutes, for the whole building.

== challenge | Challenge: the docking station | 10
@text
Monday, 8:20. An employee at desk 3.12 has received a new docking station. Since then there has been no network, neither by cable nor on the phone beside it.

```
SW3# show interfaces status err-disabled
Fa0/9   desk 3.12   err-disabled   psecure-violation

SW3# show port-security interface fa0/9
Port Status                : Secure-shutdown
Violation Mode             : Shutdown
Maximum MAC Addresses      : 2
Total MAC Addresses        : 2
Sticky MAC Addresses       : 2
Last Source Address:Vlan   : 0200.5e00.0c2f:10
```
@quiz
? Which two addresses occupy the places?
- The docking station and the new laptop :: The docking station is the third one.
- The switch and the router of this floor :: They do not send from this socket.
- The phone in two different VLANs :: Possible with some phones, but then the laptop would never have worked.
+ The phone and the laptop itself
= Until Friday exactly these two were connected, and the limit was 2.
? Why is the phone dead as well?
- Its MAC address was the one that violated the rule :: The last address is a new one.
+ The mode shutdown switches off the whole port
- The docking station has taken over its IP address :: The port carries no traffic at all.
- A phone gets no power if a PC is connected :: It had worked like that until Friday.
= With *restrict* only the third address would have been stopped.
?order The docking station is company property. Put the steps in order.
+ Confirm that 0200.5e00.0c2f belongs to the docking station
+ Raise the maximum to 3 and the mode to restrict
+ Reset the port with shutdown and no shutdown
+ Test laptop and phone
+ Save the configuration
= Identify, permit, open, test, save.
? 80 more docking stations arrive next week. What is the best preparation?
- Switch port security off in the whole building :: Then nothing stops a flood of addresses.
- Wait for the calls and repair the ports one by one :: That means 80 outages.
- Enter all the 80 addresses by hand on every port :: Nobody knows who sits where.
+ Change the template for all desk ports beforehand
= One fault is an incident, 80 foreseeable ones are a change that was not planned.

%% access-layer-protection | Protecting the Access Layer | Three functions that share one table.
== port-security/snooping-dai-dot1x | DHCP snooping, ARP inspection and 802.1X | 14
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
+ The one towards the real DHCP server
- Every port with a PC that we know :: A PC never has to answer DHCP.
- The port with the most traffic of all :: The amount does not matter.
- None, that is the whole point of it :: Then no answer would ever arrive.
= Only there may answers come from.
? Against what does Dynamic ARP Inspection check?
- The routing table of the gateway :: It contains networks, not MAC addresses.
- The entries of the DNS server :: They contain names.
- The ARP cache of the switch itself :: It could have been deceived as well.
+ The table from DHCP snooping
= Without snooping there is nothing to compare with.
?match Assign the 802.1X roles.
+ Laptop -> Supplicant
+ Switch -> Authenticator
+ RADIUS -> Authentication server
= The switch passes on, the server decides.
? A printer does not support 802.1X. What is the usual solution?
- Leave its port open for every device :: Then the protection would have a hole.
- Replace all printers of this kind :: Possible, but not usual.
+ Admit it by MAC into a strict VLAN
- Give it the password of an employee :: Shared passwords prove nothing.
= Because MAC addresses can be forged, this VLAN may do only what is necessary.

== protection-chain | One chain, switched on in the right order | 13
@goals
- Say what each function takes from the binding table
- Activate the chain without cutting off your own users
- Prove that it works
@terms
- IP source guard: lets through only packets whose source address fits the port
- Static binding: entry made by hand for a device without DHCP
- Rate limit: highest permitted number of messages per second
@theory
### Three functions, one table
| Function | Checks | Against |
|---|---|---|
| DHCP snooping | DHCP messages | trusted or not; *fills* the table |
| ARP inspection | ARP messages | IP and MAC address in the table |
| IP source guard | every IP packet | IP address and port in the table |

Only the first one creates entries. The other two rely on them. Whoever is not in the table does not exist for them.

::guardchain on=arp | Switch the functions on in any order. Who is hit first?
### The order that hurts nobody
```
1  ip dhcp snooping                                  (global, plus: ip dhcp snooping vlan 10)
2  interface g0/48   ip dhcp snooping trust
3  interface g0/48   ip arp inspection trust
4  ip dhcp snooping database flash:bindings.txt
5  wait for one lease time, then: show ip dhcp snooping binding
6  ip source binding 0200.5e00.0009 vlan 10 10.1.10.9 interface fa0/9
7  ip arp inspection vlan 10
8  interface range fa0/1-46   ip verify source
```

Three points are often forgotten:

- **Line 3**: trusted for DHCP does not mean trusted for ARP. They are two settings.
- **Line 4**: without this file the table is empty after a restart. The PCs keep their leases and do not ask again. So they are in no table, and ARP inspection cuts them off.
- **Line 6**: everything with a fixed address needs an entry by hand: printers, cameras, door controllers.
### Limits and proof
On untrusted ports ARP inspection permits 15 ARP messages per second by default. A PC needs fewer. A scanner needs more, and its port then goes to err-disabled. If an administrator scans the network from their own desk, they shut down their own port.

Counters prove that something works:

```
SW3# show ip arp inspection statistics vlan 10
 Vlan   Forwarded   Dropped   DHCP Drops   ACL Drops
   10       18223        41           41           0
```

41 dropped: an attack or a forgotten printer? The log names port and address. In the first week, read it every day.
@example After the power cut
The chain has run without trouble for half a year. Then the power fails for two minutes. The PCs are laptops and simply carry on, the switch restarts. After that, 70 people have “network but no Internet”. Their leases are still valid, but the table in the switch is empty, and ARP inspection discards everything. `ipconfig /renew` helps each one. Line 4, the file with the bindings, would have saved all 70.
@check
? You switch on IP source guard without DHCP snooping. What happens to PCs with DHCP?
- Nothing, since source guard builds a table of its own :: It has none.
- They only lose the connection to the DNS server :: All their packets are checked.
+ Their packets are discarded
- They receive new addresses from the switch :: It does not hand out any.
= No entry, no passage.
? Why is a file for the bindings needed?
+ After a restart the PCs do not ask again at once
- Because the table is too large for the memory :: A few hundred entries are small.
- So that the DHCP server can read it every night :: It has its own list of leases.
- Otherwise snooping cannot be switched on at all :: It works, but only until the restart.
= Their leases go on, and the switch knows nothing of them.
? An administrator scans the subnet from their desk and loses the connection. Why?
- The scan has filled the MAC table :: A scan uses one sender address.
- The DHCP server has taken back the lease :: It does not see the scan.
- The switch takes the PC for a second router :: Nothing in a scan looks like that.
+ More than 15 ARP messages per second
= ARP inspection takes this for an attack, and it looks like one.
@practice Build the chain | guardchain on=trust
Begin with the uplink. Aim: seven times “right”.
? Only DHCP snooping is on, and the uplink is *not* trusted. Who suffers first?
+ PCs that need an address
- The printer with the fixed address :: Snooping alone does not touch it.
- The home router in the lobby :: That is the only good effect.
- The laptop that forges ARP messages :: ARP is not checked yet.
= The answers of the real server arrive on a port that may not answer.
? All functions are on, and only the entry by hand is missing. What do you see?
- Every attack succeeds again :: All three are still stopped.
- The PCs lose their leases :: They are in the table.
- The gateway no longer answers :: It is behind the trusted uplink.
+ The printer is cut off
= Fixed addresses never appear in the table by themselves.
?input How many of the five boxes do you need so that all seven lines are right?
+ 5
= Each one closes a gap that the others leave open.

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
- BPDU guard needs the login by 802.1X :: It works alone.
+ ARP inspection needs DHCP snooping
- Port security needs the DNS server :: It only counts addresses.
- DHCP snooping needs BPDU guard first :: The two have nothing in common.
= First snooping, then inspection.
? After activation, the server with the static address 10.1.10.5 is unreachable. Why?
- Someone has pulled its cable in the meantime :: Then the port would show notconnect.
- Port security has deleted its IP address :: It knows only MAC addresses.
- 802.1X does not admit any servers :: It admits everyone who can prove who they are.
+ It is missing in the binding table
= It needs a manual entry, or its port must be trusted.
? How do you test the result properly?
+ Repeat all five attempts
- Read the configuration once again carefully :: It shows the intention, not the effect.
- Wait until the next real attack :: Then it is too late for corrections.
- Restart the switch and look at the lamps :: They say nothing about protection.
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
- It needs one IP address for each device :: One address for all is its advantage.
- It has fewer ports than single switches :: The ports add up.
+ One software error hits all members
- It does not support VLANs or bundles :: It supports both, even across devices.
= Simplicity and common failure go together.
? A capture shows missing segments, but the receiver confirms everything. Conclusion?
- The line to the Internet is broken :: Then the receiver would miss data.
+ The mirror port has lost copies
- TCP on the server does not work properly :: All the bytes have been confirmed.
- The receiver confirms data it never got :: It would then be missing in the file.
= The gap is in the copy, not on the network.
? You are looking for damaged frames. What do you use?
- A mirror port :: Damaged frames are not copied.
- A DNS query to the switch :: It says nothing about frames.
- A stack with a second switch :: It does not show errors.
+ Error counters or a TAP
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
+ Saving the configuration
- Setting the clock of the switch :: A wrong clock does not delete anything.
- Restarting the PCs after the change :: The PCs do not store it.
- Giving the switch an IP address :: The change worked without it.
= Only the startup configuration survives a restart.
? What is the use of “reload in 10” before a risky change?
- The change is carried out faster :: The timer does not change the speed.
- The configuration is saved automatically :: On the contrary, it must not be saved yet.
+ If you are locked out, the old state returns
- The switch upgrades its software at night :: It only restarts.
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
- CORE1 would otherwise lose its configuration :: It has been saved.
- The upgrade of CORE1 would otherwise not start :: The software does not ask about roles.
- CORE2 is not able to take over by itself :: It is, but only after noticing the failure.
+ A planned change is quicker than a failure
= Failure detection costs seconds.
? After the upgrade, CORE2 shows only 11 of 12 uplinks. What do you do?
- Continue, as 11 uplinks are quite enough :: One access switch would lose all connections when CORE1 restarts.
+ Stop and find the cause first
- Restart CORE1 in order to compare both :: Then the 12th access switch is offline.
- Take the 12th access switch out of service :: 48 people are working there.
= Never give up redundancy that you have not verified.
? What do you wait for before upgrading the same software in other buildings?
+ Some days of stable operation
- The next power cut in this building :: It would be a test, but an unplanned one.
- Nothing, all buildings on the same evening :: An error would then hit all of them.
- The next version of the software :: Then you would test it from the beginning again.
= Some errors only appear after hours or days.

%% switch-configuration | Setting Up a Switch | From the box to the rack, without a gap.
== first-hour | The first hour of a switch | 14
@goals
- Bring a blank switch into the network so that it can be managed
- Explain what each line of a basic configuration is for
- Save only what has been proved to work
@terms
- Console port: access by cable, works without any network
- Management address: IP address of the switch itself, only for administration
- SVI: virtual interface of a VLAN; on a layer 2 switch it carries the management address
@theory
### Begin with nothing
A new switch forwards frames as soon as it has power. That is the trap: it “works”, and nobody configures it. Then it has no password, no name, and the priority 32768.

A **used** switch is more dangerous, because it brings its past along: old VLANs, old passwords, perhaps a low STP priority. So clear it on the desk, *before* it touches your network:

```
Switch# write erase
Switch# delete flash:vlan.dat
Switch# reload
```

The VLANs are in a file of their own. Whoever only deletes the configuration keeps them.
### Ten lines that every switch needs
```
hostname SW-2F-01
ip domain-name campus.test
username netadmin privilege 15 algorithm-type scrypt secret <long password>
crypto key generate rsa modulus 3072
ip ssh version 2
interface vlan 99
 ip address 10.1.99.21 255.255.255.0
 no shutdown
ip default-gateway 10.1.99.1
line vty 0 15
 login local
 transport input ssh
ntp server 10.1.99.5
logging host 10.1.99.6
spanning-tree mode rapid-pvst
```

| Line | Without it |
|---|---|
| hostname, domain name | no key for SSH can be generated |
| interface vlan 99 | no address, only the console is left |
| ip default-gateway | reachable only from the same subnet |
| transport input ssh | Telnet stays open, with passwords in plain text |
| ntp server | log entries with the wrong time |
| logging host | after a restart the log is gone |

The gateway is *only* for the switch itself. The PCs behind it have their own gateway, and their frames do not care about this line.
### Prove first, save afterwards
The interface `vlan 99` comes up only if the VLAN exists and at least one port that carries it is up. If it says *down/down*, one of the two is missing.

1. `show ip interface brief`: is vlan 99 up/up?
2. `ping 10.1.99.1`: does the switch reach its gateway?
3. Open a **second** window and log in by SSH, from another subnet. Keep the console open.
4. `show ntp status` and `show clock`: is the time right?
5. Only now: `copy running-config startup-config`.

If SSH fails in step 3, you still have the console. If you had saved and driven away, you would have a second trip.
@example Reachable from the cellar only
A technician configures a switch in the server room, tests SSH with the laptop beside the rack and drives home. The next morning nobody in the office can reach the switch. The laptop was in the management subnet and needed no gateway. The office is in another subnet, and the line `ip default-gateway` is missing. The switch receives every request and does not know where to send the reply.
@check
? A used switch arrives from another branch. What do you do first?
- Connect it and look at what it learns :: It may take over the root role at once.
- Give it a name and a new password :: The old VLANs and priorities would stay.
- Replace its power supply as a precaution :: That does not change its settings.
+ Clear it before it is connected
= Configuration and VLAN file, both.
? The switch answers from its own subnet but not from the office. What is missing?
+ The default gateway of the switch
- The key pair for the SSH server :: Then it would not answer anywhere.
- The gateway in the settings of the PCs :: They reach everything else.
- A second management address in the office :: One address is enough with a route back.
= The request arrives, the reply finds no way out.
? Why do you open a second window before saving?
- So that the configuration is saved twice :: Saving happens on the switch.
- Because SSH needs two sessions to work :: One is enough.
+ It proves that a new login works
- To be able to compare the two clocks :: The switch has one clock.
= An open session says nothing about the next one.

== port-documentation | Ports that explain themselves | 32
@goals
- Write descriptions that help at 3 a.m.
- Use one template for all ports of the same kind
- Compare plan and reality regularly
@terms
- Description: free text on a port, shown in almost every command
- Template: the same block of settings for all ports with the same job
- Parking VLAN: a VLAN without a gateway for unused ports
@theory
### Descriptions for strangers
Write for somebody who has never seen the building. *What* is at the other end, *where*, and through *which* socket:

| Poor | Better |
|---|---|
| `uplink` | `CORE1 Te1/0/3, panel A-07` |
| `printer` | `PRN-2F-01, room 2.14, socket 2.14-B` |
| `do not touch` | `door controller, call facility 555-0140 first` |
| (empty) | `free` |

An uplink needs a description on **both** sides, and each names the port of the other. Then you need no plan to know which cable you are holding.
### One template per job
```
interface range fa0/1-40
 description desk
 switchport mode access
 switchport access vlan 10
 spanning-tree portfast
 spanning-tree bpduguard enable
 storm-control broadcast level 1.00
 switchport port-security maximum 3
 switchport port-security violation restrict
 switchport port-security

interface range fa0/41-46
 description free
 switchport mode access
 switchport access vlan 999
 shutdown
```

There are usually only four or five kinds of ports: desk, access point, printer, uplink, free. Every exception that exists on one port only is a question for the next person.

A **free** port is shut down *and* in the parking VLAN. Two locks, because someone will open the first one in a hurry.
### Plan against reality
Documentation ages from the first day. So let the switch tell you what is true and compare it with the plan:

| Question | Command |
|---|---|
| Is every used port described? | `show interfaces description` |
| Is a “free” port connected? | `show interfaces status` |
| Who is really at the other end? | `show cdp neighbors` or `show lldp neighbors` |
| Is a port silent for months? | `show interfaces fa0/12`: *Last input* |

Once a month is enough, and a script does it in a minute.
@example The right cable at 3 a.m.
An uplink module has failed. The person on call has never been in this building. The port says `CORE2 Te1/0/7, panel B-12`. They go to panel B, position 12, change the module and are finished after nine minutes. In the building next door all ports say `uplink`. There the same fault takes two hours, because the wrong cable is pulled first and a second floor goes down.
@check
? Which description helps the most on an uplink?
- Very important uplink, never ever unplug :: To where, through which cable?
+ CORE1 Te1/0/3, panel A-07
- Uplink configured by the night shift in May :: Who did it does not help in a failure.
- Port number 49 of this access switch :: You can see that without a description.
= Device, port and place of the other end.
? Why does a free port get a parking VLAN although it is shut down?
- A port that is shut down needs a VLAN to save power :: The VLAN does not matter for that.
- Otherwise the switch would open it after a restart :: The saved shutdown remains.
- So that it can receive an address by DHCP :: There is no gateway and no server there.
+ If someone opens it, it still leads nowhere
= The second lock holds when the first is opened in a hurry.
? The plan says “free”, the switch shows *connected*. What now?
+ Find out what is connected, then correct plan or port
- Shut the port down at once, since the plan is always right :: It may be a door controller.
- Change the plan at once, since the switch is always right :: It may be an intruder.
- Wait for the next month and then compare it once again :: Then you have the same question again.
= A difference is a question, not an answer.

@lab cli-port-health

== challenge | Challenge: accept a switch or send it back | 12
@text
A service provider has delivered an access switch “ready configured”. You are to accept it. Management network 10.1.99.0/24, gateway 10.1.99.1. CORE1 is STP root with priority 4096. This is part of the running configuration:

```
hostname Switch
username admin privilege 15 password admin
interface range fa0/1-46
 switchport mode access
 spanning-tree portfast
 spanning-tree bpdufilter enable
interface g0/1
 description uplink
 switchport mode trunk
interface vlan 99
 ip address 10.1.99.24 255.255.255.0
ip default-gateway 10.1.90.1
spanning-tree vlan 1-4094 priority 0
line vty 0 15
 login local
 transport input telnet ssh
```
@quiz
? Which line changes the whole network as soon as the switch is connected?
- `description uplink` :: It only describes, and badly.
- `switchport mode trunk` :: That is right for an uplink.
+ `priority 0`
- `ip default-gateway 10.1.90.1` :: It only concerns the switch itself.
= 0 is better than 4096: an access switch becomes root.
? Somebody connects fa0/5 and fa0/6 with a cable. What happens?
+ A loop that nothing stops
- Both ports go to err-disabled :: BPDU guard would do that, but it is missing.
- Spanning Tree blocks one of the two :: The filter keeps its messages away.
- Nothing, as both are access ports :: The mode does not protect against a loop.
= BPDU filter deafens the port. BPDU guard was needed.
? From which place can you manage this switch today?
- From every subnet of the company :: The gateway is not in the network of the switch.
- From the subnet 10.1.90.0/24 only :: The switch has no address there.
- From nowhere, not even with the console cable :: The console needs no address.
+ Only from 10.1.99.0/24 and by console
= 10.1.90.1 instead of 10.1.99.1, one digit.
? Which points about access do you object to? Choose all that apply.
+ Telnet is allowed
- The switch asks for a user name :: `login local` is right.
+ The password is “admin” and stored in plain text
- SSH is allowed on all 16 lines :: That is intended.
= `secret` stores a hash, and Telnet sends everything readable.
?order You repair it yourself. Put the steps in order.
+ Keep the uplink unplugged and log in by console
+ Correct priority, filter, gateway, user and Telnet
+ Connect the uplink and look at who is root
+ Log in by SSH from the office
+ Save
= First harmless, then connected, then proved, then saved.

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
- VLANs can reach across the entire campus :: That is exactly what it gives up.
- It needs no IP addresses on the uplinks :: It needs more of them.
+ A loop stays on one access switch
- The access switches cost considerably less :: They cost more.
= Layer 2 ends at the access switch.
? What allows routed access to use both uplinks?
- Spanning Tree :: It would block one of them.
- Half duplex :: It halves the use of a link.
- Port mirroring :: It copies traffic, it does not divide it.
+ ECMP
= Routing does not have to block anything.
? Which argument really favours a VLAN across several switches?
- “It has always been like that in this company” :: This is a habit, not a requirement.
+ An old application that needs broadcasts
- Wi-Fi users walk from one floor to the next :: The controller handles this independently of the cabling.
- One large subnet is easier to remember :: It is also easier to bring down.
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
+ It helps against a bad connector only
- It is complete redundancy :: One excavator cuts both.
- It is forbidden by the Ethernet standard :: The standard knows no ducts.
- It is better than two separate paths :: Separate paths fail independently.
= Independence decides, not the number.
? When is redundancy considered proven?
- When it is drawn on the current plan :: Plans do not show dead modules.
- When both devices were expensive enough :: The price does not switch over.
+ When the failure has been tested
- When both devices show green lamps :: A lamp says nothing about switching over.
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
- It doubles the number of possible devices :: The access ports stay the same.
- It replaces Spanning Tree in the network :: Redundancy makes it all the more necessary.
- It makes VLANs and subnets superfluous :: It has nothing to do with them.
+ The core may fail without an outage
= Each access switch gets one uplink to each core.
? Which steps do you take along with the conversion? Choose all that apply.
+ Set STP priorities on both cores
- Set BPDU filter on all of the uplinks :: Then loops would stay unnoticed.
- Remove the second uplinks again :: Then the redundancy would be gone.
+ Edge ports with BPDU guard for the devices
= Redundancy needs a defined root and protected access ports.
? In which order do you convert so that production continues?
- Pull the whole chain apart, then connect everything anew :: All 144 devices would stand still.
+ One switch at a time, beginning with F
- One switch at a time, beginning with A :: Everything behind it would be cut off.
- All the switches simultaneously during the lunch break :: One error would hit everybody.
= F has nobody behind it; each converted switch shortens the chain.

%% switching-troubleshooting | Troubleshooting Switching | The lamp is green, and nothing works.
== blocked-ports | Link up, no way through | 13
@goals
- Check a dead port with five questions in a fixed order
- Distinguish a planned block from a fault
- Explain why a small switch under a desk can defeat Spanning Tree
@terms
- Inconsistent port: blocked because something contradicts the expectation
- Unmanaged switch: small switch without configuration and without Spanning Tree
- Loop detection: the switch sends its own test frame and looks for its return
@theory
### Five questions to one port
Ask in this order. Each answer excludes a layer of causes:

| Question | Command | If not |
|---|---|---|
| 1. Is there a signal? | `show interfaces status` | cable, device, shutdown |
| 2. Did a protective function react? | `show interfaces status err-disabled` | continue with 3 |
| 3. Does Spanning Tree forward? | `show spanning-tree interface fa0/9` | planned or inconsistent? |
| 4. Is an address learned? | `show mac address-table interface fa0/9` | the device is silent, or its frames are discarded |
| 5. Is it the right VLAN? | `show vlan brief` | the device is in another network |

If all five are fine, the switch is finished. Continue with the address and the gateway.
### Planned or inconsistent?
A blocked port is normal if it is the spare link. It is a fault if the switch has added a reason:

```
Interface   Role Sts Cost   Prio.Nbr Type
Gi0/1       Root FWD 4      128.25   P2p
Gi0/2       Altn BLK 4      128.26   P2p
Gi0/3       Desg BKN*4      128.27   P2p *ROOT_Inc
```

| Mark | Meaning | Look at |
|---|---|---|
| Altn BLK | planned spare link | nothing to do |
| ROOT_Inc | a better root was announced here (root guard) | the switch behind it |
| LOOP_Inc | the expected BPDUs stopped (loop guard) | fibre, one direction dead |
| PVID_Inc | the native VLANs of the two ends differ | trunk settings on both sides |

Inconsistent ports open **by themselves** as soon as the contradiction is gone. So do not touch the port, but remove the cause.
### The switch under the desk
An unmanaged mini switch does not speak Spanning Tree. If someone plugs a cable into it twice, the loop lies *inside* it. What does your switch notice?

- Usually the mini switch passes BPDUs on like any other multicast. Your switch hears **its own BPDU** on the same port. With BPDU guard the port is shut down at once, and only one desk is affected.
- Some devices discard frames to 01:80:C2:00:00:00. Then Spanning Tree sees nothing at all, and the storm runs into your network through this port.

Against the second case only two things help: **storm control** on every access port, and a **loop detection** that sends ordinary test frames.
@example The blocked port that was no fault
A trainee discovers a port with BLK on an uplink, takes it for the cause of slow file copies and replaces the module, then the cable, then the switch. The port is blocked again each time: it is the spare link and does exactly its job. The slow copies had a different reason, a PC at half duplex. One look at the column *Role* would have answered the question: *Altn* means planned.
@check
? The port is *connected* and forwards, but no MAC address is learned. What do you conclude?
- The switch has a defective MAC table :: The other ports learn.
+ No valid frame arrives from the device
- Spanning Tree blocks the port :: You have just seen that it forwards.
- The device has the wrong default gateway :: It would still send ARP requests.
= It sends nothing, or everything arrives damaged. Look at the error counters.
? A port shows `BKN* ROOT_Inc`. What do you do?
- Enter shutdown and no shutdown on it :: It would be blocked again at the next BPDU.
- Switch off root guard on this port :: Then the foreign root takes over.
- Replace the cable and the module :: The link is fine and delivers BPDUs.
+ Correct the switch behind it
= It announces a better priority than your root.
? A mini switch discards BPDUs, and a loop lies inside it. What still protects the network?
+ Storm control
- BPDU guard :: It never sees a BPDU here.
- Root guard :: It, too, reacts only to BPDUs.
- A lower bridge priority :: The priority does not stop a storm.
= It counts frames and does not rely on messages.

== flapping-bundles | Addresses that jump, bundles that limp | 13
@goals
- Find the cause of a MAC flapping message from its pattern
- Recognise a bundle that works only partly
- Repair a bundle without creating a loop
@terms
- Flap: the change of an address or a link between two states or places
- Unidirectional link: light or signal arrives in one direction only
- Misconfiguration guard: the switch shuts a bundle whose partner treats the cables as single links
@theory
### Read the pattern
```
%SW_MATM-4-MACFLAP_NOTIF: Host 0200.5e00.0a01 in vlan 10 is flapping
between port Gi0/1 and port Gi0/7
```

The switch sees the same sender now here, now there. One message alone means little. Count three things: how many addresses, how often, and between which ports.

| Addresses | How often | Ports | Probable cause |
|---|---|---|---|
| many | constantly | two uplinks | **loop** |
| many | constantly | members of one bundle | bundle on one side only |
| one | constantly | two access ports | the same MAC address twice, for example a copied virtual machine |
| one server | constantly | its two network cards | the server sends over both without a bundle |
| a few | now and then | ports of access points | people walk with their phones, normal |
### A bundle with one side only
SW-A has four cables in mode *on*. On SW-B somebody has forgotten the bundle, so there they are four single ports. SW-A sends a broadcast over *one* cable. SW-B receives it on port 1 and floods it, as it should, to ports 2, 3 and 4, back to SW-A.

SW-A now sees its own hosts behind the bundle. The table is wrong, and replies go the wrong way. Good switches detect this and shut the bundle down (`channel-misconfig` in the list of err-disabled ports). With **LACP** it could not have happened, since without an answer no bundle is formed.
### Every fourth connection fails
The nastiest case: all four lamps are green, and one cable carries only in one direction. With mode *on* the hash still sends a quarter of the conversations there. Result: some pairs of addresses *always* fail, all others *never*. Ping from PC1 works, from PC2 it does not, and a restart changes nothing.

Such a fixed pattern points to a hash. Proof and repair:

1. `show etherchannel load-balance` and a test for the affected pair tell you which member is used.
2. Compare the counters at **both ends** of this cable: sent here, not received there.
3. Shut this one member down. If the fault disappears, you have found it.
4. Replace cable or module, then change to LACP on both sides.

When you rebuild a bundle, first shut down all ports except one. So there is no moment in which four single cables and a half-finished bundle exist side by side.
@example The printer that only hated Aynur
Aynur cannot print. Colleagues at the next desks can. Her PC is exchanged, the driver too. On another PC it works, until this PC is given her address. Then the administrator shuts down the members of the bundle one by one. Without the third cable, Aynur prints. Its fibre had been bent behind the cabinet, and one of its two strands was dark. Her address and that of the printer fell by chance on exactly this cable.
@check
? One address jumps constantly between two *access ports*. What do you suspect first?
- A loop between the core switches :: Then many addresses would jump, on uplinks.
- A person walking about with a phone :: That would be now and then, on access points.
+ Two devices with the same MAC address
- A bundle with too few members :: Access ports are not members of a bundle.
= Often a copied virtual machine.
? PC1 always reaches the server, PC2 never. Both use the same bundle in mode *on*. What fits?
- The server limits the number of clients :: Then the order would matter, not the PC.
+ One member carries in one direction only
- All members are overloaded :: That would affect everybody now and then.
- The bundle has not formed at all :: Then PC1 would be affected as well.
= The hash always sends PC2 to the same, half-dead cable.
? Why would LACP have taken this cable out of the bundle?
- It measures the speed of each transfer :: It does not look at the data.
- It changes the hash every 30 seconds :: The hash stays the same.
- It sends each frame over two cables :: Each frame goes only once.
+ Its messages stop arriving on this cable
= Three missed messages, and the member leaves the bundle.
@practice Two ends, one bundle | lacppair a=on b=off
Try the modes and read the result each time.
? A is *on*, B is *active*. What is the result?
- A bundle that LACP has checked :: A does not speak LACP.
+ The same danger as without a bundle on B
- Four single links, blocked safely :: A treats the four as one.
- A bundle with only three cables :: Nobody has negotiated anything.
= B waits for an answer and gets none, A starts without asking.
? Both sides *active*, and one cable leads to the wrong switch. What does LACP do?
+ It leaves this cable out
- It shuts the whole bundle down :: The other three fit together.
- It includes the cable and warns :: The system ID is a different one.
- It changes to the mode on :: It never does that by itself.
= Another device answers there, with another system ID.
?input In how many of the four combinations of *active* and *passive* does the bundle come up?
+ 3
= Only passive with passive fails.

== challenge | Challenge: a tree that grew by itself | 26
@lab tree-repair

%% exam | Switching: final assessment
? What does cut-through forwarding risk?
- A higher delay for each frame :: It is the faster method.
- A full table of addresses :: The method does not change the learning.
+ Passing on damaged frames
- The loss of the VLAN number :: It stands at the beginning and is read.
= The checksum is at the end of the frame.
? A port with 10 % average load drops frames. Cause?
+ Microbursts
- Too little load :: A quiet port drops nothing.
- Too many VLANs :: Their number does not fill a queue.
- A wrong DNS server :: It does not affect frames.
= Averages hide peaks in the millisecond range.
? Why does a loop on layer 2 lead to collapse within a second?
- Switches restart as soon as they see one :: They go on forwarding.
- Two hosts receive the same IP address :: The loop does not change addresses.
- The cables overheat under the heavy load :: They do not notice it.
+ Frames have no TTL and multiply
= Nothing ends the circulation.
? Switch X: priority 8192, Y: 4096, Z: 32768. Who is root?
- X :: 8192 is higher than 4096.
+ Y
- Z :: It has the worst value.
- The one with the most ports :: Ports do not count in the election.
= The lowest bridge ID wins.
?input Eight switches, eleven links. How many links does STP block?
+ 4
= 7 active, 11 − 7.
? Which port of a non-root switch is the root port?
- The one with the lowest port number :: It only decides if everything else is equal.
- Every uplink that is connected :: There is exactly one.
+ The one with the cheapest path to the root
- The one with the most PCs behind it :: PCs play no part.
= Exactly one per switch.
? What does RSTP do instead of waiting for timers?
+ It agrees with the neighbour
- It ignores BPDUs for 30 seconds :: They are its language.
- It restarts the switch very quickly :: No restart is needed.
- It asks the router for the best path :: It works on layer 2.
= Therefore less than a second.
? Which function shuts down an access port as soon as a switch is connected?
- BPDU filter :: It ignores the switch.
- Loop guard :: It protects uplinks.
- Storm control :: It only reacts to too many frames.
+ BPDU guard
= A BPDU on an access port is a violation.
? Bundle: A active, B passive. Result?
- No bundle, as both must be active :: One side is enough.
+ The bundle comes up
- A loop over all the cables :: Both sides have agreed.
- A bundle without any check :: LACP has checked it.
= One active side is enough.
? Why does a single transfer over 4 × 1 Gbit/s not run faster than 1 Gbit/s?
- LACP uses three links for control :: It needs a few bytes per second.
- TCP allows only 1 Gbit/s :: There is no such limit.
+ The hash keeps it on one link
- Spanning Tree blocks three links :: It sees one logical link.
= Frames must not overtake each other.
? On what does Dynamic ARP Inspection depend?
+ The table of DHCP snooping
- The setting of BPDU guard :: It protects the tree.
- The login with 802.1X :: It is useful but independent.
- The neighbours of OSPF :: ARP stays within the subnet.
= Without a table there is nothing to compare.
? What does root guard do?
- It makes this switch the root bridge :: The priority does that.
- It deletes all BPDUs on this port :: It reads them carefully.
- It protects the console with a password :: “Root” means the bridge here.
+ It refuses a better root here
= It belongs on ports towards access switches.
? Where does the gateway of a VLAN ideally lie?
- As far away from the root as possible :: That makes every path longer.
+ On the STP root of this VLAN
- On an access port of any floor :: It would be lost with this switch.
- On the DHCP server of the company :: It only names the gateway.
= Otherwise frames take detours.
? A port is *err-disabled* with the reason `bpduguard`. What is the first step?
- Enter shutdown and no shutdown on this port :: It would close again at the next BPDU.
+ Remove the switch behind this port
- Turn off BPDU guard until the evening :: The switch would be in the tree until then.
- Replace the patch cable of this socket :: The cable has delivered the BPDU.
= First the cause, then the port.
? Three switches have the same MST name and revision, but one shows another digest. What differs?
- Its bridge priority in instance 0 :: Priorities are not part of the digest.
- The VLANs allowed on its trunks :: The digest knows nothing of trunks.
- The speed of its uplinks to the core :: It changes the cost, not the region.
+ Its mapping of VLANs to instances
= The digest is calculated from exactly this table.
? One MAC address jumps constantly between two access ports. What is the most probable cause?
+ Two devices with the same MAC address
- A loop between the two core switches :: Many addresses would jump then.
- A bundle in which one cable is missing :: The address would stay on the bundle.
- An ageing time of more than 300 seconds :: It makes entries more stable, not less.
= Often a virtual machine that was copied with its address.
? A switch is reachable from its own subnet only. Which line is missing?
- `transport input ssh` :: Then no login would work from anywhere.
- `spanning-tree mode rapid-pvst` :: The mode has nothing to do with the management address.
+ `ip default-gateway`
- `ntp server` :: Only the time would be wrong.
= The switch needs a way out for its own replies.
? Which statement about mirror ports is right?
- They also copy damaged frames :: The switch discards them beforehand.
- They increase the bandwidth :: They need additional bandwidth.
+ They may silently lose copies
- They encrypt each of the copies :: The copy is readable like the original.
= Gaps in the capture may come from this.
? Why does routed access limit faults?
- It has no uplinks to other switches :: It has routed ones.
- It needs no switches on the floors :: There is one on every floor.
- All devices share one single VLAN :: That would be the opposite.
+ Broadcasts end at the access switch
= Layer 3 begins directly at the edge.
