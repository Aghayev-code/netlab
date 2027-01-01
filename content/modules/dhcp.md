%% dhcp-messages | DHCP Messages in Depth | Every field, every type.
== packet-fields | The packet and its fields | 12
@goals
- Read op, xid, ciaddr, yiaddr and giaddr
- Match requests and replies by the transaction ID
- Predict whether a reply is broadcast or unicast
@terms
- xid: transaction ID, connects question and answer
- ciaddr: address that the client already uses
- yiaddr: “your” address, assigned by the server
- giaddr: address of the relay
- chaddr: the client’s MAC address in the DHCP packet
@theory
### An old form
DHCP uses the packet format of its predecessor BOOTP from 1985. Imagine a printed form in which each party fills in its fields:

| Field | Who fills it in? | Meaning |
|---|---|---|
| op | both | 1 = request, 2 = reply |
| xid | client | random number, returned by the server |
| flags | client | broadcast bit |
| ciaddr | client | “I already have this address” |
| yiaddr | server | “you get this address” |
| siaddr | server | server for the next boot step |
| giaddr | relay | “the client is in my subnet” |
| chaddr | client | MAC address |
| options | both | everything else |

The actual message type (Discover, Offer …) is *not* in `op`, but in **option 53**.

::seq id=dhcp | Step through the normal case and note the addresses of each message.
### What does xid help with?
If 50 PCs start at 8 a.m., all replies are broadcast. Every client hears everything and only picks out the replies with *its* xid and its MAC address. In a capture you filter by the xid to see exactly one conversation.
### ciaddr or not?
- New client: ciaddr = 0.0.0.0, wish as **option 50** (requested address).
- Renewal: ciaddr = own address, unicast to the server.

These two cases explain at first glance whether a Request belongs to a new lease or to a renewal.
### Broadcast or unicast?
How do you send an IP packet to somebody who does not have an address yet? The server knows the MAC address and the assigned IP address, so it could address the frame directly. Some systems, however, do not accept unicast packets before their address has been configured. They set the **broadcast flag**, and the server answers to 255.255.255.255. Others leave it at 0 and accept unicast. Both appear in the same network, and both are correct.
@example Two conversations in one trace
A capture shows Discover, Discover, Offer, Offer, Request, Ack, Request, Ack within 40 ms. It looks as if one client had asked twice. The xid sorts it out: 0x3F21 belongs to the new laptop, 0x90AB to the phone that was plugged in at the same moment. Two perfectly normal four-step sequences, interleaved.
@check
? In which field is the address assigned to the client?
- siaddr :: This names the server for the next boot step.
+ yiaddr
- ciaddr :: Here the client enters an address it already uses.
- giaddr :: This belongs to the relay.
= “Your IP address”.
? How does a client recognise that a broadcast reply is meant for it?
- By the source port of the server :: It is 67 for all clients.
- By the remaining TTL of the packet :: It is the same for all receivers.
+ By transaction ID and MAC address
- By the total length of the message :: Many replies have the same length.
= Both are returned unchanged.
? A Request has ciaddr = 10.4.2.17 and is sent by unicast. What is it?
+ A renewal of a lease
- The third step of a new assignment :: Then ciaddr would be empty and the message a broadcast.
- A search for a second server :: It goes to one server only.
- A rejection of the address :: That is called Decline.
= The client is already using the address.
@practice Read the four messages | capture id=lease
Open the DHCP layer of each packet.
? In which packet does the mask appear for the first time?
- 1 :: The client knows nothing yet.
+ 2
- 3 :: The client only accepts the offer here.
- 4 :: It is there too, but not for the first time.
= The Offer already contains the options.
? What does the Request contain so that other servers withdraw their offers?
- The lease time it would like :: This does not tell anyone who was chosen.
- The address of its router :: It only learns this from the server.
- The mask of its network :: It is the same in every offer.
+ The server identifier
= It names the chosen server and is a broadcast.

== message-types | All eight message types | 11
@goals
- Explain NAK, DECLINE, RELEASE and INFORM
- Deduce the cause from an unusual message
- Follow a restart with an existing lease
@terms
- NAK: the server’s refusal: “you may not use this address”
- DECLINE: the client’s complaint: “this address is already in use”
- RELEASE: early return of the lease
- INFORM: “I have an address, but give me the options”
@theory
### Beyond DORA
| Type | Direction | When? |
|---|---|---|
| Discover (1) | C → S | looking for a server |
| Offer (2) | S → C | proposal |
| Request (3) | C → S | acceptance, renewal or confirmation |
| **Decline (4)** | C → S | address is occupied |
| Ack (5) | S → C | confirmed |
| **Nak (6)** | S → C | refused |
| **Release (7)** | C → S | returned |
| **Inform (8)** | C → S | options only |
### NAK: wrong network
A laptop comes from the office (10.1.0.0/24) into the branch (10.2.0.0/24). It remembers its lease and asks for confirmation straight away with a Request for 10.1.0.55, without Discover. The branch server knows that this does not fit here and says **NAK**. The laptop immediately starts with Discover. Without the NAK, it would have waited for several seconds.

Many NAKs in the log? Two servers with different ideas of the subnet, or a VLAN that was renumbered.
Whether a server says NAK is a setting. Many products, Kea among them, are cautious at first: an unknown client might belong to another server. Only when a server is declared **authoritative** does it refuse. We measured both with the same client and the same server:

| Setting | What happens | New address after |
|---|---|---|
| not authoritative | three Requests without an answer, then Discover | 11 s |
| authoritative | Request, NAK, Discover | 0.005 s |

If yours is the only server for the subnet, switch it on.

### DECLINE: conflict detected
After the Ack, the client checks with ARP whether anyone answers to the new address. If so: **DECLINE**. The server marks the address as unusable (*BAD_ADDRESS* in Windows) and assigns another one. Many of these entries are a clear signal: static addresses inside the pool.
### RELEASE and what happens without it
`ipconfig /release` returns the address. When simply switched off or unplugged, clients do **not** send anything. The server only finds out when the lease expires. This is why the lease time decides how long “dead” addresses block the pool.
### Restart
A PC that is restarted sends just Request and receives Ack: two messages instead of four. So a trace without Discover is no fault.
@example 40 bad addresses
In a school, the DHCP server shows 40 entries “BAD_ADDRESS” in a pool of 100. Nobody gets an address any more. The declines come from many clients, all for addresses between .100 and .140. There a contractor had set up 40 new projectors with static addresses the day before, *inside* the pool. After the projectors were given reservations, the entries were deleted.
@check
? What does a NAK mean?
- The pool is empty at the moment :: Then there is usually no reply at all.
+ The address is not valid here
- The client has sent a wrong password :: DHCP knows no password.
- The connection to the server has failed :: Then no NAK could arrive either.
= Typical after moving to another network.
? The server log contains many DECLINE messages. Which cause is most probable?
- A lease time that is too long :: This fills the pool but causes no conflicts.
- A relay that is missing in one VLAN :: Then nothing at all would arrive.
- A DNS server that is entered wrongly :: The address itself would be fine.
+ Static addresses in the pool
= Clients find the assigned address already in use.
? A trace only shows Request and Ack. Assessment?
+ Normal after a restart
- The Discover was lost on the way :: Without an Offer there would be no Request.
- A rogue server has answered first :: Then you would see its Offer.
- The pool of the server is exhausted :: Then there would be no Ack.
= It still knows its address.
? Which message does a laptop send when the cable is unplugged?
- A Release to its own server :: It has no connection left to send it.
- A Decline to all servers :: This reports a conflict.
+ None at all
- An Inform with its address :: This asks for options only.
= It could not send anything any more.

== challenge | Challenge: a client’s history | 11
@text
Server log, one client (MAC …:4A:17), shortened:

```
Mon 08:01:12  Request  10.1.5.33  ciaddr 0.0.0.0    → Ack
Mon 20:01:14  Request  ciaddr 10.1.5.33 (unicast)   → Ack
Tue 08:03:40  Request  10.1.5.33  ciaddr 0.0.0.0    → Ack
Tue 13:30:02  Request  10.1.5.33  giaddr 10.1.9.1   → Nak
Tue 13:30:02  Discover            giaddr 10.1.9.1   → Offer 10.1.9.61
Tue 13:30:02  Request  10.1.9.61  giaddr 10.1.9.1   → Ack
Tue 13:30:03  Decline  10.1.9.61
Tue 13:30:13  Discover            giaddr 10.1.9.1   → Offer 10.1.9.62
Tue 13:30:13  Request  10.1.9.62  giaddr 10.1.9.1   → Ack
Tue 16:45:20  Release  10.1.9.62
```
@quiz
? What happened on Monday at 08:01?
- It received an address for the first time :: Then there would be a Discover.
- It moved into another subnet :: The address stays the same.
- It renewed its lease halfway through :: Then ciaddr would be filled in.
+ It had its old lease confirmed
= Request without Discover, ciaddr empty.
?input How many hours is the lease time if the client renewed halfway through on Monday at 20:01?
+ 24
= 12 hours are 50 %.
? What happened on Tuesday at 13:30:02?
- The server failed for a moment :: It answers within the same second.
+ The client moved to 10.1.9.0/24
- The pool of 10.1.5.0/24 was exhausted :: The client asked for its own address.
- The MAC address of the client changed :: The log concerns one MAC address only.
= A different giaddr, and the old address does not fit there.
? What does the Decline tell you?
- The client prefers a different address :: Clients have no preferences about that.
- The server has no more addresses :: It offers the next one immediately.
+ Another device is already using .61
- The mask in the offer was wrong :: A client would not notice that.
= Look for a static address in the pool.
? What does the Release at 16:45 suggest?
+ Someone returned the address on purpose
- The cable was pulled out of the socket :: Then no message arrives.
- The lease had reached its normal end :: At the end the client sends nothing.
- The server had been restarted just before :: This does not cause messages from clients.
= It is an active step.

%% lease-lifecycle | The Lease Lifecycle | From binding to expiry.
== t1-t2-expiry | T1, T2 and expiry | 12
@goals
- Calculate renewal times
- Predict who fails when after a server outage
- Distinguish renewing and rebinding
@terms
- T1: 50 % of the lease time, renewal with the own server by unicast
- T2: 87.5 %, search for any server by broadcast
- Renewing / rebinding: states of the client after T1 and T2
@theory
### Three points in time
```
0 % ─────────── 50 % (T1) ─────────── 87.5 % (T2) ──── 100 %
Bound           Renewing               Rebinding        Address gone
                unicast to             broadcast to
                own server             all servers
```

Lease of 24 hours, obtained at 08:00: T1 at 20:00, T2 at 05:00, end at 08:00 the next day.

At T1, the client asks *its* server directly. If it replies, the full time starts again. In normal operation, a lease therefore **never** gets below half. If there is no answer, the client repeats at half of the remaining time, and from T2 it asks all of them. At 100 %, it must stop using the address **immediately**, and all connections break off.
### The server is down. Who notices?
With a 24-hour lease, all clients have between 12 and 24 hours of time left (because they renew at the latest at half). So:

- **Immediately** affected: devices that are switched on for the first time or move into another subnet.
- **After 12 hours** at the earliest: the first running devices.
- **After 24 hours**: all.

A restarted PC with a valid lease, when no server answers, tries its remembered gateway. If it replies, Windows keeps the address. That is why the failure is often discovered only hours later, and always by the visitors first.
::leaseline lease=480 down=40 len=30 | Lengthen the outage until the client loses its address. Then look for the longest outage that nobody notices.

