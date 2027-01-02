%% why-subnet | Why Subnet at All | Broadcast size, security and order.
== broadcast-and-performance | Size, load and order | 11
@goals
- Give three reasons for dividing a network
- Estimate the broadcast load for a number of hosts
- Recognise when a subnet is too large
@terms
- Subnet: part of a larger address block with its own network and broadcast address
- Broadcast domain: all devices reached by a broadcast
- Subnetting: dividing a block by lengthening the prefix
@theory
### One large room
Put 2,000 people in one hall and let everyone who is looking for somebody shout the name. That is a flat network. Every ARP request, every DHCP search and every device announcement reaches everyone, and each computer must interrupt its work for a moment.

A rough estimate: a normal PC causes one to two broadcasts per second at busy times. With 100 hosts nobody notices 150 per second. With 2,000 hosts, 3,000 arrive per second, in Wi-Fi at the lowest transmission rate, where they consume a good part of the air time.
### Three reasons
1. **Performance**: a router ends every broadcast. Smaller subnets mean less noise.
2. **Security**: between two subnets there is a device that can check traffic. *Within* a subnet hosts talk directly, past any firewall.
3. **Order**: address, site and function can be read off. A fault stays limited to one subnet, too: a loop or a forged DHCP server only affects its own area.
### What subnetting is not
Dividing alone does not protect anything. If the router between office and servers forwards everything, there is order but no security. Protection comes from *rules* at the boundary. Subnetting creates the place where the rules can work.

In addition: a subnet is a matter of addresses (layer 3), a VLAN one of switch ports (layer 2). In practice there is one subnet per VLAN; the two belong together, but they are not the same.
@example The school network
A school has one subnet 10.0.0.0/16 for everything. When a pupil connects a home router the wrong way round, it distributes addresses to the entire school: 900 devices are offline. After the division into 14 subnets by building and purpose, the same thing happens again the next year. This time one classroom is affected, and lessons go on everywhere else.
@check
? Which device limits a broadcast?
- A switch without VLANs :: It floods broadcasts to all ports.
+ A router
- A hub :: It repeats everything.
- A patch panel :: It is only a place for plugs.
= Broadcasts end at the layer 3 boundary.
? Office and server are in different subnets; the router permits everything. What has been gained?
- Complete protection of the servers :: Protection requires rules at the boundary.
- Nothing at all :: Broadcasts and faults now stay in one part.
- Double bandwidth for everybody :: The cables have not changed.
+ Order, but no protection yet
= Subnetting creates the checkpoint; the rules must be added.
? Two PCs are in the same subnet. The company firewall is at the subnet’s gateway. Does it see traffic between them?
- Yes, every packet passes the gateway :: Only packets for other subnets do.
- Only encrypted traffic passes it :: Encryption does not change the way.
+ No, they talk directly
- Only if DNS is used for the name :: The address decides, not the name.
= Local traffic is delivered directly through the switch.

== boundaries | Where to draw boundaries | 11
@goals
- Relate subnets to protection needs
- Weigh isolation against administrative effort
- Justify every boundary with a reason
@terms
- Security zone: area in which all devices need the same protection
- Lateral movement: spreading of an attacker from device to device inside
- Microsegmentation: very fine division, down to single hosts
@theory
### Group by need, not by room
A useful question is: *Which devices may talk to the same partners and need the same protection?* They form a zone. Typical zones:

| Zone | Why separate? |
|---|---|
| Workplaces | open attachments, surf the web, are the most frequent entry point |
| Servers | few, valuable, clearly defined services |
| Management | access to switches and routers, only for administrators |
| Guests | unknown devices, Internet only |
| IoT and building technology | seldom updated, often weak passwords |
| Payment, medical devices | legal requirements |

An attacker who takes over one PC next tries the neighbours (**lateral movement**). Every boundary with rules slows this down and makes it visible.
### The price
Each subnet requires a gateway, a DHCP range, a VLAN on all switches concerned, rules, documentation, monitoring. Twelve well-founded subnets are better than eighty that nobody understands any more. Two groups with exactly the same rules do *not* need two subnets, unless their size demands it.
### Testing a boundary
For every planned boundary you should be able to finish this sentence: “We separate A and B because …” Acceptable endings: different protection, different rules, too many hosts, different sites, legal requirement. Not acceptable: “… because they are different departments”, if both use the same applications.
@example Accounts and sales
A company wants a subnet for each of its 22 departments. Going through the sentence shows that 19 of them use the same four applications and have the same rights. The result is seven zones instead of 22. The three departments with special needs, namely development, laboratory and payroll, get zones of their own.
@check
? Which is a good reason for a separate subnet?
- The department is on another corridor :: The room says nothing about protection needs.
+ Different access rules are needed
- The boss wants a round number of subnets :: Numbers do not protect anything.
- The computers there are of another brand :: They can all speak to each other.
= The need for protection and the communication partners decide.
? Why do building sensors get their own zone?
+ They are weak and need few partners
- They need more bandwidth than the servers :: They send a few bytes.
- They do not have any MAC addresses :: Every adapter has one.
- They use nothing but broadcasts :: They talk to their controller.
= Weak devices are isolated so that they cannot be used as a springboard.
? 22 departments, 19 with identical rules. What do you recommend?
- 22 subnets, so that each of them has its own :: Nineteen boundaries would do nothing.
- One subnet for everyone, as it is the simplest way :: Three departments need protection.
- 254 subnets, so that there is a reserve for later :: Each of them has to be maintained.
+ Combine those with the same rules
= Boundaries without different rules cost effort and bring nothing.

== challenge | Challenge: a hospital floor | 9
@text
A hospital floor contains: 60 staff PCs, 45 patient monitors (medical devices, talk only to their server), 30 patients and visitors with their own phones, 12 door and climate controllers, 6 switches and access points to be managed.
@quiz
?sort Assign the devices to zones.
+ Medical devices: Patient monitors
+ Guests: Visitors’ phones
+ Building technology: Door controllers; Climate controllers
+ Management: Switches; Access points
= Same protection, same partners, same zone.
? May visitors’ phones reach the patient monitors?
- Yes, as both of them use Wi-Fi :: The medium gives no right.
- Yes, if the password is long :: Visitors know the password of their network.
+ No, the boundary must block it
- Only at night, when it is quiet :: The danger does not depend on the time.
= Guests receive Internet access and nothing else.
? Someone proposes a separate subnet for each of the 45 monitors. Your answer?
+ One zone is enough, with port isolation if needed
- A good idea, since more subnets are always better :: Each costs a gateway, a VLAN and rules.
- Then the monitors need no server any more at all :: They report to it all the time.
- This is technically impossible with 45 devices :: It is possible, but the effort is out of proportion.
= Same rules, same zone. If necessary, the switch separates the ports.
? What exactly protects the monitors after the division?
- The longer prefix alone :: It only separates, it does not check.
+ The rules at the boundary
- The changed gateway address :: An attacker can read it as well.
- The smaller broadcast domain :: It reduces noise, not access.
= Subnetting creates the checkpoint, rules do the work.

%% binary-method | The Binary Method | Slow, certain and the basis of everything else.
== borrowing-bits | Borrowing bits | 13
@goals
- Show how borrowed bits create subnets
- Calculate the number of subnets and hosts
- Recall powers of two up to 1024
@terms
- Borrowing: turning host bits into network bits
- Subnet bits: the bits between the old and the new prefix
@theory
### One bit, two halves
`192.168.1.0/24` has 8 host bits. If you give one of them to the network, the prefix is /25, and two halves arise: the borrowed bit is 0 or 1.

```
192.168.1.0        bit 0 → .0   to .127   (192.168.1.0/25)
192.168.1.10000000 bit 1 → .128 to .255   (192.168.1.128/25)
```

With two borrowed bits there are four combinations, 00, 01, 10, 11: four subnets with /26. In general:

- *s* borrowed bits → **2ˢ subnets**
- *h* remaining host bits → **2ʰ addresses**, 2ʰ − 2 usable

::split block=192.168.1.0/24 to=26 | Move the prefix and watch how the number of subnets doubles while the size halves.
### The powers of two
| Exponent | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Value | 2 | 4 | 8 | 16 | 32 | 64 | 128 | 256 | 512 | 1024 |

You need this row constantly. Learn it by heart in both directions.
### Always a trade
You never gain anything: more subnets means fewer hosts in each. From one /24 you get

| Prefix | Subnets | Usable hosts each |
|---|---|---|
| /25 | 2 | 126 |
| /26 | 4 | 62 |
| /27 | 8 | 30 |
| /28 | 16 | 14 |
| /29 | 32 | 6 |
| /30 | 64 | 2 |

Every new subnet costs two addresses for network and broadcast, and one more for the gateway.
@example Cutting the pizza
Think of a /24 as a pizza with 256 crumbs. You may only cut every piece exactly in half: 2, 4, 8, 16 pieces. Six equal pieces are impossible; for six guests you cut eight and keep two in the fridge. That is exactly what happens when a customer needs six subnets: you borrow three bits and have two in reserve.
@check
?input How many subnets do you get by borrowing 3 bits?
+ 8
= 2³.
?input How many usable hosts does a /27 have?
+ 30
= 2⁵ − 2.
? You need 6 equal subnets from a /24. Which prefix do you choose?
- /26 :: That gives only four subnets.
- /28 :: Works, but wastes hosts: 16 subnets with 14 each.
+ /27
- /30 :: Two hosts each are left.
= Three bits give eight subnets; two stay in reserve.
@practice Divide a block | split block=172.16.8.0/22 to=25
Change the block and the new prefix as required.
?input 172.16.8.0/22 is divided into /25. How many subnets result?
+ 8
= 25 − 22 = 3 bits, 2³ = 8.
? Which is the third /25 of this block?
- 172.16.8.128/25 :: This is the second.
- 172.16.10.0/25 :: This is the fifth.
- 172.16.8.0/25 :: This is the first.
+ 172.16.9.0/25
= .8.0, .8.128, .9.0, …

