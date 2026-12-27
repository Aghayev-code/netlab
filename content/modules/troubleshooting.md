%% method | A Repeatable Method | Think before you type.
== problem-definition | From complaint to testable statement | 12
@goals
- Ask the questions that narrow down a fault
- Formulate a problem that can be tested
- Separate observation from interpretation
@terms
- Symptom: what someone observes
- Problem statement: precise description of what, where, when and for whom
- Scope: who and what is affected, and who is not
@theory
### “The network is slow”
This sentence contains three assumptions: that it is the *network*, that it is *slow*, and that everyone is affected. None of them has been checked. Before touching a device, turn the complaint into a sentence that could be **false**:

> Since this morning at 9, opening files from FILES takes 40 instead of 2 seconds for all 12 people in room 214; other rooms and other servers are normal.

You can test this statement, and it already excludes the internet line, the server, and the switch in room 215.
### Six questions
| Question | Brings to light |
|---|---|
| **What** exactly do you see? The wording of the message? | layer |
| **Who** is affected, and **who is not**? | place |
| **Since when?** Did it ever work? | change |
| **Always or sometimes?** When? | load, timers |
| **What has changed?** (also “nothing”) | cause |
| What have you **already tried**? | saves time; warns of additional changes |

The most valuable is the second half of the second one. “Who is *not* affected?” divides the search area at one stroke. If a neighbour on the same switch works, the switch, the uplink, the router and the server are out.
### Observation is not interpretation
“The server is down” is an interpretation. “The browser shows ‘connection refused’” is an observation, and it *refutes* the interpretation: something answered. Always have the wording of the message read out to you, or a photo sent.

People do not lie, they summarise. “Nothing works” means “my mail does not open”.
@example Twenty seconds instead of two hours
Call: “The network on the second floor has failed!” Question: “What do you see?” – “A window: *password expired*.” – “And your colleague opposite?” – “Is working normally.” The network is fine; a password has to be renewed. Without the two questions, someone would have gone upstairs with a cable tester.
@check
? Which is the best problem statement?
+ Since 14:00, three PCs on switch ACC-2 receive no address; all others do
- The network is broken
- The switch must be replaced
- Users are dissatisfied
= Who, where, since when, what, and what works.
? Why is the question “who is not affected?” so valuable?
+ It excludes all shared components of those who work
- It is polite
- It finds the culprit
- It saves the documentation
= The fault lies in what they do not have in common.
? A user says “the server is down”. What do you ask?
+ What exactly is on the screen
- Which server they mean, and then restart it
- When they last changed their password
- Nothing, you believe it
= Get the observation behind the interpretation.

== hypotheses-change | Hypotheses, evidence and control of changes | 13
@goals
- Design tests that can refute an assumption
- Choose a search strategy
- Keep an overview of changes under pressure
@terms
- Hypothesis: assumption about the cause
- Divide and conquer: starting in the middle and halving
- Rollback: undoing a change
- Workaround: restores operation without removing the cause
@theory
### A test must be able to fail
Many people look for *confirmation*: “I think it is DNS” → change DNS → still does not work → change more. Better: **what would I have to see if I were wrong?**

- Hypothesis: “DNS does not answer.” Test: `nslookup name server`. An answer comes → hypothesis refuted, 5 seconds.

Order tests by **cost and yield**: a command that excludes half costs nothing. Replacing a switch costs an hour and excludes little.
### Four search strategies
| Strategy | Begins | Good for |
|---|---|---|
| Bottom-up | cable | new installation, “nothing at all works” |
| Top-down | application | one program is affected |
| **Divide** | ping (layer 3) | most cases |
| **Compare** | working neighbour | “only one” is affected |

With *divide*, a chain of eight components is examined in three tests. With bottom-up, in up to eight.
### Changes: one at a time
1. **Save** the initial state (configuration, screenshots).
2. **One** change.
3. Test. Better? → keep. Not? → **undo it**, then the next.
4. Write down the time and what you did.

Whoever makes five changes at once and it then works does not know why. And whoever leaves four useless changes in place has laid the foundation for the next fault.
### Pressure
If the managing director stands behind you: say a time, not a promise. “I’ll know more in 15 minutes and will call you.” If after 30 minutes you have no progress: get a second pair of eyes, and explain the case out loud to them. While explaining, you often notice the gap.

Is there a **workaround**? Then first restore operation, then search calmly for the cause. But secure traces beforehand.
@example The fifth change
On Sunday, two administrators work on a VPN fault. After three hours it works. On Monday, 60 telephones have no connection. During the search, someone had “briefly” removed an ACL, changed an MTU, entered a static route and switched off a trunk VLAN. Nobody had noted anything. Finding the *new* faults took longer than the original one. The latter had been a wrong digit in the pre-shared key.
@check
? What makes a good test?
+ Its result can refute the assumption
- It takes a long time
- It always confirms the assumption
- It changes several settings at once
= Otherwise you learn nothing.
? A change has not helped. What do you do?
+ Undo it and then try the next one
- Leave it, it does no harm
- Make further changes
- Restart everything
= Only one difference at a time.
?input A chain of 16 components, one of them faulty. How many tests at most are needed with halving?
+ 4
= 16 → 8 → 4 → 2 → 1.

== challenge | Challenge: interview a user | 11
@text
Protocol of a telephone call. You are in the middle of it:

> **User:** The internet has been broken since yesterday!
> **You:** What exactly do you see?
> **User:** The page for travel expenses. It turns in circles. Then it says *took too long to respond*.
> **You:** Do other pages work?
> **User:** Yes, news and mail. But I need the expenses!
> **You:** Who else has it?
> **User:** Marta next to me has it as well. Jan in accounting doesn’t, but he sits downstairs.
> **You:** What was yesterday?
> **User:** Nothing. Well, in the afternoon we moved from room 12 to 31, but that has nothing to do with it.
@quiz
? What is the best problem statement?
+ Since moving to room 31, the expenses page times out for at least two people; other pages work, downstairs it works
- The Internet is broken
- The travel expenses server has failed
- The user has the wrong browser
= Everything that is known, nothing that is not.
? Which hypothesis fits best?
+ In room 31, users are in a different VLAN, which has no access to the expenses server
- The server is switched off :: Jan can reach it.
- DNS is down :: Other pages open.
- The cable is defective :: Other pages open.
= New location, one target affected, timeout instead of refusal.
? Which test can refute it the fastest?
+ Compare the IP address in room 31 with that of Jan
- Restart the server
- Replace the switch
- Reinstall the browser
= Same subnet? Then the hypothesis is wrong.
? The user in room 31 has 10.8.31.x, Jan 10.8.12.x. The firewall has a rule: 10.8.12.0/24 → expenses, 443. What do you do?
+ Clarify who should have access, then extend the rule, test, document
- permit ip any any
- Move the user back
- Assign the user a static address from 10.8.12.0/24
= The smallest suitable change.
? “That has nothing to do with it.” What do you learn from this?
+ Always ask what has changed, and evaluate the answer yourself
- Users are unreliable
- Moves are prohibited
- Do not ask any more questions
= The most important information was in the subordinate clause.

%% tools-connectivity | Connectivity Tools in Depth | ping, traceroute and their relatives.
== ping-options | ping with options | 12
@goals
- Use size, DF, source and interval purposefully
- Interpret every kind of answer
- Recognise what ping does not prove
@terms
- DF: Don’t Fragment
- Source address: from which interface or address the test is sent
- Loss rate: proportion of missing answers
@theory
### One command, five questions
| Question | Windows | Linux |
|---|---|---|
| Reachable? | `ping 10.1.0.5` | `ping -c 4 10.1.0.5` |
| **Permanently**, with a time | `ping -t` | `ping -D 10.1.0.5` |
| **Large packets?** | `ping -f -l 1472` | `ping -M do -s 1472` |
| From **another source** | `ping -S 10.1.0.9` | `ping -I eth1` |
| **Many quickly** | – | `ping -i 0.2 -c 500` |

1,472 + 8 (ICMP) + 20 (IP) = 1,500.
### Reading answers
| Answer | From whom? | Meaning |
|---|---|---|
| Reply, 1 ms | destination | works in **both** directions |
| *Destination host unreachable* from your **own** address | yourself | no ARP reply: neighbour is missing |
| *Destination net unreachable* from 10.1.0.1 | router | no route there |
| *TTL expired in transit* | router | loop |
| *Packet needs to be fragmented* | router | MTU smaller |
| *Request timed out* | – | lost there **or back**, or filtered |
| *Could not find host* | – | name, not network |

The most precise answer is an error message with a *sender*. The sender tells you the place.
### What ping does not prove
- That a **service** is running. The operating system answers ping, even if the web server has crashed.
- That something is **broken** if it does not answer: many firewalls discard ICMP.
- Anything about **speed**: 1 ms with small packets says nothing about throughput.

