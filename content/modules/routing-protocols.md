%% dynamic-concepts | Dynamic Routing Concepts | Routers that talk to each other.
== why-dynamic | Why dynamic, and what each family knows | 12
@goals
- Compare effort and behaviour with static routing
- Explain what a router knows in each protocol family
- Assign the common protocols to families
@terms
- Routing protocol: language in which routers exchange reachability
- Distance vector: a router knows destinations and distances, but not the way
- Link state: every router knows the complete map
- Path vector: a router knows the list of networks on the way
- Autonomous system: network under one administration
@theory
### What a protocol takes off your hands
With static routes, **you** are the routing protocol: you know the network, calculate the paths and enter them everywhere. At four routers that is fine. At forty, a protocol does three things better:

1. **Discover**: a new subnet appears everywhere by itself.
2. **Choose**: among several paths, the best is calculated.
3. **Repair**: after a failure, a new path is sought within seconds, at 3 a.m. as well.

The price: processing time, exchange of messages, and knowledge. A wrong entry also spreads by itself.
### Three families
Imagine travellers asking for the way to a town.

**Distance vector** is a *signpost*: “Town 12 km, that way.” The signpost trusts the next one. Nobody knows the whole route. Examples: RIP, EIGRP (with improvements).

**Link state** is a *map*: every router describes its own links, and this description is passed on unchanged to all. Each one draws the same map and calculates the way itself. Examples: OSPF, IS-IS.

**Path vector** is a *travel report*: “Town via Berlin, Prague, Vienna.” The list shows whether one would pass oneself, and thereby prevents loops. It also permits decisions such as “not via Prague”. Example: BGP.

| | Knows | Decides by | Used |
|---|---|---|---|
| RIP | neighbours’ distances | hop count | historical |
| EIGRP | distances + reserve | bandwidth and delay | Cisco networks |
| OSPF, IS-IS | entire map | cost | companies, providers |
| BGP | list of networks | policy | Internet |

The first three are **interior** protocols (IGP), used within one organisation. BGP connects organisations (**EGP**).
@example The cable that changed the decision
A school authority with 14 schools works with static routes. A ring line is installed so that each school has two paths. For static routing, 14 routers now need main and floating routes for 14 destinations in both directions: nearly 400 lines. The administrator calculates once and then configures OSPF: six lines per router, the same everywhere. When an excavator cuts the ring in spring, nobody notices except monitoring.
@check
?sort Assign the protocols to their family.
+ Distance vector: RIP; EIGRP
+ Link state: OSPF; IS-IS
+ Path vector: BGP
= EIGRP is an improved distance-vector protocol.
? What does a router know with a link-state protocol?
+ The entire map of its area
- Only the distance to each destination
- Only its default gateway
- The list of all providers
= It calculates the paths itself.
? Why can BGP avoid loops easily?
+ The path contains the list of networks passed through; whoever finds itself in it discards the route
- It uses the TTL
- It works with Spanning Tree
- It permits only one path
= The travel report reveals the circle.

== convergence | Convergence and metrics | 12
@goals
- Split the recovery time into its parts
- Compare metrics and their weaknesses
- Name measures that shorten an interruption
@terms
- Convergence: state in which all routers agree again; also the time until then
- Hello interval: spacing of signs of life
- BFD: Bidirectional Forwarding Detection, very fast failure detection
@theory
### Four phases after a failure
| Phase | What happens | Duration |
|---|---|---|
| 1 Detect | link down, or no hello any more | milliseconds up to 40 s |
| 2 Announce | pass the change on to all | milliseconds to seconds |
| 3 Calculate | new best paths | milliseconds |
| 4 Install | write into the forwarding table | milliseconds to seconds |

The largest item is nearly always **detection**. If the cable is unplugged directly, the router notices at once. If there is a switch or a modem in between, the interface stays *up*, and only missing hellos reveal the failure: with OSPF after 40 seconds by default.

**BFD** checks the path with small packets, for example every 50 ms, and reports after three missing ones. This pushes detection to 150 ms, for all protocols at once.
### Metrics
What is “short”?

- **Hop count** (RIP): three gigabit links lose to a single ISDN line. Simple and often wrong.
- **Cost by bandwidth** (OSPF): reference / bandwidth. With the old reference of 100 Mbit/s, everything from 100 Mbit/s upward has cost 1. Set the reference higher, on *all* routers.
- **Bandwidth and delay** (EIGRP).
- **Policy** (BGP): contracts, prices.

Metrics are fixed values. They do **not** react to current load. That is intentional: in the 1970s the ARPANET experimented with load-dependent metrics. All traffic jumped to the free path, which was then full, all jumped back …
### While converging
Between phases 1 and 4, routers have different opinions. For moments, **micro-loops** or losses occur. That is normal. It becomes a problem if it never settles: a flapping link permanently triggers phase 1. Remedies: **dampening** (ignoring unstable links for a while) and summarisation, so that not everyone is affected.
@example 40 seconds for a phone call
A company with two sites on two provider lines uses OSPF. In the failure test, calls are silent for 38 seconds and are then hung up by the users. The lines run through provider switches, so the interface never goes down. After switching on BFD with 3 × 100 ms, the interruption is under one second. The routing protocol was fast all along, it just did not know anything.
@check
? Which phase usually takes longest?
+ Detecting the failure
- Calculating the paths
- Writing the table
- Sending the message
= Especially when the interface stays up.
? What does BFD do?
+ It detects failures within fractions of a second
- It calculates shorter paths
- It encrypts routing messages
- It replaces OSPF
= The routing protocol is informed immediately.
? Why do routing protocols not use the current load as a metric?
+ All traffic would constantly jump back and forth between the paths
- Load cannot be measured
- It would take too much bandwidth
- It is forbidden by law
= A feedback effect prevents stability.
? RIP chooses between two gigabit links in a row and one 2 Mbit/s line. Which path?
+ The 2 Mbit/s line, one hop
- The gigabit path
- Both
- None
= The hop count ignores bandwidth.

== challenge | Challenge: one failure, three families | 11
@text
Four routers in a ring: A–B, B–C, C–D, D–A, all with the same bandwidth. A network N is connected to C. The link B–C fails. The interface at B and C goes *down* immediately.

- Case 1: RIP without triggered updates (periodic updates every 30 s)
- Case 2: OSPF
- Case 3: EIGRP; B has no feasible successor to N
@quiz
? A uses the path via B to N before the failure. Which path does it use after convergence?
+ A–D–C
- A–B–C
- A–C directly
- None
= The other half of the ring.
?order What happens in case 2 (OSPF)?
+ B and C notice the failure
+ Both send a new description of their links
+ A and D pass it on unchanged
+ Each router recalculates the map
+ New routes are installed
= Detect, announce, calculate, install.
? What happens in case 3 at B?
+ B asks its neighbours for a path (query) and waits for the answers
- B uses its reserve path immediately
- B recalculates the entire map
- Nothing
= Without a feasible successor, the route becomes active.
? Which case takes the longest?
+ Case 1
- Case 2
- Case 3
- All the same
= Periodic updates pass the news on hop by hop, up to 30 s each.
? The failure now occurs in a provider network between B and C, both interfaces stay up. What determines the duration for OSPF?
+ The dead interval of 40 seconds
- The duration of the SPF calculation
- The number of networks
- The reference bandwidth
= Unless BFD is active.

%% rip | RIP and the Distance-Vector Idea | Routing by rumour.
== spreading-distances | How distances spread | 12
@goals
- Calculate tables round by round
- Explain split horizon, poison reverse and hold-down
- Work through a count to infinity
@terms
- Update: RIP’s complete table, sent every 30 seconds
- Infinity: 16 hops in RIP, i.e. unreachable
- Split horizon: do not announce a route in the direction from which it was learned
- Poison reverse: announce it there, but with the metric 16
@theory
### Whispering down the lane
Chain: A – B – C, network N at A. Each router tells its neighbours its table every 30 seconds. The neighbour adds 1.

| Round | A | B | C |
|---|---|---|---|
| Start | N: connected | – | – |
| 1 | connected | N: 1 via A | – |
| 2 | connected | N: 1 via A | N: 2 via B |

In a chain of ten routers, news takes up to nine rounds: several minutes.
### Count to infinity
N fails at A. A deletes the route. But before A can say so, B’s regular update arrives: “I know N, 1 hop.” A believes it: “N: 2 via B.” B hears this from A: “A now has 2, so I have 3.” A: 4. B: 5 … Packets to N circle between A and B, while the metric climbs. At **16** it is over: unreachable.

That is why RIP has such a small infinity, and why a RIP network may have a diameter of at most **15 hops**.
### Three cures
1. **Split horizon**: B learned N from A, so B does not tell A about N. The two-router loop is thus prevented.
2. **Poison reverse**: B says it explicitly: “N: 16.” More talkative, but clear.
3. **Triggered updates**: report changes at once instead of after up to 30 seconds. In addition, **hold-down**: after a loss, do not believe worse news about it for a while (180 s).