== and-in-binary | Network and broadcast in binary | 12
@goals
- Derive network, broadcast, first and last host in binary
- Carry out the procedure for any prefix
- Check an address by its host bits
@terms
- AND operation: result 1 only if both bits are 1
- Host bits all 0: network address
- Host bits all 1: broadcast address
@theory
### The procedure
Take 192.168.10.77/27.

1. Write the affected octet in binary: 77 = `01001101`
2. Draw the boundary after 27 bits. In the last octet 3 bits belong to the network: `010|01101`
3. Host bits all 0 → `010|00000` = 64 → **network 192.168.10.64**
4. Host bits all 1 → `010|11111` = 95 → **broadcast 192.168.10.95**
5. First host = network + 1 = **.65**, last host = broadcast − 1 = **.94**

::subnet cidr=192.168.10.77/27 | Compare each step with the coloured bits.

It always works, with every prefix, even with /19 or /11. If you are ever unsure, go back to this method.
### If the boundary lies in the third octet
172.16.45.200/20: 20 bits = 16 + 4. The third octet decides: 45 = `0010|1101`.

- Host bits 0 → `0010|0000` = 32, last octet 0 → network **172.16.32.0**
- Host bits 1 → `0010|1111` = 47, last octet 255 → broadcast **172.16.47.255**

The last octet consists entirely of host bits, therefore 0 or 255.
### Why it is called AND
A computer does it with a single operation: address AND mask. Where the mask has a 1, the bit of the address remains; where it has a 0, the result is 0. The broadcast comes from the inverse mask: address OR wildcard.
@example The exam without a calculator
A trainee is not allowed a calculator in the exam and has forgotten every trick. The question: network address of 10.200.99.14/18. They write down 99 = 01|100011, set the host bits to zero, get 64, and note 10.200.64.0. It takes 40 seconds and is right. Tricks are faster, but this method cannot be forgotten once it has been understood.
@check
?input What is the broadcast address of 192.168.10.77/27?
+ 192.168.10.95
= 010|11111 = 95.
?input What is the network address of 10.200.99.14/18?
+ 10.200.64.0
= 99 = 01|100011 → 01|000000 = 64.
? How do you recognise a broadcast address in binary?
- All bits are 1 :: That would be 255.255.255.255, a special case.
+ All host bits are 1
- The last bit is a 1 :: This is so with every odd address.
- All network bits are 1 :: They belong to the network, not to the hosts.
= Only the host portion counts.

== challenge | Challenge: with the bits hidden | 10
@text
Work on paper. Write the decisive octet in binary, draw the boundary and read off the results.
@quiz
?input Network address of 10.1.1.200/26?
+ 10.1.1.192
= 200 = 11|001000 → 192.
?input Broadcast address of 10.1.1.200/26?
+ 10.1.1.255
= 11|111111 = 255.
?input Network address of 172.20.150.9/19?
+ 172.20.128.0
= 150 = 100|10110 → 128.
?input Last usable host of 172.20.150.9/19?
+ 172.20.159.254
= Broadcast 172.20.159.255, minus one.
?input First usable host of 192.168.7.130/29?
+ 192.168.7.129
= 130 = 10000|010 → network .128.
?input How many usable hosts are in a /19?
+ 8190
= 2¹³ − 2.

%% block-size | The Block-Size Method | Subnetting in your head.
== fourth-octet | Block size in the fourth octet | 13
@goals
- Find the block size in one step
- Solve /25 to /30 problems in under 15 seconds
- Derive all values from two adjacent networks
@terms
- Interesting octet: the octet in which the prefix boundary lies
- Block size: distance between two neighbouring networks, 256 minus mask octet
@theory
### One number is enough
The networks of a prefix lie at equal distances. This distance is the **block size**:

> Block size = 256 − mask value in the interesting octet

or directly: 2 to the power of (host bits in this octet).

| Prefix | Mask | Block size | Networks begin at |
|---|---|---|---|
| /25 | 128 | 128 | 0, 128 |
| /26 | 192 | 64 | 0, 64, 128, 192 |
| /27 | 224 | 32 | 0, 32, 64, 96 … |
| /28 | 240 | 16 | 0, 16, 32, 48 … |
| /29 | 248 | 8 | 0, 8, 16, 24 … |
| /30 | 252 | 4 | 0, 4, 8, 12 … |
### Three steps
Example: 192.168.1.150/28.

1. Block size: 16.
2. Largest multiple of 16 not above 150: 9 × 16 = **144** → network .144.
3. Next network: 160. One before it is the broadcast: **.159**.

::blockruler cidr=192.168.1.150/28 | Type in your own addresses. Make the blocks larger and smaller and watch when your address gets a different network address.

Hosts: .145 to .158. You never need more than the network and the *next* network.
### Reference points
Multiples of 16 up to 256 are a nuisance? Go in larger steps: 128 is a multiple of every block size. So count from 128 upwards: 128, 144, 160. For /29 and 203: 200 is divisible by 8 → network .200, next one .208.
### Now practise
Speed comes from repetition, not from more theory. Ten tasks a day for a week are enough.

::drill kind=network min=25 max=30 n=10 | Goal: under 15 seconds per task with at least nine correct answers.
@example On the telephone
A technician calls from the cellar: “My address is 10.20.30.77, mask 255.255.255.240, and I cannot reach the gateway .65.” You calculate while listening: /28, blocks of 16: 64, 80. So .65 to .78, and the gateway is right. Then .77 is fine too, and the fault must lie elsewhere. Three seconds, no computer required.
@check
?input What is the block size of /27?
+ 32
= 256 − 224.
?input Network address of 192.168.1.150/28?
+ 192.168.1.144
= 144 is the largest multiple of 16 below 150.
?input Broadcast address of 10.0.0.203/29?
+ 10.0.0.207
= Network .200, next network .208, minus one.
? Host .77 and gateway .65, mask 255.255.255.240. Are they in the same subnet?
- No, as .77 belongs to .72 :: Blocks of 16 do not begin at 72.
- No, a /28 only has 8 addresses :: It has 16.
- Only with the help of proxy ARP :: Neighbours do not need any.
+ Yes, .64 to .79
= Block size 16: 64, 80.

== second-third-octet | Second and third octet | 13
@goals
- Extend the method to /9 to /23
- Fill in the remaining octets correctly
- Avoid the two typical mistakes
@terms
- Fill rule: octets after the interesting one become 0 in the network, 255 in the broadcast
@theory
### The same calculation, one octet further left
First decide where the boundary lies:

| Prefix | Interesting octet |
|---|---|
| /9 – /16 | second |
| /17 – /24 | third |
| /25 – /32 | fourth |

The block size follows from the distance to the *next multiple of 8*: /20 → 24 − 20 = 4 bits → 16. /22 → 2 bits → 4. /13 → 16 − 13 = 3 bits → 8.
### Example /20
172.16.77.5/20: third octet, block size 16.

1. Largest multiple of 16 up to 77: **64** → network 172.16.**64**.0
2. Next network: 172.16.80.0 → broadcast one address before it: 172.16.**79.255**
3. Hosts: 172.16.64.1 to 172.16.79.254
### Example /13
10.77.5.5/13: second octet, block size 8. 72 → network 10.72.0.0, next one 10.80.0.0, broadcast 10.79.255.255.
### Two typical mistakes
- **Broadcast 172.16.79.0** or **172.16.64.255**: the interesting octet was calculated, but the fill rule forgotten. The broadcast is *always* directly before the next network.
- **Wrong octet**: with /22, calculating in the fourth octet. First determine the octet, then calculate.

A quick self-check for all prefixes from /17 to /23: the network ends in .0, the broadcast in .255. If your result says anything else, one of the two mistakes has slipped in.

::drill kind=mixed min=17 max=24 n=8 | Prefixes from /17 to /24 only.
@example Is the server local?
The PC 10.50.6.20/22 looks for the server 10.50.4.9. Same subnet? Block size 4: 4, 8. The subnet runs from 10.50.4.0 to 10.50.7.255. Yes, the packet goes directly, without a gateway. A colleague had ordered a firewall rule for this connection. It would never have had any effect.
@check
?input Network address of 172.16.77.5/20?
+ 172.16.64.0
= Block size 16 in the third octet.
?input Broadcast address of 10.50.6.20/22?
+ 10.50.7.255
= Next network 10.50.8.0, minus one.
?input Network address of 10.77.5.5/13?
+ 10.72.0.0
= Block size 8 in the second octet.
? Are 192.168.33.7 and 192.168.30.9 in the same /21 network?
+ No: 192.168.32.0 and 192.168.24.0
- Yes, as both of them begin with 192.168.3 :: Digits are no boundary.
- Yes, since a /21 covers eight networks :: It does, but aligned: 24–31 and 32–39.
- Only if a gateway joins both of them :: It joins networks, it does not make one of them.
= The boundary lies at a multiple of 8, between 31 and 32.