### Rule
You have **half the lease time** to repair the server. With an 8-day lease that is four days, with one hour it is 30 minutes. Short leases require a highly available server.
@example Friday to Monday
On Friday at 17:00, the DHCP server fails unnoticed. Lease time: 8 days. On Monday, 300 employees work without any problem. Only a trainee with a new laptop gets no address. “Something is wrong with this laptop” is the first guess, and two hours are spent on it. A look at `ipconfig /all` on a neighbouring PC would have shown: lease obtained last Tuesday, renewal due today, not extended.
@check
?input A lease of 8 days is obtained on Monday at 12:00. After how many days does the client first try to renew it?
+ 4
= T1 = 50 %.
? How does the client’s request at T1 differ from that at T2?
- T1 is a broadcast to all, T2 a unicast to one :: It is the other way round.
+ T1 asks its own server, T2 asks everyone
- At T2 it asks for a completely new address :: It still wants to keep the old one.
- There is no difference apart from the time :: The receiver is different.
= Only when the own server is silent is everyone asked.
? The DHCP server with 24-hour leases fails. Who has no network first?
- All devices at the same moment :: They have at least half a lease left.
- Servers with a static address :: They do not need DHCP.
- Devices with the oldest lease :: They renewed at half time and have time left.
+ Newly connected devices
= Running clients have at least 12 hours left.
? What must a client do at 100 %?
+ Stop using the address
- Keep it until a server objects :: Someone else could receive it in the meantime.
- Use the address of its neighbour :: This would cause a conflict.
- Restart the operating system :: It simply begins with Discover.
= Others could otherwise receive the same address.

== choosing-lease-times | Choosing lease times | 11
@goals
- Match the lease time to user behaviour
- Calculate the pool size needed
- Prepare address changes by shortening the lease
@terms
- Turnover: number of new devices per unit of time
- Peak occupancy: largest number of leases valid at the same time
@theory
### The calculation
Departed devices occupy their address until the end of the lease. Roughly:

```
addresses needed ≈ devices at the same time + new devices per hour × lease time in hours
```

Café: 40 guests at the same time, 60 new per hour.

| Lease | Needed |
|---|---|
| 24 h (open 12 h) | 40 + 60 × 12 = 760 |
| 2 h | 160 |
| 1 h | 100 |
| 30 min | 70 |

With a /24 (about 250), one hour is fine, 24 hours are not.
### Recommendations
| Environment | Lease |
|---|---|
| Offices with fixed PCs | 1–8 days |
| Offices with many laptops | 8–24 h |
| Guest Wi-Fi | 30–120 min |
| Training rooms | half a day |
| Phones, printers | 1–8 days, or reservation |

Too **short** costs: more requests (harmless today, 1,000 clients with a one-hour lease make about 0.6 renewals per second), but above all less time to react to a failure. Too **long** costs addresses and makes changes sluggish.

Note that modern phones use a *random* MAC address per Wi-Fi network, some even change it regularly. To the DHCP server, each one is a new device. For guest networks, short leases have thus become more important.
### Before a change
You want to give all clients a new DNS server on Saturday. Clients only ask at T1. With a lease of 8 days, some would use the old one until the following week. So **shorten in good time**:

1. At least one full old lease time beforehand: lease to 1 hour.
2. On the day before, everyone has the short lease.
3. Change on Saturday: within 30–60 minutes, everyone knows.
4. Then raise the lease again.
@example Every Wednesday
In an office with 180 desks and a /24 pool, the addresses run out every Wednesday. The lease time is 5 days. On Mondays and Tuesdays, the field staff bring 60 laptops, on Wednesdays another 50 other people come. The laptops from Monday keep their address until Saturday. With 12 hours, the maximum falls from 290 to 215, without a single new address.
@check
?input 50 devices at the same time, 30 new per hour, lease 4 hours. How many addresses are needed approximately?
+ 170
= 50 + 30 × 4.
? Why does a DNS change take effect late with an 8-day lease?
- The DNS cache keeps everything for 8 days :: This is about the server’s address, not about names.
- The server sends the options only once :: It sends them with every renewal.
+ Clients ask again only at T1
- The routers keep the old options :: Routers do not store them.
= Up to 4 days, or 8 with a failure at T1.
? What is the most important disadvantage of very short leases?
- The network becomes overloaded with requests :: Even 1,000 clients cause less than one renewal per second.
+ Little time left for a repair
- The addresses run out much sooner :: They become free sooner.
- The clients work noticeably more slowly :: They do not notice renewals.
= Half the lease time is your repair window.

== challenge | Challenge: office, café, training centre | 11
@text
You are planning lease times for three sites, each with one subnet:

- **Office**: 120 PCs with fixed places, 20 laptops. Pool 200 addresses. The DHCP server is a single device; replacement takes a day.
- **Café**: open from 8 to 20 h, up to 60 guests at the same time, 80 new guests per hour. Pool 230 addresses.
- **Training centre**: 5 rooms with 24 participants each, new groups daily, sometimes two per day (morning/afternoon). Pool 250.
@quiz
? Which lease suits the office?
- 1 hour :: Then only 30 minutes remain for a repair.
- 12 hours :: Then only 6 hours remain in the event of a failure.
- 60 days :: Changes and departed devices would take far too long.
+ 4 days
= T1 after 2 days: enough time to replace the server.
?input Café with a 2-hour lease: how many addresses are needed approximately?
+ 220
= 60 + 80 × 2 = 220, just under 230.
? What is better for the café?
+ 1 hour: 140 addresses are enough
- 2 hours, because this is just sufficient :: A rush would exhaust the pool.
- 12 hours, one for the whole opening time :: 60 + 80 × 12 = 1,020 addresses.
- A lease that never ends at all :: After a few days, no address would be left.
= A rush or random MAC addresses would otherwise exhaust the pool.
? Training centre with 24-hour leases and two groups per day: what happens?
- No problem at all, 120 addresses are enough :: The morning leases are still valid.
- The afternoon group gets the morning addresses :: The server does not take them back early.
+ The pool runs out in the afternoon
- The server deletes all of the leases at noon :: Nothing of the kind happens by itself.
= Morning devices still hold their addresses.
? What do you choose there?
- 24 hours :: This is exactly the present fault.
+ 4 hours
- 5 minutes :: Any brief outage would hit everybody.
- 5 days :: The addresses of several groups would pile up.
= Morning leases expire by the time the afternoon is under way, and no one is disturbed during a course.

%% dhcp-scopes | Scopes and Pools | Managing address space.
== ranges-and-reservations | Ranges, exclusions and reservations | 12
@goals
- Avoid overlap with static hosts
- Use reservations for printers and servers
- Lay out a uniform scheme
@terms
- Scope: an address range with its options on the server
- Exclusion: part of a scope that is not assigned
- Reservation: fixed assignment of an address to a MAC address or client ID
@theory
### One subnet, clear zones
```
10.4.20.0/24
  .1  – .9     network devices (gateway, VRRP)       static
  .10 – .49    servers, controllers                  static or reserved
  .50 – .99    printers and special devices          reservation
  .100 – .229  pool for clients                      dynamic
  .230 – .254  reserve                               free
```

The same scheme in every subnet: then .60 is always a printer, and nobody has to look up anything.

An **exclusion** is the second-best solution: scope .1–.254, with .1–.99 excluded. It does the same, but anyone who forgets an exclusion creates conflicts. A scope that only contains what may be assigned is safer.
### Reservation instead of static
| | Static on the device | Reservation |
|---|---|---|
| Address always the same | yes | yes |
| Managed centrally | no | **yes** |
| New DNS server or gateway | adjust each device | arrives by itself |
| After device replacement | set again | adjust the MAC address |
| Works without a DHCP server | yes | only until the lease expires |

For **printers, cameras, phones, access points**: reservation. For **routers, DHCP and DNS servers themselves**: static, as they must work before DHCP does.

The reservation is tied to the **MAC address** (or the client ID). A replaced network card, a docking station, or a random MAC address, and it no longer applies.
### Does the reservation belong inside the pool?
That depends on the product. With Windows servers it must be within the scope, with ISC software such as Kea it can be outside the dynamic pool. Look it up; a wrong assumption causes either an error message or a conflict.
@example The printer on the move
A print server knows its printers by address. After a power cut, a printer without a reservation gets another address. 25 employees print into the void, and at another desk mysterious pages appear, since the old address now belongs to a different printer. A reservation takes one minute to set up. The search had taken one and a half hours.
@check
? Which device should get a static address rather than a reservation?
- A printer in the corridor :: A reservation is better here.
- A camera at the entrance :: It can wait for the DHCP server.
+ The DHCP server itself
- An IP phone on a desk :: It needs further options from DHCP.
= It must run before addresses are assigned.
? A printer has a reservation but receives a different address after repair. Why?
+ Its MAC address has changed
- The lease time was much too long :: A reservation does not depend on it.
- The printer has no name in DNS :: The server looks at the MAC address.
- A reservation applies only once :: It applies until someone deletes it.
= The server does not recognise it any more.
? What is the advantage of a uniform zone scheme in every subnet?
- There are more addresses in each subnet :: The number stays the same.
- DHCP answers the clients faster :: The scheme has no influence on this.
- The hosts do not need a mask any more :: They always need one.
+ The address tells the kind of device
= Uniformity saves looking things up.

== utilisation | Utilisation and alerts | 11
@goals
- Detect exhaustion before users do
- Choose among the remedies
- Distinguish a genuine shortage from an attack
@terms
- Utilisation: share of assigned addresses in the pool
- Threshold: value at which an alert is triggered
- Superscope / multinet: several subnets in one VLAN
@theory
### Monitoring
A full pool announces itself, if someone is looking. Measure the utilisation every five minutes and set two thresholds: **80 %** as a warning, **95 %** as an alarm. Look at the *trend*: from 60 to 75 % in three months means you still have half a year. From 60 to 95 % in ten minutes means something is happening right now.

Also measure *NAK*, *Decline* and Discovers without an Offer. They are early signs of other faults.
### Four remedies, from quick to thorough
1. **Clean up**: delete leases of devices that have demonstrably disappeared. Works immediately, but only once. Beware: if you delete the lease of a device that is still in use, you create a conflict.
2. **Shorten the lease**: lasting with high turnover. Takes effect as the old leases expire.
3. **Enlarge the pool**: is there still space in the subnet?
4. **Enlarge the subnet** (/24 → /23) or **divide** it into two VLANs. With /23, the mask must be changed on *all* devices, including statically configured ones and the gateway. A second VLAN is often cleaner.

A **superscope**, i.e. two subnets in the same VLAN, looks tempting as you do not need to renumber anything. But the subnets then talk to each other through the router, and troubleshooting becomes confusing. Only as a transition.
### Or is it an attack?
Hundreds of leases within a minute, with MAC addresses without a recognisable manufacturer, without host names, all at the same switch port: that is **starvation**, the subject of a later submodule. Enlarging the pool would only feed the attacker.
@example The alarm that came too early, fortunately
On Tuesday at 10:12, a warning comes in: pool VLAN 40 at 81 %, normally 55 %. Nobody has complained. The lease list shows 60 new entries from one manufacturer: the building technology company has installed sensors that morning and connected them to the office VLAN. They are moved to the IOT VLAN. Without the warning, the remaining 60 sensors would have paralysed the office in the afternoon.
@check
? The utilisation jumps from 60 to 95 % within ten minutes. What do you do first?
- Enlarge the subnet to a /23 immediately :: You do not know the cause yet.
+ Look at the new leases
- Ignore it, since 5 % are still free :: At this speed they last two minutes.
- Restart the DHCP server as a precaution :: This frees no address and removes no cause.
= The speed suggests a particular event.
? What is dangerous about manually deleting leases?
- The server loses its configuration :: Leases and configuration are separate.
- The pool becomes smaller each time :: It becomes freer.
+ An address in use is given out again
- Nothing, the clients ask at once :: They know nothing about it until T1.
= The device continues to use its address.
? You change a subnet from /24 to /23. What is often forgotten?
+ The mask of static devices
- The addresses of the DNS root servers :: They have nothing to do with it.
- The MAC addresses of the new clients :: They do not change.
- The TTL in the packets of the router :: It does not depend on the mask.
= They consider half the subnet to be remote.

== challenge | Challenge: the scope that is full on Wednesdays | 11
@text
Subnet 10.8.16.0/24, scope 10.8.16.20–10.8.16.239 (220 addresses), lease 6 days. Lease list on Wednesday at 9:40:

```
Total leases                                           220
  last seen within 1 hour                              131
  last seen Monday or Tuesday                           74
  manufacturer unknown (random MAC), names “iPhone”…    58   (part of the above)
Discover without Offer since 08:00                      46
Decline since 08:00                                      9   (for .33, .34, .35)
```
@quiz
?input How many addresses are blocked by devices not seen since Tuesday (at least)?
+ 74
= They are waiting for their expiry.
? Which measure solves the shortage permanently with the least effort?
- Change the whole subnet to a /23 :: This works but affects every static device.
- Delete the old leases every Wednesday :: This is work every week, with a risk of conflicts.
- Buy a second DHCP server :: The number of addresses stays the same.
+ Shorten the lease to 8–12 hours
= Then Monday’s devices no longer occupy anything on Wednesday.
? What do the declines point to?
- A lease time that is too short :: Declines are caused by conflicts.
+ Static devices at .33 to .35
- Phones with random MAC addresses :: They take many addresses but free ones.
- A rogue server in the VLAN :: It would offer another range.
= Find them, then set reservations or change their addresses.
? The 58 devices with random MAC addresses are private phones. What is the right solution?
- Create a reservation for each of them :: The address changes again and again.
- Block them by their MAC address :: The next one will be different.
+ A guest Wi-Fi with its own subnet
- Leave everything as it is at present :: They occupy a quarter of the pool.
= They do not belong in the office network anyway.
? How do you find out next time before users do?
+ An alert at 80 % utilisation
- Ask the users every Wednesday morning :: Then they are already affected.
- Restart the server every single day :: Leases survive a restart.
- Use longer leases for all the clients :: This makes the shortage worse.
= Monitoring instead of surprise.

%% dhcp-options | DHCP Options | Far more than addresses.
== essential-options | Essential options | 11
@goals
- Configure router, DNS, domain and NTP
- Recognise faults caused by wrong options
- Distinguish global, scope and reservation level
@terms
- Option: numbered additional information in the DHCP message
- Parameter request list: option 55, the client’s wish list
- Inheritance: more specific settings override general ones
@theory
### The numbers you need
| Option | Content | If wrong |
|---|---|---|
| 1 | subnet mask | some neighbours unreachable |
| 3 | router | no access outside the subnet |
| 6 | DNS servers | addresses work, names do not |
| 15 | domain name | short names fail |
| 42 | NTP server | wrong time, login problems |
| 51 | lease time | – |
| 53 | message type | – |
| 54 | server identifier | – |
| 119 | search list | short names of other domains fail |
| 121 | additional static routes | special destinations unreachable |

The client asks by **option 55** for what it wants. The server only delivers what has been requested *and* configured. If a device does not ask for option 42, you can configure it as often as you like. Conversely, Windows does not use the NTP server from option 42 at all.
### Three levels
```
Global        DNS 10.1.0.5, 10.1.0.6      domain corp.example
  Scope 20    router 10.4.20.1            lease 1 day
    Reservation  printer                  lease 8 days
```

The more specific value wins. Define what applies everywhere **once** at the top. If a DNS server changes, that is one entry instead of 60. A typical error arises the other way round: in one scope, somebody once overrode the DNS setting as a test, and years later only this subnet still uses the old server.
### The pattern of a wrong option
- Affects *all* DHCP clients of a scope, but no static devices.
- Occurs *gradually* after a change, as the clients renew.
- Disappears just as gradually after correction.

This time pattern is the best clue. “It started this morning with a few people, and there are more every hour” practically always points to a DHCP option.
@example Growing by the hour
At 9:00 three employees report that they cannot open web pages. At 10:00 there are twelve, at 11:00 thirty. The DNS server, the line and the firewall are fine. At 8:40 someone had entered a new DNS server in the scope, with a typing error: 10.1.0.50 instead of 10.1.0.5. Every client that renews its lease receives the wrong one. After the correction, `ipconfig /renew` helps immediately, or waiting.
@check
? Clients reach addresses, but not names. Which option do you check?
- 3 :: Without a router, distant addresses would fail too.
- 1 :: The mask does not concern names.
- 51 :: This is the lease time.
+ 6
= The DNS servers.
? A fault affects a few DHCP clients at first and more every hour. What does this suggest?
+ A wrong option spreads with renewals
- A cable between two switches is defective :: It would affect everyone behind it at once.
- There is a loop in the network :: It hits everyone within seconds.
- The line to the provider is overloaded :: This would not depend on the lease.
= Clients receive the change one after another.
? You configure option 42, but a device does not use it. What do you check?
- Whether the lease is long enough :: The option arrives with every lease.
+ Whether the device asks for it at all
- Whether the server has another MAC address :: This plays no role.
- Whether the TTL of the reply is too small :: Then the whole reply would be missing.
= The server only delivers what has been requested.

== provisioning-and-classes | Phones, network boot and classes | 12
@goals
- Provision devices with options 43, 66, 67 and 150
- Give different settings to different devices
- Explain the start of a PC from the network
@terms
- Option 66/67: boot server and file name
- Option 150: list of TFTP servers for phones
- Option 43: manufacturer-specific information
- Vendor class: option 60, what kind of device the client is
- PXE: start of a PC over the network
@theory
### An IP phone finds its way
A phone without any settings is plugged in:

1. LLDP-MED: “voice VLAN 20” → the phone tags its frames.
2. DHCP in VLAN 20: address, gateway, **option 150** or **66**: provisioning server 10.1.0.30.
3. The phone loads its configuration, named after its MAC address: `SEP001122334455.cnf.xml`.
4. It registers with the telephone system.

A thousand phones can be installed without touching a single one. Access points find their controller similarly through **option 43**. Its content is defined by each manufacturer itself; often it is a hexadecimal chain from the documentation.
### PXE: a PC without an operating system
The network card asks by DHCP with the vendor class `PXEClient`. The answer: server (66) and file (67). The PC loads this file by TFTP and starts an installation.

BIOS and UEFI devices need **different** files. A fixed option 67 only fits one of the two. Better: a relay to the deployment server, which looks at the architecture and answers accordingly, or a rule by class.
### Classes
With option 60, the client says *what* it is (“MSFT 5.0”, “Cisco AP”). A policy on the server uses this:

| If … | then |
|---|---|
| vendor class starts with “Cisco AP” | option 43 = controller |
| vendor class = PXEClient, UEFI | file bootx64.efi |
| MAC address begins with that of the phone maker | addresses .200–.229 |
| otherwise | normal options |

Caution: classes are **self-declared**. Any device can claim to be a phone. For orderly distribution that is fine, for *security* it is not. That is what 802.1X is for.
@example Half of the new laptops do not install
The deployment has worked for years. Of 40 new laptops, none starts from the network, while the old ones do. In the scope is `67 = pxelinux.0`, a file for BIOS. The new laptops only start with UEFI and cannot use it. With two policies by architecture, both generations install themselves.
@check
? How does a new IP phone learn from which server it should load its configuration?
- By an ARP request to everybody :: ARP only yields MAC addresses.
- By option 3 in the DHCP offer :: This is the router.
+ By DHCP option 150 or 66
- By the name on its sticker :: The phone cannot read it.
= Depending on the manufacturer.
? Why does a fixed option 67 not suffice for all PCs?
- The file name is too long for it :: It fits easily.
- Each PC needs a server of its own :: One server serves them all.
- Option 67 is intended for phones only :: It was made for booting.
+ BIOS and UEFI need different files
= The architecture is in the client’s request.
? Can a vendor class be used as access control?
- Yes, since it is signed by the maker :: There is no signature.
+ No, any client can lie about it
- Yes, but only for printers and phones :: They too merely state it.
- Only together with very short leases :: The lease time proves nothing.
= Use 802.1X for that.

== challenge | Challenge: phones and PCs from one server | 10
@text
A server distributes options for two scopes. Report from users: (1) Phones receive an address but stay on “Searching for server”. (2) PCs in VLAN 10 resolve names, but `files` fails while `files.corp.example` works. (3) New access points do not find their controller.

```
Global:    6 = 10.1.0.5, 10.1.0.6
Scope 10:  3 = 10.1.10.1
Scope 20:  3 = 10.1.20.1    66 = 10.1.0.3O          (voice)
Scope 30:  3 = 10.1.30.1    43 = (empty)            (access points)
```
@quiz
? What is the cause of (1)?
+ A letter O in option 66
- A wrong router in option 3 :: The phones have a working network.
- Missing DNS servers in scope 20 :: They are set globally.
- A lease time that is too short :: Then the address would be lost.
= “10.1.0.3O” is interpreted as a name that does not exist.
? What is missing for (2)?
- A second server in option 6 :: There are already two of them.
- The time server in option 42 :: This has nothing to do with names.
+ The domain in option 15 or 119
- The right router in option 3 :: The full name does work.
= The PC does not know which domain to append.
? At which level do you enter the solution for (2)?
- Separately on every single PC :: This would be 200 times the same work.
- In a reservation for one of the PCs :: Then only this PC would profit.
- In scope 30 of the access points :: The PCs are in scope 10.
+ Globally, for all scopes
= Once at the top instead of repeatedly.
? What do the access points need?
- Option 67 with a boot file :: They already have their system.
+ Option 43 with the controller
- Option 1 with a larger mask :: The network works.
- Option 150 with a phone server :: This one is for phones.
= Alternatively a DNS name that the manufacturer specifies.
? You correct the options. Why do some phones still not work?
- The server ignores later corrections :: It sends them with the next answer.
- Phones never renew their lease :: They renew like all others.
- The cable of the phones is too long :: They have an address.
+ They still hold the old lease
= Restart them, for example by switching PoE off and on.

%% dhcp-relay | DHCP Relay | One server for many subnets.
== relay-and-giaddr | How the relay works | 12
@goals
- Follow giaddr and scope selection
- Name the addresses and ports on each section
- Explain why the return route matters
@terms
- Relay agent: function of a router that passes DHCP on by unicast
- giaddr: gateway address; tells the server which subnet is involved
- Helper address: Cisco’s name for the relay’s target
@theory
### From broadcast to unicast
::seq id=relay | Watch what the router changes. Then switch the relay off.

1. Client: Discover as a broadcast in VLAN 20.
2. Router: receives it on 10.0.20.1, writes this address into **giaddr**, sends it as **unicast** to 10.0.99.5.
3. Server: looks for the scope in which 10.0.20.1 lies, and offers 10.0.20.50. It sends the reply **to giaddr**, i.e. to 10.0.20.1.
4. Router: puts the reply into VLAN 20.

| Section | Source | Destination | Ports |
|---|---|---|---|
| Client → router | 0.0.0.0 | 255.255.255.255 | 68 → 67 |
| Router → server | 10.0.20.1 | 10.0.99.5 | 67 → 67 |
| Server → router | 10.0.99.5 | 10.0.20.1 | 67 → 67 |
| Router → client | 10.0.20.1 | broadcast or client | 67 → 68 |
### giaddr is everything
The server chooses the scope *solely* by giaddr. It has no interface in VLAN 20 and does not need one. If there is no scope matching giaddr, it remains silent.
### Three conditions
1. The relay is on **the router interface of the client’s VLAN**, not on that of the server.
2. The server has a **scope** for this subnet.
3. The server knows a **route back** to 10.0.20.1. The reply goes to the giaddr, not to the router’s nearest interface.

The third is often overlooked: the Discover arrives, the server logs an offer, and the client gets nothing. The offer goes to the wrong gateway.

::relaypath fault=none | First follow the way without a fault. Then choose each fault and say beforehand which of the three capture points still shows something.