One lost packet in 4 is 25 % on paper, but no statistic. At least 100, better 500.
### On routers
`ping 10.2.0.20 source 10.1.0.1` tests as if from the LAN. Without `source`, the router uses the address of the *outgoing* interface; the reply then takes a different way from that of the users. A successful ping from the router therefore proves little about the LAN.
@example From the router it works
VPN between two sites: “ping from the router works, from the PC it does not.” The router pings with its *transfer* address 10.255.0.1, and the other side knows this network. The user network 10.1.0.0/24 is missing in its routing table. `ping 10.2.0.20 source 10.1.0.1` fails as well: now the router reproduces the fault, and you no longer need the user on the phone.
@check
? “Reply from 10.4.0.1: Destination net unreachable”. What do you do?
+ Examine the routing table of 10.4.0.1
- Replace the cable of the PC
- Restart the destination
- Check the DNS server
= The sender of the message has no route.
? Your own PC reports “Destination host unreachable” for a neighbour in the same subnet. What is missing?
+ An ARP reply from the neighbour
- A default route
- A DNS record
- A certificate
= Nobody answers to the question who has this address.
? A server answers ping, but the website does not open. What have you learned?
+ The path works, look at the service, port and firewall
- The server is off
- The Internet is broken
- DNS is wrong
= ICMP reaches it, that is all.
@practice Different answers | terminal net=ospf dev=PC1
Use ping in this network.
? What do you send with `ping -f -l 1472`?
+ An IP packet of 1,500 bytes that must not be fragmented
- 1,472 packets
- A packet of 1,472 bits
- A packet with TTL 1472
= Payload + 28 bytes of headers.
? Which answer names the place where a route is missing?
+ An “unreachable” message with the sender’s address
- A timeout
- A reply
- An ARP request
= The router reports itself.

== path-and-ports | Path analysis and port tests | 13
@goals
- Read traceroute and mtr correctly
- Distinguish real loss from rate limiting
- Test TCP and UDP services
@terms
- mtr: continuous traceroute with statistics
- Rate limiting: a router answers only a few ICMP messages per second
- Asymmetric path: the way back is different
@theory
### Loss in the middle is often none
```
 Host                    Loss%   Avg
 1. 10.1.0.1              0.0%   0.6
 2. 203.0.113.1           0.0%   4.1
 3. core1.isp.example    68.0%   9.0      ← frightening
 4. core2.isp.example     0.0%   9.4
 5. www.example.test      0.0%  11.2
```

Router 3 answers only 32 % of the probes, since answering is a sideline for its CPU. It *forwards* everything: otherwise lines 4 and 5 would also show at least 68 %. Rule: **loss is only real if it continues to the last line.**

```
 3. core1                 0.0%   9.0
 4. core2                12.0%  48.4      ← begins here
 5. www                  12.0%  50.1      ← and remains
```

Here it is real: between 3 and 4, or on the way *back* from 4.
### Other patterns
- `* * *` in one line, then it continues: router does not answer, harmless.
- `* * *` to the end: firewall or no way back.
- Two addresses alternating without end: **loop**.
- A jump of 80 ms that remains: long distance (sea cable). A jump that disappears again: a slow ICMP answer.

You only see the way *there*. If in doubt, trace from the other side as well.
### Testing ports
| Tool | Command |
|---|---|
| Windows | `Test-NetConnection srv -Port 443` |
| Linux | `nc -zv srv 443` |
| Everywhere | `curl -v telnet://srv:25` or `curl -v https://srv` |
| Several | `nmap -p 22,80,443 srv` (only with permission) |

| Result TCP | Meaning |
|---|---|
| connected | service is listening |
| **refused** (RST) | host reachable, nobody listening |
| **timeout** | filtered, or no path |

**UDP** has no handshake: “no answer” can mean open *or* filtered. Therefore use a real query: `dig @srv`, `ntpdate -q srv`, `snmpget`. And with traceroute: `traceroute -T -p 443` uses TCP and thus takes the way of the application, including its firewall rules.
@example The provider is not to blame
An administrator sends the provider an mtr with 70 % loss at hop 4. Reply: “That is rate limiting, see hops 5 to 9 with 0 %.” Embarrassing, and three days lost. The slow application had in fact a completely different problem: DNS timeouts. In the second report, they attach measurements from *both* ends with loss up to the last hop, and the provider replaces a defective optic the same evening.
@check
? mtr shows 60 % loss at hop 3, 0 % from hop 4 to the destination. How do you interpret this?
+ Router 3 limits its own answers, there is no loss for users
- The line is defective at hop 3
- 60 % of the data is lost
- The destination is unreachable
= Real loss continues to the end.
? A port test results in “connection refused”. Which statement is right?
+ The host is reachable, but nothing is listening on this port
- A firewall silently discards packets
- The route is missing
- DNS fails
= An answer came.
? How do you test whether a DNS server works on UDP 53?
+ With a real query
- With a TCP connect to 443
- With ping
- With Telnet
= Without an answer, UDP says nothing.

== challenge | Challenge: on which section are packets lost? | 12
@text
Users in Lyon complain about jerky calls to Oslo. Path: LYON-LAN → R-LYON → provider A → provider B → R-OSLO → OSLO-LAN. Two simultaneous measurements, 500 packets each:

```
from Lyon to Oslo                        from Oslo to Lyon
1 R-LYON        0.0 %    1 ms            1 R-OSLO        0.0 %    1 ms
2 A-lyon        0.0 %    4 ms            2 B-oslo        0.0 %    3 ms
3 A-paris      41.0 %    9 ms            3 B-hamburg     0.0 %   18 ms
4 B-hamburg     3.8 %   24 ms            4 A-paris       3.9 %   33 ms
5 B-oslo        3.6 %   39 ms            5 A-lyon        4.1 %   38 ms
6 R-OSLO        3.9 %   41 ms            6 R-LYON        3.8 %   41 ms
7 host          3.7 %   42 ms            7 host          4.0 %   42 ms
```
@quiz
? What does the 41 % at A-paris mean?
+ Rate limiting of its own answers
- The main cause
- A loop
- A defective cable in Lyon
= After it, the figure is only 3.8 %.
? Between which routers does the real loss occur?
+ A-paris and B-hamburg
- R-LYON and A-lyon
- B-hamburg and B-oslo
- R-OSLO and the host
= From Lyon it begins at 4, from Oslo at 4 too: the same section from both sides.
? What is probably there?
+ The handover between the two providers, overloaded or faulty
- The LAN in Lyon
- The telephone system
- A Wi-Fi
= Peering points are typical bottlenecks.
? Would one measurement have been sufficient?
+ No, loss could then also occur on the way back from another point
- Yes, always
- Yes, if it lasts long enough
- No, you need three
= Both directions meet at the same place.
? To whom do you turn, and with what?
+ To your own provider, with both measurements, times and the affected section
- To provider B with an angry call
- To the telephone manufacturer
- To nobody
= You have a contract with yours.

%% tools-host | Host Tools | What the end device knows.
== windows-tools | The Windows toolset | 12
@goals
- Obtain the complete state in one minute
- Use PowerShell for targeted queries
- Read a host’s routing table
@terms
- PowerShell: command shell with objects instead of text
- Interface metric: preference between several connections
- Event log: record of the system
@theory
### Sixty seconds
```
ipconfig /all                              address, mask, gateway, DNS, DHCP, lease
Get-NetIPConfiguration                     the same, more clearly
Get-NetAdapter                             link, speed, MAC address
route print   /   Get-NetRoute             routing table
Get-DnsClientCache                         what names has it stored?
Test-NetConnection srv -Port 443           ping, port, source address, route in one
Get-NetTCPConnection -State Listen         who is listening?
netstat -abno                              … with the program
Get-NetFirewallProfile                     host firewall on?
```

In `ipconfig /all`, look first at **five** lines: address (169.254?), mask, gateway, DHCP server (the right one?), DNS server.
### Several networks at once
A laptop with cable, Wi-Fi and VPN has three gateways. The **lowest metric** wins, and a more specific route wins anyway:

```
Network        Mask               Gateway       Interface     Metric
0.0.0.0        0.0.0.0            192.168.1.1   Wi-Fi             50
0.0.0.0        0.0.0.0            10.1.0.1      Ethernet          25
10.0.0.0       255.0.0.0          On-link       VPN                1
```

Everything in 10.0.0.0/8 goes into the VPN, *even* the printer in the office at 10.1.0.40. This is why the printer “disappears” as soon as the VPN is on.
### Help yourself
```
ipconfig /release   /renew   /flushdns
netsh winsock reset                        repairs a broken network stack (restart)
netsh trace start capture=yes … / pktmon   recording without additional software
```

