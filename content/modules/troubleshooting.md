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
- The network in the office is broken :: Nobody can test this sentence.
- The switch on the first floor must be replaced :: That is a remedy and not a problem.
- Users are dissatisfied with the speed since spring :: Who, where, what exactly?
+ Since 14:00, three PCs on ACC-2 get no address, all others do
= Who, where, since when, what, and what works.
? Why is the question “who is not affected?” so valuable?
- It calms the users down while you are searching :: Pleasant, but not the reason.
+ It excludes everything that both groups share
- It finds the person who caused the fault :: You are looking for a place, not for a person.
- It makes the documentation of the case unnecessary :: The answer belongs in it.
= The fault lies in what they do not have in common.
? A user says “the server is down”. What do you ask?
+ What exactly is on the screen
- Which server they mean, and then restart it :: You would act on an interpretation.
- When they last changed their password :: This question already assumes a cause.
- Nothing, as they are sitting in front of it :: They see a message and not the server.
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
### Draw the tree and close branches
Write the possible causes next to each other, like branches. A good check is not the one that confirms your favourite, but the one that closes the most branches per minute. Try it with the case below: every observation costs time, and some of them close nothing at all.

::casefile case=1 | Ask, rule out, and click the cause only when one branch is left.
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
- It takes long enough to be thorough :: A test of five seconds can be worth more.
- It always confirms the assumption :: Then you learn nothing new.
+ Its result can refute the assumption
- It changes several settings at once :: Then you do not know which one it was.
= Otherwise you learn nothing.
? A change has not helped. What do you do?
- Leave it, it does no harm :: It becomes the next riddle.
+ Undo it, then try the next one
- Make further changes quickly :: Soon nobody knows the state any more.
- Restart all devices to be safe :: This destroys the traces.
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
- The Internet in room 31 has been broken since yesterday afternoon :: News and mail open.
- The travel expenses server has failed for the whole company since yesterday :: Jan can use it.
- The user has the wrong browser for the travel expenses page :: Marta has the same fault.
+ Since the move, the expenses page times out for two people; the rest works
= Everything that is known, nothing that is not.
? Which hypothesis fits best?
- The server is switched off :: Jan can reach it.
+ Room 31 is in a VLAN without access to the server
- The name server no longer answers in the entire building :: Other pages open.
- The network cable of this workplace is defective :: Other pages open.
= New location, one target affected, timeout instead of refusal.
? Which test can refute it the fastest?
+ Compare the IP address in room 31 with Jan’s
- Restart the expenses server during a break :: Jan is working on it, and nothing is refuted.
- Replace the switch that serves the third floor :: Hours of work for a guess.
- Reinstall the browser on both computers :: The hypothesis is not about the browser.
= Same subnet? Then the hypothesis is wrong.
? The user in room 31 has 10.8.31.x, Jan 10.8.12.x. The firewall has a rule: 10.8.12.0/24 → expenses, 443. What do you do?
- Enter `permit ip any any` until the case is closed :: The firewall would then be useless.
- Move the user back to room 12 :: This avoids the problem and does not solve it.
+ Clarify who may have access, extend the rule, test, document
- Give the user a static address from 10.8.12.0/24 :: It does not work in this VLAN.
= The smallest suitable change.
? “That has nothing to do with it.” What do you learn from this?
- Users are unreliable when it comes to technology :: This one told you exactly what was needed.
- Moves within a building should be prohibited in future :: They only need to be planned.
- It is better not to ask any more questions :: This question solved the case.
+ Always ask about changes and judge the answer yourself
= The most important information was in the subordinate clause.

%% documentation-baseline | Before the Fault | Know what is normal.
== know-before | What you must know beforehand | 33
@goals
- Name the three documents that save the most time during a fault
- Keep a change log that really helps the search
- Get an overview of an undocumented network in ten minutes
@terms
- Network diagram: drawing of devices, links, networks and addresses
- Change log: list of who changed what, when and why
- LLDP: protocol with which neighbouring devices introduce themselves
@theory
### Three sheets that you will miss
During a fault, half of the time does not go into repairing but into questions such as “where does this cable go?”. Whoever has answered them beforehand starts with the search at once. Three sheets are enough to begin with:

| Sheet | Contains | Saves you from asking |
|---|---|---|
| **Diagram** | devices, ports, VLANs, networks, gateways | “Which way does the packet take?” |
| **Address plan** | network, mask, purpose, fixed addresses, DHCP range | “Is this address right?” |
| **Dependencies** | which service needs which other one | “Why does the VPN fail together with the Wi-Fi?” |

Keep them where you can reach them **without the network**: printed in the server room, or on the laptop. A wiki that runs on the failed server helps nobody.

A diagram that is 90 % right is worth more than a perfect one that nobody updates. Write the date on it. If the date is two years old, treat every line as an assumption.
### A change log for the worst hour
Most failures follow a change. So the first question after “who is affected?” is “what was changed?”, and the log must answer it in one glance. Four fields per line are enough:

```
2026-05-04 17:40  Omar   FW-GRAZ   firmware 7.2 → 7.4     back: image 7.2 in slot B
2026-05-05 07:55  Lea    ACC-2     port 14: VLAN 10 → 20  back: switchport access vlan 10
```

- **Time with the minute**, so that it can be compared with the log of a device.
- **Device and exact place**, not “switch upstairs”.
- **Old value and new value.** “VLAN changed” is no help.
- **The way back**, written down *before* the change. Whoever has to think it up at 3 a.m. will make the next mistake.

Small changes belong in it as well. “I only plugged in a cable” is the beginning of many long nights.
### Ten minutes in an unknown network
Sometimes there is nothing at all. Then let the devices tell you, from the inside to the outside:

1. **Your own PC**: `ipconfig /all` gives network, gateway, DNS and DHCP server.
2. **The neighbours**: `arp -a` after a few pings shows who lives here.
3. **The switch**: `show lldp neighbors` names device and port at the other end of each cable, `show mac address-table` shows what is behind a port.
4. **The router**: `show ip route` and `show ip interface brief` are the map of all networks.
5. **Draw while you look.** After ten minutes, you have a sheet on which the fault can be marked.

Take this sheet with you afterwards and make it a real diagram. The next fault will come.
@example The cable without a label
In a practice, the telephones are dead. The technician does not know the building. There is no diagram, but in the cabinet hangs a sheet with the date of last March: “port 23: lift, port 24: uplink to cellar, telephones”. In the log book: “yesterday 16:20, painter moved cabinet in cellar”. The technician walks straight to the cellar, and the plug is half pulled out. Seven minutes including the stairs. The sheet had been written by someone who no longer works there, in a quarter of an hour.
@check
? The change log says “VLAN changed, 5 May”. What is missing most?
- The signature of the head of the department :: It does not help anyone to find the fault.
+ Port, old value and time of day
- A longer explanation of what a VLAN is :: Everyone who reads the log knows that.
- The model number of the switch and its firmware :: It is in the inventory.
= Only with these can you compare it with the symptoms and take it back.
? Where should the network diagram be kept?
- On the file server, so that everybody has the same version :: It is gone exactly when you need it.
- In the head of the person who built the network :: They may be on holiday.
+ Also where it can be read without the network
- In the contract file of the company that installed it :: Nobody looks there at night.
= The central copy is fine, as long as there is a second one.
? You do not know a network. What tells you which device hangs at the other end of a switch cable?
- `ipconfig /all` on your PC :: It only knows your own address and the gateway.
- `nslookup` with the name of the switch :: This gives an address, not a cable.
- `show ip route` on the router :: It knows networks, not plugs.
+ `show lldp neighbors`
= Both devices introduce themselves with name and port.

@lab draw-the-plan

== baseline-values | Normal values, recorded | 14
@goals
- Explain why “normal” is a range that depends on the hour
- Choose the values that are worth recording
- Save a baseline so that it can be compared later
@terms
- Baseline: recorded values of the healthy network
- Percentile: limit below which a certain share of the values lies, for example 95 %
- False alarm: message although nothing is wrong
@theory
### Is 48 milliseconds a lot?
Nobody can answer this question without a second number. To a server in the same building, 48 ms is a disaster; to a server in Sydney, it would be a record. Every measurement during a fault needs a partner from a **healthy** day, otherwise it is just a number.

And “normal” is not one value, but a range that depends on the time of day. A line with 55 % load is quite usual at eleven in the morning. At three at night, the same 55 % means that something is copying that nobody ordered.

::normalband day=night how=80 | The same alarm limit for day and night misses both faults. Change day and alarm.
### What is worth recording?
Not everything, but the values you will ask for first in an emergency:

| Value | How | Why |
|---|---|---|
| Response time to gateway, server, Internet | 100 pings each, with the 95 % value | shows queues and radio faults |
| Throughput between two fixed points | iperf3, 30 s, one and eight streams | “slow” becomes measurable |
| Load of the uplinks | counters every five minutes, four weeks | day and week pattern |
| Error counters of the ports | once a week | new errors stand out |
| Routes, neighbours, MAC tables | as text, every night | `diff` shows every change |
| One capture of each important process | once, on a good day | steps and pauses side by side |

