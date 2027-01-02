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
- Only the distance to each destination :: That is distance vector.
- Only what its direct neighbours recommend :: Recommendations are the way of RIP.
- The list of all networks on the way to a destination :: That is path vector, as in BGP.
= It calculates the paths itself.
? Why can BGP avoid loops easily?
+ An AS discards routes whose path contains its own number
- Every AS knows the complete map of the Internet and calculates on it :: Nobody has this map.
- Each route carries a TTL that falls by one at every AS :: Only packets have a TTL.
- Spanning Tree blocks the surplus links between providers :: Spanning Tree works within a LAN.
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
- Calculating the new paths :: With link state, a matter of milliseconds.
- Writing the table into the hardware :: Only noticeable with very many prefixes.
- Passing the message on to the others :: A few milliseconds per router.
= Especially when the interface stays up.
? What does BFD do?
+ It detects failures within fractions of a second
- It calculates a second path before the first one fails :: That is the task of LFA or EIGRP.
- It encrypts the messages between two routing neighbours :: BFD only asks: are you still there?
- It replaces OSPF where speed is important :: It works for OSPF, not instead of it.
= The routing protocol is informed immediately.
? Why do routing protocols not use the current load as a metric?
+ The traffic would keep jumping between the paths
- Routers cannot measure the load of their own interfaces :: They can, every counter shows it.
- The load is the same on all links of a network anyway :: It differs greatly.
- Measuring would use up most of the bandwidth :: Reading a counter costs nothing.
= A feedback effect prevents stability.
? RIP chooses between two gigabit links in a row and one 2 Mbit/s line. Which path?
+ The 2 Mbit/s line
- The two gigabit links :: RIP does not know any bandwidth.
- Both, divided according to speed :: The hop counts differ.
- Neither, it reports a conflict :: One hop is simply less than two.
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
- A–B–C :: Exactly the link B–C has failed.
- A–C directly :: There is no such link in the ring.
- None, N is unreachable :: The ring has a second half.
= The other half of the ring.
?order What happens in case 2 (OSPF)?
+ B and C notice the failure
+ Both send a new description of their links
+ A and D pass it on unchanged
+ Each router recalculates the map
+ New routes are installed
= Detect, announce, calculate, install.
? What happens in case 3 at B?
+ B asks its neighbours and waits for the answers
- B immediately uses the reserve path it already has in its table :: Without a feasible successor there is none.
- B recalculates the entire map of the network :: EIGRP has no map.
- B waits for the next periodic update after 30 seconds :: That would be RIP.
= Without a feasible successor, the route becomes active.
? Which case takes the longest?
+ Case 1
- Case 2 :: OSPF reports at once and everywhere.
- Case 3 :: Queries run through the ring within milliseconds.
- All the same :: The interfaces go down in all cases, but the news spreads at different speeds.
= Periodic updates pass the news on hop by hop, up to 30 s each.
? The failure now occurs in a provider network between B and C, both interfaces stay up. What determines the duration for OSPF?
+ The dead interval of 40 seconds
- The duration of the SPF calculation on the slowest router :: Milliseconds.
- The number of networks in the area :: It only affects writing, and little.
- The reference bandwidth set on both routers :: It determines costs, not times.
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
3. **Triggered updates**: report changes at once instead of after up to 30 seconds. In addition, **hold-down**: after a loss, do not believe worse news about it for a while (180 s on Cisco devices).

With three routers in a circle, split horizon alone does not suffice. C can bring an outdated message via the other side. Link-state protocols do not have this problem, since everyone knows the map.
@example Rumours in the office
Anna says: “The canteen is open.” Ben hears it from Anna, Carla from Ben. The canteen closes. Anna learns this but then hears from Carla: “It is open, I know it from a reliable source.” The reliable source was Anna herself. Split horizon means: never tell people news you got from them. OSPF means: everyone reads the canteen’s own notice.
@check
? Which metric means “unreachable” in RIP?
+ 16
- 0 :: This would be one’s own network.
- 15 :: This is the last reachable distance.
- 255 :: This is a typical TTL, not a RIP metric.
= 15 hops is the maximum.
? What does split horizon prevent?
+ That a route is announced back to where it came from
- That two routers use the same path at the same time :: This is permitted and normal.
- That a neighbour hears about a failed link too early :: It should hear about it as early as possible.
- That an update contains more than 25 routes :: This is the limit of a RIP packet and another topic.
= This interrupts the simplest circle.
? Why do link-state protocols not count to infinity?
+ Every router calculates from the same map
- Their infinity is a much larger number than 16 :: Then it would only take longer.
- They send no updates after a failure :: They do so immediately.
- TCP delivers their messages in the right order :: OSPF does not use TCP.
= No one relies on second-hand distances.

@practice Count to infinity | rip graph=chain
Let the routers exchange updates round by round. One round takes 30 seconds.
?input Chain, split horizon off, and the network fails. After how many rounds does nobody believe in it any more?
+ 15
= 15 × 30 s are seven and a half minutes.
?input The same with split horizon. How many rounds now?
+ 3
= The bad news runs through the chain once, and nobody contradicts it.
? Choose the ring, with split horizon. What do you observe after the failure?
+ It counts as long as without split horizon
- It settles after 3 rounds, as in the chain :: Play the rounds to the end.
- It never comes to an end :: It ends at 16.
= Split horizon only stops the circle between two neighbours. In a ring, the rumour comes back from behind.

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
- The hop count as a metric :: It was there from the start.
- The regular update every 30 seconds :: RIPv1 had it as well.
- The limit of 15 hops :: It applies to both versions.
= Therefore no variable-length subnets were possible.
? What does “no auto-summary” prevent?
+ That subnets are summarised at class boundaries
- That routes are sent on passive interfaces :: `passive-interface` is responsible for that.
- That the metric rises above 15 after a failure :: Nothing prevents this; the count ends there.
- That updates are sent by multicast to all routers :: Version 2 does exactly this.
= Otherwise 10.1.0.0/16 becomes 10.0.0.0/8.
? Which statement on RIP today is sensible?
+ Keep it only where a device can do nothing else
- Use it in data centres, because its configuration is so short :: Short, but slow and blind to bandwidth.
- Replace OSPF with it in small networks to save computing power :: OSPF is no burden there.
- Use RIPv1, as it is supported by the most devices :: Without masks it is unusable today.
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
+ They circle between B and C
- They arrive at N through C :: The link from C to N has failed.
- A discards them, as the route is missing :: A still has a route.
- They wait at B until N is back :: Routers do not keep packets.
= B points to C, and C points to B.
? At which metric does the process end?
+ 16
- 10 :: No limit is reached there.
- 15 :: 15 is still considered reachable.
- 255 :: The counting stops far earlier.
= Infinity in RIP.
? Which measure would have prevented the very first wrong step?
+ Split horizon: B would not have announced N to C
- A larger maximum hop count: the counting would end later :: This only prolongs the trouble.
- A faster link between B and C: updates would arrive earlier :: The false update as well.
- RIPv2 instead of RIPv1: the mask would be included :: The mask is right in this case.
= B learned N from C.
? With triggered updates, but without split horizon: is it safe?
+ No, a regular update may overtake the news
- Yes, the news of a failure always arrives first :: Nobody guarantees the order.
- Yes, as long as there are only three routers :: Two are enough for the circle.
- No, triggered updates are only sent every 30 seconds :: They are sent immediately.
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
A branch has three paths. In the test, switching from path 1 to path 2 takes 0 pings, but from 2 to 3 takes 4 seconds. `show ip eigrp topology` shows path 2 as a feasible successor; path 3 only appears in `all-links`. Its RD is higher than the FD. The administrator raises the delay on the router’s own interface to path 1 and resets the neighbours once in the maintenance window. The second step matters: EIGRP keeps the *lowest* distance since the last recalculation as its FD. Now the FD is higher, the condition is met, and path 3 is a reserve too.
@check
? When is a neighbour a feasible successor?
+ If its reported distance is below one’s own FD
- If its total metric is the second smallest in the table :: The total says nothing about loops.
- If it is connected with the same bandwidth as the successor :: Bandwidth is not the condition.
- If its reported distance equals one’s own FD :: It must be smaller.
= The condition guarantees freedom from loops.
?input Smallest bandwidth 10 Mbit/s, delays totalling 1000 µs. What is the EIGRP metric?
+ 281600
= 256 × (1000 + 100).
? The successor fails, and there is a feasible successor. What happens?
+ Immediate switchover without asking
- A query to all neighbours about a new path :: Only without a feasible successor.
- A wait of 180 seconds until the route is released :: EIGRP has no such hold-down.
- A recalculation of the complete map :: EIGRP has no map.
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
+ A new path is being sought
- It is working and carries traffic at the moment :: This state is called passive.
- It is preferred over all other routes :: This is the successor.
- It was entered by hand and is never deleted :: This would be a static route.
= Passive is the normal state.
? Why are branches configured as stubs?
+ So that nobody sends them queries
- So that they get more bandwidth for updates :: Stub changes nothing there.
- So that they no longer need any routes :: They still need at least a default route.
- So that they are hidden from the Internet :: That is the job of a firewall.
= A branch with one exit knows no detour anyway.
? What speaks against EIGRP in a new network with several manufacturers?
+ Few others besides Cisco support it
- It converges more slowly than RIP in any topology :: It is one of the fastest.
- It can only carry IPv4 and no IPv6 :: It can do both.
- It needs a backbone area in the centre :: That is OSPF.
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
- B :: B is the successor itself.
- Both A and C :: A does not satisfy “smaller”.
= The condition requires “smaller”, not “equal”.
? What can be done so that C becomes a feasible successor for N2?
+ Raise R’s own metric via A until the FD exceeds 4,000
- Restart C, so that it reports its distance to N2 once more to all neighbours :: It would report the same 4,000.
- Lower the bandwidth of C, so that A remains the best path :: This makes the RD even larger.
- Delete N2 from the table, so that it is learned again :: The numbers stay the same.
= With an FD of e.g. 4,100, RD 4,000 is smaller, and A (4,100) stays the best path. The higher FD applies after the next recalculation of the route.
? N4 is in a branch with a single line. What is the sensible reaction to the query?
+ Accept it, and limit its range by stub and summary
- Enter a static route to N4 through B as a reserve :: B has no way to N4 either.
- Set the metric of N4 to 0, so that it is always the successor :: There is still only one line.
- Switch off queries on all routers of the network :: Then nobody would find a new path any more.
= Redundancy requires a second path.

%% ospf-neighbours | OSPF: Hello and Neighbours | From the first greeting to the same map.
== ospf-basics/hello-and-adjacency | Hello, neighbours and adjacency | 13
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
### More than two on one segment
If five routers are on the same VLAN, ten full adjacencies would arise. Instead, they elect a speaker, the **DR**, and its deputy, the **BDR**, and exchange maps only with these two. Two ordinary routers therefore stay in **2-Way**: that is normal, not a fault. How the election works is the subject of the lesson “Designated router”.

On a cable between exactly two routers none of this is needed. There you set the network type point-to-point, and the two become Full without an election.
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
- Their MTU differs, the exchange cannot begin :: Then you would see ExStart.
- They are in different areas of the network :: Then they would not see each other as neighbours at all.
- Hellos arrive in only one direction :: This state is called Init.
= They are only fully adjacent to DR and BDR.
? Which address do hello packets go to?
+ 224.0.0.5
- 224.0.0.6 :: Only DR and BDR listen there, for changes.
- 224.0.0.9 :: This is the group of RIPv2.
- 255.255.255.255 :: This would disturb every PC on the segment.
= All OSPF routers listen there.
@practice Look at the neighbours | terminal net=ospf dev=R1
Use `show ip ospf neighbor` and `show ip route`.
? How many OSPF neighbours does R1 have?
+ 2
- 1 :: Each of the two links leads to a router.
- 3 :: The third interface leads to PC1, and PC1 does not speak OSPF.
- 0
= R2 and R3.
? Why does the PC1 network not appear with the letter O on R1?
+ It is directly connected
- It belongs to another area :: Then it would carry the letters O IA.
- PC1 does not speak OSPF :: The router announces the network, not the PC.
- R1 has not announced it :: The other routers do know this network.
= Connected (distance 0) beats OSPF.

== neighbour-states | Reading the neighbour table | 12
@goals
- Read every column of the neighbour table
- Name the five OSPF packet types and what each is for
- Tell a healthy neighbour from one that is about to be lost
@terms
- DBD: Database Description, table of contents of the map
- LSR, LSU, LSAck: request, delivery and confirmation of map entries
- DROTHER: router that is neither DR nor BDR
@theory
### Six columns tell the story
This is the first command you enter with every OSPF problem:

```
R1# show ip ospf neighbor
Neighbor ID   Pri  State          Dead Time  Address     Interface
10.255.0.2    1    FULL/DR        00:00:36   10.20.0.2   Gi0/1
10.255.0.3    1    2WAY/DROTHER   00:00:33   10.20.0.3   Gi0/1
10.255.0.4    0    FULL/  -       00:00:38   10.0.14.2   Gi0/2
```

| Column | Question it answers |
|---|---|
| Neighbor ID | Who is it? The **router ID**, not the address on the link |
| Pri | May it become DR? 0 = never |
| State | How far are we, and which role does **the neighbour** have? |
| Dead Time | How long do I still wait for a sign of life? |
| Address | Its address on this link: the next hop in the routing table |
| Interface | Which of **my** interfaces leads there? |

The second line is no fault: R1 and 10.255.0.3 are both DROTHER on that segment and stay in 2-Way. The dash in the third line means: no DR on this link, it is a point-to-point one.
### Five packet types, five tasks
OSPF uses no TCP. It sends five packet types directly in IP (protocol 89) and looks after reliability itself.

| Type | Packet | Says | In the state |
|---|---|---|---|
| 1 | Hello | “I am here, and I hear these neighbours” | Init, 2-Way, then for ever |
| 2 | DBD | “These entries are in my map” | ExStart, Exchange |
| 3 | LSR | “Please send me these ones” | Loading |
| 4 | LSU | “Here they are” | Loading, later with every change |
| 5 | LSAck | “Received” | after every LSU |

Why first a table of contents? Two routers that were separated for a minute differ in perhaps three of 800 entries. Comparing headlines and fetching three entries is much cheaper than sending everything.

In ExStart they first agree who leads the conversation: the one with the higher router ID. This has nothing to do with the DR.
### The dead time as a pulse
With hellos every 10 seconds, the countdown jumps back to 40 each time. On a healthy link you therefore always see a value between about **30 and 40**. If you enter the command several times and find 24, then 17, then 38, hellos are being lost: the neighbour is still Full, but this link will fail soon.

`show ip ospf neighbor detail` also shows how long the neighbour has been Full. Two hours on a link that should have been stable for months is a clue, too.
@example The neighbour that was Full and dying
Users of a branch complain about short interruptions. Monitoring shows OSPF as “Full, green”. A technician repeats the command every few seconds and reads dead times of 31, 22, 13, 39. Three of four hellos are lost. The interface counters confirm it: CRC errors on a damaged fibre. Monitoring had only asked for the state, not for the pulse.
@check
? The table on R1 shows `FULL/DR` for 10.255.0.2. Who is the DR?
+ The neighbour 10.255.0.2
- R1 itself :: The column describes the neighbour, not the own role.
- Both share the role :: There is exactly one DR per segment.
- Nobody yet, the election is still running :: FULL is only reached after the election.
= To see its own role, R1 uses `show ip ospf interface`.
? A neighbour shows dead times of 33, 38, 31, 35. Assessment?
+ Healthy: every hello arrives
- Critical: the time varies too much :: It has to vary: it counts down and is reset by each hello.
- Every second hello is lost :: Then values between 20 and 30 would appear as well.
- The neighbour uses other timers :: Then it would not be a neighbour at all.
= With 10-second hellos the value stays between 30 and 40.
?match What does each packet do?
+ DBD -> lists what is in the map
+ LSR -> asks for missing entries
+ LSU -> delivers entries
+ LSAck -> confirms the delivery
= Contents, request, delivery, confirmation.
? Why do two routers exchange a table of contents before the entries themselves?
+ So that only missing or outdated entries have to be sent
- To find out which of the two becomes DR :: The election is already over by then.
- To measure the bandwidth of the line between them :: OSPF measures nothing. The cost is configured or calculated from the interface.
= Most entries are usually the same on both sides.
@practice Provoke two faults | seq id=ospf
Play the sequence to the end with each setting under “Configuration”.
? Different areas: what does R2 do with the hello?
+ It discards it, and no neighbour appears
- It answers and both stop in 2-Way :: To reach 2-Way, R2 would have to accept the hello.
- It takes over the area number of R1 :: Settings are never adopted from a neighbour.
= Area, timers, subnet and authentication are checked before anything else.
? Different MTU: how far do the two get?
+ ExStart or Exchange
- Init :: The small hellos arrive in both directions.
- Loading :: For this the table of contents would have to be accepted first.
- Full
= The MTU is stated in the database description, not in the hello.
? Matching settings: what does each router do right after both are Full?
+ It calculates the shortest paths itself
- It asks the DR for the finished routes :: Only map entries are exchanged, never finished routes.
- It sends its routing table to the neighbour :: That is what RIP does.
= The same map, but everyone calculates from their own position.

