%% qos | Quality of Service: Classes and Queues | Fair is not equal.
== classification-queuing | Marking and queuing | 14
@goals
- Assign DSCP values to applications
- Predict delay and loss when a line is full
- Choose a queuing method
@terms
- DSCP: Differentiated Services Code Point, 6 bits in the IP header for the class
- EF: Expedited Forwarding, class for voice (DSCP 46)
- LLQ: Low Latency Queuing, priority queue with an upper limit
- Trust boundary: point from which markings are believed
@theory
### When is QoS necessary?
Only when a queue forms, i.e. when *more arrives than can leave*. On an empty line, QoS has no effect. On one that is full all day, it only distributes the shortage. It is made for the case in between: **enough on average, too little for moments**.

QoS does not create bandwidth. It decides **who waits and who loses**.
### Different needs
| Class | Needs | Tolerates | DSCP |
|---|---|---|---|
| Voice | < 150 ms, < 30 ms jitter, < 1 % loss | little bandwidth | **EF (46)** |
| Video conference | little loss | some delay | AF41 (34) |
| Business applications | prompt response | some delay | AF21 / AF31 (18 / 26) |
| Normal | – | everything | **0** (best effort) |
| Backup, updates | bandwidth at some point | delay, loss | CS1 (8) / LE (1) |

### Mark at the edge, trust within
Mark as close to the source as possible, on the access switch: that is where you know that the port belongs to a telephone. From this **trust boundary** onwards, all others only read the mark. Do not believe a PC by itself: any program can set EF. On the Internet, marks are usually ignored or erased.
### Queues
::qos line=10 load=1,3,3,6 buffer=200 mode=fifo | 13 Mbit/s want to go through a 10 Mbit/s line. Switch the queuing method and watch voice.

- **FIFO**: one queue for all. Voice waits behind the backup.
- **Strict priority**: voice always first. If too much is marked as voice, everyone else *starves*.
- **Weighted (CBWFQ, DRR)**: each class gets a guaranteed share; what is not used goes to the others.
- **LLQ** = strict priority *with an upper limit* for voice + weights for the rest. The usual choice.
### Rule for the size of the voice class
No more than about a third of the line. A G.711 call needs about 80 kbit/s on layer 3 in each direction.
@example Everything is important
A company allows each department to register “important” applications. After one year, 80 % of the traffic is marked EF. Calls break up, *despite* QoS: in the priority queue, voice waits behind file copies. New rule: only telephony is allowed to be EF, limited to 20 %. Everyone else gets a share. If everything is important, nothing is.
@check
? On which line does QoS have practically no effect?
+ On one whose queue is always empty
- On one that is full for a few moments :: This is what it is made for.
- On a slow internet upload :: A queue forms there quickly.
- On a link from 10 to 1 Gbit/s :: A typical bottleneck.
= Without waiting, there is no order.
? What distinguishes LLQ from pure strict priority?
+ The priority class has an upper limit, so that the others do not starve
- Voice is served last, so that large packets do not have to wait for it :: Voice still comes first.
- There is only one queue for everything :: This is FIFO.
- It increases the bandwidth of the line :: No queuing method can do this.
= Limit plus weights.
? Where should markings be set or checked?
+ At the access edge, on the first trustworthy device
- In the middle of the core, where all of the traffic passes through anyway :: There you no longer know who has sent it.
- At the recipient :: Then the journey is over.
- Nowhere, PCs do it themselves :: Any program can set EF.
= Trust boundary.
@practice Rescue the call | qos line=10 load=1,3,3,6 buffer=200 mode=fifo
Compare the three methods with a queue of 200 ms.
? How long do voice packets wait on average with only one queue?
+ Almost 200 ms
- Under 1 ms :: This happens with a queue of its own.
- About 20 ms :: The queue is ten times as long.
- 2 s :: The queue holds only 200 ms.
= The queue is always full: everyone waits for its entire length.
? What is the delay of voice with “voice first up to 33 %”?
+ Under 2 ms
- About 100 ms :: Voice no longer waits behind the others.
- About 200 ms :: This was the value with one queue.
- 30 ms :: Look at the table.
= Only the packet currently being sent has to finish.
? Who bears the shortage with the two priority methods?
+ The backup
- Voice :: It is served first.
- Everyone equally :: This happens with one queue.
- Nobody :: 13 do not fit into 10.
= 3 Mbit/s are too many, and this class loses them.

== designing-classes | From applications to classes | 14
@goals
- Turn a list of applications into a few classes
- Calculate the size of the voice class
- Prove that the marks survive the whole path
@terms
- CoS: 3 bits in the VLAN tag, priority on layer 2
- WMM: Wi-Fi Multimedia, four access categories in the air
- Call admission control: limits the number of simultaneous calls
@theory
### Four classes are often enough
Every class has to be configured, monitored and explained on *every* device. Start small:

| Class | Content | DSCP | Treatment |
|---|---|---|---|
| Real time | voice | EF (46) | first, with a limit |
| Interactive | video, remote desktop, business programs | AF41 (34) | guaranteed share |
| Normal | everything not named | 0 | the rest |
| Background | backup, updates | CS1 (8) | only what is left over |

The last class is the most effective one: it costs nobody anything if the backup takes five minutes longer. So look for what is *unimportant* first. This is also easier to agree on than what is important.
### Calculating the voice class
A G.711 call sends 50 packets per second with 160 bytes of voice each:

```
160 voice + 12 RTP + 8 UDP + 20 IP = 200 bytes  × 8 × 50 = 80 kbit/s
+ 18 Ethernet + 20 preamble and gap = 238 bytes × 8 × 50 = 95 kbit/s on the cable
```

30 simultaneous calls therefore need 2.4 Mbit/s in each direction. Count the *simultaneous* calls, not the telephones: in an office with 100 telephones, often 15 to 20 are in use.

And what about call 31? The class has a limit, and without **call admission control** the loss hits *all* 31 calls.
### One mark, three notations
| Where | Field | Voice |
|---|---|---|
| IP header | DSCP, 6 bits | 46 |
| VLAN tag | CoS, 3 bits | 5 |
| Wi-Fi | WMM category | AC_VO |

Every transition translates. This is where marks get lost: an access point that turns EF into “normal”, a tunnel whose *outer* header does not take over the mark, a firewall that sets everything to 0.
### Prove it
1. Capture at the telephone **and** in front of the WAN router: filter `ip.dsfield.dscp == 46`.
2. Look at the counters of the class: do packets arrive in it at all? Is anything discarded?
3. Fill the line on purpose, after announcing it, and make a call meanwhile.

A QoS configuration that was never tested under load is an assumption.
@example The firewall that tidied up
A company introduces QoS on 60 switches. In the laboratory everything works. In operation, calls stutter every morning. Two captures, five minutes: at the telephone DSCP 46, in front of the WAN router 0. In between stands a firewall with the option “normalise IP options and ToS”, switched on by the manufacturer. One tick removed. The 60 switches had been configured perfectly for three months, and the router had never seen a single voice packet.
@check
?input How many kbit/s does a G.711 call need on layer 3 in one direction?
+ 80
= 200 bytes × 8 × 50.
? Which class is the easiest to introduce and helps immediately?
+ Background, for backup and updates
- One class of its own for each department :: Then you negotiate for months.
- A class for all encrypted traffic :: This is almost everything.
- A second class with strict priority :: Priorities take time from each other.
= Whoever gives way voluntarily makes room for all the others.
? At the telephone you see DSCP 46, in front of the router DSCP 0. What do you look for?
+ A device on the way that rewrites the mark
- A faulty cable :: It would destroy whole frames, not six bits.
- A full line :: It delays and discards, but changes nothing.
- A wrong codec :: It changes the content, not the header.
= Move the measuring point until you have found it.
@practice Too many calls | qos line=20 load=2.4,6,4,10 buffer=200 mode=llq
30 calls on a line of 20 Mbit/s. Then set voice to 14, video to 4, web to 4 and backup to 2.
? 30 calls (2.4 Mbit/s): how good is voice?
+ Clear, without loss
- It loses about a tenth :: This happens with a single queue.
- It waits for 200 ms :: The priority queue is almost empty.
= 12 % of the line, far below the limit.
? 14 Mbit/s of voice with the same method: what happens?
+ Voice loses about half of its packets
- Web and backup come to a standstill :: This is what happens with strict priority.
- Everything continues as before :: 14 Mbit/s are far above 33 %.
= The limit protects the others.
? Now choose strict priority. Who suffers?
+ Web and backup
- Voice :: It gets everything it wants.
- Nobody :: 24 Mbit/s do not fit into 20.
= Without a limit, a wrong mark can paralyse everything.

== challenge | Challenge: clear calls on a full line | 15
@text
A site has a 4 Mbit/s upload. Ten simultaneous calls (0.8 Mbit/s), one video stream (1 Mbit/s), web 1 Mbit/s, and a cloud backup that would take up everything: 4 Mbit/s offered. Adjust the queue until voice is clear, and observe who pays for it.
@tool qos line=4 load=0.8,1,1,4 buffer=300 mode=fifo
@quiz
? Is a shorter queue (20 ms) with FIFO sufficient for clear calls?
+ No, the delay falls, but voice packets continue to be lost
- Yes, completely, as the calls no longer have to wait for the backup :: Look at the loss of voice.
- No, nothing changes at all :: The delay does.
- Yes, but only for video :: Video loses as well.
= FIFO also discards voice.
? Which setting makes calls clear without the danger that too much “voice” displaces everything else?
+ Voice first up to 33 %, the rest by weight
- One queue with 1,000 ms for all four classes :: Then voice waits a whole second.
- Strict priority for all classes :: There, a flood of “voice” displaces everything.
- FIFO with 10 ms :: Voice is still lost.
= LLQ.
? How much does the backup still get with this setting, roughly?
+ A little over 1 Mbit/s
- 4 Mbit/s :: This is what it would like.
- 0 Mbit/s :: The others do not need everything.
- 2.8 Mbit/s :: Then the others would be short.
= 4 − 0.8 − 1 − 1 = 1.2: exactly what is left.
? Set voice to 2 Mbit/s (25 calls) with the same method. What happens?
+ Voice exceeds its limit of 33 % and loses packets in all calls
- Everything is fine, as voice has the highest priority of all classes :: Only up to the limit.
- The backup takes over the line :: It still gets only the rest.
- Only the last call is affected :: The queue does not know which call is the last.
= The limit protects the others. All 25 calls become bad.
? What prevents this?
+ Call admission control: do not even permit the 17th call
- A longer queue, so that more voice packets can wait there :: Late voice is useless.
- Marking the calls as backup :: Then they come last.
- More weight for web :: This takes from voice.
= 1.32 Mbit/s / 80 kbit/s = 16 calls. A “busy” signal is better than 17 bad calls.
? The cable to the provider’s router has 1 Gbit/s. What is still missing for all this to have an effect?
+ Shaping to just under 4 Mbit/s
- A second VLAN for the telephones :: It does not create a queue.
- A higher DSCP value :: The provider discards without looking.
- Policing at the telephone :: It would only damage the call.
= Otherwise the queue forms with the provider.

%% qos-shaping | Shaping, Policing and Short Queues | The bottleneck belongs on your own device.
== qos/shaping-policing | Shaping and policing | 12
@goals
- Distinguish shaping from policing
- Predict the effect on TCP and voice
- Apply shaping in front of a slower provider line
@terms
- Shaping: delaying excess packets in a queue
- Policing: discarding or downgrading excess packets
- Token bucket: model in which tokens accumulate at a fixed rate
- Burst: amount that may be sent at once
@theory
### Delay or discard
| | **Shaping** | **Policing** |
|---|---|---|
| Excess | waits in the queue | is dropped (or marked down) |
| Effect | smooth curve, additional delay | saw teeth, losses |
| TCP | adapts gently | repeats, drops well below the limit |
| Where | outgoing, on *your* side | incoming, on the *provider’s* side |

Both use a **token bucket**: tokens drip in at the agreed rate; each byte costs one; an empty bucket means wait or drop. The bucket size = permitted burst.
### The classic mistake
Your port: 1 Gbit/s. Contract: 200 Mbit/s. Your router sends at 1 Gbit/s because it sees the *cable*. The provider **polices** at 200: it discards, blindly, even voice. Your beautiful LLQ has no effect, because *no queue ever forms with you*.

Solution: **shape** to just under 200 Mbit/s, and *inside* the shaped line LLQ:

```
policy-map CHILD
 class VOICE
  priority percent 20
 class VIDEO
  bandwidth remaining percent 40
 class class-default
  fair-queue
policy-map WAN
 class class-default
  shape average 195000000
  service-policy CHILD
interface g0/0
 service-policy output WAN
```

So you determine who waits, instead of the provider determining who dies.
### Incoming direction
You cannot sort what has already come through the bottleneck. Options: ask the provider to do QoS at their end; or shape TCP indirectly on the LAN side to 90–95 % (the senders slow down); or more bandwidth.
### Congestion signals
**WRED** discards randomly at an early stage before the queue is full, so that not all TCP connections slow down at the same time. **ECN** marks instead of discarding; both ends must support it. **fq_codel/CAKE** keep the *waiting time* short, without classes, often the best solution for small sites.
@example Contract 100, cable 1,000
A branch has QoS configured by the book and nevertheless broken calls whenever someone uploads. `show policy-map interface`: 0 drops, 0 waiting. The queue is *never* used. The router only sees the 1 Gbit/s to the provider’s box. One line, `shape average 97000000`, and the counters come to life: drops in “default”, 0 in “voice”.
@check
? Your port has 1 Gbit/s, the contract 200 Mbit/s. What do you do so that your voice priority works?
+ Shape outgoing traffic to just under 200 Mbit/s and prioritise inside it
- Police voice to 200 Mbit/s, so that the provider does not have to do it :: Voice should not lose anything.
- Only mark, nothing more :: Nobody reads the mark at the bottleneck.
- Set the port to half duplex :: This creates collisions, not order.
= The queue must form with you.
? What does a TCP connection notice when it is policed?
+ Losses, repetitions, and a throughput below the limit
- A higher MTU, which it then uses for larger segments :: The MTU does not change.
- Nothing at all :: It reacts to every loss.
- Only a slightly longer delay :: This is how it is with shaping.
= Discarding instead of delaying.
? What is the disadvantage of a large shaping queue?
+ Additional delay (bufferbloat)
- Immediate losses :: These occur with a small one.
- The contract rate rises :: It is fixed.
- Markings are erased :: The queue does not change the header.
= Waiting costs time.