== challenge | Challenge: against the clock | 12
@text
Warm up first with the drill: ten mixed tasks, goal under 20 seconds each. Then answer the questions without any tool.
@tool drill kind=mixed min=18 max=30 n=10
@quiz
?input Network address of 192.168.200.99/27?
+ 192.168.200.96
= Block size 32: 96, 128.
?input Broadcast address of 172.18.9.1/23?
+ 172.18.9.255
= Block size 2: 8, 10. Broadcast directly before 172.18.10.0.
?input Last host of 10.10.10.10/30?
+ 10.10.10.10
= Network .8, broadcast .11, so .10 is itself the last host.
?input Network address of 10.130.0.1/10?
+ 10.128.0.0
= Block size 64 in the second octet: 128, 192.
?input Smallest subnet that contains both 192.168.4.1 and 192.168.7.1, as a prefix?
+ /22
= 192.168.4.0–192.168.7.255, block size 4.

%% subnet-requirements | From Requirements to Prefix | How many hosts, how many networks?
== hosts-first | Designing for hosts | 11
@goals
- Choose the smallest prefix that fits a number of hosts
- Include gateway and reserve
- Avoid the typical boundary mistakes
@terms
- Capacity: usable addresses, 2ʰ − 2
- Reserve: free addresses for growth
@theory
### From the number to the prefix
Look for the smallest *h* for which 2ʰ − 2 is sufficient. The prefix is 32 − *h*.

| Usable | Prefix | Usable | Prefix |
|---|---|---|---|
| 2 | /30 | 126 | /25 |
| 6 | /29 | 254 | /24 |
| 14 | /28 | 510 | /23 |
| 30 | /27 | 1022 | /22 |
| 62 | /26 | 2046 | /21 |
### Do not forget
“30 computers” does not mean 30 addresses. Added to that are:

- the **gateway** (1, with redundant routers 3)
- switches, access points and printers in the same subnet
- phones, if they have no subnet of their own
- **growth**

30 PCs + gateway = 31 → a /27 with 30 addresses is **too small**. Exactly at the limits 2, 6, 14, 30, 62, 126, 254 the gateway decides about the next larger size. Exam questions like to ask at this point.
### How much reserve?
A rule of thumb for private addresses: expected number × 1.5, then the next size. With 40 PCs you calculate 60 → /26 (62). Since that is tight, a /25 does no harm. With public addresses, calculate exactly and justify every address.

In a corporate network a uniform /24 for everything up to 150 hosts is often more sensible than calculating: it is easy to read, and nobody makes mistakes.
@example Thirty places
A training room with 30 PCs is planned as /27, “30 usable addresses, a perfect fit”. On the first day of training one PC receives no address: the gateway occupies the thirtieth. The trainer lets two participants share a computer. The following week the subnet is enlarged to /26.
@check
?input Smallest subnet for 100 hosts, as a prefix?
+ /25
= 2⁷ − 2 = 126.
?input 62 PCs plus one gateway. Smallest subnet, as a prefix?
+ /25
= 63 addresses do not fit in 62.
? Why is a /27 too small for 30 PCs?
- A /27 has only 14 addresses :: This is a /28.
- The network address counts as a host :: It is already subtracted.
+ The gateway needs one, too
- A /27 cannot be routed :: Every prefix can.
= 30 + 1 > 30.

== networks-and-both | Designing for networks, and both at once | 12
@goals
- Choose a prefix that yields enough subnets
- Recognise when a block is too small
- Decide between more space and fewer hosts
@terms
- Subnet requirement: number of networks needed
- Conflict of requirements: subnets and hosts together need more bits than available
@theory
### Counting networks
You need *n* subnets from a block. Find the smallest *s* with 2ˢ ≥ *n*. New prefix = old prefix + *s*. Here nothing is subtracted: *all* subnets are usable.

Example: 10 subnets from 172.16.0.0/16 → s = 4 (16 ≥ 10) → /20, each with 4094 hosts.
### Both at once
Often both requirements exist: *n* networks with *m* hosts each. The bits must suffice for both:

> s + h ≤ 32 − old prefix

Example 1: 192.168.5.0/24, 5 subnets, 25 hosts each.
s = 3, h = 5 → 3 + 5 = 8 ≤ 8 → fits exactly: /27.

Example 2: 192.168.5.0/24, 5 subnets, 40 hosts each.
s = 3, h = 6 → 9 > 8 → **does not fit**.
### What if it does not fit?
Then there are only these options, and it is part of your job to name them:

1. A larger block: /23 instead of /24.
2. Fewer subnets, if two groups can share one.
3. **Different sizes** (VLSM), if not every subnet needs 40 hosts.

Never try to “make it fit somehow”. Two overlapping subnets are worse than any honest “no”.
### Three examples, from easy to tricky
Cover the solution, try it yourself, then compare the **reasoning**, not only the result.

**1. Easy.** “10.1.0.0/24 for 4 teams with 40 devices each.” 4 networks → s = 2. 40 devices and a gateway = 41 → h = 6 (62). 2 + 6 = 8 bits, 8 are available → **/26**, it fits exactly.

**2. Medium.** “172.20.0.0/16 for 50 branches, each as large as possible.” Only the networks are given: s = 6 (64 ≥ 50) → /22. All the other bits stay with the hosts: h = 10 → **1022** usable addresses each. “As large as possible” means: borrow no bit more than necessary.

**3. Tricky.** “10.8.0.0/22 for 7 floors with 126 workplaces each. Two routers per floor share one virtual gateway address.” 126 + 3 = 129 → a /25 with 126 is too small, so h = 8 → /24. But a /22 contains only 4 of them, and 7 are needed. Result: **it does not fit**; a /21 with 8 × /24 is necessary. Whoever forgets the gateways writes down “/25, fits” and finds out on the third floor.

The order is always the same: what is **given**, what is **added** (gateway, routers, growth), how many **bits** on each side, does it **fit**?

### Compare the total first
A quick check before calculating: 5 × 42 = 210 addresses seem to fit in 256. Yet the block is not sufficient, because subnets come only in powers of two: 5 × 64 = 320.
@example The honest no
A customer wants six departments with 50 workplaces each in “his” /24. The technician writes down 6 × 64 = 384 > 256, and proposes a /23 or, alternatively, a common subnet for three small departments with the same rights. The customer chooses the /23. The conversation took ten minutes; a wrong promise would have cost a weekend.
@check
?input 10 subnets from 172.16.0.0/16. Which new prefix?
+ /20
= 2⁴ = 16 ≥ 10.
? 192.168.5.0/24 is to be divided into 5 subnets with 40 hosts each. What do you say?
- It fits with /26 :: /26 yields only four subnets.
- It fits with /27 :: /27 has only 30 hosts.
- It fits because 200 < 256 :: Subnets come only in powers of two.
+ It does not fit: 3 + 6 > 8
= Both requirements together exceed the block.
?input 14 subnets with 14 usable addresses each are needed. Which is the longest block prefix from which this is possible?
+ /24
= s = 4, h = 4, together 8 bits: 32 − 8.

== challenge | Challenge: one /22 for an organisation | 11
@text
An authority receives 10.44.8.0/22. Requirement: 6 departments of the same size with up to 90 devices each (including gateway), plus 3 server networks with up to 25 devices.
@quiz
?input Smallest subnet for a department, as a prefix?
+ /25
= 126 usable addresses.
?input How many /25 networks are in the /22?
+ 8
= 2³.
? Do 6 departments and 3 server networks fit in?
+ Yes: six /25, and the servers as /27 behind them
- No, as 9 networks are more than the 8 available :: Not every network needs a /25.
- Only if all of them do without a gateway :: The gateways are already included.
- Only if the authority changes to IPv6 :: IPv4 is enough here.
= Different sizes: 6 × 128 + 3 × 32 = 864 of 1024.
?input How many addresses are still unassigned afterwards?
+ 160
= 1024 − 864.
? The authority now wants 9 departments with 90 devices each. Your answer?
- It works with a /26 for each of them :: 62 addresses are not enough for 90 devices.
+ Not in one /22: 1152 > 1024
- It works, since 9 × 90 = 810 < 1024 :: Each of them occupies 128.
- It works if the cables are long enough :: Cables do not create addresses.
= Subnets come only in powers of two.

%% flsm | Equal-Sized Subnets | Fixed-length subnetting.
== dividing-evenly | Dividing a block evenly | 11
@goals
- List all subnets of a block with ranges
- Number subnets and find the n-th directly
- Document a division in a table
@terms
- FLSM: Fixed-Length Subnet Mask, all subnets of the same size
- Subnet index: number of a subnet, starting at 0
@theory
### The table
10.5.0.0/24 into /27: block size 32, eight subnets.

| No. | Network | Hosts | Broadcast |
|---|---|---|---|
| 0 | 10.5.0.0 | .1 – .30 | .31 |
| 1 | 10.5.0.32 | .33 – .62 | .63 |
| 2 | 10.5.0.64 | .65 – .94 | .95 |
| 3 | 10.5.0.96 | .97 – .126 | .127 |
| … | | | |
| 7 | 10.5.0.224 | .225 – .254 | .255 |

Two checks: each broadcast is one below the next network, and the last broadcast is the end of the block.
### Finding the n-th directly
Network number *n* begins at *n × block size* (counting from 0). The sixth subnet has the index 5: 5 × 32 = 160.

