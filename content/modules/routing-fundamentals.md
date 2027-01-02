%% router-internals | How Routers Work Inside | Control, data and management plane.
== three-planes | Three planes | 12
@goals
- Assign processes to control, data and management plane
- Explain FIB and adjacency table
- Justify why the control plane needs protection
@terms
- Data plane: forwards packets, in hardware on larger devices
- Control plane: calculates the paths, for example with OSPF
- Management plane: access by administrators and monitoring
- FIB: Forwarding Information Base, the forwarding table derived from the routing table
@theory
### Thinking and doing
A router does two very different things. It **decides** which way is best: rarely, but with complicated calculation. And it **forwards**: millions of times per second, but always in the same simple way. That is why the work is divided:

| Plane | Task | Examples | Where |
|---|---|---|---|
| Control | knowing the paths | OSPF, BGP, ARP, STP | main processor |
| Data | moving packets | lookup, TTL − 1, new MAC header | forwarding chips |
| Management | operating the device | SSH, SNMP, logging | main processor |

### From the routing table to the FIB
The control plane collects routes in the **routing table** (RIB). From it, a table optimised for quick lookup is created: the **FIB**. In addition there is the **adjacency table** with the finished Ethernet header for each neighbour: source MAC, destination MAC, type. For a packet, the chip looks up the destination in the FIB, receives a pointer to the header, writes it in front of the packet, lowers the TTL, and is finished.

Formerly the processor handled every packet itself (*process switching*). Today this only happens for exceptions: packets *to* the router, TTL expired, unknown options, missing ARP entry. Such packets are called **punted**.
### Why this matters to you
If someone floods the router with packets addressed to it, the **processor** is overloaded, not the chip. The data plane keeps forwarding for a while. But OSPF hellos are no longer answered, neighbours give up, routes vanish. The network fails although the line was never full. That is why larger routers limit traffic to the control plane (*control plane policing*) and permit SSH and SNMP only from the management network.
@example Ping bad, network good
A customer complains that the provider’s router answers pings with 80 ms and 5 % loss. Traceroute shows the same at this hop, but at the *destination* 12 ms and no loss. The router forwards in hardware without delay; answering pings is done by the busy processor with the lowest priority. High values at an intermediate hop mean nothing if the hops behind it are good.
@check
?sort Assign the tasks to the planes.
+ Control plane: OSPF calculates paths; BGP receives routes
+ Data plane: Lower the TTL; Look up the destination in the FIB
+ Management plane: SSH login; SNMP query
= Knowing, moving, operating.
? What does the adjacency table contain?
- The neighbours that speak OSPF with the router :: That is the neighbour table of OSPF.
+ The finished layer 2 header per neighbour
- The MAC addresses of all hosts on the Internet :: A router only needs those next to it.
- The users who are allowed to log in to the router :: That belongs to the management plane.
= The chip only needs to copy it in front of the packet.
? Traceroute shows 5 % loss at hop 4, none at hop 7 (the destination). Assessment?
- Hop 4 is defective and has to be replaced soon :: It forwards everything without loss.
- The destination can only be reached now and then :: There is no loss at the destination.
- The line between hop 4 and hop 7 is overloaded :: Then hop 7 would show loss as well.
+ Harmless: hop 4 only answers with low priority
= Loss on the path would also be visible at all hops behind it.

== boot-and-config | Start-up and configuration | 11
@goals
- Follow the start-up sequence
- Distinguish the storage areas
- Regain access to a router whose password is unknown
@terms
- ROM: contains the first start program and hardware test
- Flash: holds the operating system
- NVRAM: holds the startup configuration
- RAM: running configuration and tables, lost on power-off
@theory
### From power to forwarding
1. **POST** (from ROM): test of the hardware.
2. **Bootstrap** (from ROM): looks for the operating system.
3. **Operating system** from flash into RAM.
4. **Startup configuration** from NVRAM into RAM; it becomes the running configuration.
5. **Interfaces** come up, connected routes appear.
6. **Routing protocols** find neighbours and exchange routes.

Only after step 6 does the router know everything again. Between power-on and full operation, several minutes can pass. If a second router takes over in the meantime, this does not matter.

If the operating system is missing, the router ends up in **ROMMON**, a minimal environment for repair. If the startup configuration is missing, it asks for an initial set-up.
### The essential lines of a new router
```
hostname R1
interface g0/0
 description LAN OFFICE
 ip address 10.1.0.1 255.255.255.0
 no shutdown
interface g0/1
 description TO PROVIDER, CONTRACT 4711
 ip address 203.0.113.2 255.255.255.252
 no shutdown
ip route 0.0.0.0 0.0.0.0 203.0.113.1
```

Router interfaces are **switched off** when delivered, unlike switch ports. `no shutdown` is therefore the most frequently forgotten line. The *description* costs ten seconds and saves the search for the provider’s contract number during a failure.
### Password lost
On many routers you interrupt the start, tell the device to *ignore the startup configuration*, log in without a password, load the configuration, and set a new password. This works only with physical access to the console. The conclusion is clear: whoever can touch the router owns it. Lock the cabinet.
@example Two minutes of silence
After a power cut, the switch is ready after 90 seconds, the router needs four minutes. Phones register with the external telephone system in vain and then only try again after 10 minutes. Seen from the outside: “14 minutes of failure because of a one-second power cut”. A small uninterruptible power supply for the network cabinet costs less than the time spent by the first three callers.
@check
?order Put the start-up in order.
+ Hardware test from ROM
+ Load the operating system from flash
+ Load the startup configuration from NVRAM
+ Activate interfaces
+ Exchange routes with neighbours
= From the hardware to the knowledge of the network.
? A new router has an address on g0/0, but the interface is “administratively down”. What is missing?
+ no shutdown
- ip routing :: Routers forward from the start.
- a description :: It only helps people.
- a longer cable :: “Administratively” means: by configuration.
= Router interfaces are off when delivered.
? Where is the running configuration stored?
- In ROM :: There is only the start program.
- In flash :: The operating system is there.
+ In RAM
- In NVRAM :: This is where the startup configuration is.
= It is lost on restart if it was not saved.

== challenge | Challenge: which plane is failing? | 9
@text
Four reports about four different routers:

- **A**: Users work normally. SSH to the router is refused; monitoring receives no values.
- **B**: CPU at 99 %. OSPF neighbours are lost and return every few minutes. Users have interruptions each time.
- **C**: Routing table and neighbours are perfect, CPU at 3 %. Packets of one line card do not arrive at all.
- **D**: After a restart, all interfaces are down and the host name is “Router”.
@quiz
?match Assign the faulty area.
+ A -> Management plane
+ B -> Control plane
+ C -> Data plane
+ D -> Lost startup configuration
= Observe what works and what does not.
? What is a sensible first measure for B?
- Double the speed of the line to the provider :: The line is not the bottleneck.
+ Find out which traffic hits the router itself
- Enter all OSPF routes as static routes instead :: The processor would still be at 99 %.
- Replace the line cards of the router one by one :: The data plane works.
= The processor is overloaded, not the line. Then limit this traffic.
? Why do users not notice anything in case A?
- The users are connected to another router :: The report speaks of this one.
- SSH and SNMP belong to the data plane :: They belong to the management plane.
- A second router has taken over the work :: Nothing in the report points to one.
+ Forwarding does not need SSH or SNMP
= The planes work separately.
? What do you check in case D before entering everything anew?
+ Whether there is a backup of the configuration
- Whether the MAC addresses of the PCs have changed :: They have nothing to do with the router’s start.
- Whether the DNS root servers can be reached :: With all interfaces down, nothing can be reached.
- Whether the TTL of the packets is high enough :: No packets leave the router.
= Restore first, then clarify why the startup configuration was missing.

%% routing-table-depth | The Routing Table in Depth | Everything a line can tell you.
== reading-entries | Source, prefix, distance and metric | 13
@goals
- Interpret each part of an entry
- Predict which source wins
- Distinguish administrative distance from metric
@terms
- Administrative distance: trustworthiness of a source, the lower value wins
- Metric: cost of a path within one routing protocol
- Candidate: a route that would like to enter the table
@theory
### Reading one line
```
O    10.3.0.0/24  [110/20]  via 10.0.12.2, 00:14:07, GigabitEthernet0/1
│    │             │   │        │           │         └ exit interface
│    │             │   │        │           └ age
│    │             │   │        └ next hop
│    │             │   └ metric (cost within OSPF)
│    │             └ administrative distance
│    └ destination network
└ source: O = OSPF, C = connected, S = static, B = BGP
```

::terminal net=ospf dev=R1 | Enter: show ip route. Identify source, distance and metric of each line.
### Two numbers, two questions
**Administrative distance** answers: *Whom do I believe?* It compares **sources**.

| Source | Distance |
|---|---|
| Directly connected | 0 |
| Static | 1 |
| External BGP | 20 |
| EIGRP | 90 |
| OSPF | 110 |
| IS-IS | 115 |
| RIP | 120 |
| Internal BGP | 200 |

**Metric** answers: *Which path is shorter?* It compares paths **of the same source**. An OSPF cost of 20 and a RIP hop count of 2 cannot be compared: apples and pears.
### The selection
1. For the **same prefix**: lowest distance.
2. At equal distance: lowest metric.
3. At equal metric: use both (load sharing).

Only the winner enters the table. The loser waits invisibly and moves up when the winner disappears.

Important: this contest only takes place for the *same* prefix. 10.3.0.0/24 and 10.3.0.0/16 are different destinations; both are entered, and when forwarding, the longer one wins, regardless of the distance.
@example The forgotten static route
After a conversion, the network runs OSPF. One site is nevertheless reached over the old, slow line. OSPF knows the better path, but the table says `S 10.8.0.0/24 [1/0]`. The static route from the time before OSPF has distance 1 and beats OSPF with 110, however good its path may be. After `no ip route …` the OSPF route appears immediately. It had been waiting all the time.
@check
? OSPF (110) and RIP (120) both know 10.5.0.0/24, RIP with 1 hop, OSPF with cost 50. Which enters the table?
- RIP, because 1 is smaller than 50 :: Metrics of different protocols are not comparable.
- Both, and the router alternates :: Only equal routes of one source are shared.
+ OSPF, its distance is lower
- Neither, until one of them is deleted :: The router decides by itself.
= The source is compared first.
? In [110/20], what is the 20?
- The prefix length :: It stands behind the network, after the slash.
+ The metric
- The age in seconds :: The age comes later in the line.
- The distance :: That is the first number.
= Distance/metric.
? The table contains 10.3.0.0/16 (static, distance 1) and 10.3.7.0/24 (OSPF, 110). Which is used for 10.3.7.9?
- The static route, since its distance is lower :: Distance only compares the same prefix.
- Both in turn, since both of them match :: Only the best match is used.
- The default route, to avoid a conflict :: There is no conflict.
+ The OSPF route, its prefix is longer
= When forwarding, the prefix length counts first; distance only decides about entry for the same prefix.
@practice Read R1’s table | terminal net=ospf dev=R1
Run `show ip route` on R1.
?input Via which next hop does R1 reach 10.3.0.0/24?
+ 10.0.12.2
= Over R2; the direct link has the higher cost.
?input Which metric does this route have?
+ 3
= Three outgoing links with a cost of 1 each: R1→R2, R2→R3, R3→LAN.
? How do you recognise a directly connected network?
+ By the letter C
- By the letter O :: O stands for OSPF.
- By the metric 110 :: 110 is the distance of OSPF.
- By the next hop 0.0.0.0 :: No next hop is shown for it.
= Connected networks have the distance 0.

== recursive-lookup | Recursive lookups | 11
@goals
- Resolve a next hop that is not directly connected
- Explain when a route is not entered in the table
- Recognise the danger of a circular dependency
@terms
- Recursive lookup: the next hop is itself looked up in the table
- Exit interface: the interface through which the packet finally leaves
@theory
### Looking up twice
```
S  10.9.0.0/16   [1/0]    via 10.255.0.9
O  10.255.0.9/32 [110/3]  via 10.0.12.2, g0/1
C  10.0.12.0/30           is directly connected, g0/1
```

Packet to 10.9.4.4: first line, next hop 10.255.0.9. This is not directly connected, so it is looked up in turn: second line, next hop 10.0.12.2. That one is connected via g0/1. The packet leaves g0/1 with the MAC address of 10.0.12.2.

The **recursive lookup** allows a next hop to be “far away”. Why should you want that? The address 10.255.0.9 is the *loopback* of a router with two paths to it. If one fails, OSPF changes line 2, and line 1 continues to be right without anyone touching it. BGP practically always works this way.
### Not reachable → not in the table
If the next hop cannot be resolved, the route is not used and does not appear in the table. It is still in the configuration. If you miss a configured route in `show ip route`, first check the next hop: typing error? interface down? wrong subnet?

Our simulator is stricter than a real router: it only accepts next hops that are directly connected.
### The snake that bites its tail
Danger: the route *to the next hop* must not run via the route itself.