== aqm-and-path | Short queues, and a policy along the whole path | 13
@goals
- Recognise bufferbloat and remedy it
- Choose between tail drop, WRED, ECN and fq_codel
- Assign a task to each device on the path
@terms
- Tail drop: when the queue is full, the newest packet is discarded
- AQM: Active Queue Management, intervenes before the queue is full
- Bufferbloat: high delay because of queues that are too long
@theory
### Long queues are not a gift
Memory is cheap, so many devices have queues for a whole second. Nothing is lost, and this is the problem: TCP only slows down when something is lost. So it fills the queue completely and keeps it full. Everyone else waits behind it.

::qos line=20 load=0.5,0,2,25 buffer=1000 mode=fifo | One upload, one queue of one second. Then shorten the queue to 20 ms.

You can measure it without any tool: a ping of 12 ms on the empty line, 900 ms during an upload.
### Four ways to manage a queue
| Method | Acts | Suitable for |
|---|---|---|
| **Tail drop** | only when full; hits many connections at the same time | simple devices |
| **WRED** | discards at random, more often the fuller the queue | classes with a lot of TCP |
| **ECN** | marks instead of discarding, if both ends understand it | data centres, modern systems |
| **fq_codel, CAKE** | a queue per connection, and it measures the *waiting time* | small sites, home offices |

WRED does not belong in the voice class: voice does not slow down when something is lost, it only gets worse.
### Who does what on the path?
```
telephone -> access switch -> core -> WAN router ====== provider ====== WAN router -> ...
mark EF      check, trust     queue   shape + LLQ       its own classes   shape + LLQ
```

- **Access**: check and set the mark.
- **LAN**: voice into the priority queue. There is rarely congestion, but short bursts do occur.
- **WAN router**: shape to slightly below the contract, LLQ inside.
- **Provider**: compare *its* classes with yours. Often there are three, and everything above the limit in the top class is discarded.
- **Opposite side**: the same once more. Otherwise only one of the two hears the other clearly.
### More bandwidth or QoS?
If a line is full for hours every day, buy bandwidth. If it is full for seconds, QoS is right. Above about 70 % average load in the busy hour, order the next step; the delivery takes long enough.
@example 900 milliseconds
Five people work in an architect’s office with a 20 Mbit/s upload. Each time someone sends plans, all video conferences freeze. The provider sells them 40 Mbit/s: no change, only shorter. A student measures ping during an upload: 930 ms. They set the small router to 19 Mbit/s outgoing with CAKE. Ping during the upload: 21 ms. Costs: none. The faster tariff would not have been necessary.
@check
? Ping is 10 ms when the line is empty and 800 ms during an upload. What is the cause?
+ A queue that is much too long
- A defective cable :: It would also disturb when the line is empty.
- A long way to the destination :: The distance does not change during an upload.
- A name server that is too slow :: Ping to an address does not need it.
= Bufferbloat: nothing is lost, everything waits.
? Why does WRED not belong in the voice class?
+ Voice does not slow down after a loss
- Voice packets are too small for it :: The size plays no part.
- WRED works only on the LAN :: It is used on WAN lines above all.
- The marking would be lost :: It is not changed.
= Early discarding only makes sense if the sender reacts.
? You hear the others clearly, but they hear you with gaps. Where do you look?
+ At the outgoing queue on your side
- At the outgoing queue on their side :: This direction works.
- At their headset :: Their sound arrives properly with you.
- At the signalling (SIP) :: The call was set up.
= QoS works per direction, and only where sending takes place.
? A line has been 95 % full from 8 to 17 for weeks. What helps?
+ More bandwidth
- More classes :: They only distribute the shortage more finely.
- A longer queue :: Everyone would just wait longer.
- Strict priority for all :: Then nobody has priority.
= QoS is for moments, not for a permanent shortage.
@practice Shorten the queue | qos line=20 load=0.5,0,2,25 buffer=1000 mode=fifo
An upload fills the line. Watch the delay of voice.
? How long does voice wait on average at the beginning?
+ More than 900 ms
- About 100 ms :: Look at the queue length.
- Under 5 ms :: This is how it would be with a priority queue.
= The whole queue has to leave first.
? Set the queue to 20 ms. What does voice gain, and what not?
+ Short delay, but still some loss
- No loss, but the same delay :: It is the other way round.
- Both problems are solved :: Look at the loss.
= These senders do not slow down. Real TCP would give way, but voice needs a place of its own as well.
? Which setting removes both?
+ Voice first, with a limit
- One queue with 5 ms :: A little voice would still be lost.
- One queue with 1,000 ms :: This was the starting point.
= Short queues and classes complement each other.

== challenge | Challenge: three routers, three counters | 13
@text
Three branches complain about bad calls. Each has a contract for 50 Mbit/s and a cable of 1 Gbit/s to the provider. Output of `show policy-map interface` after a bad hour:

```
A   no shaping
    class VOICE    packets 812,400   drops 0
    class default  packets 9,104,220 drops 0          queue depth 0

B   shape average 49 Mbit/s
    class VOICE    packets 0         drops 0
    class default  packets 8,770,310 drops 210,400    queue depth 412

C   shape average 49 Mbit/s
    class VOICE    priority 5 Mbit/s   offered 6.4 Mbit/s   packets 1,102,000  drops 241,000
    class default  packets 7,950,000 drops 88,000     queue depth 120
```
@quiz
?match What is wrong?
+ A -> No queue forms on the router, the provider discards
+ B -> Voice arrives without its mark
+ C -> More calls than the class allows
= 0 drops, 0 packets, and drops in voice: three counters, three causes.
? What is missing at A?
+ shape average 49000000
- police 50000000 :: Then your own router would discard blindly.
- priority 50 percent :: A priority without a queue has no effect.
- set dscp default :: This erases the marks.
= The queue must form where the classes are.
? Where do you continue to search at B?
+ Between the telephone and the router
- At the provider :: The router already sees no marks.
- At the shaping :: It works, as the drops in “default” show.
- At the opposite side :: This concerns the outgoing direction here.
= Capture at several points: where does 46 become 0?
?input How many G.711 calls (80 kbit/s) fit into the voice class of C?
+ 62
= 5,000 / 80 = 62.5. 80 calls were made.
? What is a good solution for C? Choose all that apply.
+ Limit the number of calls
+ Enlarge the class to 7 Mbit/s
+ Use a codec that needs less
- Put voice into the class “default”
= 7 of 50 Mbit/s are still far below a third.

%% mpls | MPLS | Forwarding by label.
== labels-lsp | Labels and label-switched paths | 13
@goals
- Follow push, swap and pop
- Explain what core routers no longer need to know
- Name how labels are distributed
@terms
- LSP: Label-Switched Path, path through the MPLS network
- PE: Provider Edge, router at the edge, knows customers
- P: Provider router in the core, only knows labels
- CE: Customer Edge, router of the customer
- FEC: Forwarding Equivalence Class, packets treated in the same way
@theory
### The parcel with a sticker
In a normal IP network, *every* router searches for the longest matching prefix. With MPLS, only the **first** router (PE) looks at the IP address. It sticks a number on it. All the others read only the number and exchange it.

::header name=mpls | The label sits between Ethernet and IP: “layer 2.5”.

```
CE1 ── PE1 ───── P1 ───── P2 ───── PE2 ── CE2
IP      push 17   swap 17→42  pop      IP
        [17|IP]   [42|IP]     [IP]
```

- **Push**: put a label on (PE1)
- **Swap**: exchange (P1). 17 only has meaning on the link PE1–P1.
- **Pop**: remove. Usually by the *second to last* router (*penultimate hop popping*), to save PE2 a lookup.
### Why?
Speed was the original reason; today it no longer counts. What counts:

1. **The core knows no customer networks.** P routers only need routes to the PEs. A million customer routes do not concern them.
2. **VPNs**: customers with the same private addresses side by side.
3. **Control over paths**: traffic engineering, fast switchover (*fast reroute*, < 50 ms).
### Who distributes the labels?
| Protocol | Method |
|---|---|
| **LDP** | each router tells its neighbours a label for each internal route; follows the OSPF/IS-IS path |
| **RSVP-TE** | reserves an explicitly specified path |
| **BGP** | distributes labels for VPN routes |
| **Segment Routing** | labels stand for nodes; the first router writes the path as a list. Without LDP and RSVP. The modern way. |

### Label stack
Several labels one on top of another: the **outer** leads through the core to the PE, the **inner** says which customer VPN. The S bit marks the bottom one.
@example What the core does not know
A provider with 4,000 corporate customers changes its core routers. The new ones have a small routing table: 400 entries. “That can’t be enough, we have 900,000 routes!” It is: the core only knows the 400 PEs. The 900,000 are only on the PEs, and there only those of their own customers. Without MPLS, each core router would have had to know all of them.
@check
? What does a P router look at when forwarding?
+ The outer label
- The destination IP address of the customer :: It does not know this network.
- The customer’s MAC address :: It was left behind at the PE.
- The TCP port :: Routers do not need it.
= No IP lookup in the core.
? What does “swap” mean?
+ The incoming label is replaced by the one the next router expects
- Two packets change places, so that the more important one leaves first :: This is the task of a queue.
- The IP address is translated :: This is NAT.
- The label is removed :: This is called pop.
= Labels are only valid link by link.
? Which router pushes the first label?
+ The PE at the entrance
- The CE of the customer :: It sends ordinary IP.
- Every P router :: These exchange labels.
- The recipient :: It receives ordinary IP.
= At the edge.
@practice Read the labels on the way | seq id=mpls
Play the sequence with both settings.
? P2 removes the outer label. What does PE2 still receive?
+ The inner label 301 and the IP packet
- Only the IP packet :: Then PE2 would not know which customer it belongs to.
- Both labels, 42 and 301 :: 42 was removed by P2.
= The label for the customer remains until the end.
? What does P1 need to know about the network 10.6.0.0?
+ Nothing
- The next hop :: It exchanges 17 for 42 without looking at the address.
- The name of the customer :: Only PE1 and PE2 know it.
= This is why the core can stay small.

== label-operations | Labels in operation and their faults | 13
@goals
- Read the 32 bits of a label entry
- Explain why a label can be missing although the route exists
- Calculate the MTU of the core
@terms
- LDP: Label Distribution Protocol, hands out labels to neighbours
- LFIB: table of labels: in, out, next hop
- LSP ping: test that really uses the label path
@theory
### 32 bits per label
```
|        label: 20 bits        | TC: 3 | S: 1 | TTL: 8 |
```

- **Label**: 0 to 15 are reserved. 3 means “remove, do not exchange” (*implicit null*).
- **TC**: class for QoS, as DSCP does not fit.
- **S**: 1 for the lowest label.
- **TTL**: as with IP, so that nothing circles for ever.

::seq id=mpls | Follow both labels from PE1 to PE2.
### First the route, then the label
**LDP** finds its neighbours by multicast on UDP 646 and then opens a TCP connection. Each router says: “If you want to go to 10.255.0.4, give me label 42.” Which neighbour is *used* is decided by OSPF or IS-IS. So you need both, on every link:

| OSPF | LDP | Result |
|---|---|---|
| up | up | good |
| up | **missing** | ordinary ping works, customers’ VPNs are dead |
| down | up | the path is not used |

The second line is the classic: after an extension, somebody forgot `mpls ip` on one interface. The remedy is called **LDP–IGP synchronisation**: OSPF advertises the link with the highest cost until LDP is ready.
### Four bytes each
A customer packet of 1,500 bytes with two labels becomes 1,508. With fast reroute or a path as a list, more are added. So set the MTU in the core to at least 1,600, usually 9,000 or more. Otherwise you see the well-known picture: ping works, large transfers hang.
### Testing the path that customers use
An ordinary ping in the core uses IP, not labels. It proves little. Instead:

- `ping mpls ipv4 10.255.0.4/32`: goes through the label path and ends at the first gap.
- `show mpls forwarding-table`: is “No Label” anywhere where a number should be?
- `ping vrf GREEN 10.6.0.1`: the view of the customer.
@example All green, all customers down
On Sunday night a provider takes a new core link into operation. OSPF comes up, cost 10, and all traffic moves to it. The monitoring pings all routers: green. At 7:00 the first customers call: no site can reach any other. One line is missing: `mpls ip` on the new interface. For 40 minutes, everyone looks at the customers’ configurations, since “the core is fine”. Since then, the monitoring uses LSP ping between all PEs, and LDP–IGP synchronisation is in the template.
@check
? OSPF is up on a new core link, LDP is not. What do you notice?
+ Ping between core routers works, customers’ VPNs do not
- The VPNs work, but ping between the core routers does not :: It is the other way round.
- The link is not used by anyone :: OSPF directs all traffic there.
- Everything works, just a little slower :: The inner label can no longer be delivered.
= Without an outer label, the next router sees an inner label it does not know.
?input A 1,500-byte packet gets two labels. How large is it then?
+ 1508
+ 1,508
= 4 bytes per label.
? Which test uses the same path as the customers’ traffic?
+ ping mpls
- ping to the loopback :: It uses ordinary IP.
- show ip route :: This is a table, not a test.
- ping to the next router :: It tests only one link.
= Test what is sold.
? Why does a provider’s core have a large MTU?
+ Labels make full customer packets longer
- Large packets are encrypted faster :: Nothing is encrypted here.
- OSPF requires it :: It only has to be the same on both sides.
- The TTL would otherwise run out :: It counts routers, not bytes.
= 1,500 should arrive at the customer as 1,500.