Always measure **from the same place, in the same way**. A value over Wi-Fi and one over cable cannot be compared, even if both are right.
### Save it like evidence
A file name with date and place is half the work:

```powershell
$d = Get-Date -Format 'yyyy-MM-dd'
Get-NetRoute | Sort-Object DestinationPrefix | Out-File "room214-routes-$d.txt"
Test-Connection files -Count 100 | Export-Csv "room214-ping-$d.csv"
```

Renew the baseline after every larger change, and keep the old one. Otherwise, in half a year you will be comparing with a network that no longer exists. And look at it on a quiet day: whoever has never read the normal log does not notice what is new in it during a fault.
@example Always been like that
A branch complains that the line has become slow since the new firewall. Measured: 88 Mbit/s. The team is already arguing about a return of the device. Then someone opens the baseline from January: 89 Mbit/s, with the old firewall. The contract says 100. What has changed is something else: since March, the branch has been sending its backup at noon instead of at night. Without the January value, a healthy device would have been sent back, and the line would have been just as slow.
@check
? A line has a load of 55 % at 3 a.m. The alarm limit is 80 %. How do you judge this?
- Harmless, because there is still room below the limit :: The limit knows nothing about the time.
- The line is overloaded and must be enlarged :: At 55 %, nothing is queueing.
+ Conspicuous if 2 to 10 % is usual then
- This cannot be judged without replacing the switch :: Nothing suggests the switch.
= It is not the height that counts, but the deviation from this hour’s normal range.
? You want to compare the throughput with the value from January. What must be the same? Choose all that apply.
+ The two end points of the test
+ The number of streams
+ Cable or Wi-Fi
- The person who presses the key :: The same command gives the same result for everyone.
= Otherwise you measure the difference between the tests and not between the days.
? When do you renew the baseline?
+ After every larger change
- During every fault, while the traces are still fresh :: Then you save the sick state as normal.
- Never, otherwise it can no longer be compared :: You keep the old one as well.
- Only when the manufacturer publishes new firmware :: Cabling and load change more often.
= In a healthy state, with a date, next to the old one.

== challenge | Challenge: the documented branch | 24
@lab as-documented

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
- Replace the network cable of the PC :: The message has come through it.
+ Examine the routing table of 10.4.0.1
- Restart the destination computer :: The packet never got there.
- Check the DNS server for the name :: An address was pinged.
= The sender of the message has no route.
? Your own PC reports “Destination host unreachable” for a neighbour in the same subnet. What is missing?
- A default route to the next router :: It is not needed in the same subnet.
- A DNS record for the neighbour :: The address is already known.
- A valid certificate of the neighbour :: Ping knows no certificates.
+ An ARP reply from the neighbour
= Nobody answers to the question who has this address.
? A server answers ping, but the website does not open. What have you learned?
+ The path works, so look at port and service
- The server is switched off or has crashed :: Then it would not answer ping.
- The internet line of the company is broken :: The ping has just used the path.
- The name in DNS is certainly wrong :: Possible only if you pinged an address.
= ICMP reaches it, that is all.
@practice Different answers | terminal net=ospf dev=PC1
Use ping in this network.
? What do you send with `ping -f -l 1472`?
- 1,472 small packets one after another :: The number is set with -n.
- A packet of 1,472 bits without an IP header :: It is bytes, and the header is added.
+ 1,500 bytes that must stay in one piece
- A packet with the TTL set to 1472 :: TTL ends at 255 and is set with -i.
= Payload + 28 bytes of headers.
? Which answer names the place where a route is missing?
- A timeout after four seconds :: Nobody has signed it.
+ “Unreachable” with the sender’s address
- A reply with a very long time :: It arrived, so no route is missing.
- An ARP request for the gateway :: It only asks for a MAC address.
= The router reports itself.


== ping-patterns | Four pings are no measurement | 13
@goals
- Say how many pings are needed for a statement
- Read mean, median and the 95 % value
- Recognise a cause by the rhythm of the losses
@terms
- Sample: number of measurements from which you conclude something
- Median: value in the middle, half of them are below it
- Jitter: how much the response time varies
@theory
### The line that was “fine”
Windows sends four pings and stops. Suppose a cable loses 3 % of all packets, enough to ruin every call. How likely is it that all four arrive?

| Pings | Chance of seeing no loss at all |
|---|---|
| 4 | 0.97⁴ = 89 % |
| 20 | 54 % |
| 100 | 5 % |
| 500 | practically zero |

So in nine out of ten cases, four pings say “everything OK” about a broken line. For **loss**, send at least 100, better 500. For “is there a route at all?”, one is enough.

::pingpattern pattern=buffer n=4 | Choose a situation and compare four pings with five hundred.
### The mean is a liar
99 answers in 10 ms and one in 2,000 ms give a mean of 30 ms, a time in which not a single packet arrived. Two other figures are more honest:

- The **median** says what a typical packet experiences: 10 ms.
- The **95 % value** says how bad it gets regularly. If the median is 15 and the 95 % value 560, the line is usually empty and often full.

PowerShell calculates both in two lines, and `ping` on Linux prints min, avg, max and *mdev*. A large *mdev* is the first sign of queues or poor radio.
### The rhythm names the suspect
| Picture | Suspicion | Next step |
|---|---|---|
| single losses at random, times even | damaged frames: cable, plug, optics | error counters of the ports |
| blocks of losses at equal intervals | timer, flapping link, restarting service | log with exact times |
| times rise like a hill and fall again | full queue | who is sending at the time? |
| irregular peaks all the time | radio | repeat with a cable |
| every second or third is lost | several paths or servers, one broken | test each one separately |

Ping **two targets at the same time**: your router and something behind it. If only the second one is restless, your own radio and cable are acquitted.

One ping per second disturbs nobody. A hundred per second to somebody else’s router is an attack in the eyes of its owner, and rate limiting falsifies your result as well.
@example Four times green
For two weeks, a call centre has been complaining about syllables being cut off. Each time, support sends four pings: 0 % loss, ticket closed. Somebody finally leaves a window open with 600 pings. Result: 21 missing, 3.5 %, spread at random, the times perfectly even. The port counter shows 7,300 CRC errors. A new patch cable for 3 euros, 600 pings again: 0 missing. Two weeks, five tickets, and the evidence would have taken ten minutes.
@check
? Four pings, no loss. What does this prove about the quality of the line?
- That it loses less than one percent :: For that you would need several hundred.
- That calls will work on it without any problem :: 3 % loss would also look like this nine times out of ten.
+ Almost nothing, only that a path exists
- That the destination is being slowed down by other users :: Four values say nothing about load.
= Reachable yes, quality unknown.
? Median 14 ms, 95 % value 540 ms, no loss. What do you suspect?
+ A queue that fills up at times
- A damaged cable with many broken frames :: Then packets would be missing.
- A very long distance to the destination :: Then the median would be high too.
- A wrong subnet mask on the PC :: It does not make anything slower.
= Usually empty, often full, and nothing thrown away: bufferbloat.
? In 500 pings, three in a row are missing every 60 seconds. Where do you look?
- At the cable, because it is losing packets :: It would lose single ones, at random.
- At the distance, because the packets need too long :: Distance has no minute hand.
- At the number of pings, because 500 are too many :: One per second disturbs nobody.
+ At timers and the log
= An exact rhythm is made by a clock, not by damage.

== challenge | Challenge: which of the two is healthy? | 12
@text
Two sites report “calls drop out now and then”. At both of them, 500 pings were sent to the same telephone server, one per second. Nothing was changed in the meantime.

```
Site A   500 sent, 482 received, 3.6 % loss
         min 14  median 15  95 % 17  max 17 ms
         missing: 79, 85, 95, 108, 109, 111, 145, 148, 172, 234, 257, 280, 312, 350, 370, 468, 491, 492

Site B   500 sent, 500 received, 0 % loss
         min 14  median 17  95 % 576  max 596 ms
         above 400 ms: 32–70, 122–160, 213–250, 302–340, 393–430, 483–500

Site A, switch port to the router:   input 8,214,022   CRC 290,118
Site B, switch port to the router:   input 7,904,310   CRC 0
```
@quiz
? Support had sent four pings at each site at the beginning. What did it probably see?
- Loss at site A and high times at site B :: Four pings rarely hit either of them.
+ Two healthy lines
- No answer at all from either of the two sites :: Over 96 % of the packets arrive.
- Loss at both sites in the same rhythm :: Site B does not lose anything.
= At A, no loss appears with 86 % probability, and at B the first 31 are normal.
? What is the cause at site A?
- A full queue in the router :: The times remain even.
- A timer that restarts the line every minute :: The gaps have no fixed interval.
- A telephone server that is overloaded :: Site B uses the same one without loss.
+ Damaged frames on the port
= Random single losses, even times, and 290,118 CRC errors: 3.5 % of the frames.
? What is the cause at site B?
+ Something fills the line every 90 seconds
- A broken cable to the switch :: The CRC counter is at 0.
- The distance to the telephone server :: Then all the times would be high.
- Wrong DNS settings in the telephones :: They do not delay pings to an address.
= Hills of 38 seconds, always 90 seconds apart, without a loss.
? Which next step fits site B?
- Replace the patch cable and measure once more :: Nothing suggests the cable.
- Ask the provider for a shorter path to the server :: The path is short, as the median shows.
+ See who is sending during a hill
- Send four pings again and close the ticket :: That is how the two weeks were lost.
= Traffic counters per port or flow data at exactly this time.
?input How many pings are missing at site A?
+ 18
= 500 − 482. That is 3.6 %.