```
S 0.0.0.0/0 via 10.7.0.1       and 10.7.0.1 is reachable only through … 0.0.0.0/0
```

Routers recognise this and discard the route. In a tunnel, however, it can flap: the tunnel comes up, the route to the far end of the tunnel now leads *into the tunnel*, the tunnel fails, the route returns, the tunnel comes up … The message is `%TUN-5-RECURDOWN`. The remedy: reach the tunnel’s far end by a specific route *outside* the tunnel.
@example The route that did not want to appear
A trainee enters `ip route 10.40.0.0 255.255.0.0 10.0.21.2` and does not find it in the table. They enter it again, restart the router, nothing. The next hop should be 10.0.12.2. 10.0.21.2 is not reachable from anywhere, so the router does not use the route, without any message. Two digits swapped, 40 minutes lost.
@check
? A static route is in the configuration but not in the routing table. What do you check first?
- Whether the router still has enough memory :: One route needs next to nothing.
- Whether the destination answers to pings :: The router does not test the destination.
+ Whether the next hop is reachable
- Whether the DNS server knows the network :: Routes work without names.
= A route without a reachable next hop is not used.
? What is the advantage of using a loopback address as the next hop?
- The packet needs one router less on its way :: The way stays the same.
+ The route survives the failure of a link
- The router saves the lookup in its table :: It even looks up twice.
- The bandwidth of both links is added up :: The next hop does not change any bandwidth.
= Only the way to the loopback changes.
? A tunnel comes up and fails every 20 seconds. Which cause fits?
- The cable between both offices is too long :: A tunnel runs over the Internet, not over one cable.
- The metric of the tunnel has the value 0 :: This does not switch anything off.
- The tunnel has the wrong MAC address :: Tunnels work without one.
+ The way to its far end leads into the tunnel
= A circular dependency.

== challenge | Challenge: ten packets, one table | 11
@text
```
C   10.0.0.0/30       directly connected, g0/1
C   10.1.0.0/24       directly connected, g0/0
S   10.0.0.0/8        [1/0]    via 10.0.0.2
O   10.2.0.0/16       [110/12] via 10.0.4.2, g0/2
O   10.2.8.0/21       [110/30] via 10.0.8.2, g0/3
S   10.2.9.40/32      [1/0]    via 10.0.0.2
S   10.2.200.0/24     [1/0]    Null0
S*  0.0.0.0/0         [1/0]    via 10.0.8.2
C   10.0.4.0/30       directly connected, g0/2
C   10.0.8.0/30       directly connected, g0/3
```
@quiz
?sort Through which interface does the packet leave?
+ g0/0: 10.1.0.77
+ g0/1: 10.77.1.1; 10.2.9.40
+ g0/2: 10.2.7.255; 10.2.16.1
+ g0/3: 10.2.9.41; 10.2.15.3; 8.8.8.8
+ Discarded: 10.2.200.9
= The longest matching prefix always decides: 10.2.8.0/21 covers 10.2.8.0 to 10.2.15.255.
? Why does 10.2.9.40 not take the /21 route?
- Static routes are always asked first :: The source only matters for the same prefix.
+ The /32 is more specific
- The /21 does not contain this address :: It reaches up to 10.2.15.255.
- The metric of the /32 is lower :: Metrics are not compared across prefixes.
= The prefix length decides, not the source.
? What is the purpose of the Null0 line?
+ Packets to 10.2.200.0/24 are to be discarded
- It marks a line that contains a typing error :: Null0 is entered on purpose.
- It leads to the router’s default gateway :: That is the line with S*.
- It counts the packets to 10.2.200.0/24 :: It throws them away.
= For example a network that has been switched off.
? OSPF additionally learns 10.0.0.0/8 with cost 5. What changes?
- The OSPF route replaces the static one :: 110 is worse than 1.
- Both are used, each for half of the packets :: Their distances differ.
- The default route disappears from the table :: It is another prefix.
+ Nothing, the static route stays
= 1 < 110.

%% longest-match | Longest Prefix Match | The one rule that always applies.
== matching-binary | Matching in binary | 11
@goals
- Prove which entry matches best
- Use /32 and /0 deliberately
- Explain why the order of entries does not matter
@terms
- Longest prefix match: of all matching routes, the one with the longest prefix wins
- Host route: /32, exactly one address
- Default route: /0, matches everything
@theory
### Counting bits
The router compares the destination with every route, but only the first *n* bits, where *n* is the prefix length. Destination 172.16.45.7:

| Route | Compared bits | Match? |
|---|---|---|
| 172.16.0.0/16 | 172.16 | yes |
| 172.16.32.0/19 | third octet: 001\|01101 against 001\|00000 | yes |
| 172.16.44.0/23 | 0010110\|1 against 0010110\|0 | yes |
| 172.16.46.0/24 | 45 against 46 | no |
| 0.0.0.0/0 | nothing to compare | yes |

Four routes match, and **/23** is the longest. That it is at the bottom of the table does not matter: the router does not read from top to bottom, as an access list does.

In decimal it is quicker: 172.16.44.0/23 covers .44.0 to .45.255. 45.7 lies within.
::lpmview ip=10.2.9.41 | Remove the winner and watch which entry takes over. Green bits match, the first red one ends the comparison.
### The extremes
- **/32**: a single host. Useful for special treatment of one server, for loopback addresses, or to block one address by `Null0`.
- **/0**: zero bits have to match, so it always matches, but is always the *worst* match. Precisely what a last resort should be.
### Why this rule?
It permits **exceptions**. One large route says “everything from 10.0.0.0/8 to headquarters”, one small one says “but 10.5.5.0/24 is here”. You do not need to write the rest down 255 times. The entire Internet works on this principle: a small prefix announced by a customer overrides the provider’s large one.
@example Emergency stop with a host route
At 11 p.m. a server under attack is overloading the line to the data centre. The router needs nothing more than one line: `ip route 198.51.100.44 255.255.255.255 Null0`. All packets to it are discarded at the edge, and the remaining 253 servers work again. The next morning the line is deleted. No access list, no change to the large routes.
@check
? 10.0.0.0/8, 10.4.0.0/14 and 10.6.0.0/15 are in the table. Which is used for 10.7.1.1?
- 10.4.0.0/14 :: It matches (10.4–10.7), but there is a longer one.
- 10.0.0.0/8 :: It matches, but it is the shortest.
+ 10.6.0.0/15
- None of them :: All three match.
= /15 covers 10.6 and 10.7.
? What role does the order in the routing table play?
- The first match counts :: That applies to access lists.
+ None, the length decides
- The last match counts :: The table is not read like a list.
- The newest entry counts :: The age plays no part.
= Routers always look for the best match.
?input Which prefix length does a route to exactly one host have?
+ /32
= All bits must match.

== traffic-steering | Steering with specific prefixes | 10
@goals
- Shift traffic without changing metrics
- Use the split-default technique
- Estimate the side effects of more specific routes
@terms
- Traffic engineering: deliberately distributing traffic over paths
- Split default: 0.0.0.0/1 and 128.0.0.0/1, together more specific than /0
@theory
### An additional route as a switch
All traffic to headquarters runs over line A. The backup server should use line B. Instead of changing metrics, which would affect *everything*, you add one line:

```
ip route 10.0.0.0   255.255.0.0       10.255.1.2     all: line A
ip route 10.0.30.20 255.255.255.255   10.255.2.2     backup server: line B
```

This only affects packets *to* the backup server. The return direction is decided by headquarters, which needs a matching route of its own; otherwise replies come over line A. That is not wrong, but firewalls may dislike it.
### Half the Internet left, half right
With two providers, `0.0.0.0/1` and `128.0.0.0/1` can be distributed to two lines, plus a `/0` on each for a failure. It is coarse but simple. VPN programs use the same trick differently: they set both halves into the tunnel. Both are more specific than the default route, which remains untouched. When the tunnel ends, the two lines disappear, and everything is as before.
### Side effects
- **Forgotten exceptions**: an old /32 still takes precedence in two years’ time, when the server has long since moved. Document every one with a reason and a date.
- **If line B fails**, the /32 disappears (its next hop is no longer reachable) and the /16 takes over. That is desirable. If the failure occurs *further away*, the /32 stays, and the packets vanish.
- **Too many** exceptions make the table unreadable. If you need more than a handful, a routing protocol with a sensible metric is better.
@example VPN on, printer off
As soon as an employee starts the VPN, the printer at home at 192.168.1.30 is unreachable. The VPN program has not only set the two halves but also 192.168.0.0/16 into the tunnel, because the company uses it. The home network is 192.168.1.0/24, connected, /24, hence more specific than /16. It should work, but the program additionally blocks local traffic by a rule. Reading the routing table has shown that routing is *not* the cause.
@check
? You want only the traffic to one server to take another path. What is the smallest intervention?
- Change the metric of all routes to headquarters :: This affects everybody.
- Delete the default route on the site router :: All unknown destinations would be lost.
- Move the server into a VLAN of its own :: The path to it stays the same.
+ A /32 route to it via the other path
= Only one address is affected.
? Why do VPN programs often set 0.0.0.0/1 and 128.0.0.0/1?
+ They beat the default route without deleting it
- The system does not permit a second /0 route :: Several are allowed, with different metrics.
- One half stays outside the tunnel for safety :: Both halves lead into the tunnel.
- Two smaller routes are looked up more quickly :: Speed plays no part here.
= The original default route stays in the table.
? What must you consider with a /32 exception in one direction?
- It automatically applies in both directions :: Each router only knows its own table.
- It changes the MAC address of the server :: Routes do not change any device.
+ The other side decides about the way back
- It only works for connections over TCP :: Routes do not look at the protocol.
= Every router decides only about the next section.

== challenge | Challenge: move one server with one route | 10
@text
Site router R1:

```
10.0.0.0/8        via 10.255.1.2   (line A, 100 Mbit/s, nearly full)
0.0.0.0/0         via 10.255.1.2
connected: 10.255.1.0/30 (A), 10.255.2.0/30 (B, 50 Mbit/s, idle)
```
On the other side: HQ router with 10.255.1.2 on line A and 10.255.2.2 on line B, route to the site 10.7.0.0/24 via 10.255.1.1. The video server 10.0.40.9 causes 60 % of the load on line A, mostly *from* headquarters *to* the site.
@quiz
? The load comes from headquarters to the site. On which router is the decisive route needed?
- On R1 at the site :: It decides about the other direction.
+ On the HQ router
- On the video server :: It only knows its gateway.
- On the PCs at the site :: They only receive.
= The direction with the load is decided there.
? A /32 to the destination does not help at HQ, because the destinations are all PCs at the site. What is a sensible way?
- Give the video server a second address in the same network :: The destinations stay the same.
- Remove the default route on the HQ router for a while :: The site has a route of its own.
- Increase the TTL of the video packets at the server :: The TTL does not choose a path.
+ Give the displays their own prefix and steer it over B
= Ordinary routing looks at the destination. Routing by source is policy-based routing, discussed later in this module.
? The displays are in 10.7.0.192/26. Which route do you enter at HQ?
+ 10.7.0.192/26 via 10.255.2.1
- 10.0.40.9/32 via 10.255.2.1 :: This is the source, not the destination.
- 10.7.0.0/24 via 10.255.2.2 :: This is HQ’s own address, and the whole site.
- 0.0.0.0/0 via 10.255.2.1 :: The /24 over line A would still win.
= More specific than the /24 over line A.
? Line B fails at the interface. What happens to the video traffic?
- It is lost until line B is repaired :: The dead route leaves the table.
- It goes to the Internet by default :: The /24 is more specific than the default.
+ It takes the /24 over line A again
- It waits in the buffer of the router :: Buffers hold milliseconds, not failures.
= The more specific route disappears together with its next hop.

%% static-routing | Static Routing in Depth | Simple, predictable, unforgiving.
== next-hop-forms | Next hop, exit interface or both | 31
@goals
- Choose the right form per link type
- Explain what goes wrong with an exit interface on Ethernet
- Name strengths and limits of static routes
@terms
- Exit interface: the route only names the port, not the neighbour
- Fully specified route: next hop and exit interface
@theory
### Three spellings
```
ip route 10.2.0.0 255.255.0.0 10.0.12.2            next hop
ip route 10.2.0.0 255.255.0.0 Serial0/0            exit interface
ip route 10.2.0.0 255.255.0.0 g0/1 10.0.12.2       both
```

- **Next hop**: the normal form. The router resolves the address by ARP.
- **Exit interface only**: suitable for genuine point-to-point links with only one possible receiver. On **Ethernet** it is a mistake: the router believes that *all* of 10.2.0.0/16 is on this cable, and sends an ARP request for each individual destination. That only works if a neighbour answers with proxy ARP, and fills the ARP cache with thousands of entries.
- **Both**: precise and robust. With IPv6 link-local next hops it is mandatory.
### A complete example, table by table
Three routers in a row, a network at each end. The links are `10.0.12.0/30` and `10.0.23.0/30`:

```
PC 10.1.0.10 ── R1 ── .1  10.0.12.0/30  .2 ── R2 ── .1  10.0.23.0/30  .2 ── R3 ── SRV 10.9.0.5
```

Before you type, ask every router the same two questions: do you know the server’s network, and do you know the PC’s network?

| Router | 10.1.0.0/24 (PC) | 10.9.0.0/24 (server) | Missing routes |
|---|---|---|---|
| R1 | connected | unknown | 1 |
| R2 | unknown | unknown | 2 |
| R3 | unknown | connected | 1 |

That makes four lines, two for the way there and two for the way back:

```
R1  ip route 10.9.0.0 255.255.255.0 10.0.12.2      there
R2  ip route 10.9.0.0 255.255.255.0 10.0.23.2      there
R3  ip route 10.1.0.0 255.255.255.0 10.0.23.1      back
R2  ip route 10.1.0.0 255.255.255.0 10.0.12.1      back
```

After the first two lines the server already receives every ping, and the PC still sees nothing. Most people start to doubt the outward way at this point, although it is finished.
### Strengths
Static routes need no processing power and no neighbours, do not reveal anything, and never change by themselves. For a branch with one exit, they are the best solution: one line.
### Limits
They do not react. If the line is interrupted *behind* the neighbour, the route remains in place and sends packets into nothing. With *n* networks, every router needs a line for each remote network: for 10 routers that is soon 100 lines, all by hand, all in both directions.

Rule of thumb: up to three or four routers without redundant paths static, above that a routing protocol. At the edges, static routes also have their place in large networks.
@example 4,000 ARP entries
A router’s memory is full. `show arp` displays 4,000 entries on g0/1, all with the same MAC address. Someone entered `ip route 0.0.0.0 0.0.0.0 g0/1` without a next hop. For every website visited, the router asks for its MAC address, and the provider’s router answers each time with proxy ARP. After adding the next hop, one single entry remains.
@check
? Why is “ip route 0.0.0.0 0.0.0.0 g0/1” problematic on Ethernet?
- A default route always needs a metric :: It works without one.
+ It sends one ARP request per destination
- The port g0/1 is reserved for local networks :: Any port can lead outward.
- The route forms a loop with itself :: The packets do leave the router.
= Without a next hop it considers all destinations local.
? For which network is static routing best suited?
- 50 routers with redundant paths between them :: Too many lines, and no reaction to failures.
- The backbone between Internet providers :: There, routes change every second.
- A data centre with hundreds of links :: Nobody can maintain this by hand.
+ A branch with exactly one way out
= One route is sufficient and never changes.
? The line fails two hops away. What does the static route do?
+ It stays and sends packets into nothing
- It looks for another path by itself :: It contains only one path.
- It disappears after 180 seconds :: That is how RIP behaves.
- It reports the failure to all users :: Routes do not send any messages.
= It only notices whether its own link is up.

@lab cli-static-chain

== floating-and-null | Floating routes and null routes | 12
@goals
- Build a backup path with a higher distance
- Prevent loops in summaries by a null route
- Test the switchover
@terms
- Floating static route: a static route with increased distance as a reserve
- Null route: route to nowhere
- Fallback: automatic return to the main path
@theory
### A route in reserve
Main path: 10.255.1.2. Reserve: 10.255.2.2. If you enter both equally, the router uses both. But if the second one has a **higher distance**, it “floats” above the table:

```
ip route 10.0.0.0 255.0.0.0 10.255.1.2          distance 1
ip route 10.0.0.0 255.0.0.0 10.255.2.2 10       distance 10
```

As long as the first is valid, the second is invisible. If the link to 10.255.1.2 fails, the first route disappears, and the second takes its place. When the line returns, it changes back automatically.

If the main path comes from OSPF (110), the reserve needs a *higher* value than 110, such as 200. With the usual 1 it would immediately displace OSPF: a popular mistake.

**Both sides** need it. If only the branch switches over, headquarters continues to send its replies to the dead line.
::floatroute distance=1 | Set the reserve up correctly. Then let the main route fail near the router and further away.
### Null0 as a safety net
A branch router has 10.7.0.0/24 to 10.7.3.0/24 and the default route to headquarters. Headquarters has *one* route 10.7.0.0/16 to the branch. A packet for 10.7.99.1 arrives:

- without protection: the branch does not know it → default route → back to headquarters → back … until the TTL ends. Every such packet uses the line up to 250 times.
- with `ip route 10.7.0.0 255.255.0.0 Null0`: discarded immediately. The existing /24 networks are more specific and unaffected.
### The same on a Linux router
Linux knows no administrative distance. The **metric** does both jobs, and the lower value wins:

```
# sysctl -w net.ipv4.ip_forward=1
# ip route add 10.9.0.0/24 via 10.0.12.2
# ip route add 10.9.0.0/24 via 10.0.13.2 metric 200
# ip route show 10.9.0.0/24
10.9.0.0/24 via 10.0.12.2 dev wan
10.9.0.0/24 via 10.0.13.2 dev bak metric 200
```

Two surprises await you, and we have checked both on a real system:

- If you switch the interface off and on again, a route entered by hand is **gone** and does not return. Only the configuration file or a routing service brings it back.
- If only the cable is dead, the route stays and is merely marked `linkdown`. Packets continue to go there and are lost. `sysctl -w net.ipv4.conf.all.ignore_routes_with_linkdown=1` lets the reserve take over.
### Test
Pull the cable, do not merely think it through. Test: does the reserve take over, do replies come back, how many pings are lost, and does it switch *back*? In our simulator you can switch off a port and watch the table.
@example The reserve that was the main path
A branch has fibre and an LTE backup. The LTE bill is 1,400 € in the first month. In the configuration, both routes have distance 1: half the traffic ran over LTE all the time. One number at the end of the line, `ip route … 10`, and LTE is only used in an emergency. Nobody had noticed because “everything worked”.
@check
? The main path is learned by OSPF. Which distance does the floating static reserve need?
- 1 :: It would displace OSPF at once.
- 100 :: It would beat OSPF.
+ 200
- 0 :: This is reserved for connected networks.
= Only a higher value lets OSPF take precedence.
? Only the branch has a floating route. The main line fails. What happens?
- Everything works as before, only more slowly :: The way back is dead.
- Neither requests nor replies leave their router :: The branch does send over the reserve.
- Headquarters is informed and changes as well :: Static routes do not talk to each other.
+ Requests arrive, but the replies are lost
= Headquarters keeps sending to the dead line.
? What does the null route for the summarised prefix prevent?
- That anyone reaches the existing subnets :: They are more specific and stay reachable.
+ That packets to unused parts circle
- That the router uses its default route at all :: Only for this prefix it is no longer used.
- That OSPF finds neighbours in this prefix :: Hellos do not depend on it.
= More specific existing routes stay effective.

== challenge | Challenge: a branch with automatic fallback | 26
@lab branch-backup

%% default-routing | Default and Edge Routing | The way out.
== designing-defaults | Placing default routes | 11
@goals
- Place defaults without creating loops
- Compare active-standby with load sharing for two providers
- Decide where default routes belong and where they do not
@terms
- Default route: 0.0.0.0/0, the way for everything unknown
- Stub network: a network with only one exit
- Active-standby: one provider in use, one in reserve
@theory
### Pointing outward, always
A default route says: “whoever I do not know is out there.” That works if all defaults point in the *same* direction, towards the exit:

```
branch ──default──► HQ ──default──► firewall ──default──► provider
```

The way back requires **specific** routes: the firewall knows 10.0.0.0/8 via HQ, HQ knows 10.7.0.0/16 via the branch.

The classic mistake: two routers with default routes pointing to *each other*. For every unknown destination, the packet plays ping-pong until the TTL is used up. In traceroute you see the same two addresses alternating.

The routers of large providers have **no** default route. They know all of the Internet’s approximately one million prefixes. If a destination is not among them, it does not exist.
### Two providers
| | Active-standby | Load sharing |
|---|---|---|
| Configuration | floating default route | two equal defaults, or a split by destination |
| Bandwidth used | one line | both |
| Predictability | high | lower |
| Problem | reserve unused and thus unnoticed when faulty | a conversation must stay on *one* line |

The last point matters with NAT: each provider gives you other public addresses. If a connection changed its line in the middle, its source address would change, and the other side would no longer recognise it. Therefore distribute per *connection*, never per packet.

For small companies: active-standby, and test the reserve monthly. For larger ones: BGP with your own address block, the subject of the next module.
@example Ping-pong at 3 a.m.
A monitoring system reports 40 % load on a line between two routers at night, when nobody is working. A misconfigured camera sends every second to an address that has not existed for years, 10.200.0.9. R1 has a default to R2, R2 has a default to R1. Each packet crosses the line 255 times. One /8 null route on R2, and the load disappears.
@check
? Two routers have default routes pointing to each other. What happens to a packet for an unknown destination?
+ It circles until its TTL has expired
- It is discarded by the first router :: The first router does have a route.
- It reaches the Internet after a detour :: Neither of them leads outward.
- It is stored until a route appears :: Routers do not store packets.
= Neither knows better than the other.
? Why does the backbone of a large provider need no default route?
- It only forwards local traffic within one city :: It connects whole countries.
- Default routes are forbidden for providers :: Nobody forbids them.
- Its routers forward by MAC addresses only :: They forward by prefix.
+ It knows all prefixes of the Internet
= Unknown there means: does not exist.
? Why must a connection behind NAT with two providers stay on one line?
- The MAC address of the server would change :: Nobody beyond the first hop sees it.
- The name in DNS would become invalid :: The name belongs to the destination.
+ Its public source address would change
- One of the two lines is always slower :: This alone would not break a connection.
= The other side assigns packets by address and port.

== tracking | Tracking reachability | 11
@goals
- Withdraw a route when the far end fails
- Choose suitable test targets
- Set thresholds that avoid flapping
@terms
- Tracking: a route depends on the result of a test
- Probe: regular test, usually a ping
- Flapping: constant switching back and forth
@theory
### The link is up, but the Internet is gone
Your router’s cable leads to the provider’s modem. If the fibre is severed *behind* the modem, the modem stays on, the interface remains *up*, and the static route remains valid. The floating route never comes into play. This is the most common reason why paid-for backup lines do not help in an emergency.
::floatroute distance=10 | Choose the failure two stations further on, first without and then with tracking.
### Asking instead of believing
```
ip sla 1
 icmp-echo 9.9.9.9 source-interface g0/1
 frequency 5
ip sla schedule 1 life forever start-time now
track 1 ip sla 1 reachability
 delay down 15 up 60
ip route 0.0.0.0 0.0.0.0 203.0.113.1 track 1
ip route 0.0.0.0 0.0.0.0 198.51.100.1 10
```

Every 5 seconds a ping goes out over the main line. If it fails for 15 seconds, the route is withdrawn, and the floating one takes over. If it works for 60 seconds, back again.
### Which target?
- **Not** the provider’s next router alone: it may respond although everything behind it is dead.
- **Not** a single server on the Internet: if *it* is under maintenance, you switch over needlessly.
- **Best**: two or three stable targets, and switch only if *all* fail.

And the test must run **over the line being tested**, with a fixed route or source interface. Otherwise the ping after the switchover runs over the backup line, succeeds, the router switches back, fails, switches over … **flapping** every 20 seconds.
### Hysteresis
Switch over quickly, switch back slowly: `delay down 15 up 60`. A line that comes and goes should first prove that it is stable. Every change breaks all existing connections, since the public address changes.
@example The backup that never came
Fibre fails, LTE backup is ready, and still the company is offline for three hours. The excavator hit the cable 400 m away; the modem in the cellar shows three green lights. For the router, everything was in order. Since the conversion with tracking, the next such failure lasts 18 seconds.
@check
? The provider’s fibre fails behind the modem. Why does a simple floating route not help?
- Floating routes only work with IPv6 :: They work with both versions.
+ The interface of the router stays up
- The modem deletes the backup route :: A modem does not know your table.
- LTE does not accept static routes :: It is a line like any other.
= The router only notices failures of its own link.
? Why must the test ping be tied to the main line?
- So that the answer comes back more quickly :: Speed is not the point.
- Because ICMP is not permitted on LTE lines :: It is permitted there, and that is the trap.
- So that no public addresses are wasted :: A ping does not use up any address.
+ Or it succeeds over the backup line
= The test should examine the main line, not “some path”.
? What is the use of “delay up 60”?
+ It waits until the line is stable again
- It limits the line to 60 Mbit/s at first :: The value is a time in seconds.
- It sends 60 test pings at the same time :: The frequency is set elsewhere.
- It switches the backup line off after 60 seconds :: The backup stays available.
= This avoids repeated interruptions.