== challenge | Challenge: four lines, four verdicts | 11
@text
A new core router K1 has five colleagues on a server segment and three point-to-point links. All settings were typed by hand last night. This morning you see:

```
K1# show ip ospf neighbor
Neighbor ID   Pri  State           Dead Time  Address      Interface
10.255.0.21   1    FULL/DR         00:00:35   10.20.0.21   Gi0/1
10.255.0.22   1    FULL/BDR        00:00:38   10.20.0.22   Gi0/1
10.255.0.23   1    2WAY/DROTHER    00:00:31   10.20.0.23   Gi0/1
10.255.0.31   0    EXSTART/  -     00:00:37   10.0.31.2    Gi0/2
10.255.0.32   0    INIT/  -        00:00:34   10.0.32.2    Gi0/3
```

The third point-to-point link (Gi0/4 to 10.255.0.33) does not appear at all. A ping to each neighbour address works.
@quiz
?sort Which lines need action?
+ In order: 10.255.0.21; 10.255.0.22; 10.255.0.23
+ Fault: 10.255.0.31; 10.255.0.32; 10.255.0.33
= 2-Way between two DROTHER routers is the normal final state.
? What is the role of K1 on Gi0/1?
+ DROTHER
- DR :: The DR is 10.255.0.21.
- BDR :: The BDR is 10.255.0.22.
- It has none, as it is new :: Every router on a segment has one of the three roles.
= Both other places are taken, and it stays in 2-Way with another DROTHER.
? 10.255.0.31 has been in EXSTART since last night. Where do you look first?
+ At the MTU on both ends of Gi0/2
- At the area number on both ends :: With different areas it would not appear at all.
- At the priority, as it is 0 :: On a point-to-point link there is no election.
- At the cable :: The small hellos arrive regularly.
= Hellos pass, the larger table of contents is refused.
? 10.255.0.32 is in INIT. What does K1 know?
+ It hears the neighbour, but does not find itself in the neighbour’s hello
- The neighbour hears K1, but K1 does not hear the neighbour :: Then K1 would have no line for it.
- Both maps are being compared at the moment :: That would be Exchange.
= So look at the direction from K1 to the neighbour, for example at an ACL there.
? Which causes fit the missing line for 10.255.0.33? Choose all that apply.
+ Hello interval 5 on the other side
+ Gi0/4 is passive
- Another process number on the other side
- No free address for the next hop
= The process number is local. Timers and passive interfaces prevent any neighbour.

%% ospf-basics | OSPF: Map and Cost | Everyone holds the same map and calculates for themselves.
== lsdb-flooding | How the map is made | 13
@goals
- Describe what an LSA contains and what it does not
- Follow a message while it is flooded
- Explain how routers recognise the newer copy
@terms
- LSA: Link-State Advertisement, a router’s description of its own links
- LSDB: Link-State Database, all LSAs together: the map
- Flooding: passing a message on unchanged to everybody
- Sequence number: count of the versions of one LSA
@theory
### Everybody describes only themselves
An LSA is short and modest. R2 writes only what it can see with its own eyes:

| In the router LSA of R2 | Example |
|---|---|
| Who am I? | router ID 10.255.0.2 |
| To whom am I connected, and at what cost? | R1, cost 1; R3, cost 1 |
| Which networks are connected to me? | 10.2.0.0/24, cost 1 |
| Which version is this? | sequence number, age |

It does **not** say: “The network 10.3.0.0/24 is two steps away.” That would be a conclusion, and conclusions are exactly what made distance-vector protocols count to infinity. Link state passes on observations only.
### Passing on, not retelling
If a link changes, the two routers at its ends issue a new version of their LSA. Each neighbour stores it and passes the *same* text on over all other links. Nobody waits for a round and nobody adds anything, so the news crosses a large network in well under a second.

::spf graph=five from=A mode=flood | Send an LSA from A through the network. Dashed links carry a copy that the receiver already had.

Duplicates are intended: they make sure that the news arrives even if one link fails at this very moment. Each LSA is confirmed by the neighbour and repeated after 5 seconds if no confirmation comes.
### Which copy is newer?
Two copies of R2’s LSA meet. The router keeps the one with the **higher sequence number** and discards the other. Without this number, old news could circle for ever.

| Field | Meaning |
|---|---|
| Sequence number | starts at 0x80000001, plus 1 with every new version |
| Age | counts up in seconds; the owner renews it at **1800** |
| Maximum age | at **3600** the entry is deleted: the owner is gone |

Only the owner may change its LSA. If a router wants to withdraw one, it floods it with the age 3600, and everybody deletes it.

A sequence number that rises every few seconds therefore betrays a flapping link, or two routers with the same router ID that keep correcting each other.
@example One number finds the culprit
In a network with 90 routers the processors are constantly busy. Nobody knows why. An administrator lists the database sorted by sequence number. 89 entries are around 0x80000200, which fits a renewal every half hour. One stands at 0x8000F3A0. It belongs to a router in a warehouse whose radio link goes up and down every four seconds. Each change makes all 90 routers calculate anew. The link is repaired, and the load is gone.
@check
? What does R2 write into its LSA?
+ Its own links with their costs
- Its complete routing table :: These would be conclusions. That is how RIP works.
- The distances it learned from its neighbours :: It does not pass on hearsay.
- The shortest path to each network :: Everyone calculates this alone, nobody announces it.
= Observations are announced, conclusions are not.
? A router receives an LSA it already has with the same sequence number. What happens?
+ It does not pass it on any further
- It raises the number and sends it back :: Only the owner may change the number.
- It recalculates all paths :: Nothing has changed in the map.
- It deletes both copies to be safe
= This is how flooding ends by itself.
?input After how many seconds without renewal does an LSA disappear from the map?
+ 3600
= Renewed every 1800 seconds, deleted at 3600.
? Why does OSPF not count to infinity like RIP?
+ Every router knows the original description from the router at the failed link
- Its metric has no upper limit, so that counting would take for ever :: That would make it worse, not better.
- It sends its messages by TCP, so that none of them is ever lost :: It uses IP protocol 89 with its own confirmations.
= Nobody can be misled by a neighbour’s outdated conclusion.
@practice Watch the news spread | spf graph=five from=A mode=flood
Start with the five routers, seen from A, without a broken link. Go through all steps.
?input In which step do all five routers have the LSA for the first time?
+ 3
= Step 1: only A. Step 2: B and C. Step 3: D and E as well.
?input How many copies have been sent in the end?
+ 10
= Four of them were needed, six were duplicates that ended at once.
? Now break the link C–E. What changes?
+ E gets the news from D, one step later
- E gets no news any more :: There is still a way over D.
- Nothing, E always gets it from D :: Look at the picture without a broken link: the copy from C is first.
= That is why flooding uses every link.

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
### From the map to the route
All routers in an area hold the same collection of LSAs. But nobody tells them the way: each router puts *itself* in the centre of the map and calculates the shortest path to every destination. The result is a tree, and only the first step of each path goes into the routing table: the next hop.
### Dijkstra by hand
Links: R1–R2 cost 1, R2–R3 cost 1, R1–R3 cost 10, R3–network N cost 1. Seen from R1:

| Step | Fixed | Candidates |
|---|---|---|
| 1 | R1 (0) | R2 = 1, R3 = 10 |
| 2 | R2 (1) | R3 = min(10, 1 + 1) = 2 |
| 3 | R3 (2) | N = 3 |

Rule: always fix the candidate with the *smallest* total, then look at its neighbours. Result: N via R2, cost 3, although the direct link has fewer hops.

Why may it be fixed? All other candidates are already more expensive, and each further link only adds to them. Nothing cheaper can come any more.

::spf graph=triangle from=R1 mode=spf | Go through the steps, then change a cost and watch whether the path moves.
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
- The incoming interfaces along the path :: These count for the opposite direction.
- Both ends of each link, added together :: Each direction uses only one end.
- Only the slowest interface on the path :: That was the idea of the EIGRP bandwidth.
= Hence paths can be asymmetrical.
? Links: A–B 5, B–D 5, A–C 3, C–D 9. Which path does A take to D?
+ A–B–D with 10
- A–C–D with 12 :: The first step is cheaper, the total is not.
- Both, half of the traffic each :: Only equal totals are shared.
- A–D directly with 1 :: There is no such link.
= 10 < 12, although the first step to C is cheaper.
? Why should the reference bandwidth be raised on all routers?
+ Otherwise they calculate with different scales
- Otherwise the routers do not become neighbours :: The reference does not appear in the hello.
- Otherwise the DR sends the wrong reference to all :: The value is purely local.
- Otherwise fast links are throttled to 100 Mbit/s :: The cost never limits the speed.
= Different scales lead to strange paths.
@practice Prove the path | terminal net=ospf dev=PC1
Trace the path with `tracert 10.3.0.10`.
? Which path does the packet take?
+ R1 – R2 – R3
- R1 – R3 :: Fewer hops, but cost 10.
- R1 – R3 – R2 :: The server is behind R3.
- R2 – R1 – R3 :: PC1 is connected to R1.
= 1 + 1 is cheaper than 10.
?input How many routers does tracert show before the server?
+ 3
= R1, R2 and R3.

@practice Dijkstra with five routers | spf graph=five from=A mode=spf
Calculate each step on paper before you move on. All links carry their cost.
? Which router is fixed first after A, and at what cost?
+ C with 2
- B with 4 :: B is a neighbour too, but 2 is smaller than 4.
- B with 1 :: 1 is only the last link, the way to C is missing.
= Always the cheapest candidate.
?input What is the cost of the best path from A to B?
+ 3
= Over C: 2 + 1. The direct link costs 4.
?input And to E?
+ 10
= A–C–B–D–E: 2 + 1 + 5 + 2. Over C–E directly it would be 12.
? Now raise the cost of B–C to 9. How does A reach B and D?
+ B directly with 4, D over B with 9
- B directly with 4, D over C with 10 :: 2 + 8 is possible, but 4 + 5 is cheaper.
- B over C with 11, D over B with 16 :: The direct link to B is now cheaper.
= One changed cost can move several paths.

== challenge | Challenge: predict every path | 26
@lab ospf-build

%% ospf-networks | OSPF: Kinds of Links | Two routers on a cable, ten in a VLAN.
== network-types | Network types and passive interfaces | 30
@goals
- Choose the network type that fits a link
- Predict from the type whether there will be a DR
- Keep OSPF away from user networks without losing them
@terms
- Network type: how OSPF treats an interface
- Point-to-point: exactly two routers, no election
- Broadcast: any number of routers that all hear each other
- Passive interface: the network is announced, but no hellos are sent
@theory
### OSPF has to know what is behind the interface
A cable between two routers and a VLAN with ten routers look the same to an Ethernet port. For the map they are different things. OSPF therefore gives each interface a **type**:

| Type | Typical for | DR? | Hello / dead | Finds neighbours |
|---|---|---|---|---|
| Broadcast | Ethernet (default) | yes | 10 / 40 s | by itself |
| Point-to-point | one cable between two routers, GRE tunnels | no | 10 / 40 s | by itself |
| Non-broadcast | old WANs without multicast | yes | 30 / 120 s | entered by hand |
| Point-to-multipoint | hub and branches that cannot hear each other | no | 30 / 120 s | by itself |

Look at the timers: if one side is broadcast and the other non-broadcast, hellos do not match, and no neighbour appears.
### Two routers on one cable
Most links between routers are exactly this, yet the default on Ethernet is broadcast. Then two routers hold an election for a job that nobody needs: they wait up to 40 seconds for it, and the map gets an extra entry for the segment.

```
interface g0/1
 ip ospf network point-to-point
```

Enter it on **both** ends. If you forget one, the neighbours even become Full, as the timers are the same. But one side describes a cable and the other a segment. The pieces do not fit together in the map, and the routes over this link are missing.
### Passive: announce, but do not talk
The network of the office PCs must be in the map, so its interface takes part in OSPF. But there is no other router there. Hellos into this network are useless, and dangerous: a PC with routing software could answer and become a neighbour.

```
router ospf 1
 passive-interface default
 no passive-interface g0/1
 no passive-interface g0/2
```

So **everything is passive unless you say otherwise**. New VLANs are then safe by default. The opposite mistake is more visible: whoever makes the link to the neighbour passive loses the neighbour.
@example The student’s neighbour
In a university laboratory a student starts a routing program on a laptop, for a course. The teaching network is part of OSPF and not passive. Forty seconds later the laptop is a neighbour of the building router, and announces a default route from a practice file. Half the building sends its Internet traffic to the laptop. After the incident `passive-interface default` is entered on all 70 routers, and authentication on the links between them.
@check
? Two routers are connected by one Ethernet cable. Which type is best on both ends?
+ Point-to-point
- Broadcast, as it is Ethernet :: It works, but with a needless election and delay.
- Non-broadcast, as there are only two :: Then you would have to enter the neighbours by hand.
- Passive on one of them :: Then they would not become neighbours.
= No election, a simpler map, Full within a few seconds.
? What happens to the network behind a passive interface?
+ It is still announced to all routers
- It disappears from the map of the others :: This would be the case if the interface were not in OSPF at all.
- It becomes reachable only from its own router :: The others have a route to it.
- Its PCs can no longer reach the Internet :: User traffic is not affected by this setting.
= Only the hellos are missing.
? One end is broadcast, the other non-broadcast. What do you see?
+ No neighbour: the timers differ
- FULL, but the routes behind it are missing :: This happens if the timers match, for example broadcast and point-to-point.
- EXSTART on both sides, again and again :: That is the picture of an MTU mismatch.
- A normal neighbour, as the type is only a local label :: The type brings its own timers with it.
= 10 / 40 on one side, 30 / 120 on the other.
? Why is `passive-interface default` better than a list of passive interfaces?
+ An interface added later is protected without anyone having to remember it
- It makes the calculation of the shortest paths faster on every router :: The calculation stays the same.
- It is the only way in which user networks get into the map :: They also get there without being passive.
= The safe state is the one that needs no action.
@lab ospf-silent-lan

== dr-election | Designated router: who speaks for the segment | 13
@goals
- Calculate how many adjacencies a DR saves
- Predict the DR and BDR after each change
- Put the role where you want it
@terms
- DR: designated router, collects and distributes changes on a segment
- BDR: its deputy, which knows everything and can take over at once
- Priority: 0 to 255, the higher one wins the election; 0 never takes part
- Pre-emption: replacing the holder of a role by a better one; the DR election has none
@theory
### Everyone with everyone is too much
Ten routers in one VLAN could form 10 × 9 ÷ 2 = **45** pairs. Each change would travel over all of them. So they choose a speaker, the **DR**, and a deputy, the **BDR**. All others synchronise only with these two: 2 × 8 + 1 = **17** pairs.