With prefixes over an octet boundary, the calculation continues in the next octet. 10.5.0.0/16 into /26: the subnet with index 9 begins at 9 × 64 = 576 = 2 × 256 + 64 → 10.5.**2.64**.
### When equal sizes are right
- many similar units: classrooms, branches, hotel floors
- automation: a script can calculate everything from the number
- clarity: everyone knows the mask without looking it up

Room 14 → subnet 14 → gateway 10.5.x.y: if the room number becomes the index, no one has to look anything up any more.
@example Shops from a pattern
A chain numbers its shops 0 to 255. Shop *n* gets 10.60.*n*.0/24, divided into four /26: tills, office, guests, technology. The installer enters the shop number, and a script generates the configuration of router and switch. The 180th shop is set up in the same twelve minutes as the third.
@check
?input 10.5.0.0/24 divided into /27: at which address does the sixth subnet begin?
+ 10.5.0.160
= Index 5 × 32.
?input 10.5.0.0/16 into /26: which network has index 9?
+ 10.5.2.64
= 9 × 64 = 576 = 2 × 256 + 64.
? How do you check a finished subnet table quickly?
- All network addresses in it are odd numbers :: They are even.
- The sum of all the hosts is exactly 255 :: It depends on the prefix.
+ Each broadcast is one below the next network
- All the gateways in it end in .1 :: Only true with /24 networks.
= No gaps, no overlaps.

== subnet-zero-waste | Subnet zero and waste | 10
@goals
- Explain the historical restriction on subnet zero
- Quantify unused addresses in a plan
- Judge when waste matters
@terms
- Subnet zero: the first subnet, whose subnet bits are all 0
- All-ones subnet: the last subnet, whose subnet bits are all 1
- Utilisation: used addresses divided by available ones
@theory
### An old prohibition
Old textbooks calculate “2ˢ − 2 subnets” and forbid the first and last one. The reason: 192.168.1.0 could mean the *whole* network or its first subnet; without a mask this was ambiguous. Since prefixes are always transmitted, there is no ambiguity any more. **All subnets are usable**, and this has been the default on routers since the 1990s (`ip subnet-zero`).

If an exam question or an old book gives two subnets fewer, you now know where it comes from. For new networks calculate 2ˢ.

The rule 2ʰ − 2 for *hosts*, however, still applies: network and broadcast address are really reserved.
### Calculating waste
Eight branches, each a /26 (62 usable). Occupied: 50, 48, 12, 9, 8, 6, 5, 3 = 141 addresses of 496. **Utilisation 28 %**. The large branches are nearly full, the small ones nearly empty: the classic disadvantage of equal sizes.

Does it matter?

- **Private addresses**: hardly. Simplicity is worth more than density.
- **Public addresses**: yes, each one costs money.
- **Block fixed in advance**: yes, if there is no more space for the next branch.

In the latter cases you need subnets of different sizes, the topic of the next submodule.
@example The wrong textbook
A trainee plans a /24 with /26 networks and concludes that only two subnets are usable, “according to the book”. He therefore requests a second /24. The colleague looks at the year of publication: 1994. All four subnets go into service, and the request is withdrawn.
@check
? How many usable subnets do two borrowed bits provide today?
- 2 :: This was the rule before subnet zero was permitted.
- 3 :: The first one may be used as well.
- 6 :: Powers of two: 2, 4, 8.
+ 4
= 2² = 4.
?input Eight /26 networks with 62 usable addresses each, 124 addresses occupied in total. Utilisation in per cent?
+ 25
+ 25 %
= 124 / 496.
? When is low utilisation unproblematic?
+ With private addresses
- With public addresses :: Each of them costs money.
- Never, in any network :: Clarity can be worth more than density.
- Only in IPv6 networks :: In private IPv4 ranges, too.
= Clarity is more important there than density.

== challenge | Challenge: eight classrooms | 10
@text
The block 192.168.64.0/24 is to be divided for eight classrooms (index 0 to 7) of equal size. The gateway always takes the first address, the teacher’s PC the last one, and pupils’ devices are in between.
@quiz
?input Which prefix do the classrooms get?
+ /27
= 2³ = 8 subnets.
?input Gateway of classroom 5 (index 5)?
+ 192.168.64.161
= Network .160.
?input Teacher’s PC in classroom 2 (index 2)?
+ 192.168.64.94
= Network .64, broadcast .95.
?input How many pupils’ devices fit into each classroom?
+ 28
= 30 usable minus gateway and teacher’s PC.
? 192.168.64.200 causes trouble. Which classroom?
- Index 5 :: It ends at .191.
- Index 7 :: It begins at .224.
+ Index 6
- Index 8 :: There are only the numbers 0 to 7.
= 6 × 32 = 192, up to 223.

%% vlsm | Variable-Length Subnet Masks | The right size for each network.
== largest-first | Largest first | 39
@goals
- Allocate subnets of different sizes without gaps
- Explain why you begin with the largest
- Verify the alignment of each subnet
@terms
- VLSM: Variable-Length Subnet Mask, different prefixes within one block
- Alignment: a subnet begins at a multiple of its size
- Fragmentation: free space broken into pieces that are too small
@theory
### Dividing a piece further
With **VLSM** you divide a subnet again, but only where you need small ones. One half remains whole, the other becomes quarters, of which one becomes eighths.

The procedure:

1. Determine the necessary prefix for each network.
2. **Sort by size, largest first.**
3. Assign one after another without gaps.

::vlsm block=192.168.10.0/24 needs=Office:100,Production:50,Management:12,Link:2 | Add a network and watch where it is placed.
### Calculated
192.168.10.0/24 for 100, 50, 12 and 2 hosts:

| Network | Hosts | Prefix | Range |
|---|---|---|---|
| Office | 100 | /25 | .0 – .127 |
| Production | 50 | /26 | .128 – .191 |
| Management | 12 | /28 | .192 – .207 |
| Link | 2 | /30 | .208 – .211 |

.212 to .255 remain free, for later networks.
### Why the largest first?
A subnet of 128 addresses may only begin at .0 or .128, one of 64 only at .0, .64, .128, .192. If you put the link at .0 first, the office can no longer start there. It moves to .128, and production must go to .64, leaving gaps between. With many networks the space may suffice in *total*, but no gap is large enough any more.

Those who begin with the largest never get into this situation: after each large block, the next position is automatically a multiple of every smaller size.
@example It does not fit, although it fits
A colleague assigns subnets in the order of the request: link (.0/30), office with 100 hosts (.128/25), then production with 50 (.64/26). Now a second production hall with 50 hosts is added. Free: .4 to .63, i.e. 60 addresses, but no aligned block of 64. With the large ones first, .192/26 would still have been free.
@check
? In which order do you allocate with VLSM?
- From the smallest to the largest :: Then large ones no longer find an aligned place.
+ From the largest to the smallest
- In alphabetical order of the names :: The name says nothing about the size.
- In the order of the requests :: This leaves gaps.
= Then each subnet is automatically aligned.
? At which address may a /26 begin?
- 10.0.0.100 :: It is no multiple of 64.
- 10.0.0.32 :: 32 is no multiple of 64.
- 10.0.0.224 :: It is a multiple of 32, not of 64.
+ 10.0.0.192
= Only multiples of 64.
?input 192.168.10.0/24: office /25 and production /26 are assigned in this order. At which address does the following /28 begin?
+ 192.168.10.192
= 128 + 64.
@practice Plan with the tool | vlsm block=10.9.0.0/23 needs=Wi-Fi:200,Office:90,Cameras:28,Servers:20
Read the plan off the table and change it as required.
?input Which network address does “Cameras” get?
+ 10.9.1.128
+ 10.9.1.128/27
= Wi-Fi /24 at 10.9.0.0, office /25 at 10.9.1.0, then /27.
? Add “Link” with 2 hosts. Where is it placed?
+ 10.9.1.192/30
- 10.9.1.160/30 :: The servers begin there.
- 10.9.0.0/30 :: The Wi-Fi is there.
- 10.9.1.252/30 :: The tool fills up from the front.
= Servers occupy .160 to .191.

@lab cli-cut-to-size

== links-and-overlap | Transit links and overlap checks | 12
@goals
- Reserve a block for transit networks in the plan
- Check a finished plan systematically
- Recognise two overlapping subnets
@terms
- Transit block: a reserved subnet that is divided into /30 or /31 for links
- Overlap: two subnets share at least one address
@theory
### A drawer for the links
Links between routers are tiny, but they keep being added. If you scatter them in every gap, no one can find them later. Reserve **one** block, for example the last /27 of the range: eight links with /30, all in one place. Assign it from the end, while the normal subnets grow from the front. Free space stays in one piece in the middle.
### When do two subnets overlap?
Two properly aligned subnets either lie completely apart, or one contains the other. There is no partial overlap. The test: take the **shorter prefix** of both and calculate the network address of both with it. Same result → overlap.

```
A = 10.9.1.0/25     B = 10.9.1.96/27
with /25:  A → 10.9.1.0   B → 10.9.1.0   → B is inside A
```
### Checking a plan
1. Is every network address a multiple of the block size?
2. Sort by network address. Is each broadcast smaller than the next network address?
3. Does the last broadcast lie within the block?
4. Does the capacity suffice, gateway included?
5. Is there a reserve?