== challenge | Challenge: failure beyond the first hop | 10
@text
```
track 1 ip sla 1 reachability
ip sla 1: icmp-echo 203.0.113.1           (provider’s router, directly connected)
ip route 0.0.0.0 0.0.0.0 203.0.113.1 track 1
ip route 0.0.0.0 0.0.0.0 192.0.2.1
```
Observations: (1) Even in normal operation, about half of the connections use the expensive backup line. (2) During the last failure at the provider, two hops away, nothing switched over. (3) In a test with 9.9.9.9 as the target, the line changed every 10 seconds.
@quiz
? What is the cause of observation 1?
- The track object refers to the wrong target :: This would show only during a failure.
- The backup line is faster than the main line :: Speed does not influence a static route.
+ The backup route has the same distance
- NAT is missing on the expensive backup line :: Then connections would fail there.
= Both have distance 1. The backup needs a higher one.
? What is the cause of observation 2?
- The provider does not permit any pings :: Then it would have switched at once.
+ The router being tested was still reachable
- The pings are sent at too short intervals :: More pings do not hide a failure.
- The backup line was switched off at that time :: The main route would still have been withdrawn.
= Test further away.
? And of observation 3?
- The target 9.9.9.9 does not exist on the Internet :: It is a public DNS resolver.
- The cable of the main line has a loose contact :: Then the interface would go down, too.
- The distance of the main route is set too high :: It is 1, like every static route.
+ After switching, the ping ran over the backup
= Success over the backup brings the main route back, although it is dead.
? Which target configuration is best?
+ Several Internet targets, bound to the main line
- One web server of an important customer :: If it is under maintenance, you switch for nothing.
- The inside address of the company’s own firewall :: It says nothing about the line.
- The router’s own address 127.0.0.1, tested often :: It always answers.
= Switch only if all of them fail. A single target can fail by itself.
? The backup line is only used in an emergency. What else do you need?
- Nothing more, since the routes are correct now :: The line itself can be dead for months.
- A third line of the same kind for safety :: It would be just as unchecked.
+ Monitoring and a test every month
- A shorter cable to the backup modem :: The length plays no part here.
= An unnoticed fault in the reserve makes it worthless.

%% packet-walk | A Packet’s Walk through the Network | Every rewrite explained.
== address-changes | What changes at every hop | 12
@goals
- Fill in MAC, IP and TTL for each link
- Name what a router rewrites
- Use the table for capture analysis
@terms
- Rewrite: replacing header fields when forwarding
- Hop by hop: from device to device
- End to end: from sender to receiver
@theory
### The rule in one sentence
**IP addresses say where it is going, MAC addresses say who is next.** The IP addresses stay the same from end to end (without NAT), the MAC addresses are new on every link, and the TTL falls by 1 at every router.

::flow net=internet from=PC1 to=WEB | Follow a ping over three routers. Click on the steps and watch source MAC, destination MAC and TTL.

| Section | Source MAC | Destination MAC | Source IP | Destination IP | TTL |
|---|---|---|---|---|---|
| PC1 → R1 | PC1 | R1 inside | PC1 | WEB | 128 |
| R1 → R2 | R1 outside | R2 left | PC1 | WEB | 127 |
| R2 → R3 | R2 right | R3 left | PC1 | WEB | 126 |
| R3 → WEB | R3 right | WEB | PC1 | WEB | 125 |
### What a router does
1. Check the frame, compare destination MAC with its own, remove the Ethernet header.
2. TTL ≤ 1? Discard, ICMP *time exceeded*.
3. Look up the destination.
4. TTL − 1, recalculate the header checksum.
5. Determine the MAC address of the next hop (ARP).
6. New Ethernet header, own MAC address as the source.

A **switch** changes nothing at all. It does not appear in the table.
### With NAT
At a NAT router, the source IP address (and possibly the port) is additionally replaced. Then even the IP address differs on both sides. When you compare captures from inside and outside, you need the translation table to assign conversations to each other.
::walkfill | Fill in all four sections without looking at the table above. Then repeat it with NAT and with the reply.
@example The proof with TTL
A server receives packets with TTL 125 from a Windows PC (starting value 128). So there are three routers between them. From the same address, however, packets with TTL 62 also arrive. Those began at 64, that is, from a Linux system, with two routers. Two different senders use the same address: a conflict, or a forgery. A single number in the capture was enough.
@check
? Which addresses in the packet change from PC1 to WEB across three routers (without NAT)?
- Only the IP addresses :: They stay the same without NAT.
- Both kinds of them :: IP addresses remain from end to end.
- None of them at all :: Each link has its own Ethernet header.
+ Only the MAC addresses
= IP end to end, MAC hop by hop.
?input A packet starts with TTL 64 and crosses 5 routers. Which TTL does the receiver see?
+ 59
= 64 − 5.
? What does a switch change in the frame?
- The TTL :: Only routers lower it.
+ Nothing
- The source MAC :: This is done by a router.
- The IP address :: This is done by NAT.
= It only decides about the port (apart from VLAN tags on trunks).
@practice Complete the table | flow net=internet from=PC1 to=WEB
Send a ping and examine the hops.
? What is the source MAC address on the section between R2 and R3?
+ That of R2’s port towards R3
- That of PC1, as the sender :: It was only valid on the first link.
- That of R3, as the next router :: This is the destination MAC address.
- That of WEB, as the destination :: It only appears on the last link.
= Each router is the new sender on its link.
? Which TTL does the echo request have when it reaches WEB?
- 128 :: This is the starting value.
- 126 :: That is after two routers.
+ 125
- 61 :: This would fit a start at 64.
= Three routers.

== asymmetry-and-ecmp | Asymmetric paths and load balancing | 12
@goals
- Explain why asymmetric routing matters for firewalls
- Predict the path of two connections with equal-cost routes
- Interpret traceroute with several paths
@terms
- Asymmetric routing: outward and return path differ
- ECMP: several equal routes are used at the same time
- Per-flow balancing: all packets of a connection take the same path
@theory
### There and back are two decisions
R1 decides about the way there, R4 about the way back, each by its own table. On the Internet, different paths are the rule rather than the exception. For IP this is completely irrelevant.

It becomes a problem with devices that have a **memory**. A stateful firewall sees the SYN on the way out. If the SYN-ACK returns via a *different* firewall, that one has never heard of this connection and discards it. Typical symptom: some destinations work and others do not. Ping can mislead you here: many firewalls remember pings too and drop a reply they did not expect, others are set to let all ICMP pass. In the second case ping works, but no connection is established.

Remedies: make paths symmetrical by metrics, combine the two firewalls to a cluster that shares its state, or use NAT, since then replies are bound to come back to the translating device.
### Several equal paths
If there are two routes with the same cost, the router uses **both**. Per packet would be simple, but packets of one connection would overtake each other, and TCP would take this for loss. Therefore the decision is made **per flow**: a hash over source, destination, protocol and ports selects the path. The same connection always takes the same one.

Consequences:

- One single large transfer uses only *one* path.
- Two connections between the same two computers can take different paths, as the ports differ.
- **One of two paths is faulty** → about half of all connections fail, and *reproducibly the same ones*. Reloading creates a new source port, and suddenly it works. A typical picture!
### Traceroute
Traceroute changes ports with each packet. With ECMP it therefore shows several addresses per hop, sometimes even a combination of paths that do not exist in this form. Tools such as *Paris traceroute* keep the ports constant and show a real path.
@example Every second attempt
“If I press reload three times, the page opens.” Ping never shows an error, since it always uses the same path. Two core links are equal, one of them has a defective optical module and loses 80 % of large packets. The hash distributes connections evenly. After switching off the faulty link, everything runs, and the module is replaced the next day.
@check
? Why does asymmetric routing disturb stateful firewalls?
- It changes the MAC addresses of both hosts :: MAC addresses change at every router anyway.
+ The second firewall has not seen the start
- It doubles the TTL of the reply packets :: The TTL only ever falls.
- It hides the IP addresses from the firewall :: They are visible in each packet.
= Its state is on the other firewall.
? Two equal paths, one of them defective. What do users observe?
- No connection at all works for anybody :: The good path still works.
- Nothing, as the router notices the fault :: The link is up, so it notices nothing.
- Only pings fail, web pages always open :: The hash treats all kinds alike.
+ Every second connection fails
= The hash assigns each connection to one path. A new attempt often helps.
? Why is load not balanced per packet?
+ Packets would overtake each other
- Routers are not able to count packets :: They count every one of them.
- The TTL would expire on the way :: Both paths are equally long.
- It would need an address per packet :: The addresses stay the same.
= TCP interprets a wrong order as a sign of loss.

== challenge | Challenge: a five-hop path from memory | 11
@text
A Linux host H (TTL 64) sends to server S. Path: H – SW1 – R1 – R2 – SW2 – R3 – S. R1 performs PAT: inside 10.1.1.10, outside 203.0.113.9. S has the address 198.51.100.7.
@quiz
?input Which source IP address does the packet have between SW1 and R1?
+ 10.1.1.10
= Before the translation.
?input Which source IP address does the packet have between R2 and SW2?
+ 203.0.113.9
= After R1, the translated address applies all the way.
? Which destination MAC address does the frame have between SW2 and R3?
- That of SW2, as it forwards the frame :: Switches are never addressed.
- That of S, as it is the destination :: S is behind another router.
+ That of R3 on this link
- That of R2, as it has sent the frame :: This is the source address.
= Switches do not appear as addressees.
?input Which TTL does the packet have when it arrives at S?
+ 61
= Three routers: R1, R2, R3.
?input How many different Ethernet headers does the packet have on the whole way?
+ 4
= H→R1, R1→R2, R2→R3, R3→S. Switches do not rewrite.
? In the capture at S, the reply is addressed to 203.0.113.9. Who changes it back?
- R2 :: It only forwards.
+ R1
- H :: It never sees the public address.
- S :: It knows only 203.0.113.9.
= It holds the translation table.

%% first-hop-redundancy | First-Hop Redundancy | A gateway that never sleeps.
== vrrp-hsrp | VRRP and HSRP | 12
@goals
- Describe election, virtual MAC and failover
- Compare VRRP and HSRP
- Explain why hosts do not notice the change
@terms
- Virtual IP address: the gateway address that belongs to no single router
- Virtual MAC address: goes with the virtual IP address
- Master / active: the router currently answering
- Backup / standby: the router waiting
@theory
### The single gateway
A host knows exactly one gateway address. Two routers are of no use to it if it only knows the first. **First-hop redundancy** solves this without involving the host: two routers share a **virtual** address.

```
R1  10.0.0.2   priority 110   ┐
                              ├─ virtual 10.0.0.1  (MAC 00:00:5e:00:01:01)
R2  10.0.0.3   priority 100   ┘
```

All hosts have 10.0.0.1 as their gateway. R1 has the higher priority, becomes **master**, and answers ARP requests for 10.0.0.1 with the *virtual* MAC address. It sends an announcement every second.
### The takeover
If R2 hears nothing for about three seconds, it takes over address **and** MAC address and sends a gratuitous ARP, so that the *switches* learn the MAC address on the new port. The hosts’ ARP caches remain correct: same IP address, same MAC address. They notice nothing except two or three lost packets.

| | VRRP | HSRP |
|---|---|---|
| Origin | open standard (RFC 5798) | Cisco |
| Names | master / backup | active / standby |
| Virtual MAC | 00:00:5e:00:01:xx | 00:00:0c:07:ac:xx |
| Default timers | 1 s / about 3 s | 3 s / 10 s |
| Virtual = real address | permitted | no |
| Multicast | 224.0.0.18 | 224.0.0.2 or .102 |

The higher priority wins, then the higher IP address. The configured value is between 1 and 254, the default is 100.
### What it does not do
It protects the *first* hop. If R1 loses its uplink but its LAN interface is still alive, it remains master and sends everything into nothing. That is the subject of the next lesson.
@example The gateway goes on holiday
A router is replaced during normal working hours. The administrator lowers its priority to 90; R2 becomes master within a second. The old device is unplugged, the new one installed and tested in peace. Then its priority is set to 110. A video conference runs the whole time, and the participants notice one brief jerk.
@check
? Which address do hosts enter as gateway when VRRP is used?
- The address of the current master :: It would be dead together with the master.
- The address of the current backup :: It answers only for itself.
- Both real addresses in turn :: A host normally uses one gateway.
+ The virtual address
= It exists independently of who is active.
? Why do the hosts’ ARP caches remain valid after a failover?
+ The virtual MAC address moves as well
- The caches are deleted by the new master :: Nobody can delete them from outside.
- Hosts use no ARP for their gateway :: They need its MAC address for each frame.
- The switch corrects the wrong entries :: A switch does not touch ARP caches.
= IP and MAC address of the gateway stay the same.
? What is the purpose of the gratuitous ARP after the takeover?
- It tells the DNS server the new address :: The address has not changed.
- It gives all of the hosts new addresses :: This would be the job of DHCP.
+ It shows switches the new port
- It tests whether the old router is dead :: This has already been decided.
= Otherwise frames to the virtual MAC address would continue to go to the old port.