== challenge | Challenge: the night of the new link | 11
@text
Four core routers in a chain: PE1 – P1 – P2 – PE2. At 02:00 a direct link P1–PE2 was added. Since then, customer BLUE has been offline. Extract:

```
P1# show ip route 10.255.0.4            via 10.0.14.4, gi0/3   (new link)
P1# show mpls ldp neighbor              PE1 oper, P2 oper
P1# show mpls forwarding-table 10.255.0.4
    Local   Outgoing    Prefix           Interface
    17      No Label    10.255.0.4/32    gi0/3
PE1# ping 10.255.0.4                    !!!!!
PE1# ping mpls ipv4 10.255.0.4/32       BBBBB   (at P1)
```
@quiz
? What is missing?
+ LDP between P1 and PE2
- A route to PE2 :: It is there and leads over the new link.
- The VRF of customer BLUE on P1 :: P routers know no customers.
- A higher MTU on gi0/3 :: Then small packets would get through.
= PE2 is missing in the list of neighbours.
? Why does the ordinary ping work nevertheless?
+ P1 removes the label and sends pure IP, which PE2 knows
- It takes the old path via P2 :: The route points to gi0/3.
- Ping does not need a route :: Every packet does.
- PE1 answers itself :: The address belongs to PE2.
= The destination is PE2 itself. A customer packet would have needed the label.
? What is the fastest repair?
+ Switch on MPLS on the new link, on both sides
- Restart PE1 :: It works properly.
- Ask customer BLUE for its configuration :: The fault is in the core.
- Set a static route on PE2 :: Routes are not missing.
= Or, if you may not change anything: raise the cost of the link, so that OSPF avoids it.
? What prevents this next time?
+ LDP–IGP synchronisation
- A second ping in the monitoring :: It would also be green.
- A longer maintenance window :: The fault would remain unnoticed for longer.
- Static labels everywhere :: Then you maintain them by hand.
= A link only becomes attractive once it can carry labels.

%% mpls-vpn | MPLS Services and Segment Routing | Many customers, one core.
== mpls/l3vpn-te | Layer 3 VPNs and traffic engineering | 14
@goals
- Explain route distinguishers and route targets
- Follow a customer route from site to site
- Move traffic away from a congested link
@terms
- VRF: Virtual Routing and Forwarding, separate routing table per customer
- RD: Route Distinguisher, makes identical prefixes unique
- RT: Route Target, says which VRF imports a route
- MP-BGP: BGP extension that carries VPN routes
@theory
### Two customers, one address
Customer RED and customer BLUE both use 10.1.0.0/24. On the PE, each has its own **VRF**, i.e. its own routing table. But MP-BGP transports the routes of *all* customers in one session to the other PEs. So how do you keep them apart?

- **RD** (e.g. 65000:1) is placed in front of the prefix: `65000:1:10.1.0.0/24` ≠ `65000:2:10.1.0.0/24`. Its only purpose: *uniqueness*.
- **RT** is a label attached to the route: “for RED”. VRFs with *import RED* accept it. Its purpose: *membership*.

```
vrf RED
 rd 65000:1
 route-target export 65000:100
 route-target import 65000:100
```

Because RTs are freely combinable, more than “all with all” is possible: *hub and spoke* (branches export “spoke”, only the head office imports “spoke”), or a shared service that several customers import.
### A packet from CE1 to CE2
1. CE1 → PE1: normal IP. The port belongs to VRF RED.
2. PE1 looks in VRF RED: destination behind PE2, VPN label **301** (learned by MP-BGP), PE2 reachable with transport label **17**.
3. Packet: `[17][301][IP]`
4. Core: swap 17→42, pop: `[301][IP]`
5. PE2: 301 = VRF RED, interface to CE2. Pop. → normal IP.

The customer does not notice any of this: they see *one* router between their sites. **Not encrypted!** The separation is logical. If you do not trust the provider, encrypt on top.
### Traffic engineering
OSPF always selects the shortest path, even if it is full, and next to it a longer one is empty. TE paths can be specified: “from PE1 to PE4 via P3, 2 Gbit/s”. Today mostly with **segment routing**: PE1 writes `[P3][PE4]` as a list of labels; no intermediate router has to store a state.
@example The wrong import
A provider sets up a new customer and copies a configuration. The import RT belongs to another customer. At night, the monitoring system of customer A reports “unknown networks 10.77.0.0/16 in the routing table”: the network of customer B, a hospital. No data had flowed because the way back was missing. Since then, RTs are generated from a database, never typed.
@check
? Two customers use 10.1.0.0/24. What makes their routes distinguishable in MP-BGP?
+ The route distinguisher
- The route target :: It decides who imports.
- The TTL :: It counts routers.
- The transport label :: It leads to the PE.
= RD = unique, RT = membership.
? What determines whether a VRF accepts a route?
+ Its import route targets
- The RD alone :: It only makes the route unique.
- The MAC address of the CE :: It plays no part in BGP.
- The MTU of the link :: It concerns packets, not routes.
= Import/export policy.
? Is an MPLS VPN encrypted?
+ No, only logically separated
- Yes, always with AES :: There is no encryption anywhere in it.
- Yes, by the labels :: They can be read by anyone.
- Only within the core :: Not there either.
= Encrypt in addition if necessary.

== segment-routing | Layer 2 services and segment routing | 13
@goals
- Choose between layer 2 and layer 3 service
- Read a path as a list of segments
- Explain what becomes simpler with segment routing
@terms
- Pseudowire: layer 2 connection through the MPLS network, like a long cable
- Node SID: number of a router that is valid in the whole network
- TI-LFA: backup path that is calculated in advance
@theory
### What does the provider sell?
| Service | The customer sees | Routing by | Suitable for |
|---|---|---|---|
| **L3VPN** | one router | the provider | many sites, little staff |
| **Pseudowire (E-Line)** | one cable | the customer | two sites, own protocols |
| **VPLS or EVPN (E-LAN)** | one switch | the customer | data centres, a few sites |

“One switch” sounds tempting. But a loop at one site then reaches all the others. Connect layer 2 services to **routers** where you can.
### The path is written on the packet
With **segment routing**, each router gets a fixed number, and OSPF or IS-IS distributes it along with the routes. LDP and RSVP are no longer necessary.

```
range of labels 16000–23999        PE1 = 16001   P3 = 16003   PE4 = 16004

shortest path to PE4:    [16004] IP
deliberately via P3:     [16003] [16004] IP
```

The first router decides. All the others need not remember anything about this path. With RSVP, each router on the way had to store a state for each path; with 200 PEs, there were tens of thousands.

The label 16004 remains *the same* across the whole network. This makes troubleshooting easier: you recognise the destination in every capture.
### Switching over in 50 ms
With **TI-LFA**, each router calculates in advance for each destination: “If this link fails, I push these labels.” It does not wait for OSPF. The users hear a click, no more.
### And without MPLS?
**SRv6** uses IPv6 addresses as segments, without labels. It fits where IPv6 already runs everywhere, and costs 16 bytes per segment instead of 4; compressed forms reduce this. For a company with a dozen sites, none of this is necessary. It is enough to understand what the provider does.
@example One cable too good
Two factories 200 km apart order a pseudowire, “a long cable”. On both sides it is plugged into the core switch, as this is the simplest. For two years all is well. Then an apprentice connects a small switch twice in factory 1. Spanning Tree had been switched off for the connection, since it “belonged to the provider”. The broadcast storm fills the 1 Gbit/s to factory 2 and stops production there as well. Since then there is a router at each end. The cable is the same.
@check
? Two companies want to run their own OSPF between two sites. Which service do they order?
+ A pseudowire
- An L3VPN :: There the provider takes part in the routing.
- A public IPv4 address :: This is no connection between sites.
- A faster internet line :: It transports no OSPF multicast.
= To the routers it looks like a cable.
? A packet carries [16003] [16004]. What does this mean?
+ First to router 3, then to router 4
- Two customers share the packet :: The numbers stand for routers.
- The packet may pass at most two routers :: The TTL is responsible for this.
- It is sent twice :: There is one packet with a list.
= The list is processed from the outside to the inside.
? What does a router in the core have to store for a path with segment routing?
+ Nothing about this path
- One state per path and customer :: This is what RSVP needed per path.
- The address of every customer :: Only the PEs know these.
- A copy of the packet :: It forwards and forgets.
= The path is on the packet.
? Why do you connect an E-LAN service to routers rather than to switches?
+ So that a loop stays at its own site
- Because switches have no fibre ports :: Most of them do.
- Because the provider forbids switches :: It usually does not care.
- So that the line becomes faster :: The speed stays the same.
= A router ends the broadcast domain.

== challenge | Challenge: a customer packet through the core | 13
@text
Site Lyon of customer GREEN (10.5.0.0/16) → Oslo (10.6.0.0/16). Tables:

```
PE1  VRF GREEN: 10.6.0.0/16 → next hop PE4, VPN label 512
     to PE4: push 23, out to P1
P1   in 23 → swap 88, out to P2        in 24 → swap 90, out to P3
P2   in 88 → swap 31, out to P4
P3   in 90 → swap 35, out to P4
P4   in 31 → pop, out to PE4           in 35 → pop, out to PE4
PE4  512 → VRF GREEN, out to CE-Oslo   513 → VRF RED, out to CE-Red
```
@quiz
? Which label stack leaves PE1 (outer first)?
+ 23, 512
- 512, 23 :: Then P1 would see the customer’s label first.
- 23 :: The label for the customer is missing.
- 88, 512 :: This is the stack one link further on.
= Transport outside, VPN inside.
? What does the stack between P1 and P2 look like?
+ 88, 512
- 23, 512 :: P1 has already exchanged 23.
- 88 :: The inner one remains.
- 31, 512 :: This is between P2 and P4.
= Only the outer label is exchanged.
? What arrives at PE4?
+ Only 512, then IP
- 31, 512 :: P4 has removed 31.
- Pure IP :: Then PE4 would not know the customer.
- 23 :: This label was only valid up to P1.
= P4 has removed the outer one (penultimate hop popping).
? Which of these routers knows the network 10.6.0.0/16?
+ PE1 and PE4
- All of them :: The core does not need it.
- P1 to P4 :: Precisely these do not.
- None of them :: PE1 has it in VRF GREEN.
= The core only knows labels.
? The link P1–P2 is congested. How can PE1 guide the packet via P3 with the existing tables?
+ Push 24 instead of 23
- Push 513 instead of 512 :: This changes the customer, not the path.
- Increase the TTL :: It does not select a path.
- Swap the IP address :: The core does not look at it.
= 24 → 90 → 35 → pop → PE4. That is traffic engineering.
? By mistake, the packet is sent with 513 inside. What happens?
+ It lands with customer RED
- It is dropped by P1 :: P1 does not look at the inner label.
- Nothing changes :: 513 belongs to another VRF.
- PE1 receives it back :: Nobody sends it back.
= The inner label decides on the customer. Hence the care taken with VPN labels and RTs.

%% sd-wan | SD-WAN | Many lines, one policy.
== overlay-selection | Overlay, underlay and path selection | 13
@goals
- Separate transport from policy
- Define measurable criteria for path selection
- Recognise what SD-WAN cannot do
@terms
- Underlay: the actual lines (Internet, LTE, MPLS)
- Overlay: encrypted tunnels across all of them
- Orchestrator: central management for configuration and policy
- Direct Internet Access: branch goes to the cloud directly, not by way of the head office
@theory
### The idea
Before: one expensive MPLS line per site, plus an Internet line that stands idle as a backup. Switching over by routing: *line dead → the other one*. A line that is alive but loses 5 % counts as fine.

SD-WAN: **all** lines are active, with encrypted tunnels across all of them. The edge devices permanently measure each tunnel: **loss, delay, jitter**. A central policy says in terms of *applications* what goes where.

```
        Policy: “Voice: < 150 ms, < 1 % loss, prefer fibre”
              │  orchestrator
   Site A ═══╪═══ fibre    12 ms  0.0 %  ═══╪══ Site B
          ═══╪═══ cable    21 ms  0.3 %  ═══╪══
          ═══╪═══ LTE      45 ms  1.2 %  ═══╪══
```

### What belongs in a policy
1. **Recognise** the application (address, port, SNI, DNS name)
2. **Limits**: “loss < 1 %, delay < 150 ms, jitter < 30 ms”
3. **Order** of the lines
4. What happens if *none* meets the limits? (the best available one)
5. **Return**: only after 5 minutes of stability, otherwise it swings to and fro