| Who sends | To | Meaning |
|---|---|---|
| A DROTHER | 224.0.0.6 | “DR and BDR, I have news” |
| The DR | 224.0.0.5 | “To everyone: here is the news” |

User data is *not* affected: packets still go directly from router to router. The DR distributes news, it does not forward traffic.
### The election
A router that starts first listens for as long as the dead interval (40 s). If it hears of a DR, it accepts it. If not, the routers elect:

1. The highest **priority** wins; 0 does not take part.
2. If equal, the highest **router ID** wins.
3. The second best becomes BDR.

After that the roles are **kept**. A better router that comes later becomes DROTHER. If the DR fails, the BDR moves up at once, as it has all the data already, and only the place of the BDR is filled by an election.

::dr | Switch routers off and on and change priorities. Predict the roles before you press.

Why so conservative? Every change of the DR means that all routers have to synchronise again. Calm is worth more here than the perfect holder.
### Choosing it yourself
Left to itself, the election favours whoever started first or has the highest router ID, which may be the weakest device. Decide it:

```
interface vlan20
 ip ospf priority 200
```

200 on the intended DR, 100 on the intended BDR, **0** on all devices that must never have the job. The priority alone does not remove an existing DR. Plan a maintenance window: restart the OSPF process on the old DR, then on the BDR.
@example The oldest router speaks for all
In a data centre, 14 routers share a VLAN. Each change of a route takes noticeably long. The DR is a router from 2011 that is only kept for one old customer. It was running when all the others were installed, so nobody ever replaced it in the role. It gets priority 0 and a restart of OSPF. The BDR, a modern device, takes over within a second, and the processor of the old router falls from 90 to 5 percent.
@check
?input Six routers share a segment and have a DR and a BDR. How many pairs reach Full?
+ 9
= 2 × 4 + 1. Without a DR there would be 15.
? DR fails. R7 has the highest priority, R3 is BDR. Who becomes DR?
+ R3, and R7 may become BDR
- R7, as its priority is higher :: The deputy moves up first. Priority only fills the free place.
- Nobody until 40 seconds have passed :: That is what the BDR is for.
= The BDR already has all the data.
? All user traffic of a VLAN with ten routers: does it pass the DR?
+ No, the DR only distributes OSPF news
- Yes, it is the gateway of the segment :: The next hop in the table is the router that leads to the destination.
- Yes, as long as there is no BDR :: The BDR does not change the path of user data either.
- Only the traffic between DROTHER routers :: They exchange packets directly as well.
= Control and forwarding are separate things.
? A weak access router must never become DR. What do you configure?
+ Priority 0 on this router
- Priority 255 on this router :: This would make it the favourite.
- Priority 1 on this router :: This is the default, and with it the router ID may decide in its favour.
- A lower router ID :: It only reduces the chance.
= 0 means: does not take part.
@practice Predict the roles | dr
Press “Reset” before the first question, then do the steps one after the other without resetting.
? All start at the same time with priority 1. Who is DR, who is BDR?
+ R4 and R3
- R1 and R2 :: With equal priority the highest router ID wins, not the lowest.
- R4 and R1
- R3 and R4 :: R4 has the higher router ID.
= Equal priorities, so the router ID decides.
? Switch R4 off and on again. Which role does it have now?
+ DROTHER
- DR, as before :: R3 moved up in the meantime and keeps the role.
- BDR :: This place was filled by R2 when R3 moved up.
= Nobody gives up a role because somebody better returns.
? Set the priority of R1 to 100. What changes immediately?
+ Nothing
- R1 becomes DR :: Only at the next election.
- R1 becomes BDR
= Priority counts only when a place is free.
? Now restart OSPF on all at once. Who is DR and BDR?
+ R1 and R4
- R1 and R3 :: R3 loses its role with the restart. R4 has the higher router ID.
- R4 and R3 :: The priority counts before the router ID.
- R3 and R2
= First priority 100, then the highest router ID among the rest.

== challenge | Challenge: clean up a campus segment | 11
@text
VLAN 20 connects eight routers: two strong core routers K1 and K2 (router IDs 10.255.0.1 and .2), five access routers A1 to A5 (.11 to .15), and an old measuring device M (.99) that speaks OSPF. All have priority 1. M was restarted last, K1 has been running longest and is BDR, A5 is DR.

In addition there are two dark fibres, K1–K2 and K2–A1, with OSPF at default settings on Ethernet, and 40 user VLANs on the access routers without passive interfaces.
@quiz
? Why is M not DR, although it has the highest router ID?
+ It came when the roles were already taken
- Its priority is lower than that of the others :: All have priority 1.
- Measuring devices are excluded from elections :: OSPF knows no such difference.
- The lowest router ID wins :: It is the highest one.
= There is no pre-emption.
? A5 fails now. Who becomes DR, and who BDR?
+ K1 DR, M BDR
- M DR, K1 BDR :: The deputy moves up first.
- K1 DR, K2 BDR :: Sensible, but the election only looks at priority and router ID.
- K2 DR, K1 BDR
= The free place goes to the highest router ID: the old measuring device.
?sort Which priority do you give?
+ 200: K1
+ 100: K2
+ 0: A1; A5; M
= Strong devices get the job, all others can never get it.
?input How many pairs are Full on this VLAN when all eight routers run?
+ 13
= 2 × 6 + 1.
? What do you change on the two dark fibres?
+ Point-to-point on both ends of each
- Point-to-point on the K2 side only :: Then neighbours are Full, but routes are missing.
- Priority 0 on both ends of each :: Then there is no DR, and both stay in 2-Way.
= No election is needed between two routers.
? What do you do with the 40 user VLANs?
+ Make everything passive except the links between routers
- Take their interfaces out of OSPF completely :: Then nobody in the network knows a route to the users.
- Block their hellos with an ACL on each switch port :: This works, but needs 40 rules instead of two lines.
= Announced, but without hellos.

%% ospf-configuration | OSPF: From Plan to Running Network | A single area, built and proven step by step.
== single-area | A single area from zero | 26
@goals
- Write a plan that fits on one page before typing
- Configure OSPF in both common styles
- Prove each step with one command
@terms
- Process number: local number of the OSPF process, means nothing to neighbours
- Wildcard mask: inverted mask, 0 means “must match”
- default-information originate: announces a default route into OSPF
@theory
### First the plan
OSPF forgives typing mistakes, but not a missing plan. Five decisions are enough:

| Decision | Recommendation |
|---|---|
| Router ID | set by hand, same as the loopback address |
| Area | 0 for all, as long as there are fewer than a few hundred routers |
| Reference bandwidth | the same everywhere, at least the fastest link |
| Who may talk? | passive by default, open only between routers |
| Links between two routers | point-to-point |

If you decide this in advance, the configuration of all routers differs in one line: the router ID.
### Two styles, one result
The modern style names the area at the interface:

```
router ospf 1
 router-id 10.255.0.1
 auto-cost reference-bandwidth 100000
 passive-interface default
 no passive-interface g0/1
interface g0/1
 ip ospf 1 area 0
 ip ospf network point-to-point
```

The older style sits in many existing networks. It selects interfaces by their *address*:

```
router ospf 1
 network 10.0.12.0 0.0.0.3 area 0
 network 10.1.0.0 0.0.0.255 area 0
```

A common misunderstanding: this line does not say “announce this network”. It says: “every interface whose address matches takes part in OSPF”. The interface’s own mask is then announced. So `network 0.0.0.0 255.255.255.255 area 0` catches *all* interfaces, including the one to your provider.
### Prove it in this order
Go from bottom to top, and do not take the next step before the present one is right:

| Step | Command | Should be |
|---|---|---|
| 1 | `show ip ospf interface brief` | every intended interface, right area and cost |
| 2 | `show ip ospf neighbor` | as many neighbours as in the plan, Full |
| 3 | `show ip ospf database` | one router LSA per router |
| 4 | `show ip route ospf` | all remote networks, sensible next hops |
| 5 | ping and traceroute from a PC | there and back |
### The way out
The router at the Internet has a static default route. OSPF does not tell it to the others by itself. One line is needed there:

```
router ospf 1
 default-information originate
```

It works **only as long as the router has a default route itself**. That is good: if the line to the provider fails, the announcement disappears, and a second exit can take over. With the addition `always` the router keeps promising a way out that no longer exists.
@example Twelve routers before lunch
A logistics company opens a new site with twelve routers. The team writes the five decisions and a table with loopbacks on one page. A template is filled with each router ID. At 11 o’clock all are connected, step 2 shows one neighbour too few: on router 7 `no passive-interface` names the wrong port. Because they test in order, they find it in three minutes, and not in the afternoon as “the scanner in hall 3 does not work”.
@check
? What does `network 10.1.0.0 0.0.0.255 area 0` do?
+ It lets interfaces with addresses 10.1.0.x take part in OSPF
- It announces 10.1.0.0/24, even without such an interface :: Without a matching interface nothing happens.
- It creates a static route to 10.1.0.0/24 in area 0 :: It creates no route at all.
- It permits neighbours only from 10.1.0.0/24
= It selects interfaces. The announcement follows from them.
?order In which order do you prove a new configuration?
+ Interfaces take part
+ Neighbours are Full
+ All routers are in the database
+ Routes are in the table
+ A PC reaches the destination
= Each step presupposes the one before.
? The provider line fails. Why should `default-information originate` be used without `always` here?
+ So that the others stop sending traffic into a dead end
- Because `always` is only permitted in area 0 :: The area does not matter.
- Because otherwise every router announces a default route :: Only routers with this line do so.
= The announcement is tied to the router’s own default route.
? Two neighbours have `router ospf 1` and `router ospf 20`. What follows?
+ Nothing, the number is only local
- They do not become neighbours :: The area has to match, not the process number.
- Their routes need redistribution :: This is only needed between two processes on one router.
- The router with 20 becomes DR
= The number is not even transmitted.
@practice Prove a running network | terminal net=ospf dev=R2
Three routers in a triangle; the direct link R1–R3 has cost 10, the others 1. Use `show ip ospf neighbor` and `show ip route` on R2, and then change to other devices with the selection above the terminal.
?input How many neighbours does R2 have?
+ 2
= R1 and R3.
?input What is the metric of R2’s route to 10.3.0.0/24?
+ 2
= 1 for the link to R3, and 1 for R3’s interface into the network.
?input And what is the metric of R1’s route to the same network?
+ 3
= Through R2: 1 + 1 + 1. The direct link would cost 11.
@lab ospf-first-pair

== authentication | Authentication: who may join | 12
@goals
- Explain what an uninvited OSPF neighbour can do
- Compare the methods of authentication
- Change a key without an interruption
@terms
- Key chain: list of keys with numbers and periods of validity
- HMAC: checksum that only someone with the secret key can calculate
- Replay: sending a recorded genuine packet again
@theory
### The uninvited neighbour
Without authentication OSPF accepts everyone who knows area and timers, and these stand in every hello. A neighbour may announce whatever it likes: a default route, a more specific prefix for the mail server, or constantly changing links that keep all processors busy. All routers of the area believe it.

The first protection costs nothing: **passive** interfaces towards users. The second one is a shared secret on the links between routers.
### Three stages
| Method | What is sent | Judgement |
|---|---|---|
| Plain text | the password itself | prevents accidents only, every capture shows it |
| MD5 | a checksum with key and counter | old, better than nothing |
| HMAC-SHA | the same with a modern method (RFC 5709) | choose this |

```
key chain OSPF-KEYS
 key 1
  key-string <long random secret>
  cryptographic-algorithm hmac-sha-256
interface g0/1
 ip ospf authentication key-chain OSPF-KEYS
```

The counter in the packet must never go down. So a recorded packet cannot simply be played again.

Two limits: the content is **not encrypted**, anyone on the link can still read the map. And a router with the right key is believed in everything: authentication protects against strangers, not against mistakes of colleagues.
### Introducing and changing keys
Key **number**, method and secret must all match. If you enter them on one side first, hellos are refused from that moment, and after the dead interval the neighbour is gone. So there are two rules:

1. Start with the **far** end. If you lock yourself out there, you still reach the router over another path, or you return by a timed rollback.
2. Change keys with **overlapping** validity: first key 2 is *accepted* everywhere in addition to key 1, then everyone *sends* with key 2, and only at the end is key 1 removed.

Key chains with `accept-lifetime` and `send-lifetime` do this by the clock. Then all clocks must be right: NTP becomes a condition for routing.
@example The key that expired at midnight
A provider lets its keys change automatically on 1 January at 00:00. One router had lost contact with its time server weeks ago, and its clock is nine minutes slow. At midnight it still sends with key 1, while its neighbours accept only key 2. For nine minutes a town is offline, then everything heals by itself and nobody finds a fault. Since then the old key has been accepted for a day longer, and monitoring watches the clocks of the routers.
@check
? What does OSPF authentication with HMAC-SHA protect against?
+ Routers without the key joining in
- Strangers on the link reading the map :: The content is not encrypted.
- A colleague’s wrong route being spread :: The colleague’s router has the key.
- The loss of hellos on a bad line
= It proves who sent the packet, not that the content is right.
? You enter authentication on one side only. What happens?
+ The neighbour is lost after the dead interval
- The link keeps running without protection :: Both sides check, and both refuse.
- The state changes from Full to 2-Way :: Refused hellos count as if they had never come.
- Both use the weaker method
= From then on each hello is discarded.
?order Change a key without interruption.
+ Accept the new key everywhere in addition
+ Send with the new key everywhere
+ Check that nobody sends with the old one any more
+ Remove the old key
= At every moment, both sides have at least one key in common.
? Key chains with periods of validity are in use. What must work reliably on all routers?
+ The time synchronisation
- The name resolution :: OSPF and key chains know no names.
- The address allocation by DHCP :: Routers have fixed addresses.
- The election of the DR
= A wrong clock uses the wrong key.

== challenge | Challenge: review a configuration | 38
@text
A colleague asks you to check the configuration of the new branch router F7 before it goes live. The plan says: router ID = loopback 10.255.0.7, area 0, reference bandwidth 100000, g0/1 leads to the core router K1 over its own fibre, g0/2 leads to the provider, VLAN 30 (10.70.30.0/24) holds the users.

```
interface loopback0
 ip address 10.255.0.7 255.255.255.255
router ospf 1
 router-id 10.255.0.3
 network 0.0.0.0 255.255.255.255 area 0
 default-information originate always
interface g0/1
 ip ospf network point-to-point
```

On K1, router 10.255.0.3 is already listed as a neighbour: branch F3.
@quiz
? What happens with the router ID as it stands?
+ Routes of both branches appear and disappear
- OSPF picks the loopback address instead :: A value set by hand has priority.
- F7 becomes the deputy of F3 :: Router IDs have nothing to do with such roles.
= F3 and F7 overwrite each other’s LSA in the whole area.
? Which interfaces take part because of the `network` line?
+ All of them, including the one to the provider
- None, as 0.0.0.0 matches no address :: With this wildcard mask every address matches.
- Only the loopback and g0/1 :: Nothing in the line restricts it to these.
= So hellos go to the provider and to the users.
?order Put the corrections in a sensible order.
+ Set the router ID to 10.255.0.7
+ Make everything passive and open only g0/1
+ Take g0/2 out of OSPF
+ Add authentication on g0/1, together with K1
+ Connect the router and check the neighbours
= First everything that would harm others, then the connection.
? The line to the provider at F7 is only a reserve. What does `always` do when it is down?
+ F7 still announces a way out that does not exist
- F7 announces the line as soon as it is up again :: It announces it all the time.
- Nothing, without a default route there is no announcement :: This is the behaviour without `always`.
= Traffic that follows this announcement ends at F7.
? The line `auto-cost reference-bandwidth 100000` is missing. What is the effect?
+ F7 calculates costs on another scale than the rest
- F7 and K1 do not become neighbours :: The reference is not compared in the hello.
- F7 uses only 100 Mbit/s of its lines :: The cost never limits the speed.
= Its links look far too cheap, and there and back may differ.