### Pitfall: network profile
If Windows considers a network **public**, the firewall blocks incoming ping and shares. After replacing the router, the profile is often “public” again. That explains many cases of “I can reach everyone, but nobody can reach me”.
@example Works without a VPN
A user can print at the office until they start the VPN. `route print` shows 10.0.0.0/8 → VPN with metric 1. The printer is at 10.1.0.40, and the office network is 10.1.0.0/24. Actually, the more specific /24 should win, but the VPN client also enters 10.1.0.0/24 “for safety”. The solution: do not start the VPN in the office. The client can recognise this by the DNS suffix and does it automatically since then.
@check
? Which command shows at the same time whether a port is reachable and which source address is used?
+ Test-NetConnection
- ipconfig
- arp -a
- nslookup
= With -Port.
? Two default routes with metrics 25 and 50. Which one is used?
+ 25
- 50
- Both alternately
- None
= The lower one.
? A PC reaches everyone, but nobody reaches it, not even by ping. What do you check?
+ The network profile and host firewall
- The gateway of the others
- The DNS server
- The cable
= “Public” blocks incoming connections.

== linux-and-local | Linux tools and local causes | 13
@goals
- Use ip, ss, ethtool and nmcli
- Recognise faults that affect only one device
- Compare systematically with a working neighbour
@terms
- iproute2: toolset around ip and ss, replaces ifconfig and netstat
- Host firewall: filter on the device itself
- hosts file: local names that take precedence over DNS
@theory
### The Linux set
```
ip -br address                    addresses, short
ip route get 10.4.0.9             which way would THIS packet take?  ← gem
ip neigh                          ARP table (REACHABLE, STALE, FAILED)
ss -tlnp                          who listens on which port and address?
ss -ti dst 10.4.0.9               RTT, window, repetitions of a connection
ethtool eth0                      speed, duplex, link
ethtool -S eth0 | grep -i err     error counters
nmcli device show                 what NetworkManager has set
resolvectl status                 which DNS server for which domain?
journalctl -u NetworkManager -b   what happened since the start?
tcpdump -ni eth0 host 10.4.0.9    recording
```

`ss -tlnp` shows a classic: `127.0.0.1:8080` instead of `0.0.0.0:8080`. The service is running, but only listening to *itself*. From outside: “connection refused”.
### Faults that only affect one device
| Cause | Sign |
|---|---|
| **Wrong mask** | only *certain* networks unreachable |
| Entry in the hosts file | ping and nslookup disagree |
| Host firewall | outgoing OK, incoming not |
| Old static configuration | after a move |
| Proxy setting | browser no, curl yes (or vice versa) |
| Forgotten VPN route | one network goes elsewhere |
| Duplicate address | alternately good and bad |
| Wrong time | certificates, login |
### The mask trap
Network: 10.81.1.0/24. One PC has **/16**. To it, 10.81.5.10 is *local*: it asks by ARP in its own LAN, and nobody answers. The Internet works (it is far away), neighbours work, *only* the other internal networks fail. Without looking at the mask, you search for hours at the firewall.

The opposite, a mask that is too narrow (/25 instead of /24): half of the neighbours are reached by a detour through the router, or not at all.
### Compare
If a neighbour works: put both outputs side by side. `ipconfig /all` of the good and of the bad one; the difference is the cause. No theory necessary.
@example Port open, service running, nobody gets in
A developer reports: “The service is running, `curl localhost:8080` works, the firewall is off, it must be the network.” `ss -tlnp` shows `127.0.0.1:8080`. The program was configured only for local access. One word in its configuration (`0.0.0.0`) solves it. The network team had already examined two switches.
@check
? ss -tlnp shows 127.0.0.1:5432. Why does a colleague get “connection refused”?
+ The service only listens on the local address
- The firewall discards packets
- The password is wrong
- DNS fails
= Nothing listens on the network address.
? A PC reaches the Internet and its neighbours, but not the server in the neighbouring internal subnet. All others can. What do you check first?
+ The subnet mask of the PC
- The internet line
- The server’s service
- The switch’s firmware
= Too short a prefix makes the other subnet “local”.
? Which Linux command says which route a certain packet would take?
+ ip route get
- ip neigh
- ethtool
- ss -t
= For exactly one destination.

== challenge | Challenge: one PC, one service | 15
@lab one-pc

%% layer1-2-cases | Cases on Layers 1 and 2 | Cables, ports, VLANs.
== intermittent-links | Intermittent links and port counters | 12
@goals
- Interpret port counters
- Correlate errors with time and place
- Exclude parts systematically
@terms
- CRC error: frame arrived damaged
- Flapping: link goes up and down repeatedly
- Err-disabled: port switched off by a protective function
@theory
### Counters tell the story
```
ACC-2# show interfaces gi1/0/14
 gi1/0/14 is up, line protocol is up (connected)
   Full-duplex, 100Mb/s
   Last clearing of counters 3d02h
   482191032 packets input,  91822 CRC,  0 runts
   0 late collision,  12 interface resets
```

Three abnormalities: 91,822 **CRC** errors, only **100 Mbit/s** although both sides can do 1,000, and 12 resets. Together: a damaged cable. Gigabit needs all four pairs, 100 Mbit/s just two; if one pair is broken, negotiation falls back.

| Counter | Usual cause |
|---|---|
| CRC / FCS | cable, plug, optics, interference |
| Late collisions | duplex mismatch, one side |
| Runts | collisions, defective card |
| Output drops | port overloaded |
| Input errors only on *one* side | that direction: fibre strand, transmitter of the other side |

A counter alone says nothing about *when*. Clear it, wait an hour, look again.
### Correlate
Intermittent faults have a rhythm. When does it happen?

- when the lift moves, a machine starts → interference
- in the afternoon → heat, sun on the cable duct
- when somebody moves the desk → plug
- at 2:00 → backup, maintenance job
- every 30 s / 2 min → timers, protocol

Log link changes with time stamps: `show log | include UPDOWN`. Compare with the *diary of the building*, not only with that of the network.
### Swapping, but correctly
One part at a time: patch cable → port → device → installed cable. If the fault **moves with it**, you have found the part. If it stays, put the part back.

An err-disabled port has a *reason*: `show interfaces status err-disabled`. Switching it back on without eliminating the reason (loop, port security, BPDU guard) means switching it back on three times.
@example The office chair
At one workplace the connection breaks off for two seconds several times a day. PC, port, patch cable at the switch: replaced. The log shows: never at lunchtime, never at weekends, only when the person sits there. The cable runs across the floor under the chair castor. 40 minutes for the observation, 2 € for the cable, plus a cable bridge.
@check
? A port shows many CRC errors and has negotiated 100 instead of 1,000 Mbit/s. What do you replace first?
+ The cable
- The router
- The operating system
- The VLAN
= A damaged pair explains both.
? You swap the patch cable and the fault stays. What do you do with the new cable?
+ Swap it back and test the next part
- Leave everything as it is and change two more parts
- Throw both away
- Shorten it
= Otherwise you lose track.
? Late collisions occur on one side. What do you think of?
+ Duplex mismatch
- Wrong VLAN
- DNS
- Full MAC table
= One side fixed, the other on auto.

== vlan-loop-cases | VLAN faults, loops and storms | 13
@goals
- Check a VLAN along the entire path
- Recognise a loop within a minute
- Act in the right order during a storm
@terms
- Broadcast storm: frames circle endlessly and multiply
- MAC flapping: an address jumps between two ports
- Storm control: limits broadcasts per port
@theory
### A VLAN is a chain
For VLAN 20 between a PC and the gateway, check in this order at *each* station:

1. Access port: right VLAN, up?
2. Does VLAN 20 **exist** on this switch?
3. Trunk: is 20 *allowed*, on **both** ends?
4. Is it *forwarding* in Spanning Tree?
5. Is the native VLAN the same?
6. Gateway: interface for VLAN 20 up, right mask?

The fastest probe is the **MAC table**: does the PC’s MAC address appear on SW2 in VLAN 20? On SW1? The switch where it *no longer* appears is behind the break. This way, you find the point without comparing configurations.
### Recognising a storm
- *All* at once, LEDs flicker synchronously
- Switch CPU at 100 %, management hardly answers
- Log: `MACFLAP: host 02…31 in vlan 10 is flapping between port 3 and port 8`
- Port counters: broadcasts in the tens of thousands per second
### Acting, in this order
1. **Do not** think about configurations. Unplug the *last cable that was plugged in*. Ask around: “Who has just connected something?”
2. Not known? Separate uplinks one after another. If it becomes quiet, the loop is in this branch.
3. In the branch: compare the ports with the highest broadcast counters.
4. Operation restored → *then* clarify the reason: Spanning Tree off? BPDU guard missing? Small switch under the desk?