== tracking-load-sharing | Tracking, pre-emption and load sharing | 12
@goals
- Configure sensible failover behaviour
- Split VLANs across two routers
- Calculate priorities with tracking
@terms
- Tracking: priority falls when a monitored object fails
- Pre-emption: a router with higher priority takes the role back
- Decrement: amount by which the priority is reduced
@theory
### When the uplink fails
R1 (110) is master, its uplink is dead. Without additional measures it remains master. With **tracking** it watches the uplink:

```
interface g0/0
 vrrp 1 ip 10.0.0.1
 vrrp 1 priority 110
 vrrp 1 track 1 decrement 30
```

If the uplink fails: 110 − 30 = **80** < 100 → R2 takes over. The decrement must be larger than the difference. With a decrement of 5, 105 > 100 would remain, and nothing would happen. This calculation mistake is common, and only a real test reveals it.
::gateshare dec=5 | Let the uplink of R1 fail. Then find the smallest decrement in the list that helps.
### Taking back or not?
With **pre-emption**, R1 takes the role back as soon as it is there again. In VRRP this is on by default, in HSRP off.

- *For*: known state, traffic is where it belongs.
- *Against*: a restarting router announces itself *before* its routing protocol has learned all routes. It becomes master and has no way out. Therefore: **delay**, for example `preempt delay minimum 120`.
### Two gateways, both working
With one group, the second router is idle. With two VLANs you set it up crosswise:

| VLAN | R1 | R2 |
|---|---|---|
| 10 | 110, master | 100 |
| 20 | 100 | 110, master |

Each carries half. If one fails, the other carries everything, and must be able to *cope* with it. If both are 70 % loaded, a failure of one means 140 % for the other. The redundancy exists on paper only.

The STP root should be placed the same way: VLAN 10 on the switch near R1, VLAN 20 near R2.
@example Ten minutes after the repair
R1 is running again after a repair, and exactly then all connections break off for 40 seconds. R1 took over the master role at once, but OSPF still needed 40 seconds to learn the routes. For this time, it discarded everything. With a delay of two minutes, its return goes unnoticed.
@check
? R1 has priority 120, R2 100. Which decrement is needed at least so that R2 takes over when R1’s uplink fails (with equal priority the higher address decides, assume R1 has it)?
- 10 :: 110 is still higher than 100.
- 19 :: 101 is still higher than 100.
- 20 :: Then both have 100, and the higher address decides, here R1.
+ 21
= 120 − 21 = 99 < 100.
? Why is a delay useful with pre-emption?
- The cables have to cool down after a restart :: They do not get warm.
+ The router should learn its routes first
- An ARP request needs two minutes for its answer :: It takes milliseconds.
- All hosts have to be restarted beforehand :: They do not notice anything.
= A master without routes is worse than none.
? Both routers carry 70 % load with load sharing. What is wrong?
+ One alone cannot carry the total
- Nothing, 70 % is the ideal load :: It would be 140 % after a failure.
- Load sharing only starts at 100 % :: It always works, at any load.
- A third VLAN is missing for this :: Two are enough for two routers.
= Redundancy needs reserve capacity.

== challenge | Challenge: make the gateway redundant | 24
@lab vrrp-gateway

%% policy-routing | Policy-Based Routing | Beyond the destination address.
== pbr | Routing by source or application | 11
@goals
- Apply a policy and predict side effects
- Explain why policy routing should remain an exception
- Set up a fallback for policies
@terms
- Policy-based routing (PBR): forwarding decision by rules instead of only the destination
- Route map: list of conditions and actions
- Set next hop: action that dictates the path
@theory
### When the destination is not enough
Normal routing asks only *where to*. Sometimes *from whom* or *what* matters:

- Guests should use the cheap DSL line, staff the fibre.
- Backup traffic should use the slow line, even though it goes to the same data centre.
- Web traffic is to pass a filter first.

```
access-list 150 permit ip 10.0.50.0 0.0.0.255 any
route-map GUESTS permit 10
 match ip address 150
 set ip next-hop 198.51.100.1
interface g0/0.50
 ip policy route-map GUESTS
```

The rule is checked on **arrival** at the interface, *before* the routing table. Whatever does not match is routed normally.
### Side effects
1. **Internal destinations too**: the rule above sends guests’ packets to *internal* servers to the DSL line as well. For internal destinations you need an exception above it.
2. **The return path** does not follow automatically. The remote side knows nothing of your policy.
3. **Failure**: if the DSL is dead, packets still go there, unless you add `verify-availability` or use `set ip default next-hop`.
4. **Invisibility**: `show ip route` shows nothing of all this. Whoever searches for a fault and does not know about the policy will despair. Document it at the interface with a description.
### How much of it?
A handful of policies at the edge is fine. If they accumulate in the core, the network is difficult to understand. Modern alternatives: **SD-WAN** selects the path per application by measured quality, and **VRFs** separate customers completely instead of redirecting individual flows.
@example The printer that nobody could reach
Guests should be able to print at the reception: destination 10.0.40.7, permitted in the firewall. It does not work. Routing table: correct. ACL: correct. Only after an hour does somebody look at the interface and find `ip policy route-map GUESTS`. All packets, including those to the printer, go to the DSL router, which knows nothing about 10.0.40.7. An exception for 10.0.0.0/8 above the rule solves it.
@check
? When does the router check the policy?
- After the routing table, as a correction :: Then the table would already have decided.
- Only if the destination is unknown :: This applies to the variant with default.
+ On arrival, before the routing table
- On sending, at the outgoing interface :: It belongs to the incoming interface.
= Therefore it overrides normal routing.
? Which command would not show the reason for the unexpected path?
- show route-map :: It lists conditions and actions.
+ show ip route
- show ip policy :: It names the interfaces with policies.
- show running-config :: The policy is written there.
= Policies are not in the routing table.
? What do you put above a rule that sends guests to the DSL line?
- A second default route over the fibre :: The policy does not ask the table.
- A rule that permits ARP requests :: ARP is not routed.
- Nothing, the order is not important :: The first match counts.
+ An exception for internal destinations
= Otherwise internal destinations end up at the provider as well.

== policy-linux | Several tables on a Linux host | 13
@goals
- Read the rules that stand in front of the routing table
- Send one source network over a second line, with an exception and a fallback
- Explain why a server with two lines needs a policy
@terms
- Rule: says for which packets which table is asked
- Main table: the one that ip route shows without further words
- Priority: number of the rule, the smallest is asked first
@theory
### Rules come before tables
Every Linux system has more than one routing table. `ip rule` shows who is asked, and in which order:

```
0:      from all lookup local
32766:  from all lookup main
32767:  from all lookup default
```

The kernel walks down the list. If a rule fits the packet, it looks into that table. If the table has a matching route, that is the decision. If it has none, the next rule gets its turn. This last sentence explains most surprises, pleasant and unpleasant.
### A policy in two commands
The guests in 10.1.0.0/24 should use the second line with the router 10.0.13.2:

```
# ip route add default via 10.0.13.2 table 100
# ip rule add from 10.1.0.0/24 lookup 100 priority 1000
```

The ordinary table has not changed by a single character. So `ip route` is no proof here. Ask the kernel for its decision for one particular packet:

```
# ip route get 10.9.0.5
10.9.0.5 via 10.0.12.2 dev wan src 10.0.12.1
# ip route get 10.9.0.5 from 10.1.0.10 iif lan
10.9.0.5 from 10.1.0.10 via 10.0.13.2 dev bak table 100
```

The same destination, two answers. The first one is for the router itself, the second one for a guest.
### Exception above, fallback below
The guests are also to reach an internal server over the normal way. The exception gets a **smaller** number, so that it is asked first:

```
# ip rule add to 10.9.0.0/24 lookup main priority 900
```

The fallback is built in: if the second line is switched off, its route disappears from table 100, the table is empty, and the packet goes on to the main table. Sometimes this is exactly what must **not** happen, for example if guests may never use the company line. Then you put a stop into the table that remains when the route has gone:

```
# ip route add blackhole default table 100 metric 999
```
### One server, two lines
A server has the address 203.0.113.10 on line A and 198.51.100.10 on line B, and the default route leads to A. A customer calls the address on B. The request arrives over B, and the reply leaves over A, with a sender address that belongs to B. Provider A discards it as a forgery. The customer sees a dead server.

One rule per address solves it: whoever speaks as B also leaves over B.

```
# ip rule add from 198.51.100.10 lookup 200
# ip route add default via 198.51.100.1 table 200
```

All these commands apply until the next start. On Ubuntu they belong permanently into the netplan file, under `routes` (with `table`) and `routing-policy`.
@example The VPN that lost its printer
After the VPN client starts, a Linux laptop no longer reaches the office printer. `ip route` shows the printer’s network exactly as before. `ip rule` shows a new line: `from all lookup 250`, far above the main table. That table holds a single default route into the tunnel, which matches everything, so nobody asks the main table any more. One rule with a smaller number, `to 192.168.1.0/24 lookup main`, brings the printer back.
@check
? A rule fits the packet, but its table contains no matching route. What happens?
- The packet is discarded with an error message :: Only a stop in the table would do that.
- The packet waits until a route appears in it :: Routers do not wait for routes.
+ The next rule is asked
- The kernel deletes this rule from the list :: Rules stay until somebody removes them.
= That is why a policy falls back to the main table by itself.
? Which command shows the way of a guest’s packet?
+ `ip route get` with the guest’s address
- `ip route show` with the guest’s network :: It only lists the main table.
- `ip neigh show` on the interface to the guests :: It lists MAC addresses of neighbours.
- `ping` from the router to the destination :: The router’s own packets have another source.
= Only this question contains source and interface, and the rules look at them.
? An exception is to take effect before rule 1000. Which number fits?
- 32766, next to the main table itself :: That would be asked long after 1000.
- 1001, directly behind the other rule :: The bigger number comes later.
- Any number, the kernel sorts by prefix :: That applies within a table, not to rules.
+ 900, since smaller comes first
= Rules are read in order, like an access list.
? Why does a server with two providers need a rule per address?
- So that both lines are equally loaded :: The rule does not measure load.
+ So that replies leave by the line they belong to
- So that both addresses share one MAC address :: Each interface keeps its own.
- So that DNS can return the faster address :: DNS knows nothing of your rules.
= A provider discards packets with sender addresses that are not its own.

== challenge | Challenge: who takes which line? | 11
@text
A clinic has one Linux router with a fibre line for the clinic, a DSL line for patients (10.0.50.0/24) and a planned third line for a laboratory (10.0.60.0/24). Everyone else is in 10.0.10.0/24.

```
# ip rule
0:      from all lookup local
900:    from all to 10.0.40.0/24 lookup main
1000:   from 10.0.50.0/24 lookup 100
1100:   from 10.0.60.0/24 lookup 200
32766:  from all lookup main

table 100:  default via 198.51.100.1 dev dsl
table 200:  (empty)
main:       default via 203.0.113.1 dev fibre
            10.0.40.0/24 dev servers
```
@quiz
?sort Where does each packet leave the router?
+ fibre: 10.0.10.5 to 9.9.9.9; 10.0.60.7 to 9.9.9.9
+ dsl: 10.0.50.9 to 9.9.9.9; 10.0.50.9 to 1.1.1.1
+ servers: 10.0.50.9 to 10.0.40.7; 10.0.10.5 to 10.0.40.7
= Table 200 is empty, so the laboratory falls through to the main table.
?input Which rule number decides about a packet from 10.0.50.9 to 9.9.9.9?
+ 1000
= Rule 900 does not fit, as the destination is not in 10.0.40.0/24.
? Somebody deletes rule 900. Who notices it first?
- The office, which loses the Internet :: It uses the main table as before.
- The laboratory, which loses its line :: Its table was empty anyway.
+ Patients who want to print or use a server
- Nobody, since the main table still has the route :: It is asked too late for 10.0.50.0/24.
= For them, table 100 comes first, and its default route matches every destination.
? The DSL interface is switched off. What happens to the patients’ traffic?
+ It changes to the fibre line
- It is lost until DSL is back :: The route leaves table 100 together with the interface.
- It is sent to the laboratory’s line :: Rule 1100 only fits 10.0.60.0/24.
- It goes round in circles between the tables :: The list is only read once, from top to bottom.
= Table 100 is empty then, and the main table gets its turn.
? The clinic wants to prevent exactly that. What do you add?
- A second default route in the main table :: The patients would use it, too.
- A larger number for the rule of the patients :: They would still reach the main table.
- The rule 900 a second time, for the Internet :: It would lead them straight to the fibre line.
+ A blackhole default route in table 100
= It has a worse metric and only remains when the DSL route has gone.