With three routers in a circle, split horizon alone does not suffice. C can bring an outdated message via the other side. Link-state protocols do not have this problem, since everyone knows the map.
@example Rumours in the office
Anna says: “The canteen is open.” Ben hears it from Anna, Carla from Ben. The canteen closes. Anna learns this but then hears from Carla: “It is open, I know it from a reliable source.” The reliable source was Anna herself. Split horizon means: never tell people news you got from them. OSPF means: everyone reads the canteen’s own notice.
@check
? Which metric means “unreachable” in RIP?
+ 16
- 0
- 15
- 255
= 15 hops is the maximum.
? What does split horizon prevent?
+ A router announcing a route back to where it learned it
- The use of two paths
- Updates larger than 512 bytes
- Failures of links
= This interrupts the simplest circle.
? Why do link-state protocols not count to infinity?
+ Every router knows the topology and calculates by itself
- They have a larger infinity
- They send no updates
- They use TCP
= No one relies on second-hand distances.

== ripv2-ripng | RIPv2, RIPng and today’s judgement | 10
@goals
- Compare the RIP versions
- Decide whether RIP is still acceptable
- Name a sensible replacement
@terms
- RIPv1: classful, without prefix length, by broadcast
- RIPv2: with mask, multicast 224.0.0.9 and authentication
- RIPng: RIP for IPv6, UDP 521, ff02::9
@theory
### Versions
| | RIPv1 | RIPv2 | RIPng |
|---|---|---|---|
| Mask in the update | no | yes | yes (prefix) |
| Sent to | broadcast | 224.0.0.9 | ff02::9 |
| Transport | UDP 520 | UDP 520 | UDP 521 |
| Authentication | no | yes | via IPsec |

Version 1 does not send a mask. If 10.1.0.0/16 and 10.1.1.0/24 occur in the same network, it cannot distinguish them. It is therefore useless today.
### Configuration, and a trap
```
router rip
 version 2
 no auto-summary
 network 10.0.0.0
 passive-interface default
 no passive-interface g0/1
```

Without `no auto-summary`, many devices summarise at class boundaries: a router with 10.1.0.0/16 and a transit network 192.168.0.0/30 announces 10.0.0.0**/8**. If two sites do this, there are two routes to 10.0.0.0/8, and half the packets end at the wrong site.

`passive-interface` is worthwhile with every protocol: no updates into user networks. Otherwise a PC could listen, and even take part.
### Still acceptable?
Arguments *for*: very simple, understood by practically every device, sufficient for a handful of routers in a laboratory, or as the only common language with an old industrial controller.

Arguments *against*: 15 hops, slow, blind to bandwidth, full table every 30 seconds.

**Judgement**: do not introduce it anew. If a device can do nothing else, confine RIP to this one link and redistribute from there in a controlled way. OSPF is not substantially harder to configure, and it scales. Nevertheless, understanding RIP pays off, because all others were built to solve its problems.
@example The heating controller speaks RIP
In an industrial building, the heating controller only announces its networks by RIPv2. The rest of the network runs OSPF. Instead of adding RIP everywhere, the nearest router receives it on exactly one interface, filters it to the two expected prefixes, and passes them on to OSPF. If the controller announced a default route tomorrow, the filter would discard it.
@check
? What was missing in RIPv1?
+ The subnet mask in the updates
- The hop count
- Support for routers
- The IP address
= Therefore no variable-length subnets were possible.
? What does “no auto-summary” prevent?
+ Summarising at class boundaries, which can cause ambiguous routes
- Sending updates
- Counting to infinity
- The use of multicast
= Otherwise 10.1.0.0/16 becomes 10.0.0.0/8.
? Which statement on RIP today is sensible?
+ Do not introduce it anew; if unavoidable, limit it to individual links
- It is the best choice for data centres
- It is forbidden
- It is faster than OSPF
= Simple alternatives are better.

== challenge | Challenge: count and stop | 10
@text
Chain A – B – C, network N directly at C. Metrics to N: C connected, B 1, A 2. Neither split horizon nor triggered updates are active. N fails. Immediately afterwards, updates are sent in the order **B, C, B, C, …** (A only listens for now).
@quiz
?input B sends its update first (N: 1). Which metric does C then enter?
+ 2
= 1 + 1 = 2, via B.
?input C sends now. Which metric does B enter?
+ 3
= B hears “2” from its next hop C and has to accept it: 3.
? Where do packets from A to N go at this moment?
+ They circle between B and C until the TTL expires
- They arrive at N
- A discards them
- They go to the default gateway
= B points to C, and C points to B.
? At which metric does the process end?
+ 16
- 10
- 255
- 100
= Infinity in RIP.
? Which measure would have prevented the very first wrong step?
+ Split horizon: B would not have announced N to C
- A larger maximum hop count
- A faster link
- More routers
= B learned N from C.
? With triggered updates, but without split horizon: is it safe?
+ No, a regular update from B can still arrive before the news of the failure
- Yes, always
- Yes, if there are three routers
- Yes, with RIPv1
= It becomes less likely, but not impossible.

%% eigrp | EIGRP | Distance vector with a memory.
== metric-and-successors | Metric, successor and feasible successor | 13
@goals
- Calculate the composite metric
- Distinguish feasible distance and reported distance
- Identify loop-free reserve paths
@terms
- Feasible distance (FD): the router’s own best metric to the destination
- Reported distance (RD): the metric the neighbour announces
- Successor: the neighbour on the best path
- Feasible successor: reserve neighbour that is guaranteed to be loop-free
@theory
### The metric
EIGRP combines the **smallest bandwidth** on the path with the **sum of the delays**:

```
metric = 256 × ( 10,000,000 / smallest bandwidth in kbit/s  +  sum of delays in tens of µs )
```

Path with a slowest link of 100 Mbit/s and a total of 120 µs delay:
10,000,000 / 100,000 = 100; 120 µs = 12 tens; 256 × 112 = **28,672**.

Theoretically load and reliability could also be included. By default they are not, for the reason you know from the previous submodule.
### The reserve in your pocket
R has three neighbours with paths to N:

| Via | Reported distance (RD) | R’s total |
|---|---|---|
| X | 2,000 | **3,000** |
| Y | 2,500 | 4,000 |
| Z | 3,500 | 3,800 |

- **Successor** = X, feasible distance = 3,000.
- Y: RD 2,500 **<** FD 3,000 → **feasible successor**.
- Z: RD 3,500 ≥ 3,000 → not a feasible successor, although its *total* is better than Y’s.
### Why this condition?
Y says: “From me it is 2,500.” R itself needs 3,000. If Y’s path led *through R*, Y’s distance would have to be greater than R’s. As it is smaller, Y’s path cannot run through R: guaranteed loop-free.

With Z, this cannot be ruled out. Perhaps its path is perfectly fine, but R does not know the map and so does not trust it.

If X fails, R switches to Y **immediately**, without asking anyone. This takes milliseconds and was EIGRP’s great strength.
@example Two reserves, one useful
A branch has three paths. In the test, switching from path 1 to path 2 takes 0 pings, but from 2 to 3 takes 4 seconds. `show ip eigrp topology` shows path 2 as a feasible successor; path 3 only appears in `all-links`. Its RD is higher than the FD. After raising the delay on R’s own interface to path 1, the FD rises, the condition is met, and path 3 becomes a reserve too.
@check
? When is a neighbour a feasible successor?
+ If its reported distance is smaller than one’s own feasible distance
- If its total is the second best
- If it is connected by cable
- If it has the same bandwidth
= The condition guarantees freedom from loops.
?input Smallest bandwidth 10 Mbit/s, delays totalling 1000 µs. What is the EIGRP metric?
+ 281600
= 256 × (1000 + 100).
? The successor fails, and there is a feasible successor. What happens?
+ Immediate switchover without asking
- Query to all neighbours
- 180 seconds wait
- Recalculation of the map
= The reserve is already in the topology table.

== dual-and-queries | DUAL and the range of queries | 11
@goals
- Describe what happens without a feasible successor
- Explain “stuck in active”
- Limit queries with stubs and summaries
@terms
- DUAL: the algorithm of EIGRP
- Active: the route is being searched for; passive: everything is fine
- Query and reply: question about a path, and the answer
- Stub router: is not asked, since it is not a transit router
@theory
### Asking around
Without a feasible successor, the route becomes **active**. The router sends a **query** to all neighbours: “Do you know a way to N?” Whoever has none asks *their* neighbours. Only when **all** replies have come back may the router decide. During this time, the route is unusable.

The names are counter-intuitive: *passive* is good, *active* means trouble.
### Stuck in active
In a network with 300 routers, a query spreads to all of them. If one is overloaded or a line is poor, the reply does not come. After three minutes (half of this triggers a check first) the router gives up: **stuck in active**. It breaks off the neighbour relationship with the silent neighbour, which triggers *new* losses and new queries.
### Two boundaries
**Stub**: a branch router announces “I am a stub.” The centre does not send it any queries, for what would it know?

```
router eigrp 100
 eigrp stub connected summary
```

**Summary**: at a router that only sends 10.32.0.0/13 out, a query for 10.33.7.0/24 ends one step further on: the neighbour knows only the summary, so it answers immediately, “do not know this one”.