After that: STP everywhere, BPDU guard and storm control on all user ports. A loop at a desk then costs *one* port instead of the company.
### Not every flicker is a loop
MAC flapping is also caused by: a Wi-Fi client roaming between access points (normal), a server with two cables and wrong bonding, a virtual machine that is moving.
@example 8:04 on Monday morning
All 300 workplaces have failed. The first reflex is to restart the core switch: four minutes, then the same. Second reflex: configuration. After 25 minutes, a trainee asks: “Was someone in the meeting room?” On Friday, a visitor had plugged both ends of a cable into two wall sockets, “so that it looks tidy”. The switch there was the only one without STP. One cable, 300 people, 31 minutes.
@check
? How do you find the point at which a VLAN is interrupted the fastest?
+ Follow the PC’s MAC address in the MAC tables from switch to switch
- Restart all switches
- Change the IP address
- Look at the DNS cache
= Where it is missing, the frame has not arrived.
? A storm is paralysing the network. What do you do first?
+ Disconnect the last cable plugged in or uplinks one after another
- Compare all configurations
- Update the firmware
- Reset the DHCP server
= Restore operation, then analyse.
? A MAC address jumps between two access points’ ports every few minutes. Is this a loop?
+ Probably not: a Wi-Fi client is roaming
- Yes, always
- Yes, unplug the core
- No, the switch is defective
= Assess who and how often.

== challenge | Challenge: four faults in the access network | 22
@lab access-faults

%% layer3-cases | Cases on Layer 3 | Addresses, routes, gateways.
== one-way | One-way connectivity and route changes | 13
@goals
- Test both directions separately
- Explain asymmetric paths and firewalls
- Compare routing tables before and after
@terms
- Way back: path of the reply, determined by the destination’s side
- Asymmetric routing: there and back are different
- Baseline: recorded normal state
@theory
### Every ping is two journeys
“Timeout” does not say which one failed. Find out:

- **Capture at the destination**: does the request arrive? Yes → the way there is OK, look at the way *back*.
- **Test from the other side**: pinging from B to A uses the same two paths, but the *error message* now comes from another router.
- **Counters** or an ACL with a log on routers in between.

Typical reasons for “there yes, back no”: destination has the wrong gateway; the last router lacks a route to the *source*; NAT; the destination’s firewall.
### Asymmetric and yet fine?
Two routes, there over A, back over B: for simple routing this is no problem and quite normal on the Internet. But a **stateful firewall** on path B sees a SYN-ACK without ever having seen a SYN, and discards it. Picture: ping works (ICMP is often handled more leniently), TCP does not. Solutions: symmetrical metrics, both firewalls with shared state, or only one path.
### Before and after
The most powerful question for routing faults is “what is *different*?” For that you need a **before**:

```
ssh r1 'show ip route' > r1-2026-05-04.txt        nightly, automatically
diff r1-2026-05-04.txt r1-2026-05-05.txt
< O    10.40.0.0/16 [110/20] via 10.255.0.2
> S    10.40.0.0/24 [1/0]    via 10.255.0.9
```

One glance: someone entered a static /24 that is more specific than the /16, and leads elsewhere. Three rules to remember when comparing: **longer prefix** beats everything, then **administrative distance**, then **metric**.
### Systematically along the path
At each router ask *two* questions: “How do you get to the destination?” and “How do you get to the **source**?”

```
show ip route 10.5.0.20      show ip route 10.1.0.10
```
@example 80 % work
After introducing a second line, “some websites” fail. ping works everywhere. Outgoing traffic is distributed over firewalls FW-A and FW-B, incoming traffic always arrives at FW-A. Every second connection that left through FW-B is unknown to FW-A. A capture on FW-A shows SYN-ACKs without a SYN. A shared state table between the two solved it.
@check
? A capture on the server shows incoming requests and outgoing replies. The client receives nothing. Where do you search?
+ On the way back from the server to the client
- On the way there
- At the DNS server
- At the client’s keyboard
= The way there is proven to be fine.
? Ping works through two paths, TCP connections do not. What is typical?
+ Asymmetric routing through stateful firewalls
- Wrong DNS records
- Defective cable
- Duplicate address
= One firewall sees only half of the handshake.
? Which route wins for 10.40.0.9: OSPF 10.40.0.0/16 or static 10.40.0.0/24?
+ 10.40.0.0/24
- 10.40.0.0/16
- Both alternately
- The default route
= The longer prefix.

== mtu-cases | MTU faults and other classics | 12
@goals
- Prove an MTU fault with two pings
- Choose the remedy
- Know a table of layer 3 symptoms
@terms
- Black hole: large packets disappear without a message
- PMTUD: Path MTU Discovery
- MSS clamping: router reduces the segment size agreed in the handshake
@theory
### The most deceptive fault
“Login works, then the page hangs.” “Small mails yes, with an attachment no.” “SSH connects, `ls` in a large directory freezes.” Everything *small* works, everything *large* does not.

**Two pings** prove it:

```
ping -f -l 1300 10.5.0.20      works
ping -f -l 1472 10.5.0.20      no answer
```

If instead you get “needs to be fragmented, MTU 1400”, path MTU discovery works, and applications adapt by themselves. If there is **silence**, somebody is blocking the ICMP message: a *black hole*. Then halve: 1386? 1430? With about seven attempts, you have the exact value.

| Path | Typical MTU |
|---|---|
| Ethernet | 1,500 |
| PPPoE (DSL) | 1,492 |
| GRE | 1,476 |
| WireGuard | 1,420 |
| IPsec | ~1,400–1,438 |
| VXLAN without adapted underlay | 1,450 |
### Remedies, best first
1. Permit ICMP “fragmentation needed” (type 3, code 4) or ICMPv6 “packet too big”.
2. Set the MTU on the tunnel interface correctly.
3. **MSS clamping** at the tunnel: `ip tcp adjust-mss 1360`. Helps only TCP, but immediately for everyone.
4. Enlarge the underlying MTU.
### Classics on layer 3
| Symptom | Cause |
|---|---|
| Only neighbours reachable | gateway missing or wrong |
| Only *some* neighbours reachable | mask too narrow |
| One remote network unreachable, for one PC | mask too wide |
| Works every other time | duplicate address, or two routes, one dead |
| `TTL expired` | loop: two routers point to each other |
| One host in a remote network fails, neighbours OK | more specific route, or its own gateway |
| Everything fails after 24 h | lease, ARP or timer |
@example The large invoice
After switching to a new VPN, small invoices arrive in the accounting system, large ones do not: “timeout”. The software company suspects the database, the database administrator the network. Two pings: 1,300 bytes yes, 1,472 no, no message. The new firewall “blocks ICMP for security”. MSS clamping solved it within a minute; permitting type 3 code 4 followed the next day, for UDP applications too.
@check
? ping with 1,300 bytes and DF works, with 1,472 there is no answer. What do you conclude?
+ The path has a smaller MTU, and the ICMP message is being blocked
- The destination is switched off
- The mask is wrong
- DNS is slow
= Black hole.
? Which measure immediately helps all TCP connections through a tunnel?
+ MSS clamping
- A longer DHCP lease
- A higher TTL
- More bandwidth
= Segments then fit from the beginning.
? A single host in a remote network is unreachable, its neighbours are reachable. Which two causes are likely? Choose two.
+ Its own default gateway is wrong
+ A more specific route leads part of the network elsewhere
- The default route of all routers is missing
- The internet line is full
= Everything shared works.

== challenge | Challenge: five sites, seven faults | 32
@lab five-sites

%% service-cases | Cases on Services | DNS, DHCP and beyond.
== internet-is-down | “The Internet is down” | 11
@goals
- Classify the complaint in three tests
- Interpret who is affected
- Communicate the result understandably
@terms
- Triage: rapid sorting by urgency and area
- Partial failure: only part of the users or functions is affected
@theory
### Three tests, one minute
```
1  ping <gateway>          → LAN, Wi-Fi, address
2  ping 9.9.9.9            → router, line, NAT
3  nslookup example.com    → DNS
```

| 1 | 2 | 3 | Fault is in |
|---|---|---|---|
| ✗ | ✗ | ✗ | PC, cable, Wi-Fi, DHCP, VLAN |
| ✓ | ✗ | ✗ | router, internet line, NAT |
| ✓ | ✓ | ✗ | **DNS** |
| ✓ | ✓ | ✓ | the *one* website, proxy, browser |

Whoever does not know it by heart writes it on a card for the help desk. After that, “the Internet is down” becomes “DNS server does not answer in branch 4”.
### Who is affected?
| Pattern | Look at |
|---|---|
| One person | device, port, account |
| One room / one floor | switch, access point, uplink |
| One VLAN across several floors | gateway, DHCP pool, ACL |
| All *new* ones, existing ones OK | DHCP pool empty, RADIUS, NAT table |
| All, one program | server, licence, certificate |
| All, everything | core, power, internet line, DNS |
| Every third attempt | one of three servers, one of three lines |

“Those who came early can work, those who came late cannot” → something is *used up*: addresses, licences, ports.
### Saying what is going on
Users do not need any technology but three things: *what does not work, what still works, when will there be news*.

> Websites cannot be opened by name at the moment in all branches. Mail on phones works by mobile data. Next information at 10:30.