%% vrf | VRF: Several Routers in One | Separate tables, and the doors between them.
== policy-routing/vrf | VRFs: several routers in one | 12
@goals
- Separate customers on one router
- Explain why identical addresses are possible
- Permit a shared service between VRFs deliberately
@terms
- VRF: Virtual Routing and Forwarding, a separate routing table within a router
- Global table: the ordinary table outside all VRFs
- Route leaking: deliberately passing routes between VRFs
@theory
### What VLANs are for switches
A VLAN divides a switch into several switches. A **VRF** divides a router into several routers. Each VRF has its own routing table, its own interfaces, its own ARP cache:

```
vrf definition CUSTOMER-A
vrf definition CUSTOMER-B
interface g0/0.10
 vrf forwarding CUSTOMER-A
 ip address 10.1.0.1 255.255.255.0
interface g0/0.20
 vrf forwarding CUSTOMER-B
 ip address 10.1.0.1 255.255.255.0
```

The same address twice on one router! In one table this would be an overlap error. In two VRFs it does not matter, because a packet from CUSTOMER-A is only looked up in table A. There is no route to B, not even by mistake.
### Commands need the VRF
A frequent trap: `ping 10.1.0.50` uses the *global* table and fails. Correct: `ping vrf CUSTOMER-A 10.1.0.50`. Likewise `show ip route vrf CUSTOMER-A`. An empty `show ip route` on a router with VRFs is therefore not a fault.
### Where are VRFs used?
- **Providers**: separate thousands of customers on shared devices (MPLS VPN).
- **Companies**: separate management, production, guests more strictly than by ACL.
- **Data centres**: clients with their own address plan.

The difference to access rules: an ACL forbids something that would otherwise be possible. In a VRF there *is no way* at first. A forgotten rule opens nothing.
### Openings
If both need a shared DNS server, one permits **route leaking**: a route to exactly this server is entered in both VRFs, and routes back. Now overlapping addresses become a problem again, since the DNS server would not know which 10.1.0.50 is meant. The solution is NAT per VRF or a connection through a firewall that is attached to all VRFs.
::vrfbox | Connect both customers, then make the time server available to them, one step at a time.
@example Two tenants, one address plan
An office building looks after two tenants with one router. Both brought their own network with 192.168.1.0/24 and do not want to change anything. With two VRFs, both keep their addresses, their gateway 192.168.1.1, even their printers with the same address. Outwards, each gets its own public address by NAT. Neither knows of the other.
@check
? Why may the same address exist twice on one router with VRFs?
+ Every VRF has its own routing table
- The two MAC addresses are different :: Within one table this would not help.
- The router uses them alternately :: Both are in use at the same time.
- NAT is always active between them :: VRFs work without NAT.
= Lookups never take place in the other table.
? ping 10.1.0.50 fails on a router with VRFs although the host is reachable. What is probable?
- The host has entered the wrong gateway :: It is reachable, so its gateway is right.
- The TTL of the ping is too small :: The host is right next to the router.
+ The command lacks the VRF
- VRFs do not let any ICMP through :: They do not filter at all.
= Without the addition, the global table is used.
? What is the difference between separation by VRF and by ACL?
- An ACL is always the more secure of the two :: A forgotten line in it opens the way.
+ With a VRF there is no route to begin with
- VRFs separate on layer 2, ACLs on layer 3 :: VRFs separate routing tables, layer 3.
- There is none, both do exactly the same :: One forbids, the other knows no way.
= A forgotten rule does not open a VRF.

== route-leaking | Doors between the tables | 13
@goals
- Give two VRFs access to one shared server without connecting them
- Explain import and export with route targets
- Recognise when a firewall is the better door
@terms
- Route target: a tag on a route that says into which VRFs it may go
- Shared services VRF: table for servers that several customers use
- Network namespace: a complete, separate network stack on Linux
@theory
### One route in, one route back
Customer A uses 10.1.0.0/24, customer B uses 10.2.0.0/24. Both need the time server 172.31.0.10, which is in the global table. A door consists of two halves, like every route:

```
ip route vrf CUST-A 172.31.0.10 255.255.255.255 172.31.0.1 global
ip route 10.1.0.0 255.255.255.0 GigabitEthernet0/0.10
```

The word `global` means: look up this next hop in the global table. The second line tells the global table that 10.1.0.0/24 lies behind an interface of customer A. An exit interface alone is right here, because the network really is on this cable.
### Tags instead of single routes
With three customers this works by hand, with thirty it does not. Then BGP within the router distributes the routes by **route targets**. Every VRF puts a tag on its routes (*export*) and says which tags it accepts (*import*):

| VRF | Export | Import | Sees |
|---|---|---|---|
| CUST-A | 65000:1 | 65000:1, 65000:99 | itself and the services |
| CUST-B | 65000:2 | 65000:2, 65000:99 | itself and the services |
| SHARED | 65000:99 | 65000:99, 65000:1, 65000:2 | everyone |

A and B do not see each other, although both see SHARED: an imported route is not exported again.
### How far to open the door
- **As narrow as possible**: the /32 of the server, not its whole network.
- **Never a default route** from one customer’s table into the other’s. It would open everything at once.
- **A route is not a rule.** Whoever has a way to the server reaches *all* of its ports. If that is too much, connect the VRFs to a firewall and let it decide.
- **Identical addresses** stay a problem: a shared server cannot answer two networks with the same name. Here only NAT per VRF helps.
### Try it: two worlds on one computer
A Linux **network namespace** goes even further than a VRF: it has its own interfaces, tables and firewall rules. For practising it is ideal, because you need no device:

```
# ip netns add cust-a; ip netns add cust-b
# ip -n cust-a addr add 10.1.0.1/24 dev lo
# ip -n cust-b addr add 10.1.0.1/24 dev lo
# ip -n cust-b -br addr
lo               UNKNOWN        127.0.0.1/8 10.1.0.1/24
```

The same address twice, and no complaint. Containers use exactly this technique: each container is a namespace of its own. In the practical part of this module you build a network with two routers from it.
@example The door that was a gate
Two companies in one building are to share a printer. The technician imports the complete routes of both VRFs into each other, “just for the printer”. Three months later a security test finds the payroll server of one company in the network of the other. Nobody had attacked anything. The way had been there, and the server had no firewall, since it “could not be reached from outside”. Today, both tables hold one /32 for the printer.
@check
? CUST-A has a route to the shared server, but no answer comes back. What is missing?
- A second VRF for the answers :: One table can hold both directions.
+ A route back into the VRF
- A bigger prefix in the table of CUST-A :: The request already arrives.
- The word global in the address of the server :: It belongs to the route, which exists.
= The server’s table has to know where 10.1.0.0/24 is.
? A and B both import the routes of SHARED. Can A reach B over it?
- Certainly, since SHARED knows both of them :: Knowledge in SHARED does not reach A.
- Only if both use different addresses :: Even then A has no route to B.
- Only as long as the server is switched on :: The server does not forward anything.
+ No way: imported routes are not passed on
= A’s table contains only its own routes and the ones of SHARED.
? The customers may use only port 123 on the time server. What is the right door?
+ A firewall between the VRFs
- A /32 route instead of a /24 route :: The /32 opens all ports of this server.
- A route target with the number 123 :: The tag only sorts routes.
- A higher distance for the leaked route :: This only changes which route wins.
= Routes know addresses, not ports.

== challenge | Challenge: two customers, identical addresses | 10
@text
You host two customers on one router. Both use 10.1.0.0/24 with gateway 10.1.0.1. Both need Internet access through the same provider line and a shared time server 172.31.0.10, which is in the global table.

```
interface g0/0.10   vrf CUST-A   10.1.0.1/24
interface g0/0.20   vrf CUST-B   10.1.0.1/24
interface g0/1      global       203.0.113.2/29   (free: .3 to .6)
```
@quiz
? Is the double 10.1.0.1 a configuration error?
- Yes, both routers report an address conflict :: There is only one router.
- Yes, because ARP cannot distinguish them :: Each VRF has an ARP cache of its own.
- Only as long as both customers are online :: It never matters.
+ No, each is in its own VRF
= Separate tables, separate ARP caches.
? How do both customers get to the Internet?
+ With NAT, as 203.0.113.3 and 203.0.113.4
- Without NAT, because the VRFs separate them :: Private addresses are not routed outside.
- By using the line on alternate days :: Both can work at the same time.
- Over a common VLAN for both of them :: There the addresses would collide.
= Outside, the addresses must be unique.
? Why can the time server not answer 10.1.0.50 without further measures?
- It does not know any private addresses at all :: It has one itself.
- NTP only works within one and the same VLAN :: It runs over UDP across networks.
+ It cannot tell which customer is meant
- 172.31.0.10 is a public address :: It belongs to 172.16.0.0/12.
= Overlapping addresses must be translated before they reach a shared network.
? Customer A reports that a host is unreachable. Which command do you use on the router?
- ping 10.1.0.50 :: It asks the global table.
+ ping vrf CUST-A 10.1.0.50
- ping vrf CUST-B 10.1.0.50 :: This is the other customer’s host.
- ping 203.0.113.3 :: This is the NAT address outside.
= In the customer’s table.
? Both customers merge and want to reach each other. What do you say?
- Simply merge both VRFs into a single one :: The addresses would then collide.
- Remove the gateway on one of the two sides :: This side would then be cut off.
- Nothing, they can already reach each other :: There is no route between VRFs.
+ First renumber one, or translate for a time
= The overlap was only hidden, not solved.

%% routing-loops | Loops and Black Holes | When packets go in circles.
== loops-and-holes | How loops and black holes arise | 12
@goals
- Find contradictory routes
- Locate silent loss
- Distinguish missing outward and return paths
@terms
- Routing loop: packets circle between routers until the TTL expires
- Black hole: packets are discarded without notice
- Missing return path: the request arrives, the reply does not
@theory
### The loop
R1: “10.9.0.0/24 via R2”. R2: “10.9.0.0/24 via R1”. Each trusts the other. The packet runs back and forth until the TTL is used up; then a *time exceeded* comes back.

Unlike on layer 2, the network survives this. The damage is limited to the affected destinations and the load on the link.

How do static loops arise? Usually from **two changes that do not match**: a network moves, one router is adapted, the other forgotten. Or from default routes pointing at each other. Or from a summary without a null route.

Dynamic protocols prevent permanent loops but can form **short** ones while they are recalculating: a fraction of a second to a few seconds.
### The black hole
A router attracts packets and cannot deliver them. Causes: a summary that promises too much; a static route to a neighbour whose own link is dead; a filter that reports nothing; a forgotten null route.
### The missing way back
The most frequent of all. A → B works, B → A does not. Seen from A, it looks *exactly like* a black hole: no answer. The distinction is easy if you look at the other side: does the request arrive at B (capture)? If yes, search on the return path, thus in the tables *from B to A*.

| Symptom at A | Loop | Black hole | No way back |
|---|---|---|---|
| ping | “TTL expired” | timeout | timeout |
| traceroute | two addresses alternate | stars from a certain hop | stars from a certain hop |
| capture at B | nothing | nothing | request arrives |
@example Everyone looks in the wrong direction
A new branch cannot reach the ERP server. Three people check the routes from the branch to the server: perfect. In the evening someone starts a capture on the server: the requests have been arriving since the morning, and the server replies diligently. The router in the data centre knows no route to the new branch and sends the replies to the Internet. One line, and it works.
@check
? A ping returns “TTL expired in transit”. What do you suspect?
+ A routing loop
- A missing return path :: This would be a timeout.
- A host that is switched off :: This would be “host unreachable” or a timeout.
- A wrong entry in DNS :: The packet is already on its way.
= The packet has used up its TTL while circling.
? How do you distinguish a black hole from a missing return path?
- By the response time of the ping :: There is no response in either case.
- By the lamps at the sender’s port :: They are lit in both cases.
+ By a capture at the destination
- By asking DNS for the address :: The name has nothing to do with it.
= If the request arrives there, only the way back is missing.
? Which statement about loops on layer 3 is right?
- They stop the whole network within a second :: That is what happens on layer 2.
+ The TTL limits the damage
- They cannot occur with static routes :: Two lines that do not match are enough.
- Spanning Tree finds and resolves them :: It only works on layer 2.
= Each packet circles at most 255 times.

== loop-patterns | Reading patterns | 11
@goals
- Read a loop from a traceroute
- Narrow down the fault by halving
- Follow a fixed procedure for routing faults
@terms
- Pattern: recurring picture in measurement results
- Hop-by-hop check: checking the routing table router by router
@theory
### Four traceroutes
```
A  1  10.1.0.1    B  1  10.1.0.1    C  1  10.1.0.1    D  1  10.1.0.1
   2  10.0.12.2      2  10.0.12.2      2  10.0.12.2      2  10.0.12.2
   3  10.0.23.3      3  10.0.12.1      3  *              3  10.0.12.2 !N
   4  10.9.0.5       4  10.0.12.2      4  *
                     5  10.0.12.1      5  *
```