With both, a query reaches five instead of 300 routers.
### Where does EIGRP stand today?
Cisco published it as an informational RFC (7868) in 2016. Hardly any other manufacturer supports it. In existing pure Cisco networks it runs well. For new networks with free choice of manufacturer, OSPF or IS-IS is the safer decision.
@example 280 branches and one slow line
At a retailer, neighbour relationships between the centre and branches break off for minutes several times a week, always in different places. The trigger is always the same: a flapping link in a warehouse. The query goes to all 280 branches, and one of them, over a poor satellite link, does not reply in time. After configuring the branches as stubs, the number of queries falls from 280 to 6, and the disruptions end.
@check
? What does “active” mean for a route in EIGRP?
+ A path is being sought, the route is currently unusable
- It is being used successfully
- It is the default route
- It is particularly fast
= Passive is the normal state.
? Why are branches configured as stubs?
+ They are not asked, so queries stay small
- They get more bandwidth
- They then need no routes
- To hide them from the Internet
= A branch with one exit knows no detour anyway.
? What speaks against EIGRP in a new network with several manufacturers?
+ Hardly any manufacturer besides Cisco supports it
- It is slower than RIP
- It cannot do IPv6
- It needs areas
= OSPF and IS-IS are open standards.

== challenge | Challenge: instant or recalculate? | 11
@text
Topology table on router R (RD = reported distance, total = metric over this neighbour):

| Destination | Neighbour | RD | Total |
|---|---|---|---|
| N1 | A | 1,000 | 2,000 |
| N1 | B | 1,800 | 2,600 |
| N2 | A | 3,000 | 4,000 |
| N2 | C | 4,000 | 4,200 |
| N3 | B | 900 | 1,700 |
| N3 | A | 1,700 | 2,700 |
| N3 | C | 1,600 | 1,800 |
| N4 | C | 500 | 700 |
@quiz
?sort The successor fails. What happens for each destination?
+ Immediate switchover: N1; N3
+ Query to neighbours: N2; N4
= N1: 1,800 < 2,000. N2: 4,000 is not < 4,000. N3: C with 1,600 < 1,700. N4: no other neighbour.
? Which neighbour is the feasible successor for N3?
+ C
- A :: Its RD of 1,700 is not smaller than the FD of 1,700.
- B
- Both A and C
= The condition requires “smaller”, not “equal”.
? What can be done so that C becomes a feasible successor for N2?
+ Increase R’s own metric via A slightly, so that the FD exceeds 4,000
- Restart C
- Delete N2
- Reduce the bandwidth of C
= With an FD of e.g. 4,100, RD 4,000 is smaller, and A (4,100) stays the best path.
? N4 is in a branch with a single line. What is the sensible reaction to the query?
+ Accept it: without a second path there is no switchover; limit the query by stub and summary
- Configure a static route to B
- Set the metric to 0
- Switch EIGRP off
= Redundancy requires a second path.

%% ospf-basics | OSPF Fundamentals | Everyone holds the same map.
== hello-and-adjacency | Hello, neighbours and adjacency | 13
@goals
- Bring two routers to FULL
- List the parameters that must match
- Explain the role of router ID and DR
@terms
- OSPF: Open Shortest Path First, IP protocol 89
- Hello: greeting to 224.0.0.5, every 10 seconds
- Router ID: unique identifier in the form of an IPv4 address
- FULL: state in which both have the same database
- DR / BDR: designated router and its deputy on a shared segment
@theory
### From stranger to partner
::seq id=ospf | Follow how two routers become partners.

| State | Meaning |
|---|---|
| Down | nothing heard |
| Init | I hear you, but you do not (yet) hear me |
| 2-Way | we hear each other |
| ExStart / Exchange | exchange tables of contents |
| Loading | request missing pieces |
| **Full** | same map |

### These must match
- **Area** number
- **Hello and dead interval** (10 / 40 s)
- **Subnet and mask**
- **Authentication**
- **MTU** (otherwise it gets stuck in ExStart/Exchange)
- Area type (stub flag)

These must be **different**: the router IDs.
### Router ID
Chosen in this order: set manually → highest loopback address → highest address of an active interface. Set it by hand, for example equal to the loopback. Then it stays the same, and you can recognise the router in every output.
### Designated router
If five routers are on the same VLAN, ten adjacencies would arise. Instead, they elect a **DR** and a **BDR**; all exchange data only with these. Two “ordinary” routers stay in **2-Way**: that is normal, not a fault. The election goes by priority (0 = never), then router ID, and it is *not* repeated when a better one arrives later.

On a link between exactly two routers, configure `ip ospf network point-to-point`. It saves the election and time.
@example Configuration in six lines
```
interface loopback0
 ip address 10.255.0.1 255.255.255.255
router ospf 1
 router-id 10.255.0.1
 passive-interface default
 no passive-interface g0/1
interface g0/1
 ip ospf 1 area 0
```
The process number 1 is only local, neighbours may use a different one. The area number, however, must match. The confusion of these two numbers is one of the most common beginner’s mistakes.
@check
? Which parameters must match so that an adjacency arises? Choose all that apply.
+ Area number
+ Hello and dead interval
+ Subnet mask
- Process number
- Router ID
= The process number is local, and the router IDs must differ.
? Two routers on a VLAN with five routers show 2-Way to each other. Assessment?
+ Normal, both are neither DR nor BDR
- MTU error
- Wrong area
- The cable is defective
= They are only fully adjacent to DR and BDR.
? Which address do hello packets go to?
+ 224.0.0.5
- 255.255.255.255
- 224.0.0.9
- The neighbour’s MAC address only
= All OSPF routers listen there.
@practice Look at the neighbours | terminal net=ospf dev=R1
Use `show ip ospf neighbor` and `show ip route`.
? How many OSPF neighbours does R1 have?
+ 2
- 1
- 3
- 0
= R2 and R3.
? Why does the PC1 network not appear with the letter O on R1?
+ It is directly connected
- It is in another area
- PC1 does not speak OSPF
- It is switched off
= Connected (distance 0) beats OSPF.

== spf-and-cost | Map, Dijkstra and cost | 14
@goals
- Run the shortest-path calculation by hand
- Calculate cost from bandwidth
- Influence paths deliberately
@terms
- LSA: Link-State Advertisement, a router’s description of its links
- LSDB: Link-State Database, the collection of all LSAs, i.e. the map
- SPF: Shortest Path First, Dijkstra’s algorithm
- Reference bandwidth: numerator in the cost formula
@theory
### Collecting the map
Every router describes *only itself*: “I am R2, cost 1 to R1, cost 1 to R3, network 10.2.0.0/24.” This **LSA** is passed on unchanged to everyone (*flooding*). In the end, all routers in an area have the same database. It is renewed every 30 minutes even without changes.
### Dijkstra by hand
Links: R1–R2 cost 1, R2–R3 cost 1, R1–R3 cost 10, R3–network N cost 1. Seen from R1:

| Step | Fixed | Candidates |
|---|---|---|
| 1 | R1 (0) | R2 = 1, R3 = 10 |
| 2 | R2 (1) | R3 = min(10, 1 + 1) = 2 |
| 3 | R3 (2) | N = 3 |

Rule: always fix the candidate with the *smallest* total, then look at its neighbours. Result: N via R2, cost 3, although the direct link has fewer hops.
### Cost
```
cost = reference bandwidth / bandwidth of the outgoing interface
```

| Link | Reference 100 Mbit/s | Reference 100 Gbit/s |
|---|---|---|
| 100 Mbit/s | 1 | 1000 |
| 1 Gbit/s | 1 | 100 |
| 10 Gbit/s | 1 | 10 |
| 100 Gbit/s | 1 | 1 |

With the default of 100 Mbit/s, OSPF cannot tell a 100-gigabit link from an old 100-megabit one. So: `auto-cost reference-bandwidth 100000` on **all** routers.

The cost always counts on the **outgoing** interface. If you change it only on one side, there and back take different paths.

::flow net=ospf from=PC1 to=SRV | Follow the ping: which routers does it pass, and why not the direct link?
### Steering
`ip ospf cost 50` on an interface overrides the calculation. Use this sparingly and always on both ends. Equal totals result in load sharing (ECMP).
@example The new line stays empty
A 10-gigabit link is installed between two data centres, but traffic keeps running over two 1-gigabit links via a third site. All links have cost 1 (reference 100 Mbit/s): the direct link would have to win with 1 against 2. It does not, because someone had set its cost to 65,535 for the acceptance test. `show ip ospf interface brief` displays it in one line. After removal, the traffic moves within a second.
@check
?input Reference 10,000 Mbit/s, interface 1 Gbit/s. What is the cost?
+ 10
= 10,000 / 1,000.
? Which interface’s cost counts for the path from R1 to N?
+ The outgoing interfaces along the path
- The incoming interfaces
- Both added
- Only the last one
= Hence paths can be asymmetrical.
? Links: A–B 5, B–D 5, A–C 3, C–D 9. Which path does A take to D?
+ A–B–D with 10
- A–C–D with 12
- Both
- A–D directly
= 10 < 12, although the first step to C is cheaper.
? Why should the reference bandwidth be raised on all routers?
+ Otherwise they calculate with different scales
- Otherwise the routers do not become neighbours
- It saves memory
- It is transmitted in the hello
= Different scales lead to strange paths.
@practice Prove the path | terminal net=ospf dev=PC1
Trace the path with `tracert 10.3.0.10`.
? Which path does the packet take?
+ R1 – R2 – R3
- R1 – R3
- R1 – R3 – R2
- R2 – R1 – R3
= 1 + 1 is cheaper than 10.
?input How many routers does tracert show before the server?
+ 3
= R1, R2 and R3.