%% tools-path | Path and Port Tools | traceroute, mtr and the last step.
== tools-connectivity/path-and-ports | Reading traceroute and mtr | 14
@goals
- Read traceroute and mtr correctly
- Distinguish real loss from rate limiting
- Measure a path from both ends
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
### Measure from both ends
The command for a report: 200 probes, IP addresses and names, as text.

```
Linux:     mtr -rwbc 200 www.example.test
Windows:   pathping www.example.test          (takes about five minutes)
```

A probe that gets lost could have disappeared on the way there **or its answer on the way back**, and the answer may take a completely different route. So let someone at the other end measure at the same time. If both point to the same section, you have found it. If they contradict each other, the way back is the culprit, as in the last setting of the figure.

::mtrtwo spot=handover | Move the loss and compare both outputs. Which figure misleads, and which one counts?
@example The provider is not to blame
An administrator sends the provider an mtr with 70 % loss at hop 4. Reply: “That is rate limiting, see hops 5 to 9 with 0 %.” Embarrassing, and three days lost. The slow application had in fact a completely different problem: DNS timeouts. In the second report, they attach measurements from *both* ends with loss up to the last hop, and the provider replaces a defective optic the same evening.
@check
? mtr shows 60 % loss at hop 3, 0 % from hop 4 to the destination. How do you interpret this?
- The line is defective at hop 3 :: Then the loss would continue.
- 60 % of the data is lost on its way :: The destination receives everything.
- The destination cannot be reached :: It answers every probe.
+ Router 3 limits its own answers
= Real loss continues to the end.
? mtr from A to B shows loss from hop 5 to the end, from B to A only in the very last line. What does this suggest?
- Hop 5 is broken and should be replaced at once :: From the other side, it loses nothing.
- Both measurements are wrong, because they differ :: They see different directions.
+ Packets get lost on the way from B to A
- The destination B limits its ICMP answers :: Then A would see the loss only in the last line.
= For A, these are the answers of all routers from hop 5 on.
? A line shows `* * *`, and the following lines are normal again. What do you do?
- Report the router to the provider as broken :: It forwards everything.
- Choose another path by a static route :: There is nothing to avoid.
- Test again with larger packets :: The size has nothing to do with it.
+ Nothing, it just does not answer
= Many routers are configured to remain silent.

== port-tests | Is the service reachable? | 13
@goals
- Test TCP and UDP services
- Interpret open, refused and timeout
- Separate connection, TLS and application
@terms
- Port test: attempt to open a TCP connection to one port
- Status code: three-digit answer of a web server
@theory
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
### Connected does not mean healthy
An open port only says that *some* program accepts connections. A load balancer accepts them even if all the servers behind it are dead. So go up three steps:

| Step | Question | Command |
|---|---|---|
| 1 TCP | Does somebody open the door? | `nc -zv srv 443` |
| 2 TLS | Is the certificate right, for this name? | `openssl s_client -connect srv:443 -servername www.example.test` |
| 3 Application | Does it answer sensibly? | `curl -sS -o /dev/null -w '%{http_code}' https://srv/` |

`curl` can also say where the time goes, without any capture:

```
curl -s -o /dev/null https://www.example.test/ \
  -w 'name %{time_namelookup}  tcp %{time_connect}  tls %{time_appconnect}  first byte %{time_starttransfer}  all %{time_total}\n'

name 2.013  tcp 2.034  tls 2.079  first byte 2.121  all 2.130
```

The values count from the start. Here 2 of 2.13 seconds are gone before the first packet leaves for the web server: a name server does not answer, and the second one helps out.
@example Green on every screen
The shop is down, but monitoring shows everything in green: port 443 open on all three servers. The team searches the network for 40 minutes. Then someone does not test the port but the page: `curl` reports **503**, from each of them. The application had lost its database, and the web server in front of it kept saying politely “I am here”. Since then, monitoring has been fetching the page and looking for the word “Basket” in it.
@check
? A port test results in “connection refused”. Which statement is right?
+ The host is there, but nobody listens on this port
- A firewall on the way silently discards the packets :: Then there would be a timeout.
- The route to the host is missing in a router :: Then no answer could come from it.
- The name of the host is not resolved by DNS :: The connection is only tried after that.
= An answer came.
? How do you test whether a DNS server works on UDP 53?
- With a TCP connection to port 443 :: This tests a different service.
- With a ping to the address of the server :: It only shows that the host is alive.
+ With a real query
- With a Telnet connection to port 53 :: This is TCP and not UDP.
= Without an answer, UDP says nothing.
? `curl -w` shows: name 0.004, tcp 0.025, tls 0.070, first byte 4.300, all 4.310. Where is the time lost?
- In the name resolution :: It is finished after 4 ms.
- In the network path :: A connection opens in 21 ms.
+ In the application
- In the transfer of the page :: It only takes 10 ms.
= Between 0.07 and 4.3 seconds, the server is thinking.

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
- The main cause of the jerky calls :: Behind it, only 3.8 % is left.
+ It limits its own answers
- A loop between two routers in Paris :: Then addresses would repeat.
- A defective cable at the office in Lyon :: The first two lines are at 0 %.
= After it, the figure is only 3.8 %.
? Between which routers does the real loss occur?
- R-LYON and A-lyon :: Lines 1 and 2 are at 0 % from Lyon.
- B-hamburg and B-oslo :: From Oslo, B-hamburg is still at 0 %.
- R-OSLO and the host :: The loss begins much earlier.
+ A-paris and B-hamburg
= From Lyon it begins at 4, from Oslo at 4 too: the same section from both sides.
? What is probably there?
+ The handover between two providers
- The local network of the office in Lyon :: It is before the first line.
- The telephone system of the company :: It is not on this path.
- A weak Wi-Fi network at the destination :: Then only the last line would show loss.
= Peering points are typical bottlenecks.
? Would one measurement have been sufficient?
- It would, a path is the same in both directions :: It often is not.
- It would, as long as it lasts long enough :: Duration does not separate there from back.
+ No, the loss could also be on the way back
- No, a third one from the middle is always needed :: Two ends are enough.
= Both directions meet at the same place.
? To whom do you turn, and with what?
- To provider B, with an angry call :: You have no contract with them.
+ To your own provider, with both measurements
- To the manufacturer of the telephones, with a photo :: The phones are fine.
- To nobody, because it is not your network :: Nobody else will report it for you.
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
- `ipconfig /all` with the name of the server :: It only shows your own settings.
- `arp -a` after a ping to the server :: It shows neighbours and MAC addresses.
- `nslookup` with the name of the server :: It shows the address of the server.
+ `Test-NetConnection` with `-Port`
= With -Port.
? Two default routes with metrics 25 and 50. Which one is used?
+ The one with 25
- The one with 50 :: A metric is a cost.
- Both in turn :: Windows does not distribute by metric.
- Neither of them :: Then there would be no Internet.
= The lower one.
? A PC reaches everyone, but nobody reaches it, not even by ping. What do you check?
- The gateway of the other computers :: They are in the same network.
+ Its network profile and firewall
- The DNS server of the company :: Ping to the address fails too.
- The cable between PC and switch :: It works in the other direction.
= “Public” blocks incoming connections.

== linux-and-local | Faults that sit in one device | 12
@goals
- Read names, mask, proxy and firewall of a device
- Recognise faults that affect only one device
- Compare systematically with a working neighbour
@terms
- Proxy: intermediary that fetches web pages on behalf of the browser
- Host firewall: filter on the device itself
- hosts file: local names that take precedence over DNS
@theory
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
@example The website that only one person could see
After the move of the intranet, a programmer is the only one who still sees the old page. `nslookup` gives the new address on her PC as well, but `ping intra.firm.test` goes to the old one. The two disagree, so something takes precedence over DNS: in the hosts file there is a line that she had entered two years ago for a test. Deleted, done. Comparing the two outputs took 20 seconds, and nobody had to touch the DNS server.
@check
? A PC reaches the Internet and its neighbours, but not the server in the neighbouring internal subnet. All others can. What do you check first?
- The internet line of the company :: The Internet works.
- The service on the server :: All the others can use it.
- The firmware of the switch :: It treats all PCs alike.
+ The subnet mask of the PC
= Too short a prefix makes the other subnet “local”.
? `nslookup portal.firm.test` gives 10.1.0.80, but `ping portal.firm.test` goes to 10.1.0.40. What do you look at?
+ The hosts file
- The routing table of the PC :: It decides about the way, not about the address.
- The record on the DNS server :: nslookup has just shown that it is right.
- The firewall of the portal :: It does not change any addresses.
= nslookup always asks the server, ping asks the system, which looks there first.
? The browser opens no page at all, but `curl` fetches them without any problem. What fits?
- A wrong subnet mask :: It would affect both programs.
- A DNS server without an answer :: curl needs names too.
- A duplicate IP address in the network :: It would disturb both of them alternately.
+ A proxy set in the browser
= What only one program notices lies in the settings of this program.

