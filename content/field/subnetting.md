%% wrong-mask | Wireshark: find the PC with the wrong mask | 25 | wireshark | wrong-mask
The network is 192.168.50.64/26, its gateway is 192.168.50.65. One of two PCs cannot reach the server 192.168.50.140. Nobody has access to the PCs, only this capture exists.
@steps
1. Calculate first: which addresses belong to 192.168.50.64/26? Is .140 one of them?
2. Filter for `arp`. For whom does each PC ask?
3. Select a ping from 192.168.50.70 to .140 and look at the destination MAC address. Whose is it?
4. Compare this with what 192.168.50.71 does for the same destination.
5. Look at the last two packets. To which broadcast address does each PC send?
6. Write one sentence to the support: which PC, which setting, which correct value.
@plain A host asks by ARP only for those it regards as neighbours. So its questions reveal its mask. || Someone who shouts for a person across the garden fence believes that they live next door. If they live in another town, nobody will answer.
@quiz
?input Which PC has the wrong mask? Give its address.
+ 192.168.50.71
= It asks for .140 directly, although this address is in another subnet.
?input To which broadcast address does the correctly configured PC send?
+ 192.168.50.127
= The last address of 192.168.50.64/26.
? Which mask fits the behaviour of the faulty PC?
+ 255.255.255.0
- 255.255.255.192 :: Then it would use the gateway for .140.
- 255.255.255.240
- 255.255.255.128 :: Then .140 would be foreign for .71.
= It sends to .255 and regards .140 as a neighbour: /24.
? Why does the faulty PC still reach the gateway?
+ The gateway lies inside both the wrong and the right network
- The gateway corrects the mask
- Gateways need no mask
- ARP ignores the switch
= That is why such mistakes are discovered late.

%% python-subnets | Python: let the computer check your subnetting | 25 | python
The `ipaddress` module is part of Python. Calculate by hand first, then check.
@steps
1. Start Python with `python` or `python3`. Type `import ipaddress`.
2. Take a network: `n = ipaddress.ip_network('10.20.0.0/16')`.
3. Divide it: `s = list(n.subnets(new_prefix=20))`, then `len(s)` and `s[4]`. Counting starts at 0, so this is the fifth.
4. Find the right subnet for an address: `[x for x in s if ipaddress.ip_address('10.20.77.5') in x]`.
5. Read its limits: `s[4].broadcast_address` and `s[4].num_addresses - 2`.
6. Summarise: `list(ipaddress.collapse_addresses(ipaddress.ip_network(f'10.1.{i}.0/24') for i in range(8, 12)))`.
7. Change `range(8, 12)` to `range(9, 13)` and explain the result.
@plain You give the rule, and the computer does the counting. But you must know whether the result can be right. || A pocket calculator at the market: helpful, but you still notice when three apples cost 300.
@proof Your whole Python session, steps 3 to 7.
* The right subnet ~~ IPv4Network\('10\.20\.64\.0/20'\)
* Its broadcast address ~~ 10\.20\.79\.255
* Four networks become one ~~ ^\[IPv4Network\('10\.1\.8\.0/22'\)\]
* One step further, they do not ~~ 10\.1\.9\.0/24.*10\.1\.10\.0/23.*10\.1\.12\.0/24
@quiz
?input How many /20 networks fit into 10.20.0.0/16?
+ 16
= Four borrowed bits: 2 to the power of 4.
?input In which /20 does 10.20.77.5 lie? Give network and prefix.
+ 10.20.64.0/20
= The block size in the third octet is 16: 64 to 79.
?input What is the broadcast address of this subnet?
+ 10.20.79.255
= The next network would begin at 10.20.80.0.
?input To which single network can 10.1.8.0/24 to 10.1.11.0/24 be summarised?
+ 10.1.8.0/22
= Four networks, starting at a multiple of four. 9 to 12 does not start at one, so several entries remain.