== challenge | Challenge: predict every path | 26
@lab ospf-build

%% ospf-areas | OSPF Areas and LSAs | Large networks in digestible parts.
== areas-and-abrs | Areas and border routers | 12
@goals
- Design areas around area 0
- Name the roles ABR and ASBR
- Summarise at the right place
@terms
- Area: part of the OSPF network with a map of its own
- Backbone: area 0, connects all others
- ABR: Area Border Router, with interfaces in several areas
- ASBR: Autonomous System Boundary Router, brings in routes from outside
@theory
### Why split?
In a single area, every router knows every link. If one of 800 links changes, all routers calculate anew. An **area** confines this: the detailed map is valid only within it. The outside world only gets the result: “these networks, at this cost”.

```
   Area 1            Area 0 (backbone)           Area 2
 r r r r ──ABR1──  core ── core ── core  ──ABR2── r r r r
                          │
                        ASBR ── Internet
```
### Rules
1. Every area must touch **area 0**. Traffic between area 1 and 2 always passes through the backbone.
2. Area 0 must be **connected in itself**. If it breaks into two parts, areas can no longer reach each other.
3. The area belongs to the **interface**, not to the router. An ABR has interfaces in several.

Rule 1 has a reason: between areas, OSPF works like a distance-vector protocol, with the ABR announcing distances. The star shape prevents loops.

A **virtual link** can connect an area to the backbone through another one. It is a crutch for a transition period, not a design.
### Summarising
Without additional configuration, the ABR passes on *every* prefix individually. The map is smaller then, but the routing table is not. Only with

```
router ospf 1
 area 1 range 10.32.0.0 255.248.0.0
```

does area 0 see a single line, and a flapping link in area 1 stays invisible outside. So the benefit of areas depends on the address plan.
### How many?
Modern routers cope with several hundred routers in one area. **One area 0** is right for most companies. Add areas if there is a natural boundary (region, building complex) at which you can also *summarise*.
@example Areas without benefit
A company with 22 routers has seven areas, because “that is how you do it”. The address plan is grown historically, summaries are impossible. Every ABR passes on everything, and troubleshooting requires knowledge of area boundaries. After merging into one area 0, the configuration is a third shorter and nothing got slower.
@check
? What must every area be connected to?
+ Area 0
- The Internet
- Every other area
- A DR
= The backbone joins them all.
? What is an ABR?
+ A router with interfaces in several areas
- A router to the Internet
- The deputy of the DR
- A router without neighbours
= It passes on results between the areas.
? When does splitting into areas bring the greatest benefit?
+ When the ABR can summarise the networks of the area
- When every router has its own area
- When all areas have the same number
- Always, the more the better
= Without summarisation, the routing table stays large.

== lsa-types-and-stubs | LSA types, stub and NSSA | 13
@goals
- Relate each LSA type to its scope
- Choose stub, totally stubby or NSSA
- Read E1, E2 and IA in the routing table
@terms
- Stub area: does not receive external routes, but a default route instead
- Totally stubby area: receives only a default route
- NSSA: Not-So-Stubby Area, a stub that may import its own external routes
@theory
### Six types that matter
| Type | Name | Created by | Reaches |
|---|---|---|---|
| 1 | Router | every router | its own area |
| 2 | Network | DR | its own area |
| 3 | Summary | ABR | other areas |
| 4 | ASBR summary | ABR | other areas: “this way to the ASBR” |
| 5 | External | ASBR | everywhere except stubs |
| 7 | NSSA external | ASBR in an NSSA | only the NSSA; the ABR turns it into type 5 |

Types 1 and 2 draw the **map**, type 3 is a **signpost** between areas, 5 and 7 are **news from outside**.
### In the routing table
| Code | Origin |
|---|---|
| O | same area |
| O IA | other area (type 3) |
| O E1 | external, internal cost added |
| O E2 | external, only the external cost (default) |

Preference: O before IA before E1 before E2, *regardless* of the cost.
### Smaller tables for branches
A branch with one exit does not need 3,000 external routes. It needs “everything else: that way”.

| Area type | Type 3 | Type 5 | Default route | Own external ones |
|---|---|---|---|---|
| Normal | yes | yes | no | yes |
| Stub | yes | **no** | yes | no |
| Totally stubby | **no** | **no** | yes | no |
| NSSA | yes | **no** | optional | **yes**, as type 7 |

The setting must be made on **all** routers of the area; the hello carries a flag for it. If one is missing, it remains without neighbours.

Choose *totally stubby* for branches with one exit. Take *NSSA* if a partner network or an old RIP system is connected in the branch.
@example From 4,200 to 6 lines
A branch router from 2012 is running out of memory: 4,200 routes, of which 3,900 are external. The branch has a single line to headquarters. After `area 12 stub no-summary` at the ABR and `area 12 stub` at the branch router, the table has six lines. Reachability is unchanged, and the router lives another three years.
@check
?match Assign LSA type and content.
+ Type 1 -> A router’s links within the area
+ Type 3 -> Networks of another area, from the ABR
+ Type 5 -> External routes from the ASBR
+ Type 7 -> External routes within an NSSA
= Map, signpost, news from outside.
? A branch with a single exit is to have the smallest possible table. Which area type?
+ Totally stubby
- Normal
- Backbone
- NSSA
= Only a default route plus its own networks.
? A branch must import routes from a local partner but should not receive any external ones from outside. Type?
+ NSSA
- Stub
- Totally stubby
- Area 0
= That is precisely what type 7 is for.
? What does “O IA” mean?
+ The route comes from another area
- The route is invalid
- The route is external
- The route is static
= Inter-area.

== challenge | Challenge: 200 routers, five regions | 12
@text
A company with 200 routers uses a single area 0. Addressing: headquarters 10.0.0.0/13; regions North 10.8.0.0/13, South 10.16.0.0/13, East 10.24.0.0/13, West 10.32.0.0/13. Each region has 40 routers with 300 subnets, headquarters 40 routers with 100 subnets. In addition, 500 external routes are imported at headquarters. All branches in the regions have exactly one exit to their region’s two border routers. In West, a partner network with 20 routes is connected locally.
@quiz
?input How many routes does a router in North have now (internal + external)?
+ 1800
= 4 × 300 + 100 + 500.
?sort Which area type for which region?
+ Area 0: Headquarters core with border routers
+ Totally stubby: North; South; East
+ NSSA (totally): West
= Only West has to import something itself.
?input How many summary routes does area 0 receive from the four regions if every ABR pair summarises completely?
+ 4
= One /13 per region.
?input How many routes remain approximately for a router in North: 300 own subnets plus what?
+ 1
= A default route. Instead of 1,800 there are 301.
? A line in South fails. Which routers recalculate their map?
+ Those in area South
- All 200
- Only the two routers at the line
- None
= The summary remains stable.
? Why are two ABRs per region better than one?
+ If one fails, the region stays connected
- OSPF requires two
- It halves the number of routes
- One of them is the BDR
= And both need a good connection within the region.

%% ospf-troubleshooting | OSPF Troubleshooting | Why neighbours do not become friends.
== stuck-states | Stuck states | 12
@goals
- Assign causes to INIT, 2-WAY, EXSTART and LOADING
- Check the parameters that must match
- Use the right command for each step
@terms
- Stuck: the adjacency remains in an intermediate state
- Dead timer: countdown until the neighbour is considered lost
@theory
### The state reveals the cause
| State | Suspicion |
|---|---|
| No neighbour at all | interface not in OSPF, passive, area, timers, mask, authentication, ACL blocks protocol 89, link down |
| **Init** | hellos arrive only in one direction: ACL, one-sided multicast problem, authentication on one side |
| **2-Way** | normal between non-DRs; a problem if both have priority 0 |
| **ExStart / Exchange** | **MTU different**, or duplicate router ID |
| **Loading** | packets are lost or damaged |
| Full, then away, then Full | flapping link, duplicate address, CPU overloaded |

Note: if area, timers, mask or authentication differ, the neighbour does *not appear at all*. The router discards the hello. The log or a debug names the reason.
### Procedure
```
1  ping <neighbour>                      layer 3 basics?
2  show ip ospf neighbor                 which state?
3  show ip ospf interface g0/1           area, timers, network type, passive, cost
4  the same on the other side            place side by side
5  show interfaces | show ip interface   MTU, ACL
```