@lab cli-ospf-area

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
- An ASBR :: It is only needed for routes from outside.
- Every other area :: The star shape is meant to avoid exactly this.
- A DR :: The DR belongs to a segment, not to an area.
= The backbone joins them all.
? What is an ABR?
+ A router with interfaces in several areas
- A router that imports routes from outside :: This is the ASBR.
- The deputy of the DR on a shared segment :: This is the BDR.
- A router that lies only in area 0 :: It is a backbone router without a border.
= It passes on results between the areas.
? When does splitting into areas bring the greatest benefit?
+ When the ABR can summarise the networks of the area
- When every building gets an area, whatever its addresses are :: Without summaries the routing table stays as large as before.
- When all areas have the same number of routers in them :: The size is not what matters, but the address plan.
- When virtual links connect the areas with each other :: They are a crutch for a transition period.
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
- Stub :: It still receives every network of the other areas.
- NSSA :: This is meant for a branch that imports external routes.
- Normal :: It receives everything.
= Only a default route plus its own networks.
? A branch must import routes from a local partner but should not receive any external ones from outside. Type?
+ NSSA
- Stub :: It must not import anything external.
- Totally stubby :: It must not import anything external either.
- Normal :: It could import, but would also receive all external routes.
= That is precisely what type 7 is for.
? What does “O IA” mean?
+ The route comes from another area
- The route comes from outside OSPF :: These carry E1 or E2.
- The route comes from the own area :: It carries only the O.
- The route is inactive at the moment :: Such a route is not in the table at all.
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
- All 200 in the network :: Outside South only the unchanged summary is known.
- Only the two at the line :: All routers of the area have the same map.
- Those in area 0 and South :: Area 0 sees one line, and that stays the same.
= The summary remains stable.
? Why are two ABRs per region better than one?
+ If one fails, the region stays connected
- OSPF refuses an area with one ABR :: One is permitted.
- Each of them carries half the routes :: Both announce the same summary.
- One is the DR, and the other the BDR :: These roles belong to a segment.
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
| No neighbour at all | interface not in OSPF, passive, area, timers, mask, authentication, same router ID, ACL blocks protocol 89, link down |
| **Init** | hellos arrive only in one direction: ACL, one-sided multicast problem |
| **2-Way** | normal between non-DRs; a problem if both have priority 0 |
| **ExStart / Exchange** | **MTU different** |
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
- The area number on both sides :: Then there would be no neighbour.
- The hello interval on both sides :: Then there would be no neighbour either.
- The process number on both sides :: It is only local.
= Hellos work, large packets do not.
? Ping to the neighbour works, but no neighbour appears. Which causes are possible? Choose all that apply.
+ Different areas
+ A passive interface
+ An ACL that blocks protocol 89
- A broken cable
= A broken cable would also prevent the ping.
? A neighbour is in Init. What does it mean?
+ I receive its hellos, but it does not receive mine
- It receives my hellos, but I do not receive its hellos :: Then I would not see the neighbour at all.
- The two databases are just being compared entry by entry :: This is Exchange.
- Both routers have the priority 0 on this shared segment :: Then they would stay in 2-Way.
= Check the direction from here to there.

== dr-and-segments | DR effects and strange paths | 27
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
3. **Duplicate router ID** of two routers that are *not* direct neighbours: they overwrite each other’s LSA. Routes appear and disappear every few seconds. Typical after copying configurations.
4. Does the route appear, but the path is strange? Compare the *costs* at both ends.
@example The copied router
A new branch router is a copy of an existing one; host name and addresses have been changed. Since then, routes of both branches flicker every five seconds. The router ID 10.255.0.31 was set by hand, and copied along. In the database, the sequence number of this one LSA has risen to 40,000 within a day. After changing the ID and restarting the process, there is calm.
@check
? One side is configured as broadcast, the other as point-to-point. What do you see?
+ FULL, but routes are missing
- No neighbour on either side :: The timers of both types are the same.
- ExStart on both sides :: This would suggest different MTUs.
- FULL, and everything works :: The neighbour table gives this impression.
= The descriptions of the link do not match.
? Routes of two branches appear and disappear every few seconds. What do you suspect?
+ A duplicate router ID
- A different MTU at one branch :: This branch would stay in ExStart.
- A wrong area at one branch :: This branch would be missing all the time.
- An overloaded line to one branch :: Then only that one would be affected.
= Both overwrite each other’s description.
? You set a higher OSPF priority on the desired DR. Nothing happens. Why?
+ An existing DR is not replaced as long as it lives
- The priority only counts if the router IDs are equal :: It is the other way round.
- The DR is chosen by the highest address on the segment :: Priority first, then router ID.
- A higher value means a lower priority in this election :: 255 is the strongest.
= There is no pre-emption.
@lab ospf-one-way-cost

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
+ Its packets are not IP packets and are not routed
- Its messages are always encrypted between the routers :: They are not. Authentication is possible, encryption is not part of it.
- It uses a secret port that changes with every restart :: It has no ports at all.
- Firewalls block its TCP port by default :: It uses neither TCP nor IP.
= It exists only on the directly connected link.
? What corresponds to an ABR in IS-IS?
+ A level 1-2 router
- A level 1 router :: It only knows its own area.
- The DIS of a segment :: It corresponds to the DR.
- The router with selector 00 :: The selector is 00 on every router.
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
- Every router downloads new message formats by itself :: There is no such mechanism.
- Its messages have no fixed format at all :: They have: type, length, value.
- Each extension gets a new level above level 2 :: There are only two levels.
= Old and new routers can coexist.
? Which advantage does IS-IS have for dual stack?
+ One protocol carries IPv4 and IPv6
- It translates IPv4 packets into IPv6 on the way :: Routing protocols do not touch packets.
- It makes IPv4 addresses on links unnecessary for all traffic :: The traffic itself still needs routes of both kinds.
- It assigns addresses of both kinds to the PCs :: That is done by DHCP and SLAAC.
= OSPF needs v3 for this, or two instances.
? A medium-sized company with mixed devices and an OSPF-trained team plans a new network. Recommendation?
+ OSPF
- IS-IS, because it is easier to extend :: An advantage nobody here needs, and not every device supports it.
- EIGRP, because it switches over fastest :: Mixed devices speak against it.
- RIP, because every device supports it :: Supported, but slow and limited.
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
- 49.0000 and 49.0001 :: This would be OSPF thinking: there the boundary runs through the router.
- 49.0000 only :: Then S11 and S12 would have no exit in their area.
- None, border routers stand between the areas :: Every NET contains an area.
= A router has one area; the boundary runs on the link to C1.
? What do you have to configure so that S11 only receives a default route?
+ Nothing, level 1 behaves like this by default
- `area 1 stub no-summary` on S11 and on B1 :: This is the OSPF command.
- A static default route from S11 to B1 :: It works, but it is superfluous and does not react to failures.
- A filter on B1 that removes all level-2 routes :: They are not passed into level 1 anyway.
= Level-1 routers use the nearest level-1-2 router for everything unknown.
? Which statement on area 0 is right?
+ The chain of level-2 routers takes its place
- It must be called 49.0000, otherwise there is no backbone :: The number is free.
- It must contain all border routers of the company :: Border routers lie in their own area.
- It arises automatically with the number 0 on every router :: Nothing like this happens.
= The number of the area does not matter for the backbone.

%% bgp-sessions | BGP: Partners and Sessions | Who talks to whom, and how the conversation begins.
== bgp-basics/as-and-policy | Autonomous systems and policy | 12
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
- The bandwidth of the lines on the way :: BGP does not know it.
- The number of routers on the way :: BGP sees AS, not routers.
- The measured delay to the destination :: BGP does not measure anything.
= The shortest path is only one of several criteria.
? The path is “64501 64507 64510”. Which AS is the origin?
+ 64510
- 64501 :: This is the neighbour that passed the route on to you.
- 64507 :: It only passed the route on.
- It cannot be seen from the path :: It always stands at the far right.
= It is on the far right.
? What do you announce to your provider?
+ Your own networks and those of your customers
- All routes that you have learned from anywhere :: Then half the Internet would pass through your line.
- Only a default route that points to your router :: The provider does not want to reach the Internet through you.
- The routes of your other provider :: Then you would become a transit network for both.
= Otherwise you would carry other people’s traffic.
? Which transport does BGP use?
+ TCP port 179
- UDP port 520 :: This is RIP.
- IP protocol 89 :: This is OSPF.
- IP protocol 88 :: This is EIGRP.
= Reliability is left to TCP.

== session-states | From Idle to Established | 13
@goals
- Follow a BGP session through its six states
- Conclude the cause from the state in which it stops
- Protect a session against strangers
@terms
- Established: the only state in which routes are exchanged
- Hold time: after this time without a message the neighbour is considered lost
- NOTIFICATION: message that names an error and ends the session
- Multihop: eBGP session with a neighbour that is not directly connected
@theory
### Six states
First TCP has to succeed, then the two sides introduce themselves, and only then do they exchange routes.

| State | What is happening | If it stays like this |
|---|---|---|
| Idle | nothing yet | neighbour shut down, no route to it, or blocked after an error |
| Connect | waiting for TCP | the other side does not answer |
| **Active** | TCP failed, trying again | port 179 blocked, wrong address, neighbour not configured there |
| OpenSent | own OPEN is on its way | wrong AS number, different password |
| OpenConfirm | OPEN accepted, waiting for the first KEEPALIVE | rare |
| **Established** | routes are exchanged | this is the aim |

In practice you hardly ever see a wrong AS number as OpenSent: the session falls back at once and starts again. You see it jump between *Idle* and *Active*, and the log gives the reason.
### Four messages
| Message | Task |
|---|---|
| OPEN | AS number, router ID, hold time, capabilities such as IPv6 |
| KEEPALIVE | “I am still here”, usually every third of the hold time |
| UPDATE | announces and withdraws prefixes |
| NOTIFICATION | “Error, I am hanging up”, with a code |

Hold times need not match: the **smaller** value applies. Common defaults are 90 and 180 seconds. This is how long BGP may take to notice a silent failure. If the interface goes down, a directly connected eBGP neighbour is dropped at once.
### Only with this partner
An eBGP packet is normally sent with **TTL 1**. It does not survive a single router, so a neighbour must be on the same link. For a session to a loopback or across a device in between you need `ebgp-multihop 2`.

Two more safeguards:

- **TTL security**: both send with 255 and accept only 254 or more. A packet from far away has crossed more routers and cannot fake this.
- **TCP-AO**, or the older MD5 password: each segment carries a checksum with a shared key. Otherwise somebody could tear down the session with a forged reset.
@example Up for exactly 180 seconds
A new session becomes Established, and after exactly three minutes it is gone, again and again. The log says “hold time expired”. A ping works. But the other side wants to send 900,000 routes, and its large packets disappear: on the way there is a tunnel with a smaller MTU, and a firewall discards the ICMP messages that would report this. The small KEEPALIVE packets wait behind the stuck UPDATE in the same TCP connection. With a correct MTU the table is complete in 50 seconds and the session stays.
@check
? A neighbour has been in Active for an hour. What do you check first?
+ Whether TCP port 179 reaches the neighbour
- Which prefixes the neighbour is sending :: Without a session it sends none.
- Whether the AS path contains a loop :: Paths are only exchanged in Established.
- Nothing, Active is the normal state :: The aim is Established.
= Active means that the TCP connection does not come about.
?input One side has a hold time of 180 seconds, the other 90. Which value applies, in seconds?
+ 90
= The smaller one applies on both sides.
? An eBGP session to the loopback of a directly connected neighbour does not come up. The route exists. What is missing?
+ A higher TTL, e.g. `ebgp-multihop 2`
- A smaller hold time on both sides :: It only matters once the session exists.
- The same router ID on both sides :: The IDs must be different.
- A route reflector between the two :: This is a matter of iBGP.
= By default, eBGP expects the neighbour on the same link.
?match Which message is it?
+ OPEN -> introduces itself with AS number and hold time
+ UPDATE -> announces or withdraws prefixes
+ KEEPALIVE -> shows that the partner is still alive
+ NOTIFICATION -> reports an error and ends the session
= After NOTIFICATION the session starts again from Idle.
@practice Follow the conversation | seq id=bgp
Play all three settings to the end and watch how the AS path changes.
? Normal announcement: what does AS 64502 read in the path?
+ 64501 64500
- 64500 64501 :: The latest AS is always in front.
- 64500 :: AS 64501 has added itself.
- 64502 64501 64500 :: It adds itself only when passing the route on.
= Neighbour first, origin last.
? Loop prevention: why does AS 64500 reject the route?
+ It finds its own number in the path
- The path is longer than two numbers :: The length only matters in a comparison.
- It already has a session with AS 64501 :: Several sessions are quite normal.
= This is why the path is carried along in full.
? Withdrawal: when does AS 64502 learn that the prefix is gone?
+ As soon as AS 64501 passes the message on
- At the same moment as AS 64501 :: There is no direct session with AS 64500.
- When its hold time has expired :: The session itself is still up.
= News travels from neighbour to neighbour.

== challenge | Challenge: four sessions, four stories | 11
@text
Border router E1 of AS 64500 has a transit provider, a peer, a customer and an internal partner E2. After the maintenance you see:

```
E1# show bgp summary
Neighbor        AS      Up/Down    State/PfxRcd
198.51.100.1    64501   5d02h      951204          transit
192.0.2.17      64510   00:00:09   Idle            peer
192.0.2.33      64520   never      Active          customer
10.255.0.2      64500   00:02:51   951190          E2, every 3 minutes new

Log: 192.0.2.17 NOTIFICATION sent: bad peer AS (received 64511)
```
@quiz
? The peer 192.0.2.17: what is wrong?
+ The AS number entered at E1 does not fit
- The cable to the peer is interrupted :: An OPEN message has arrived, so TCP works.
- The peer announces too many prefixes :: It never got as far as that.
- The peer uses another router ID :: This is how it should be.
= The peer introduces itself as 64511, but 64510 is configured.
? The customer 192.0.2.33 is in Active. A ping works. Which causes remain? Choose all that apply.
+ An ACL blocks TCP port 179
+ E1 has not been entered as a neighbour at the customer
- The cable is unplugged
- The customer’s prefix is too long
= Ping proves IP, but not TCP 179.
? E2 comes up and is lost after every three minutes. What do you suspect?
+ Large packets are lost between E1 and E2
- The AS number of E2 is entered incorrectly :: Then the session would not come up at all.
- TCP port 179 is blocked towards E2 :: Then it would stay in Active.
- E2 has the same routes as E1 already :: This would not end a session.
= Three minutes are a hold time of 180 seconds: the KEEPALIVE packets are stuck behind large ones.
?order In which order do you examine a session that does not come up?
+ Is there a route to the neighbour’s address?
+ Does TCP port 179 get through?
+ Do AS number and password fit?
+ Does it stay up longer than the hold time?
+ Do the expected prefixes arrive?
= From IP over TCP and OPEN to UPDATE.
? What may E1 announce to the peer 64511?
+ Its own prefixes and those of its customer
- The full table of the transit provider :: Then the peer’s traffic would cross your paid line.
- Only a default route to itself :: This is what you give to a customer.
= Peering covers the two networks and their customers.

%% bgp-basics | BGP: Announcing Networks | From the own prefix to the routing table of the world.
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
Typing error in the AS number, TCP 179 blocked, missing route to the loopback, `update-source` forgotten, password different. The state names the direction in which to look, as in the lesson “From Idle to Established”.
@example Announced, but nobody comes
A company announces its new network. The session is established, but the looking glass shows nothing. Internally there are 203.0.113.0/25 and .128/25, but not a /24 in the routing table: the `network` command finds no exact match and remains silent. With the null route for the /24, the prefix appears on the looking glass 40 seconds later.
@check
? show bgp summary shows “Active” for a neighbour. What does it mean?
+ There is no session, the router is trying
- The session is up and exchanging routes :: This would be shown by a number.
- This neighbour is the preferred exit :: The summary says nothing about preference.
- The neighbour has been switched off by hand :: This would be Idle (Admin).
= An established session shows a number.
? The network command names a /24, but only two /25 are in the table. What happens?
+ Nothing is announced
- Both /25 are announced :: The command names only the /24.
- The /24 is announced anyway :: It would first have to be in the table, for example as a null route.
- The router reports an error :: This is the treacherous thing: it stays silent.
= An exact match is required.
? Why do iBGP networks need a full mesh or a route reflector?
+ Routes learned by iBGP are not passed on to other iBGP neighbours
- Each iBGP router may only have sessions with directly connected neighbours :: Via loopback, they can be far apart.
- OSPF cannot carry the addresses of the iBGP neighbours on its own :: This is exactly its task.
- Otherwise the AS path would become longer with each router inside :: Within an AS it does not change.
= Loop protection by AS path does not work within one AS.
?input What is the longest IPv4 prefix that is generally accepted on the Internet?
+ /24
= Longer ones are filtered.