For voice, some send every packet *twice* over two lines, or add error correction (FEC): costs bandwidth, hides loss.
### Zero-touch
The device is delivered directly to the branch, someone plugs in power and network, it reports to the orchestrator and fetches its configuration. Prerequisite: its serial number has been registered, and the certificate is right.
### What it cannot do
It does not improve a bad line. If both lines lie in the same duct, an excavator still cuts both. It makes you dependent on *one* manufacturer (the systems are not compatible with each other) and on the orchestrator. And “direct to the Internet” in every branch means: security in every branch.
@example 4 % loss
In a chain of shops, card payments hang several times a week. The MPLS line “is up”. The new edge devices show it: evenings, 4 % loss for 20–40 minutes. Before, nobody had measured it, since the routing protocol only knows *up* and *down*. With the limit “loss > 2 % for 10 s → other line”, the customers no longer notice anything. The provider received the curves and repaired its splice.
@check
? What is the main difference from classic switchover by routing?
+ The quality of each line is measured and decided per application
- There is only one line, which is duplicated by software :: All the lines are used.
- It works without the Internet :: The tunnels run over it.
- Packets are no longer encrypted :: They always are.
= Not only “up or down”.
? Why does a policy need a waiting time before switching back?
+ Otherwise traffic jumps to and fro with an unstable line
- To save power, as the second line can be switched off meanwhile :: It remains switched on.
- Because TCP requires it :: TCP knows nothing about the lines.
- So that the orchestrator can rest :: The devices decide by themselves.
= Hysteresis.
? Two lines run in the same cable duct. What does SD-WAN not protect against?
+ A single digger cutting both
- Loss on one line :: It changes to the other.
- High jitter on one line :: This is measured.
- Congestion on one line :: This is noticed as well.
= Physical diversity remains necessary.

== migration-mpls | Migrating from MPLS | 11
@goals
- Plan a step-by-step change
- Take dependencies and costs into account
- Define a way back
@terms
- Hybrid WAN: MPLS and Internet in parallel
- Hub: central site through which old and new networks are connected
- SLA: Service Level Agreement, contractually guaranteed values
@theory
### Do the sums honestly
MPLS costs 600 € per month for 50 Mbit/s, fibre Internet 80 € for 500. Looks simple. Include as well: licences for the devices (often annual!), a second line per site, security functions in the branch, staff training, and the missing guarantee: the Internet has *no* SLA between your sites. Often a mixture remains: MPLS for a few critical sites.
### Step by step
1. **Inventory**: sites, lines, contract ends (!), applications with their needs, special cases (fax, alarm systems, card terminals).
2. **Hub first**: install the new system at the head office, *beside* the MPLS router. There, the routes of both worlds are exchanged. This way, migrated and unmigrated sites can reach each other.
3. **Pilot**: two small sites, one difficult one. Four weeks, including the end of the month.
4. **Waves** of 5–10 sites. In each: MPLS remains connected, but with a lower preference = instant way back.
5. **Terminate MPLS**: only after everything has been running for a month. Notice periods are often 3–12 months!
### Traps
- **Loops** between old and new routing: a site is reachable by both ways, and the route is handed back and forth. Mark routes (*tags*) and never re-import your own.
- **MTU**: tunnels everywhere. MSS clamping from the beginning.
- **Fixed addresses**: partners have permitted the public address of the head office; with *direct Internet* a branch arrives with a different one.
- **Voice** over Internet without a guarantee: measure in the pilot, not after the 40th site.
### When is it a success?
Define it *beforehand*: availability ≥ before, voice quality ≥ before, tickets per site ≤ before, costs. Otherwise the loudest opinion decides.
@example The forgotten lift
Site 14 is migrated, everything is running, MPLS is terminated. Three weeks later, a technician stands in the lift: the emergency call does not work. It was connected to the old router, to a port called “misc”. Since then, a walk through the building with a list has been part of the inventory: alarm system, lift, heating, card reader, time clock. In 40 sites they found 23 such devices.
@check
? Which site is converted first?
+ The hub at the head office, beside the existing MPLS
- The most distant branch, as the least can go wrong there :: Without a hub it reaches nobody.
- All at the same time :: Then there is no way back.
- The one with the most problems :: New technology and old problems do not mix.
= It connects the two worlds.
? How do you keep a quick way back during the migration?
+ Leave MPLS connected with a lower preference
- Terminate it immediately, so that no double costs arise :: Then the way back is gone.
- Take a screenshot of the configuration :: It does not transport packets.
- Swap the devices back by post :: This takes days.
= Costs a few months of rent, saves the operation.
? Which costs are often forgotten? Choose two.
+ Annual licences of the devices
+ Security functions in every branch with direct Internet access
- The electricity for the MPLS cloud
- MAC addresses
= The price per Mbit/s is only a part.

== challenge | Challenge: a policy for two lines | 14
@text
Branch with two lines; values measured during the working day:

```
             bandwidth     delay    jitter   loss    monthly volume
fibre        100/20         14 ms    2 ms    0.1 %   unlimited
LTE           60/15         48 ms   18 ms    0.6 %   100 GB, then expensive
```

Applications: **voice** (15 calls, 1.2 Mbit/s), **backup** (150 GB per month, at night), **web/cloud**. From 18:00 to 19:00, fibre regularly has 3 % loss.
@quiz
?match Assign the policy to each application.
+ Voice -> Fibre, switch to LTE as soon as loss > 1 % or jitter > 30 ms
+ Backup -> Fibre only, wait in case of failure
+ Web/cloud -> Fibre, LTE only if fibre fails completely
= Voice moves because of quality, web because of failure, backup never, because of the volume.
? Between 18:00 and 19:00, what happens to voice?
+ It moves to LTE, which with 48 ms and 0.6 % is within the limits
- It stays on fibre, since this line has the lower delay of the two :: With 3 % loss, that no longer helps.
- It is switched off :: It is the most important class.
- It is sent as a backup :: Two classes are not mixed.
= 3 % loss exceeds the limit.
? Why must the backup not move to LTE?
+ 150 GB would exceed the volume and cause costs
- LTE is too slow for any backup at night :: 15 Mbit/s would be enough.
- It would be unencrypted :: The tunnel runs over LTE too.
- LTE does not work at night :: It does.
= Policy = quality *and* costs.
? How much LTE volume does voice use in one hour, both directions of 1.2 Mbit/s each?
+ About 1.1 GB
- About 11 GB :: Check bits and bytes.
- About 0.1 GB :: Check the number of seconds.
- About 100 GB :: This would be the whole month.
= 2.4 Mbit/s × 3,600 s / 8 = 1,080 MB.
? Which return rule is sensible?
+ Back to fibre after 5 minutes below the limits
- Immediately at the first good packet :: One good packet proves nothing.
- Never again, as the line has proved unreliable :: LTE has a volume limit.
- Only by a manual change :: Every evening at seven?
= Prevents to-and-fro.
? What does the policy not solve, and should therefore be reported?
+ The nightly recurring loss on the fibre line: fault report with measurements to the provider
- The delay of LTE, which at 48 ms is clearly higher than that of the fibre line in normal operation :: This is normal for LTE.
- The number of calls :: They fit easily.
- The colour of the edge device :: It does not influence anything.
= Bypassing is not repairing.

%% vxlan-evpn | VXLAN and EVPN | Layer 2 across layer 3.
== vxlan | VXLAN encapsulation | 13
@goals
- Explain what 24 bits change
- Dissect a VXLAN packet
- Calculate the necessary MTU
@terms
- VXLAN: Virtual Extensible LAN, Ethernet frames in UDP
- VNI: VXLAN Network Identifier, 24-bit number of the segment
- VTEP: VXLAN Tunnel Endpoint, packs and unpacks
- Underlay: routed network beneath
@theory
### Three limits of VLANs
1. **4,094** numbers. A cloud provider with 5,000 customers has a problem.
2. **Spanning Tree** blocks half of the links.
3. A VLAN over many racks = *one* large failure domain.

But virtual machines want to move from rack to rack and keep their address. So layer 2 is needed, though without its disadvantages.
### Ethernet in UDP
```
[outer Ethernet][outer IP][UDP 4789][VXLAN: VNI][original Ethernet frame]
      14           20         8          8              up to 1,518
```
::header name=vxlan | 24 bits for the VNI: more than 16 million segments.

The **VTEP** (leaf switch or hypervisor) receives a frame from the VM, looks up behind which other VTEP the destination MAC is located, and sends the package there as a normal IP packet. The network in between (*underlay*) **routes**: all links are used, no Spanning Tree.

The UDP *source port* is calculated from the inner packet: different connections thus take different paths (ECMP).
### MTU
Overhead 14 + 20 + 8 + 8 = **50 bytes** (IPv4, without outer VLAN tag). For a VM with 1,500, the underlay needs an IP MTU of at least **1,550**. In practice: *9,216 everywhere in the underlay* and the subject is closed. Forgotten? Ping works, large packets disappear: the VTEP usually must not fragment.
### Assignment
```
VLAN 10 (local on the leaf)  ↔  VNI 10010
```

The VLAN number only has meaning on the individual switch. Another leaf may use VLAN 77 ↔ VNI 10010. It is the same segment.
@example Small VMs, large silence
After introducing VXLAN, everything works in the test: ping, SSH, small websites. On the first working day the databases hang. The underlay had remained at 1,500 on *one* of 24 links, after a card had been replaced. Only connections that ECMP put on this link were affected: “sporadic”. Since then, a script pings all pairs of VTEPs with 9,000 bytes and DF every night.
@check
? How many segments does the VNI permit, compared with 4,094 VLANs?
+ About 16.7 million
- 65,536 :: This would be 16 bits.
- 8,190 :: This would be 13 bits.
- Unlimited :: Every field has an end.
= 2²⁴.
?input What IP MTU does the underlay need at least for inner packets of 1,500 bytes (IPv4)?
+ 1550
= Inner Ethernet 14 + VXLAN 8 + UDP 8 + IP 20.
? Why can VXLAN use all links in the underlay at the same time?
+ Because the underlay routes and ECMP distributes the traffic
- Because Spanning Tree is faster with VXLAN than with VLANs :: There is none in the underlay.
- Because UDP needs no links :: It does, like everything else.
- Because the VNI chooses the link :: The hash of addresses and ports does.
= Routing instead of blocking.

== evpn | EVPN as the control plane | 13
@goals
- Compare EVPN with flood and learn
- Explain the most important route types
- Describe the distributed gateway
@terms
- EVPN: Ethernet VPN, BGP distributes MAC and IP addresses
- Flood and learn: finding addresses by broadcasting
- ARP suppression: leaf answers ARP itself
- Anycast gateway: every leaf has the same gateway address
@theory
### How does a VTEP know where a MAC is?
**Flood and learn**: unknown → send to all VTEPs (by multicast or individually), learn from the answer. Works, but brings back the old broadcast world across the entire fabric.

**EVPN**: the leaf learns the MAC on its port and *tells* it to all others by **BGP**: “MAC 02:…:0A, IP 10.1.10.5, VNI 10010 is with me (VTEP 10.255.0.3)”. The others know it *before* the first packet arrives.

| | Flood and learn | EVPN |
|---|---|---|
| Learning | by data traffic | by BGP |
| ARP | floods everywhere | the leaf answers itself |
| Moving a VM | wait or learn wrongly | new announcement with a sequence number, immediately |
| Foreign VTEP | is accepted | only known BGP neighbours |
| Server on two leaves | proprietary | *multihoming* built in |

### Route types
- **Type 2**: MAC (+ IP) of a host
- **Type 3**: “I take part in this VNI”: list for broadcasts
- **Type 5**: IP prefix, for routing between segments and outwards
- **Types 1 and 4**: servers connected to several leaves
### Every leaf is the gateway
With classic design, traffic between two VLANs runs up to the central router and down again, even if both VMs are on the same leaf. **Distributed anycast gateway**: *every* leaf has 10.1.10.1 with the *same* MAC address. The VM moves, its gateway is already there. Routing takes place on the first leaf.

For several customers: a VRF per customer, with its own VNI for routing (*L3 VNI*). RD and RT are used as with MPLS VPNs.
@example The jumping VM
Flood-and-learn fabric: a VM moves from rack 2 to rack 9. For the next few minutes, half of the traffic goes to rack 2, until the old entries expire. Workaround: the VM sends a gratuitous ARP; sometimes it was lost. With EVPN, leaf 9 announces the MAC with a higher sequence number, and in under a second all 40 leaves have the new location. The workaround script was deleted.
@check
? How does a VTEP find out with EVPN where a MAC address is?
+ By a BGP announcement of the responsible leaf
- By flooding the first frame to all leaves :: This is the old method.
- From DNS :: It knows names, not MAC addresses.
- By Spanning Tree :: It knows paths, not hosts.
= Control plane instead of data traffic.
? What is the advantage of an anycast gateway on each leaf?
+ Routing takes place at the first switch, and a moved VM keeps its gateway
- Only one leaf in the whole fabric needs an address, which saves a lot of work :: Every leaf has it.
- ARP is no longer necessary for the VM :: The VM still asks, the leaf answers.
- The VNI becomes shorter :: It always has 24 bits.
= No detours.
? Which route type announces the MAC and IP of a host?
+ Type 2
- Type 3 :: Participation in a segment.
- Type 5 :: An IP network.
- Type 1 :: A server on several leaves.
= 3 = participation, 5 = prefix.
@practice Move a machine | seq id=evpn
Compare both ways of learning.
? By what do the other leaves recognise that the announcement of leaf 9 is the newer one?
+ By the higher sequence number
- By the higher leaf number :: 9 is only its name.
- By the shorter path :: Both are equally far away.
= Each move increases the number by one.
? Without EVPN: what is lost after the move?
+ Data sent to the old leaf
- The address of the machine :: It keeps it.
- The connection between the leaves :: The underlay is not affected.
= Until the others notice, they send to the wrong place.

