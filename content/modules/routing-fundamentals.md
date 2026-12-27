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
+ The finished layer 2 header for each neighbour
- All users of the router
- The routing protocols
- The MAC addresses of all hosts on the Internet
= The chip only needs to copy it in front of the packet.
? Traceroute shows 5 % loss at hop 4, none at hop 7 (the destination). Assessment?
+ Harmless: hop 4 answers with low priority but forwards normally
- Hop 4 is defective and must be replaced
- The destination is unreachable
- The line to hop 7 is overloaded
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
- A longer cable
- ip routing
- A description
= Router interfaces are off when delivered.
? Where is the running configuration stored?
+ In RAM
- In NVRAM
- In flash
- In ROM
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
+ Find out which traffic is directed at the router itself and limit it
- Double the line speed
- Set up new VLANs
- Replace all PCs
= The processor is overloaded, not the line.
? Why do users not notice anything in case A?
+ Forwarding does not depend on SSH and SNMP
- Because the router is redundant
- Because SSH is part of the data plane
- Because users have a different router
= The planes work separately.
? What do you check in case D before entering everything anew?
+ Whether a backup of the configuration exists, and why the startup configuration was missing
- The MAC addresses of the PCs
- The DNS root servers
- Whether the TTL is right
= Restore, then clarify the cause.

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
+ OSPF, because of the lower administrative distance
- RIP, because 1 is smaller than 50 :: Metrics of different protocols are not comparable.
- Both
- Neither
= The source is compared first.
? In [110/20], what is the 20?
+ The metric
- The administrative distance
- The age
- The prefix length
= Distance/metric.
? The table contains 10.3.0.0/16 (static, distance 1) and 10.3.7.0/24 (OSPF, 110). Which is used for 10.3.7.9?
+ The OSPF route, as its prefix is longer
- The static route, since its distance is lower
- Both alternately
- The default route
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
- By the metric 110
- By the next hop 0.0.0.0/0
- By the letter O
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
+ Whether the next hop is reachable
- Whether the router has enough memory
- Whether the destination answers pings
- Whether DNS works
= A route without a reachable next hop is not used.
? What is the advantage of using a loopback address as the next hop?
+ If a link fails, the route remains valid via another path
- It is shorter
- It needs no routing table
- It increases the bandwidth
= Only the way to the loopback changes.
? A tunnel comes up and fails every 20 seconds. Which cause fits?
+ The route to the tunnel’s far end leads through the tunnel itself
- The cable is too long
- The metric is 0
- Wrong MAC address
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
+ The /32 is more specific
- Static routes always come first
- Its metric is lower
- It is an odd address
= The prefix length decides, not the source.
? What is the purpose of the Null0 line?
+ Packets to 10.2.200.0/24 are deliberately discarded
- It is an error
- It leads to the default gateway
- It counts packets
= For example a network that has been switched off.
? OSPF additionally learns 10.0.0.0/8 with cost 5. What changes?
+ Nothing, the static route has the lower distance
- The OSPF route replaces the static one
- Both are used
- The default route disappears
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
### The extremes
- **/32**: a single host. Useful for special treatment of one server, for loopback addresses, or to block one address by `Null0`.
- **/0**: zero bits have to match, so it always matches, but is always the *worst* match. Precisely what a last resort should be.
### Why this rule?
It permits **exceptions**. One large route says “everything from 10.0.0.0/8 to headquarters”, one small one says “but 10.5.5.0/24 is here”. You do not need to write the rest down 255 times. The entire Internet works on this principle: a small prefix announced by a customer overrides the provider’s large one.
@example Emergency stop with a host route
At 11 p.m. a server under attack is overloading the line to the data centre. The router needs nothing more than one line: `ip route 198.51.100.44 255.255.255.255 Null0`. All packets to it are discarded at the edge, and the remaining 253 servers work again. The next morning the line is deleted. No access list, no change to the large routes.
@check
? 10.0.0.0/8, 10.4.0.0/14 and 10.6.0.0/15 are in the table. Which is used for 10.7.1.1?
+ 10.6.0.0/15
- 10.4.0.0/14 :: It matches (10.4–10.7), but there is a longer one.
- 10.0.0.0/8
- None
= /15 covers 10.6 and 10.7.
? What role does the order in the routing table play?
+ None, the prefix length decides
- The first match counts :: That applies to access lists.
- The last match counts
- The newest entry counts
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
+ A /32 route to this server via the other path
- Change the metric of all routes
- Delete the default route
- Move the server to another VLAN
= Only one address is affected.
? Why do VPN programs often set 0.0.0.0/1 and 128.0.0.0/1?
+ Both are more specific than the default route and can be removed again without a trace
- Because /0 is forbidden
- To cut the Internet in half
- To save MAC addresses
= The original default route stays in the table.
? What must you consider with a /32 exception in one direction?
+ The return path is decided by the other side
- It applies automatically in both directions
- It changes the MAC address
- It only works with TCP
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
+ On the HQ router
- On R1
- On the video server
- On the PCs
= The direction with the load is decided there.
? A /32 to the destination does not help at HQ, because the destinations are all PCs at the site. What is a sensible way?
+ Put the viewing devices in a prefix of their own and route it over line B
- Give the video server two addresses
- Remove the default route
- Raise the TTL
= Ordinary routing looks at the destination. Routing by source is policy-based routing, discussed later in this module.
? The displays are in 10.7.0.192/26. Which route do you enter at HQ?
+ 10.7.0.192/26 via 10.255.2.1
- 10.0.40.9/32 via 10.255.2.1
- 10.7.0.0/24 via 10.255.2.2
- 0.0.0.0/0 via 10.255.2.1
= More specific than the /24 over line A.
? Line B fails at the interface. What happens to the video traffic?
+ It takes the /24 route over line A again
- It is lost
- It goes to the Internet
- It is buffered
= The more specific route disappears together with its next hop.