== next-hop-and-reflectors | Next hop and route reflectors | 13
@goals
- Explain why a BGP route can be present but unusable
- Decide when `next-hop-self` is needed
- Replace a full mesh by route reflectors
@terms
- Recursive lookup: the next hop of a BGP route is itself looked up in the routing table
- Full mesh: every iBGP router has a session with every other one
- Route reflector: router that may pass iBGP routes on to other iBGP neighbours
@theory
### Two tables, one path
BGP says: “203.0.113.0/24 via 198.51.100.1.” This address is often several routers away. So the router looks up a second time: how do I get to 198.51.100.1? The answer comes from **OSPF** or a connected network.

```
R3# show ip route 203.0.113.0
  B 203.0.113.0/24 [200/0] via 198.51.100.1
R3# show ip route 198.51.100.1
  O 198.51.100.0/30 [110/2] via 10.0.13.1
```

If the second answer is missing, the BGP route is **unusable**. It is in the BGP table, but without the mark “valid”, and it does not reach the routing table.
### Why iBGP causes this
Over eBGP each router sets itself as the next hop. Over **iBGP** the next hop stays as it was: the address of the *foreign* router outside. Your inner routers do not know the link to the provider, since it is not in OSPF.

| Remedy | Effect |
|---|---|
| `neighbor … next-hop-self` at the border router | inner routers see its loopback, which OSPF knows |
| take the external link into OSPF as passive | the foreign address becomes known inside |

The first way is the usual one: your OSPF remains free of foreign addresses.
### From the full mesh to the reflector
An iBGP route is not passed on to other iBGP neighbours. So everyone needs a session with everyone:

| Routers | Sessions in the full mesh | With two route reflectors |
|---|---|---|
| 5 | 10 | 7 |
| 10 | 45 | 17 |
| 50 | 1,225 | 97 |

A **route reflector** is allowed to break the rule. What it hears from one of its *clients*, it tells all others. A client only needs sessions with the reflectors, and does not even know that they are special.

Instead of the AS path, two marks protect against loops: the reflector adds the **originator ID** (who brought the route in) and a **cluster list** (which reflectors it has passed). Use two reflectors. If the only one fails, all sessions are gone.

One limit: a reflector passes on only its **own** best path. From its position, the nearest exit may be another one than from the client’s. So place reflectors near the centre, or let them send several paths (*add-path*).
@example 950,000 routes, none of them usable
A company connects a new router R3 by iBGP. `show bgp summary` proudly reports 950,000 prefixes, but no packet leaves R3 for the Internet. In `show bgp 8.8.8.0/24` it says “198.51.100.1 (inaccessible)”. The border router had been replaced, and the line `next-hop-self` forgotten. One line later, the routing table fills within 20 seconds.
@check
? R3 has received a prefix by iBGP, but it is missing from the routing table. What do you check first?
+ Whether R3 has a route to the next hop
- Whether the session with the border router is up :: The prefix has arrived, so it is.
- Whether the prefix has been signed with a ROA :: Without a ROA a route is usually accepted.
- Whether the AS path is shorter than five :: The length decides only between several paths.
= Step 0 of the selection: is the next hop reachable?
? What does `next-hop-self` change?
+ Inner routers see the border router as the next hop
- Inner routers no longer need OSPF to get there :: They find the loopback through OSPF.
- The provider sees the company as the next hop :: This is always the case with eBGP.
- The path becomes one AS longer for inner routers :: The AS path stays the same within an AS.
= They know its loopback, but not the provider’s address.
?input How many iBGP sessions does a full mesh of 8 routers need?
+ 28
= 8 × 7 ÷ 2.
? What may a route reflector do that an ordinary iBGP router may not?
+ Pass an iBGP route on to other iBGP neighbours
- Forward user data for all its clients itself :: It distributes routes. The packets take their own way.
- Speak with other AS without an eBGP session :: Another AS always requires eBGP.
- Change the AS path of a route it has received :: Originator ID and cluster list protect it against loops.
= This is the whole difference.
@practice A next hop nobody knows | bestpath case=hop
Three paths to the same prefix. The next hop of A is missing in OSPF.
? A has by far the highest local preference. Which path wins, and why?
+ C, its AS path is shorter than that of B
- A, local preference comes first :: Before that the next hop has to be reachable.
- B, as it was learned by eBGP :: This step comes only after the path length.
= An unusable path does not take part at all.
? Now tick “Next hop reachable” for A, as `next-hop-self` would do. What happens?
+ A wins by local preference
- C stays, as it was there first :: The router compares anew each time.
- A and C share the traffic :: BGP chooses a single best path unless told otherwise.
= 300 against 100 decides in the second step.
? Make the next hop of all three unreachable. What does the router do?
+ It has no route to the prefix at all
- It takes the one with the lowest router ID :: No candidate is left for this step.
- It sends to the last known next hop :: The route is removed from the table.
= Packets then follow a less specific route, or are discarded.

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
- eBGP to provider A :: The number 948211 shows that it is up.
- eBGP to provider B :: R1 has none, this is the task of R2.
- None of them, both are up :: Look at “never”.
= Never, Active.
? What are likely causes? Choose all that apply.
+ update-source loopback0 is missing on one side
+ No route to the other loopback
- The prefix is too long
- Provider A refuses the session
= Both affect only the internal session.
? What does the second line of the looking glass show?
+ Your company passes on routes from provider A to provider B
- Provider B reaches the prefix directly without your company :: 64500 stands in the middle of the path.
- The prefix 198.18.7.0/24 is announced by your company itself :: The origin is 64530, at the far right.
- Provider A has lost its connection to the rest of the Internet :: The path via A to 64530 is intact.
= The path 64502 **64500** 64501: you have become a transit network, a route leak.
? How do you remedy this?
+ An outbound filter that only permits 203.0.113.0/24
- An inbound filter that only permits 203.0.113.0/24 :: Then you would no longer receive any routes.
- A higher local preference for the routes of provider A :: It affects your own choice, not what you announce.
- A longer AS path in the announcements to provider B :: The foreign routes would still go out.
= Announce only what belongs to you.
? 203.0.113.0/24 is only visible via 64501. What do you check?
+ Whether R2 has the prefix in its table and announces it
- Whether provider B accepts prefixes as long as a /24 :: A /24 is generally accepted.
- Whether provider A is a faster way than provider B :: A looking glass would still know both paths.
- Whether the iBGP session uses the right port number :: It is always 179.
= Without iBGP and a null route of its own, R2 may not know the prefix.
? What must also be registered so that others trust the announcement?
+ A ROA in RPKI: 203.0.113.0/24, origin AS 64500
- A ROA in RPKI: 203.0.113.0/24, origin AS 64501 :: The origin is you, not the provider.
- A DNS record that points from the prefix to the company :: BGP routers do not ask the DNS.
- A certificate for the website of the company :: It proves the name of a server, not an address block.
= The next submodule deals with it.

%% bgp-security | BGP: Trust and Filters | What you believe, and what you let out.
== bgp-path-selection/leaks-hijacks-rpki | Leaks, hijacks and RPKI | 12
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
- Valid :: For this the origin would have to match.
- NotFound :: There is a ROA that covers the prefix.
- It depends on the path length :: The validation does not look at the path.
= The origin does not match.
? What does RPKI origin validation not detect?
+ A forged path that ends with the correct origin
- An announcement of your prefix by a foreign origin :: This is the main task, result Invalid.
- An announcement longer than the max length permits :: This is Invalid as well.
- A more specific prefix announced by a stranger :: Its origin does not match the ROA either.
= Only the origin is checked.
? How does a route leak differ from a hijack?
+ The routes are genuine but passed on contrary to the agreement
- The routes carry a forged origin but reach the right network in the end :: A forged origin is the mark of a hijack.
- It only concerns routes inside one AS and never leaves it :: The damage arises between networks.
- It can be recognised by a validation result of Invalid :: Leaked routes are usually Valid.
= Origin correct, path not intended.

== prefix-filters | Filters for every neighbour | 13
@goals
- Write a prefix list with exact match and with a range
- Choose the right filters for customer, peer and provider
- Limit the damage with a maximum number
@terms
- Prefix list: ordered list of permitted and denied prefixes
- ge / le: smallest and largest permitted length
- Maximum prefix: limit above which the session is closed
- Bogon: prefix that must never appear on the Internet
@theory
### Permit what you know
Deny lists always lag behind. In BGP, therefore, you write down what is *permitted*, and everything else falls away by itself: every prefix list ends with an invisible “deny all”.

```
ip prefix-list OWN   permit 203.0.112.0/23
ip prefix-list CUST  permit 198.51.100.0/22 le 24
ip prefix-list WORLD permit 0.0.0.0/0 ge 8 le 24
```

| Line | Matches | Does not match |
|---|---|---|
| OWN | exactly 203.0.112.0/23 | 203.0.112.0/24 |
| CUST | the /22 and every /23 and /24 inside it | 198.51.100.0/25 |
| WORLD | every prefix from /8 to /24 | 0.0.0.0/0, 10.1.1.0/30 |

Without `ge` and `le`, the length must match exactly. This is the most frequent surprise with prefix lists.
### One plan per relationship
| Neighbour | Inbound: what I accept | Outbound: what I announce |
|---|---|---|
| Customer | only the customer’s registered prefixes | everything, or just a default route |
| Peer | its own prefixes and its customers’ | my own and my customers’ |
| Provider | everything except bogons, invalid and my own | my own and my customers’ |

*My own* prefixes inbound? Yes, discard them: nobody else should offer you the way to your own network.

Bogons are private and reserved ranges such as 10.0.0.0/8, 192.168.0.0/16 or 127.0.0.0/8.
### The emergency brake
A customer with four prefixes suddenly announces 900,000: a leak. Filters by prefix would catch it. In case they are missing or wrong, there is a counter:

```
neighbor 192.0.2.33 maximum-prefix 20 80 restart 30
```

From 16 prefixes (80 %) there is a warning, above 20 the session is closed, and after 30 minutes the router tries again.

Modern systems go one step further (RFC 8212): an eBGP neighbour **without** a policy neither receives nor sends routes. So a forgotten filter leads to silence and not to a leak. Check whether your devices do so; older ones let everything through.

After a change, `clear bgp … soft` applies the new filter without interrupting the session.
@example The filter that was one word short
A provider enters `permit 198.51.100.0/22` for a customer. Two years later the customer splits the block and announces four /24, one per site. All four are refused, all sites are offline, and the customer swears that “nothing has changed on the line”. The correction is `le 24`. Since then the provider generates the filters every night from the public routing registry, where customers maintain their prefixes themselves.
@check
? `permit 203.0.112.0/22` is the only line. Which announcement passes?
+ 203.0.112.0/22 only
- 203.0.112.0/22 and all parts of it :: For this `le` would be needed.
- Every prefix with the length /22 :: The address must match as well.
- All prefixes, as nothing is denied :: The end of each list denies the rest.
= Without `ge` and `le` the match is exact.
?sort Permitted by `permit 10.20.0.0/16 ge 20 le 24`?
+ Yes: 10.20.16.0/20; 10.20.5.0/24
+ No: 10.20.0.0/16; 10.21.0.0/20; 10.20.5.0/25
= Inside the /16, and with a length of 20 to 24.
? What do you accept from a customer?
+ Only the prefixes that belong to the customer
- Everything except bogons, as the customer pays for it :: A leak of the customer would become your leak.
- Only a default route to the customer’s network :: Then you would send the whole Internet to the customer.
- Everything that has a valid ROA, whoever owns it :: Leaked routes are usually valid.
= Here the list is short and known, so it can be exact.
? Why `maximum-prefix` if there is already a prefix list?
+ It limits the damage if the list is wrong
- It makes the list faster to process :: It counts, it does not accelerate.
- It removes prefixes that are too long :: This is the task of `le`.
- It replaces the check with RPKI :: Both are needed.
= Two independent safeguards rarely fail together.
@practice Compare with the signed list | rpki roa=203.0.112.0/22 max=23 prefix=203.0.112.0/22 origin=64500
The owner AS 64500 has signed 203.0.112.0/22 with the max length 23. Enter the announcements one after the other.
?sort What is the result?
+ Valid: 203.0.114.0/23 from 64500
+ Invalid: 203.0.113.0/24 from 64500; 203.0.112.0/22 from 64666
+ NotFound: 198.51.100.0/24 from 64500
= Length and origin are checked only if a ROA covers the prefix.
? The owner wants to announce a /24 in an emergency. What must be done beforehand?
+ Sign a ROA for exactly this /24
- Raise the max length of the /22 to 24 :: It works, but permits all four /24 with a forged origin.
- Delete the ROA so that all is NotFound :: Then the protection is gone for the whole block.
= As narrow as possible, and prepared in time, as the signature takes a while to reach everyone.

== challenge | Challenge: clean up after a leak | 12
@text
You take over AS 64500 (own block 203.0.112.0/22) with two providers, one peer and customer K (AS 64520, block 198.51.100.0/23). Yesterday K passed the table of its second provider on to you, and you passed it on to everyone. For 40 minutes your 10 Gbit/s line carried the traffic of half a country. This is the present configuration:

```
neighbor K        prefix-list ANY in        ANY:  permit 0.0.0.0/0 le 32
neighbor PROV-A   (no filter)
neighbor PROV-B   (no filter)
neighbor PEER     prefix-list OUT out       OUT:  permit 203.0.112.0/22
ROA: 203.0.112.0/22, max length /24, AS 64500
```
@quiz
? Which single change would have prevented the leak at the best place?
+ At K inbound: `permit 198.51.100.0/23 le 24`
- At K outbound: `permit 198.51.100.0/23 le 24` :: The foreign routes came in from K.
- At PROV-A inbound: `deny 198.51.100.0/23` :: This does not stop anything that K sends.
- At the own ROA: max length /22 :: The leaked prefixes belong to others, with ROAs of their own.
= The closer to the source, the smaller the damage.
? Why did OUT at PEER not harm anybody, but still is wrong?
+ It does not announce the block of customer K
- It also announces the block of the peer :: It names only the own /22.
- It permits the more specific /24 as well :: Without `le`, only the /22 matches.
- It works inbound instead of outbound :: At the end of the line it says `out`.
= Peers should learn your customers’ networks, too. That is what the customer pays for.
?sort What do you announce to the providers?
+ Announce: 203.0.112.0/22; 198.51.100.0/23
+ Keep back: routes of the peer; routes of the other provider; 10.0.0.0/8
= Own and customers’ networks, nothing else.
? You announce only the /22. Why is the max length /24 in the ROA a weakness?
+ A forged origin with a /24 would be valid and win everywhere
- Your own /22 becomes invalid, as it is shorter than /24 :: The max length only sets the upper limit.
- Providers refuse blocks with more than one length in the ROA :: They check each announcement, not the ROA.
= The max length should be what you really announce: /22.
?input K announces at most 3 prefixes. To which number do you set `maximum-prefix` if K may double this and a reserve of 4 is planned?
+ 10
= 3 × 2 + 4. Close to reality, but not so tight that normal growth cuts the line.