== evpn-routes | Reading EVPN routes | 13
@goals
- Read route types 2, 3 and 5 in an output
- Find the missing announcement for a symptom
- Check underlay, overlay and host in this order
@terms
- Ingress replication: the leaf itself sends one copy of a broadcast to each other leaf
- L3 VNI: number of a customer’s routing table in the fabric
- Ethernet segment: one server connected to several leaves
@theory
### Three lines, three statements
```
leaf1# show bgp l2vpn evpn
[2]:[0]:[48]:[0200.0000.000a]:[32]:[10.1.10.5]   next hop 10.255.0.3   RT 65000:10010  65000:50001
[3]:[0]:[32]:[10.255.0.3]                        next hop 10.255.0.3   RT 65000:10010
[5]:[0]:[24]:[10.1.77.0]                         next hop 10.255.0.9   RT 65000:50001
```

| Type | Reads | Without it |
|---|---|---|
| **3** | “VTEP .3 takes part in segment 10010. Send broadcasts to me too.” | ARP does not arrive, no first contact |
| **2** | “This MAC with this IP is with me.” | unknown destination: flooding or silence |
| **5** | “This network can be reached through me.” | no way out of the fabric |

The **route target** decides who imports the line: 10010 for the segment, 50001 for the customer’s routing table (L3 VNI).
### From segment to segment
VM 10.1.10.5 on leaf 3 sends to 10.1.20.7 on leaf 1. Both leaves route:

1. Leaf 3 is the gateway. It routes from VNI 10010 into the customer’s table and sends with **VNI 50001** to leaf 1.
2. Leaf 1 routes from 50001 into VNI 10020 and delivers.

This is called *symmetric IRB*. The advantage: a leaf only needs the segments of its own servers, not all of them.
### One server, two leaves
For a server with two cables, both leaves announce the same **Ethernet segment** (types 1 and 4). One of them is elected to deliver broadcasts, otherwise they would arrive twice. If a cable fails, *one* withdrawal is enough for all MAC addresses behind it.
### Troubleshooting from bottom to top
1. **Underlay**: does leaf 1 reach the loopback of leaf 3, with 9,000 bytes and DF?
2. **BGP**: is the EVPN session established?
3. **Type 3**: does each leaf see the others in this segment?
4. **Type 2**: is the MAC there? With IP?
5. **Import**: do the route targets match? A route that is received but not imported is the favourite fault.
@example 10010 and 10100
A new leaf goes into operation. Its servers reach each other, but nobody else. Underlay: good. BGP: established, 2,400 routes received. The technician looks at the segment on the new leaf: `vni 10100`. On all others: `vni 10010`. The RT is derived from the VNI automatically, so the leaf happily announces into a segment that nobody else has. Two swapped digits; both sides consider themselves perfectly healthy.
@check
? Two VMs in the same segment on different leaves cannot even find each other by ARP. Which route do you look for first?
+ Type 3
- Type 5 :: It concerns networks outside the segment.
- Type 4 :: It concerns servers on several leaves.
- A default route :: Both are in the same segment.
= Without it, the broadcast does not reach the other leaf.
? A route of type 2 has been received, but the MAC is not in the table. What is the most likely cause?
+ The route target is not imported
- The server is switched off :: Then there would be no announcement.
- The MTU of the underlay is too small :: Then large packets would be missing, not entries.
- BGP is not established :: The route has been received.
= Received is not accepted.
? What is the L3 VNI for?
+ It carries routed traffic of a customer between leaves
- It replaces the VLAN number at the server :: The server knows nothing about it.
- It encrypts the traffic between the leaves of a fabric :: VXLAN does not encrypt.
- It marks broadcasts :: Type 3 takes care of these.
= One per customer, regardless of the number of segments.
?order In which order do you check?
+ Underlay: reachability and MTU
+ BGP session for EVPN
+ Type 3: participation in the segment
+ Type 2: the address of the host
= What is below has to work first.

== challenge | Challenge: one segment across two rows | 13
@text
Row A: leaf A1 (VTEP 10.255.0.1), A2 (.2). Row B: leaf B1 (.3), B2 (.4). Underlay routed, MTU 9,216 – except on the connection A–B, which runs over a rented Ethernet line with **MTU 1,500**. Segment “DB”: VNI 10020. On A1 it is VLAN 20, on B1 VLAN 220. VM1 (10.2.0.11) on A1, VM2 (10.2.0.12) on B1. VMs have an MTU of 1,500.
@quiz
? May the VLAN numbers be different on A1 and B1?
+ Yes, the VNI connects them; the VLAN is only locally significant
- No, they must be identical on all leaves that carry this segment :: Each leaf translates for itself.
- Only with Spanning Tree :: It has nothing to do with it.
- Only if they are above 200 :: The number does not matter.
= 20 ↔ 10020 ↔ 220.
? What does the outer IP header contain for a packet from VM1 to VM2?
+ 10.255.0.1 → 10.255.0.3
- 10.2.0.11 → 10.2.0.12 :: This is the inner header.
- 10.255.0.1 → 10.2.0.12 :: The underlay does not know the VM.
- 10.2.0.11 → 10.255.0.3 :: The VTEP is the sender, not the VM.
= VTEP to VTEP.
? Ping between VM1 and VM2 works, a database copy hangs. Why?
+ Full packets become 1,550 bytes and do not fit through the rented line
- The VNI is different on the two leaves, so large packets are sorted wrongly :: Then ping would not work either.
- The VLANs are different :: This is permitted.
- BGP is missing :: Then nobody would know where VM2 is.
= Small packets fit, large ones do not.
? What do you ask the provider for, ideally?
+ An MTU of at least 1,550, better 9,000
- Less delay on the rented line :: The copy does not hang because of this.
- A public address :: The line connects two private rows.
- Spanning Tree :: There is no loop here.
= If this is impossible: MTU of the VMs in this segment to 1,450.
? Which EVPN announcement tells A1 where VM2 is located?
+ A type 2 route from B1 with MAC, IP and VNI 10020
- A type 5 route from A2 with the network 10.2.0.0/24 :: It describes a network, not a host.
- An ARP broadcast through the rented line :: This is precisely what EVPN avoids.
- An OSPF route from VM2 :: A VM does not speak OSPF.
= Next hop 10.255.0.3.
? Is stretching the segment over a rented line a good idea at all?
+ Only if really necessary; otherwise separate subnets with routing, so that a fault stays in one row
- Yes, always: the larger a segment, the fewer gateways and addresses have to be administered centrally :: And the more falls with a single fault.
- No, VXLAN cannot do this :: Technically it works.
- Only with fewer than 10 VMs :: The number does not decide.
= Every stretched layer 2 segment enlarges the failure domain.

%% datacenter-fabrics | Data-Centre Fabrics | Leaf and spine.
== clos-ecmp | From three tiers to Clos | 13
@goals
- Explain why east–west traffic changed the design
- Predict paths with ECMP
- Assess the effect of failures
@terms
- North–south: traffic between the data centre and the outside
- East–west: traffic between servers
- Clos: network of several identical paths, described by Charles Clos in 1953
- ECMP: Equal-Cost Multipath, using paths of equal cost at the same time
@theory
### What used to be right
Access – distribution – core. Built for **north–south**: users outside, server inside. Spanning Tree blocked one of two uplinks; no matter, the traffic was small.

Today, one click in a shop generates hundreds of requests *between* servers: application, database, cache, storage. 70–80 % is **east–west**. In the tree, server A to server B in the neighbouring rack goes through the eye of the needle at the top.
### Leaf and spine
Two rules:

1. Every leaf is connected to **every** spine.
2. Leaves are not connected to each other, spines are not either. Servers only on leaves.

Consequence: from every server to every other one, it is the same distance: leaf – spine – leaf. With 4 spines there are 4 equally good paths, *all* active, because routing takes place (eBGP or OSPF/IS-IS), without Spanning Tree.

Need more? *More bandwidth* = another spine. *More servers* = another leaf. Nothing is replaced by something larger.
### ECMP
Which path? The switch calculates a **hash** from addresses and ports. All packets of *one* connection thus take the *same* path (no reordering). Consequences:

- A single large connection only ever uses **one** link. 4 × 100 Gbit/s ≠ 400 for one copy.
- With *few large* connections, the distribution is uneven: two “elephants” on the same link while others are empty.
- With many small ones, it evens out nicely.
### Failure
Of 4 spines, one fails: a quarter less capacity, *nothing* unreachable. With 2 spines: half. That is why four small ones are better than two large ones. If one leaf fails, its rack is gone, unless the servers are connected to two leaves.
@example Two or four
Company A: 2 spines, each with 60 % load. One fails: the other gets 120 %. Everything is “redundant”, and everything is slow. Company B: 4 spines, each with 60 %. One fails: the remaining three have 80 %. Nobody notices. The same total price. Redundancy means *enough remaining capacity*, not merely a second device.
@check
? How many switches does a packet pass between two servers on different leaves?
+ 3: leaf, spine, leaf
- 2: leaf, leaf :: Leaves are not connected to each other.
- 5: as in the three-tier network :: The Clos design removes two of them.
- It depends on the rack :: This is exactly what is avoided.
= Always the same: predictable delay.
? A server copies one large file with a single TCP connection. How many of four uplinks does it use?
+ One
- Four :: Then the packets would overtake each other.
- Two :: One connection has one hash.
- None :: The file has to leave the leaf.
= The hash is the same for all packets.
? One of four spines fails. What happens?
+ 25 % less capacity between the leaves, everything remains reachable
- One rack is offline until the spine has been replaced by a technician :: Each leaf is connected to all spines.
- Spanning Tree recalculates :: There is none between leaf and spine.
- Half of the servers fail :: No server is connected to a spine.
= Then the hash distributes over three.

== sizing | Sizing a fabric | 13
@goals
- Calculate leaves, spines and oversubscription
- Take growth and failure into account
- Judge where a ratio is acceptable
@terms
- Oversubscription: ratio of server bandwidth to uplink bandwidth
- Non-blocking: 1 : 1, all can send at full rate at the same time
- Pod: group of leaves and spines as a building block
- Super-spine: third level that connects pods
@theory
### Three questions
**1. How many leaves?** server ports / ports per leaf. For servers on *two* leaves: twice the ports, an even number.

**2. How many spines?** = uplinks per leaf (one to each).

**3. Is it enough?** 

```
oversubscription = (server ports × speed) / (uplinks × speed)
                 = (48 × 25) / (4 × 100) = 1,200 / 400 = 3 : 1
```
::fabric servers=400 speed=25 leaf=48 up=4 upspeed=100 spine=32 | Change the number of servers and uplinks. What limits growth?

| Ratio | Suitable for |
|---|---|
| 1 : 1 | storage, high-performance computing, AI training |
| 2 : 1 – 3 : 1 | general virtualisation, the usual target |
| 5 : 1 and more | office applications, test |

Measure before you pay for 1 : 1. Most servers send 5 % of the time.
### The limit is on the spine
Each leaf occupies *one* port on *each* spine. A spine with 32 ports → at most 32 leaves → 1,536 server ports. More: larger spines, or a third level (*super-spines*) that connects several **pods**. The first ports are also needed for: connections outwards (*border leaves*), firewalls, storage.
### Also calculate
- **Failure**: 3 : 1 with four spines becomes 4 : 1 if one fails. Still OK?
- **Optics**: every link has two transceivers. They often cost more than the switches!
- **Cables**: 50 leaves × 4 = 200 links. Up to 100 m multimode.
- **Growth**: reserve 25–30 % of the ports on the spine.
- **Power and heat**: a rack with 48 servers draws 15–30 kW.
@example The 33rd rack
A company grows nicely: a new leaf every month. With the 33rd the technician is standing in front of a full spine: 32 ports. New spines have to be delivered: 14 weeks. Meanwhile, servers stand in cartons. A single line in the monitoring, “free spine ports < 25 %”, would have been the order half a year earlier.
@check
?input A leaf has 48 × 25 Gbit/s to servers and 6 × 100 Gbit/s uplinks. What is x in the oversubscription x : 1?
+ 2
= 1,200 / 600.
? What limits the number of leaves in a two-tier fabric?
+ The number of ports per spine
- The number of VLANs :: With VXLAN it is no longer a limit.
- The length of the MAC table on the servers :: They know only their gateway and neighbours.
- The ports per leaf :: They limit the spines and servers.
= Each leaf needs one on each spine.
? For which application would you pay for 1 : 1?
+ A cluster for AI training with constant all-to-all traffic
- Office printers and telephones in a building with 300 workplaces :: They rarely send.
- A small intranet :: 3 : 1 is more than enough.
- DNS servers :: Their packets are tiny.
= Where everyone really sends at the same time.

== challenge | Challenge: a fabric for 1,200 servers | 16
@text
Requirement: 1,200 servers, each connected to **two** leaves with 25 Gbit/s. Leaf: 48 × 25 Gbit/s down. Uplinks 100 Gbit/s. Oversubscription at most 3 : 1. The failure of one spine may not push the ratio above 4 : 1. Growth to 1,500 servers within three years. Choose with the calculator.
@tool fabric servers=1200 dual=1 speed=25 leaf=48 up=2 upspeed=100 spine=32
@quiz
?input How many leaves are necessary for 1,200 servers?
+ 50
= 2,400 ports / 48.
?input How many uplinks per leaf (= spines) are necessary at least for 3 : 1?
+ 4
= 1,200 Gbit/s / 400 Gbit/s.
? Is the condition for the failure of one spine met with this number?
+ Yes, exactly 4 : 1
- No, 6 : 1 :: Then only two would be left.
- Yes, it stays at 3 : 1 :: One quarter of the uplinks is missing.
- No connection :: Three spines continue to work.
= 1,200 / 300.
? Which spine do you choose, with growth in mind?
+ 64 ports: sufficient for 1,536 servers
- 32 ports: sufficient for 32 leaves only :: 50 are needed already now.
- 128 ports are the minimum :: They would be generous, not necessary.
- It does not matter :: The ports decide how many leaves are possible.
= 1,500 servers need 63 leaves, rounded to pairs 64. Just enough.
? What would you point out with exactly 64 ports?
+ No port remains for border leaves and firewalls; plan larger spines or connect them to leaf pairs that are counted in
- Nothing, everything fits perfectly, and every free port that has been paid for without being used would only be a waste of money :: The way out of the fabric is missing.
- That Spanning Tree must be switched on :: The fabric routes.
- That the servers need new addresses :: The number of ports does not change any address.
= 1,500 servers occupy 64 of 64 ports. A good answer includes the limit of one’s own design.
?input How many links are there between leaves and spines at the beginning (1,200 servers, 4 spines)?
+ 200
= 50 × 4, i.e. 400 transceivers.