%% static-routing | Static Routing in Depth | Simple, predictable, unforgiving.
== next-hop-forms | Next hop, exit interface or both | 11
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
### Strengths
Static routes need no processing power and no neighbours, do not reveal anything, and never change by themselves. For a branch with one exit, they are the best solution: one line.
### Limits
They do not react. If the line is interrupted *behind* the neighbour, the route remains in place and sends packets into nothing. With *n* networks, every router needs a line for each remote network: for 10 routers that is soon 100 lines, all by hand, all in both directions.

Rule of thumb: up to three or four routers without redundant paths static, above that a routing protocol. At the edges, static routes also have their place in large networks.
@example 4,000 ARP entries
A router’s memory is full. `show arp` displays 4,000 entries on g0/1, all with the same MAC address. Someone entered `ip route 0.0.0.0 0.0.0.0 g0/1` without a next hop. For every website visited, the router asks for its MAC address, and the provider’s router answers each time with proxy ARP. After adding the next hop, one single entry remains.
@check
? Why is “ip route 0.0.0.0 0.0.0.0 g0/1” problematic on Ethernet?
+ The router sends an ARP request for every single destination
- Default routes need a metric
- g0/1 is reserved
- It forms a loop with itself
= Without a next hop it considers all destinations local.
? For which network is static routing best suited?
+ A branch with exactly one exit
- 50 routers with redundant paths
- The Internet backbone
- A data centre with hundreds of links
= One route is sufficient and never changes.
? The line fails two hops away. What does the static route do?
+ It stays and sends packets into nothing
- It looks for a new path
- It disappears after 180 seconds
- It reports the fault to the user
= It only notices whether its own link is up.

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
### Null0 as a safety net
A branch router has 10.7.0.0/24 to 10.7.3.0/24 and the default route to headquarters. Headquarters has *one* route 10.7.0.0/16 to the branch. A packet for 10.7.99.1 arrives:

- without protection: the branch does not know it → default route → back to headquarters → back … until the TTL ends. Every such packet uses the line up to 250 times.
- with `ip route 10.7.0.0 255.255.0.0 Null0`: discarded immediately. The existing /24 networks are more specific and unaffected.
### Test
Pull the cable, do not merely think it through. Test: does the reserve take over, do replies come back, how many pings are lost, and does it switch *back*? In our simulator you can switch off a port and watch the table.
@example The reserve that was the main path
A branch has fibre and an LTE backup. The LTE bill is 1,400 € in the first month. In the configuration, both routes have distance 1: half the traffic ran over LTE all the time. One number at the end of the line, `ip route … 10`, and LTE is only used in an emergency. Nobody had noticed because “everything worked”.
@check
? The main path is learned by OSPF. Which distance does the floating static reserve need?
+ More than 110
- 1
- 100 :: It would beat OSPF.
- 0
= Only a higher value lets OSPF take precedence.
? Only the branch has a floating route. The main line fails. What happens?
+ Requests go out over the backup, replies are lost
- Everything works
- Neither direction works
- Headquarters is informed automatically
= Headquarters keeps sending to the dead line.
? What does the null route for the summarised prefix prevent?
+ Packets to unused parts of the prefix circling between the routers
- Access to existing subnets
- The use of the default route
- OSPF neighbours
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
- It is discarded immediately
- It reaches the Internet
- It is stored
= Neither knows better than the other.
? Why does the backbone of a large provider need no default route?
+ Its routers know all prefixes of the Internet
- They only forward local traffic
- Default routes are forbidden there
- They work with MAC addresses
= Unknown there means: does not exist.
? Why must a connection behind NAT with two providers stay on one line?
+ Its public source address would otherwise change
- Otherwise the MAC address would change
- Otherwise the DNS name would be lost
- Because one line is always slower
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
+ The interface stays up, so the main route remains valid
- Floating routes are only for IPv6
- The modem deletes the route
- LTE is not a real line
= The router only notices failures of its own link.
? Why must the test ping be tied to the main line?
+ Otherwise it succeeds over the backup line and causes flapping
- To make it faster
- To save IP addresses
- Because ICMP is forbidden on LTE
= The test should examine the main line, not “some path”.
? What is the use of “delay up 60”?
+ Return only takes place when the line has been stable for a minute
- The line gets 60 Mbit/s
- 60 pings are sent at the same time
- The backup line is switched off after 60 seconds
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
+ The backup route lacks a higher distance
- The track object is wrong
- The backup line is faster
- NAT is missing
= Both have distance 1.
? What is the cause of observation 2?
+ The target tested is the provider’s nearest router, which was still reachable
- Pings are not permitted at the provider
- The frequency is too high
- The backup line was off
= Test further away.
? And of observation 3?
+ The ping was not bound to the main line and ran over the backup after switching
- 9.9.9.9 does not exist
- The cable has a loose contact
- The distance is too high
= Success over the backup brings the main route back, although it is dead.
? Which target configuration is best?
+ Several stable targets on the Internet, bound to the main line, switch if all fail
- One web server of a customer
- The company’s own firewall
- 127.0.0.1
= A single target can fail by itself.
? The backup line is only used in an emergency. What else do you need?
+ Monitoring and a monthly test of the backup line
- Nothing
- A third identical line
- A shorter cable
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
@example The proof with TTL
A server receives packets with TTL 125 from a Windows PC (starting value 128). So there are three routers between them. From the same address, however, packets with TTL 62 also arrive. Those began at 64, that is, from a Linux system, with two routers. Two different senders use the same address: a conflict, or a forgery. A single number in the capture was enough.
@check
? Which addresses in the packet change from PC1 to WEB across three routers (without NAT)?
+ Only the MAC addresses
- Only the IP addresses
- Both
- None
= IP end to end, MAC hop by hop.
?input A packet starts with TTL 64 and crosses 5 routers. Which TTL does the receiver see?
+ 59
= 64 − 5.
? What does a switch change in the frame?
+ Nothing
- The TTL
- The source MAC address
- The IP address
= It only decides about the port (apart from VLAN tags on trunks).
@practice Complete the table | flow net=internet from=PC1 to=WEB
Send a ping and examine the hops.
? What is the source MAC address on the section between R2 and R3?
+ That of R2’s interface towards R3
- That of PC1
- That of R3
- That of WEB
= Each router is the new sender on its link.
? Which TTL does the echo request have when it reaches WEB?
+ 125
- 128
- 126
- 61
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