%% bgp-path-selection | BGP: Path Selection and Policy | Decisions step by step.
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
- Path 2 :: The shorter path is only looked at in a later step.
- Both, in the ratio 3 to 2 :: Local preference is a ranking, not a share.
- The older one :: Age counts only if everything before is equal.
= Local preference comes before the path length.
? With what do you steer outbound traffic?
+ Local preference
- MED :: It is a hint to the neighbour about the way to you.
- Prepending :: It makes your announcement less attractive to others.
- The max length of a ROA :: It says what may be announced.
= It applies in your own AS.
? Why can you only influence inbound traffic indirectly?
+ The decision is made by the other networks
- Inbound traffic does not follow BGP routes :: It follows the routes of the others.
- Your provider has to approve each change :: Prepending, for example, needs no approval.
- Local preference can only be set once a day :: It can be changed at any time.
= You give hints, they decide.
?order Put the criteria in the order in which they are checked.
+ Local preference
+ AS path length
+ MED
+ eBGP before iBGP
+ Cost to the next hop
= The first difference ends the comparison.

== comparing-paths | Reading a BGP table | 13
@goals
- Read the marks and columns of a BGP table
- Find the step that decided
- Recognise when MED is not compared at all
@terms
- Best path: the one path that is used and passed on
- Hot potato: handing traffic over at the nearest exit
- Multipath: using several equally good BGP paths at the same time
@theory
### What the signs mean
```
R1# show bgp
     Network          Next Hop       Metric LocPrf Weight Path
 *>  203.0.113.0/24   198.51.100.1       50    200      0 64501 64510 i
 *                    192.0.2.1           0    100      0 64502 64510 i
 * i                  10.255.0.3          0    100      0 64503 64510 i
     198.18.40.0/24   10.9.9.9            0    100      0 64503 64530 i
```

| Sign | Meaning |
|---|---|
| `*` | valid: the next hop is reachable |
| `>` | best: goes into the routing table and to the neighbours |
| `i` in front | learned by iBGP |
| `i`, `e`, `?` at the end | origin type: `network` command, historical, redistributed |

*Metric* is the MED. The last prefix has no `*`: R1 cannot reach 10.9.9.9, so the path is out before the comparison starts.
### Going through the funnel
Do not look for “the best values”. Go through the steps, cross out the losers, and stop as soon as one path is left. In the example, LocPrf 200 decides. MED 50 is worse than 0, but nobody asks any more.

::bestpath case=lp | Change one value at a time and watch which step decides.

`show bgp 203.0.113.0/24` shows all paths of one prefix in detail, and on many systems also the reason for the choice, e.g. “best, Local Pref”.
### Two steps that are often misread
**MED** is a request of *one* AS that has several lines to you: “please use this one”. Values from different AS have nothing to do with each other, as everyone uses their own scale. So MED is only compared between paths with the same neighbouring AS.

**Cost to the next hop** is the OSPF cost to the exit. It makes every router choose the exit nearest to *itself*: hot potato. That is why R1 and R9 in the same company can have different best paths, and both are right.

A change of OSPF cost can therefore shift Internet traffic. Whoever takes a line out of service should think of this.
@example The MED that nobody looked at
Provider A asks for MED 10 on the line in Baku and 50 in Ganja, and it works. Later the company adds provider B, with MED 0 on all routes. The administrator expects everything to move to B, since 0 is the lowest. Nothing moves. Between A and B, MED is not compared; path length decides, and it is equal; then the nearest exit counts. Every site keeps its own provider, which is quite useful, but not what the plan said. Local preference settles it in two lines.
@check
? A line in the BGP table has neither `*` nor `>`. What does it mean?
+ The next hop is not reachable
- The path is valid, but another is better :: Then there would be a `*`.
- The path was learned by iBGP :: This is shown by an `i`.
- The prefix is announced by the router itself :: Its own prefixes are valid and best.
= Without `*` the path does not take part.
? Path A: via AS 64501, MED 50. Path B: via AS 64502, MED 0. All else is equal up to here. Who wins at the MED step?
+ Nobody, it is not compared here
- B, as the lower MED wins :: Only among paths via the same neighbouring AS.
- A, as the higher MED wins :: Lower is better, and only within one AS.
- Both are dropped and the path is unusable
= The comparison goes on with the next step.
? Two routers of the same company prefer different exits for the same prefix. Is this a fault?
+ No, each takes the exit nearest to itself
- Yes, all routers of an AS must agree :: They agree on the local preference. The distance differs.
- Yes, the iBGP session between them is down :: Then one would not know the other exit at all.
- No, as long as their router IDs are equal :: They must never be equal.
= Step “cost to the next hop”.
? Which path is passed on to eBGP neighbours?
+ Only the one marked `>`
- All those marked `*` :: Neighbours only see the result.
- The one with the shortest AS path :: Unless it has also won the selection.
- All paths, so that the neighbour can choose
= One prefix, one best path.
@practice Three situations | bestpath case=length
Choose the named situation each time and press “Reset” if you have changed something.
? “Everything at default”: lengthen the path of B once. Who wins now, and by which step?
+ A, by router ID
- A, by AS path length :: All three now have the length 3.
- B, by AS path length :: It has lost its lead.
- C, by router ID :: The lowest one wins.
= When everything is equal, an arbitrary but fixed number decides.
? “Two lines to the same provider”: who is dropped at the MED step?
+ Only A
- Only C, as 100 is the highest value :: C comes from another AS and is not compared.
- A and C :: This would be right if all three came from the same AS.
- Nobody :: A and B have the same neighbour.
= A (50) loses to B (10), both from AS 64501.
?input “Three exits of the own network”: to which highest cost may you lower A so that A becomes the best path?
+ 5
= With 5, all three are equal, and the lowest router ID belongs to A.

== route-maps-and-communities | Route maps and communities | 13
@goals
- Read a route map line by line
- Mark routes with communities and act on the mark later
- Plan a policy that survives new customers
@terms
- Route map: numbered steps of the kind “if … then …” for routes
- Community: label of the form 64500:100 that travels with the route
- Well-known community: label with the same meaning everywhere, such as no-export
@theory
### If, then, next step
A prefix list only says yes or no. A **route map** can also *change* a route:

```
route-map FROM-CUST permit 10
 match ip address prefix-list CUST
 set local-preference 200
 set community 64500:100
route-map FROM-CUST deny 20
```

| Part | Effect |
|---|---|
| `permit 10` / `deny 20` | steps in order of their number, the first match decides |
| `match` | condition; without one, every route matches |
| `set` | change, only in permit steps |
| the end | everything not matched is denied |

The last line catches many people out. Whoever only wants to *change* something for one prefix needs an empty `permit 20` at the end. Otherwise all other routes disappear.
### Mark at the entrance, act at the exit
With 30 customers, each outbound filter would need 30 lists, and each new customer a change at every border router. With communities you describe *where a route comes from* once, at the entrance:

| Entrance | Label | Local preference |
|---|---|---|
| Customer | 64500:100 | 200 |
| Peer | 64500:200 | 150 |
| Provider | 64500:300 | 100 |

All exits to peers and providers then have the same short rule: **announce only 64500:100 and the own prefixes**. A new customer gets a filter at the entrance, and everything else follows. And a leak becomes difficult: a route without a label does not get out.

On some systems communities are only passed on if you configure `send-community` for the neighbour.
### Labels for others
| Community | Meaning |
|---|---|
| no-export | do not pass on beyond the neighbouring AS |
| 65535:666 (blackhole) | discard traffic for this address, against an attack |
| 64502:70 | an agreement of AS 64502, here: local preference 70 |

Providers publish their lists. The first number names the AS that defines the meaning. For AS numbers above 65535 there are **large communities** with three parts, e.g. 4200000001:1:70.

Remove labels of *your* AS at the entrance if they come from outside. Otherwise a stranger can set your local preference.
@example Twelve minutes instead of an evening
A regional provider had 41 prefix lists at six border routers. Each new customer took an evening, and twice a year one router was forgotten: the customer was reachable only from half of the Internet. After the change to three labels, a customer needs one prefix list and one session at one router. The next one is online after twelve minutes. Nobody had to touch the other five.
@check
? A route map has a single step: `permit 10`, match prefix X, set local preference 200. What happens to all other routes?
+ They are refused
- They pass unchanged :: For this an empty `permit 20` would be needed.
- They also get local preference 200 :: The `set` applies only to what matches.
- They get local preference 0 :: They do not get as far as that.
= At the end there is an invisible deny.
? What is the main advantage of labelling routes at the entrance?
+ The exits need no change for a new customer
- The AS path becomes shorter for everyone :: Communities do not touch the path.
- No filters are needed at the entrance :: The entrance is where the filter and the label belong.
- Other AS must follow the label :: They may ignore it.
= The origin is described once and used everywhere.
? A customer under attack announces a /32 with 65535:666. What does the customer want?
+ That the provider discards traffic to this address
- That the provider prefers this route to all others :: This would bring even more of the attack.
- That the address becomes reachable worldwide :: A /32 is not accepted on the Internet.
- That the traffic is cleaned and then delivered :: This is another service with filters.
= One address is sacrificed so that the line stays free for the others.
?order What happens to a customer route on its way through your network?
+ The prefix list checks whether it belongs to the customer
+ The route map sets label and local preference
+ iBGP carries it to the other border routers
+ The exit permits it because of its label
= Check, mark, carry, act.

== challenge | Challenge: shift traffic to the cheaper provider | 11
@text
AS 64500 with 203.0.112.0/23. Provider A (64501): 10 Gbit/s, cheap. Provider B (64502): 1 Gbit/s, expensive, as a reserve. Currently, outbound traffic is split half and half, 45 % comes in via B. B offers communities: `64502:70` (local pref 70), `64502:0` (do not pass on). If A fails, B must take over everything in both directions.

A ROA exists: 203.0.112.0/23, max length /23, AS 64500.
@quiz
? How do you move the outbound traffic to A?
+ Higher local preference for routes from A
- Lower local preference for routes from A :: The higher value wins.
- Prepending in the announcements to A :: This concerns inbound traffic, and would drive it away from A.
- A MED in the announcements to A :: This is a request to A about inbound traffic.
= Applies to all routers in your own AS.
? What is the best choice for inbound?
+ Announce the prefix to B with the community 64502:70
- Do not announce the prefix to B at all :: Then there is no redundancy inbound.
- Use the community 64502:0 :: Then the rest of the world would not reach you via B if A fails.
- Announce the prefix to A with five times your own AS number :: This drives traffic to B.
= B itself then prefers the way via its peers, and still knows you directly as a reserve.
? A colleague suggests announcing two /24 via A and only the /23 via B. What happens with the existing ROA?
+ The /24 become Invalid
- The /24 remain Valid :: The ROA permits only the length /23.
- The /24 become NotFound :: The ROA covers them, so there is a verdict.
- The /23 becomes Invalid too :: It still matches the ROA.
= They would be discarded by many networks: a self-inflicted failure.
? A fails. How do packets from the Internet reach you?
+ Via B, which still announces the /23
- Not at all, until you change the community :: The preference 70 is low, but it is the only one left.
- Only from the customers of provider B :: B passes your prefix on to the others as well.
- Via A, but with a longer AS path :: The announcement via A has disappeared.
= The announcement via A disappears, B’s remains.
? What do you test before you rely on it?
+ Close the session to A in a maintenance window, measure both ways
- Check in the configuration that both providers are entered correctly :: This does not show whether 1 Gbit/s is enough.
- Ping the router of provider B from the inside once a day :: It proves the line, not the way back.
- Nothing, as BGP changes over automatically in any case
= And whether 1 Gbit/s is sufficient for the whole load.

%% redistribution | Redistribution and Protocol Choice | When worlds meet.
== one-way-and-mutual | One-way and mutual redistribution | 32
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
+ They are not imported
- They receive the metric 0 and always win :: EIGRP does not invent a value.
- They keep the metric of the old protocol :: The scales do not fit together.
- They all become default routes :: The prefix never changes.
= The seed metric is mandatory there. Connected and static routes are an exception.
? Which variant should you examine first when connecting a small network?
+ Import one way, a default route the other
- Mutual redistribution at two border routers for more reliability :: This is where feedback can arise.
- A static route for each host on both sides of the border :: Nobody keeps that up to date.
- Complete redistribution in both directions without filters :: Every mistake then reaches both networks.
= No feedback is possible.
? Why is mutual redistribution at two points dangerous?
+ A route can return to its origin
- OSPF permits only one border router per network :: It permits any number.
- The two border routers would get the same router ID :: They keep their own.
- Every packet would be sent through both routers :: Each packet takes one path.
= Administrative distance knows no origin.
@lab ospf-two-exits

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
+ It marks where a route came from
- It gives the route a better metric at the other border :: A tag does not change the choice.
- It protects the route against changes on the way :: A tag is no signature.
- It deletes the route after a fixed time :: Tags know no time.
= The second border refuses tagged routes.
? How can a migration avoid redistribution?
+ Run both protocols in parallel, then swap the distances
- Switch off the old protocol everywhere and then enter the new one router by router :: The network would be down for that long.
- Replace all dynamic routes by static ones for a year :: Nobody can maintain this.
- Give both protocols the same distance from the start :: Then it is open which one is used.
= The new protocol is checked before it is used.
? Which test most often reveals feedback?
+ Failure and recovery of a border router
- A ping between two hosts in the same subnet :: It never reaches a router.
- A look at the routing table right after the configuration :: The fault often only appears after a change.
- A bandwidth test across the border :: It says nothing about origins.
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
- The metric 20 is smaller than any metric of EIGRP :: Metrics of different protocols are never compared.
- The prefix in OSPF is longer than the one in EIGRP :: Both are /24.
- EIGRP has been switched off on Y by the import :: Both keep running.
= The lower distance wins, although the origin lies in E.
? Would 10.41.8.0/24, an internal EIGRP route, also be affected?
+ No, internal EIGRP has 90
- Yes, every route of network E takes the detour :: Only those with a distance above 110.
- Yes, but only on X and not on Y :: Both have the same distances.
- No, because 10.41.8.0/24 is not announced into O :: Without filters it is.
= Hence only some destinations take the detour.
? What can happen if Y announces the route back into EIGRP?
+ Routers in E take Y for the way there: a loop
- The route reaches its destination faster than before :: Nothing gets shorter.
- X and Y lose their neighbourship in both protocols :: Neighbours do not depend on routes.
- Nothing, as EIGRP recognises its own routes :: Without a tag it does not.
= The feedback is complete.
?order Put the measures in a sensible order.
+ Set tags on import at both border routers
+ Refuse routes with the other side’s tag
+ Raise the distance for external OSPF routes on X and Y above 170
+ Test failure and recovery of X and Y
+ Plan the end of the redistribution
= First prevent the circle, then prove it, then dismantle the bridge.
? What do you additionally filter?
+ Each direction passes only the address block of its own network
- Only the default route, in both directions, as it covers all other networks anyway :: The specific wrong routes would still pass.
- All routes with a metric above 100 :: The metric says nothing about the origin.
- Nothing, the tags are sufficient in every case :: They do not help against a wrongly entered prefix.
= A wrong prefix then does not cross the boundary at all.

%% fast-convergence | Fast Recovery | From forty seconds to a fraction of a second.
== bfd-and-timers | Noticing it in time: BFD and timers | 13
@goals
- Calculate how long an interruption lasts
- Use BFD where the interface does not go down
- Choose values that do not raise false alarms
@terms
- BFD: Bidirectional Forwarding Detection, small control packets at short intervals
- Multiplier: number of missing packets after which the neighbour counts as lost
- False alarm: a working link is reported as failed
@theory
### Where the seconds go
You know the four phases: detect, announce, calculate, install. Put in numbers and you see at once which of them is worth the effort.

::outage detect=hello dead=40 | Change how the failure is noticed, and look at the bar.

| What the router sees | Time to detect |
|---|---|
| Its own interface goes down | about 20 ms |
| Nothing but missing hellos, OSPF default | 40 s |
| The same with BGP, hold time 180 s | up to 180 s |
| BFD with 50 ms × 3 | 150 ms |