%% cloud-networking | Cloud Networking | Networks without cables.
== vpc | Virtual networks, gateways and security groups | 14
@goals
- Compare virtual networks with physical ones
- Find out why an instance is unreachable
- Distinguish security groups from network ACLs
@terms
- VPC / VNet: private virtual network in the cloud
- Security group: stateful filter directly on the instance
- Internet gateway: connection of the virtual network to the Internet
- Peering: direct connection of two virtual networks
@theory
### Familiar things, new names
| Physical | Cloud (AWS / Azure / Google) |
|---|---|
| Site with address range | VPC / VNet / VPC |
| VLAN + subnet | subnet (AWS: per availability zone; Google: per region) |
| Router | is there, invisible; you only edit **route tables** |
| Firewall per host | **security group** / NSG / firewall rule |
| Internet router | Internet gateway |
| NAT router | NAT gateway |
| Cable between two sites | peering, transit gateway |

What is **missing**: broadcast, multicast (generally), VLAN tags, ARP games. The provider’s software knows where every address is located. In each subnet, some addresses are reserved (AWS and Azure: 5).
### Public or private is a question of the route
A subnet is not “public” by its name, but because its route table contains `0.0.0.0/0 → Internet gateway`. A private one: `0.0.0.0/0 → NAT gateway` (only outwards) or none at all.
### “The instance does not answer”
Go through this in order:

1. **Route table** of the subnet: 0.0.0.0/0 → Internet gateway?
2. **Public address** assigned to the instance?
3. **Security group**: incoming on this port from *your* address?
4. **Network ACL** of the subnet: *both* directions, since stateless?
5. **Operating system**: service running? listening on 0.0.0.0? own firewall?
6. **You**: is your company blocking port 22 outgoing?

*Timeout* → 1–4. *Refused* → 5.
### Security group or network ACL
| | Security group | Network ACL |
|---|---|---|
| Applies to | instance | subnet |
| State | stateful | **stateless** |
| Rules | only “allow” | allow and deny, by number |
| Source | also *another group*! | addresses |

The strongest feature: “DB accepts 5432 from the group *app*.” No addresses, automatically right for every new server.
### Costs
Traffic **out** to the Internet costs money, often also between zones; NAT gateways charge per GB. Architecture is a question of price here.
@example 2,900 € for nothing
A bill rises from 400 to 3,300 € per month. The cause: a server in a private subnet fetches 60 TB of images from the provider’s object store every month, through the NAT gateway, which charges per GB. A *gateway endpoint* for the store (a line in the route table, free of charge) leads directly there. 20 minutes of work. No one had looked at traffic as a cost.
@check
? What makes a subnet in the cloud “public”?
+ A route 0.0.0.0/0 to the Internet gateway
- Its name
- A large prefix
- A security group
= The route table decides.
? A connection attempt to an instance ends in “refused”. Where do you look?
+ At the service in the operating system
- At the route table
- At the Internet gateway
- At the security group
= An answer came from the host. Security groups discard silently.
? How do you permit database access only to the application servers, however many there are?
+ Rule with the security group of the application servers as the source
- 0.0.0.0/0 on 5432
- One rule per address by hand
- A public address for the database
= Groups instead of addresses.

== hybrid | Peering and hybrid connections | 13
@goals
- Choose between VPN and a dedicated line
- Recognise the limits of peering
- Avoid and solve address overlaps
@terms
- Direct Connect / ExpressRoute / Interconnect: dedicated line to the cloud
- Transit gateway: central router for many virtual networks
- Private endpoint: provider service with a private address in your own network
@theory
### To the cloud
| | VPN over the Internet | Dedicated line |
|---|---|---|
| Set up in | hours | weeks to months |
| Bandwidth | ~1.25 Gbit/s per tunnel | 1–100 Gbit/s |
| Delay | fluctuating | constant |
| Costs | low | high; traffic out is cheaper |
| Encrypted | yes | **not by itself** |

Usual path: start with VPN, later a dedicated line, with the VPN remaining as a backup. In both cases: BGP exchanges the routes; always *two* tunnels, they end at different devices of the provider.
### Peering is not transitive
VPC A ↔ B and B ↔ C does **not** mean A ↔ C. Each pair needs its own peering: 10 networks = 45 connections. From about 5 networks: **transit gateway** as a hub. And both sides need *routes*: peering alone is a cable that nobody uses.
### Overlaps
Someone clicked “create” in the cloud and accepted the default 10.0.0.0/16. The office uses 10.0.0.0/16 as well. Then: no peering, no VPN with routing.

Solutions, best first:

1. **Prevent**: central address plan, own block for each cloud and region
2. **Readdress** the cloud side: new VPC, move. Often easier than thought, because servers there are created from code
3. **Private endpoint / Private Link**: publish *only one service*, not the network. Addresses do not matter
4. **NAT** in both directions: works, but logs, DNS and troubleshooting become difficult
### DNS across both worlds
Names of the cloud must be resolvable in the office and vice versa: forwarding in both directions, through *resolver endpoints*. It is the most frequently forgotten part of a hybrid project.
@example Three clicks, three months
A team tries something out: VPC with 10.0.0.0/16. The attempt becomes a product with 60 servers. When connecting to the company network, the collision is noticed: 10.0.0.0/16 is the main building. Double NAT was the “quick” solution. For three months, every fault was searched for with two tables of addresses. Then they built a new VPC from the same code, and moved in one night. That should have been the first solution.
@check
? VPC A is peered with B, and B with C. Does A reach C?
+ No, peering is not transitive
- Yes, by way of B
- Yes, if the routes are entered in A
- Only with IPv6
= Own peering or a transit gateway.
? A company needs 5 Gbit/s to the cloud, with constant delay, for years. What do you choose?
+ A dedicated line with VPN as a backup
- One VPN tunnel
- Peering with the office
- LTE
= Bandwidth and consistency.
? Office and cloud overlap, and only one web service from the cloud is needed. What is elegant?
+ A private endpoint for exactly this service
- Double NAT for everything
- Renumber the office
- Make the service public without protection
= The address of the endpoint comes from your own network.

== challenge | Challenge: office and cloud with the same addresses | 13
@text
Office: 10.0.0.0/16 (in use: 10.0.0.0/20 and 10.0.128.0/20). Cloud network “PROD”: 10.0.0.0/16, with subnets 10.0.1.0/24 (web), 10.0.2.0/24 (database). 8 servers, all created from code. A site-to-site VPN is to connect both; the office needs the database and the web server, the cloud needs the login service in the office (10.0.0.20).
@quiz
? What happens if the VPN is connected without further changes?
+ The office considers 10.0.1.x and 10.0.2.x local and sends nothing into the tunnel
- Everything works
- The VPN translates automatically
- The cloud disconnects the office from the Internet
= Overlap.
? Which solution is the best in the long term here?
+ New cloud network with its own block, e.g. 10.60.0.0/16, and recreate the 8 servers from code
- Double NAT for all
- Renumber the office
- Enter everything in hosts files
= Few servers, created from code: now is the cheapest time.
? Which block would be suitable? Choose all correct ones.
+ 10.60.0.0/16
+ 172.20.0.0/16
- 10.0.64.0/18
- 198.51.100.0/24
= The third is part of 10.0.0.0/16, the last one is a documentation address.
? After moving, the tunnel is up, the office can reach the web server but not the database. What do you check first?
+ The security group of the database: is the office network permitted on its port?
- The internet line
- The MTU
- Whether the database has a public address
= The path works, one target does not.
? The cloud servers cannot find the login service by name. What is missing?
+ Forwarding of the internal zone from the cloud to the office DNS
- A public DNS record for the login service
- A second tunnel
- An Internet gateway
= Hybrid DNS.
? What do you change so that this does not happen a second time?
+ Address plan with reserved blocks, and creation of networks only from approved code
- Forbid the cloud
- Only use IPv4 classes
- Nothing, it was bad luck
= Prevention.

%% sdn | Software-Defined Networking | The controller’s view.
== planes | Separating the planes | 12
@goals
- Distinguish data, control and management plane
- Explain northbound and southbound interfaces
- Follow a rule from intent to device
@terms
- Data plane: forwards packets, in hardware
- Control plane: decides where to, for example OSPF
- Management plane: configuration and monitoring
- Controller: central program with a view of the entire network
- OpenFlow: protocol for writing flow rules into switches
@theory
### Three planes
In a classic router, all three are in the same box. 200 devices = 200 small brains that agree with each other by protocol. Robust, but whoever wants something for the *entire* network has to say it 200 times.

**SDN** takes the control plane (wholly or partly) out into a **controller**:

```
      Applications:  “Guests may only go to the Internet”
             │  northbound: REST API, in terms of the task
        ┌──────────┐
        │Controller│  knows the entire topology
        └──────────┘
             │  southbound: OpenFlow, NETCONF, gNMI, P4Runtime
       switch  switch  switch      data plane
```
### OpenFlow
The pure teaching. Switches have **flow tables**: *conditions → action*, with a priority.

```
priority=100  in_port=1  ip_dst=10.0.0.3  tcp_dst=80   → output:2
priority=10   ip_dst=10.0.0.3                          → output:3
(no match)                                             → drop, or ask the controller
```

Any combination of layer 2–4 fields: switch, router, load balancer and firewall become the same thing.
### And in reality?
Pure OpenFlow exists at Google (WAN), in Open vSwitch and in research. In companies, *controllers with intent* have prevailed: Cisco ACI and Catalyst Center, VMware NSX, Juniper Apstra, SD-WAN, Wi-Fi controllers. The devices keep their protocols; the controller generates the configuration.
### Intent
> “The application SHOP may talk to its database, nobody else.”

The controller **translates** (which ports, which rules), **distributes**, and **checks** continuously whether the reality still corresponds to the intention. The last point is the actual advance: a classic network does not know what it was *meant* to do.
@example 1,400 lines or one sentence
Setting up a new application used to take 9 days: VLAN on 30 switches, routes, firewall rules, four departments. With the controller: a form with source, destination, port, and the network is ready in 4 minutes. What took the most time was not the technology, but the agreement as to *who may decide what in this form*. The controller made visible that the 9 days had consisted mostly of waiting.
@check
? Which plane is responsible for OSPF?
+ The control plane
- The data plane
- The management plane
- The physical layer
= It computes the routes; the data plane uses them.
? What is a northbound interface?
+ The interface through which applications tell the controller what is wanted
- The cable to the northern site
- The protocol between controller and switch
- A trunk port
= Southbound goes to the devices.
? What does “intent-based” include, besides configuring?
+ Continuous checking of whether the network corresponds to the intention
- Automatic purchase of devices
- Guessing the wishes of users
- Switching off all protocols
= Closed loop.

== controller-failure | When the controller fails | 11
@goals
- Assess behaviour in case of failure
- Compare reactive and proactive rules
- Recognise risks of a central system
@terms
- Proactive: rules are installed in advance
- Reactive: the first packet of each flow asks the controller
- Split brain: two halves of a cluster both consider themselves responsible
- Fail secure / fail standalone: behaviour of a switch without a controller
@theory
### Does the network stop?
It depends on where the knowledge is located:

| Design | Controller off |
|---|---|
| Controller only **generates configuration** | network continues, no changes, no overview |
| OpenFlow **proactive** | existing rules continue; no reaction to failures |
| OpenFlow **reactive** | existing flows continue, *new* ones fail |
| Wi-Fi controller, tunnelled | depending on the product: everything off! |

Ask every supplier: *“What exactly no longer works after 1 minute, 1 hour, 1 day without the controller?”* And test it before accepting the system.
### Reactive does not scale
Each new connection asks the controller: + 5–20 ms, and with a scan of 10,000 connections per second the controller is overloaded. A simple attack on the *whole* network. That is why, in practice, rules are proactive.
### Three are not enough by themselves
Controllers run as a cluster of 3 or 5; decisions need a **majority**. With two there is none in case of a separation: *split brain*, or standstill. The three belong in different racks, better in different fire compartments. And how do they reach the switches? If the management network runs *over the network they control*, a wrong rule can lock out the controller itself → separate management network.
### New risks
- **One mistake, everywhere, immediately.** Classic: one switch wrong. Controller: 400 switches wrong in 8 seconds. Remedies: preview, stages (1 → 10 → all), automatic rollback.
- **The most valuable target**: whoever has the controller has the network. Multi-factor login, separate network, logging, short list of administrators.
- **Dependence** on version and manufacturer.