A status page or an announcement saves 80 calls, during which you could be working.
@example Early risers and late risers
From 9:20, more and more people report “no Internet”. Those who came before 9 are working. Test 1 fails: address 169.254.x.x. The DHCP pool has 200 addresses, 200 assigned, lease 8 days; since yesterday, an exhibition with 60 visitors has been in the same network. Emergency measure: shorten the lease and extend the pool. Permanently: guests get their own network. The pattern “early versus late” had pointed to it before the first command.
@check
? ping to the gateway works, ping 9.9.9.9 works, nslookup gives a timeout. Where is the fault?
+ DNS
- Cable
- Internet line
- Web server
= Tests 1 and 2 exclude the rest.
? Everyone who came before 9 can work, everyone after cannot. What do you suspect?
+ A used-up resource such as the DHCP pool
- A cable break
- The core switch
- A wrong default route
= Existing leases continue.
? What does an announcement to users contain?
+ What does not work, what works, when there will be news
- The configuration of the router
- The name of the culprit
- A guarantee that it will never happen again
= And in their language.

== hidden-dependencies | Authentication, time and hidden dependencies | 12
@goals
- Recognise dependencies behind misleading messages
- Order tickets by impact
- Recognise common causes of several tickets
@terms
- Impact: number of people affected and damage per hour
- Urgency: how soon a solution is needed
- Major incident: fault with a large impact, own procedure
@theory
### Messages that lead astray
| Message | Actual cause |
|---|---|
| “Wrong password” | clock deviates > 5 minutes; domain controller not reachable, cached password |
| “Certificate invalid” on all sites | date of the PC; proxy that opens TLS |
| “Printer offline” | printer has a new address by DHCP |
| “Licence expired” | licence server not found (DNS) |
| “Database error” | storage network, MTU, full disk |
| “No permission” | group membership only applies after logging in again |
| Slow login (2 min) | wrong DNS server first, timeout, then the next one |

The message describes what the *program* noticed last, not what went wrong first. Ask: what does this program need *before* it gets to this point? Name → address → route → port → TLS (time!) → login → permission.
### Several tickets, one cause?
Between 8:00 and 8:20: “Wi-Fi rejects me”, “VPN does not work”, “the file server asks for my password”. Three teams, three tickets. Common denominator: *login*. The RADIUS/domain controller is off. Always look at the queue as a **whole** before working through it one by one.
### In what order?
Not by the time received, not by the volume of the caller, but by **impact × urgency**:

| | urgent | can wait |
|---|---|---|
| **many / customers** | 1 | 2 |
| **few** | 2 | 3 |

A shop that is losing sales comes before a managing director’s slow printer. Say so kindly and give *everyone* a time.

And: a 10-second solution (reactivate an account) may be squeezed in, if it does not interrupt the train of thought. But not five of them.
@example Eleven tickets, one empty battery
On Monday there are eleven tickets: VPN, Wi-Fi, time recording, door system, two servers. Four people start on four tickets. After 50 minutes, someone reads all eleven in one go: each one contains the word “certificate” or “login”. The time server had started in 2010 after a power failure, its battery was empty. All followers took over the time. One command, eleven solved tickets.
@check
? “Wrong user name or password”, but the password is right. What do you check first?
+ Time difference and reachability of the domain controller
- The keyboard only
- The printer
- The MTU
= Kerberos needs both.
? Three tickets in ten minutes: Wi-Fi login, VPN login, file server login. What do you do?
+ Look for the common cause: the login service
- Assign them to three teams and wait
- Work through them alphabetically
- Restart the Wi-Fi
= One denominator.
? Which ticket comes first?
+ The web shop is not reachable for customers
- The boss’s second screen flickers
- A new employee needs an account for next week
- One PC is slow
= Impact × urgency.

== challenge | Challenge: a morning’s ticket queue | 26
@lab ticket-queue

%% performance-cases | Performance Problems | Slow is harder than broken.
== four-causes | Bandwidth, latency, loss or server? | 14
@goals
- Separate four causes by measurement
- Calculate the limits of a single connection
- Read a capture for the place where time is lost
@terms
- Bandwidth-delay product: data that is on its way
- Time to first byte: time until the first part of the answer
- Utilisation: proportion of capacity used
@theory
### “Slow” has four fathers
| Cause | Sign | Test |
|---|---|---|
| **Bandwidth** | line at 95 %, large files slow, small things OK (at first) | utilisation graph |
| **Latency** | many small steps slow, large file OK | ping, number of round trips |
| **Loss** | jerky, throughput far below the line, worse with distance | mtr, repetitions |
| **Server** | first byte comes late, network quiet | time to first byte |

### Calculating limits
**Window**: a connection can never have more than one window on its way.

```
max = window / RTT       64 KB / 40 ms = 12.8 Mbit/s
```

(without window scaling, on any line, even with 10 Gbit/s)

**Loss**: rule of thumb by Mathis:

```
max ≈ (MSS / RTT) × 1.22 / √loss
1,460 bytes, 40 ms, 0.1 % loss:   292 kbit/s × 38.6 = 11.3 Mbit/s
the same with 2 ms RTT:           226 Mbit/s
```

One packet in a thousand! In the LAN nobody notices, across the ocean it is fatal. Modern algorithms (BBR, CUBIC) do better, but the tendency remains.
### Where does the time pass?
::capture id=slow | A report takes three seconds. Look at the times between request, confirmation and answer.

Three intervals:

1. SYN → SYN-ACK = **network** (one RTT)
2. Request → *first byte of the answer* = **server** + one RTT
3. First → last byte = **transfer**

If 2 is large and the ACK of the request came quickly, the *server* had the request and was thinking. This proof ends the dispute between the network and server teams with one file.
@example The server is thinking
“The reports take 3 seconds since the network change.” The capture: SYN-ACK after 30 ms, request confirmed after 30 ms, then 2.87 seconds of *silence*, then the data. The network delivered in 30 ms each time. The database was missing an index since an update on the same weekend. Both teams had made a change; without measurement, both would have remained suspects.
@check
? A line is at 15 % use, ping 90 ms, a large file is fast, opening a form with 60 small queries is slow. Cause?
+ Latency × number of round trips
- Bandwidth
- Server load
- DNS
= 60 × 90 ms = 5.4 s.
?input How many Mbit/s at most does a connection reach with a window of 64,000 bytes at an RTT of 80 ms (one decimal place)?
+ 6.4
= 512,000 bits / 0.08 s.
? A request is confirmed after 20 ms, the first byte of the answer comes after 4 s. What limits?
+ The server
- The line
- The switch
- The client’s cable
= The network has shown that it can answer in 20 ms.
@practice Where are the seconds? | capture id=slow
Read the times.
? How long does the network need for one round trip (packets 1 and 2)?
+ 30 ms
- 3 s
- 2.87 s
- 0.3 ms
= SYN → SYN, ACK.
? Which packet contains the first data of the answer?
+ 6
- 2
- 4
- 16
= At 2.9304 s, after a long silence.
? What does the loss in packets 8 to 14 cost in this case?
+ About 30 ms
- About 3 s
- About 1 s
- Nothing can be determined
= One round trip until the fast retransmission. Not the cause of the slowness.

== iperf-bufferbloat | Measuring with iperf, and bufferbloat | 13
@goals
- Set up valid throughput tests
- Recognise and reduce bufferbloat
- Interpret contradictory measurements
@terms
- iperf3: tool that measures pure network throughput between two computers
- Bufferbloat: excessive queues that drive up latency
- SQM: Smart Queue Management, for example fq_codel or CAKE
@theory
### Measuring without a hard disk
Copying a file measures network **plus** two hard disks plus the protocol. `iperf3` creates data in memory and thus only measures the network:

```
server:   iperf3 -s
client:   iperf3 -c srv              one TCP connection
          iperf3 -c srv -P 8         eight in parallel
          iperf3 -c srv -R           opposite direction
          iperf3 -c srv -u -b 50M    UDP with 50 Mbit/s: measures loss and jitter
```

| Result | Interpretation |
|---|---|
| one stream 90, eight streams 700 | line OK; window or loss limits the single one |
| one stream = eight streams = 94 | a **100 Mbit/s** link in the path |
| there 900, back 40 | one direction disturbed: duplex, fibre |
| UDP 50 Mbit/s: 4 % loss | too much for the path, or faulty |

Pay attention: at least 20–30 s; test *outside* of peak hours and also in them; no Wi-Fi in the test path if you want to measure the line; a 940 Mbit/s result on gigabit is **100 %** (headers).

**Speed tests on websites** measure the way to *this one* test server with many parallel connections. Good for an impression, not for evidence.
### Fast and yet sluggish: bufferbloat
Speed test: 95 of 100 Mbit/s. But as soon as someone uploads, video calls break up. Test:

```
ping 9.9.9.9 without load        14 ms
ping 9.9.9.9 during an upload   640 ms     ← bufferbloat
```

