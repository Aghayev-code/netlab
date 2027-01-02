%% two-networks | Wireshark: the same packet before and after the router | 25 | wireshark | two-networks
Two captures, one on each side of a router, have been merged into one file. So you see every packet twice. And something circles.
@steps
1. Open the file. Packets 1 and 2 are the same ping. Compare IP addresses, TTL and MAC addresses.
2. Make a table: what remains, what changes?
3. Do the same with the replies 3 and 4.
4. Look at packets 13 to 19: same content, same direction. Watch the TTL.
5. Look at packet 20. Who sends it, and to whom?
6. Add a column for the TTL (`ip.ttl`): right-click the field and choose **Apply as Column**.
@plain A router gives the packet a new outer envelope for the next stage. The letter inside keeps sender and receiver. || On a journey with changes you take a new train each time, but your destination on the ticket stays the same.
@quiz
? What does the router change in every packet it forwards?
+ Both MAC addresses and the TTL
- Both IP addresses :: They stay unless NAT is used.
- The ICMP content
- Only the source port
= New stage, new layer 2 header. TTL minus one.
?input Which address reports that the packet to 10.9.9.9 has died?
+ 10.0.0.2
= Packet 20, “Time-to-live exceeded”.
? What is the cause of packets 13 to 19?
+ A routing loop: two routers point to each other for this destination
- The PC sent seven pings :: The sequence number is the same in all.
- A broken cable
- A switching loop
= Often a default route on one side and a missing network on the other.
? What would happen without TTL?
+ The packet would circle for ever
- The router would answer more quickly
- The PC would receive the reply
- Nothing would change
= TTL is the emergency brake of the Internet.

%% two-ways | Wireshark: in by one door, out by another | 25 | wireshark | two-ways
Recorded at the cable of the server 10.9.0.5. The client 10.1.0.10 reports: “Ping works, but the page does not open.”
@steps
1. Open the file and filter for `icmp`. Does every request have a reply?
2. Open packet 1, *Ethernet II*, and note the source MAC address. It belongs to the router that brought the request.
3. Open packet 2 and note the destination MAC address. Is it the same router?
4. Filter for `tcp.port == 51600`. Put into words what the client does and what the server does.
5. Filter for `tcp.port == 51700`. This is a client from another network. Compare the MAC addresses in both directions.
6. Draw both routers, both firewalls and the server on paper, with an arrow for each direction.
@plain The MAC addresses tell you through which door a packet came and through which one it left. || The guest book of a hotel with two entrances: you see who came in at the front and left at the back.
@quiz
?input From which MAC address do the packets of 10.1.0.10 come?
+ 02:00:5e:00:01:01
= This is router 1, not the client. The client is in another network.
?input To which MAC address does the server send its answers?
+ 02:00:5e:00:02:01
= This is router 2, the default gateway of the server.
?input How often does the client send its SYN for port 51600?
+ 4
= It repeats it because no answer arrives. The server answers each time.
? Why does the ping work nevertheless?
- Ping takes the same way in both directions :: The MAC addresses show the opposite.
+ This firewall lets ping replies through without a known session
- Ping has a higher priority than web pages :: Priority does not decide about permission.
- The client answers the ping itself :: The replies come from 10.9.0.5.
= Here the firewall on the way back permits ICMP in general. With TCP it demands a known connection. Other firewalls, Linux among them, would drop the ping reply as well.
? Why has the client with port 51700 no problem?
- It uses a newer version of TCP than the other :: Both packets look alike.
- It is in the same network as the server :: It has TTL 125, so three routers are in between.
- Its SYN is bigger and passes more easily :: The size is the same.
+ Both directions use router 2
= Its requests arrive from the router to which the server answers.
? Which repair gets to the root of the problem?
+ Lead both directions through the same firewall
- Permit all TCP packets with ACK on firewall 2 :: This tears a hole into it.
- Increase the waiting time of the client :: It would only wait longer.
- Give the server a faster network card :: It has already answered within 0.1 ms.
= With routes, with a shared gateway address, or with a firewall pair that shares its state.