In the largest failures of recent years, an automated system distributed a wrong state worldwide, perfectly and quickly.
@example The tidy-up
A script removes “unused” groups from the controller. A filter is wrong, the list is empty, and an empty filter means *all*. In 11 seconds, 2,300 servers lose their network rules. Rollback: 40 minutes, since the controller itself was in one of the groups. Since then: maximum of 5 % of the objects per run, otherwise a human must confirm.
@check
? A controller that only generates configuration fails for an hour. What do users notice?
+ Nothing, but changes are not possible
- Everything stops
- Only new connections fail
- They lose their addresses
= The devices work on by themselves.
? Why are reactive flow rules problematic in large networks?
+ Every new connection burdens the controller, and an attacker can exploit this
- They are too secure
- They need no switches
- They only work with IPv6
= Delay and overload.
? Which protection limits a wrong automated change best?
+ Rollout in stages with checks and an upper limit
- A faster controller
- Fewer log messages
- A second administrator with the same script
= Limiting the blast radius.

== challenge | Challenge: you are the controller | 20
@text
Three switches in a triangle, which can do nothing by themselves. Write rules until all six goals are met. Pay attention to **both directions**, and to the priority: the exception must win over the general rule. Traffic from H1 to the web server is to lead through s2, because an inspection device will be connected there; the answers take the direct way.
@tool flowtable
@quiz
? Why does “H1 reaches H2” work at the start, while the answer does not?
+ s2 has no rule for the destination 10.0.0.1
- s1 is switched off
- H2 has no address
- The priority is too low
= Table-miss: drop. Each direction needs its own rules.
? Which rule leads the way from H1 to WEB through s2?
+ s1 priority=10 dst=10.0.0.3 out=2
- s1 priority=10 dst=10.0.0.3 out=3
- s3 priority=10 dst=10.0.0.3 out=2
- s2 priority=10 dst=10.0.0.1 out=2
= Port 2 of s1 leads to s2. There, out=3 takes it on to s3.
? Which rule on s3 sends the answers directly to H1?
+ s3 priority=10 dst=10.0.0.1 out=2
- s3 priority=10 dst=10.0.0.1 out=3
- s3 priority=10 dst=10.0.0.3 out=2
- s1 priority=10 dst=10.0.0.1 out=3
= Port 2 of s3 leads to s1.
? You add “s2 priority=5 src=10.0.0.2 dst=10.0.0.3 proto=tcp dport=23 drop”, and Telnet still works. Why?
+ The general rule with priority 10 wins over 5
- drop does not exist
- Port 23 is UDP
- The rule must be on s3
= The exception needs the higher priority.
? What happens with the two rules “s1 dst=10.0.0.3 out=2” and “s2 dst=10.0.0.3 out=2”?
+ The packet circles between s1 and s2
- It is delivered twice
- It is dropped immediately
- s3 receives it
= A loop. Nothing protects you: there is neither Spanning Tree nor TTL in pure switching. Responsibility lies with the controller.
? The link s1–s2 fails, the controller is not reachable. What happens with these static rules?
+ H1 no longer reaches WEB, although the way through s3 would be free
- The switches find the other way by themselves
- Everything continues
- H2 no longer reaches WEB
= Without a control plane, no detour. (OpenFlow’s “fast failover” groups solve this by a rule installed in advance.)

%% network-automation | Network Automation | Configuration as code.
== data-apis | Data formats, APIs and scripts | 14
@goals
- Read JSON and YAML
- Call a REST interface and interpret the answer
- Automate a repetitive change idempotently
@terms
- REST: interface with URLs and HTTP methods
- Idempotent: executing several times has the same result as once
- Template: configuration with placeholders
- Inventory: list of the devices with their properties
@theory
### Two notations, one content
```
# YAML                             // JSON
vlans:                             { "vlans": [
  - id: 10                             { "id": 10, "name": "staff",
    name: staff                          "ports": ["Gi1/0/1", "Gi1/0/2"] },
    ports: [Gi1/0/1, Gi1/0/2]          { "id": 20, "name": "voice",
  - id: 20                               "ports": [] }
    name: voice                      ] }
    ports: []
```

YAML: for people; indentation is meaning (spaces, **no tabs**). JSON: for programs. Trap in YAML: `no` becomes *false*, `1.10` the number 1.1, `22:22` possibly a number. If in doubt, use quotation marks.
### REST in one minute
```
GET    /api/vlans          read all           200
POST   /api/vlans  {…}     create             201
PUT    /api/vlans/20 {…}   replace            200
PATCH  /api/vlans/20 {…}   change a part      200
DELETE /api/vlans/20       delete             204
```

401 = not logged in, 403 = not permitted, 404 = does not exist, 409 = conflict, 429 = too fast, 5xx = fault on the other side. RESTCONF offers YANG data in this way.
### Python
```
from netmiko import ConnectHandler
for host in inventory:
    with ConnectHandler(**host) as c:
        out = c.send_command("show vlan brief", use_textfsm=True)   # → list, not text
        if not any(v["vlan_id"] == "20" for v in out):
            c.send_config_set(["vlan 20", "name voice"])
            c.save_config()
```

The line with `if not` is the most important: **check first, then change**.
### Ansible
Describes the *state*, not the steps:

```
- hosts: access_switches
  serial: 5                      # five at a time
  tasks:
    - cisco.ios.ios_vlans:
        config: [{ vlan_id: 20, name: voice }]
        state: merged
```

First run: “changed: 50”. Second run: “changed: 0”. That is **idempotence**: you can execute it at any time, and *changed > 0* in a check run (`--check`) means: someone has changed something by hand.
### Where do you start?
With **reading**: nightly backup of all configurations, list of all software versions, search for a MAC address. No risk, immediate benefit, and you learn. Never begin with the core.
### Passwords
Not in the script, not in Git. Use a vault (Ansible Vault, HashiCorp Vault), environment variables, separate read-only accounts.
@example The first script
An administrator needs two days per quarter to compile the firmware versions of 180 switches in a table. Their first script has 25 lines and needs 4 minutes. The surprise: 11 switches are missing from the old table, three of which were unknown to everyone. The second script now does it every night and only reports *differences*.
@check
? What does “idempotent” mean?
+ Executing it repeatedly leads to the same state as executing it once
- It runs particularly fast
- It can only be executed once
- It needs no password
= Check, then change only if necessary.
? A REST call returns 409. What does this mean?
+ Conflict with the current state, for example the VLAN already exists
- Not logged in
- The server is off
- Success
= 4xx = something about your request.
? What is a good first automation project?
+ A nightly backup and comparison of all configurations
- Reconfiguring the core automatically
- Automatic updating of all devices at noon
- Deleting unused VLANs
= Read-only, high benefit.

== source-of-truth | Source of truth, testing and rollout | 13
@goals
- Introduce a source of truth
- Build checks before and after deployment
- Limit the damage of an error
@terms
- Source of truth: the place that says how it should be
- CI/CD: automatic checking and rollout of every change
- Drift: deviation between target and reality
- Canary: first small group that receives a change
@theory
### Who is right?
Switch says VLAN 20, Excel says 30, the wiki says nothing. Without a decision as to **who is right**, automation only spreads contradictions faster. One source of truth, e.g. **NetBox** (addresses, devices, cables, VLANs) + Git (templates, policies). The device is the *result*, not the source.

```
NetBox (data) ─┐
               ├→ generate configuration → check → roll out → verify
Git (template)─┘
```
### Every change passes the same gate
1. **Branch** in Git, change data or template
2. **Automatic checks**: syntax; rules (“every user port has BPDU guard”, “no VLAN without a name”); *difference* to the current configuration as text; simulation of the network (**Batfish**: “can guests still not reach the servers?”)
3. **Second person** reads the *difference*, not the 4,000 lines
4. **Rollout in stages**: laboratory → 1 device (*canary*) → 5 → the rest. Between them: check.
5. **Verify**: neighbours the same as before? error counters? test connections?
6. If not: automatic **rollback**

Git provides history for free: who, when, why, and `git revert`.
### Protection against yourself
- `commit confirmed 5` (Juniper) / `configure terminal revert timer 5` (Cisco): if you do not confirm within 5 minutes, the device returns to the old state. It has saved countless journeys.
- Upper limit: *stop if more than 5 devices fail or differ*.
- Never all paths of a redundant pair in one stage.
### Drift
Compare target and reality every night. Three possible answers: undo automatically (only with great maturity), report, or adopt it into the source. If changes by hand are frequent, the official way is too slow. Improve the *way*, not the ban.
@example Fifty at once
A script is to set the NTP server on 50 switches. Tested on *one* model. On 12 devices with an older version, the same command means something else and deletes the management VLAN. All 50 were started in parallel; after 9 seconds, 12 switches could no longer be reached. Travelling time: one day. Today: canary per *model and version*, `serial: 5`, and the revert timer. The script itself was correct.
@check
? What is the source of truth in an automated network?
+ The defined place with the target state, e.g. NetBox and Git
- The device which was last changed
- The memory of the longest-serving colleague
- Any Excel file
= Everything else is derived from it.
? What does a revert timer do?
+ It restores the old configuration if nobody confirms
- It saves every 5 minutes
- It restarts the device every 5 minutes
- It delays the login
= Protection against locking yourself out.
? Why roll out in stages?
+ An error only affects a few devices before it is noticed
- It is faster
- Git requires it
- Switches cannot be addressed at the same time
= Blast radius.

== challenge | Challenge: one VLAN, fifty switches | 14
@text
Task: VLAN 40 “cameras” on 50 access switches (3 models, 2 software versions), permit it on all trunks. The current state is not completely documented. A colleague proposes this script:

```
for ip in open("switches.txt"):
    c = connect(ip, "admin", "Summer2026")
    c.config(["vlan 40", "name cameras",
              "interface range gi1/0/49 - 52",
              "switchport trunk allowed vlan 40"])
```
@quiz
? What is the most dangerous line?
+ “switchport trunk allowed vlan 40”: it replaces the entire list, all other VLANs are cut off
- “name cameras”
- “vlan 40”
- The for loop
= “add” is missing. After the first switch, the connection to it is lost.
? What else do you criticise? Choose all that apply.
+ The password is in the script
+ No check of the state before and after
+ The same ports are assumed on all models
- VLAN 40 is not permitted
= Three separate reasons not to run it.
?order Put the rollout in the right order.
+ Read all switches: model, version, existing VLANs, trunk ports
+ Generate the configuration per device and show the difference
+ Have the difference read by a second person
+ Try it on one switch per model and version, with a revert timer
+ Roll out in groups of five, checking after each group
= Read – generate – review – canary – stages.
? Which check after each switch is useful?
+ VLAN 40 is on the trunk, and all previously permitted VLANs still are too
- The switch answers to ping
- The script has finished without an error message
- The clock is right
= Compare before and after; ping alone would not have noticed the loss of VLAN 10.
? In group 4, two switches report a deviation. What should the system do?
+ Stop automatically and undo the group
- Continue, 48 out of 50 is good
- Start again from the beginning
- Only write it to the log
= Upper limit.
? What makes the script idempotent?
+ It compares target and actual state and only changes the difference
- A longer waiting time
- Running it twice each time
- A different password
= Second run: 0 changes.

%% container-networking | Virtual and Container Networking | Networks inside the host.
== bridges-namespaces | Virtual switches, namespaces and Docker | 14
@goals
- Trace a packet between virtual machines
- Explain namespaces, veth pairs and bridges
- Understand port publishing
@terms
- vSwitch: switch in software in the hypervisor
- Network namespace: own, separate network stack in Linux
- veth: virtual cable with two ends
- Bridge: software switch in Linux
@theory
### The switch in the computer
A hypervisor with 40 VMs has a **virtual switch**. Two VMs on the same host and VLAN: the packet *never leaves the computer*. Neither your firewall nor your capture on the physical switch sees it. The physical port must be a **trunk** with all VLANs of the VMs. The classic: “VM moved, now without network” → VLAN 30 is missing on the trunk of the new host.
### Containers: no machine, only partitions
A container is a normal process with its *own view*. For the network this is called a **namespace**: own interfaces, own routing table, own ports. Docker connects them in this way:

```
┌ container web ┐      ┌ container db ┐
│ eth0 172.18.0.2│      │eth0 172.18.0.3│
└──────┬────────┘      └──────┬───────┘
     veth                   veth
   ──┴──────── bridge br-shop ─┴──  172.18.0.1
                  │  NAT (iptables)
             eth0 of the host 192.168.1.50
```

You already know everything here: bridge = switch, 172.18.0.1 = gateway, outwards = PAT.
### Publishing ports
```
docker run -p 8080:80 web        host port 8080 → container port 80
```

That is destination NAT. Without `-p`, the container is only reachable from the same Docker network.

**Watch out:** Docker writes its rules *before* those of ufw/firewalld. `-p 5432:5432` makes the database reachable for everyone, even though the host firewall seems to block it. Better: `-p 127.0.0.1:5432:5432`.
### Names instead of addresses
Container addresses change at every start. In a **user-defined** network, Docker provides DNS: `web` finds `db` by name. In the default network `bridge`, it does *not*: a frequent stumbling block.
### localhost is relative
In the container, `localhost` means the *container itself*, not the host and not the neighbour. “Connection refused on localhost:5432” in a container = classic number 1. Classic number 2: the service in the container listens on 127.0.0.1 instead of 0.0.0.0; then not even `-p` helps.
### Tools
`docker network inspect shop` · `docker exec web ip a` · `ip netns` · `nsenter -t <PID> -n ss -tlnp` · `tcpdump -i br-…`
@example The open database
A developer starts a test database with `-p 5432:5432` on a rented server. The host firewall permits only 22 and 443: “so it’s safe”. After six hours the data is gone, with a ransom note in a table. Docker had set its own NAT rule *in front of* the firewall. One number, `127.0.0.1:`, would have been enough.
@check
? Two VMs on the same host and in the same VLAN are communicating. Where do you see the traffic?
+ Only inside the host, on the virtual switch
- On the physical switch
- On the firewall
- On the internet router
= It never leaves the computer.
? In container “web”, a program connects to localhost:5432, the database runs in container “db”. What happens?
+ Connection refused, since localhost is the container web itself
- It works through the bridge
- Docker redirects automatically
- The host’s database answers
= Use the name db.
? What does `-p 127.0.0.1:8080:80` do?
+ Makes the container reachable only from the host itself
- Makes it reachable from everywhere
- Opens port 80 of the host
- Blocks the container
= Bound to the local address.