It becomes a problem with devices that have a **memory**. A stateful firewall sees the SYN on the way out. If the SYN-ACK returns via a *different* firewall, that one has never heard of this connection and discards it. Symptom: “ping works, but no connection is established”, or: it works for some destinations and not for others.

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
+ The firewall on the return path does not know the connection
- It changes the MAC addresses
- It doubles the TTL
- Firewalls do not support IP
= Its state is on the other firewall.
? Two equal paths, one of them defective. What do users observe?
+ About half of the connections fail; a new attempt often helps
- Everything fails
- Nothing, because the router notices it
- Only pings fail
= The hash assigns each connection to one path.
? Why is load not balanced per packet?
+ Packets of a connection would overtake each other
- Routers cannot count
- The TTL would expire
- It would use too many addresses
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
+ That of R3’s interface on this link
- That of SW2
- That of S
- That of R2
= Switches do not appear as addressees.
?input Which TTL does the packet have when it arrives at S?
+ 61
= Three routers: R1, R2, R3.
?input How many different Ethernet headers does the packet have on the whole way?
+ 4
= H→R1, R1→R2, R2→R3, R3→S. Switches do not rewrite.
? In the capture at S, the reply is addressed to 203.0.113.9. Who changes it back?
+ R1
- R2
- H
- S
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
+ The virtual address
- The address of the master
- The address of the backup
- Both real addresses
= It exists independently of who is active.
? Why do the hosts’ ARP caches remain valid after a failover?
+ The new master takes over the virtual MAC address too
- They are deleted
- Hosts do not use ARP for the gateway
- The switch corrects them
= IP and MAC address of the gateway stay the same.
? What is the purpose of the gratuitous ARP after the takeover?
+ Switches learn on which port the virtual MAC address is now located
- It informs the DNS server
- It assigns new IP addresses
- It tests the cable
= Otherwise frames would continue to go to the old port.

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
+ 21
- 10
- 19
- 20 :: Then both have 100, and the higher address decides, here R1.
= 120 − 21 = 99 < 100.
? Why is a delay useful with pre-emption?
+ The router should first learn its routes
- The cable has to cool down
- ARP takes two minutes
- The hosts must restart
= A master without routes is worse than none.
? Both routers carry 70 % load with load sharing. What is wrong?
+ If one fails, the other cannot carry the total
- Nothing, 70 % is ideal
- Load sharing requires 100 %
- They need three VLANs
= Redundancy needs reserve capacity.

== challenge | Challenge: make the gateway redundant | 24
@lab vrrp-gateway

%% policy-routing | Policy-Based Routing and VRFs | Beyond the destination address.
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
+ On arrival, before the routing table
- After the routing table
- Only for unknown destinations
- When sending
= Therefore it overrides normal routing.
? Which command would not show the reason for the unexpected path?
+ show ip route
- show route-map
- show running-config interface
- show ip policy
= Policies are not in the routing table.
? What do you put above a rule that sends guests to the DSL line?
+ An exception for internal destinations that are permitted
- A second default route
- A rule for ARP
- Nothing
= Otherwise internal destinations end up at the provider as well.