A ping proves *unicast*. OSPF needs **multicast** 224.0.0.5 and protocol 89. So a successful ping does not rule out an ACL.
### Why does the MTU matter?
Hellos are small and always get through. Then the routers exchange the tables of contents (DBD) and state their MTU in them. If the other side’s is larger, the router ignores the packet, since it could not receive large updates. Both repeat for ever: ExStart. Do **not** use `ip ospf mtu-ignore`, but correct the MTU: otherwise the problem returns with the first large update or with large user packets.
@example Stuck since the weekend
After replacing a switch, an adjacency remains in ExStart. Ping works, area and timers match. `show interfaces` shows 9000 on one side, 1500 on the other: jumbo frames had been configured on one router years ago, on the other never. Previously `mtu-ignore` had been set, and it was lost during the replacement. The MTU is now set the same on both sides, and as a side effect the “hanging” backup works too.
@check
? The neighbour hangs in ExStart. What do you check first?
+ The MTU on both sides
- The area number
- The hello interval
- The process number
= Hellos work, large packets do not.
? Ping to the neighbour works, but no neighbour appears. Which causes are possible? Choose all that apply.
+ Different areas
+ A passive interface
+ An ACL that blocks protocol 89
- A broken cable
= A broken cable would also prevent the ping.
? A neighbour is in Init. What does it mean?
+ I receive its hellos, but it does not receive mine
- Everything is in order
- The databases are being exchanged
- It is the BDR
= Check the direction from here to there.

== dr-and-segments | DR effects and strange paths | 11
@goals
- Explain unexpected paths on shared segments
- Choose the right network type
- Find a missing or duplicated route
@terms
- Network type: broadcast, point-to-point, non-broadcast
- Priority 0: router never becomes DR
- LSDB comparison: do both sides have the same map?
@theory
### Who is DR, and who should be?
On an Ethernet segment, the router that was there *first* is often DR, not the best one. A weak old router can thus carry the load of all updates. Since there is no pre-emption, configuring the priority alone changes nothing until the process is restarted. Set `ip ospf priority 0` for routers that should never be DR.

On segments in which not all can reach each other (hub-and-spoke over old WANs or some VPNs), a spoke must not become DR: the other spokes cannot reach it. Symptom: neighbours are *Full*, but routes are missing.
### Network types must match
| Left | Right | Result |
|---|---|---|
| broadcast | broadcast | fine |
| point-to-point | point-to-point | fine, faster |
| broadcast | point-to-point | **Full, but no routes** |

This last line is nasty: the timers are the same, the adjacency comes up, everything looks healthy. But the descriptions in the LSAs do not fit together, and SPF cannot use the link.
### “Full, but the route is missing”
1. Is the network announced at all? On the router that owns it: `show ip ospf interface brief`.
2. Is it in the database? `show ip ospf database`.
   - No → filter, area type (stub), summary.
   - Yes, but not in the routing table → network type, or **another source** with a lower distance wins.
3. **Duplicate router ID**: two routers overwrite each other’s LSA. Routes appear and disappear every few seconds. Typical after copying configurations.
4. Does the route appear, but the path is strange? Compare the *costs* at both ends.
@example The copied router
A new branch router is a copy of an existing one; host name and addresses have been changed. Since then, routes of both branches flicker every five seconds. The router ID 10.255.0.31 was set by hand, and copied along. In the database, the sequence number of this one LSA has risen to 40,000 within a day. After changing the ID and restarting the process, there is calm.
@check
? One side is configured as broadcast, the other as point-to-point. What do you see?
+ FULL, but routes are missing
- No neighbour
- ExStart
- Everything works
= The descriptions of the link do not match.
? Routes of two branches appear and disappear every few seconds. What do you suspect?
+ A duplicate router ID
- An MTU problem
- Too much bandwidth
- A wrong DNS server
= Both overwrite each other’s description.
? You set a higher OSPF priority on the desired DR. Nothing happens. Why?
+ An existing DR is not replaced as long as it lives
- Priority only counts for IPv6
- The highest priority is 1
- The DR is chosen by MAC address
= There is no pre-emption.

== challenge | Challenge: five adjacencies, five mismatches | 26
@lab ospf-neighbours

%% isis | IS-IS | The provider’s favourite interior protocol.
== levels-and-net | Levels and NET addresses | 11
@goals
- Read a NET address
- Assign routers to levels
- Explain why IS-IS runs directly on layer 2
@terms
- IS-IS: Intermediate System to Intermediate System, link-state protocol from the OSI world
- NET: Network Entity Title, address of a router in IS-IS
- Level 1: routing within an area
- Level 2: routing between areas
@theory
### A relative of OSPF
IS-IS arose at the same time as OSPF, but for the OSI protocols. Later, IP was added. The core is the same: hellos, adjacencies, flooding, a map, Dijkstra. Two things look unfamiliar.
### First: no IP
IS-IS packets travel **directly in Ethernet frames**, not in IP. Consequences:

- It works before a single IP address has been configured.
- It cannot be attacked over the Internet: nobody can send an IS-IS packet through a router.
- IPv4 and IPv6 are only *content*. One protocol carries both.
### Second: the NET address
```
49.0001.1921.6800.1001.00
└─────┘ └────────────┘ └┘
 area    system ID     selector (always 00 on routers)
```

Read it from the **right**: `00` is the selector, the next six bytes are the system ID, the rest is the area. `49` means private.

The system ID is often derived from the loopback: 192.168.1.1 → 192.168.001.001 → 1921.6800.1001. So the router remains recognisable.
### Levels
| | Knows | Comparable to OSPF |
|---|---|---|
| Level 1 | its area | internal router |
| Level 2 | connection between areas | backbone |
| Level 1-2 | both | ABR |

The boundary runs on the **link**, not through the router: a router belongs entirely to *one* area. There is no area 0. The backbone is the connected chain of all level-2 routers, whatever their area number.

A level-1 router sends unknown destinations to the nearest level-1-2 router. It behaves like a totally stubby area from the outset.
@example Reading an unknown configuration
You take over a provider network and find `net 49.0020.0102.5500.0012.00`. From the right: selector 00, system ID 0102.5500.0012 → 010.255.000.012 → loopback **10.255.0.12**, area 49.0020. In two minutes, a list of 60 routers with loopback and area is created, only from the NETs.
@check
?input Which system ID is contained in 49.0001.1921.6800.1001.00? (three groups with dots)
+ 1921.6800.1001
= The six bytes before the selector.
? Why can IS-IS not be attacked from the Internet?
+ Its packets are not IP packets and are not forwarded by routers
- It is encrypted
- It uses secret ports
- It is unknown
= It exists only on the directly connected link.
? What corresponds to an ABR in IS-IS?
+ A level 1-2 router
- A level 1 router
- The DR
- The selector
= It knows its area and the backbone.

== compare-and-fabric | Compared with OSPF, and in fabrics | 11
@goals
- Argue for OSPF or IS-IS in a given network
- Explain why IS-IS reappears in data centres
- Name practical differences
@terms
- TLV: Type-Length-Value, extensible building block in the message
- Fabric: network of many equal paths in a data centre
- Wide metrics: metrics with 24 instead of 6 bits
@theory
### Side by side
| | OSPF | IS-IS |
|---|---|---|
| Transport | IP protocol 89 | directly on layer 2 |
| IPv4 and IPv6 | OSPFv2 and OSPFv3 | one protocol |
| Extension | new LSA types | new TLVs |
| Area boundary | in the router | on the link |
| Backbone | area 0 | chain of level-2 routers |
| MTU | checked at the start | hellos are padded to full size |
| Knowledge in the market | widespread | mostly providers |
| Support in small devices | nearly always | rare |
### Why do providers love it?
**TLV**: a message consists of blocks “type, length, content”. An old router skips types it does not know and passes them on. That is how IPv6, traffic engineering and segment routing were added without rebuilding the protocol. In addition, there are long experience, calm behaviour with a thousand routers in one level, and independence from IP.
### Why in the data centre?
In a **fabric** every leaf switch is connected to every spine. An *underlay* is needed that provides reachability between the loopbacks, nothing more. IS-IS does this with a few lines. Automated fabrics choose it because it works *before* IP addresses are assigned: the controller can find the neighbours and only then distribute addresses. You often do not even see it: it runs invisibly under the surface.
### What should you choose?
- Company network with various devices, staff trained in OSPF: **OSPF**.
- Provider backbone, dual stack, hundreds of routers: **IS-IS**.
- Data centre: what the manufacturer’s design provides for; sometimes BGP alone.

Technically both are equally good. The decisive factors are the devices, the people and the environment.
@example The argument that counted
A regional provider with 45 routers is planning IPv6. Its OSPF only carries IPv4; it would need OSPFv3 *in addition*: two protocols, two sets of neighbours, two sources of error. IS-IS would carry both. Yet the team of three has never used it. They run a six-week trial in the laboratory, and then change over during one night, with IS-IS running in parallel at a higher distance until everything is right.
@check
? Why can IS-IS be extended easily?
+ Unknown TLVs are skipped and passed on
- It has no message format
- It is updated every year
- It uses HTTP
= Old and new routers can coexist.
? Which advantage does IS-IS have for dual stack?
+ One protocol carries IPv4 and IPv6
- It translates between the two
- It makes IPv4 unnecessary
- It needs no addresses for PCs
= OSPF needs v3 for this, or two instances.
? A medium-sized company with mixed devices and an OSPF-trained team plans a new network. Recommendation?
+ OSPF
- IS-IS because of the TLVs
- RIP
- Neither
= Devices and knowledge decide.