After assignment, the client renews by *unicast* directly with the server, past the relay function. This too needs a working route and a permitting firewall (UDP 67/68).
@example Works for a day, then no longer
New VLAN 60: all devices receive an address, everyone is satisfied. The next day, addresses are lost here and there and return after seconds. The relay works, but a firewall rule between VLAN 60 and the server only permits traffic *from the router*. Renewals by unicast from the client itself are blocked. At T2, the broadcast via the relay saves the day in most cases. One additional rule brings silence.
@check
? By what does the DHCP server recognise which scope to use for a relayed request?
+ By the giaddr field
- By the MAC address of the client :: It says nothing about the subnet.
- By the source port of the packet :: It is always 67 from a relay.
- By the VLAN tag in the frame :: The router removes it.
= It contains the router’s address in the client’s subnet.
? Where is the relay configured?
- On the DHCP server itself :: It does not hear the broadcast.
- On every client in the VLAN :: Clients know nothing of it.
+ On the gateway of the client VLAN
- On the interface to the server :: The clients’ broadcast does not arrive there.
= There the broadcast arrives.
? The server logs “Offer 10.0.20.50” for each request, the client receives nothing. What do you check?
- Whether the pool is empty at the moment :: Then there would be no offer.
+ Whether it has a route to 10.0.20.1
- Whether the client has the right DNS server :: It does not have an address yet.
- Whether the lease time is long enough :: This only matters later.
= The reply goes to the giaddr.
@practice Follow the relay | terminal net=relay dev=PC1
Enter `ipconfig /renew` and look at the steps.
? Which address does PC1 receive?
- 169.254.x.x :: This appears only without an answer.
- An address from 10.0.99.0/24 :: This is the server’s network.
- 0.0.0.0 :: It uses this only while it asks.
+ An address from 10.0.20.0/24
= The server selects the scope by giaddr.
? Which address does the router write into the request?
+ 10.0.20.1
- 10.0.99.1 :: This is its interface towards the server.
- 10.0.99.5 :: This is the destination.
- 255.255.255.255 :: This is where the client sends.
= Its interface in the client’s network.

== placement-and-option-82 | Placement, redundancy and option 82 | 11
@goals
- Place relays correctly on routers and layer 3 switches
- Set up two servers behind the relay
- Use information about switch and port
@terms
- Option 82: Relay Agent Information, appended by the switch or router
- Circuit ID: port and VLAN of the client
- Remote ID: identity of the switch
@theory
### Wherever the gateway is
The relay is part of the **gateway configuration**: on the router’s sub-interface or on the SVI.

```
interface vlan 20
 ip address 10.0.20.1 255.255.255.0
 ip helper-address 10.0.99.5
 ip helper-address 10.0.99.6
```

With two helpers, *both* servers receive every request, and the client takes the first offer. With VRRP, the relay must be configured on **both** routers. This is forgotten because everything works until the first failover.

On some Cisco devices, `ip helper-address` also forwards other broadcasts: TFTP, DNS, NetBIOS. Limit this with `no ip forward-protocol udp …`.
### Where exactly is the client?
With **option 82**, the switch adds a note: “came from switch ACC-3, port 14, VLAN 20.” The server can:

- log *where* each lease is located: valuable for incidents;
- assign addresses **by port** instead of by MAC address: the device on machine 7’s socket always receives the same address, even after replacement;
- limit the number of addresses per port.

Providers use this to identify a customer’s connection.
### A classic trap
A switch with DHCP snooping inserts option 82 but leaves giaddr at 0.0.0.0. The next router regards such a packet as suspicious and **discards it**. Symptom: after switching on snooping, nobody receives an address any more. Remedy: on the switch `no ip dhcp snooping information option`, or on the router `ip dhcp relay information trust-all`.
@example Same address for each machine
A production line has 80 machines, each with a controller at a fixed address. When a controller fails, someone replaces it at 3 a.m. With reservations by MAC address, the new MAC address would have to be entered first. With option 82, the address depends on the switch port: unplug the old one, plug in the new one, done. The night shift does not need an administrator.
@check
? On which device do you configure the relay for VLAN 20 if a layer 3 switch is its gateway?
- On every access switch of the floor :: They only pass the broadcast on.
- On the DHCP server in VLAN 99 :: The broadcast does not reach it.
+ On its interface vlan 20
- On the PCs of this VLAN :: A PC cannot do this for others.
= The relay belongs to the gateway.
? After switching on DHCP snooping, no client behind a relay receives an address. Typical cause?
- The lease has become too short :: Snooping does not change leases.
+ The router drops option 82
- The switch has no IP address :: It does not need one for this.
- Snooping encrypts all of DHCP :: It only reads along.
= Switch off the insertion or trust it.
? What does option 82 make possible?
- Much longer leases for the clients :: This is option 51.
- A network with no DHCP server :: It is addressed to the server.
- The encryption of all messages :: It adds information only.
+ Addresses by switch port
= Circuit ID and remote ID name the socket.

== challenge | Challenge: one server for all VLANs | 26
@lab central-dhcp

%% dhcp-server-setup | Setting Up a DHCP Server | From an empty machine to the first lease.
== kea-from-zero | A server on Linux with Kea | 14
@goals
- Collect the decisions before writing the configuration
- Write, check and start a Kea configuration
- Prove with log and lease file that it works
@terms
- Kea: DHCP server of the ISC, successor of the old ISC DHCP server (dhcpd)
- JSON: text format with braces and commas in which Kea is configured
- Lease file: list of all assigned addresses on the server’s disk
@theory
### Six answers before the first line
A DHCP server is configured in ten minutes if you know the answers. Without them, you guess in front of the screen.

| Question | Example |
|---|---|
| On which interface does it listen? | `s0` |
| Which subnet? | 10.70.20.0/24 |
| Which addresses may it give out? | .100 to .199 |
| Which router and which DNS server? | 10.70.20.1 and 10.70.99.53 |
| For how long? | 1 hour |
| Who always gets the same address? | printer-1: .60 |

One thing in addition: the server itself has a **static** address. And before you start, ask whether there is already a DHCP server in this network. A second one harms everybody.
### The six answers as a file
On Ubuntu the package is called `kea-dhcp4-server`, and the file is `/etc/kea/kea-dhcp4.conf`:

```
{ "Dhcp4": {
    "interfaces-config": { "interfaces": [ "s0" ] },
    "lease-database": { "type": "memfile", "name": "/var/lib/kea/kea-leases4.csv" },
    "valid-lifetime": 3600,
    "authoritative": true,
    "option-data": [ { "name": "domain-name-servers", "data": "10.70.99.53" } ],
    "subnet4": [ {
        "id": 20,
        "subnet": "10.70.20.0/24",
        "pools": [ { "pool": "10.70.20.100 - 10.70.20.199" } ],
        "option-data": [ { "name": "routers", "data": "10.70.20.1" } ],
        "reservations": [ { "hw-address": "02:00:5e:00:20:02",
                            "ip-address": "10.70.20.60", "hostname": "printer-1" } ]
    } ]
} }
```

What is outside `subnet4` applies to all subnets, what is inside only to this one. The DNS server therefore stands at the top and the router inside. The reservation .60 lies **outside** the pool: with Kea this is allowed and even advisable.
### Check before you start
`kea-dhcp4 -t <file>` reads the file without starting the server. Two typing errors and what Kea 2.4 says about them:

```
Syntax check failed with: kea-dhcp4.conf:13.9-22: syntax error,
   unexpected reservations, expecting "," or }
Failed to create pool defined by: 10.70.20.100-10.70.20.99
```

The first one is a missing comma. The message names the place where Kea **noticed** it: line 13. The comma is missing one line above. In the second case, the end lies before the beginning.

The check does not find everything. In our trial the file passed, and the server still did not start: the folder for the lease file was missing. So after every start, look at the log: `systemctl status kea-dhcp4-server`, `journalctl -u kea-dhcp4-server`.
### Three proofs
1. The **log** shows two lines per new client (shortened):

```
DHCP4_LEASE_ADVERT tid=0x3a704422: lease 10.70.20.100 will be advertised
DHCP4_LEASE_ALLOC  tid=0x3a704422: lease 10.70.20.100 has been allocated for 3600 seconds
```

2. The **lease file** contains the address, the MAC address and the time at which it ends.
3. The **client** has an address, router and DNS server, and it reaches something outside its own subnet.

Only the third one proves that the *options* are right as well. “It has an address” is half the test.
@example The server that only worked after a restart
An administrator changes the pool in the file and tests with a new laptop. It still receives an address from the old range. They change the file again, more and more drastically. The running server never read it: Kea only loads the file at the start or on command. After `systemctl restart`, it does not start at all any more, since one of the hasty changes contains an error. Now the sequence is fixed: change, `-t`, restart, log, client.
@check
? Kea reports “13.9-22: unexpected reservations, expecting ","”. Where do you look?
- At the MAC address in line 13 :: It has not been read yet.
+ At the end of the line before
- At the last brace of the file :: It is not about the end of the file.
- At the rights of the lease file :: This has nothing to do with the syntax.
= A parser reports the place at which it was surprised. The cause is usually just before it.
? All subnets have the same DNS server. Where do you enter it?
- In every single subnet of the file :: With the next change, one of them is forgotten.
- In the reservation of each client :: Only few clients have one.
- Into the lease file by hand :: The server writes this file itself.
+ Once, outside of the subnets
= General things at the top, special ones inside.
? The configuration check is successful. What does it prove?
+ Only that the file can be read
- That the server is now running :: It has not even been started.
- That the clients get an address :: No client was involved.
- That the plan itself is right :: Kea does not know your plan.
= A wrong router address is valid syntax.

== windows-and-router | Windows Server, the router, and a good handover | 13
@goals
- Set up a scope on Windows Server with PowerShell
- Set up a pool on a Cisco router
- Decide where the server belongs, and hand it over
@terms
- Authorisation: permission in Active Directory for a Windows DHCP server to answer
- Excluded address: Cisco’s word for an address the router must not give out
@theory
### Windows Server in seven lines
```
Install-WindowsFeature DHCP -IncludeManagementTools
Add-DhcpServerInDC -DnsName dhcp1.corp.example
Add-DhcpServerv4Scope -Name "Floor 2" -StartRange 10.70.20.100 -EndRange 10.70.20.199 -SubnetMask 255.255.255.0 -LeaseDuration 08:00:00
Set-DhcpServerv4OptionValue -DnsServer 10.70.99.53 -DnsDomain corp.example
Set-DhcpServerv4OptionValue -ScopeId 10.70.20.0 -Router 10.70.20.1
Add-DhcpServerv4Reservation -ScopeId 10.70.20.0 -IPAddress 10.70.20.160 -ClientId 02-00-5E-00-20-02 -Name printer-1
Get-DhcpServerv4ScopeStatistics -ScopeId 10.70.20.0
```

It is the same six answers. Two differences matter. In a domain, the server must be **authorised** (second line), otherwise the service runs and remains silent. And a reservation has to lie **inside** the scope range, so here it is .160 and not .60.
### The router as a server
```
ip dhcp excluded-address 10.70.20.1 10.70.20.99
ip dhcp excluded-address 10.70.20.200 10.70.20.254
ip dhcp pool FLOOR2
 network 10.70.20.0 255.255.255.0
 default-router 10.70.20.1
 dns-server 10.70.99.53
 lease 0 8
```

A Cisco router thinks the other way round: it gives out the **whole subnet** except what you exclude. So enter the exclusions first. Otherwise, in the seconds in between, somebody receives the address of your printer. `lease 0 8` means zero days and eight hours. Then check with `show ip dhcp binding` and `show ip dhcp pool`.
### Which one belongs where?
| Situation | Suitable | Why? |
|---|---|---|
| Small branch with its own router | the router | one device less that can fail |
| Windows domain | Windows Server | names and rights work together |
| Many subnets, automated | Kea | file, versions, interface for programs |
| Every site depends on headquarters | **think again** | no line, no new addresses |

Every subnet has exactly **one** answer to the question “who is responsible here?”. Two halves that know of each other, as in failover, count as one.
### Handing it over
Before you go, test with a device that was **never** in this network, in **every** subnet: address, mask, router, DNS server, name resolution, a destination outside. Then write down:

- the scopes as a table, with the ranges for fixed addresses
- where the configuration and the lease file are, and where their backup goes
- at how many percent someone is warned, and who
- how long the network survives without the server: **half the lease time**
@example Two evenings, one address
A branch gets a router as its DHCP server. The technician types `network` first and the exclusions afterwards. In these forty seconds, a phone asks and receives 10.70.20.2, the address of the switch. The phone works, but from now on the switch is reachable only now and then. Two evenings later someone looks into `show ip dhcp conflict` and then into the binding table. Since then the order has been written on the checklist: exclusions first.
@check
? A new Windows DHCP server in a domain is running, but it does not answer anyone. What is missing?
- A licence for every single client :: This would not stop the service.
- A second server for failover :: One server alone also answers.
+ Its authorisation in the domain
- A reservation for its own address :: It has a static address.
= Add-DhcpServerInDC or “Authorize” in the console. This is meant to keep unplanned servers silent.
? In which order do you enter the pool on a Cisco router?
+ First the exclusions, then the network
- First the network, then the exclusions :: In between, fixed addresses are given out.
- The order makes no difference at all :: The pool is active immediately.
- First the lease time, then all the rest :: It does not protect any address.
= The pool works from the moment at which the network is entered.
? With which device do you test before the handover?
- With the PC on which you worked :: It may only confirm its old lease.
- With the DHCP server itself :: It has a static address.
- With a ping from the router :: A ping tests no lease.
+ With one that is new to the network
= Only such a device goes through all four messages and receives every option.

== challenge | Challenge: an empty server, two networks | 26
@lab first-server

%% dhcp-high-availability | DHCP High Availability | Leases must not depend on one box.
== split-and-failover | Split scopes and failover | 12
@goals
- Calculate a split of the pool
- Compare hot standby with load sharing
- Explain why two servers must not share a pool uncoordinated
@terms
- Split scope: two servers with separate parts of the same subnet
- DHCP failover: two servers that synchronise their leases
- MCLT: Maximum Client Lead Time, short lease if the partner is unreachable
@theory
### The simplest wrong solution
Two servers, same pool 10.4.0.100–.199, no coordination. Server A assigns .100 to Anna, server B assigns .100 to Ben. Address conflict. So either **split** or **synchronise**.
### Split scope
```
Server A: 10.4.0.100 – .179   (80 %)
Server B: 10.4.0.180 – .199   (20 %, answers with a delay)
```

Simple, works with any product and without a connection between the servers. But: each part must be able to carry the load until the other server is repaired. Example: 90 clients, pool of 100. If A fails, B only has 20 addresses. New clients from the 21st get nothing.

For a real safety net you need **twice** the addresses: 2 × 90 for 90 clients. With private addresses, a /23 instead of a /24 is not a problem.

Reservations must be entered on *both* servers identically.
### Failover with synchronisation
Both know all leases.

| | Load sharing | Hot standby |
|---|---|---|
| Who answers? | both, divided by hash of the MAC address | the active one |
| Pool | divided internally, balanced | nearly everything with the active one |
| Suitable for | same site | headquarters as standby for branches |

If the connection between the two is lost, neither knows whether the other is dead or merely unreachable. That is why each only grants short leases in this state (**MCLT**, e.g. 1 hour) and only from its own part. Only when an administrator (or a timer) declares “partner is down” does the survivor take over everything. Whoever forgets this step wonders why addresses run out after two days although one server is running.
@example The second server that did not help
A company has an 80/20 split. The main server fails on Monday at 7:30, just when 200 employees arrive, and 40 addresses are available on B. Employees 1 to 40 work, the others see 169.254. The redundancy was in place, only it was calculated for a failure in the afternoon. After changing to synchronised failover, the next failure goes unnoticed.
@check
? Two servers assign the same range without coordination. What happens?
+ Address conflicts
- Twice the speed for all clients :: The speed is not the problem.
- The servers find each other on their own :: Without configuration they know nothing of each other.
- Every client receives two addresses :: It accepts one offer.
= Neither knows the other’s leases.
?input 150 clients. How many addresses does each of the two servers need in a split scope so that it can serve all alone?
+ 150
= Thus 300 in total.
? The link between two failover partners breaks, both keep running. What prevents double assignment?
- Both of them switch off immediately :: Then nobody would get an address.
- The clients decide which one is right :: They know nothing about it.
+ Each uses only its own part
- Nothing, conflicts have to be accepted :: The procedure provides for exactly this case.
= Until it is clear whether the partner is really down.

== backup-and-restore | Backup and restoring leases | 11
@goals
- Avoid duplicate addresses after recovery
- Decide what must be backed up
- Plan a server replacement
@terms
- Lease database: list of assigned addresses with expiry
- Conflict detection: the server pings an address before assigning it
@theory
### A server without memory
The server is reinstalled, scopes and options restored from documentation. The lease database is empty. In the server’s view, *all* addresses are free. It assigns .100 to the next new client, although this address has been in use on a running PC for three days.

What happens then?

- The new client checks by ARP, discovers the conflict, sends a *Decline*. Fine, but not every device checks.
- When the old PC renews, the server does not know it. Depending on the product, it accepts the address or answers with NAK.
### Precautions
1. **Back up the lease database**, at least daily, better hourly. A backup from the previous day is much better than none, as most leases have not changed.
2. **Conflict detection** on (server pings before assigning). Slows down by about one second; useful temporarily after recovery. PCs with firewalls often do not answer pings, so it is only a partial protection.
3. **Assign from a different part** first: if the old leases were in the lower half, set the pool to the upper half until the old leases have expired.
4. **Short leases** for a few days, then back.
### Planned replacement
- Export and import scopes, options, reservations **and leases** (tools of the products do this).
- Shortly before: stop the old server, export for the last time.
- New server with the **same IP address**? Then renewals by unicast work immediately. With a *different* address: adjust the relays; clients find it at T2 at the latest, by broadcast.
- Never run both at once.
@example The backup from three weeks ago
A server is restored from an image from three weeks ago. Within an hour, 14 conflicts occur: leases from back then have long since been given to others. The administrator switches on conflict detection, moves the pool to a previously unused part, and sets the lease to 2 hours. By the evening, everything has sorted itself out. The new hourly backup of the lease file takes 0.2 seconds and 90 KB.
@check
? Why are configuration and scopes alone not enough for recovery?
- The options are missing in the scopes :: They are part of the configuration.
+ The server does not know what is in use
- The clients need new MAC addresses :: They keep theirs.
- The licence of the server is invalid :: This has nothing to do with addresses.
= Without leases, it considers everything free.
? How do you avoid conflicts most effectively after losing the lease database?
- Extend all of the leases to 30 days :: The conflicts would last longer as well.
- Leave the server off for a week :: Then nobody new gets an address.
- Give all of the clients static addresses :: Much work and new errors.
+ Start with an unused range
= The old leases can then expire undisturbed.
? The new server gets a different IP address. What must be adjusted?
- The MAC addresses of all clients :: They have nothing to do with the server.
- The subnet masks in all scopes :: The subnets stay as they are.
+ The helper addresses on the routers
- The numbers of all client VLANs :: They stay as well.
= Otherwise requests go into the void.

== challenge | Challenge: failure during ongoing renewals | 10
@text
Two servers in *hot standby*: active A, standby B with 5 % of the pool (10 of 200 addresses). 180 clients, lease 8 hours, MCLT 1 hour. A fails at 10:00. B notices this immediately and is in the state “communication interrupted”. An automatic change to “partner down” is not configured.
@quiz
? A client with a lease from A reaches T1 at 10:30. Who answers?
+ First nobody, at T2 server B
- Server A, as it always does :: A is down.
- Server B, immediately at T1 :: The client asks A by unicast.
- Nobody, not even at the end :: At T2 it asks everyone.
= At T1 the client only knows its own server.
? B renews this lease. For how long?
- 8 hours, like the normal lease :: B may not promise this alone.
- Without any limit in time :: Then it could never correct it.
- One minute, to be on the safe side :: The MCLT was set to more.
+ One hour (MCLT)
= As long as it is not certain that A is down.
?input How many completely new clients can B serve in this state?
+ 10
= Only its own 5 %.
? At noon, 15 new devices arrive. What do you do?
- Restart all of the 180 clients :: This frees no address.
- Enlarge the subnet to a /23 :: There are enough addresses, B may just not use them.
+ Set B to “partner down”, if A is really off
- Switch A on again quickly, without checking :: That can lead to outdated leases.
= Then B is allowed to assign the entire pool.
? What prevents conflicts when A returns?
- All clients have to ask for new addresses :: They notice nothing of it.
+ A synchronises with B before it answers
- A deletes its pool and begins from the start :: Then it would assign addresses in use.
- B is switched off as soon as A starts :: Then its newest leases would be lost.
= Recovery state before normal operation.

%% dhcp-security | DHCP Security | A protocol that trusts the first answer.
== rogue-and-starvation | Rogue servers and starvation | 12
@goals
- Detect and locate a rogue server
- Explain starvation
- Judge the danger of a manipulated gateway
@terms
- Rogue DHCP server: unauthorised server in the network
- Starvation: exhausting the pool with invented MAC addresses
- Man in the middle: attacker through whom traffic passes
@theory
### First come, first served
A client accepts the first suitable offer. There is no password, no signature. Whoever answers more quickly determines gateway and DNS server.

**The harmless and most common case**: someone brings a home router to have “more sockets” and plugs the cable into a *LAN* port. Its DHCP server now distributes 192.168.1.x with itself as the gateway. Some employees have network access, others do not, and it changes with each restart.

**The malicious case**: the attacker offers the right subnet, but themselves as the gateway or DNS server. All traffic passes through their computer and is forwarded. The user notices nothing.
### Recognising it
- `ipconfig /all`: is the **DHCP server** the right one? Are gateway and DNS server right?
- *Pattern*: random distribution of affected people within one VLAN.
- Capture: **two offers** for one Discover, with different server identifiers.
### Locating it
1. On an affected PC: `arp -a` → MAC address of the wrong gateway.
2. On the switch: `show mac address-table address …` → port.
3. If the port is an uplink: continue on the next switch.
4. Switch off the port, then go there. In this order.
### Starvation
The attacker sends thousands of Discovers with invented MAC addresses until the pool is empty. The real server falls silent, and the attacker’s own takes over. Defence: **port security** (few MAC addresses per port), limited DHCP rate, and a check that the MAC address in the Ethernet header equals that in the DHCP message.
@example Seven out of forty
In an open-plan office, seven of forty people have no access to the file server but do have Internet. `ipconfig /all` shows 192.168.8.x, gateway 192.168.8.1. The MAC address belongs to a manufacturer of mobile routers. The table on the switch leads to port 22, a meeting room. There stands a presenter’s LTE router, connected by network cable “for the presentation”. Port off, seven restarts, finished in ten minutes.
@check
? Only some of the PCs in a VLAN have a foreign address range. What do you suspect?
- A defective switch in this VLAN :: It does not invent addresses.
- An exhausted pool on the server :: Then they would have 169.254.
- A wrong DNS server in the scope :: The address would be right.
+ A second DHCP server
= The quicker offer wins, and that varies.
?order Locate the rogue server.
+ Read the wrong gateway with ipconfig on an affected PC
+ Look up its MAC address with arp -a
+ Find the port in the switch’s MAC table
+ Switch off the port
+ Go there and clarify
= From the address to the socket.
? What does a starvation attack aim at?
- Destroying the switch of the users :: It continues to work.
+ An empty pool, so that another server takes over
- Deleting all the leases of the real server :: They are occupied and not deleted.
- Reading the passwords in the DHCP messages :: There are none in them.
= It is often the preparation for a rogue server.

== snooping | DHCP snooping in depth | 12
@goals
- Configure trusted ports and rate limits
- Use the binding table for further protection
- Avoid the typical configuration errors
@terms
- DHCP snooping: the switch reads DHCP messages and filters them
- Trusted port: server messages are permitted
- Binding table: MAC, IP, VLAN, port and lease of every client
- Dynamic ARP Inspection: checks ARP messages against the binding table
- IP source guard: only permits the assigned source address
@theory
### The switch listens in
```
ip dhcp snooping
ip dhcp snooping vlan 10,20
interface g0/1                      uplink to the server
 ip dhcp snooping trust
interface range fa0/1-24            user ports
 ip dhcp snooping limit rate 10
```

| Message | On an untrusted port |
|---|---|
| Discover, Request | permitted (limited rate) |
| **Offer, Ack, Nak** | **discarded** |
| Release / Decline for someone else’s address | discarded |