- **A**: everything fine.
- **B**: two addresses alternate → **loop** between these two routers. Compare their routes for the destination.
- **C**: stars from hop 3. Hop 2 forwards, then silence → black hole, filter, or missing return path *from there on*.
- **D**: `!N` = *network unreachable*: router 10.0.12.2 says it has **no route**. The most honest of all faults: it names the place.

A single star in the middle, followed by further hops, means nothing: this router simply does not answer.
### The procedure
1. **traceroute** from the source. Last responding hop = X.
2. On X: `show ip route <destination>`. Is there a route? Is the next hop right?
3. On the *next* router: the same question for the destination, **and for the source** (way back).
4. If that is fine, continue with the next router.
5. After the repair: test both directions, and also neighbouring destinations that had worked.

The question “do you know the way *back* to the source?” on each router finds half of all faults.
### Do not patch
If a route is missing, first ask *why*. Was the network forgotten in the routing protocol? Is a neighbour down? If you simply enter a static route, you cover up the cause and create a new exception that will surprise somebody in two years.
@example Two lines are enough
A traceroute shows 10.0.12.2, 10.0.12.1, 10.0.12.2 … The technician opens both routers side by side. R1: `10.9.0.0/24 via 10.0.12.2`. R2: `0.0.0.0/0 via 10.0.12.1`, and nothing for 10.9.0.0. R2 lost its route when R3 was replaced yesterday, and now sends everything unknown back to R1. The loop is the symptom, the missing OSPF neighbour on R3 is the cause.
@check
? Traceroute shows 10.0.0.1, 10.0.0.2, 10.0.0.1, 10.0.0.2 … What do you do?
- Replace the cable between both of them :: It carries the packets perfectly.
- Restart the PC and trace once more :: The PC only has its gateway.
- Increase the TTL of the packets :: They would only circle longer.
+ Compare the routes on both of them
= They send the packet to each other.
? What does “!N” after an address mean?
+ This router has no route to the network
- This router is new in the path since today :: traceroute does not remember paths.
- The packet has arrived at its destination :: Then the destination itself would answer.
- The name of this router was not found :: Then only the number would be shown.
= It is the ICMP message network unreachable.
? Hop 4 shows stars, hops 5 to 8 answer normally. Assessment?
- A black hole that begins at hop 4 :: Then there would be no hop 5.
- A loop between the hops 4 and 5 :: Then addresses would repeat.
+ Harmless, hop 4 just does not answer
- A missing way back from the destination :: Then the destination would be silent.
= Packets pass hop 4, otherwise there would be no further hops.

== challenge | Challenge: three faults in one network | 26
@lab routing-faults

%% routing-design | Designing Routed Networks | Structure before protocol.
== hierarchy | Hierarchy and summarisation points | 11
@goals
- Place boundaries in a multi-site design
- Decide at which router to summarise
- Keep faults local
@terms
- Core: fast centre that only forwards
- Distribution / regional level: summarises, applies policies
- Summarisation point: router that announces many networks as one
@theory
### Levels with clear tasks
| Level | Task | Knows |
|---|---|---|
| Site | connects users | its own subnets + default route |
| Region | combines sites, applies rules | all subnets of the region + summaries of others |
| Core | connects regions, fast and simple | one summary per region |

A site in a region with 10.32.0.0/13 has 10.33.0.0/16. The region announces *one* route to the core: 10.32.0.0/13. If there are 400 subnets in the region, the core still knows a single line.
### Advantages beyond the table size
1. **Fault isolation**: a flapping link in a branch is only noticed within the region. The summary stays stable, and the core does not recalculate.
2. **Predictability**: from an address you can deduce the way.
3. **Growth**: a new site changes nothing outside its region.
### Where not to summarise
If a region has **two** exits to the core, both announce the same summary. The core then does not know that site 33 is better reached via exit B. The traffic takes a detour within the region. If the internal connection between both exits is broken, it even falls into a black hole: exit A promises 10.33.0.0/16 but can no longer reach it.

So with two exits: a robust connection between them, or announce more specific routes *in addition* to the summary.

Hierarchy in the design requires hierarchy in the **address plan**. If addresses were assigned as they came, the first step is not a protocol but renumbering.
@example The branch that shook the core
At a company without summarisation, all 90 routers know all 1,100 subnets. A loose connector in one branch causes the route to appear and disappear 14 times a minute. Each time, 90 routers recalculate. The CPU load rises everywhere, voice falters at headquarters 2,000 km away. After introducing summaries per region, the next loose connector is a matter for that branch alone.
@check
? What does the core learn from a region in a good design?
- Every single subnet of the region :: This would make the core restless.
+ One summary route
- Every host that is switched on :: Hosts do not belong in routing tables.
- Nothing, it only uses default routes :: The core has to know where each region is.
= The details stay in the region.
? Why does summarisation make the network more stable?
- Summaries are encrypted on their way :: They are ordinary routes.
- Packets become shorter on the links :: Only the table becomes shorter.
- Routing protocols can be switched off :: They carry the summary.
+ Small changes stay within the region
= The summary remains as long as part of the networks exists.
? A region has two exits that announce the same summary. What is needed?
+ A reliable link between both exits
- Two addresses from different ranges per PC :: The PCs know nothing of the exits.
- A null route for the region in the core :: It would discard all of its traffic.
- Nothing, both of them know the same :: Not any more, once the region is split.
= Otherwise one exit may promise networks it can no longer reach.

== choose-and-document | Static or dynamic, and why | 11
@goals
- Justify the decision for three network sizes
- Record why each route exists
- Recognise when a design is too complicated
@terms
- Intent: the purpose behind a configuration
- Design document: describes decisions, not only settings
@theory
### Deciding by criteria
| Criterion | Static | Dynamic |
|---|---|---|
| Number of routers | up to 3–4 | more |
| Redundant paths | none or one | several |
| Frequency of changes | rare | frequent |
| Knowledge in the team | little | present |
| Boundary to third parties | often | BGP |

A mixture is normal: inside OSPF, at the edge one static default route, distributed by OSPF.

Beware of both extremes. A law firm with one router does not need OSPF. A network with 25 sites and 600 static routes needs no further static route, but a project.
### Recording intent
The configuration says *what*, never *why*. In two years, nobody will dare to delete a route whose purpose is unknown. So for every exception:

```
ip route 10.0.30.20 255.255.255.255 10.255.2.2 name BACKUP-VIA-LINE-B
```

and in the documentation: purpose, date, person responsible, **condition for removal** (“until line A has been upgraded, planned for March”).

Moreover, a design document needs one page on: level model, address plan, summarisation points, protocol and its limits, exits, behaviour on failure of each important component. One page that is right beats 40 that are outdated.
### A test for complexity
Explain to a colleague at the whiteboard how a packet travels from A to B, and what happens when link C fails. If you need more than five minutes, the network is too complicated, or you do not know it well enough. Both should worry you.
@example The route nobody dared to touch
`ip route 10.200.0.0 255.255.0.0 10.0.99.7`. No name, no comment, seven years old. 10.0.99.7 no longer answers. During the migration, a team of four discusses this line for an hour. In the end it is disabled for two weeks, nothing happens, it is deleted. A single word in the configuration would have saved the hour.
@check
? A company has 18 sites with two connections each and frequent changes. What do you choose?
- Static routes only, carefully documented :: They do not react to failures.
- One large VLAN across all of the sites :: A single fault would hit all 18.
+ A routing protocol, with defaults at the edge
- No routing, only address translation :: NAT needs routes as well.
= Redundancy and changes speak for dynamic routing.
? What should be documented for every exception?
- Only the IP address and the next hop :: They are in the configuration anyway.
+ Purpose, date, owner and end
- The model and the serial number of the router :: They belong in the inventory.
- Nothing, the configuration says it all :: It says what, never why.
= The configuration does not explain why.
? A law firm with one router and one provider asks for OSPF “because it is professional”. Answer?
- OSPF is mandatory for companies today :: Nobody prescribes it.
- Two OSPF areas would be even better :: One router has no partner.
- BGP is more suitable for one provider :: It pays off with two providers.
+ A default route is sufficient
= The simplest solution that meets the requirements.

== challenge | Challenge: routing for a retailer with 60 branches | 12
@text
A retailer has headquarters with two data centres (DC1, DC2) and 60 branches in four regions. Each branch has a fibre line to DC1 and a cheaper one to DC2 as a reserve. Address space 10.128.0.0/9. Branches are opened or closed weekly. Every branch needs four subnets. Two people run the network.
@quiz
? Which addressing do you choose?
+ A block per region, in it a /22 per branch
- The next free /24 for each new subnet :: Nothing could be summarised later.
- One /30 per branch, to save addresses :: Four subnets do not fit into it.
- The same 192.168.1.0/24 in each branch :: The branches could not be distinguished.
= /22 = four /24 subnets, and regions can be summarised.
?input Which prefix length is needed for a region of up to 64 branches with a /22 each?
+ /16
= 64 = 2⁶, 22 − 6 = 16.
? Static or dynamic?
- Static, as two people can manage this easily :: 60 branches × 2 paths × both directions by hand.
- Neither, the branches only need switches :: They are in different networks.
+ Dynamic: two paths and weekly changes
- Static in the branches, with 240 routes each :: Nobody would keep them up to date.
= New branches should appear by themselves.
? What does a branch router need to know?
- All subnets of all 60 branches :: It sends them the same way anyway.
+ Two default routes, DC1 and DC2
- Only its own four subnets :: Then it would never reach the data centre.
- All prefixes of the Internet :: They are behind the data centres.
= Everything unknown is behind the data centres.
? What prevents DC1 from sending packets for closed branches in circles?
- A longer TTL for packets to branches :: They would only circle longer.
- Spanning Tree between the data centres :: It does not help on layer 3.
- A second default route in the data centre :: It makes circling more likely.
+ A null route for each region’s summary
= Anything without a more specific route is discarded.
? A connector in one branch is loose. Who should notice it?
+ Monitoring and the data centre
- All of the 60 branches :: Summaries keep the change local.
- Nobody, until someone calls :: Monitoring exists for exactly this.
- Only the customers in the shop :: Then your customers would be your monitoring.
= Summaries keep the change local.

%% routing-troubleshooting | Troubleshooting Routing | Read the tables at both ends.
== no-route | No route, or not in the table | 13
@goals
- Conclude from the kind of answer which router to ask next
- Find out why a configured route does not appear in the table
- Ask the table for an address instead of searching for a network
@terms
- Unreachable message: a router says itself that it cannot forward
- Silence: no answer at all, several causes look the same
- Inactive route: configured but not usable at the moment
@theory
### The network gives three kinds of answers
An error message is a gift, because somebody is speaking to you. First look at **who** it is:

| What you see | Who speaks | Where to go on |
|---|---|---|
| network unreachable from 10.0.12.2 | the router 10.0.12.2 | its table, route missing |
| host unreachable from 10.9.0.1 | the last router | the host is off, or wrong mask |
| TTL expired | a router in the loop | compare two neighbouring tables |
| timeout | nobody | trace, then the way back |

If your own computer says “network unreachable”, the packet has not even started: look at its own gateway.
### Written down but not there
`show running-config | include ip route` shows what somebody wanted. `show ip route static` shows what is used. If a line is only in the first list, go through the reasons:

1. **Next hop unknown**: a typing error or a wrong mask on the link. This is the most frequent reason.
2. **Interface down**: with it, the connected network disappears, and with that the next hop.
3. **Another source is better**: the same prefix exists with a lower distance.
4. **Another table**: the line belongs to a VRF, or you are looking into the wrong one.

Linux is stricter and refuses such a route at once with `Error: Nexthop has invalid gateway.` Cisco accepts it in silence.
### Let the router search
In a table with 300 lines the eye makes mistakes. Give the router the **address**, and it applies the longest match itself:

```
R2# show ip route 10.9.0.5
% Subnet not in table
R2# show ip route 10.1.0.10
Routing entry for 10.1.0.0/24
  Known via "static", distance 1, metric 0
  * 10.0.12.1
```

One caution: if only the default route fits, many devices say “not in table” here, although the packet would be forwarded. Look for `Gateway of last resort` as well.
::bothends case=A | Run through case A: read the answer first, and then ask only the router that it names.
@example The message that nobody read
A ticket says: “Server not reachable, ping fails.” Two hours are spent on the server, its firewall and its cable. Then a colleague looks at the screenshot in the ticket: `Reply from 10.0.12.2: Destination net unreachable.` The answer had been there since the beginning, with the name of the router that had no route. “Ping fails” is not a finding. The complete line is one.
@check
? A ping returns “Destination net unreachable” from 10.0.12.2. Where do you look first?
- At the firewall of the destination :: The packet never got that far.
- At the cable of your own computer :: The answer came over this very cable.
- At the next router behind 10.0.12.2 :: It has received nothing.
+ Into the table of 10.0.12.2
= The router tells you itself that it is the one without a route.
? A route is in the configuration but not in the table. Which reason is the most frequent?
+ Its next hop cannot be reached
- The table of the router is full :: Small routers hold thousands of lines.
- Nobody has sent traffic to it yet :: Routes appear without any traffic.
- The destination does not answer pings :: The router does not test the destination.
= Compare the next hop with the connected networks.
? What does `show ip route 10.9.0.5` do better than reading the table?
- It also tests whether the server answers :: It sends nothing at all.
- It shows the table of the next router :: Each router only knows its own.
+ It finds the longest match itself
- It repairs routes with a wrong next hop :: It only reads.
= You no longer overlook the more specific line further down.