So first of all: connect routers **directly** wherever possible. A switch or a media converter in between hides the failure from the other side.
### One watchman for all
Why not simply set OSPF hellos to one second? You can, and then the dead interval is 4 seconds. But hellos are handled by the main processor. With 200 neighbours and several protocols, it is mainly busy with greetings, and when it is overloaded it loses healthy neighbours.

**BFD** is made for exactly this purpose: tiny packets (UDP port 3784), on good devices answered by the interface hardware itself. OSPF, BGP and static routes all subscribe to one BFD session and are informed immediately.

```
interface g0/1
 bfd interval 50 min_rx 50 multiplier 3
router ospf 1
 bfd all-interfaces
router bgp 64500
 neighbor 198.51.100.1 fall-over bfd
```

Detection time = interval × multiplier. Both sides negotiate: the slower one sets the pace.
### Fast, but not nervous
A detection time of 150 ms means: every disturbance of 150 ms is a failure. On a radio link or a busy Internet tunnel this happens daily. Each false alarm moves the whole traffic twice.

| Link | Sensible start |
|---|---|
| Fibre in the building or city | 50–100 ms × 3 |
| Provider line | 300 ms × 3 |
| Radio, tunnel over the Internet | 1 s × 3 to 5 |

Routers also protect themselves: after the first change they calculate at once, after further ones they wait longer and longer (*SPF throttling*). This keeps a flapping link from paralysing the network. Report quickly that something has **failed**, and take your time to believe that it is **back**.
@example 50 ms on a radio link
After a course, an administrator sets BFD to 50 ms × 3 everywhere. In the building it is perfect. The radio link to the harbour, however, now “fails” eleven times a day, always for two seconds, mostly when it rains. Before, nobody had noticed these short gaps. With 500 ms × 4, the link is declared dead after two seconds of silence: twenty times faster than before, and quiet on rainy days.
@check
?input BFD interval 300 ms, multiplier 3. After how many milliseconds is the failure detected?
+ 900
= 300 × 3.
? Two routers are connected through a provider switch. The line behind the switch is cut. What does the near router see?
+ Its interface stays up, only messages are missing
- Its interface goes down after a few milliseconds :: Its own cable to the switch is intact.
- An ICMP message reports the cut line :: A switch sends nothing of the kind.
- The switch withdraws the OSPF route :: It does not speak OSPF.
= This is exactly the case for BFD.
? Why BFD rather than OSPF hellos every 50 ms?
+ One light session serves all protocols and can run in hardware
- BFD finds a new path by itself, without waiting for OSPF :: It only reports. OSPF looks for the path.
- OSPF hellos may not be sent more often than once in 10 seconds :: 10 seconds is only the default.
- BFD needs no configuration on the other side :: Both ends have to take part.
= Detecting is a task of its own.
? A radio link has gaps of 200 ms several times a day. Which setting fits?
+ 500 ms × 3
- 50 ms × 3 :: 150 ms is shorter than the gaps: several false alarms a day.
- 10 ms × 3 :: This would be even more nervous.
- No BFD at all :: Then you would be back at 40 seconds.
= Clearly longer than the normal gaps, and still far below 40 seconds.
@practice Shorten the interruption | outage detect=hello dead=40 prefixes=500
The tool starts with the OSPF defaults. Change only what the question names.
?input Switch to BFD with 50 ms and 3 missing packets. How many milliseconds does the interruption last?
+ 350
= 150 to detect, and 200 for the other three phases.
? Now “The interface goes down” and 100,000 prefixes. Which phase is the longest?
+ Install
- Detect :: At 20 ms it is now the shortest.
- Calculate :: It depends on the map, not on the prefixes.
- Announce
= 20 seconds only for writing. With full Internet tables, this is the real brake.
? Tick “A spare path is calculated in advance” in this state. What is left?
+ 30 ms
- 120 ms :: Announcing and calculating are no longer needed before switching.
- 10 s :: The number of prefixes no longer plays a role.
= The next lesson is about how this works.

== spare-paths | The spare path in the drawer | 31
@goals
- Check with one inequality whether a neighbour is a safe detour
- Explain where such a neighbour is missing
- Separate graceful restart from a real failure
@terms
- LFA: loop-free alternate, neighbour that leads to the destination without coming back
- FRR: fast reroute, switching to a prepared path without waiting for the protocol
- TI-LFA: LFA that builds a detour with segment routing where no neighbour fits
- Graceful restart: neighbours keep forwarding while the control software restarts
@theory
### Equal paths are the best reserve
If there are two paths with the same cost, both are already in the forwarding table. If one fails, the other simply carries on. There is nothing to announce or to calculate first. So when you design a network, prefer **two equal lines** to one fast and one slow line.
### Which neighbour does not send it back?
With unequal paths, R could send packets to another neighbour N at once. But N has not heard of the failure yet. If N’s best path leads through R, the packet comes straight back: a loop.

R has the map, so it can calculate for its neighbours as well. N is safe if:

```
distance(N → destination)  <  distance(N → R) + distance(R → destination)
```

In words: N’s own way is shorter than the detour through R. This is the idea of the feasible successor in EIGRP, but calculated from the map.

Example with the five routers: A reaches D with cost 8 through C. Is B a safe spare? B → D costs 5. B → A → D would cost 3 + 8 = 11. 5 < 11: yes. If C fails, A sends to B immediately.

```
router ospf 1
 fast-reroute per-prefix enable prefix-priority low
```
### When no neighbour fits
In a ring of four equal links R–N–X–D–R, the link R–D fails. N → D costs 2. N → R → D also costs 2. 2 is *not* smaller than 2: N may send the packet back. Rings are the classic gap.

**TI-LFA** closes it. R gives the packet a short list of stations to take along: “first to X, then on”. N follows the list and does not decide itself. This requires segment routing in the network.
### When only the software restarts
A router consists of two parts: the control software that calculates, and the hardware that forwards. During an update only the first one is away for a minute. The hardware could continue, but the neighbours notice missing hellos and route around it.

With **graceful restart** the router announces: “I am restarting, please keep my routes for 120 seconds.” The neighbours help and keep quiet. If it does not return in time, they calculate as usual.

| Situation | What you want |
|---|---|---|
| Link or device broken | switch over as fast as possible: BFD, LFA |
| Planned software update | do *not* switch over: graceful restart |

The two contradict each other if BFD runs in the restarting software itself: it falls silent and raises the alarm. So check that BFD runs in the hardware.
@example The ring that had no reserve
A city network consists of a ring of six routers. BFD detects failures in 150 ms, LFA is switched on, and yet the test shows gaps of 800 ms for half of the destinations. The command `show ip ospf fast-reroute` explains it: no spare path for exactly these prefixes. They lie on the far side of the ring. Two additional links across the ring give every router a safe neighbour, and the gap falls below 200 ms everywhere.
@check
? R reaches D with cost 10. Neighbour N reaches D with cost 7, and R with cost 2. Is N a safe spare?
+ Yes, 7 is smaller than 2 + 10
- No, 7 is larger than 2 :: Compare with the whole way through R.
- No, 2 + 7 is smaller than 10 :: This would mean that N is even the better path. It does not make it unsafe.
- Only if N runs BFD as well :: BFD is for detecting, not for choosing.
= N’s own way is shorter than the one through R.
? Why does a ring of equal links often have no LFA?
+ The neighbour’s best way may lead back through the router
- There is only one path in a ring to each destination :: There are two, one in each direction.
- OSPF does not permit rings in an area :: Rings are quite normal.
- Equal links have no cost :: They have the same cost.
= The inequality requires “smaller”, not “equal”.
?sort What helps in which situation?
+ Broken link: BFD; loop-free alternate; two equal lines
+ Planned software update: graceful restart
= Switch quickly in one case, stay calm in the other.
? What is the advantage of two lines with equal cost?
+ Both are in use, and the second one is ready at once
- The failure of one of them goes undetected :: It must still be detected, but nothing has to be calculated.
- OSPF needs no hellos on the second one :: Every link has its own neighbour.
- Each packet is sent over both :: Traffic is divided, not doubled.
= No other reserve is simpler.
@lab ospf-backup-line

== challenge | Challenge: one second for the hospital | 11
@text
A hospital requires that no failure of a line interrupts phone calls for more than **one second**. The network runs OSPF with default timers, 800 prefixes, 4 routers in a row at most. Your measurements: passing on 10 ms per router, calculating 60 ms, writing 0.2 ms per prefix.

| Line | Properties |
|---|---|
| L1 | fibre in the building, router to router |
| L2 | fibre through a provider switch, steady |
| L3 | radio to the ambulance station, gaps up to 250 ms |
@quiz
?input How many milliseconds do announcing, calculating and installing take together?
+ 260
= 4 × 10 + 60 + 800 × 0.2.
? Which lines fail the requirement with the present settings?
+ L2 and L3
- L1, L2 and L3 :: On L1 the interface goes down at once.
- L3 only :: On L2 the switch hides the failure.
- L1 only :: There detection takes only milliseconds.
= Without a falling interface, 40 seconds pass.
?input What is the longest detection time in milliseconds that L2 may have?
+ 740
= 1000 − 260.
? Which BFD setting do you choose for L3?
+ 200 ms × 3
- 50 ms × 3 :: 150 ms is shorter than the normal gaps.
- 300 ms × 3 :: 900 + 260 exceeds the second.
- 80 ms × 3 :: 240 ms is still shorter than gaps of 250 ms.
= 600 ms is longer than the gaps, and 600 + 260 stays below a second.
? The software of a core router is to be updated during operation. What do you check beforehand?
+ Whether the neighbours support graceful restart
- Whether the hello interval is set to one second :: This would make the neighbours react even sooner.
- Whether BFD runs in the software of the router :: Then it would raise a false alarm.
- Whether all its routes are static :: This is not necessary.
= They have to keep the routes while it is away.

%% multicast-routing | Multicast Routing | One stream, many receivers, many routers.
== from-igmp-to-trees | From the group to the tree | 13
@goals
- Explain why multicast routing turns the usual question round
- Count the copies on each link
- Distinguish shared and shortest-path trees
@terms
- Group: address from 224.0.0.0/4 that stands for all interested receivers
- IGMP: hosts tell their router which groups they want
- PIM: Protocol Independent Multicast, routers tell each other where a stream is wanted
- (S,G): stream from one source S to the group G; `(*,G)`: from any source
@theory
### 400 televisions, one film
A camera sends 8 Mbit/s. With unicast, 400 receivers need 400 streams: 3.2 Gbit/s leave the source, although it is the same picture each time. With **multicast** the source sends *once*, to a group address such as 239.1.1.5. The **routers** make copies, as late as possible, only where the ways part.

You already know the first and the last metre: a host joins with **IGMP**, and the switch notes the port. What is missing is the part between the routers.
### The question is turned round
| | Unicast routing | Multicast routing |
|---|---|---|
| The address says | where the packet should go | which programme it is |
| The router asks | Where is the destination? | Where does the source lie, and who wants it? |
| Direction in which the path is built | from source to destination | from the receivers back to the source |
| Table entry | prefix → one next hop | group → one entrance, several exits |

If someone wants a group, their router asks the next one towards the source: “Please send it to me.” This one asks the next. From all the requests together a **tree** grows. If nobody is interested any more, the branch is cut off.

The protocol for this is **PIM**. “Protocol independent” means: it does not look for paths itself, but uses the existing routing table, no matter whether it comes from OSPF, IS-IS or static routes.
### Two trees
How does a receiver’s router know where the source is, if it only knows the group? There are two answers:

- **Shared tree** `(*,G)`: everyone agrees on a meeting point, the **rendezvous point** (RP). Sources send there, receivers fetch it there. Simple, but often a detour.
- **Shortest-path tree (S,G)**: the receiver’s router knows the source and builds the tree directly towards it. Short, but an entry of its own for each source.

::mtree tree=shared receivers=R4,R5 | Compare the three kinds of delivery, and add the receiver R6.
@example The Monday address
Every Monday a managing director speaks live to 1,200 employees at 30 sites. With 4 Mbit/s each, the line of headquarters (1 Gbit/s) is full after 250 viewers; the picture freezes, and so does the order system. After introducing multicast within the company network, headquarters sends 4 Mbit/s once. Every site receives one copy, no matter whether three or ninety people are watching.
@check
? Who duplicates the packets in multicast?
+ The routers where the ways part
- The source, one copy per receiver :: This would be unicast.
- The rendezvous point, one copy per receiver :: It only sends one copy per branch of the tree.
- The first switch, to all ports of the network :: This would be a broadcast.
= As late as possible, so that each link carries one copy.
?match Who talks to whom?
+ IGMP -> host and router
+ PIM -> router and router
+ OSPF -> delivers the paths that PIM uses
= Each has its own section of the way.
? In which direction is the tree built?
+ From the receivers towards the source
- From the source to all routers :: Then everyone would get it, whether they want it or not.
- From the router with the highest ID outwards :: The ID does not matter here.
- In both directions at the same time :: The requests go one way, the stream the other.
= A branch only arises where someone has asked.
? What does `(*,G)` mean?
+ The group G, whatever the source
- All groups of a source :: The group is fixed, the source is open.
- The group G at all routers :: Only routers on the tree have the entry.
- An entry with an error :: It is quite normal.
= The star stands for “any source”.
@practice Count the copies | mtree tree=unicast receivers=R4,R5,R6
Receivers sit behind R4, R5 and R6. Compare the three kinds of delivery.
?input How many copies travel over all links together with unicast?
+ 7
= 2 + 2 + 3: each receiver pays for its whole way.
? Which kind of delivery needs the fewest copies here?
+ The shared tree with 4
- The shortest-path tree with 5 :: It has the shorter ways, but uses one more link.
- Both trees need the same number :: Switch between them and compare.
= Fewer copies, but longer ways: R4 lies 3 links away instead of 2.
? Remove the receiver behind R5. Which tree needs fewer copies now?
+ The shortest-path tree, 3 against 4
- The shared tree, 3 against 4 :: It still has to go through the RP.
- Both need 4 :: Look at the shortest-path tree once more.
= The detour through the RP no longer pays off.

== pim-sparse-mode | PIM sparse mode step by step | 14
@goals
- Follow a stream from the first packet to the shortest path
- Explain what the rendezvous point does and what happens if it fails
- Decide when source-specific multicast is the simpler choice
@terms
- Rendezvous point (RP): router at which sources and receivers find each other
- Join / prune: request for a stream, and its cancellation
- Register: unicast packet in which the first router reports a source to the RP
- SSM: source-specific multicast, the receiver names the source itself
@theory
### Nobody gets what they have not ordered
*Sparse* mode assumes that only a few want the stream. So nothing flows until someone asks.

::seq id=pim | Play the sequence to the end, then switch the RP off.

| Step | What happens |
|---|---|
| 1 | A television joins 239.1.1.5 with IGMP |
| 2 | Its router sends **join** `(*,G)` towards the RP, hop by hop |
| 3 | A source begins. Its router packs the packets into **register** messages to the RP |
| 4 | The RP sends the stream down the shared tree, and joins (S,G) towards the source |
| 5 | When the stream arrives there directly, the RP answers with **register-stop** |
| 6 | The receiver’s router now knows S, joins (S,G) directly and leaves the detour |

Step 6 is called *switchover to the shortest-path tree*. Many routers do it after the very first packet. So the RP is mainly a **dating agency**: once the two know each other, they no longer need it.
### Everyone must know the same RP
| Method | Idea | Suitable for |
|---|---|---|
| Static | `ip pim rp-address 10.255.0.3` on every router | small networks, clear |
| BSR | candidates introduce themselves, and an elected router distributes the list | larger networks |
| Anycast RP | two routers with the *same* RP address, kept in step | when the RP must not fail |

If the RP fails, existing streams on the shortest path usually continue. But **new** pairs no longer find each other. This makes the fault treacherous: some see the picture and others do not.

If one router knows another RP address than the rest, its receivers wait at the wrong meeting point.
### Without an agency: SSM
With television and cameras the receiver usually knows the source from the start, for example from a programme list. Then **IGMPv3** can order it directly: “239.1.1.5, but only from 10.1.0.10.” The router sends join (S,G) straight away. There is no RP, no register and no switchover, and no stranger can send into the group. The range 232.0.0.0/8 is reserved for this.