The router has a huge buffer in front of the slow uplink. TCP fills it completely, since nothing is ever lost. Every other packet queues behind it. 1 MB of buffer at 10 Mbit/s = 800 ms.

**Remedy**: make the queue where you *control* it, and keep it short:

1. SQM (fq_codel, CAKE) on the router, set to about 90–95 % of the line’s rate.
2. If that is not possible: limit large uploads.
3. Or QoS with a preferred queue for voice.

A larger line only shifts the problem: it takes longer until it is full, but it does get full.
@example 100 Mbit/s and unusable
A family has 100/10 Mbit/s. When photos are being uploaded, nothing works any more. The provider measures: “Your line is perfect.” It is: 100/10. During the upload, ping rises to 1.1 s. After switching on SQM at 95/9.5 in the router: ping under load 24 ms, upload 5 % slower, nobody notices the difference. No new tariff, no visit.
@check
? iperf3: one stream 94 Mbit/s, eight streams together 94 Mbit/s. All devices are supposed to be gigabit. What do you suspect?
+ A link in the path has only negotiated 100 Mbit/s
- Too small a window
- Loss by distance
- A slow hard disk
= Exactly the net value of Fast Ethernet.
? One stream 60, ten streams 580 Mbit/s. What does this say?
+ The line is OK; a single connection is limited by window or loss
- The line is defective
- The server is too slow
- The cable is damaged
= The sum shows the capacity.
? ping rises from 12 to 500 ms during an upload. What helps most?
+ Queue management on the router slightly below the line rate
- A new cable
- A different DNS server
- A longer ping
= Bufferbloat.

== challenge | Challenge: find the bottleneck | 12
@text
Transfer PC → backup server: only 11 MB/s. Path: PC –1G– SW1 –10G– CORE –1G– FW –1G– SW9 –1G– SRV. Measurements with iperf3 (one stream / eight streams, Mbit/s):

```
PC   → CORE test host:     941 / 941
CORE test host → SRV:       94 /  94
CORE test host → SW9 host: 938 / 940
SW9 host → SRV:             94 /  94
SRV hard disk (local):     180 MB/s write
CPU firewall 22 %, CPU server 9 %
SRV: ethtool eth0 → Speed: 100Mb/s, Duplex: Full, Link partner: 10/100/1000 supported
SW9 port 7 (SRV): 0 CRC, connected 100 full
```
@quiz
? On which section is the bottleneck?
+ SW9 – SRV
- PC – SW1
- CORE – FW
- FW – SW9
= Everything up to SW9 reaches about 940.
? Why do eight streams not help?
+ The link itself is limited to 100 Mbit/s
- The window is too small
- The firewall counts streams
- iperf cannot do that
= Same total.
? What is the most probable cause, since both sides support gigabit?
+ A cable with a damaged pair, or only four wires connected
- Wrong VLAN
- A full hard disk
- Too long an MTU
= 100 Mbit/s needs two pairs, gigabit four.
? 11 MB/s corresponds to how many Mbit/s roughly?
+ 88
- 11
- 110
- 940
= × 8; about what remains of 94 after the file protocol.
? After replacing the cable: 940 Mbit/s. What throughput can the backup be expected to reach?
+ About 110 MB/s
- 180 MB/s :: The network is now the limit.
- 940 MB/s
- 11 MB/s
= 940 / 8 = 117, minus protocol overhead.

%% wireless-vpn-cases | Remote Users | Home networks and tunnels.
== remote-diagnosis | The home network as an unknown | 12
@goals
- Guide a user through remote diagnosis
- Separate home network, line and company
- Recognise typical causes at home
@terms
- Remote diagnosis: examining without access to the device
- Hotspot test: trying the same with the phone’s mobile connection
@theory
### You cannot see it
At home, the user is the eyes and hands. They do not know what a gateway is and do not have to. Rules for the conversation:

- **One** instruction at a time, and wait for what they see. “What does it say now?”
- Describe *where* and *what it looks like*, not what it is called: “the grey box with the lamps”.
- Have things read out, do not ask “Is everything OK?”
- Never make them feel stupid. Whoever feels stupid says “yes” to everything.
### The two best questions
1. **“Does it work with the phone’s hotspot?”** This replaces the entire home network and the line in 30 seconds. Works → problem at home. Does not work → device, VPN or company.
2. **“Does it work if you connect the laptop by cable?”** Separates Wi-Fi from the line.

| Hotspot | Cable | Cause |
|---|---|---|
| ✓ | ✓ | Wi-Fi at home |
| ✓ | ✗ | router or line |
| ✗ | ✗ | laptop, VPN, company |
### Typical at home
- Router in the basement, study in the attic. Repeater in the dead spot.
- Bufferbloat: someone is uploading.
- **Address collision**: the home uses 192.168.1.0/24, and so does the company’s server network.
- Provider’s router with “parental control” or a filter that blocks VPN.
- Mesh system *behind* the provider’s router: two NATs.
- 40 devices, and one is constantly downloading updates.
### Collecting data without fuss
Prepare a small script that the user double-clicks: `ipconfig /all`, `route print`, ping to gateway, 9.9.9.9 and the VPN gateway, traceroute, Wi-Fi signal (`netsh wlan show interfaces`) → one text file. That saves 20 minutes of dictation and typing errors. Explain what it contains.
@example “Is the lamp green?”
Help desk: “Is the router OK?” User: “Yes.” Twenty minutes later it turns out that the user was looking at the *Wi-Fi repeater*. From then on, the help desk asks: “What does it say on the box? Which lamps are on, and what is written underneath?” The answer: “Internet: red.” One minute.
@check
? VPN does not work at home, but works with the phone’s hotspot. Where is the cause?
+ In the home network or line
- In the VPN gateway of the company
- In the user account
- In the laptop
= Laptop, account and gateway are the same in both cases.
? Which formulation is best on the telephone?
+ “Please read out to me what is on the screen now.”
- “Is everything OK?”
- “Check the default gateway.”
- “Did you do something wrong?”
= Observation instead of evaluation.
? A home office uses 192.168.1.0/24, the company’s servers are in 192.168.1.0/24 too. What happens?
+ The laptop looks for the servers in the home LAN
- The VPN doubles the speed
- Nothing, NAT solves it by itself
- The router switches off
= Local wins over the tunnel, unless a more specific route exists.

== vpn-nothing-works | VPN connects, nothing works – and calls from home | 13
@goals
- Check routes, DNS and MTU in this order
- Separate Wi-Fi, line and service for calls
- Use statistics from the application
@terms
- Tunnel route: network that goes into the VPN
- DNS suffix: helps with short names
- Relay: detour through a server for video calls
@theory
### The icon is green, nothing works
Green means: *login successful*. Nothing more. Three checks:

| # | Test | Fails → |
|---|---|---|
| 1 | `route print` / `ip route get 10.1.0.20` | route missing: split-tunnel list incomplete, collision |
| 2 | `ping 10.1.0.20` (address) | route there, or way *back*: does the server network know the VPN address range? firewall behind the VPN? |
| 3 | `nslookup files.firm.test` | DNS goes to the home router instead of the company |
| 4 | `ping -f -l 1300`, then `1372` | MTU |

By symptom:

- **Nothing by name, everything by address** → 3
- **Login OK, large files or pages hang** → 4
- **One server fails, others OK** → 1 (missing network) or a firewall rule
- **Works for 1 hour, then no longer** → key renewal, session limit
- **Colleague OK, I am not** → group / permission
- **Everything in the VPN OK, but no Internet** → full tunnel without a way out at the company
### Calls from home
Every section can be the culprit:

```
headset –Bluetooth– laptop –Wi-Fi– router –line– Internet –service– other participants
```

1. **Only I am bad, for everyone else** → my side. Look at the statistics in the application: loss, jitter, RTT, *relay or direct*, UDP or TCP.
2. ping to the **own router** during the call: jumps > 30 ms? → Wi-Fi.
3. ping to 9.9.9.9 during the call: only this one jumps? → line, bufferbloat.
4. Both calm? → headset, CPU, service.
5. One participant is bad for *everyone* → *their* side.

Immediate measures for the user: cable instead of Wi-Fi, camera off (frees 90 % of the bandwidth), take the call out of the VPN (split tunnel), close the cloud backup.
@example Every hour on the hour
A user’s VPN drops at 9:00, 10:00, 11:00. Collected data: only on days with cable, never with Wi-Fi, therefore not the VPN gateway. The laptop is connected to a docking station; its driver has a power-saving timer of 60 minutes without *input at the network card*… A driver update. The colleague who had asked “cable or Wi-Fi?” had halved the search space with one question.
@check
? VPN connected. ping 10.1.0.20 works, \\files does not open by name. What do you check?
+ Which DNS server is being asked for internal names
- MTU
- The route to 10.1.0.0/16
- The password
= By address the path works.
? During a call, ping to the home router jumps between 3 and 400 ms. Where is the problem?
+ In the Wi-Fi
- In the internet line
- In the video service
- In the VPN
= The first section is already bad.
? Login OK, small pages OK, large ones hang through the VPN. What is probable?
+ MTU
- DNS
- Wrong group
- Home router off
= ESP or TLS overhead.