== wrong-route | A route exists, but the wrong one | 12
@goals
- Name four reasons why an unwanted route wins
- Recognise a black hole caused by a summary
- Repair without adding a further exception
@terms
- Leftover: a route whose reason no longer exists
- Summary route: one line for many networks
@theory
### Why does this line win?
The router is never mistaken in its choice. It applies its rules to what it has been told. So the question is not “why does it choose wrongly?” but “which line have I overlooked?”

| Reason | Typical picture | Proof |
|---|---|---|
| a longer prefix | one server behaves differently from its neighbours | the answer names a /32 or /27 |
| a lower distance | a better way is known but not used | S in front of a network that OSPF also knows |
| the same distance twice | every second connection fails | two next hops under one prefix |
| a policy or VRF | the table is right, the packet goes elsewhere | `show ip policy`, `ip rule` |
### The summary that promises too much
Headquarters has one route 10.8.0.0/16 to branch A. Then the network 10.8.20.0/24 moves to branch B. Everyone at headquarters is still sent to A. Branch A no longer has the network, finds only its null route for the /16, and discards.

The traceroute ends at branch A with stars. Nothing is broken there. The repair belongs to the place where the promise is made: headquarters needs 10.8.20.0/24 via B, more specific than the summary.
### Remove instead of adding
The tempting repair for a wrong /32 is another /32. Then there are two exceptions, and the next person has to understand both. Always look for the line that is **too many** first. Before you delete it, write it down and clarify who entered it. Then watch whether somebody misses it.
::bothends case=D | In case D every route that is needed exists. Ask R2 and look at the length of the prefix.
@example One server, two years later
In a data centre with 40 servers, a single one answers with 90 ms instead of 2 ms. Its card, its cable and its CPU are checked. `show ip route 10.3.5.17` finally shows a /32 to a router in another city: two years ago the server had been there for one weekend during a move. The comment in the configuration would have been six words long.
@check
? All servers in 10.3.5.0/24 are fast, only 10.3.5.17 takes a detour. What do you suspect?
- A wrong gateway on all of the servers :: Then all of them would be affected.
+ A forgotten /32 route
- An overloaded line to this data centre :: The neighbours use the same line.
- A lower distance of the /24 route :: The distance applies to the whole /24.
= One address behaves differently, so a line exists for one address.
? 10.8.20.0/24 has moved from A to B, and headquarters knows only 10.8.0.0/16 via A. What is the right repair?
- Delete the /16 route at headquarters :: All other networks of branch A would be lost.
- Remove the null route in branch A :: Then the packets would circle between both.
- Give the /16 a higher distance :: It would still be the only matching line.
+ Enter the /24 via B at headquarters
= The more specific line beats the summary for this one network.
? The table is right, yet a packet takes another way. What do you check?
+ Policies on the incoming interface
- The DNS entry of the destination :: The router only sees the address.
- The order of the lines in the table :: It plays no part in a routing table.
- The MAC table of the nearest switch :: It does not choose between networks.
= Policies are asked before the table and do not appear in it.

== no-way-back | Look from both ends | 14
@goals
- Ask every router for the way there and the way back
- Ping with the right source address
- Recognise an asymmetric path in front of a firewall
@terms
- Source of a ping: address that the answer has to return to
- Asymmetric path: way there and way back run over different devices
@theory
### Two questions for every router
Write the routers down one below the other and ask each one twice:

```
            to the server             back to the PC
R1   show ip route 10.9.0.5     show ip route 10.1.0.10
R2   show ip route 10.9.0.5     show ip route 10.1.0.10
R3   show ip route 10.9.0.5     show ip route 10.1.0.10
```

Six answers, and the fault is among them. It is dull, takes three minutes and always works. The left column is filled in by everybody, the right one by hardly anyone.
### The ping that lies
You are logged in on R1 and ping the server: it works. The PC behind R1 still cannot reach it. Why? R1 uses the address of its **exit interface** as the source, here 10.0.12.1. R3 knows this link network, but not 10.1.0.0/24. Your test took the place of the PC without having its address.

```
R1# ping 10.9.0.5 source GigabitEthernet0/0      (Linux: ping -I 10.1.0.1 10.9.0.5)
.....
```

Only with the source of the affected network do you test the same way back.
### Two healthy ways and a firewall
Sometimes both directions work, but over different devices. For simple routers that is good enough. A stateful firewall on the way back, however, sees a SYN-ACK without ever having seen a SYN, and discards it. Whether it treats a ping reply just as strictly depends on the product and its rules.

The picture at the server: SYN, SYN-ACK, SYN again, SYN-ACK again, and never an ACK. Compare the MAC addresses: the request comes **from** one router, the answer goes **to** another one. You will see this in the practical part, in a real capture.
### Finished is when both directions are proven
1. Test from the **device concerned**, with the service concerned, not only with ping.
2. Trace in both directions. Are they the same routers?
3. Test two neighbouring destinations that had worked before.
4. Delete everything you had entered just for testing.
5. Save, and note cause and repair.
@example Ping good, page dead
A new second router is meant to make the data centre more robust. Since then, half of the branches cannot open the ordering page, but ping works for everyone. The server has received the new router as its gateway. Requests come in over firewall 1, answers leave over firewall 2, and firewall 2 discards them. Ping passes, as both firewalls permit ICMP in both directions. The gateway is changed back, and the redundancy is rebuilt with a shared address.
@check
? R1 reaches the server by ping, the PC behind R1 does not. What is the best next test?
- A ping from R1 with larger packets :: The source would be the same as before.
- A restart of R1 with the same settings :: This destroys traces and proves nothing.
+ A ping from R1’s LAN address
- A ping from the PC to its own address :: It never leaves the PC.
= Only then must the answer return to the PC’s network.
? At the server you see SYN, SYN-ACK, SYN, SYN-ACK and no ACK. Ping works. What is likely?
+ The answer leaves through another firewall
- The server has no route to the client at all :: Then ping would not work either.
- The client has the wrong IP address :: Ping proves that it is reachable.
- The port on the server is closed :: A closed port answers with RST.
= Its state table has never seen the SYN.
? When is a routing repair finished?
- When the route appears in the table :: This proves one direction on one router.
- When the router itself can ping the server :: Its source address is another one.
- When the ticket has been closed by the user :: They only test their own case.
+ When both ways and the neighbours work
= Every route repaired in a hurry can break another one.
@practice Ask from both ends | bothends case=B
Go through cases B, C and E in the figure. Ask as few routers as possible before you decide.
? Which router has to be repaired in case B?
- R1, because the PC is connected to it :: R1 knows both directions.
- R2, because the trace still shows it :: R2 knows both networks.
+ R3, it lacks the way back
- None of them, the server is switched off :: The request reaches the server.
= The trace breaks off where the way back is missing, not where the packet is lost.
?input In case E, R1 has a route with a typing error in its next hop. Which next hop would be right?
+ 10.0.12.2
= The simulator of this figure shows 10.0.21.2 in the cause. Two digits are swapped.
? What does R2 do in case C with packets for the server?
- It discards them without any message :: The trace would end in stars.
+ It sends them back to R1
- It passes them on to R3 as it should :: Then the server would answer.
- It stores them until a route appears :: Routers do not store packets for later.
= Only its default route fits, and it points to R1.

== challenge | Challenge: look from both ends | 26
@lab two-ends

%% exam | Routing Fundamentals: final assessment
? Which plane forwards packets?
- Control plane :: It calculates the paths.
- Management plane :: It is there for administrators.
+ Data plane
- All planes together :: Forwarding must not depend on the others.
= In hardware on larger devices.
? OSPF [110/5] and a static route [1/0] exist for the same prefix. Which is in the table?
- The OSPF route :: Its distance of 110 is worse.
+ The static route
- Both of them :: Only the winner enters the table.
- The one with the lower metric :: The distance comes first.
= The lower administrative distance wins.
? Destination 10.20.30.40. Routes: 10.0.0.0/8 (static), 10.20.0.0/16 (OSPF), 10.20.30.0/27 (static), 0.0.0.0/0. Which is used?
- 10.20.30.0/27 :: It ends at 10.20.30.31.
- 10.0.0.0/8 :: There is a longer match.
- 0.0.0.0/0 :: It is only the last resort.
+ 10.20.0.0/16
= The /27 only covers .0 to .31.
? When is a static route not entered in the table?
+ When its next hop is unreachable
- When the destination is switched off :: The router does not test the destination.
- When its metric has the value 0 :: This is normal for static routes.
- When it leads to a single host :: A /32 is a valid route.
= Only usable routes appear.
? What distinguishes a floating static route?
- A longer prefix than the main route :: Then it would always win.
- A next hop that changes every minute :: It is fixed.
+ A higher distance than the main route
- A route without any next hop at all :: It needs one like any other.
= It only appears when the main route is gone.
? The fibre is severed behind the provider’s modem. What makes the router switch to the backup?
- The interface of the router going down :: It stays up, the modem is still on.
+ A tracked target beyond the provider
- A higher metric on the main route :: This would change it at all times.
- Spanning Tree between both modems :: It knows nothing of routes.
= The local interface stays up.
? Which fields change at each router? Choose all that apply.
+ MAC addresses
- Source IP address :: Only NAT changes it.
+ TTL
- Destination IP address :: It stays up to the destination.
= Without NAT, IP addresses stay the same.
?input A Windows PC (TTL 128) is 7 routers away. With which TTL do its packets arrive?
+ 121
= 128 − 7.
? Why do hosts not notice a VRRP failover?
- They have entered two gateways :: They know only one.
- They are restarted by the new master :: Nobody restarts them.
- DNS gives them a new address quickly :: The gateway has no name.
+ Virtual IP and MAC address stay
= The new master takes over both.
? R1 has 110, R2 100, decrement on uplink failure 5. What happens when R1’s uplink fails?
+ R1 stays master, and traffic is lost
- R2 takes over within three seconds :: For this, R1 would have to fall below 100.
- Both become master at the same time :: They still hear each other.
- The hosts choose R2 by themselves :: They know only the virtual address.
= 105 is still higher than 100.
? One of two equal-cost paths is faulty. Typical symptom?
- Everything fails for all users at once :: Half of the connections use the good path.
- Only the name resolution fails :: The hash does not choose by service.
+ Reloading the page often helps
- Every ping fails, pages always open :: It depends on the path in each case.
= The hash assigns each connection to a path.
? What allows the same address range twice on one router?
- VLANs alone :: The routing table would still be shared.
+ VRFs
- Null routes :: They only discard.
- Policies :: They only steer packets.
= Separate routing tables.
? Traceroute shows two addresses alternating. Cause?
- Missing way back :: That shows stars.
- Load balancing :: Then the addresses share one hop.
- Black hole :: That shows stars.
+ Routing loop
= The two routers send the packet to each other.
? The request arrives at the destination, the sender receives nothing. Where do you search?
+ On the way back
- In the DNS server :: The request has found its way.
- At the sender’s port :: The request has left through it.
- On the way there :: It has been proven.
= The way there has been proven.
? A router can ping the server, a PC behind it cannot. Which test comes closest to the PC?
- A ping to the PC from the server’s switch :: This tests only the other direction.
- A longer series of pings from the router :: The source remains the link address.
+ A ping with the LAN address as source
- A ping to the router’s own loopback :: It never leaves the router.
= The answer then needs the same way back as an answer to the PC.
? Two customers in separate VRFs need the same server. What must exist?
+ A route to it in each VRF, and a way back
- One common VRF for both of the customers :: Then the separation would be gone.
- A default route from one VRF into the other :: This would connect the customers.
- The same route target on all of their routes :: Then they would see each other.
= The door leads only to the server, and it has two halves.
? On Linux, a rule sends guests to table 100. This table is empty at the moment. Where do their packets go?
- Nowhere, the rule discards them :: Only a blackhole route would do so.
- Back to the guests with an error message :: The search is not finished yet.
- To the interface with the lowest number :: Interfaces have no such order.
+ On to the next rule, usually main
= An empty table gives no answer, so the next one is asked.

? What protects against loops when a summary route covers unused networks?
- A higher TTL :: It extends the circling.
- A default route :: It is usually the cause.
+ A null route
- A virtual gateway :: It protects the first hop.
= The more specific existing networks remain reachable.