== challenge | Challenge: translate an OSPF design | 10
@text
OSPF design of a company:

- Area 0: C1 (loopback 10.255.0.1), C2 (10.255.0.2)
- ABRs: B1 (10.255.1.1, areas 0 and 1), B2 (10.255.2.1, areas 0 and 2)
- Area 1, totally stubby: S11 (10.255.1.11), S12
- Area 2, totally stubby: S21, S22

Translate into IS-IS with areas 49.0000, 49.0001 and 49.0002.
@quiz
?input What is the system ID of B1 if it is derived from the loopback 10.255.1.1?
+ 0102.5500.1001
= 010.255.001.001 → 0102.5500.1001.
?sort Which level do the routers get?
+ Level 2 only: C1; C2
+ Level 1-2: B1; B2
+ Level 1 only: S11; S12; S21; S22
= Border routers do both.
? Which area does B1 belong to?
+ 49.0001 only
- 49.0000 and 49.0001
- 49.0000 only
- None
= A router has one area; the boundary runs on the link to C1.
? What do you have to configure so that S11 only receives a default route?
+ Nothing, that is the default behaviour of level 1
- area 1 stub no-summary
- A static route
- An NSSA
= Level-1 routers use the nearest level-1-2 router for everything unknown.
? Which statement on area 0 is right?
+ IS-IS does not need it; the connected chain of level-2 routers is the backbone
- It must be called 49.0000
- It must contain all routers
- It is created automatically with number 0
= The number of the area does not matter for the backbone.

%% bgp-basics | BGP Fundamentals | The protocol that holds the Internet together.
== as-and-policy | Autonomous systems and policy | 12
@goals
- Explain why BGP does not look for the shortest path
- Distinguish customer, peer and provider
- Read an AS path
@terms
- Autonomous system (AS): network under one administration with its own number (ASN)
- AS path: list of the AS that a route has passed through
- Transit: a provider carries traffic to the whole Internet, for payment
- Peering: two networks exchange their own customers’ traffic, mostly free of charge
@theory
### 75,000 networks without a boss
The Internet consists of over 75,000 autonomous systems: providers, companies, universities. Each has a number, e.g. AS 64500 (the range 64496–64511 is reserved for examples, 64512–65534 for private use). Nobody knows the map of the whole. No one would publish their internal structure and prices anyway.

**BGP** therefore does not exchange maps, but *offers*: “You can reach 203.0.113.0/24 via me, path 64500 64510.”
### Money, not metres
| Relationship | Who pays? | What do I announce to them? |
|---|---|---|
| Customer | the customer pays me | everything |
| Peer | nobody | only my own networks and those of my customers |
| Provider | I pay | only my own networks and those of my customers |

A route via a customer earns money, one via a provider costs money. So networks prefer: **customer > peer > provider**, even if the path via the provider is shorter. This is why your packets may travel from one end of the town to the other via Frankfurt: both providers have no peering here.
### The AS path
```
203.0.113.0/24   path 64501 64507 64510
```

Read from left to right: neighbour first, origin at the far right. Every AS adds itself at the front when passing the route on. The path fulfils two tasks: it **prevents loops** (whoever finds its own number discards the route), and serves as a rough length for comparison. One AS can mean one router or a whole continent: “shorter” does not mean faster.
### Reliable and calm
BGP uses **TCP port 179**. After the initial full exchange, only changes are sent. Neighbours are configured by hand on both sides, no one joins uninvited. BGP is deliberately slow: stability is more important than speed.
@example Why via Amsterdam?
A company in Vienna notices that packets to an office two streets away take 38 ms. The traceroute leads via Amsterdam. The providers of both sites have no peering in Vienna; they only meet at the large exchange point in Amsterdam. Nothing is broken. After changing one site to a provider that is present at the Vienna exchange point, it takes 2 ms.
@check
? By what does BGP primarily decide in practice?
+ Policy and business relationships
- Bandwidth
- Number of routers
- Distance in kilometres
= The shortest path is only one of several criteria.
? The path is “64501 64507 64510”. Which AS is the origin?
+ 64510
- 64501
- 64507
- All three
= It is on the far right.
? What do you announce to your provider?
+ Your own networks and those of your customers
- All routes you know
- Only the default route
- The routes of your other provider :: Then you would become a transit network for both.
= Otherwise you would carry other people’s traffic.
? Which transport does BGP use?
+ TCP port 179
- UDP port 520
- IP protocol 89
- Ethernet directly
= Reliability is left to TCP.

== sessions-and-prefixes | Sessions and announcing prefixes | 13
@goals
- Establish eBGP and iBGP and explain the differences
- Announce a prefix and verify it from outside
- Name typical reasons for a missing session
@terms
- eBGP: session between different AS
- iBGP: session within one AS
- Looking glass: public view of another network’s BGP table
- Next-hop-self: own address as the next hop for iBGP neighbours
@theory
### Establishing a session
::seq id=bgp | Follow the establishment of a session.

```
router bgp 64500
 neighbor 198.51.100.1 remote-as 64501          eBGP, other AS
 neighbor 10.255.0.2   remote-as 64500          iBGP, same AS
 neighbor 10.255.0.2   update-source loopback0
 neighbor 10.255.0.2   next-hop-self
 network 203.0.113.0 mask 255.255.255.0
```

| | eBGP | iBGP |
|---|---|---|
| Neighbour | other AS | same AS |
| Usually | directly connected | via loopback, several hops |
| AS path | is extended | unchanged |
| Next hop | is set to oneself | remains unchanged |
| Pass on to iBGP neighbours | yes | **no** |

The last line causes trouble: a route learned by iBGP is *not* passed on to other iBGP neighbours, since the AS path could not reveal a loop there. So all routers need sessions with all (*full mesh*), or a **route reflector**.
### Announcing
`network 203.0.113.0 mask 255.255.255.0` only has an effect if **exactly this prefix** is in the routing table. This is why a null route is often added:

```
ip route 203.0.113.0 255.255.255.0 Null0
```

It keeps the announcement stable even if internal parts fail. On the Internet, IPv4 prefixes longer than **/24** are practically not accepted (IPv6: /48).
### Verifying
Inside: `show bgp summary` (number = number of received prefixes; a word such as *Active* or *Idle* = no session), `show bgp neighbors … advertised-routes`. **Outside**: on a *looking glass*. Only what others see is really announced.
### The session does not come up
Typing error in the AS number, TCP 179 blocked, missing route to the loopback, `update-source` forgotten, password different. *Active* does not mean “works”, but “actively trying”.
@example Announced, but nobody comes
A company announces its new network. The session is established, but the looking glass shows nothing. Internally there are 203.0.113.0/25 and .128/25, but not a /24 in the routing table: the `network` command finds no exact match and remains silent. With the null route for the /24, the prefix appears on the looking glass 40 seconds later.
@check
? show bgp summary shows “Active” for a neighbour. What does it mean?
+ The session is not established, the router is trying
- Everything works
- The neighbour is the preferred one
- The prefix is active
= An established session shows a number.
? The network command names a /24, but only two /25 are in the table. What happens?
+ Nothing is announced
- Both /25 are announced
- The /24 is announced anyway
- The router restarts
= An exact match is required.
? Why do iBGP networks need a full mesh or a route reflector?
+ Routes learned by iBGP are not passed on to other iBGP neighbours
- TCP permits only two partners
- iBGP has no next hop
- For more bandwidth
= Loop protection by AS path does not work within one AS.
?input What is the longest IPv4 prefix that is generally accepted on the Internet?
+ /24
= Longer ones are filtered.

== challenge | Challenge: connect to two providers | 12
@text
Your company (AS 64500, prefix 203.0.113.0/24) connects to provider A (AS 64501, neighbour 198.51.100.1) and provider B (AS 64502, neighbour 192.0.2.1). Routers R1 (to A) and R2 (to B) are connected internally by OSPF and have loopbacks 10.255.0.1 and 10.255.0.2.

After configuration you see:

```
R1# show bgp summary
Neighbor        AS      Up/Down    State/PfxRcd
198.51.100.1    64501   02:11:04   948211
10.255.0.2      64500   never      Active

Looking glass (AS 64599):
203.0.113.0/24    path 64501 64500
198.18.7.0/24     path 64502 64500 64501 64530
```
@quiz
? Which session is not established?
+ iBGP between R1 and R2
- eBGP to provider A
- Both
- None
= Never, Active.
? What are likely causes? Choose all that apply.
+ update-source loopback0 is missing on one side
+ No route to the other loopback
- The prefix is too long
- Provider A refuses the session
= Both affect only the internal session.
? What does the second line of the looking glass show?
+ Your company passes on routes from provider A to provider B
- Provider B is your customer
- Everything is right
- The prefix 198.18.7.0/24 belongs to you
= The path 64502 **64500** 64501: you have become a transit network, a route leak.
? How do you remedy this?
+ An outbound filter that only permits 203.0.113.0/24
- A longer AS path
- Switching off provider A
- A higher local preference
= Announce only what belongs to you.
? 203.0.113.0/24 is only visible via 64501. What do you check?
+ Whether R2 has the prefix in its table and announces it to B
- Whether provider A is faster
- Whether the TTL is right
- Whether the /24 is too short
= Without iBGP and a null route of its own, R2 may not know the prefix.
? What must also be registered so that others trust the announcement?
+ A ROA in RPKI: 203.0.113.0/24, origin AS 64500
- A DNS entry
- A MAC address
- A VLAN
= The next submodule deals with it.