For *one source, many receivers*, choose SSM if the devices support it. You need the RP for groups in which anybody may send.
@example Monday fine, Tuesday dark
In a congress centre, 60 screens show the programme. On Monday evening the RP router is restarted because of an update and comes up without its RP address on the loopback. All 60 screens carry on, and nobody notices. On Tuesday morning the cleaning staff switch on the screens of hall 4: they stay black, while hall 3 next door works. The technician compares `show ip mroute`: hall 3 has an old (S,G) entry, hall 4 only a `(*,G)` without an incoming interface. The loopback is configured, and ten seconds later the picture is there.
@check
?order Put the steps in order.
+ The receiver joins with IGMP
+ Its router joins `(*,G)` towards the RP
+ The source’s router registers the source with the RP
+ The stream arrives through the RP
+ The receiver’s router joins (S,G) directly
= First get to know each other, then take the short way.
? The RP has failed. What do you observe?
+ Running streams continue, new receivers get nothing
- All streams stop at the same moment :: After the switchover they no longer pass through the RP.
- Nothing, the next router takes over by itself :: Only if you have planned this, for example with anycast RP.
- Unicast traffic stops as well :: It has nothing to do with the RP.
= This is why the fault is often noticed only hours later.
? Why does the first router send register messages by unicast?
+ There is no tree from the source to the RP yet
- Multicast packets may not be larger than 512 bytes :: There is no such limit.
- The RP does not understand multicast :: It is the centre of the shared tree.
- The receivers have asked for it :: They know nothing of the source.
= As soon as the tree stands, a register-stop follows.
? A company has 20 cameras and a fixed control room. All devices support IGMPv3. What is the simplest design?
+ SSM without a rendezvous point
- Sparse mode with two RPs kept in step :: It works, but solves a problem you do not have.
- One unicast stream per camera and screen :: With many screens the load multiplies.
- Broadcast in a VLAN across all sites :: Then every device would receive all 20 streams.
= The sources are known, so nobody has to introduce them.
@practice Follow the two paths | seq id=pim
Play both settings completely.
? With a working RP: which message ends the detour for the television’s router?
+ Join (S,G) directly towards the source
- Register-stop from the RP :: It ends the packing at the source’s router.
- The membership report of the television :: This starts the whole thing.
= After that, a prune cancels the copy from the RP.
? With the RP switched off: where does the chain break first?
+ The join towards the RP is not answered
- The television can no longer send IGMP :: The LAN is not affected.
- The source stops sending :: It does not know whether anyone is listening.
= Source and receiver are both there, but nobody introduces them.

== rpf-and-faults | Reverse path check and faults | 13
@goals
- Apply the reverse path check to an incoming packet
- Read an entry of the multicast routing table
- Find the broken link of the chain from the receiver to the source
@terms
- RPF: reverse path forwarding, accept a stream only from the direction in which its source lies
- Incoming interface: the one entrance of a stream
- Outgoing interface list: all exits to which copies are sent
@theory
### Is the sender in the right direction?
A looping unicast packet dies after its TTL. A looping multicast packet would be *multiplied* in every round. So routers are strict: for each packet they look up the **source** address in the routing table.

| Packet from 10.1.0.10 arrives on | Route to 10.1.0.0/24 points to | Result |
|---|---|---|
| g0/1 | g0/1 | accept, copy to all exits |
| g0/2 | g0/1 | **discard**: RPF failure |

So multicast depends on unicast routing. If you change an OSPF cost, the tree moves as well. And where the way there and the way back differ, streams fail although every ping works.

Typical cause: a link runs OSPF, but PIM was forgotten on it. Unicast takes this link, so the RPF check points to it, but no stream ever arrives there.
### One entry, read from top to bottom
```
R4# show ip mroute 239.1.1.5
(10.1.0.10, 239.1.1.5), 00:12:41/00:02:48, flags: T
  Incoming interface: g0/1, RPF nbr 10.0.24.1
  Outgoing interface list:
    vlan30, Forward, 00:12:41/stopped
```

| Line | Question |
|---|---|
| (S, G) | Is the source right? Does it exist at all? |
| flags: T | The stream is really flowing on the shortest path |
| Incoming interface | `Null` and RPF neighbour 0.0.0.0 = no way to the source or RP |
| Outgoing interface list | `Null` = nobody here has asked for it |
### From the receiver to the source
The tree grows from the receiver, and so you also search in this direction:

1. **Receiver and its router**: `show ip igmp groups`. Is the group listed on the right VLAN?
2. **Neighbours**: `show ip pim neighbor`. Is there a neighbour on *every* link towards the source?
3. **Direction**: `show ip rpf 10.1.0.10`. Does it point to a link with PIM?
4. **Meeting point**: `show ip pim rp mapping`. The same RP everywhere?
5. **Source**: Does it send? With which TTL? Many programs use **TTL 1** by default: the stream works in its own subnet and dies at the first router.
@example The camera that only its neighbours could see
A new camera is visible from PCs in the same VLAN, but not from the control room three routers away. The technician checks the chain from the control room: IGMP is right, PIM neighbours are complete, RPF points in the right direction, and the RP is the same. At the camera’s router `show ip mroute` has no entry for this source. A capture at the camera shows the reason: TTL 1. The setting is called “network range” in the camera’s menu, and was set to “local”. With 16, the picture appears.
@check
? A stream from 10.1.0.10 arrives on g0/2. The route to 10.1.0.0/24 points to g0/1. What does the router do?
+ It discards the packets
- It forwards them and corrects the route :: Streams never change the routing table.
- It sends them back out of g0/1 :: This would be the beginning of a loop.
- It accepts them, as the group has been ordered :: The direction is checked first.
= The entrance does not fit the direction of the source.
? The outgoing interface list says `Null`. What does this mean?
+ No receiver has asked for the group here
- The router does not know the source :: Then there would be no (S,G) entry.
- The RP has failed :: This would be seen at the incoming interface of a `(*,G)`.
- The RPF check has failed :: This concerns the entrance.
= Look at IGMP, or at the join from the next router.
? A stream works in the source’s subnet but not beyond it. All routers are fine. What do you suspect?
+ The source sends with TTL 1
- The group address is already used by a PC :: Groups are not assigned to PCs.
- The source has no default gateway :: It sends to a group, not to a remote host.
- IGMP snooping is active on the switch :: Then the subnet itself would be affected first.
= The first router lowers the TTL to 0 and discards the packet.
?order In which order do you search for the fault?
+ Is the group listed at the receiver’s router?
+ Are there PIM neighbours on every link?
+ Does RPF point to one of these links?
+ Do all know the same RP?
+ Does the source send with a sufficient TTL?
= Along the tree, from the leaves to the root.

== challenge | Challenge: dark screens in hall 4 | 12
@text
A trade fair shows a stream from 10.1.0.10 in group 239.1.1.5 (6 Mbit/s). The source is at R1. R1–R2–R4 and R1–R3–R4 are the two ways to hall 4, whose screens are in VLAN 40 at R4. The RP is R3 (10.255.0.3). Hall 3 at R3 has a picture, hall 4 has none. Ping from hall 4 to 10.1.0.10 works.

```
R4# show ip igmp groups
239.1.1.5   Vlan40   00:08:10   last reporter 10.4.0.21
R4# show ip pim neighbor
10.0.34.1   g0/3     (R3)
R4# show ip rpf 10.1.0.10
RPF interface: g0/2   RPF neighbor: 10.0.24.1 (R2)
R4# show ip mroute 239.1.1.5
(10.1.0.10, 239.1.1.5)  Incoming interface: g0/2   Outgoing: Vlan40
```
@quiz
? What can you rule out after the first output?
+ That the screens have not ordered the group
- That the source is switched off :: The report comes from the receiver and says nothing about the source.
- That a PIM neighbour is missing :: The next output is about this.
- That the RP is wrong :: It is not mentioned here.
= IGMP is right: the first link of the chain holds.
? What is the cause?
+ RPF points to R2, but there is no PIM neighbour there
- R3 is not permitted to be RP and transit router at once :: This is quite common.
- The source is too far away for the TTL of the stream :: Nothing in the output points to this.
- VLAN 40 is missing in the outgoing list :: It is listed.
= OSPF uses the link R4–R2, but PIM was forgotten on it.
? What is the best correction?
+ Enable PIM on both ends of the link R2–R4
- Raise the OSPF cost so that all traffic uses R3 :: It works, but leaves the trap for the next failure.
- Make R4 the rendezvous point of the group :: The RPF check towards the source would still fail.
- Switch off the RPF check on R4 for this group :: It protects the network from multiplying loops.
= Rule: PIM on every link on which the IGP runs.
?input Hall 4 has 50 screens. How many Mbit/s does the link to R4 carry after the correction?
+ 6
= One copy, however many screens there are.
? Next year, all screens and the source will support IGMPv3. What could you drop?
+ The rendezvous point, by using SSM
- PIM between the routers, by using IGMP only :: IGMP ends at the first router.
- OSPF, as the sources are known :: PIM needs the unicast routes.
- IGMP snooping on the switches :: Then each stream would flood the whole VLAN.
= The screens then name the source themselves.

%% exam | Routing Protocols: final assessment
? Which protocol gives every router a complete map of its area?
+ OSPF
- RIP :: It only knows distances.
- BGP :: It knows the list of AS, not the map.
- EIGRP :: It knows what its neighbours report.
= Link state.
? What limits RIP to 15 hops?
+ The metric 16 means unreachable
- The TTL of its packets starts at 15 :: Updates only go to the direct neighbour.
- UDP does not permit more than 15 stations :: UDP knows no stations.
- A router has at most 15 interfaces :: The number of interfaces is not limited by RIP.
= A small infinity shortens the counting.
? EIGRP: FD 5,000. Neighbour Y reports 4,900, total 9,000. Is Y a feasible successor?
+ Yes, 4,900 < 5,000
- No, its total of 9,000 is larger than the FD :: The total does not count here.
- No, only the successor may report less than the FD :: Every neighbour may do so.
- Yes, but only if Y is configured as a stub :: Stub limits queries.
= The reported distance counts.
? Which phase of convergence does BFD shorten?
+ Detection
- Calculation :: SPF takes the same time.
- Flooding :: The LSAs travel as before.
- Installation :: This depends on the number of prefixes.
= Often the longest one.
? Which parameter does not have to match for OSPF neighbours?
+ Process number
- Area number :: Otherwise the hello is discarded.
- Hello interval :: It is compared in the hello.
- Subnet mask :: It must match on Ethernet.
= It is only of local significance.
?input Reference bandwidth 100,000 Mbit/s, link 10 Gbit/s. OSPF cost?
+ 10
= 100,000 / 10,000.
? Links: A–B 10, B–D 10, A–C 5, C–D 20. Which cost does A have to D?
+ 20
- 25 :: This is the path via C.
- 15 :: No path has this sum.
- 10 :: This is only the distance to B.
= Via B: 10 + 10; via C: 25.
? A neighbour hangs in ExStart. Most probable cause?
+ Different MTU
- Different area number :: Then no neighbour would appear at all.
- Wrong password :: Then the hellos would already be discarded.
- Passive interface :: Then no hello would be sent.
= Hellos pass, the tables of contents do not.
? Which area type accepts neither type 3 nor type 5?
+ Totally stubby
- Stub :: It still receives type 3.
- NSSA :: It receives type 3 and creates type 7.
- Backbone :: It accepts both.
= Only a default route.
? Which LSA type announces networks from another area?
+ 3
- 1 :: Each router describes its own links with it.
- 5 :: For networks from outside OSPF.
- 7 :: For external networks inside an NSSA.
= Created by the ABR.
? What is special about IS-IS?
+ It runs directly on layer 2
- It opens a TCP session on port 179 :: That is BGP.
- It uses the hop count as its metric :: That is RIP.
- It works only between devices of one manufacturer :: It is an open standard.
= Therefore it cannot be reached via IP.
? In BGP, path A has local pref 300 and 6 AS in the path; path B local pref 100 and 1 AS. Which is chosen?
+ A
- B :: The path length only counts if the local preference is equal.
- Both, divided equally :: BGP chooses one best path.
- The path with the lower MED :: MED comes much later.
= Local preference is compared first.
? show bgp summary shows “Idle”. What does it mean?
+ No session is established
- The session is up, but there is no traffic :: BGP does not watch the traffic.
- All prefixes were received, nothing is pending :: Then a number would stand there.
- The neighbour is kept as a backup :: There is no such state.
= Only a number means an established session.
? A ROA permits AS 64500 for 203.0.112.0/23, max length /23. AS 64500 announces 203.0.113.0/24. Result?
+ Invalid
- Valid :: The AS fits, but the length does not.
- NotFound :: There is a ROA that covers the prefix.
- Valid at the neighbour, Invalid elsewhere :: The result is the same everywhere.
= The prefix is longer than permitted.
? How do you prevent route feedback between two protocols?
+ Tag on import, refuse tagged routes at the other border
- Give the imported routes the same metric on both border routers :: The circle remains.
- Increase the TTL of all packets that cross the border :: This only lets them circle longer.
- Restart both border routers one after the other :: Feedback often arises exactly then.
= Each route crosses the boundary only once.

? Two routers with a /30 between them use the network type broadcast. What do you gain with point-to-point?
+ No DR election and no type 2 LSA
- Twice the bandwidth between the two routers :: The link stays the same.
- The dead interval falls from 40 to 4 seconds :: Both types use 10 and 40 seconds.
- Different MTU values no longer matter :: They are still compared.
= Two routers need no spokesman.
? A BGP neighbour switches between Connect and Active. What do you check first?
+ Whether TCP port 179 gets through
- Whether the prefix list is too strict :: It only acts in an established session.
- Whether the local preference is the same on both sides :: It is never sent to another AS.
- Whether the neighbour has too many routes :: They only come after the session is up.
= Active means: still trying to open the connection.
? An inner router knows a route by iBGP but does not use it. The next hop is the address of the provider. What helps?
+ `next-hop-self` on the border router
- A higher local preference on the inner router :: An unreachable next hop rules the path out before.
- A longer hold time for the iBGP session :: The session is fine.
- A second route reflector next to the first one :: It would pass on the same next hop.
= Otherwise the inner routers have no way to this address.
? A company with two providers suddenly carries foreign traffic. What was missing?
+ An export filter for its own prefixes
- A maximum number of prefixes at the entrance :: It limits what you receive.
- A ROA for its own address block :: It protects your prefixes, not those of others.
- A password for both BGP sessions :: The sessions were genuine.
= It had announced the routes of one provider to the other: a route leak.
?input BFD runs with 100 ms and multiplier 4. After how many milliseconds is a silent neighbour reported?
+ 400
= 100 × 4.
? R reaches D with cost 6. Neighbour N reaches D with cost 9 and R with cost 3. Is N a loop-free alternate?
+ No, 9 is not smaller than 3 + 6
- Yes, 9 is equal to 3 + 6, and that is sufficient :: The condition requires “smaller”.
- Yes, because N has its own way to D :: The way may lead through R.
- No, because 9 is larger than 6 :: This alone would not be a reason.
= N might send the packet straight back.
? What is the rendezvous point for?
+ Sources and receivers find each other there
- It makes one copy for each receiver in the network :: Copies arise where the ways part.
- It assigns group addresses to the sources :: Groups are chosen by the administrator.
- It replaces IGMP in the receivers’ LAN :: Hosts still join with IGMP.
= After that, the stream usually takes the shortest path.
? Ping to the source works, but the multicast stream is discarded with an RPF failure. What is a typical cause?
+ PIM is missing on a link that OSPF uses
- The group address lies in the wrong subnet :: Groups do not belong to a subnet.
- The source has sent with a TTL of 255 :: A large TTL does no harm here.
- IGMP snooping is active on the last switch :: The router discards it, not the switch.
= The stream arrives from another direction than the route to the source points to.