%% linux-namespaces | Linux: two routers out of nothing | 40 | linux
You need a Linux system with administrator rights (`sudo -i`), for example a virtual machine. Everything happens in memory: after a restart nothing of it is left.
@steps
1. Four worlds: `for n in pc r1 r2 srv; do ip netns add $n; done`
2. Three cables: `ip link add eth0 netns pc type veth peer name lan netns r1`, `ip link add wan netns r1 type veth peer name wan netns r2`, `ip link add lan netns r2 type veth peer name eth0 netns srv`
3. Addresses: `ip -n pc addr add 10.1.0.10/24 dev eth0`, `ip -n r1 addr add 10.1.0.1/24 dev lan`, `ip -n r1 addr add 10.0.12.1/30 dev wan`, `ip -n r2 addr add 10.0.12.2/30 dev wan`, `ip -n r2 addr add 10.9.0.1/24 dev lan`, `ip -n srv addr add 10.9.0.5/24 dev eth0`
4. Switch on: `ip -n pc link set eth0 up`, and in the same way `lan` and `wan` in r1 and r2, and `eth0` in srv.
5. Gateways of the hosts: `ip -n pc route add default via 10.1.0.1`, `ip -n srv route add default via 10.9.0.1`
6. Turn on routing in r1 and r2: `ip netns exec r1 sysctl -w net.ipv4.ip_forward=1`, the same with r2. Now `ip netns exec pc ping -c 2 10.9.0.5`. Who answers, and what?
7. The way there: `ip -n r1 route add 10.9.0.0/24 via 10.0.12.2`. Ping again. What has changed?
8. The way back: `ip -n r2 route add 10.1.0.0/24 via 10.0.12.1`. Ping again and look at the TTL.
9. Play with it: `ip -n r1 route get 10.9.0.5`, a black hole with `ip -n r1 route add blackhole 10.5.5.0/24`, or `ip -n r1 link set wan down`, then `up`, and then look at the table of r1.
10. Tidy up: `for n in pc r1 r2 srv; do ip netns del $n; done`
@plain Every namespace believes that it is a computer of its own. So one laptop becomes a network with two routers, on which you may break everything. || In a flight simulator you may crash as often as you like, and the next morning all the aircraft are still there.
@proof The output of the three pings from steps 6, 7 and 8.
* Without a route, r1 answers ~~ ^From 10\.1\.0\.1 icmp_seq=\d+ Destination Net Unreachable
* Without a way back, nobody answers ~~ transmitted, 0 received, 100% packet loss
* With both routes the server answers ~~ bytes from 10\.9\.0\.5: icmp_seq=\d+ ttl=62
@quiz
? What does the PC see in step 6?
- Nothing at all, each ping runs into a timeout :: That only comes in step 7.
- Replies from the server with TTL 64 :: The server has not received anything yet.
+ “Net Unreachable” from 10.1.0.1
- “Net Unreachable” from 10.0.12.2 :: The packet does not get as far as r2.
= r1 has no route to the server and says so.
? In step 7 the message becomes silence. Is this a step back?
+ No, the request now reaches the server
- Yes, the route on r1 has the wrong next hop :: 10.0.12.2 is exactly the neighbour.
- Yes, the server has switched itself off :: It answers, but r2 does not know 10.1.0.0/24.
- No, r1 is only waiting for the ARP answer :: This would take a second, not for ever.
= Only the way back is missing. Watch it with `ip netns exec srv tcpdump -ni eth0 icmp`.
? Which TTL does the reply have in step 8, if the server starts with 64?
- 64, since everything runs on one computer :: The namespaces behave like real routers.
- 63, since r1 and the PC are neighbours :: r2 has counted down as well.
- 60, one for each namespace :: Hosts do not count down.
+ 62, two routers lie in between
= 64 − 2.
? What do you find after `wan` has been switched off and on again?
- The table of r1 is the same as before :: Only the connected network has returned.
+ The route to the server is missing on r1
- The address of `wan` has been deleted :: IPv4 addresses stay on the interface.
- The route now has a worse metric :: It no longer exists.
= Linux does not remember routes that were entered by hand.

%% traceroute-real | Command line: trace a real path | 20 | terminal
@steps
1. Show your own routing table: `route print -4` on Windows, `ip route` on Linux, `netstat -rn -f inet` on macOS. Find the default route.
2. Trace a path without name lookup: `tracert -d example.com` on Windows, `traceroute -n example.com` elsewhere.
3. Compare the first hop with your default gateway.
4. Mark the point where private addresses end and public ones begin.
5. Find a hop that shows only stars although later hops answer.
6. Repeat in an hour. Has the path changed?
@plain traceroute sends packets that expire after 1, 2, 3 … stations. Each station that throws one away introduces itself. || You send postcards with the note “return after the first, second, third post office”. From the stamps on them you learn the route.
@proof The routing table from step 1 and the path from step 2. You may replace your public address.
* The default route ~~ (^0\.0\.0\.0 0\.0\.0\.0 |^default )
* The first hop is private ~~ ^1 .*\b(10|192\.168|172\.(1[6-9]|2\d|3[01])|100)\.\d+\.\d+
* A path of at least four hops ~~ ^4 (\*|<?\d)
@quiz
? Hop 4 shows * * *, hops 5 to 9 answer normally. What does that mean?
+ Router 4 forwards but does not report expired packets, or limits such reports
- The path is broken at hop 4 :: Then nothing would come after it.
- Your computer lost the packets
- Hop 4 is a switch
= Judge by the last hops, not by a gap.
? Hop 3 shows 80 ms, all later hops 15 ms. Is hop 3 a problem?
+ No, it only answers slowly; forwarded packets are not delayed
- Yes, it slows down everything behind it
- Yes, the line there is overloaded
- The times were added up wrongly
= A delay is real only if it remains in all later hops.
? What is the first hop on a home line?
+ Your own router
- The DNS server
- The target
- The provider’s exchange
= This is your default gateway.