A user port can thus *ask*, but not *answer*. The home router is still plugged in, but its offers no longer get through.
### Trust: only towards the server
Trusted are the port of the DHCP server and **every uplink that leads towards it**. The most common mistake: forgetting an uplink. Then all clients behind it are without addresses. The second most common: making user ports trusted “because of a problem”. That undoes the protection.

If a relay is in use, the replies come from the gateway: so the port to the *router* is trusted.
### The binding table as a foundation
```
MAC               IP          Lease   VLAN  Port
02:00:5E:00:01:01 10.4.10.55  86210   10    fa0/3
```

The switch now knows which address belongs at which port. Two more protections build on it:

- **Dynamic ARP Inspection**: an ARP reply “10.4.10.1 is at …” from port fa0/3 is discarded, since the table says otherwise. This stops ARP spoofing.
- **IP source guard**: packets from fa0/3 with a source other than 10.4.10.55 are discarded.

Devices with a **static** address are not in the table. For them you need manual entries, otherwise printers and servers fail as soon as ARP inspection is switched on. The table should also be stored in flash or on a server; otherwise it is empty after a restart.

Sequence: first snooping, let it run for at least one lease time, then ARP inspection VLAN by VLAN.
@example Monday, 8:00, everything dead
Over the weekend an administrator switches on snooping *and* ARP inspection. On Monday nobody works: the binding table is empty, as the PCs still had valid leases and had not asked for anything. For the switch, every ARP message is forged. ARP inspection is switched off again, activated a week later with a full table, and with entries for 14 static devices. Nobody notices.
@check
? Which ports must be trusted with DHCP snooping?
+ Those that lead to the DHCP server
- All the ports to which users are connected :: Then the protection would be gone.
- None, the switch decides for itself :: Then no offer would get through.
- Only the ports that are still in VLAN 1 :: The VLAN plays no role here.
= Server replies must be able to arrive there.
? What does the switch do with an Offer on an untrusted port?
- It forwards it and writes a warning :: Then the client would accept it.
- It switches off the whole VLAN :: Only this message is concerned.
+ It discards it
- It answers instead of the server :: The switch is not a server.
= A client port has no business answering.
? Why does ARP inspection fail immediately after switching on snooping?
- The ARP messages are now encrypted :: ARP is never encrypted.
+ The binding table is still empty
- The switch is too slow for two functions :: Both work together for years.
- Snooping deletes all ARP messages :: It looks at DHCP only.
= It only fills up when leases are obtained or renewed.
? A printer with a static address stops working after activating ARP inspection. What is missing?
- A lease time that is much longer :: The printer has no lease.
- A new cable between printer and switch :: The cable has worked until now.
- Trust for all the user ports of the switch :: This would switch off the protection.
+ A manual entry for it
= It never obtained a lease.

== challenge | Challenge: the home router in the office | 24
@lab rogue-server

%% dhcpv6 | DHCPv6 | Same goal, different protocol.
== duid-and-sarr | DUID, IAID and SARR | 12
@goals
- Identify clients without MAC addresses
- Compare the message sequence with DORA
- Explain why the gateway is missing
@terms
- DUID: DHCP Unique Identifier, identifies a device
- IAID: identifies an interface or address request of the device
- SARR: Solicit, Advertise, Request, Reply
- Router advertisement: message in which the router announces itself and the prefix
@theory
### Not simply “DHCP with longer addresses”
| | DHCPv4 | DHCPv6 |
|---|---|---|
| Messages | Discover, Offer, Request, Ack | **S**olicit, **A**dvertise, **R**equest, **R**eply |
| Ports | 67 / 68 | server 547, client 546 |
| Destination | 255.255.255.255 | ff02::1:2 (multicast) |
| Client’s source | 0.0.0.0 | its link-local address |
| Identification | MAC address | **DUID** + IAID |
| Default gateway | option 3 | **not included** |
### No gateway!
This is the most surprising difference. DHCPv6 has **no** option for the default gateway. The gateway comes only from the **router advertisement**. If it is missing, a client may have a perfect DHCPv6 address and still get nowhere.

The advertisement also controls whether DHCPv6 is used at all:

| Flags | Meaning |
|---|---|
| A = 1, M = 0, O = 0 | SLAAC only |
| A = 1, O = 1 | SLAAC + options (DNS) from DHCPv6: *stateless* |
| M = 1 | addresses from DHCPv6: *stateful* |

Android does not support stateful DHCPv6. A network that relies on it alone excludes these devices.
### Who are you?
The **DUID** belongs to the *device*, not to the network card. It is generated once and remains, even if the card is replaced. The **IAID** distinguishes several interfaces.

Practical consequences:
- Reservations by MAC address do not work directly. You must read out the DUID (`ipconfig /all`).
- **Cloned** machines may have the same DUID and thus receive the same address. Delete the DUID before creating the image.
- A PC in dual-boot mode has two DUIDs.
### Shortcut
With the option *rapid commit*, two messages suffice: Solicit, Reply.
@example Thirty identical PCs
In a computer room, 30 cloned PCs all want the same IPv6 address. IPv4 works perfectly. All have the same DUID, as the image was created after the first start. For the DHCPv6 server, it is *one* device that keeps asking. After deleting the value from the registry in the image and restarting, each generates its own.
@check
? From where does a client learn its default gateway with IPv6?
+ From the router advertisement
- From option 3 of DHCPv6 :: This option does not exist there.
- From the DNS server :: It only answers questions about names.
- From an ARP message :: IPv6 does not use ARP.
= DHCPv6 has no option for this.
? By what does a DHCPv6 server identify a client?
- By the MAC address of its card only :: It may be included, but it does not count alone.
- By the name of the host :: Names can be changed and repeated.
+ By DUID and IAID
- By the number of its port :: It is 546 for all clients.
= The DUID belongs to the device.
? Cloned PCs receive the same IPv6 address. Cause?
- A prefix that is too small for them :: A /64 is enough for all.
+ The same DUID in the image
- A relay that is missing in the VLAN :: Then they would receive no address.
- A hop limit that is set too low :: This does not influence addresses.
= The server regards them as one device.
? What does the M flag = 1 say?
- This router is the main router :: The preference has its own field.
- Multicast is switched off here :: IPv6 cannot do without multicast.
- SLAAC is mandatory for all hosts :: This is a matter of the A flag.
+ Addresses come from DHCPv6
= “Managed”.

== prefix-delegation | Prefix delegation in practice | 11
@goals
- Provide a branch router with a prefix
- Divide a delegated prefix into subnets
- Plan for a change of prefix
@terms
- Prefix delegation (PD): assignment of an entire prefix instead of a single address
- Delegating router: assigns the prefix; requesting router: receives it
- IA_PD: the part of the message in which a prefix is requested
@theory
### A network instead of an address
With IPv4, the home router receives *one* public address and hides everything behind NAT. With IPv6 it receives an entire **prefix**, for example 2001:db8:4a00::/56, and distributes real addresses.

1. Router (requesting) → provider: Solicit with IA_PD: “I need a prefix, please /56.”
2. Provider → router: “2001:db8:4a00::/56 for 24 hours.”
3. The router forms /64 networks from it: `:00` LAN, `:01` guests, `:02` IOT …
4. It announces each /64 in the respective VLAN by router advertisement.
5. The provider enters a **route** for the /56 to this router.

A /56 contains 2⁸ = 256 networks, a /60 only 16, a /64 exactly one. With a /64 you cannot form a guest network; ask for more.
### Configuration (Cisco)
```
interface g0/1
 ipv6 address dhcp
 ipv6 dhcp client pd PROVIDER
interface vlan 10
 ipv6 address PROVIDER ::10:0:0:0:1/64
```

The second interface address is made up of the *received* prefix and the subnet part `10`. If the prefix changes, all addresses change with it.
### When the prefix changes
Private customers often get a new prefix when reconnecting. Consequences:

- Old addresses must be marked as invalid (lifetime 0 in the advertisement). Poor routers do not do this after a restart, and clients use dead addresses for hours.
- Internal devices should also have **ULA** addresses (fd…) so that printers remain reachable.
- DNS entries and firewall rules must not be tied to the prefix; use rules by interface ID or dynamic updates.

Business customers should insist on a **fixed** prefix.
@example Internet broken after a power cut
After a power cut, half the devices in a household load pages slowly or not at all, others are fine. The router received a new prefix after the restart, but did not withdraw the old one. The PCs have two addresses and often choose the old one, to which no reply comes. Reconnecting the Wi-Fi solves it. The permanent solution was a firmware that remembers and withdraws the previous prefix.
@check
?input How many /64 networks does a delegated /56 contain?
+ 256
= 2⁸.
? What must the provider set up in addition to delegating the prefix?
- A NAT rule for every address in it :: The addresses are public.
- A VLAN for each of the /64 networks :: The customer divides the prefix.
+ A route to the customer’s router
- A DNS zone for the whole prefix :: Useful, but replies arrive without it.
= Otherwise replies do not find their way.
? A customer only receives a /64 but wants a separate guest network. What do you advise?
+ Ask for a larger prefix
- Divide the /64 into two /65 networks :: SLAAC needs /64.
- Use the same /64 in both of the VLANs :: The router could not tell them apart.
- Switch off IPv6 in the guest network :: This avoids the question.
= One /64 per VLAN is the rule.
? Why are ULA addresses useful in a home network with a changing prefix?
- They are faster than public addresses :: The speed is the same.
- They replace the contract with the provider :: They do not lead into the Internet.
- The provider translates them for the home :: It knows nothing of them.
+ They stay the same at home
= They do not depend on the provider.

== challenge | Challenge: dual stack for one VLAN | 10
@text
VLAN 30 (10.6.30.0/24, 2001:db8:6:30::/64) is to be supplied with dual stack. There are Windows PCs, Android phones and printers. Company policy: every address must be traceable to a device; DNS servers must be distributed for both protocols.

Current router advertisement: prefix 2001:db8:6:30::/64, A = 0, M = 1, O = 1. DHCPv6 server reachable by relay.
@quiz
? Which devices have no global IPv6 address with this setting?
- The Windows PCs in the VLAN :: They support stateful DHCPv6.
+ The Android phones
- All of the devices :: DHCPv6 does work for some.
- None of the devices :: Look at A = 0.
= Android does not support stateful DHCPv6, and with A = 0 there is no SLAAC.
? What do you change?
- Set M = 0 and O = 0 in the advertisement :: Then the PCs would lose DHCPv6 too.
- Extend the prefix of the VLAN to /80 :: SLAAC works with /64 only.
+ Set A = 1 in addition
- Switch off the advertisement :: Then the gateway would be missing.
= DHCPv6 remains available for the others.
? How do Android devices learn the DNS servers?
+ By RDNSS in the advertisement
- By option 3 of the DHCPv6 server :: This option does not exist there.
- By an ARP question to the router :: IPv6 has no ARP.
- Not at all, they have to guess :: There is a way without DHCPv6.
= Distribute it additionally in the advertisement.
? With SLAAC, how can an address be traced to a device?
- Not at all, since IPv6 is anonymous :: The router knows its neighbours.
- By the DUID that is in every packet :: It occurs in DHCPv6 only.
- By the VLAN number of the packet :: This leads to the network, not to the device.
+ By the router’s neighbour tables
= Address, MAC address and time are recorded.
? To which address does a DHCPv6 relay in VLAN 30 react?
- 255.255.255.255 :: This is IPv4.
+ ff02::1:2
- ff02::1 :: These are all hosts.
- ff02::fb :: This is multicast DNS.
= All DHCP servers and relays on the link.

%% dhcp-dns-integration | DHCP and DNS Together | Names that follow addresses.
== dynamic-updates | Dynamic updates | 11
@goals
- Explain who writes which record
- Compare update by client and by server
- Prevent takeover of names
@terms
- Dynamic DNS update: automatic writing of records
- Secure update: only authenticated parties may write
- Dynamic updates by proxy: the DHCP server writes on behalf of the client
@theory
### Two records per device
When PC-17 receives the address 10.1.0.55, the following should arise:

- **A**: pc-17.corp.example → 10.1.0.55
- **PTR**: 55.0.1.10.in-addr.arpa → pc-17.corp.example