== challenge | Challenge: one PC, one service | 15
@lab one-pc

%% tools-linux | Linux Tools | What the server knows.
== linux-set | Addresses, routes and sockets | 14
@goals
- Check a server layer by layer with ip, ethtool and ss
- Find the Linux counterpart of a Windows command
- Recognise a service that only listens locally
@terms
- iproute2: toolset around ip and ss, replaces ifconfig and netstat
- Socket: end point of a connection, address plus port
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
### In the order of the layers
Five commands from the bottom to the top, and you stop at the first strange answer:

| Layer | Command | Healthy | Sick |
|---|---|---|---|
| 1 | `ethtool eth0` | `Link detected: yes`, 1000Mb/s, Full | no link, 100Mb/s, Half |
| 2 | `ip neigh show 10.4.0.1` | REACHABLE or STALE | FAILED, INCOMPLETE |
| 3 | `ip route get 9.9.9.9` | `via 10.4.0.1 dev eth0 src 10.4.0.9` | other interface, other source, `unreachable` |
| 4 | `ss -tlnp` | `0.0.0.0:443` or `*:443` | line missing, or `127.0.0.1:443` |
| 7 | `curl -v http://localhost/` | status 200 | 5xx, or nothing |

STALE is not a fault: the entry is simply older and is checked again at the next packet. FAILED means that nobody answered the ARP request, so you stop at layer 2 and look at cable, VLAN and mask.
### If you know Windows
| Question | Windows | Linux |
|---|---|---|
| Addresses | `ipconfig /all` | `ip -br address`, `resolvectl status` |
| Neighbours | `arp -a` | `ip neigh` |
| Routes | `route print` | `ip route` |
| Connections | `netstat -abno` | `ss -tunap` |
| Path | `tracert`, `pathping` | `traceroute`, `mtr` |
| Host firewall | `Get-NetFirewallProfile` | `nft list ruleset` |
| Log | `Get-WinEvent` | `journalctl` |

What you set with `ip` is gone after a restart. This is handy for a test and dangerous as a repair: enter the solution in the configuration of the system as well (Netplan, NetworkManager or systemd-networkd), otherwise the fault returns with the next update at night.
@example Port open, service running, nobody gets in
A developer reports: “The service is running, `curl localhost:8080` works, the firewall is off, it must be the network.” `ss -tlnp` shows `127.0.0.1:8080`. The program was configured only for local access. One word in its configuration (`0.0.0.0`) solves it. The network team had already examined two switches.
@check
? ss -tlnp shows 127.0.0.1:5432. Why does a colleague get “connection refused”?
- The firewall on the way discards the packets :: That would be a timeout.
- The password for the database is wrong :: It is only asked for after connecting.
+ The service only listens on itself
- The name of the server is not resolved :: Then no connection would be tried.
= Nothing listens on the network address.
? Which Linux command says which route a certain packet would take?
+ `ip route get`
- `ip neigh show` :: It shows the neighbours in the LAN.
- `ethtool eth0` :: It shows the state of the card.
- `ss -t state established` :: It shows existing connections.
= For exactly one destination.
? `ip neigh` shows `10.4.0.1 dev eth0 FAILED` for the gateway. What does this mean?
- The gateway has no route to the Internet :: Then it would still answer ARP.
+ Nobody answered the ARP request
- The entry is old and will be renewed :: That would be STALE.
- The service on the gateway is not running :: ARP knows no services.
= So look at cable, VLAN, mask and the address itself.

== logs-and-capture | dig, journalctl and tcpdump | 14
@goals
- Ask a particular name server with dig and read the status
- Cut the right ten minutes out of a log
- Record with tcpdump so that the file remains small and useful
@terms
- journald: log service of most Linux systems, read with journalctl
- Capture filter: decides which packets are recorded at all
- Snap length: how many bytes of each packet are kept
@theory
### dig: ask the right one
“DNS works” is no statement as long as you do not say **which server** answered. dig lets you choose it after the @:

```
dig portal.firm.test +short                 the server from the settings
dig @10.1.0.5 portal.firm.test +short       head office        10.1.0.80
dig @10.7.0.5 portal.firm.test +short       branch             10.1.0.40   ← old
dig @10.7.0.5 firm.test SOA +short          serial number of the zone there
```

Two different answers to the same question: this *is* the finding. And read the status in the header of the long output:

| Status | Meaning | Search at |
|---|---|---|
| NOERROR, answer there | everything in order | – |
| NOERROR, no answer | name exists, but not this type | record (A, AAAA, MX) |
| NXDOMAIN | name does not exist | spelling, suffix, zone |
| SERVFAIL | server could not find out | its forwarder, DNSSEC |
| REFUSED | server is not allowed to answer you | its access list |
| timeout | nobody answered | path, port 53 |
### journalctl: ten minutes instead of ten months
A server writes thousands of lines a day. Cut them down by service, time and importance:

```
journalctl -u nginx --since "2026-05-05 09:00" --until "09:10"     one service, ten minutes
journalctl -p err -b                                               only errors, since the last start
journalctl -k | grep -i -E 'eth0|link'                             the kernel: link down, link up
journalctl -u ssh -f                                               follow live
journalctl --utc -o short-iso                                      times for a comparison with other devices
```

Read **from the first error**, not from the last one. The last line says “connection to the database failed” a thousand times; the line that explains why stands once, at the very beginning.
### tcpdump: filter first, then record
On a server there is usually no Wireshark. Record there, and read the file at your desk:

```
tcpdump -ni eth0 -c 20 host 10.7.0.31 and port 443         a look: 20 packets on the screen
tcpdump -ni eth0 -s 128 -w case417.pcap host 10.7.0.31     into a file, headers only
tcpdump -ni any 'icmp[0] == 3'                             only “unreachable” messages
```

- `-n` prevents name resolution, otherwise tcpdump itself produces DNS packets.
- `-s 128` keeps the headers and not the contents. That is smaller and protects other people’s data.
- Recordings contain personal data. Record only what the case needs, and delete the file when it is closed.
@example One line at 03:12
A server loses its connection every night. The application log is full of thousands of timeouts from 03:12 to 03:14. An administrator does not read these, but the kernel messages of the same minute: `eth0: Link is Down`, three seconds later `Link is Up - 1Gbps`. So the server is a victim, not the culprit. In the log of the switch: at 03:12 it installs an update and restarts. Two logs, one minute, and the application was never touched.
@check
? dig reports SERVFAIL for a name. What does this tell you?
- The name does not exist anywhere :: That would be NXDOMAIN.
- The server was not reached at all :: Then there would be no answer.
- You are not allowed to ask this server :: That would be REFUSED.
+ The server itself got stuck
= It tried to find the answer and failed: forwarder, path to it, or DNSSEC.
? A log contains 4,000 lines “database unreachable”. Which line do you read first?
- The last one, because it is the most recent :: It only repeats what is already known.
+ The first one, and what stands before it
- One from the middle, as a random sample :: It looks like all the others.
- None, a log with so many lines is useless :: It is just not filtered yet.
= The cause stands at the beginning, everything after it is an echo.
? You want to record for an hour on a busy web server and only need the connection set-up of one customer. What do you do?
+ Filter for its address, keep the headers
- Record everything and filter in Wireshark later :: The file becomes huge and contains strangers’ data.
- Look at the screen for an hour without a file :: You cannot scroll back to what has gone.
- Install Wireshark with its window on the server :: More software on the server solves nothing.
= `host …` as a filter and `-s 128` are enough for the handshake.

== challenge | Challenge: five outputs, one server | 13
@text
Customers cannot open the page of the server WEB7 (10.4.0.9). From outside: “connection refused”. You log in to it and run five commands:

```
$ ip -br address
lo      UNKNOWN  127.0.0.1/8
eth0    UP       10.4.0.9/24

$ ip route get 198.51.100.20
198.51.100.20 via 10.4.0.1 dev eth0 src 10.4.0.9

$ ss -tlnp
LISTEN 0 128   0.0.0.0:22     users:(("sshd",pid=812))
LISTEN 0 511 127.0.0.1:443    users:(("nginx",pid=2291))

$ curl -sk -o /dev/null -w '%{http_code}\n' https://localhost/
200

$ journalctl -u nginx --since today | tail -2
05:58:11 web7 systemd[1]: Reloading nginx (configuration changed by package update)
05:58:12 web7 systemd[1]: Reloaded nginx
```
@quiz
? Which layer is the first one with a fault?
- Layer 1, because the customers see nothing :: eth0 is UP, and you are logged in over it.
- Layer 3, because of the route to the customer :: It leads to the gateway with the right source.
+ Layer 4, at the address of the socket
- Layer 7, because nginx delivers an error :: It answers 200.
= Port 443 is only open on 127.0.0.1.
? Why does curl on the server still show 200?
+ It uses the local address
- It ignores the certificate with -k :: That only concerns the check of the name.
- It has the page from yesterday in its cache :: curl does not store pages.
- It is allowed through by the firewall :: A firewall would not refuse only on one address here.
= localhost is exactly where nginx is listening.
? What probably triggered the fault?
- An attack on port 443 during the night :: Nothing in the output points to this.
- A broken network card in the server :: It is up and has its address.
- An expired DHCP lease of the server :: The address is there.
+ The package update at 05:58
= It replaced the configuration. In it, `listen 127.0.0.1:443` is now written.
? How do you prove that the repair has worked?
- With `curl https://localhost/` on the server :: This already worked during the fault.
- With a ping from outside to 10.4.0.9 :: It says nothing about port 443.
+ By opening the page from outside
- By restarting the server once more :: A restart is not a test.
= Test in the way in which the customers failed.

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
- The router behind the switch :: It never sees the damaged frames.
+ The cable
- The operating system of the PC :: It has nothing to do with CRC.
- The VLAN of this port :: Frames are not damaged by it.
= A damaged pair explains both.
? You swap the patch cable and the fault stays. What do you do with the new cable?
- Leave it in and change two more parts :: Three changes, no knowledge.
- Throw both cables away to be safe :: The old one was just proved innocent.
+ Swap it back and test the next part
- Shorten it and try the same once more :: The length was not the question.
= Otherwise you lose track.
? Late collisions occur on one side. What do you think of?
- Of a wrong VLAN on the port :: It causes no collisions.
- Of a DNS server that is not answering :: It is far above layer 1.
- Of a full MAC address table :: Then frames would be flooded.
+ Of a duplex mismatch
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
+ Follow the PC’s MAC address from switch to switch
- Restart all the switches and wait for the result :: It interrupts everybody and shows nothing.
- Change the IP address of the PC several times :: The VLAN does not care about it.
- Look at the DNS cache of the neighbouring PC :: It says nothing about layer 2.
= Where it is missing, the frame has not arrived.
? A storm is paralysing the network. What do you do first?
- Compare the configurations of all switches :: It takes hours, and nobody can work.
- Update the firmware of the core switch :: In a storm, hardly a command gets through.
+ Unplug the cable added last
- Reset the DHCP server to its defaults :: It is a victim of the storm.
= Restore operation, then analyse.
? A MAC address jumps between two access points’ ports every few minutes. Is this a loop?
+ Probably not: somebody is walking about
- It is, every jump means a loop :: Roaming looks the same.
- It is, unplug the core switch at once :: You would stop everybody because of a phone.
- No, the switch is defective and mixes them up :: It is doing its job.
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
- On the way from the client to the server :: The requests arrive.
- At the DNS server of the company :: The connection already uses an address.
+ On the way back to the client
- At the program on the server :: It has sent its reply.
= The way there is proven to be fine.
? Ping works through two paths, TCP connections do not. What is typical?
+ Asymmetric routing through stateful firewalls
- Wrong DNS records for one of the two paths :: TCP fails with addresses as well.
- A defective cable on one of the two lines :: Then ping would suffer too.
- A duplicate IP address at the destination :: Ping would be restless too.
= One firewall sees only half of the handshake.
? Which route wins for 10.40.0.9: OSPF 10.40.0.0/16 or static 10.40.0.0/24?
- 10.40.0.0/16, because OSPF learned it :: The length is compared first.
- Both of them alternately :: Only with the same length and cost.
- The default route, as it fits everything :: It is the shortest of all.
+ 10.40.0.0/24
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
- The destination is switched off at the moment :: It has just answered.
+ The MTU is smaller, and the message about it is blocked
- The subnet mask of the sender is too short :: Then the small ping would fail too.
- DNS is too slow for packets of this size :: An address was used.
= Black hole.
? Which measure immediately helps all TCP connections through a tunnel?
- A longer DHCP lease :: It has nothing to do with the size.
- A higher TTL :: The packets do not fail because of hops.
+ MSS clamping
- More bandwidth :: A wide road does not raise a low bridge.
= Segments then fit from the beginning.
? A single host in a remote network is unreachable, its neighbours are reachable. Which two causes are likely? Choose two.
+ Its own default gateway is wrong
+ A more specific route leads part of the network elsewhere
- The default route is missing on all routers :: Then the neighbours would fail as well.
- The internet line is full at the moment :: It would affect all of them.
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
- At the cable :: Ping gets through it.
- At the internet line :: 9.9.9.9 answers.
- At the web server :: It has not been asked yet.
+ At DNS
= Tests 1 and 2 exclude the rest.
? Everyone who came before 9 can work, everyone after cannot. What do you suspect?
- A cable break at the distributor :: It does not ask when somebody came.
+ Something is used up, such as the DHCP pool
- The core switch has failed since 9 o’clock :: Then nobody could work.
- A wrong default route on the router :: It would affect the early ones too.
= Existing leases continue.
? What does an announcement to users contain?
- The configuration of the router concerned :: Nobody can use it, and it is internal.
- The name of the person who made the change :: It helps nobody.
+ What fails, what works, when there is news
- A guarantee that it will never happen again :: Nobody can give it.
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
- Only the keyboard layout :: Worth a look, but the password has been checked.
- The printer and its driver :: It has nothing to do with logging in.
- The MTU on the way to the server :: Then the login would hang.
+ The clock and the way to the domain controller
= Kerberos needs both.
? Three tickets in ten minutes: Wi-Fi login, VPN login, file server login. What do you do?
+ Look for the common cause: the login service
- Assign them to three teams and wait for the results :: Three teams search for one fault.
- Work through them in the order in which they arrived :: You would repair one fault three times.
- Restart the Wi-Fi, as it was reported first :: The VPN does not use it.
= One denominator.
? Which ticket comes first?
- The boss’s second screen flickers :: One person, little damage.
- A new employee needs an account for next week :: There is time until then.
+ Customers cannot reach the web shop
- One PC in accounting has become slow :: Annoying, but one person can wait.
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
- Bandwidth :: 85 % of it is free.
+ Latency × round trips
- Server load :: It would also slow down the large file.
- Name resolution :: It happens once and not 60 times.
= 60 × 90 ms = 5.4 s.
?input How many Mbit/s at most does a connection reach with a window of 64,000 bytes at an RTT of 80 ms (one decimal place)?
+ 6.4
= 512,000 bits / 0.08 s.
? A request is confirmed after 20 ms, the first byte of the answer comes after 4 s. What limits?
- The line to the server :: It needs 20 ms.
- The switch in front of it :: It delays by microseconds.
- The client’s network cable :: The confirmation came through it.
+ The server
= The network has shown that it can answer in 20 ms.
@practice Where are the seconds? | capture id=slow
Read the times.
? How long does the network need for one round trip (packets 1 and 2)?
- 3 s :: That is the entire process.
- 2.87 s :: This is how long the server thinks.
+ 30 ms
- 0.3 ms :: That would be a neighbour in the LAN.
= SYN → SYN, ACK.
? Which packet contains the first data of the answer?
- 2 :: This is the SYN, ACK.
- 4 :: This one carries the request.
- 16 :: By then the transfer is almost over.
+ 6
= At 2.9304 s, after a long silence.
? What does the loss in packets 8 to 14 cost in this case?
+ About 30 ms
- About 3 s :: This is the whole process.
- About 1 s :: Then a timeout would have run out.
- It cannot be determined :: The times are in the capture.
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
- The window is too small for the line :: Then eight streams would achieve more.
- Packets get lost because of the distance :: The sum would grow with eight streams.
+ One link is running at 100 Mbit/s
- The hard disk is too slow for the test :: iperf3 does not use it.
= Exactly the net value of Fast Ethernet.
? One stream 60, ten streams 580 Mbit/s. What does this say?
- The line is defective and must be replaced :: It carries 580 Mbit/s.
+ The line is OK, window or loss limits the single one
- The server is too slow for several users at once :: It serves ten streams easily.
- The cable is damaged, so only 60 Mbit/s are left :: Then the sum would be low too.
= The sum shows the capacity.
? ping rises from 12 to 500 ms during an upload. What helps most?
- A new cable between router and PC :: The queue is in front of the line.
- A different DNS server with shorter answers :: Names have nothing to do with it.
- A longer timeout for the ping command :: It only hides the problem.
+ Queue management just below the line rate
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
- PC – SW1 :: 941 pass through here.
- CORE – FW :: 938 get as far as SW9.
- FW – SW9 :: 938 get through here too.
= Everything up to SW9 reaches about 940.
? Why do eight streams not help?
- The window of the server is too small :: With eight of them, more would get through.
- The firewall only permits one stream :: All eight are running.
+ The link itself ends at 100 Mbit/s
- iperf3 is not able to add them up :: It does so in the line SUM.
= Same total.
? What is the most probable cause, since both sides support gigabit?
- The server is in the wrong VLAN :: It would not be reachable then.
+ A damaged pair in the cable
- The hard disk of the server is full :: The link speed does not depend on it.
- The MTU is too long for this port :: It does not change the speed.
= 100 Mbit/s needs two pairs, gigabit four.
? 11 MB/s corresponds to how many Mbit/s roughly?
- 11 :: Bytes and bits have been confused.
- 110 :: The factor is 8, not 10.
- 940 :: That would be the whole gigabit.
+ 88
= × 8; about what remains of 94 after the file protocol.
? After replacing the cable: 940 Mbit/s. What throughput can the backup be expected to reach?
+ About 110 MB/s
- About 180 MB/s :: The network is now the limit.
- About 940 MB/s :: Megabytes are not megabits.
- About 11 MB/s :: That was before the repair.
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
- In the VPN gateway of the company :: It has just accepted the connection.
- In the user account :: It is the same one in both cases.
+ In the home network or its line
- In the laptop with its VPN program :: It works by mobile data.
= Laptop, account and gateway are the same in both cases.
? Which formulation is best on the telephone?
- “Is everything OK with the router?” :: The answer is almost always yes.
+ “What is on your screen?”
- “Check the default gateway, please.” :: Hardly anybody knows this word.
- “Did you do something wrong again?” :: Now you will not hear anything more.
= Observation instead of evaluation.
? A home office uses 192.168.1.0/24, the company’s servers are in 192.168.1.0/24 too. What happens?
- The VPN doubles the speed of the connection :: Overlapping never helps.
- Nothing, as NAT solves it by itself :: NAT is not asked for local addresses.
- The home router switches itself off :: It does not notice anything.
+ The laptop looks for the servers in the home LAN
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
+ Who is asked for internal names
- The MTU of the tunnel :: Then large files would hang, not names.
- The route to 10.1.0.0/16 :: The ping has just used it.
- The password of the user :: They are logged in to the VPN.
= By address the path works.
? During a call, ping to the home router jumps between 3 and 400 ms. Where is the problem?
- In the internet line :: It only begins behind the router.
- In the video service :: The ping does not go there.
+ In the Wi-Fi
- In the VPN tunnel :: The home router is not inside it.
= The first section is already bad.
? Login OK, small pages OK, large ones hang through the VPN. What is probable?
- DNS :: The small pages were found by name as well.
+ MTU
- A wrong group :: Then the access would be refused.
- The home router :: It passes everything, whatever the size.
= ESP or TLS overhead.