== vrf | VRFs: several routers in one | 12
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
@example Two tenants, one address plan
An office building looks after two tenants with one router. Both brought their own network with 192.168.1.0/24 and do not want to change anything. With two VRFs, both keep their addresses, their gateway 192.168.1.1, even their printers with the same address. Outwards, each gets its own public address by NAT. Neither knows of the other.
@check
? Why may the same address exist twice on one router with VRFs?
+ Every VRF has its own routing table
- The MAC address is different
- The router alternates between them
- NAT is always active
= Lookups never take place in the other table.
? ping 10.1.0.50 fails on a router with VRFs although the host is reachable. What is probable?
+ The command lacks the VRF
- The host has the wrong gateway
- The TTL is too small
- VRFs block ICMP
= Without the addition, the global table is used.
? What is the difference between separation by VRF and by ACL?
+ In a VRF there is no route to the other network from the start
- ACLs are more secure
- VRFs only work on layer 2
- There is none
= A forgotten rule does not open a VRF.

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
+ No, each address is in its own VRF
- Yes, an address conflict
- Yes, but only for ARP
- Only if both customers are online
= Separate tables, separate ARP caches.
? How do both customers get to the Internet?
+ NAT per VRF, for example A as 203.0.113.3 and B as 203.0.113.4
- Without NAT, since the VRFs separate them
- By exchanging their addresses
- By a common VLAN
= Outside, the addresses must be unique.
? Why can the time server not answer 10.1.0.50 without further measures?
+ It cannot tell which customer is meant
- It does not know private addresses
- NTP works only within a VLAN
- 172.31.0.10 is a public address
= Overlapping addresses must be translated before they reach a shared network.
? Customer A reports that a host is unreachable. Which command do you use on the router?
+ ping vrf CUST-A 10.1.0.50
- ping 10.1.0.50
- ping 203.0.113.3
- show ip route
= In the customer’s table.
? Both customers merge and want to reach each other. What do you say?
+ First renumber one of them, or translate as a transitional solution
- Merge the VRFs, done :: The addresses would then collide.
- Remove the gateways
- It works by itself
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
- A missing return path
- A switched-off host
- A DNS error
= The packet has used up its TTL while circling.
? How do you distinguish a black hole from a missing return path?
+ By a capture at the destination: does the request arrive?
- By the colour of the LED
- By the response time
- By DNS
= From the sender’s point of view both look the same.
? Which statement about loops on layer 3 is right?
+ The TTL limits the damage, unlike on layer 2
- They stop the entire network within a second
- They cannot occur
- STP resolves them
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
+ Compare the routes for the destination on these two routers
- Replace the cable between them
- Restart the PC
- Increase the TTL
= They send the packet to each other.
? What does “!N” after an address mean?
+ This router reports that it has no route to the destination network
- The router is new
- The packet has arrived
- The name was not found
= It is the ICMP message network unreachable.
? Hop 4 shows stars, hops 5 to 8 answer normally. Assessment?
+ Harmless, hop 4 just does not answer the test packets
- Black hole at hop 4
- Loop
- Missing return path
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
+ One summary route
- Every single subnet
- Every host
- Nothing
= The details stay in the region.
? Why does summarisation make the network more stable?
+ Changes to individual subnets are not visible outside
- Summaries are encrypted
- Packets become shorter
- It disables routing protocols
= The summary remains as long as part of the networks exists.
? A region has two exits that announce the same summary. What is needed?
+ A reliable connection between the exits within the region
- Two different address ranges for each PC
- A null route in the core
- Nothing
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
+ A dynamic routing protocol, with static default routes at the edge
- Static routes only
- No routing
- One large VLAN
= Redundancy and changes speak for dynamic routing.
? What should be documented for every exception?
+ Purpose, date, person responsible and condition for removal
- Only the IP address
- The colour of the router
- Nothing, the configuration is sufficient
= The configuration does not explain why.
? A law firm with one router and one provider asks for OSPF “because it is professional”. Answer?
+ A default route is sufficient; OSPF would have no partner
- OSPF is mandatory
- Two OSPF areas would be better
- BGP is more suitable
= The simplest solution that meets the requirements.