%% bgp-path-selection | BGP Path Selection and Policy | Decisions step by step.
== attributes-in-order | Attributes in order | 13
@goals
- Determine the best path from a table
- Steer outbound traffic with local preference
- Influence inbound traffic with prepending, MED and communities
@terms
- Local preference: preference within one’s own AS, higher is better
- MED: hint to a neighbouring AS on which entrance it should use, lower is better
- Prepending: adding one’s own AS number several times
- Community: label on a route that triggers agreed actions
@theory
### The order
The first difference decides; everything below is no longer considered.

| # | Criterion | Better |
|---|---|---|
| 0 | Next hop reachable? | otherwise the route is out |
| 1 | Weight (Cisco, only local) | higher |
| 2 | **Local preference** | higher |
| 3 | Originated by oneself | yes |
| 4 | **AS path length** | shorter |
| 5 | Origin type | IGP before EGP before incomplete |
| 6 | **MED** (same neighbouring AS) | lower |
| 7 | eBGP before iBGP | eBGP |
| 8 | Cost to the next hop | lower |
| 9 | Oldest route, then router ID | older, lower |

Example:

| Path | Local pref | AS path | MED |
|---|---|---|---|
| A | 100 | 64501 64510 | 0 |
| B | **200** | 64502 64505 64507 64510 | 50 |

B wins in step 2. That its path is twice as long is no longer looked at.
### Outbound: your decision
You decide yourself how packets *leave* you: **local preference**. It is distributed by iBGP to all routers of your AS and does not leave it. Provider A 200, provider B 100: everything goes out via A; if A fails, via B.
### Inbound: only a request
How others reach *you* is decided by *them*. You can give hints:

- **Prepending**: announce via B with path `64500 64500 64500`. Longer, thus less attractive. It does not help if the other side has a local preference set.
- **MED**: only between two connections to the *same* AS.
- **Communities**: agreed with the provider, e.g. `64502:80` = “set local preference to 80 at your side”. Works most reliably.
- **More specific prefixes**: a /24 beats the /23. It is effective, but enlarges the tables of the entire world. Only as a last resort.
@example Prepending without effect
A company has prepended five times via the expensive provider B, but 40 % of the traffic still comes in there. B’s own customers are to blame: B sets a local preference of 200 for customer routes, 100 for routes from peers. Step 2 beats step 4. The community `64502:80` lowers the preference at B itself, and the share falls to 3 %.
@check
? Path 1: local pref 150, AS path length 5. Path 2: local pref 100, AS path length 1. Which wins?
+ Path 1
- Path 2
- Both
- The older one
= Local preference comes before the path length.
? With what do you steer outbound traffic?
+ Local preference
- MED
- Prepending
- The community of a provider
= It applies in your own AS.
? Why can you only influence inbound traffic indirectly?
+ The decision is made by the other networks
- BGP forbids it
- Because of NAT
- Inbound traffic uses other cables
= You give hints, they decide.
?order Put the criteria in the order in which they are checked.
+ Local preference
+ AS path length
+ MED
+ eBGP before iBGP
+ Cost to the next hop
= The first difference ends the comparison.

== leaks-hijacks-rpki | Leaks, hijacks and RPKI | 12
@goals
- Distinguish route leak and hijack
- Explain origin validation with ROAs
- State what RPKI does not protect against
@terms
- Route leak: passing on routes contrary to the agreement
- Prefix hijack: announcing someone else’s prefix
- RPKI: Resource Public Key Infrastructure, certificates for address blocks
- ROA: Route Origin Authorization, signed statement which AS may announce a prefix
@theory
### A system built on trust
BGP believes what neighbours say. Whoever announces 203.0.113.0/24 gets traffic for it, whether it belongs to them or not.

- **Hijack**: AS 64666 announces your /24 as its origin. Part of the world goes there. If it announces two /25 (where accepted) or a /24 out of your /22, **everyone** goes there: the more specific prefix wins.
- **Leak**: a customer passes on the routes of provider A to provider B. Suddenly a small line carries half the Internet. Usually no malice, but a missing filter.
### RPKI
The owner of a block signs a **ROA**: “203.0.113.0/24, max. length /24, origin AS 64500.” Routers compare each announcement:

| Result | Meaning | Usual action |
|---|---|---|
| Valid | prefix, length and origin match | accept |
| Invalid | a ROA exists, but contradicts | **discard** |
| NotFound | no ROA exists | accept |

For your own prefixes, create ROAs, with a **max length** equal to what you really announce. If you state /24 for a /20, an attacker could announce a /24 with a *forged origin* and would be valid.
### What remains open
RPKI only checks the **origin**, i.e. the last number in the path. An attacker can append your AS as a fake origin: `64666 64500`. Origin “valid”, path a lie. Against this there are filters by customer lists, **ASPA** (which providers does an AS have?) and in the long term signed paths.

So, everyone needs three things: **outbound filters** (only your own prefixes), **inbound filters** (from customers only their prefixes, with a maximum number), and **RPKI**.
@example The video platform that disappeared
In February 2008, a national provider wanted to block a large video platform within its country and set up a more specific /24 route to nowhere. The route escaped to its international provider, which had no filter. Within minutes, the /24 attracted the traffic of large parts of the world, into nothing. The platform reacted with even more specific announcements, and after about two hours the leak was stopped. Today a ROA would mark the announcement as invalid.
@check
? AS 64666 announces 203.0.113.0/24. A ROA only permits AS 64500. Result?
+ Invalid
- Valid
- NotFound
- It depends on the path length
= The origin does not match.
? What does RPKI origin validation not detect?
+ A forged path that ends with the correct origin AS
- An announcement by a foreign origin AS
- A prefix that is too specific beyond the max length
- An invalid origin
= Only the origin is checked.
? How does a route leak differ from a hijack?
+ The routes are genuine but passed on contrary to the agreement
- It only affects IPv6
- It is always intentional
- The origin is forged
= Origin correct, path not intended.

== challenge | Challenge: shift traffic to the cheaper provider | 11
@text
AS 64500 with 203.0.112.0/23. Provider A (64501): 10 Gbit/s, cheap. Provider B (64502): 1 Gbit/s, expensive, as a reserve. Currently, outbound traffic is split half and half, 45 % comes in via B. B offers communities: `64502:70` (local pref 70), `64502:0` (do not pass on). If A fails, B must take over everything in both directions.

A ROA exists: 203.0.112.0/23, max length /23, AS 64500.
@quiz
? How do you move the outbound traffic to A?
+ Higher local preference for routes from A
- Prepending towards A
- MED towards A
- Switch off B
= Applies to all routers in your own AS.
? What is the best choice for inbound?
+ Announce the prefix to B with the community 64502:70
- Do not announce the prefix to B at all :: Then there is no redundancy inbound.
- Use the community 64502:0 :: Then the rest of the world would not reach you via B if A fails.
- Prepending towards A
= B itself then prefers the way via its peers, and still knows you directly as a reserve.
? A colleague suggests announcing two /24 via A and only the /23 via B. What happens with the existing ROA?
+ The /24 are invalid, as the max length is /23
- They are valid
- They become NotFound
- Nothing changes
= They would be discarded by many networks: a self-inflicted failure.
? A fails. How do packets from the Internet reach you?
+ Via B, since the /23 is still announced there
- Not at all
- Via A with a longer path
- Only from B’s customers
= The announcement via A disappears, B’s remains.
? What do you test before you rely on it?
+ Switch off the session to A in a maintenance window and measure in both directions
- Nothing, the theory is right
- Only a ping to B
- The number of ROAs
= And whether 1 Gbit/s is sufficient for the whole load.

%% redistribution | Redistribution and Protocol Choice | When worlds meet.
== one-way-and-mutual | One-way and mutual redistribution | 12
@goals
- Explain why redistribution is needed
- Recognise the danger of feedback
- Set a sensible starting metric
@terms
- Redistribution: passing routes from one protocol to another
- Seed metric: starting metric for imported routes
- Route feedback: a route returns to its origin by a detour
@theory
### Two worlds, one router
Two companies merge: one runs EIGRP, the other OSPF. Until everything is uniform, a router stands at the boundary and speaks both. It knows all routes but passes on nothing by itself. That is what **redistribution** is for:

```
router ospf 1
 redistribute eigrp 100 subnets metric 50 metric-type 1
router eigrp 100
 redistribute ospf 1 metric 100000 100 255 1 1500
```