== challenge | Challenge: three home offices by phone | 12
@text
Three callers, collected data:

**A (Amir):** VPN green. Intranet by name: “not found”. `ping 10.1.0.20`: 34 ms. `nslookup intra.firm.test`: *Server: 192.168.0.1 … Non-existent domain*.

**B (Bea):** VPN green. Mail yes, opening files from the server hangs at 0 %. `ping -f -l 1300 10.1.0.20` OK, `-l 1372`: timeout. New DSL provider since Monday (PPPoE).

**C (Chris):** Calls jerky in the evening. `ping router`: 2–4 ms. `ping 9.9.9.9`: 15 ms, during the call 480–900 ms. Two children, game console “downloading an update”.
@quiz
? What is Amir’s cause?
- The route to the company network is missing :: Ping 10.1.0.20 works.
+ His home router is asked for internal names
- The intranet server is switched off :: It answers ping after 34 ms.
- The MTU of the tunnel is too large :: Then the page would hang and not be “not found”.
= The answer comes from 192.168.0.1.
? Where do you repair this?
- In Amir’s hosts file, for each internal name :: With every move, it becomes wrong again.
- At Amir’s router, with an entry for the intranet :: Everyone at home would need that.
- In the public DNS, with the internal addresses :: Internal names do not belong there.
+ In the VPN profile, with DNS for firm.test
= Once for everyone.
? What is Bea’s cause?
+ The path now has a smaller MTU
- Her password expired on Monday :: Mail works with the same login.
- The file server has no space left :: She only wants to read.
- The name of the file server is wrong :: It is opened, and then it hangs.
= PPPoE takes 8 bytes, and the tunnel was set too tightly.
? What do you change so that the next user does not call?
- Tell Bea to change her provider :: PPPoE is widespread and legitimate.
- Compress the files on the server :: A large file remains a large packet.
+ Tunnel MTU and MSS clamping on the gateway
- Reduce the speed of Bea’s Wi-Fi :: Speed does not change the packet size.
= For all paths, not only hers.
? What is Chris’s cause, and which immediate remedy do you suggest?
- A weak Wi-Fi, so a repeater for the children’s room :: Ping to the router is calm.
+ A full queue: pause the download, then manage the queue
- A faulty VPN program that has to be reinstalled :: 9.9.9.9 suffers too, and it is outside the VPN.
- An overloaded video service, so there is only waiting :: The ping does not go there.
= Wi-Fi 2–4 ms, line 900 ms.

%% intermittent-faults | Faults that Hide | Gone when you look.
== time-lines | One line from many sources | 14
@goals
- Put entries from several sources on one time line
- Find and correct wrong clocks
- Conclude from a rhythm who could be behind it
@terms
- Intermittent fault: fault that appears and disappears without any action
- Correlation: two events that occur together again and again
- NTP: protocol that keeps clocks in step
@theory
### It works as soon as you come
Intermittent faults are the hardest ones, because the usual method is missing its most important tool: you cannot test a theory if everything works. So the work shifts from **testing** to **collecting**:

1. **Write down every occurrence**: start, end, place, who, what exactly. Give the users a simple list for this. “Often” is not a time.
2. **Write down when it did not occur**, although it could have. No failure at the weekend is as valuable as ten on weekdays.
3. **Do not change anything yet.** Whoever swaps parts on suspicion cannot tell afterwards whether the fault is gone or only resting.
4. **Agree on when it counts as solved**: if it came daily, two quiet weeks; if it came monthly, a quarter.
### One line from five sources
Each source knows only its part. Tickets show when *people* noticed it. Monitoring shows when it was asked the next time. The device log has the second. The change log has the action before it, and the diary of the building has the lift, the cleaners and the heating.

::incidentline | Switch the sources on one by one. Something about the time is not right: find it.

Before sorting, look at the **clocks**. Three errors are common: the device writes UTC and you think it is local time; the device has never heard of a time server and counts from its start; summer time begins or ends in between. A quick test: trigger something harmless at a known moment, for example log in, and read which time the device writes for it.

And remember: what happens **at the same time** is not necessarily the cause. The first event in the corrected order is the best suspect, and a test has to convict it.
### What a rhythm gives away
| Rhythm | Who keeps such a time? |
|---|---|
| exactly every 30, 60, 180 s | protocol timers, a flapping neighbour |
| exactly on the hour or at 02:00 | scheduled tasks: backup, updates, reports |
| half of the lease time | DHCP renewal |
| after the same time in use | session limits, key renewal, heat |
| only on working days, roughly at the same time | people: lift, cleaners, lunch |
| only in sun, rain or wind | outdoor cable, antenna, water in a plug |
| at no time at all | load, loose contact, radio |

Exact times point to **machines**, approximate ones to **people and nature**.
@example Every 21 days
A production line stops for two minutes, and nobody finds anything. It happens again, and again. Someone enters the three dates in a calendar: always 21 days and a few hours apart, no matter whether Sunday or Wednesday. No person lives in this rhythm. The list of all things that last three weeks is short: a certificate with a lifetime of 21 days, which a script renews. In doing so, it restarts the service that all machines log on to. The renewal now reloads the service instead of restarting it, and the fourth date passed in silence.
@check
? The log of a switch shows a failure at 07:10, the users report it for 09:10. What do you check first?
- Whether there were two independent failures :: Possible, but the full two hours speak against it.
+ Whether the switch writes UTC
- Whether the users noticed it too late :: Not all of them wait for exactly two hours.
- Whether the switch must be replaced :: The clock is not a hardware fault here.
= Full hours of difference almost always mean time zone.
? A connection drops exactly every 180 seconds, day and night. Where do you look first?
- At the cleaners’ timetable :: Nobody cleans every three minutes at night.
- At the weather report :: Wind is not that punctual.
- At the cable in the lift shaft :: The lift does not run to a timetable.
+ At protocol timers
= For example a neighbour whose hold time of 180 seconds runs out again and again.
? Why do you also write down the days without a failure?
+ They exclude suspects
- So that the report looks more complete :: Length proves nothing.
- Because the monitoring requires it :: It records them by itself.
- To show the users that it is rare :: This does not help anybody.
= If it never fails at the weekend, everything that also runs at the weekend is out.