Who writes them?

| Variant | A | PTR | Advantage |
|---|---|---|---|
| Client writes both | client | client | simple, not all devices can do it |
| Windows default | client | DHCP server | works in domains |
| Server writes both | DHCP server | DHCP server | also for printers, phones, Linux |

The client informs the server by **option 81** of its name and its wish as to who should write.
### Who may write?
If everyone is allowed to write, a visitor names their laptop `fileserver`. The DHCP server dutifully registers `fileserver → 10.1.0.77`, and everyone connects to the visitor.

With **secure updates** (Active Directory), the creator becomes the *owner* of the record. Only they may change it. This leads to a new problem: if the *DHCP server* creates the record, it belongs to it. If a second DHCP server takes over, it may not change it. Solution: both servers use the same **service account** for updates.

On other systems, a TSIG key for the DHCP server ensures that only it may write, and the DHCP server refuses protected names.
### DHCID
So that two devices do not fight over a name, some servers store a fingerprint of the client in an additional record (**DHCID**). If a different device with the same name arrives, the existing entry is kept.
@example The laptop called “proxy”
A student gives their laptop the name `wpad`. All browsers with automatic proxy detection look for exactly this name. The DHCP server registers it, and suddenly dozens of PCs ask the laptop for their proxy settings. Since then, a list of protected names has existed, and guests are given no DNS entries at all. Windows DNS servers have blocked `wpad` by default for years, precisely for this reason.
@check
? Which record maps the address to the name?
- A :: It works in the other direction.
- CNAME :: It leads from name to name.
+ PTR
- MX :: It names the mail server.
= In the reverse lookup zone.
? Two DHCP servers write secure updates. After failover, records are not updated. Why?
+ The records belong to the first server
- The DNS server has no space left :: Then nothing new could be written at all.
- PTR records can never be changed :: They can, by their owner.
- The lease time is too short for this :: The time plays no role here.
= Use a common service account.
? What is the danger of unprotected dynamic updates?
- The zone becomes much too large :: A few records more do no harm.
- The TTL of all records is too short :: The updates do not change it.
- The addresses in the pool run out :: DNS does not use up addresses.
+ A device takes the name of a server
= Other devices then connect to the wrong one.

== stale-and-scavenging | Stale records and scavenging | 11
@goals
- Explain how stale records arise
- Match cleaning intervals to the lease time
- Clean up safely
@terms
- Stale record: record whose device has disappeared or has a different address
- Scavenging: automatic deletion of old records
- No-refresh and refresh interval: periods that determine when a record counts as old
@theory
### Names that point to yesterday
A laptop is closed and taken away. Its lease expires, the address goes to another device. But the record `laptop-9 → 10.1.0.80` stays, if nobody removes it. After a month, five names point to 10.1.0.80. Whoever uses remote maintenance to “laptop-9” lands on somebody else’s computer.
### Two ways of cleaning
1. The **DHCP server deletes** the records when the lease expires. Clean, but only for what it created itself.
2. **Scavenging** on the DNS server: every dynamic record has a timestamp. If it is not refreshed for long enough, it is deleted.

```
Timestamp ──── no-refresh ──── refresh ──── then: may be deleted
              (e.g. 4 days)   (e.g. 4 days)
```

Both intervals together should be somewhat longer than the **lease time**. With a lease of 8 days: 4 + 4 or more. If they are shorter, records of living devices are deleted. If they are much longer, the zone is full of corpses. Common default: 7 + 7 days, which is far too long with an 8-hour lease.
### Switching on safely
Scavenging must be enabled in *three* places on Windows: zone, server, record timestamp. Static records have no timestamp and are never deleted. Beware: if someone uses the command to “age all records”, static ones receive a timestamp as well, and after two weeks the mail server has vanished from DNS.

Proceed like this: enable it on the zone, wait for one full period, look at the list of candidates, only then enable it on the server.
@example Remote maintenance on the wrong computer
The help desk connects to `PC-ANNA` and shuts it down after consultation. At the other end of the building, Ben’s computer goes off in the middle of a contract. Anna’s PC had received a new address, but the A record had belonged to a deleted account since a migration and could no longer be updated. A search found 312 records like this. Since the clean-up, the help desk always compares the host name before acting.
@check
? The lease is 8 hours, scavenging deletes after 14 days. Effect?
- The records of living devices are deleted :: They are refreshed long before.
+ Many stale records
- There is no effect whatsoever :: Names outlive their addresses by days.
- The leases of the clients become longer :: DNS does not influence them.
= Addresses change much faster than names disappear.
? Why are static records normally not affected by scavenging?
- They are encrypted in the zone file :: They are in plain text.
- They have a much longer TTL :: The TTL is for caches.
+ They have no timestamp
- They are kept in another zone :: They stand side by side.
= Do not let them age by mistake.
? What should the sum of the two intervals be?
+ At least the lease time
- Exactly one hour in every network :: It depends on the lease.
- Always shorter than T1 :: Then living records would be deleted.
- One year, to be on the safe side :: Then hardly anything would ever be cleaned.
= Otherwise records of active devices would be deleted.

== challenge | Challenge: names pointing to yesterday | 10
@text
```
> nslookup pc-31          → 10.2.0.88
> nslookup pc-47          → 10.2.0.88
> nslookup 10.2.0.88      → pc-12.corp.example

DHCP lease list:  10.2.0.88  pc-47   obtained today 08:12
                  10.2.0.91  pc-31   obtained today 08:20
                  pc-12: no lease since 3 May
DNS:  A pc-31 owner: DHCP-OLD$   A pc-47 owner: DHCP-NEW$   PTR .88 owner: DHCP-OLD$
Lease 8 h, scavenging: off.   DHCP-OLD was replaced by DHCP-NEW on 2 June.
```
@quiz
? Which record is right?
- A pc-31 → 10.2.0.88 :: It has had .91 since 08:20.
- PTR .88 → pc-12 :: pc-12 has had no lease since May.
- None of the three :: Compare with the lease list.
+ A pc-47 → 10.2.0.88
= The lease list is the truth.
? Why was pc-31 not updated?
- pc-31 has no lease at present :: It has one since 08:20.
+ The old server owns the record
- The TTL of the record is too long :: The TTL does not prevent updates.
- pc-31 has been switched off :: It obtained a lease today.
= DHCP-NEW may not change it.
?order Put the steps in order.
+ Set up a service account for updates in the DHCP server
+ Delete the records owned by DHCP-OLD
+ Have the clients renew their leases
+ Switch on scavenging with intervals matching the lease
+ Check samples of forward and reverse lookup
= Cause first, then clean up, then prevent.
? Which intervals fit a lease of 8 hours?
- 7 days each, as by default :: Names would outlive their lease by two weeks.
- 10 minutes each :: Living records would be deleted.
+ About 1 day each
- 90 days each :: This would be half a year of stale names.
= Longer than the lease (for weekends and short absences), but not weeks.
? What does the help desk do until the clean-up is finished?
+ Check the host name before each action
- Use only the names and no addresses at all :: The names are exactly what is wrong.
- Trust the reverse lookup instead :: The PTR record is wrong as well.
- Nothing, since the errors vanish by themselves :: Scavenging is off.
= Names cannot be trusted at the moment.

%% dhcp-troubleshooting | DHCP Troubleshooting | From symptom to message.
== missing-message | Which message is missing? | 12
@goals
- Locate the fault within the DORA sequence
- Choose the right place for a capture
- Recognise partial failures
@terms
- DORA analysis: finding the last successful message
- Three-point capture: at the client, at the relay and at the server
@theory
### Where does it break off?
| Last message | Suspicion |
|---|---|
| No Discover visible at the client | service stopped, card off, static address set |
| Discover, but nothing arrives at the server | VLAN, trunk, relay, firewall |
| Arrives, server silent | no scope for giaddr, pool full, service bound to the wrong interface, MAC filter |
| Server sends Offer, client receives nothing | return route, snooping (untrusted uplink) |
| Offer received, no Request | client chose another server |
| Request, then **Nak** | wrong subnet, second server |
| Ack, then **Decline** | address in use |
| Ack, everything there, and yet “no Internet” | **options** wrong |

Work **from the middle**: does the Discover arrive at the server? That halves the problem.
### Quick test without a capture
1. Set a suitable *static* address on the client. Does it reach the gateway? Then cable, VLAN and gateway are in order, and only DHCP is affected.
2. Does another PC on the same port receive an address? Then it is the client.
3. Does the same PC receive an address on another port or VLAN? Then it is the port or VLAN.
4. Look at the server: log, pool utilisation, service state.
### Typical traps
- **Spanning Tree**: the port is blocked for 30 seconds, the PC gives up asking after 10. Remedy: edge port. Recognisable because `ipconfig /renew` works a minute later.
- **802.1X** not yet completed: the port only opens after login.
- **Two answers**: an old server that was “just quickly” switched on again.
@example Works on the second attempt
Every morning, about ten PCs have 169.254. A restart helps. The network card initialises, the port goes up, Spanning Tree listens and learns for 30 seconds. The PC sends four Discovers in this time, none of which gets through. During a restart with Windows, the port remains up, and it works. After setting the access ports to *edge*, the morning is quiet.
@check
? The Discover arrives at the server, the server is silent. What do you check?
- The cable between client and socket :: The Discover has come through it.
- The client’s DNS server :: The client has no address yet.
- The return route of the server :: That only matters if it replies.
+ Scope for giaddr and free addresses
= It has nothing to offer, or does not feel responsible.
? With a static address, the PC reaches everything. What have you proved?
- The DHCP server must be defective :: The relay or the scope could be the cause as well.
+ The fault lies in the way of DHCP
- The PC itself is defective :: It does work.
- The DNS server is entered wrongly :: Names work as well.
= The search is narrowed to DHCP’s path.
? PCs get no address when switched on, but do one minute later with /renew. Typical cause?
+ STP delays the port
- The pool of the server is empty :: It would still be empty a minute later.
- The lease time is much too long :: This does not delay the first lease.
- A rogue server answers them :: Then they would have a foreign address.
= 30 seconds blocked after link up.

== partial-and-intermittent | Partial and intermittent failures | 11
@goals
- Correlate pool, lease and time
- Recognise wrong options from the pattern
- Prove an intermittent fault
@terms
- Correlation: common occurrence of two events
- Pattern of those affected: who, where, since when
@theory
### Ask three questions
**Who?** All in a VLAN → scope, relay, server. Some → rogue server, full pool, wrong option in the course of renewals. One → client or port.

**Where?** One VLAN → its scope or relay. All VLANs → server or its connection. One switch → uplink, snooping.

**Since when?** Suddenly for everyone → server or network. Gradually → options. Regularly at the same time → pool and lease. After restarts only → STP.
### Read the clock
| Time pattern | Cause |
|---|---|
| Mornings, new devices only | pool full |
| Increasing over half a lease time | changed option |
| Exactly one lease time after a change | clients could not renew (firewall), and the lease ran out |
| Every few minutes at one client | duplicate server, conflict, Wi-Fi roaming |

“Exactly 8 hours after the firewall change” is not a coincidence if the lease is 8 hours.
### Proving it
Intermittent faults are not found by looking at the right moment, but by **recording**: let the server log, monitor the utilisation, let a capture run on the server filtered by UDP 67/68, with a ring buffer. Then compare the time of the report with the record. A second of evidence is better than an hour of guessing.