== challenge | Challenge: three home offices by phone | 12
@text
Three callers, collected data:

**A (Amir):** VPN green. Intranet by name: “not found”. `ping 10.1.0.20`: 34 ms. `nslookup intra.firm.test`: *Server: 192.168.0.1 … Non-existent domain*.

**B (Bea):** VPN green. Mail yes, opening files from the server hangs at 0 %. `ping -f -l 1300 10.1.0.20` OK, `-l 1372`: timeout. New DSL provider since Monday (PPPoE).

**C (Chris):** Calls jerky in the evening. `ping router`: 2–4 ms. `ping 9.9.9.9`: 15 ms, during the call 480–900 ms. Two children, game console “downloading an update”.
@quiz
? What is Amir’s cause?
+ Internal names are sent to the home router instead of the company’s DNS
- The route is missing
- The intranet server is off
- MTU
= The answer comes from 192.168.0.1.
? Where do you repair this?
+ In the VPN profile: DNS server and domain firm.test for the tunnel
- In Amir’s hosts file, for every name
- At Amir’s router
- In the public DNS
= Once for everyone.
? What is Bea’s cause?
+ The MTU of the path has become smaller, large packets are lost
- Password expired
- Server full
- DNS
= PPPoE takes 8 bytes, and the tunnel was set too tightly.
? What do you change so that the next user does not call?
+ Reduce the tunnel MTU and MSS clamping on the VPN gateway
- Tell Bea to change providers
- Compress files
- Reduce only Bea’s Wi-Fi speed
= For all paths, not only hers.
? What is Chris’s cause, and which immediate remedy do you suggest?
+ Bufferbloat: pause the download, then switch on queue management in the router
- Wi-Fi: buy a repeater :: ping to the router is calm.
- VPN: reinstall
- The video service: wait
= Wi-Fi 2–4 ms, line 900 ms.

%% documentation-escalation | Documentation and Escalation | Faults solved once, not five times.
== tickets | Useful tickets and good escalation | 12
@goals
- Record facts, tests and results
- Hand over so that nobody starts from scratch
- Write knowledge entries that are found
@terms
- Ticket: record of a fault from report to solution
- Escalation: handing over to someone with other knowledge or powers
- Knowledge base: collection of solved cases
@theory
### Two tickets on the same fault
> **Bad:** “VPN does not work. Please check. Urgent!!!”

> **Good:**
> **Problem:** Since 2026-05-04 08:10 (UTC+2), no site-to-site tunnel HQ ↔ Graz. 40 people without ERP. Vienna unaffected.
> **Changed:** Firmware of the Graz firewall on the evening before (CHG-311).
> **Tested:** ping to the public address 203.0.113.9 OK. IKE log HQ: `NO_PROPOSAL_CHOSEN`. Restart of the tunnel on both sides: no change.
> **Assumption:** New firmware has removed DH group 14 from the default.
> **Next step:** Compare proposals. **Workaround:** ERP through the web portal, users informed 08:40.

The second one can be read by someone at 3 a.m. and continued immediately.
### What belongs in it?
| Field | Contents |
|---|---|
| Who, where, since when | with time zone |
| Expected / observed | wording, screenshot |
| Impact | number, damage, workaround |
| Tests **with results** | also what was *excluded* |
| Changes | before and during |
| Status | who is doing what until when |

The negative results are the most valuable: they save the next person the repetition.
### Escalating
**When?** Time limit reached; no more ideas; no rights; larger impact than thought. *Early* is professional, not a weakness.

**How?** Handing over *personally* (call), not only by moving the ticket. A sentence each: what is broken, what is certain, what has been excluded, what I need from you. Stay reachable for queries.

**To providers and manufacturers**: line number, times, measurements from both ends, *concrete question*. “Please check optical levels on circuit 4711 at your end; ours show −29 dBm since 14:02” gets a different answer from “line slow”.
### Knowledge that is found
Title = the **symptom** in the user’s words, not the cause. Nobody searches for “PMTUD black hole”, but for “large attachments hang in VPN”. Then: cause, solution, how to check, date.
@example Four hours, the third time
A fault with the access control occurs in January, June and November. Each time, someone searches for four hours. In November, by chance the same person as in June: “Hang on, I know this!” In June, the ticket contained only “solved”. The solution would have been one line: *restart service X on server Y after its certificate renewal*. Eight hours for a line that nobody wrote.
@check
? Which information in a ticket saves the next person the most work?
+ Tests already carried out with their results
- “Urgent!!!”
- The job title of the reporter
- A guess without a test
= Including what has been excluded.
? When is it right to escalate?
+ When the agreed time has expired or knowledge or rights are missing
- Only when everyone has gone home
- Never, it is a weakness
- Immediately with every ticket
= Set the limit beforehand.
? What should the title of a knowledge entry be?
+ The symptom in the words of those who search
- The internal error number only
- The name of the author
- The cause in technical terms only
= Otherwise nobody finds it.

== reviews | Post-incident reviews | 11
@goals
- Create a timeline
- Ask for the causes behind the cause
- Derive measures that are actually carried out
@terms
- Timeline: sequence of facts with times
- Root cause: condition without which it would not have happened
- MTTD / MTTR: mean time to detect / to repair
@theory
### Reconstructing without a judge
**Timeline** first, only facts, with sources:

```
09:02  Change CHG-420 on CORE-1 (log)
09:03  OSPF neighbours lost (syslog)            ← fault begins
09:19  First call at the help desk (ticket)     ← 16 minutes undetected
09:31  Monitoring: mail alarm                   ← monitoring slower than users!
09:50  Cause suspected in the provider’s network (chat)
10:35  Someone reads the change log             ← 45 minutes in the wrong direction
10:41  Rollback, everything OK
```

Three intervals: until *detection*, until *diagnosis*, until *repair*. The repair took 6 minutes, everything else 93. Where is improvement worthwhile?
### Five times “why?”
Neighbours lost → why? Wrong area number. → Why did it get through? No second look. → Why? The change was considered “small”. → Why did nobody notice immediately? No test after the change. → Why did the search take so long? The person looking did not know about the change.

There are always **several** causes. Stop at what you can *change*, not at a person.
### Measures
| Bad | Good |
|---|---|
| “Be more careful” | Template for OSPF changes with a check command. *Lea, 15 May* |
| “Improve monitoring” | Alarm on neighbour loss after 60 s by text message. *Omar, 8 May* |
| “Communicate better” | Every change is posted in the #changes channel *beforehand*. *From now on, all* |

Three measures that are carried out beat fifteen in a table. Enter them as tickets, and look at them again after four weeks.

Also ask: **what went well?** And: where were we just lucky?
@example The measure that was never carried out
In March, a review resolves: “Set up BPDU guard on all user ports.” In September, a loop paralyses the building. In the review, someone digs out the March minutes. The measure had no name and no date; everyone thought someone else was doing it. Since then, measures without a name are not written down. The list has become shorter and is empty every month.
@check
? In the timeline above, how long did the fault last before the first person in IT knew about it?
+ 16 minutes
- 6 minutes
- 99 minutes
- 1 minute
= 09:03 to 09:19.
? Which measure is formulated well?
+ Alarm on neighbour loss after 60 s by text message, Omar, 8 May
- Improve monitoring
- Everyone be more careful
- Find the culprit
= Concrete, with a name and date.
? Why does one ask “why?” several times?
+ To get from the trigger to changeable conditions
- To put pressure on the person
- To fill the report
- Because five is prescribed
= “Human error” is the beginning of the analysis, not the end.

== challenge | Challenge: from chat chaos to a report | 12
@text
Chat, Tuesday 2026-05-05 (all times local, UTC+2):

```
10:07 Ina:   does the shop work for you?? customers are calling
10:08 Raj:   nope. 502
10:09 Ina:   raj did you do something
10:12 Raj:   only the cert this morning, 9:55, that’s got nothing to do with it
10:15 Tom:   restarting lb1
10:18 Tom:   back up, still 502
10:21 Raj:   ping to app1 app2 fine, port 8443 open on both
10:26 Lea:   lb log: “upstream certificate verify failed: unable to get issuer”
10:27 Raj:   ohhh. new cert on app1+2 is from the new internal CA. lb only knows the old one
10:33 Lea:   added new CA to lb1, reload. works
10:34 Ina:   yes!! orders coming in again
10:52 Tom:   lb2 has it too now, just in case
```
Order statistics: last order before the failure at 09:56, normal: 3 per minute.
@quiz
?input When did the failure begin (hh:mm)?
+ 09:56
+ 9:56
+ 09:55
+ 9:55
= Not at 10:07: that is when it was noticed.
?input How many minutes did the failure last, from 09:56 to 10:33?
+ 37
= Of these, 11 undetected.
? How would you describe the cause?
+ The new certificates of the application servers came from a CA that the load balancer did not trust
- Raj made a mistake
- lb1 was defective
- 502
= Condition instead of person.
? Which step had no effect and should nevertheless be in the report?
+ Restart of lb1 (10:15–10:18)
- Adding the CA
- Lea’s look at the log
- The change at 9:55
= It cost time and additionally interrupted other sites on it.
? Which measures do you propose? Choose all that apply.
+ Distribute the new CA to all systems before the first certificate is issued
+ Test the shop from outside after each certificate change
+ Alarm when no orders arrive for 3 minutes
- Forbid Raj to change certificates
= Prevention, immediate detection, business view.
?input About how many orders were lost at 3 per minute?
+ 111
= 37 × 3. This figure makes the measures easy to justify.