== ring-and-compare | Recording in advance, comparing afterwards | 14
@goals
- Set up a recording that is already running when the fault comes
- Calculate how far a ring buffer reaches back
- Compare a good and a bad day step by step
@terms
- Ring buffer: fixed number of files, the oldest one is overwritten
- Trigger: condition that stops or saves a recording
- Mirror port: switch port that receives a copy of other ports
@theory
### Record before it happens
Whoever starts Wireshark after the call records the silence afterwards. So let the recording run **beforehand**, in a ring: ten files, and when the last one is full, the first is overwritten. The disk never fills up, and the last minutes are always there.

```
dumpcap -i eth0 -s 96 -b filesize:100000 -b files:20 -w ring.pcapng     filesize in kB
```

How far it reaches back is a simple calculation: size × 8 ÷ traffic. 1,000 MB at 20 Mbit/s are 400 seconds. Not even seven minutes, and the call often comes only after half an hour.

::ringbuffer files=10 mb=100 mbps=20 late=30 | What do you change so that the fault is still there after half an hour?

Recording the traffic of other people needs permission and a purpose. Headers only, filter for the affected hosts, a date for deletion: this protects everybody, including you.
### Let the fault press the button
Even better is a small guard that notices the fault itself and notes the state at this very second:

```powershell
while ($true) {
  if (-not (Test-Connection 10.4.0.9 -Count 2 -Quiet)) {
    $t = Get-Date -Format 'yyyy-MM-dd_HH-mm-ss'
    arp -a            > "case417_$t.txt"
    route print      >> "case417_$t.txt"
    tracert -d -h 8 10.4.0.9 >> "case417_$t.txt"
  }
  Start-Sleep 10
}
```

The next morning, the files show when it happened and what the computer saw: no ARP entry for the gateway (layer 2), a different route, or a path that ends at hop 3. The same works on routers and switches with the built-in event scripts.
### Good day, bad day
Two captures of the **same action**, one healthy and one sick, are the strongest pair of evidence there is. Do not read them packet by packet, but step by step:

| Step | Good day | Bad day | Difference |
|---|---|---|---|
| DNS query → answer | 3 ms | 3 ms | none |
| SYN → SYN-ACK | 20 ms | 20 ms | none |
| request → first byte | 45 ms | 48 ms | none |
| first → last byte | 0.3 s | 41 s | **here** |

The step with the difference gets your attention, all the others are acquitted. In this example: path, name and server are fine, and the transfer is suffering, so look for loss or a small window.

Not every difference is a finding. One repeated packet also occurs on good days. So make **two** good captures: what already differs between them does not count.
@example The guard on the window sill
A branch loses its connection “sometimes, never when support is looking”. Instead of a fourth visit, a technician leaves an old laptop with the guard script there. After nine days, it has six files. In all six, the ARP entry of the gateway is missing, and all six are from rainy days. The router is on the other side of the courtyard, connected by a copper cable in a pipe without a cover. A fibre cable cost less than the three visits before.
@check
? A ring of 10 files with 100 MB each, 40 Mbit/s of traffic. How far does it reach back?
- About 25 minutes :: A factor of 8 too much: bytes and bits confused.
+ About 3 minutes
- About 25 seconds :: This would be a single file of 100 MB, and a bit more.
- About 3 hours :: For this, 60 times as much space would be needed.
= 1,000 MB × 8 ÷ 40 Mbit/s = 200 s.
? How do you make the same ring reach back further without more disk space? Choose all that apply.
+ Keep only the headers
+ Filter for the affected hosts
- Name the files by date :: Names save no space.
- Split the space into more, smaller files :: The sum remains the same.
= What is not recorded does not overwrite anything.
? Good and bad day differ only in the step “request → first byte”: 50 ms against 6 s. Who do you talk to?
- The network provider :: The handshake is as fast as on the good day.
- The team for name resolution :: Its step shows no difference.
- The users, they should wait for the next day :: The finding is already clear.
+ The server team
= And you bring along two captures instead of a suspicion.

== challenge | Challenge: every evening at ten past nine | 14
@text
In a clinic, the ward on the second floor loses the server in the evening, each time for a few minutes. All times as they were noted; local time is UTC+2.

```
Tickets         Mon 21:12 · Tue 21:10 · Thu 21:11 · none on Wed, Fri, Sat, Sun
Monitoring      Thu 21:10 ward switch SW-W2 not reachable, 21:15 reachable
Core switch     Thu 19:09:41 UTC  Gi1/0/12 (to SW-W2) changed state to down
                Thu 19:12:37 UTC  Gi1/0/12 (to SW-W2) changed state to up
SW-W2           Fri 09:00 local   uptime is 11 hours, 48 minutes
Server          backup every day at 22:00 · no errors in the log
Change log      no entry for SW-W2 since February
Building        cleaning on the second floor: Mon, Tue, Thu from 21:00
```
@quiz
? At what local time did the link to SW-W2 go down on Thursday?
- At 19:09 :: That is the time in UTC.
+ At 21:09
- At 17:09 :: The two hours are added, not subtracted.
- At 21:15 :: Then monitoring saw it again.
= 19:09 UTC + 2 hours. Now it fits the tickets.
?input How many seconds was the link down?
+ 176
= From 19:09:41 to 19:12:37: 2 minutes and 56 seconds.
? What does the uptime of SW-W2 say?
- It was updated during the night :: The change log would have to show this.
- It has been running without interruption since February :: Then it would be hundreds of days.
- Only its uplink was unplugged :: Then the switch would not have restarted.
+ It was without power
= 9:00 minus 11:48 is 21:12: it started at this moment. So it was not the cable that failed, but the power.
? Which suspicion fits all the lines?
- The backup of the server overloads the line :: It starts at 22:00, and on every day.
- A protocol timer is set incorrectly :: It would also run on Wednesday.
+ The vacuum cleaner needs the socket
- The core switch has a defective port :: Ports do not know the days of the week.
= Monday, Tuesday, Thursday, from 21:00, roughly the same time: people, not machines.
? Which measures do you take? Choose all that apply.
+ Put the switch on a separate, labelled socket
+ Show the cleaning team a free socket
+ Alarm when a switch restarts
- Forbid cleaning in the evening :: The cause is the socket and not the cleaning.
= Friendly, cheap, and the next restart will be noticed at once.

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
- “Urgent!!!” in the title of the ticket :: Everybody writes this.
- The job title of the person who reported it :: It changes nothing about the fault.
- A guess without a test, but with conviction :: It leads the next person astray.
+ Tests already done, with their results
= Including what has been excluded.
? When is it right to escalate?
+ When time, knowledge or rights run out
- Only when everyone in the team has gone home :: By then, hours have been lost.
- Never, since it would be a sign of weakness :: Calling in time is professional.
- Immediately with every ticket that comes in :: Then nobody learns anything.
= Set the limit beforehand.
? What should the title of a knowledge entry be?
- The internal error number on its own :: Hardly anybody searches for it.
- The name of the author and the date :: They belong in the text.
+ The symptom in the words of the searcher
- The cause in technical terms only :: Whoever knows it no longer has to search.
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
- 6 minutes :: This is how long the repair took.
+ 16 minutes
- 99 minutes :: This is the time from the start to the change being rolled back.
- 1 minute :: This lies between the change and the fault.
= 09:03 to 09:19.
? Which measure is formulated well?
- Improve the monitoring of all routers :: Who, what and by when?
- Everyone must be more careful in future :: Nobody can check that.
- Find the culprit and speak to them seriously :: Next time nobody will tell you anything.
+ Text message after 60 s of neighbour loss, Omar, 8 May
= Concrete, with a name and date.
? Why does one ask “why?” several times?
+ To get to conditions that can be changed
- To put pressure on the person concerned :: Then they will hide the next mistake.
- To fill the pages of the report :: One page is enough.
- Because exactly five times are prescribed :: The number is a rule of thumb.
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
- Raj made a mistake while renewing the certificates :: This is a person and not a condition.
- The load balancer lb1 was defective and had to be restarted :: The restart changed nothing.
+ The load balancer did not know the CA of the new certificates
- The shop returned the status code 502 to its customers :: This is the symptom.
= Condition instead of person.
? Which step had no effect and should nevertheless be in the report?
- Adding the CA at 10:33 :: This was the solution.
- Lea’s look at the log at 10:26 :: It brought the decisive hint.
- The change of the certificates at 9:55 :: It had a great effect.
+ The restart of lb1 at 10:15
= It cost time and additionally interrupted other sites on it.
? Which measures do you propose? Choose all that apply.
+ Distribute a new CA to all systems before its first certificate
+ Test the shop from outside after each certificate change
+ Alarm when no orders arrive for 3 minutes
- Forbid Raj to change certificates in the future :: The next person would stumble over the same gap.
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
- Discuss first whether the two are connected :: Customers are waiting for the result.
+ Roll back first, analyse afterwards
- Make further changes to bypass the fault :: Soon there are two faults.
- Wait until someone finds proof of the cause :: Rolling back is the proof.
= If the time fits, this is the cheapest test.
? What must happen with every workaround?
- It remains for ever, since it works :: This is how the next cause is born.
- It is kept secret so that nobody copies it :: Then nobody can remove it.
- It is applied three times to be safe :: Once is enough, if it is recorded.
+ It gets a reason, an owner and an end date
= Otherwise it becomes the next cause.
? You have repaired one of several faults. What then?
+ Test again from the beginning
- Assume that the rest solves itself :: The others were only hidden.
- Close the ticket and go home :: The users still cannot work.
- Reverse the repair, as it did not help :: It did help, one step further.
= Faults hide each other.