Finally, prove the *absence* of the fault: not “it works now”, but “no Discover without an Offer for 48 hours”.
@example Every day at 14:05
At 14:05, a department loses its connection for a minute, daily. The lease is 12 hours, and most PCs start at 8:00: T1 at 14:00. The new firewall blocks unicast renewals, and the clients would only be rescued at T2 at 18:30. But why 14:05? The device software of this department restarts the network card if a renewal fails. One permit rule for UDP 67/68, and the daily minute has disappeared.
@check
? Lease 8 hours. Exactly 8 hours after a firewall change, clients lose their addresses. What happened?
- The firewall deletes the addresses :: It only forwards or blocks packets.
- The DHCP server was restarted at night :: Leases survive this.
+ The renewals did not get through
- The pool was enlarged by someone :: This takes no address away.
= The change took effect immediately but was only visible at the end of the lease.
? Only devices behind one switch have no addresses, in all VLANs. What do you check?
- The scopes of all VLANs on the server :: Other switches work with the same scopes.
- The lease time of all the scopes :: It would affect everyone.
- The zone in the DNS server :: Addresses do not come from DNS.
+ The uplink of this switch
= All VLANs, one switch: the common element is its uplink.
? How do you prove that an intermittent fault has been remedied?
- By one single successful ping :: It also succeeded before, most of the time.
+ By a long record without the fault
- By a restart of all the devices involved :: This proves nothing.
- By the fact that no user says anything :: They may have got used to it.
= Define beforehand what counts as proof.

== log-beside-capture | The server log beside the capture | 13
@goals
- Read a line in the log of a DHCP server
- Tell four kinds of silence apart
- Find the cause with at most five questions
@terms
- tid: the transaction ID in Kea’s log, the same number as xid in the capture
- NAK loop: a client is refused again and again and never keeps an address
@theory
### Silence looks the same everywhere
For the client, every fault looks alike: Discover, Discover, Discover, 169.254. In a capture **on the server** you at least see whether the question arrives. But why it does not answer is only written in its log. We built four faults with a Kea server and a relay:

| Fault | Capture on the server | Log of the server |
|---|---|---|
| Wrong helper address | nothing | nothing |
| No scope for the subnet | Discover, Discover | `failed to select a subnet` |
| Pool exhausted | Discover, Discover | `failed to allocate an IPv4 lease` |
| Address already in use | all four, then Decline | `Received DHCPDECLINE` |

Rows two and three are the reason for this lesson: on the wire they cannot be told apart.

::logbeside | Name the cause of all six cases. Cover the log at first: which ones can you recognise by the capture alone?
### Reading one line
```
22:20:03 INFO DHCP4_LEASE_ALLOC [hwtype=1 02:00:5e:00:20:01],
   cid=[01:02:00:5e:00:20:01], tid=0x7d6a6e04:
   lease 10.70.20.100 has been allocated for 3600 seconds
```

- **Name of the message** (`DHCP4_LEASE_ALLOC`): search for it in the manual or in the whole file.
- **hwtype**: the MAC address, and so the device.
- **tid**: the same number as the *Transaction ID* in Wireshark. With `dhcp.id == 0x7d6a6e04`, you find the packets that belong to this line.
- **The rest**: what the server has decided.

Other servers write other words, but the same four details. Windows keeps its log in `C:\Windows\System32\dhcp\DhcpSrvLog-*.log`, and there a number stands at the beginning: 10 means new lease, 11 renewed, 13 address in use, 14 pool empty, 15 refused.
### Five questions, one path
1. **Does the Discover arrive at the server?** No: VLAN, relay, helper address, firewall. Yes: go on.
2. **Does the log say why it is silent?** No subnet, no free address, filter, not authorised.
3. **Does the offer reach the client?** No: way back to giaddr, snooping. Yes: go on.
4. **What comes after the Request?** NAK: another network or a second server. Decline: address in use.
5. **Lease obtained, and still no network?** Compare the options with the plan.

Each answer takes half of the remaining causes away. That is why you begin on the server and not at the client.
### When the refusal repeats itself
One NAK is normal: the laptop has moved. Dozens of NAKs for the same MAC address are a **loop**. Typically two servers are responsible for the same VLAN with different subnets, after a renumbering for example. One of them offers 10.70.20.100, the client requests it by broadcast, and the other one, also authoritative, says NAK, because it knows only 10.70.30.0/24. The client begins again.

You recognise it by the *Server Identifier*: the Offer and the NAK come from **different** servers. The remedy is a decision and not a setting: one of the two has no business in this VLAN.
@example Two tickets, the same trace
On Monday, two floors report “no address”. A capture on the server shows the same for both: Discover, every few seconds, no answer. The first thought is to restart the server. Then somebody searches the log for the two relay addresses. Floor 3: `failed to select a subnet`. This VLAN has been set up on Friday, and nobody had created a scope. Floor 1: `failed to allocate an IPv4 lease`. Forty sensors were installed there. Two causes, two remedies, and a restart would have helped with neither of them.
@check
? A capture on the server shows Discovers without an answer. Which two causes look exactly the same there?
- Wrong helper address and missing VLAN :: Then no Discover would arrive.
+ Missing scope and empty pool
- Address conflict and wrong option :: In both cases the server answers.
- NAK and Decline after a move :: Both are visible messages.
= Only the log tells them apart.
? How do you find the packets that belong to a line in the log?
- By the length of the message :: The log does not mention it.
- By the source port 67 :: All packets of the relay have it.
- By the order of the lines only :: Many clients ask at the same time.
+ By the transaction ID
= tid in the log is xid in the packet.
? A client gets an offer from 10.70.20.5 and a NAK from 10.70.20.6, again and again. What do you do?
+ Clarify which server is responsible here
- Extend the lease time on both servers :: No lease comes into being at all.
- Give the client a new network card :: The next client fares the same.
- Enlarge the pool of the first server :: It has free addresses.
= Two servers with different ideas of the same VLAN.

== challenge | Challenge: five tickets | 13
@text
**Ticket 1**: VLAN 70 is new. No device gets an address. Capture on the server: Discovers with giaddr 10.9.70.1 arrive. No reply. Scopes: 10.9.10.0/24 to 10.9.60.0/24.

**Ticket 2**: One PC: Discover, Offer, Request, Ack, Decline, and then from the beginning, each time with a different address.

**Ticket 3**: Since 9:00, a growing number of PCs cannot open websites by name. nslookup shows server 10.9.0.35, “timed out”. The DNS server is 10.9.0.53.

**Ticket 4**: Users behind switch ACC-7 have had 169.254 since yesterday evening. Work yesterday: “DHCP snooping activated on ACC-7”.

**Ticket 5**: Two laptops in the lobby have 192.168.0.x, others 10.9.20.x.
@quiz
?match Assign the cause.
+ Ticket 1 -> Scope missing on the server
+ Ticket 2 -> Something answers every ARP check
+ Ticket 3 -> Transposed digits in option 6
+ Ticket 4 -> Uplink not trusted
+ Ticket 5 -> Second DHCP server in the VLAN
= Each trace points to exactly one place.
? What is a typical cause for ticket 2, if *every* address is considered occupied?
- The pool of the server is empty :: It offers a new address every time.
- The client has a wrong MAC address :: The conflict concerns the IP address.
+ A device with proxy ARP
- Snooping on the user’s port :: Then the offer would be missing.
= A misconfigured router or security tool answers each ARP request.
? What do you do first for ticket 3?
+ Correct option 6, then have the PCs renew
- Restart the DNS server 10.9.0.53 :: It works, the clients simply do not ask it.
- Replace the PCs that are affected so far :: The next ones follow with their renewal.
- Extend the lease time to several weeks :: Then the wrong value stays even longer.
= The server is fine; the clients have the wrong address of it.
? Which command narrows down ticket 5 most quickly?
- ping 8.8.8.8 on a PC in the lobby :: It says nothing about the origin of the address.
- show vlan brief on all the switches :: The VLAN is right, a second server is in it.
- tracert from one of the other PCs :: The others have the right server.
+ ipconfig /all on an affected laptop
= It provides the address and MAC address of the foreign server.
? For ticket 4, why were not all users affected immediately in the evening?
- Snooping only starts in the morning :: It works at once.
+ Running PCs still had valid leases
- The switch was off during the night :: Then nobody could have worked.
- All the others have static addresses :: They had 169.254 later.
= The fault shows itself when renewing or restarting.

%% exam | DHCP: final assessment
? Which field does the relay fill in?
- yiaddr :: The server enters the new address here.
- chaddr :: This is the MAC address of the client.
+ giaddr
- ciaddr :: The client fills this in for a renewal.
= The server uses it to select the scope.
? What does a Decline mean?
+ The address is already in use
- The server refuses the address :: This is a NAK.
- The client returns its lease early :: This is a Release.
- The pool of the server is empty :: Then no message comes.
= Typical of static addresses in the pool.
?input Lease of 12 hours. After how many hours does the client first try to renew it?
+ 6
= T1 = 50 %.
? What happens at T2?
- The lease ends and the address is gone :: This happens at 100 %.
+ The client asks all servers
- The client asks for a new subnet :: It wants to keep its address.
- The server deletes the lease :: It waits until the end.
= 87.5 % of the time.
? 100 devices at the same time, 50 new per hour, lease 3 hours. Addresses needed?
- About 100 :: Departed devices still occupy addresses.
- About 150 :: This would be enough for one hour.
- About 1,000 :: 50 × 3 is only 150.
+ About 250
= 100 + 150.
? Clients have IP connectivity but cannot resolve names. Which option?
- 3 :: This is the router.
+ 6
- 15 :: This concerns short names only.
- 150 :: This is for phones.
= DNS server.
? What tells an IP phone where to load its configuration?
- Option 1 :: This is the mask.
- Option 51 :: This is the lease time.
- Option 82 :: The relay or switch adds this one.
+ Option 66 or 150
= Depending on the manufacturer.
? On which interface is the relay configured?
+ On the gateway of the client VLAN
- On the network card of the server :: The server needs no relay.
- On the uplink towards the Internet :: No client broadcast arrives there.
- On the access port of the client :: This port has no address.
= There the broadcast arrives.
? The server sends offers to relayed clients, but nobody receives them. Cause?
- The clients have a wrong DNS server :: They have no address yet.
- The pool of the server is full :: Then there would be no offers.
+ The server has no route to giaddr
- The lease time is far too short :: This does not stop an offer.
= The reply goes to the relay’s address in the client subnet.
? Two servers with identical pools without coordination lead to …
- twice the speed for everyone :: Speed is not the issue.
+ address conflicts
- leases that last much longer :: The lease time does not change.
- a better form of redundancy :: Redundancy needs coordination.
= Split or synchronise.
? Which messages does DHCP snooping block on untrusted ports?
- Discover and Request :: Clients must be allowed to ask.
- All of the DHCP messages :: Then nobody could get an address.
- Only the message Inform :: It is harmless.
+ Offer and Ack
= Users may ask, but not answer.
? What is built on the snooping binding table?
+ ARP inspection
- Spanning Tree :: It works with its own messages.
- OSPF routing :: It knows nothing of user ports.
- Time by NTP :: This needs no table.
= It compares ARP messages with known assignments.
? What does DHCPv6 not provide?
- The DNS servers :: It can provide them.
- Single addresses :: That is its normal task.
+ The default gateway
- Whole prefixes :: This is called prefix delegation.
= It comes from the router advertisement.
? Names in DNS point to old addresses. Which function cleans up automatically?
- Snooping :: It filters DHCP messages on the switch.
+ Scavenging
- Relay :: It passes requests on.
- Rapid commit :: It shortens DHCPv6 to two messages.
= Matched to the lease time.
? In a VLAN, some clients have a foreign address range. First suspicion?
- An exhausted pool :: Then they would have 169.254.
- A missing relay :: Then nobody would get an address.
- A slow STP port :: It delays but assigns nothing.
+ A rogue DHCP server
= The first offer wins.

? The capture on the server shows Discovers without an answer. Where is the reason written?
- In the ARP table of the client :: The client has no address.
- In the routing table of the switch :: It is not involved.
- In the next Discover itself :: It always says the same.
+ In the log of the server
= No scope, empty pool, not authorised: on the wire, all are equally silent.
? On a Cisco router you set up a pool. What do you enter first?
- The lease time in days and hours :: It protects nothing.
+ The excluded addresses
- The network with its mask :: Then fixed addresses could be given out.
- The address of the DNS server :: This can come later.
= The pool is active as soon as the network is there.
? A moved laptop waits eleven seconds for a new address. Which setting of the server shortens this?
+ authoritative
- a shorter lease time :: The waiting happens before the lease.
- a larger pool :: There are free addresses.
- a second DNS server :: No name is being looked up.
= Then it refuses the old address at once by NAK.