== kubernetes | Kubernetes networking | 13
@goals
- Distinguish pod, service and ingress
- Follow a request from outside to a container
- Use network policies
@terms
- Pod: smallest unit, one or more containers with a shared address
- Service: fixed address and name in front of changing pods
- Ingress / Gateway: entry point for HTTP by name and path
- CNI: plug-in that builds the pod network (Calico, Cilium, Flannel …)
@theory
### Three rules
1. Every pod has its **own IP address**.
2. Every pod reaches every other pod, on *any* node, **without NAT**.
3. How this is achieved is a matter for the **CNI plug-in**: VXLAN between the nodes (Flannel, Calico optional), routing with BGP (Calico), eBPF (Cilium).

Containers in *one* pod share the address; between them, `localhost` works.
### Service: something fixed in front of something moving
Pods come and go, their addresses change. A **service** has a fixed virtual address and a DNS name: `db.shop.svc.cluster.local` (within the namespace just `db`). It selects its pods by **labels**. The address does not exist on any interface: iptables, IPVS or eBPF rewrites it on every node to one of the pods. Hence: ping to a service usually does *not* work, TCP does.

| Type | Reachable |
|---|---|
| ClusterIP | only in the cluster |
| NodePort | on each node, port 30000–32767 |
| LoadBalancer | external address through the cloud / MetalLB |
### From outside
```
user → load balancer → ingress controller (HTTP: host + path)
     → service “shop” → pod shop-7d9f-x2
```
### Everything is open
By default *every* pod may reach *every* one, across all projects. **NetworkPolicies** restrict that:

```
kind: NetworkPolicy
metadata: { name: db-only-from-shop, namespace: shop }
spec:
  podSelector: { matchLabels: { app: db } }
  policyTypes: [Ingress]
  ingress:
  - from: [{ podSelector: { matchLabels: { app: shop } } }]
    ports: [{ port: 5432 }]
```

As soon as *one* policy selects a pod, everything not permitted is forbidden for it. The CNI must support it: with plain Flannel, the policy is accepted and has **no effect**!
### Troubleshooting, from the inside out
1. `kubectl get pods -o wide`: running, *ready*?
2. `kubectl get endpoints db`: **empty?** → labels do not match or pods are not ready. The most frequent cause of all.
3. From a test pod: `nslookup db`, `curl db:5432`
4. Port of the service = `targetPort` = port on which the program listens?
5. NetworkPolicy? Ingress rule: host name right?
@example Endpoints: none
“The service is unreachable, probably the network.” The network team examines VXLAN, MTU and BGP for two hours. Then `kubectl get endpoints`: `<none>`. In the service: `app: webshop`, on the pods: `app: web-shop`. A hyphen. The fixed first step has been in the runbook since: *look at endpoints first*.
@check
? What is the task of a service in Kubernetes?
+ To provide a fixed name and address in front of changing pods
- To store data
- To build the nodes
- To encrypt traffic
= Selection by labels.
? `kubectl get endpoints api` shows `<none>`. What do you check?
+ Whether the labels of the pods match the selector, and whether they are ready
- The internet line
- The MTU of the nodes
- The TLS certificate
= Without endpoints, no destination.
? No NetworkPolicy exists. Which pods may access the database pod?
+ All pods in the cluster
- None
- Only those in the same namespace
- Only those on the same node
= Open by default.

== challenge | Challenge: two containers that do not see each other | 14
@text
A shop on a Linux host. `web` cannot reach `db`: *“could not translate host name db to address”*. After a first change: *“connection refused”*. Data:

```
$ docker ps
NAMES   PORTS                     IMAGE
web     0.0.0.0:8080->80/tcp      shop:2
db      0.0.0.0:5432->5432/tcp    postgres:17

$ docker network ls            bridge, host, none, shopnet
$ docker inspect web  → networks: bridge   172.17.0.2
$ docker inspect db   → networks: shopnet  172.18.0.2

(web, environment)    DB_HOST=db   DB_PORT=5433
(db, inside)  ss -tlnp    LISTEN 0.0.0.0:5432
```
@quiz
? What is the first fault?
+ web and db are in different Docker networks
- db is not running
- The firewall of the host
- The MTU
= bridge vs. shopnet: no common bridge, no common DNS.
? Why does the default network “bridge” not help, even if both were connected to it?
+ It provides no name resolution between containers
- It has no gateway
- It permits only one container
- It is encrypted
= Only user-defined networks do.
? Which command solves the first fault?
+ docker network connect shopnet web
- docker run -p 5432:5432 web
- docker restart db
- ip route add 172.18.0.0/16
= web then gets an additional interface in shopnet.
? After this, “connection refused” appears. Why?
+ DB_PORT is 5433, but the database listens on 5432
- The name is still wrong
- The database only listens on 127.0.0.1
- The bridge is off
= ss shows 0.0.0.0:5432.
? What do you change for security reasons, although it has nothing to do with the fault?
+ Remove publishing of port 5432 on 0.0.0.0, web does not need it
- Remove port 8080
- Publish more ports
- Rename db
= Within shopnet, both reach each other without -p.
? A colleague proposes: “Enter 172.18.0.2 in DB_HOST, then we don’t need DNS.” Your answer?
+ The address can change at the next start, the name remains
- Good idea, it is faster
- Only possible with IPv6
- Then -p is needed
= Names are the stable interface.

%% resilience-capstone | Designing for Resilience | The final project.
== availability | Calculating availability | 13
@goals
- Calculate serial and parallel components
- Recognise the limits of the calculation
- Find the weakest link
@terms
- Availability: share of time in which the service works
- MTBF: mean time between failures
- MTTR: mean time to repair
- SPOF: Single Point of Failure
@theory
### What do the nines cost?
| Availability | Downtime per year |
|---|---|
| 99 % | 3.7 days |
| 99.9 % | 8.8 hours |
| 99.99 % | 53 minutes |
| 99.999 % | 5.3 minutes |

```
availability = MTBF / (MTBF + MTTR)
```

There are two levers: fail less often, or **repair faster**. The second one is usually cheaper: a spare device on the shelf instead of 3 days of delivery time.
### In series: everything must work
```
A = A1 × A2 × A3
router 99.9 % × line 99.5 % × firewall 99.9 %  =  99.3 %   →  61 hours per year
```

A chain is always *worse* than its weakest link.
### In parallel: one is enough
```
A = 1 − (1 − A1) × (1 − A2)
two lines with 99.5 % each:  1 − 0.005 × 0.005  =  99.9975 %   →  13 minutes
```

Two mediocre ones beat one excellent one.
### Where the formula lies
It applies only if the failures are **independent**. In reality, shared causes dominate:

- both lines in the same duct, same distribution cabinet
- both routers on the same power strip, same room, same air conditioning
- same **software** with the same bug, on both at the same time
- same administrator, same wrong command on both
- *switchover* that has never been tested and does not work

For many redundant pairs, the realistic value is therefore 99.9 %, not 99.9975 %. Ask for each pair: *“What takes out both?”*
### And the remaining capacity
Two lines with 70 % load each are not redundant: one alone would have 140 %.
@example Three years of green
A backup line has been paid for for three years. On the day of the failure, the router switches over, and nothing works: the provider had switched the line off 14 months ago because of a billing error. Nobody had noticed, because nobody had *used* it. Now half of the traffic always runs over it. What is constantly in use does not fail unnoticed.
@check
?input Three components in series with 99 % each. Total availability in percent (one decimal place)?
+ 97.0
+ 97
= 0.99³ = 0.9703.
?input Two independent parallel components with 90 % each. Availability in percent?
+ 99
= 1 − 0.1 × 0.1.
? Why is the calculated value for redundant pairs rarely achieved in reality?
+ Failures have common causes
- The formula is wrong
- Components never fail
- Repair takes no time
= Independence is an assumption.

== failure-domains | Failure domains, safe changes and review | 13
@goals
- Limit the effect of an error
- Test redundancy regularly
- Defend a design with questions and reasons
@terms
- Failure domain: area affected by one failure
- Blast radius: how much a single mistake can destroy
- Game day: planned test with real failures
- Design review: critical examination by others before implementation
@theory
### Bulkheads
A ship does not sink because of one hole, because it has bulkheads. Networks:

- **Layer 3 borders** between buildings: a loop stays in the building
- **OSPF areas / summarisation**: a flapping link in one site does not concern the others
- **Cells**: ten small, identical installations instead of a large one. An error hits 10 % of users
- **Separate change times**: never both halves on the same evening
- **Management separately** (out-of-band): the way to the patient does not lead through the patient
### Simple beats clever
Every redundancy brings additional states: detection, switchover, switchback, split brain. If you cannot *explain* it to a colleague at 3 a.m., it will prolong the failure. Two paths that everyone understands are better than four that nobody understands.
### Testing
Redundancy that is not tested is a hope. **Game day**, twice a year, announced, during the day, with everyone present: really pull the cable. Expectation written down *beforehand*: “switchover < 5 s, no call drops”. Every deviation is a finding, and cheaper than on a Friday night.
### Before the panel
In a review, nobody asks what you have built, but *why*. Prepare:

1. **Requirements** with numbers: how many users, which downtime is acceptable, budget
2. **Decision, alternative, reason**: “OSPF instead of static routes, because with 4 sites and a ring, 6 failure cases would otherwise have to be entered by hand”
3. **What is not covered?** Name it yourself, before others find it: “A fire in the server room is not covered; that would cost 80,000 € more”
4. **What happens if …** each component fails? A table with one line per component
5. **How do we get there, and back?** Migration and rollback
6. **How do we notice?** Monitoring

Good answers to unknown questions: “I don’t know, I’ll find out by Thursday.” Bad: inventing something.
@example The question of the trainee
Design review, 40 slides, everything is duplicated. At the end, the trainee asks: “And where does the second firewall get its electricity from?” Silence. Same UPS. One extra cable for 30 € in the planning phase; half a year later, it would have been a failure of the whole company. Since then, the youngest has the first word in every review.
@check
? What limits the effect of a layer 2 loop to one building?
+ A layer 3 border between the buildings
- A larger core switch
- The same VLAN everywhere
- A longer cable
= Failure domain.
? How do you prove that a redundancy works?
+ By a planned test with a real failure and a written expectation
- By the data sheet
- By the green light
- By never having had a failure
= Game day.
? How do you deal with a known gap in your design during the review?
+ Name it myself, with the risk and the cost of closing it
- Conceal it
- Claim that it is impossible
- Point to the manufacturer
= Then it is a decision, not a surprise.

== challenge | Capstone: a company with four sites | 55
@lab capstone

%% exam | Advanced Networking: final assessment
? When does QoS have an effect?
+ When packets have to wait in a queue
- Always, it makes the line faster
- Only on empty lines
- Only on the Internet
= It decides on the order.
? A 1 Gbit/s port leads to a 100 Mbit/s contract. What do you need so that your own voice queue works?
+ Shaping to just under 100 Mbit/s
- Policing of voice
- A larger MTU
- A second DSCP value
= The bottleneck must be on your own device.
? What does a P router in the MPLS core know?
+ Labels and the paths to the PEs, but no customer networks
- All customer routes
- Only MAC addresses
- The VRF of each customer
= That is the main benefit.
? What is the purpose of the route target?
+ It controls which VRF imports a route
- It makes prefixes unique
- It encrypts
- It replaces the TTL
= The RD ensures uniqueness.
? What does SD-WAN decide by, unlike classic routing?
+ Measured loss, delay and jitter per application
- Only by the number of hops
- By the MAC address
- By the price of the router
= Quality, not just reachability.
?input Which IP MTU must the underlay have at least for VXLAN with 1,500-byte inner packets (IPv4)?
+ 1550
= 50 bytes of overhead.
? How does EVPN distribute the location of MAC addresses?
+ By BGP
- By flooding
- By DHCP
- By DNS
= Control plane.
?input 40 servers per leaf with 25 Gbit/s, 5 uplinks with 100 Gbit/s. What is x in x : 1?
+ 2
= 1,000 / 500.
? Two spines, each 60 % loaded. One fails. What happens?
+ The remaining one is overloaded
- Nothing, it is redundant
- All leaves fail
- Spanning Tree takes over
= 120 %.
? VPC A–B and B–C are peered. A cannot reach C. Why?
+ Peering is not transitive
- B is switched off
- The MTU is too small
- C needs a public address
= Own peering or transit gateway.
? Which filter in the cloud is stateless and must permit both directions?
+ Network ACL
- Security group
- Internet gateway
- Route table
= Do not forget the way back.
? The controller, which only generates configuration, fails. What is the effect?
+ The network continues to work, but cannot be changed centrally
- All switches stop
- New connections fail
- Addresses are lost
= The devices keep their configuration.
? What is an idempotent change?
+ One that, when repeated, changes nothing more
- One that can only be made once
- One without a check
- One for a single device
= Target state instead of steps.
? A Kubernetes service has no endpoints. What is most likely?
+ The selector does not match the labels of the pods
- The internet line is down
- The CNI needs a new MTU
- The ingress is missing
= Labels, or pods not ready.
?input Two independent lines with 99 % each in parallel. Availability in percent (two decimal places)?
+ 99.99
= 1 − 0.01².