Step 2 finds every overlap with a single pass through the sorted list. A router refuses overlapping addresses on two of its own interfaces. On *different* routers nobody warns you: both sides then announce their own version, and part of the hosts become unreachable.
### A longer plan, with growth
A new site receives 10.20.0.0/22. Wanted today: Wi-Fi 180, office 90, phones 90, cameras 40, servers 20, management 10, two router links. In two years, the cameras are to double.

| Network | Calculated with | Prefix | Range |
|---|---|---|---|
| Wi-Fi | 180 + 1 | /24 | 10.20.0.0 – 10.20.0.255 |
| Office | 90 + 1 | /25 | 10.20.1.0 – 10.20.1.127 |
| Phones | 90 + 1 | /25 | 10.20.1.128 – 10.20.1.255 |
| Cameras | **80** + 1 | /25 | 10.20.2.0 – 10.20.2.127 |
| Servers | 20 + 1 | /27 | 10.20.2.128 – 10.20.2.159 |
| Management | 10 + 1 | /28 | 10.20.2.160 – 10.20.2.175 |
| Links | from the end | /30 each | 10.20.3.224 – 10.20.3.255 |

The cameras are calculated with their **future** number. Growth belongs into the size *before* sorting; afterwards every enlargement costs a move. From 10.20.2.176 to 10.20.3.223 the space stays free in one piece.

Now check the plans of others. Each of them has at most one fault:

::planfault plan=1 | Five plans for 10.20.0.0/23. Use the five questions above and click on the wrong line, or on “The plan is right”.

@example The invisible half
The branch gets 10.9.1.96/27. Nobody notices that headquarters already uses 10.9.1.0/25. The branch works internally. From headquarters, however, nobody reaches it: for headquarters, .96 to .127 is its own local subnet, so no packet ever leaves for the branch. A sorted list would have shown the overlap in ten seconds.
@check
? Do 10.9.1.0/25 and 10.9.1.96/27 overlap?
- No, as they have different prefixes :: This is exactly when it can happen.
- No, since 96 is greater than 25 :: 25 is the prefix, not an address.
+ Yes, one lies within the other
- Only partly, at the edges :: Aligned subnets are either separate or nested.
= .96–.127 is part of .0–.127.
? Do 172.16.4.0/22 and 172.16.8.0/23 overlap?
- Yes, as both of them start with 172.16 :: Only the first 16 bits are equal.
+ No, the first ends at 172.16.7.255
- Yes, because the /22 is the larger of them :: It ends before the other begins.
- This cannot be determined from the prefix :: Start and size are enough.
= Directly adjacent, but separate.
? What is the advantage of a common transit block at the end of the range?
- The links between the routers become faster :: Addresses have no speed.
- The links do not need any addresses then :: They get them from this block.
- The routers do not need a mask for them :: Every interface needs one.
+ Free space stays in one piece
= Order for people, contiguous space for growth.

@lab grown-overlap

== challenge | Challenge: headquarters and branches from one /23 | 26
@lab vlsm-build

%% summarisation | Route Summarisation | Many networks, one line.
== finding-summary | Finding a summary | 12
@goals
- Calculate the smallest covering prefix of several networks
- Use the binary comparison and the block-size shortcut
- Recognise when a summary is exact
@terms
- Summary route: one route that stands for several networks
- Common bits: leading bits identical in all networks
- Exact summary: covers precisely the given networks and nothing else
@theory
### The common beginning
Four networks: 172.16.12.0/24 to 172.16.15.0/24. Compare the third octet in binary:

```
12 = 000011|00
13 = 000011|01
14 = 000011|10
15 = 000011|11
```

The first six bits are the same. 16 + 6 = 22 → **172.16.12.0/22**. All combinations of the two remaining bits occur, so the summary is **exact**.
### The shortcut
Summarising is subnetting backwards. Instead of comparing bits:

1. Count the networks: 4 = 2² → prefix 2 shorter: /24 → /22.
2. Is the first network a multiple of the block size? 12 is a multiple of 4. ✓

Both conditions must be met: a **power of two** in number and an **aligned** beginning. If one fails, no exact single route exists.
### If it does not work out
172.16.13.0/24 to 172.16.16.0/24 are also four networks. But 13 is not a multiple of 4. The smallest common prefix covers 0 to 31: 172.16.0.0/19, i.e. 32 networks for four. Better to use several routes:

- 172.16.13.0/24
- 172.16.14.0/23
- 172.16.16.0/24

Three instead of four lines, but correct. When in doubt, always prefer a few exact routes to a single one that claims too much.
@example From forty to one
A branch has 32 subnets from 10.64.0.0/24 to 10.64.31.0/24. 32 = 2⁵, and 0 is a multiple of 32: 10.64.0.0/19. Headquarters replaces 32 lines with one. When a cable in one branch subnet is loose and it goes up and down, headquarters no longer notices: the summary stays stable. This calm is often worth more than the shorter table.
@check
?input Summarise 172.16.12.0/24 to 172.16.15.0/24. Result with prefix?
+ 172.16.12.0/22
= Four networks, aligned at 12.
? Why can 10.0.5.0/24 to 10.0.8.0/24 not be summarised exactly in one route?
+ 5 is not a multiple of 4
- There are only four networks :: Four is a power of two; the beginning is the problem.
- Addresses with 10.x are private :: Private routes can be summarised as well.
- A /24 can never be summarised :: It is done every day.
= The block would have to begin at 4 or 8.
?input Summarise 192.168.96.0/24 to 192.168.111.0/24.
+ 192.168.96.0/20
= 16 networks, and 96 is a multiple of 16.

== overreach | Overreaching summaries and design | 11
@goals
- Identify which foreign networks a summary would attract
- Prevent black holes and loops with a discard route
- Assign addresses so that each site becomes one prefix
@terms
- Overreaching summary: also covers networks that lie elsewhere or do not exist
- Black hole: packets are attracted and discarded
- Null route: route to nowhere that deliberately discards packets
@theory
### Promising too much
A route is a promise: “Send it to me, I know the way.” If branch A announces 10.8.0.0/16 but owns only 10.8.0.0 to 10.8.31.0, it also attracts packets for 10.8.200.5.

If 10.8.200.0/24 exists at branch B and B announces it itself, all is well: the **longer prefix wins**. If B’s route fails, however, the traffic goes to A and disappears there.
### The loop
Worse: router A has a default route back to headquarters. A packet for a non-existent 10.8.200.5 arrives, A finds no specific route, takes the default route, headquarters sends it back to A … until the TTL runs out. The protection is a **null route** on the summarising router:

```
ip route 10.8.0.0 255.255.0.0 Null0
```

Existing subnets are more specific and work as before. Anything else is discarded on the spot. Routing protocols create this route automatically when summarising.
### The plan comes first
Good summaries cannot be calculated afterwards, they must be *planned in*. Give each site a contiguous, aligned block with reserve. If you assign the next free network each time, there will be nothing to summarise later.
@example The missing laboratory
Headquarters summarises branch North as 10.20.0.0/20 (networks 0 to 15). The laboratory 10.20.14.0/24 has long since moved to South. As long as South announces its /24, all goes well. One night the line to South fails. Instead of “unreachable”, laboratory staff at headquarters see endless timeouts: the packets go to North and vanish. After moving the laboratory to an address from South’s block, the summary is true again.
@check
? A announces 10.8.0.0/16, B announces 10.8.200.0/24. Where does a packet for 10.8.200.5 go?
- To A, as the shorter prefix wins :: It is the other way round.
- To A and B at the same time :: Only one route is chosen.
+ To B, by the longer prefix
- Nowhere, it is discarded :: Two routes match.
= Longest prefix match.
? What does a null route on the summarising router prevent?
- The failure of the line :: No route can do that.
+ Loops for missing networks
- Broadcasts in the branch :: They end at the router anyway.
- Leases that overlap :: DHCP is responsible for these.
= Without it the packet would go back over the default route.
? How do you achieve summarisable addresses?
- By using many /30 networks :: The size does not create any order.
- By assigning the next free network each time :: This scatters the sites over the whole range.
- By using long prefixes in the core :: Summaries have short ones.
+ One aligned block per site
= Summarisation is a result of planning.

== challenge | Challenge: from forty entries to four | 10
@text
The routing table at headquarters contains 40 routes:

- North: 10.1.0.0/24 to 10.1.15.0/24
- South: 10.1.16.0/24 to 10.1.23.0/24
- West: 10.1.32.0/24 to 10.1.39.0/24
- East: 10.1.40.0/24 to 10.1.47.0/24
@quiz
?input Summary for North?
+ 10.1.0.0/20
= 16 networks from 0.
?input Summary for South?
+ 10.1.16.0/21
= 8 networks, 16 is a multiple of 8.
?input Summary for East?
+ 10.1.40.0/21
= 8 networks, 40 is a multiple of 8.
? Someone proposes a single route 10.1.32.0/20 for West and East. When is that right?
+ If both have the same next hop
- Always, as the numbers match :: The networks fit exactly, but they are different sites.
- Never, as it is not aligned :: 32 is a multiple of 16.
- Only in IPv6 networks :: The rule applies to both versions.
= A route has one next hop. The arithmetic alone does not decide.
? Which part of 10.1.0.0/18 would be attracted wrongly if all four were replaced by it?
- 10.1.64.0–10.1.127.255 :: The /18 ends before it.
- 10.1.16.0–10.1.23.255 and 10.1.32.0–10.1.47.255 :: These belong to South, West and East.
+ 10.1.24.0–10.1.31.255 and 10.1.48.0–10.1.63.255
- 10.1.0.0–10.1.15.255 :: This is North.
= The /18 covers 0 to 63; 24–31 and 48–63 are not assigned.