%% full-scenarios | Full Troubleshooting Scenarios | Several faults, one clock.
== under-pressure | Working under time pressure | 11
@goals
- Prioritise with incomplete information
- Decide between workaround and cause
- Keep an overview of several faults
@terms
- Workaround: restores the function without removing the cause
- Technical debt: makeshift solution that has to be tidied up later
- Incident command: one person coordinates, others work
@theory
### The first five minutes
1. **Breathe** and read *everything* there is. The rush to the first command is the most expensive one.
2. **Impact**: what costs the most per minute? People > customers > production > office.
3. **Changes** in the last 24 hours? In over half of all failures, the answer lies there. If the time fits: roll back *first*, analyse afterwards.
4. **Roles**: who leads, who informs?
5. **Clock**: “If we have no lead in 20 minutes, we do X.”
### Workaround or root cause?
| Situation | Decision |
|---|---|
| Customers are standing still, a workaround takes 5 minutes | workaround, *secure traces beforehand* |
| Cause is clear, repair takes 5 minutes | repair |
| Workaround endangers security (“firewall off”) | no |
| Fault recurs, each time the same workaround | time for the cause |

Each workaround becomes a ticket: *what, why, until when, who dismantles it?* Otherwise the temporary static route lives for eleven years and causes the next failure.
### Keeping track of several faults
A sheet, three columns:

| Observation | Hypothesis / test | Status |
|---|---|---|
| ANN no address | port? cable? | ✓ port was off 10:04 |
| CEM wrong VLAN? | mac table | open |
| Nobody on the Internet | default route | being tested, Lea |

One fault hides the next. After *every* repair, test again **from the beginning**, not only the corrected point.
### Tiredness
After four hours, the error rate rises sharply. Organise changeovers; let nobody make a change to the core alone at 3 a.m. Four eyes: one reads aloud, one types.
@example Rolled back after nine minutes
11:00: a new firewall version. 11:04: customers report missing images. The team argues whether this is connected. The incident leader decides: “The time fits. We roll back, and then we clarify.” 11:13: everything OK. The analysis the next morning shows a changed handling of HTTP/2. It took three hours. Three hours in which *nobody* was waiting.
@check
? A failure began three minutes after a change. The connection is unclear. What do you do?
+ Roll back the change, then analyse
- Discuss first whether it is connected
- Make further changes
- Wait until someone finds proof
= If the time fits, this is the cheapest test.
? What must happen with every workaround?
+ It is recorded with a reason, a person responsible and an end date
- It remains for ever
- It is kept secret
- It is applied three times
= Otherwise it becomes the next cause.
? You have repaired one of several faults. What then?
+ Test again from the beginning
- Assume that the rest solves itself
- Go home
- Reverse the repair
= Faults hide each other.

== multiple-faults | Several independent faults | 12
@goals
- Recognise that there is more than one fault
- Verify each repair on its own
- Prove restoration completely
@terms
- Masking: one fault hides another
- Acceptance test: list of checks that must all succeed
- Regression: something that worked before is broken
@theory
### How do you recognise several faults?
- **One** cause does not explain *all* observations. If you need the phrase “and strangely enough …”, there are probably two.
- After a clear, proven repair, the *error message* has changed, but it still does not work. That is **progress**, not failure: the packet gets further.
- Different groups have different symptoms.

After a move, power failure or major change, assume several faults from the start.
### Follow the packet
For each complaint, one path, one packet:

```
link → VLAN → address (DHCP: relay, pool) → gateway → route → NAT/firewall
     → route back → DNS → service
```

Go along it and stop at the *first* fault. Repair. Start at the beginning again. This way, seven faults never seem like a mountain, but like seven small steps.

Changing error messages as a guide:

| Before | After | Meaning |
|---|---|---|
| no address | address present | layers 1–2 and DHCP OK |
| timeout | *refused* | path OK, service missing |
| *could not resolve* | timeout | DNS OK, path missing |
| *refused* | page | done |
### Proving restoration
Before you say “everything OK”: go through a **list**, from the *users’* point of view, and all of it, including what was not affected. Because a repair can destroy something else (*regression*).

> All VLANs: address, gateway, DNS, internal page, external page. Inbound: website from outside. Telephones: in, out. Printer. *And*: what should be blocked is still blocked.

This list is best written on a quiet day.
@example Five faults, one move
After moving to a new building, nothing works. The team looks for *the* cause for two hours. Then someone draws the path on a whiteboard and starts with one PC: port off. Next: wrong VLAN. Next: relay to the old address. Next: NAT list. Next: DNS record. Five small faults, each solved in five minutes, as soon as nobody was looking for the *one* large one.
@check
? After a repair, the message changes from “could not resolve host” to “connection timed out”. What does this mean?
+ Progress: DNS works, now the path is missing
- The repair was wrong and must be undone
- Nothing
- The server refuses
= The next fault becomes visible.
? When do you suspect several faults?
+ When one cause does not explain all observations
- Never, there is always one
- Only on Fridays
- When a user is affected
= Particularly after moves and major changes.
? What belongs to an acceptance test after an incident? Choose all that apply.
+ Functions that were affected
+ Functions that were not affected
+ What is supposed to be blocked
- Only the last thing repaired
= Look for regressions, too.

== challenge | Final scenario: ten hidden faults | 45
@lab final-ten

%% exam | Troubleshooting: final assessment
? A user reports “nothing works”. What is your first question?
+ What exactly do you see on the screen?
- Have you restarted?
- Which switch are you connected to?
- Who was that?
= Observation before interpretation.
? Two of three neighbours on the same switch work, one does not. What is excluded?
+ The switch’s uplink and the router
- The PC of the one affected
- Its cable
- Its port
= Shared components work.
? What do you do if a change has not helped?
+ Undo it before the next one
- Leave it
- Add two more
- Restart the router
= One difference at a time.
? mtr: hop 4 shows 55 % loss, hops 5 to 8 show 0 %. Interpretation?
+ Hop 4 answers only to a limited extent, no real loss
- Hop 4 is defective
- The line loses 55 %
- The destination blocks ICMP
= Loss must continue to the end.
? “Connection refused” on port 443. Which statement is certain?
+ A host has answered, nothing is listening on the port
- The host is switched off
- The route is missing
- A firewall is silently discarding
= RST received.
? One PC has 10.20.1.15/16 in a /24 network. What does it notice?
+ Other internal subnets of 10.20.0.0/16 are unreachable
- The Internet does not work
- Nothing works
- Only DNS fails
= It considers them local.
? A port has negotiated 100 Mbit/s and shows CRC errors. Cause?
+ Damaged cable
- Wrong gateway
- Full DHCP pool
- DNS
= Layer 1.
? All switches flicker, CPU 100 %, MAC flapping in the log. First measure?
+ Disconnect the cable or uplink added last
- Read the configuration of all switches
- Exchange the DNS server
- Update the firmware
= Interrupt the loop.
? Requests reach the server, replies leave it, the client sees nothing. Where do you look?
+ At the way back
- At the way there
- At the client’s browser
- At the web server software
= Test both directions separately.
? ping -f -l 1300 OK, 1472 no answer. What is it?
+ An MTU problem with a blocked ICMP message
- Loss by interference
- Wrong mask
- A loop
= Black hole.
? Gateway OK, 9.9.9.9 OK, name fails. Which service?
+ DNS
- DHCP
- NAT
- NTP
= Three tests, one minute.
? One stream 80, eight streams 610 Mbit/s. What limits the single stream?
+ Window or loss
- A 100 Mbit/s link
- The hard disk
- The number of users
= The line itself has capacity.
? The request is confirmed after 25 ms, the answer comes after 6 s. Who is responsible?
+ The server or its database
- The network
- The switch
- The cable
= The network answered in 25 ms.
? What helps to find out within 30 seconds whether a home network is to blame?
+ Trying it with the phone’s hotspot
- Reinstalling the laptop
- A new router
- A DNS change
= Everything else remains the same.
? What is a good result of a post-incident review?
+ Few concrete measures with a name and date
- The name of the culprit
- “Be more careful”
- A 40-page document without follow-up
= So that something changes.