%% packet-tracer-static-routes | Packet Tracer: three routers, static routes | 40 | packettracer
@steps
1. Place three **2911** routers and two PCs in a row: PC1 – R1 – R2 – R3 – PC2. Cable them as in the table, PC1 to g0/0 of R1 and PC2 to g0/0 of R3.

| Device | Interface | Address | Leads to |
| --- | --- | --- | --- |
| R1 | g0/0 | `10.0.1.1/24` | PC1 |
| R1 | g0/1 | `10.0.12.1/30` | R2 |
| R2 | g0/0 | `10.0.12.2/30` | R1 |
| R2 | g0/1 | `10.0.23.1/30` | R3 |
| R3 | g0/1 | `10.0.23.2/30` | R2 |
| R3 | g0/0 | `10.0.3.1/24` | PC2 |
| PC1 | – | `10.0.1.10/24` | gateway `10.0.1.1` |
| PC2 | – | `10.0.3.10/24` | gateway `10.0.3.1` |

2. Configure all six interfaces. For the first one: `enable`, `configure terminal`, `hostname R1`, `interface g0/0`, `ip address 10.0.1.1 255.255.255.0`, `no shutdown`. A /30 has the mask `255.255.255.252`. Afterwards `show ip interface brief` must say *up* twice in every line with an address.
3. R1: `ip route 10.0.3.0 255.255.255.0 10.0.12.2`. R2: the same destination via `10.0.23.2`.
4. Ping from PC to PC. It fails. Use simulation mode to see where the reply ends.
5. Add the routes back: on R3 `ip route 10.0.1.0 255.255.255.0 10.0.23.1`, on R2 the same destination via `10.0.12.1`. Now the ping works; the very first one may still be lost to ARP.
6. On R1 remove the route by putting `no` in front of it, and enter a default route: `ip route 0.0.0.0 0.0.0.0 10.0.12.2`.
7. Read `show ip route` on R1 and find the marks C, L, S and S*.
@plain Every router knows only the next step. And the way back must be known too. || You ask your way through a town, and everyone tells you only the next corner. You also need someone who can tell you how to get home.
@proof `show ip route` of R1 after step 6 and of R2, and a successful ping from PC1 to PC2.
* R1 has a default route ~~ ^S\* 0\.0\.0\.0/0 \[1/0\] via 10\.0\.12\.2
* R2 knows the way back ~~ ^S 10\.0\.1\.0(/24)? \[1/0\] via 10\.0\.12\.1
* PC2 answers ~~ ^Reply from 10\.0\.3\.\d+: bytes=32
@compare
The PCs have `10.0.1.10` with gateway `10.0.1.1`, and `10.0.3.10` with gateway `10.0.3.1`. In step 6, the default route replaces the route of R1.
```
hostname R1
interface g0/0
 ip address 10.0.1.1 255.255.255.0
 no shutdown
interface g0/1
 ip address 10.0.12.1 255.255.255.252
 no shutdown
ip route 10.0.3.0 255.255.255.0 10.0.12.2

hostname R2
interface g0/0
 ip address 10.0.12.2 255.255.255.252
 no shutdown
interface g0/1
 ip address 10.0.23.1 255.255.255.252
 no shutdown
ip route 10.0.3.0 255.255.255.0 10.0.23.2
ip route 10.0.1.0 255.255.255.0 10.0.12.1

hostname R3
interface g0/0
 ip address 10.0.3.1 255.255.255.0
 no shutdown
interface g0/1
 ip address 10.0.23.2 255.255.255.252
 no shutdown
ip route 10.0.1.0 255.255.255.0 10.0.23.1
```
@quiz
? Why did the first ping fail although the request reached the target?
+ There was no route for the reply
- The PC ignores pings from other networks
- R1 has no route to the target :: The request arrived, so the outward way is complete.
- The TTL was too small
= Every connection needs both directions.
?match What do the marks in show ip route mean?
+ C -> Directly connected network
+ L -> The router’s own address, /32
+ S -> Static route
+ S* -> Static default route
= The letter tells you where the knowledge comes from.
? R1 has a route to 10.0.3.0/24 and a default route. Which one does a packet to 10.0.3.9 take?
+ The /24, because the longest match wins
- The default route, because it is newer
- Both alternately
- The one with the lower administrative distance :: The distance decides only between routes to the same prefix.
= The more precise entry always wins.