%% wildcard-masks | Wildcard Masks | The inverse view used by ACLs and OSPF.
== wildcard-basics | Calculating and matching | 12
@goals
- Convert between subnet mask and wildcard
- Write matches for hosts, subnets and blocks
- Test whether an address is covered
@terms
- Wildcard mask: 0 = bit must match, 1 = bit is ignored
- host keyword: abbreviation for wildcard 0.0.0.0
- any keyword: abbreviation for 0.0.0.0 255.255.255.255
@theory
### The question is reversed
A subnet mask says: “these bits are the network”. A **wildcard mask** says: “these bits do not interest me”. 0 means *compare*, 1 means *ignore*.

Conversion: subtract each octet from 255.

```
255.255.255.255
−255.255.255.224   (/27)
= 0. 0. 0. 31
```

Shortcut: block size − 1. A /27 has the block size 32 → 31. A /20 has 16 in the third octet → 0.0.**15**.255.

::wildcard addr=192.168.1.64 wild=0.0.0.31 test=192.168.1.77 | Change the test address: when does it fall outside?
### Typical matches
| Goal | Notation |
|---|---|
| exactly one host | `10.1.1.5 0.0.0.0` or `host 10.1.1.5` |
| a /24 | `10.1.1.0 0.0.0.255` |
| a /27 | `10.1.1.64 0.0.0.31` |
| four /24 at once | `10.1.4.0 0.0.3.255` |
| everything | `0.0.0.0 255.255.255.255` or `any` |
### Where you meet them
In Cisco access lists and in OSPF `network` commands. Firewalls and many other manufacturers use the ordinary prefix. The most expensive mistake is confusing the two: `permit ip 10.1.1.0 255.255.255.0 any` in an access list does *not* mean the /24. It ignores the first three octets and compares only the last one with 0: practically nobody matches, or quite the wrong ones. Whenever a rule has no effect, look at the mask first.
@example Everyone out except everyone
An administrator writes `deny ip 10.1.1.0 255.255.255.0 any` to block one subnet. Nobody from 10.1.1.0/24 is blocked, except for addresses ending in .0. The security gap is discovered only months later. With `0.0.0.255` the rule would have worked.
@check
?input Which wildcard mask belongs to /26?
+ 0.0.0.63
= Block size 64 − 1.
?input Which wildcard mask belongs to 255.255.240.0?
+ 0.0.15.255
= 255 − 240 = 15.
? What does the wildcard 0.0.0.0 mean?
- All bits are ignored :: That is 255.255.255.255.
+ Exactly this host
- Any address you like :: That would be `any`.
- The rule is inactive :: It is active, for one host.
= 0 stands for “compare”.
@practice Check matches | wildcard addr=10.1.4.0 wild=0.0.3.255 test=10.1.7.20
Enter the addresses into the matcher.
? Does 10.1.4.0 0.0.3.255 match the address 10.1.8.1?
- It does, as 8 is a multiple of 4 :: The next block begins there.
- Only as a source address :: The comparison is the same for both.
+ It does not
- Only together with TCP :: The address is checked without the protocol.
= The range ends at 10.1.7.255.
?input How many addresses does the wildcard 0.0.3.255 cover?
+ 1024
= Ten ones: 2¹⁰.

== wildcard-advanced | Ranges and unusual patterns | 11
@goals
- Express a range that is no single block
- Interpret non-contiguous wildcard masks
- Judge when unusual patterns do harm
@terms
- Contiguous: all ones stand together at the end
- Non-contiguous: zeros and ones are mixed, possible only with wildcards
@theory
### Ranges that are no block
Access is to be granted to 10.1.1.100 – 10.1.1.110. This is no subnet. Decompose it into aligned blocks:

| Range | Notation |
|---|---|
| .100 – .103 | `10.1.1.100 0.0.0.3` |
| .104 – .107 | `10.1.1.104 0.0.0.3` |
| .108 – .109 | `10.1.1.108 0.0.0.1` |
| .110 | `host 10.1.1.110` |

Four rules. The more elegant way is to put the devices on .96 – .111 in the first place: one rule, `10.1.1.96 0.0.0.15`. Address planning saves rules.
### Gaps are allowed
Unlike a subnet mask, a wildcard may have gaps:

- `0.0.0.254`: only the last bit is compared. With `10.1.1.1 0.0.0.254` → all **odd** addresses. With `10.1.1.0 0.0.0.254` → all even ones.
- `10.0.20.0 0.255.0.255`: second octet ignored, third must be 20 → “phones at **all** sites” if the plan is 10.*site*.20.x.

The second example shows the real benefit: with a good address plan one line replaces dozens.
### Use sparingly
Non-contiguous patterns are easy to misread. Many firewalls do not support them. Write a comment on every such rule and test it with an address that should *not* match. The rule: clever is good, readable is better.
@example One line for forty sites
Phones at forty sites may only reach the telephone system. The plan consistently uses 10.*site*.20.0/24. The rule `permit udp 10.0.20.0 0.255.0.255 host 10.0.99.5` covers all of them. When site 41 opens, nothing needs to be changed. Without a uniform third octet it would have been forty lines and one forgotten one.
@check
? What does 10.1.1.0 0.0.0.254 match?
- All addresses up to .254 :: The wildcard is no upper limit.
- Only the host 10.1.1.254 :: Then the wildcard would be 0.0.0.0.
- All the odd addresses :: The last bit must be 0.
+ All the even addresses
= Only the last bit is compared, and it must be 0.
? What does 10.0.20.0 0.255.0.255 match?
+ 10.x.20.y for any x and y
- Only the network 10.0.20.0/24 :: The second octet is free, too.
- The whole network 10.0.0.0/8 :: The third octet must be 20.
- No address, as the mask has gaps :: Wildcards may have gaps.
= Second and fourth octet are ignored.
?input How many rules are at least needed to match exactly 10.1.1.100 – 10.1.1.107?
+ 2
= .100–.103 and .104–.107: 100 is not a multiple of 8, so one block of eight is impossible.

== challenge | Challenge: five rules that match too much | 10
@text
Five access rules were written to match precisely the stated goal:

1. Goal: 192.168.5.0/24, written: `192.168.5.0 0.0.255.255`
2. Goal: host 10.2.2.2, written: `10.2.2.2 0.0.0.255`
3. Goal: 172.16.8.0/22, written: `172.16.8.0 0.0.7.255`
4. Goal: 10.3.3.64/27, written: `10.3.3.64 0.0.0.31`
5. Goal: 10.4.0.0/16, written: `10.4.0.0 255.255.0.0`
@quiz
? Which rule is already correct?
- 1 :: It covers a whole /16.
- 3 :: 7 belongs to a /21.
+ 4
- 5 :: A subnet mask is written there.
= Block size 32 − 1 = 31.
?input Correct wildcard for rule 1?
+ 0.0.0.255
= Only the last octet is free.
?input Correct wildcard for rule 2?
+ 0.0.0.0
= A single host.
?input Correct wildcard for rule 3?
+ 0.0.3.255
= /22: block size 4 − 1 = 3.
? What did the author of rule 5 confuse?
- Source and destination :: Only one address is in the rule.
+ Subnet mask and wildcard
- TCP and UDP as protocols :: No protocol is mentioned.
- Public and private addresses :: The address itself is right.
= 0.0.255.255 would be right.