== multiple-faults | Several independent faults | 42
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
- The repair was wrong and has to be undone :: The old message has gone.
- Nothing, both of them mean “does not work” :: They come from different layers.
+ Progress: the name works now
- The server refuses the connection :: That would be “connection refused”.
= The next fault becomes visible.
? When do you suspect several faults?
- Never, there is always exactly one cause :: After a move, there are often five.
+ When one cause does not explain everything
- Only if the fault occurs at the weekend :: Faults do not know the calendar.
- As soon as more than one user is affected :: One fault can affect hundreds.
= Particularly after moves and major changes.
? What belongs to an acceptance test after an incident? Choose all that apply.
+ Functions that were affected
+ Functions that were not affected
+ What is supposed to be blocked
- Only the last thing that was repaired :: A repair can break something else.
= Look for regressions, too.

@lab monday-mixed

== graded-cases | Ten case files | 20
@goals
- Work through unknown cases in a fixed order
- Judge in advance which check costs little and excludes much
- Justify the result so that someone else accepts it
@terms
- Case file: complaint, possible causes and observations of one fault
- Obvious suspicion: cause that everybody thinks of first, right or wrong
@theory
### How to work on a case
There are ten case files here: three simple ones, four in which the obvious suspicion is wrong, and three in which the trace lies where nobody looks at first. Proceed in the same way each time:

1. Read the complaint twice. Which words are observations, which are interpretations?
2. Before the first click, say aloud which cause you consider likely, **and what would refute it**.
3. Choose the check with the most closed branches per minute. Restarting, reinstalling and replacing are at the very bottom of this list: expensive, and they exclude little.
4. Only click the cause when one branch is left. Having guessed right is not a success in this exercise: in real life, you would not know why it worked.

::casefile case=4 | Level 2. Count the minutes, and try a second time for the best possible result.
### What the ten cases have in common
Afterwards, look at which checks were the cheapest. The same five come up again and again:

| Check | Costs | Separates |
|---|---|---|
| **Ask the neighbour** | 1 min | device ↔ network |
| **Count and look for a rhythm** | 2 min | chance ↔ one of several ↔ timer |
| **Small and large** | 1 min | path ↔ size |
| **Near and far at the same time** | 1 min | own radio ↔ line |
| **Read all tickets side by side** | 2 min | many causes ↔ one |

None of them needs special rights, a visit or a restart. This is why they come first, also at three in the morning, also when the managing director is standing behind you.

::casefile case=8 | Level 3. Three people, three services, one message that leads astray.
### And now with your own hands
In the lab at the end of this lesson, nobody tells you what has been broken. You only get the ticket, and three independent faults hide one another. Keep a sheet beside you with the columns *seen*, *suspected*, *tested*, *result*, and after each repair begin again at the PC.
@example Two teams, one case
In a training course, two teams get case 6, the report that takes six seconds. Team A puts the old switch back, because that was the last change: 40 minutes, no difference. Team B records a single request: 4 minutes, three of the four branches closed. In the debriefing, team A says: “But the switch was the most likely cause!” True. It was simply not the cheapest thing to check. First check what is quick, then what is likely.
@check
? Check A takes 2 minutes and closes two of four branches, check B takes 30 minutes and closes three. Which one do you start with?
- B, because afterwards only one branch is left :: Perhaps A and one more short check achieve the same.
- Both at the same time, to save time :: Then you no longer know what had which effect.
+ A, and then look again
- None, I repair the most likely cause :: Without evidence, this is a guess.
= One branch per minute against one in ten minutes.
? You click the right cause while two branches are still open. Why is this not good enough?
+ You could not prove it
- The fault will certainly come back :: Not necessarily, the repair may be right.
- The other two causes also have to be repaired :: They were only possible, not real.
- The check was too cheap for the result :: Cheap checks are the best ones.
= Next time you guess just as confidently, and wrongly.
? Which check separates “our Wi-Fi” from “the internet line” the fastest?
- A speed test on any website :: It measures both together.
- A new driver for the network card :: This is a repair and not a check.
- A call to the provider’s hotline :: They only see the line.
+ Ping the router and 9.9.9.9 together
= If only the distant one is restless, the radio is acquitted.
@lab branch-monday

== challenge | Final scenario: ten hidden faults | 45
@lab final-ten

%% exam | Troubleshooting: final assessment
? A user reports “nothing works”. What is your first question?
- Have you already restarted it? :: This destroys traces and says nothing.
- Which switch are you connected to? :: No user knows that.
- Who was working on it last? :: It sounds like a search for a culprit.
+ What do you see on the screen?
= Observation before interpretation.
? Two of three neighbours on the same switch work, one does not. What is excluded?
+ The switch’s uplink and the router
- The PC of the affected person :: The fault can easily be here.
- The cable of the affected person :: Only this person uses it.
- The switch port of the affected person :: The neighbours use other ports.
= Shared components work.
? What do you do if a change has not helped?
- Leave it in, it might help later :: It might also harm later.
- Add two more and test them together :: You would not know which one worked.
+ Undo it before the next one
- Restart the router and hope :: Hope is not a test.
= One difference at a time.
? mtr: hop 4 shows 55 % loss, hops 5 to 8 show 0 %. Interpretation?
- Hop 4 is defective and must be replaced :: It forwards everything.
+ Hop 4 only answers some probes
- The line loses 55 % of all data :: Then hops 5 to 8 would show it too.
- The destination is blocking ICMP :: It answers, with 0 % loss.
= Loss must continue to the end.
? “Connection refused” on port 443. Which statement is certain?
- The host is switched off :: Then nobody could refuse.
- The route to the host is missing :: An answer has come back.
- A firewall silently discards it :: This leads to a timeout.
+ The host answers, the port is closed
= RST received.
? One PC has 10.20.1.15/16 in a /24 network. What does it notice?
+ Other subnets of 10.20.0.0/16 are unreachable
- The Internet does not work any more :: It is clearly far away and goes via the gateway.
- Nothing works, not even the neighbours :: They are correctly regarded as local.
- Only the resolution of names fails :: It depends on where the DNS server is.
= It considers them local.
? A port has negotiated 100 Mbit/s and shows CRC errors. Cause?
- A wrong gateway :: It does not damage frames.
- A full DHCP pool :: Then there would be no address.
+ A damaged cable
- A wrong DNS server :: Names are far above layer 1.
= Layer 1.
? All switches flicker, CPU 100 %, MAC flapping in the log. First measure?
- Read the configuration of all switches :: It takes too long during a storm.
+ Unplug the cable or uplink added last
- Exchange the DNS server of the network :: It has nothing to do with MAC flapping.
- Update the firmware of the core switch :: First the network must be calm.
= Interrupt the loop.
? Requests reach the server, replies leave it, the client sees nothing. Where do you look?
- At the way from the client to the server :: The requests arrive.
- At the browser of the client :: Nothing reaches it at all.
- At the software of the web server :: It has answered.
+ At the way back
= Test both directions separately.
? ping -f -l 1300 OK, 1472 no answer. What is it?
+ A small MTU and a blocked message
- Loss because of interference :: It would also hit the small packets.
- A wrong mask on the sender :: The size would not matter.
- A loop between two routers :: Then “TTL expired” would appear.
= Black hole.
? Gateway OK, 9.9.9.9 OK, name fails. Which service?
- DHCP :: The PC has an address.
+ DNS
- NAT :: 9.9.9.9 is reached through it.
- NTP :: The time does not resolve any names.
= Three tests, one minute.
? One stream 80, eight streams 610 Mbit/s. What limits the single stream?
- A 100 Mbit/s link in the path :: 610 pass through.
- The hard disk of the server :: iperf3 writes nothing to it.
+ Window or loss
- The number of users :: They would slow down all the streams.
= The line itself has capacity.
? The request is confirmed after 25 ms, the answer comes after 6 s. Who is responsible?
- The network :: It confirmed after 25 ms.
- The switch of the client :: It has passed everything on.
- The network cable :: It knows no six-second pauses.
+ The server or its database
= The network answered in 25 ms.
? What helps to find out within 30 seconds whether a home network is to blame?
+ Trying it with the phone’s hotspot
- Reinstalling the laptop completely :: Hours, and the home network stays the same.
- Buying a new router for the home :: This is a repair based on a guess.
- Changing the DNS server of the laptop :: It only tests one single cause.
= Everything else remains the same.
? What is a good result of a post-incident review?
- The name of the culprit for the management :: Then the next mistake will be hidden.
- The advice “be more careful next time” :: Nobody can check it.
+ Few measures, each with a name and date
- A document of 40 pages without follow-up :: It is read once, if at all.
= So that something changes.