%% packet-tracer-vlsm | Packet Tracer: build a plan with different sizes | 40 | packettracer
Your block is 192.168.30.0/24. Office A needs 100 hosts, office B needs 50, and the two routers need a link.
@steps
1. Plan on paper, largest first. Solution to compare: A `192.168.30.0/25`, B `192.168.30.128/26`, link `192.168.30.192/30`.
2. Place two **2911** routers, two switches and two PCs. Connect the routers with each other and each router with its switch.
3. On router A, for example: `enable`, `configure terminal`, `interface g0/0`, `ip address 192.168.30.1 255.255.255.128`, `no shutdown`.
4. Give the other three interfaces their addresses. Each PC gets the second usable address and its router as gateway.
5. Add the routes: on A `ip route 192.168.30.128 255.255.255.192 192.168.30.194`, on B the one for A’s network.
6. Ping from PC to PC. Check with `show ip route`.
7. Provoke a mistake: on router A, try to give a free interface the address `192.168.30.65 255.255.255.192`.
@plain Large pieces are cut first, small ones from what remains. || You cut a cake for a children’s birthday: first the big piece for grandfather, then the small ones. The other way round, no big piece is left.
@proof On router A: `show ip route` and the message from step 7. From the PC in office A: the ping from step 6.
* The route to office B ~~ ^S 192\.168\.30\.128(/26)? \[1/0\] via 192\.168\.30\.194
* The PC in office B answers ~~ ^Reply from 192\.168\.30\.130: bytes=32
* The router refuses the overlap ~~ overlaps with GigabitEthernet0/0
@compare
The PC in office A has `192.168.30.2` with gateway `192.168.30.1`, the one in office B `192.168.30.130` with gateway `192.168.30.129`.
```
hostname A
interface g0/0
 ip address 192.168.30.1 255.255.255.128
 no shutdown
interface g0/1
 ip address 192.168.30.193 255.255.255.252
 no shutdown
ip route 192.168.30.128 255.255.255.192 192.168.30.194

hostname B
interface g0/0
 ip address 192.168.30.129 255.255.255.192
 no shutdown
interface g0/1
 ip address 192.168.30.194 255.255.255.252
 no shutdown
ip route 192.168.30.0 255.255.255.128 192.168.30.193
```
@quiz
?input Which mask does the interface towards office B need? Write it in decimal.
+ 255.255.255.192
= /26 gives 62 usable addresses.
? What does router A say to the address in step 7?
+ It refuses, because the network overlaps with another interface
- It accepts it, since the address is free
- It changes the mask of the first interface
- It restarts
= 192.168.30.64/26 lies inside 192.168.30.0/25. A router needs clear borders.
? The ping from PC A to PC B fails after step 4, although all interfaces are up. What is missing?
+ The routes to the network of the other office
- A crossover cable for the switch
- A larger block for the link
- A DNS server
= Each router knows only its connected networks at first.


%% my-own-subnet | Command line: the subnet you are sitting in | 20 | terminal
You calculate the network of your own computer by hand, predict for four addresses whether they are local, and let the system confirm it.
@steps
1. Read your address and mask: `ipconfig` on Windows, `ip -4 addr` on Linux, `ifconfig` on macOS. Write down address and prefix.
2. On paper, with the block size: network address, broadcast address, number of usable hosts.
3. On Linux, `ip -4 addr` shows your broadcast address after `brd`. Does it match? On Windows, `route print -4` lists it in the first column.
4. Choose four addresses: your gateway, the last usable host of your subnet, the first address *behind* your subnet, and 1.1.1.1. Predict for each: local or via the gateway?
5. Ask the system. Linux: `ip route get 1.1.1.1`. With `via`, the packet goes to the gateway; without it, directly. Windows, in PowerShell: `(Find-NetRoute -RemoteIPAddress 1.1.1.1).NextHop`. The result `0.0.0.0` means directly.
6. Repeat for the other three addresses. Nothing is sent; the system only tells you its decision.
@plain You work out where the fence of your own garden runs, and then ask the neighbour whether it is true. || From the kitchen window you can count the house numbers that belong to your street.
@proof The questions to the system from steps 5 and 6, with commands and answers.
* A destination behind the gateway ~~ (^\d\S+ via \d|NextHop\n(?!0\.0\.0\.0)\d|^gateway: \d)
* A destination in your own subnet ~~ (^(10|172|192|100)\.[\d.]+ dev |NextHop\n0\.0\.0\.0|LLINFO)
@quiz
?input A PC has 192.168.178.25/24. What is the first address behind its subnet?
+ 192.168.179.0
= The subnet ends with the broadcast address 192.168.178.255.
? `ip route get 10.0.0.9` answers `10.0.0.9 dev eth0` without `via`. What does this mean?
- The address cannot be reached :: The system has found a way.
+ It lies in the own subnet
- The packet goes to the default gateway :: Then `via` and its address would be there.
- The host with this address is switched on :: Nobody has been asked.
= Without a next hop, the PC delivers directly and looks for the MAC address by ARP.
? Your prediction and the system disagree. What do you check first?
- Whether the operating system calculates wrongly :: It does the same AND a million times a day.
- Whether the cable is connected properly :: The decision does not need a cable test.
- Whether the remote address answers to pings :: It is not about reachability.
+ The prefix I have used
= Most often the mask has been read wrongly, or the PC has a second adapter.