%% subnet-troubleshooting | Troubleshooting Subnet Errors | When masks disagree.
== asymmetric-overlap | Unequal masks and overlaps | 12
@goals
- Predict which direction fails with unequal masks
- Explain why overlapping subnets lead to misrouting
- Locate a wrong prefix from symptoms
@terms
- Unequal masks: hosts of the same subnet hold different views of its size
- More specific route: the route with the longer prefix
@theory
### Two views of the same cable
PC-A: 10.7.0.20/24. PC-B: 10.7.0.200/**25**. Both on one switch.

- A considers B local (/24: .0–.255) → sends an ARP request directly.
- B considers A remote (/25: .128–.255) → sends the reply to its **gateway**.

If the gateway forwards it, the ping even works, with a detour on the way back. If B has no gateway or it is outside its own subnet, nothing comes back. That is why the same mistake sometimes shows and sometimes does not.

Ask for each direction separately: *Does the sender consider the destination local? If not, does it reach its gateway?*
### Overlaps between routers
R1 is connected to 10.9.1.0/25, R2 to 10.9.1.96/27. Both announce their network. A third router chooses the more specific route for 10.9.1.100: R2. Hosts of R1 with addresses .96 to .127 can thus no longer be reached from there, although nothing is wrong on R1 itself. The symptom: *some* addresses of a subnet are unreachable, always the same ones, and always a contiguous range.

A range of failures that begins at a multiple of 32 or 64 is a strong hint of a mask or overlap problem. Defects do not keep to powers of two.
### On the router itself
Two interfaces with overlapping networks are refused by most routers: `% 10.9.1.96 overlaps with GigabitEthernet0/0`. That is good. Static routes, by contrast, may overlap without a warning, because this is often intended.
@example Only the upper half
A user reports: “printers 130 to 250 do not work, 10 to 120 do.” The colleague does not ask about printers, but for the mask of the PC: 255.255.255.128. The upper half lies outside its view, and its gateway .1 refuses to send packets back into the same subnet because of a filter. After changing the mask to /24 everything prints.
@check
? A (10.7.0.20/24) pings B (10.7.0.200/25). B has no gateway. What happens?
- The request does not leave A :: For A, B is a neighbour.
- Everything works as usual :: B has no way to the sender.
- B replies by a broadcast :: Replies are never sent like this.
+ The reply does not leave B
= For B, A is in another network, and there is no way there.
? Addresses .64 to .95 of a subnet are unreachable from headquarters, all others work. What fits?
+ A more specific route for .64/27
- A defective port on the switch :: This would affect one device, not a range aligned to 32.
- A full MAC table in the switch :: It would affect all of them.
- A failure of the name service :: Addresses work without names.
= A contiguous, aligned range points to an overlap.
? Why may static routes overlap?
- Routers do not check any addresses :: They do so at their interfaces.
- Only the first route in the list counts :: The longest prefix counts.
+ The more specific one is meant to win
- They may not, it is an error :: It is permitted and often useful.
= Longest prefix match makes exceptions possible.

== migration | Changing a live subnet | 12
@goals
- Plan the change of a prefix without isolating hosts
- Order the steps correctly
- Prepare the way back
@terms
- Maintenance window: agreed time for changes
- Rollback: a prepared return to the previous state
- Lease time: time until clients ask for new settings again
@theory
### Enlarging: /24 becomes /23
10.7.0.0/24 is full and is to become 10.7.0.0/23. Requirement: 10.7.1.0/24 is free, and the /24 lies at the *even* beginning. From 10.7.1.0/24 you could not simply enlarge upwards: 10.7.1.0/23 does not exist, the block begins at 10.7.0.0.

The order:

1. **Router** to /23. From now on it considers both halves local. Old hosts still work, since their gateway and neighbours have not moved.
2. **DHCP**: distribute the new mask, but keep the pool in the old half for now.
3. Wait until all clients have the new mask (one lease period), and change static devices.
4. Only then extend the **pool** to 10.7.1.x.

If you extend the pool first, new clients with .1.x meet old servers with /24. These consider them remote and send their replies to the router.
### Reducing: /24 becomes /25
More delicate, since hosts in the part being removed must first get other addresses. First move them, *then* shorten the mask: hosts first, router last. Exactly the reverse order.
### The way back
Before every step: save the configuration, write down how you recognise success, and when you go back. “If not all three test hosts answer by 10:30 p.m., we return to the old state.” Decide this in the daytime, not at 11 p.m.
@example Friday, four o’clock
An administrator enlarges a subnet “quickly” and changes only the DHCP pool. New laptops receive 10.7.1.x with /23 and reach the Internet. But not the old file server with its static /24 mask: it sends its replies to the gateway, and the firewall there discards them as unexpected. On Monday half of the staff cannot work. The server had been missing from the list of static devices.
@check
? /24 → /23: what do you change first?
- The DHCP pool :: Then new clients would meet devices that do not know the larger subnet.
+ The router
- The printers :: They follow with the other static devices.
- The DNS server :: The names do not change.
= The router must understand the new range before anyone uses it.
? 10.7.1.0/24 is full. Can it be enlarged to 10.7.1.0/23?
- Yes, that is always possible :: Only if the block begins there.
- Yes, as long as DHCP is running :: DHCP does not move any boundaries.
- No, a /23 is not a valid prefix :: It is a common one.
+ No, a /23 begins at 10.7.0.0
= A /23 begins at an even number in the third octet.
? Which order applies when making a subnet *smaller*?
+ First move the hosts, then shorten the mask
- First shorten the mask, then move the hosts :: They would be cut off in between.
- Do everything at exactly the same time :: Nobody can do that with 200 devices.
- Change only the DNS, the rest follows :: Names do not change any masks.
= Otherwise the hosts would be cut off before they get a new address.

== challenge | Challenge: three wrong prefixes | 20
@lab prefix-hunt

%% subnetting-mastery | Speed and Exam Practice | Fluency under time pressure.
== shortcuts | Mental shortcuts | 12
@goals
- Use reference points instead of full calculations
- Check every result in one look
- Choose the fastest method for a task
@terms
- Reference point: a known multiple from which you count on
- Plausibility check: a quick test whether a result can be right
@theory
### Seven numbers
Keep only this row in your head:

`128 · 192 · 224 · 240 · 248 · 252 · 254`

These are the mask values for 1 to 7 bits, and 256 minus each value is the block size: `128 · 64 · 32 · 16 · 8 · 4 · 2`. Everything else follows.
### Shortcuts
- **Start at 128 or 192**, if the number is above them. Both are multiples of 64, 32, 16, 8 and 4.
- **Halving**: a /25 has 128 addresses, each further step halves. /28 → 128, 64, 32, **16**.
- **/24 as an anchor**: /24 = 256. One step shorter doubles: /23 = 512, /22 = 1024, /21 = 2048.
- **Same subnet?** Do not calculate both networks. Calculate the network and the next network of the *first* address and look whether the second lies in between.
- **Summaries**: number of /24 networks → the exponent is what you subtract from 24.
### One look is enough
A finished answer must satisfy these rules:

| | Must be |
|---|---|
| Network address | even (up to /31), a multiple of the block size |
| First host | odd |
| Last host | even |
| Broadcast | odd |

If your broadcast is an even number, you have miscalculated. This check costs one second and finds most careless mistakes.
### Practise with a goal
::drill kind=mixed min=20 max=30 n=15 | First correct, then fast. Repeat until fewer than two of fifteen answers are wrong.
@example Two candidates
Two candidates sit the same exam. The first calculates everything in binary, is always right and does not finish. The second uses block sizes, finishes ten minutes early and uses the time to check every broadcast for odd numbers. She finds two careless mistakes. The knowledge of both is the same; the method decides.
@check
? Your result: broadcast 10.4.7.94. What do you notice?
- Nothing, as it is plausible :: Look at the last bit.
- 94 is too large for an octet :: 255 is the limit.
+ It is even, so it is wrong
- It would have to end in 255 :: Only if the prefix is /24 or shorter.
= All host bits 1 → the last bit is 1.
?input 1024 addresses correspond to which prefix?
+ /22
= /24 = 256, doubled twice.
? What is the quickest way to check whether 10.1.1.70 and 10.1.1.100 are in the same /27?
- Convert both of them into binary completely :: This is right, but slow.
+ .70 lies in 64–95, 100 does not
- Send a ping to both of them and compare :: It says nothing about the boundary.
- Add the two numbers and divide by 32 :: The sum has no meaning.
= One block is enough for the comparison.

== exam-wordings | Reading exam questions | 12
@goals
- Translate a text into a calculation
- Recognise superfluous information and traps
- Use elimination for multiple choice
@terms
- Distractor: a wrong answer that arises from a typical mistake
- Elimination: ruling out impossible answers
@theory
### What is really being asked?
| Wording | Meaning |
|---|---|
| “needs 50 hosts per subnet” | hosts given → h = 6 → /26 |
| “needs 12 subnets” | networks given → s = 4 |
| “most efficient mask” | the *smallest* sufficient size |
| “which address can be assigned to a host” | neither network nor broadcast |
| “valid host range” | first to last host |
| “supports 500 hosts, now and in future” | growth is already included, do not add more |

Underline two things: the *given number* and the *thing sought*. Company names, cable types and numbers of floors are decoration.
### The usual traps
- **The gateway**: “62 PCs and the router interface” = 63 → /25.
- **Boundary cases**: 30, 62, 126, 254 hosts just fit; 31, 63, 127, 255 no longer.
- **Network address as an option**: .64 with /27 looks harmless, but is no host.
- **.0 and .255 in the middle** of a large subnet *are* hosts: 10.1.1.255/22 is valid.
- **Wildcard instead of mask** when the question is about an access list.
### Eliminate
Question: “Which host address belongs to 172.16.64.0/19?” Options: 172.16.96.1, 172.16.95.255, 172.16.90.7, 172.16.63.254. Block size 32 → 64 to 95. 96.1 and 63.254 lie outside, 95.255 is the broadcast. What remains is 172.16.90.7. You did not have to calculate the answer, only cross out the wrong ones.
@example Reading beats calculating
“A company with 3 floors and Cat 6 cabling uses 10.0.0.0/8 and requires at least 1000 subnets with as many hosts as possible.” A trainee starts with the floors. What is given: 1000 subnets → s = 10 (1024) → /18. “As many hosts as possible” means no longer prefix than necessary. Everything else was decoration.
@check
?input “62 PCs and the router interface”: smallest prefix?
+ /25
= 63 addresses exceed the 62 of a /26.
? Which address can be assigned to a host?
- 10.1.3.255/22 :: This is the broadcast address.
- 10.1.0.0/22 :: This is the network address.
- 192.168.1.64/27 :: This is a network address as well.
+ 10.1.1.255/22
= The block runs from 10.1.0.0 to 10.1.3.255.
?input 10.0.0.0/8, at least 1000 subnets, as many hosts as possible. Which prefix?
+ /18
= 2¹⁰ = 1024 subnets, 8 + 10.