== challenge | Challenge: routing for a retailer with 60 branches | 12
@text
A retailer has headquarters with two data centres (DC1, DC2) and 60 branches in four regions. Each branch has a fibre line to DC1 and a cheaper one to DC2 as a reserve. Address space 10.128.0.0/9. Branches are opened or closed weekly. Every branch needs four subnets. Two people run the network.
@quiz
? Which addressing do you choose?
+ One block per region, and within it one /22 per branch
- The next free /24 for each new subnet
- One /30 per branch
- The same 192.168.1.0/24 in each branch
= /22 = four /24 subnets, and regions can be summarised.
?input Which prefix length is needed for a region of up to 64 branches with a /22 each?
+ /16
= 64 = 2⁶, 22 − 6 = 16.
? Static or dynamic?
+ Dynamic: two paths each, weekly changes, two people
- Static: 60 branches × 2 paths × both directions by hand
- Neither
- Static in the branches with 240 routes each
= New branches should appear by themselves.
? What does a branch router need to know?
+ A default route via DC1 and one via DC2 as a reserve
- All subnets of all 60 branches
- Only its own subnets
- The entire Internet
= Everything unknown is behind the data centres.
? What prevents DC1 from sending packets for closed branches in circles?
+ A null route for each region’s summary
- A longer TTL
- STP
- A second default route
= Anything without a more specific route is discarded.
? A connector in one branch is loose. Who should notice it?
+ Monitoring and the routers in the data centre, but not the other 59 branches
- All 60 branches
- Nobody
- Only the customers
= Summaries keep the change local.

%% exam | Routing Fundamentals: final assessment
? Which plane forwards packets?
+ Data plane
- Control plane
- Management plane
- None
= In hardware on larger devices.
? OSPF [110/5] and a static route [1/0] exist for the same prefix. Which is in the table?
+ The static one
- The OSPF route
- Both
- The one with the lower metric
= The lower administrative distance wins.
? Destination 10.20.30.40. Routes: 10.0.0.0/8 (static), 10.20.0.0/16 (OSPF), 10.20.30.0/27 (static), 0.0.0.0/0. Which is used?
+ 10.20.0.0/16
- 10.20.30.0/27
- 10.0.0.0/8
- 0.0.0.0/0
= The /27 only covers .0 to .31.
? When is a static route not entered in the table?
+ When its next hop is unreachable
- When its metric is 0
- When the destination is switched off
- When it is a /32
= Only usable routes appear.
? What distinguishes a floating static route?
+ A higher administrative distance than the main route
- A longer prefix
- It has no next hop
- It changes every minute
= It only appears when the main route is gone.
? The fibre is severed behind the provider’s modem. What makes the router switch to the backup?
+ Tracking with a test target beyond the provider
- The interface going down
- A higher metric
- STP
= The local interface stays up.
? Which fields change at each router? Choose all that apply.
+ MAC addresses
+ TTL
- Source IP address
- Destination IP address
= Without NAT, IP addresses stay the same.
?input A Windows PC (TTL 128) is 7 routers away. With which TTL do its packets arrive?
+ 121
= 128 − 7.
? Why do hosts not notice a VRRP failover?
+ Virtual IP and MAC address remain the same
- They have two gateways
- They restart
- DNS changes the address
= The new master takes over both.
? R1 has 110, R2 100, decrement on uplink failure 5. What happens when R1’s uplink fails?
+ R1 remains master, traffic is lost
- R2 takes over
- Both become master
- The hosts choose R2
= 105 is still higher than 100.
? One of two equal-cost paths is faulty. Typical symptom?
+ Some connections fail; reloading often helps
- Everything fails permanently
- Only DNS fails
- Ping always fails
= The hash assigns each connection to a path.
? What allows the same address range twice on one router?
+ VRFs
- VLANs alone
- Null routes
- PBR
= Separate routing tables.
? Traceroute shows two addresses alternating. Cause?
+ Routing loop
- Black hole
- Missing return path
- Load balancing
= The two routers send the packet to each other.
? The request arrives at the destination, the sender receives nothing. Where do you search?
+ On the return path
- In the DNS
- On the sender’s switch port
- On the outward path
= The way there has been proven.
? What protects against loops when a summary route covers unused networks?
+ A null route
- A default route
- A higher TTL
- VRRP
= The more specific existing networks remain reachable.