The metrics of the two worlds cannot be converted. You must set a **seed metric**. If it is missing in EIGRP, the routes are not imported at all: a frequent reason for “it doesn’t work”.
### One-way first
Often it suffices to import in *one* direction and give the other side a default route. A small network at the edge does not need the details of the large one. **One-way + default route** cannot form feedback, and should always be your first idea.
### Mutual at two points: danger
For redundancy, *two* routers connect the worlds, X and Y, both in both directions:

1. X takes N from EIGRP into OSPF.
2. Y learns N by OSPF (distance 110).
3. Y also knows N from EIGRP. If it was imported there externally, its distance is **170**. OSPF with 110 wins!
4. Y now sends packets for N into the OSPF world, towards X, and announces N back into EIGRP.
5. Routers in EIGRP believe Y → loop, or an absurd detour.

The cause is that distances only compare trustworthiness and know nothing of origin. The next lesson shows how to prevent this.
@example The detour across the ocean
After connecting two networks at two points, packets between two offices in Hamburg take the route via New York. The second border router preferred the OSPF route to its own neighbour building, which came from the first border router in New York. Everything “worked”, only 90 ms slower. Nobody searched for a fault because nothing was broken.
@check
? What happens to routes redistributed into EIGRP without a metric?
+ They are not imported (exception: connected and static)
- They receive the metric 0
- They receive the hop count
- They become default routes
= The seed metric is mandatory there.
? Which variant should you examine first when connecting a small network?
+ Import in one direction, default route in the other
- Mutual redistribution at three points
- No connection
- A static route per host
= No feedback is possible.
? Why is mutual redistribution at two points dangerous?
+ A route can return to its origin through the second router
- Two routers have the same MAC address
- It doubles the bandwidth
- OSPF permits only one ASBR
= Administrative distance knows no origin.

== tagging-and-choice | Filtering, tags and the choice of protocol | 12
@goals
- Prevent feedback with tags
- Check a migration for freedom from loops
- Select a protocol according to criteria
@terms
- Route tag: number attached to an external route
- Route map: list of conditions and actions for routes
- Migration: orderly change from one protocol to another
@theory
### Marking the origin
On import, each route receives a **tag**. At the other border, everything with this tag is refused:

```
route-map EIGRP-TO-OSPF deny 10
 match tag 110                      came from OSPF, do not send it back
route-map EIGRP-TO-OSPF permit 20
 set tag 90

route-map OSPF-TO-EIGRP deny 10
 match tag 90                       came from EIGRP
route-map OSPF-TO-EIGRP permit 20
 set tag 110
```

Both border routers get the same rules. A route can now cross the boundary at most *once*. In addition, adjust the distance: externally learned OSPF routes at the border routers above 170 (`distance ospf external 180`), so that they prefer the original.

Also filter to the **expected prefixes**. Whoever only expects 10.40.0.0/14 from the partner does not accept a default route from there.
### Checking
1. For each prefix: at which point did it originate? Does the best route on *each* border router point there?
2. Traceroute in both directions, from both sides.
3. Switch off border router X. Does everything work via Y? Switch it on again. Does everything return?

The third step is the crucial one. Feedback often forms only at *recovery*.
### Which protocol?
| Situation | Choice |
|---|---|
| 1–3 routers, no redundancy | static |
| Company, mixed devices | OSPF |
| Existing pure Cisco network, running well | keep EIGRP |
| Provider, large dual-stack backbone | IS-IS + BGP |
| Two Internet providers, own prefix | BGP at the edge |
| Data-centre fabric | BGP or IS-IS |

Redistribution is a **bridge, not a home**. Set an end date for it. Two protocols permanently mean twice the knowledge and twice the possible errors.
### Migration without a bridge
Often you can do without redistribution: run the new protocol **in parallel** on all routers, with a *worse* distance. Compare both tables. If they match, swap the distances, wait a week, remove the old protocol.
@example 60 routers in one evening
A company changes from EIGRP to OSPF without redistribution. For three weeks, OSPF runs alongside with distance 200, invisible. A script compares both results daily and finds two forgotten networks. On the evening in question, EIGRP’s distance is raised to 210 on all routers. The routes change their letter, no ping is lost. Two weeks later, EIGRP is removed.
@check
? What does a route tag do in mutual redistribution?
+ It marks the origin, so that the route is not returned
- It increases the bandwidth
- It encrypts the route
- It shortens the AS path
= The second border refuses tagged routes.
? How can a migration avoid redistribution?
+ Run both protocols in parallel with different distances and then swap
- Switch everything off and on again
- Only static routes
- Two routers per PC
= The new protocol is checked before it is used.
? Which test most often reveals feedback?
+ Failure and recovery of a border router
- A ping within one subnet
- The colour of the LEDs
- A restart of the PCs
= On recovery, the order in which routes are learned changes.

== challenge | Challenge: merge without loops | 12
@text
Network E (EIGRP, 10.40.0.0/14) and network O (OSPF, 10.60.0.0/14) are connected by border routers X and Y. Both redistribute in both directions, without filters. Distances: EIGRP internal 90, external 170; OSPF 110.

10.41.7.0/24 is a stub network that was imported into EIGRP as an **external** route (from static).

```
Y# show ip route 10.41.7.0
O E2 10.41.7.0/24 [110/20] via 10.60.0.1   (towards X)
```
@quiz
? Why does Y send packets for 10.41.7.0/24 into network O?
+ OSPF has 110, the external EIGRP route 170
- EIGRP is switched off
- The metric 20 is smaller
- The prefix is longer
= The lower distance wins, although the origin lies in E.
? Would 10.41.8.0/24, an internal EIGRP route, also be affected?
+ No, internal EIGRP has 90 and beats OSPF
- Yes, all routes
- Yes, but only at X
- Only with IPv6
= Hence only some destinations take the detour.
? What can happen if Y announces the route back into EIGRP?
+ Routers in E can regard Y as the way to 10.41.7.0/24, and a loop forms
- Nothing
- The route becomes faster
- Y becomes the DR
= The feedback is complete.
?order Put the measures in a sensible order.
+ Set tags on import at both border routers
+ Refuse routes with the other side’s tag
+ Raise the distance for external OSPF routes on X and Y above 170
+ Test failure and recovery of X and Y
+ Plan the end of the redistribution
= First prevent the circle, then prove it, then dismantle the bridge.
? What do you additionally filter?
+ From O to E only 10.60.0.0/14, from E to O only 10.40.0.0/14
- All routes
- Only the default route in both directions
- Nothing
= A wrong prefix then does not cross the boundary at all.

%% exam | Routing Protocols: final assessment
? Which protocol gives every router a complete map of its area?
+ OSPF
- RIP
- BGP
- EIGRP
= Link state.
? What limits RIP to 15 hops?
+ The metric 16 means unreachable
- The TTL
- UDP
- The number of interfaces
= A small infinity shortens the counting.
? EIGRP: FD 5,000. Neighbour Y reports 4,900, total 9,000. Is Y a feasible successor?
+ Yes, 4,900 < 5,000
- No, because 9,000 is too high
- No, only the successor may report less
- Only if Y is a stub
= The reported distance counts.
? Which phase of convergence does BFD shorten?
+ Detection
- Calculation
- Flooding
- Installation
= Often the longest one.
? Which parameter does not have to match for OSPF neighbours?
+ Process number
- Area
- Hello interval
- Subnet mask
= It is only of local significance.
?input Reference bandwidth 100,000 Mbit/s, link 10 Gbit/s. OSPF cost?
+ 10
= 100,000 / 10,000.
? Links: A–B 10, B–D 10, A–C 5, C–D 20. Which cost does A have to D?
+ 20
- 25
- 15
- 30
= Via B: 10 + 10; via C: 25.
? A neighbour hangs in ExStart. Most probable cause?
+ Different MTU
- Different area
- Wrong password
- Passive interface
= Hellos pass, the tables of contents do not.
? Which area type accepts neither type 3 nor type 5?
+ Totally stubby
- Stub
- NSSA
- Backbone
= Only a default route.
? Which LSA type announces networks from another area?
+ 3
- 1
- 5
- 7
= Created by the ABR.
? What is special about IS-IS?
+ It runs directly on layer 2 and carries IPv4 and IPv6
- It uses TCP 179
- It only knows hop counts
- It works only with Cisco
= Therefore it cannot be reached via IP.
? In BGP, path A has local pref 300 and 6 AS in the path; path B local pref 100 and 1 AS. Which is chosen?
+ A
- B
- Both
- The path with the lower MED
= Local preference is compared first.
? show bgp summary shows “Idle”. What does it mean?
+ No session is established
- The neighbour is waiting for traffic
- All prefixes were received
- The neighbour is a backup
= Only a number means an established session.
? A ROA permits AS 64500 for 203.0.112.0/23, max length /23. AS 64500 announces 203.0.113.0/24. Result?
+ Invalid
- Valid
- NotFound
- Accepted since the AS matches
= The prefix is longer than permitted.
? How do you prevent route feedback between two protocols?
+ Tag routes on import and refuse them at the other border
- Increase the TTL
- Use the same metric
- Restart both routers
= Each route crosses the boundary only once.