== typical-mistakes | Learning from wrong answers | 15
@goals
- Recognise from a wrong answer which step went wrong
- Train on three levels, and move up at the right time
- Check your own results with a second method
@terms
- Error pattern: the same mistake that appears in several tasks
- Mixed practice: tasks of different kinds in random order
@theory
### Every wrong answer has an address
Take 172.16.77.5/20. The broadcast address is 172.16.79.255. These wrong answers are the most common, and each tells you exactly what happened:

| Answer | What happened | Remedy |
|---|---|---|
| 172.16.79.0 | Last octet not filled | Broadcast: everything behind the octet is 255 |
| 172.16.80.0 | That is the next network | Go back by one address |
| 172.16.95.255 | Block size 32 in place of 16 | /20: 24 − 20 = 4 bits → 16 |
| 172.16.79.254 | That is the last host | Order: network, hosts, broadcast |
| 172.16.64.0 | Network instead of broadcast | Read the question once more |

“Wrong” is not a diagnosis. “Filled wrongly, three times in ten tasks” is one, and it can be repaired in five minutes.

::wronganswer level=1 | Give a wrong answer on purpose, for example the next network, and see whether the tool finds out what you did. Then solve ten tasks seriously.
### When to move up
Three levels, and one rule for each change:

1. **Fourth octet** (/25 to /28). Move up when nine of ten are right at the first attempt. Time plays no role yet.
2. **Third octet** (/18 to /23). Here the filling of the last octet is new. Move up again at nine of ten.
3. **Everything mixed.** Only now does the clock count: 20 seconds on average.

If you practise only one kind, you always know which method is needed. In an exam and at work nobody tells you. That is why **mixed** practice feels harder and brings more.

Short and often is better than long and rare: ten tasks a day for two weeks beat 140 tasks on one Sunday.
### The second method
In a real network a wrong mask cuts people off. So never rely on one calculation:

1. Calculate with the **block size**.
2. Look: network even, broadcast odd, the address in between?
3. Let the **computer** check it, for example Python:

```
>>> import ipaddress
>>> n = ipaddress.ip_interface('172.16.77.5/20').network
>>> print(n, n.broadcast_address)
172.16.64.0/20 172.16.79.255
```

The reverse is just as important: a calculator also accepts a mistyped prefix and gives a perfect answer to the wrong question. Whoever can estimate the result in the head notices it.
@example Three times the same mistake
Leyla solves 20 tasks and has 6 wrong. She wants to repeat the whole chapter. Instead her colleague asks to see the six answers: five of them are exactly one block too high. She always counts up to the first multiple *above* the address. One sentence on a note, “the largest multiple that is not above it”, and of the next 20 tasks, 19 are right.
@check
? Asked for: the network address of 10.0.0.77/28. Answer given: 10.0.0.80. What happened?
- The block size was doubled :: With 32 the result would be .64.
+ One block too far
- The broadcast address was given :: That would be .79.
- The last octet was not filled :: It is the decisive octet itself here.
= The largest multiple of 16 that is not above 77 is 64.
? Asked for: the broadcast address of 10.5.33.9/22. Answer given: 10.5.35.0. Which step is missing?
- Finding the decisive octet :: The third octet is right.
- Finding the block size :: 32 to 35 is correct.
- Subtracting the gateway :: It has nothing to do with the broadcast address.
+ Filling up with 255
= Everything behind the decisive octet is 255 in the broadcast address: 10.5.35.255.
? Why is mixed practice better preparation than twenty tasks of the same kind?
+ You have to choose the method yourself
- The numbers in it are smaller and easier :: They are just as large.
- You need not know the powers of two for it :: You need them all the more.
- It always takes less time than the other kind :: At first it even takes longer.
= In the exam nobody writes above the question which method to use.
@practice Level 2 and the block ruler | wronganswer level=2
Solve tasks on level 2 until nine of ten are right at the first attempt. Then answer without the tool.
?input Broadcast address of 10.5.33.9/22?
+ 10.5.35.255
= Block size 4: 32, 36. One address before 10.5.36.0.
?input Last usable host of 10.99.150.1/19?
+ 10.99.159.254
= Block size 32: 128, 160. Broadcast 10.99.159.255, minus one.

== challenge | Challenge: final drill | 14
@text
First do the drill with 20 generated tasks. Your target: at least 18 correct, under 20 seconds on average. Then solve these exam questions.
@tool drill kind=mixed min=17 max=30 n=20
@quiz
?input Smallest subnet for 500 hosts, as a prefix?
+ /23
= 510 usable addresses.
?input Which network contains 192.168.111.88/29? Give the network address.
+ 192.168.111.88
= 88 is itself a multiple of 8: this is the network address.
? Which address is a valid host in 172.16.64.0/19?
- 172.16.95.255 :: This is the broadcast address.
- 172.16.96.1 :: This is already the next block.
+ 172.16.90.7
- 172.16.64.0 :: This is the network address.
= Range 172.16.64.1 to 172.16.95.254.
?input Exact summary of 10.9.8.0/24, 10.9.9.0/24, 10.9.10.0/24 and 10.9.11.0/24?
+ 10.9.8.0/22
= Four networks, 8 is a multiple of 4.
?input Wildcard mask for /29?
+ 0.0.0.7
= Block size 8 − 1.
?input A /24 is to give 16 equal subnets. How many usable hosts are in each?
+ 14
= /28: 2⁴ − 2.

%% exam | Subnetting: final assessment
?input Network address of 192.168.14.219/26?
+ 192.168.14.192
= Block size 64.
?input Broadcast address of 172.19.202.4/21?
+ 172.19.207.255
= Block size 8: 200, 208.
?input Usable hosts in a /22?
+ 1022
= 2¹⁰ − 2.
?input Smallest subnet for 254 PCs plus a gateway, as a prefix?
+ /23
= 255 addresses exceed the 254 of a /24.
?input How many /28 networks fit into a /22?
+ 64
= 2⁶.
? In which order do you allocate VLSM subnets?
+ Largest first
- Smallest first :: Large ones would find no aligned place.
- By the name :: The name has no size.
- At random :: This leaves gaps.
= So every subnet is aligned without gaps.
? Which two networks overlap?
- 10.1.4.0/22 and 10.1.8.0/24 :: The first ends at 10.1.7.255.
+ 10.1.0.0/22 and 10.1.3.0/24
- 192.168.1.0/25 and 192.168.1.128/25 :: These are two halves.
- 172.16.0.0/16 and 172.17.0.0/16 :: They are neighbours.
= 10.1.0.0/22 reaches up to 10.1.3.255.
?input Exact summary of 10.50.24.0/24 to 10.50.31.0/24?
+ 10.50.24.0/21
= 8 networks, 24 is a multiple of 8.
? Which wildcard matches exactly 10.6.32.0/20?
- 0.0.31.255 :: This is a /19.
- 255.255.240.0 :: This is the subnet mask.
- 0.0.16.255 :: One less is needed: block size − 1.
+ 0.0.15.255
= Block size 16 − 1.
? What does the match 10.0.30.0 0.255.0.255 cover?
- Only the network 10.0.30.0/24 :: The second octet is free, too.
- The whole network 10.0.0.0/8 :: The third octet must be 30.
+ 10.x.30.y for any x and y
- Nothing, because of the gaps :: Gaps are permitted here.
= The second and fourth octet are free.
? PC-B uses /25 instead of /24. Which hosts does it consider remote?
+ Those in the other half
- All the hosts of the /24 :: Its own half remains local.
- None of the hosts at all :: Its view has become smaller.
- Only the gateway itself :: This depends on where it is.
= Its view covers only its own half.
? What protects against a loop when a summary covers networks that do not exist?
- A longer cable to headquarters :: Loops are a matter of routes.
+ A null route on this router
- A shorter prefix for the summary :: It would cover even more.
- Proxy ARP on all the interfaces :: It is about neighbours, not routes.
= Packets are discarded instead of going back via the default route.
? /24 is to become /23. What comes last?
- Changing the mask of the router :: This comes first.
- Saving the configuration :: This is done before every step.
+ Extending the DHCP pool
- Checking the neighbouring block :: Without it you may not even begin.
= Only when all devices know the larger subnet.
? Which is a valid reason for a further subnet?
- The devices are of another colour :: The network does not see any colour.
- Too many addresses are left over :: This is no reason for a boundary.
- The switch still has free ports :: A port is not a zone.
+ Different rules for access
= Protection needs define zones.
?input Last usable host of 10.200.0.0/14?
+ 10.203.255.254
= Block size 4 in the second octet: 200 to 203.

? A subnet is enlarged from 10.4.0.0/25 to /24. Whom do you have to look for first?
- All devices with an even address :: Parity plays no role.
- The users of 10.4.1.0/24 :: This block is not touched.
+ Whoever uses 10.4.0.128/25
- Nobody, the other half is always free :: This is exactly the assumption that causes overlaps.
= The enlarged subnet swallows the other half. If somebody lives there, both become unreachable for each other.
? Asked for the broadcast address of 10.3.50.1/20, somebody answers 10.3.48.255. What was forgotten?
+ Going to the end of the block
- Filling the last octet with 255 :: This was done.
- Finding the network address :: 48 is the correct beginning.
- Subtracting the address of the gateway :: It plays no role here.
= Block size 16: 48 to 63. The broadcast address is 10.3.63.255.
?input 40 cameras today, 80 in two years, plus a gateway. Smallest prefix that lasts?
+ /25
= 81 addresses do not fit into 62, but into 126.
