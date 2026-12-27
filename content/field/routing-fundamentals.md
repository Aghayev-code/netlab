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

%% traceroute-real | Command line: trace a real path | 20 | terminal
@steps
1. Show your own routing table: `route print -4` on Windows, `ip route` on Linux, `netstat -rn -f inet` on macOS. Find the default route.
2. Trace a path without name lookup: `tracert -d example.com` on Windows, `traceroute -n example.com` elsewhere.
3. Compare the first hop with your default gateway.
4. Mark the point where private addresses end and public ones begin.
5. Find a hop that shows only stars although later hops answer.
6. Repeat in an hour. Has the path changed?
@plain traceroute sends packets that expire after 1, 2, 3 … stations. Each station that throws one away introduces itself. || You send postcards with the note “return after the first, second, third post office”. From the stamps on them you learn the route.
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
1. Three 2911 routers in a row, a PC on the first and on the last. Networks: `10.0.1.0/24`, link `10.0.12.0/30`, link `10.0.23.0/30`, `10.0.3.0/24`.
2. Configure all interfaces and switch them on.
3. R1: `ip route 10.0.3.0 255.255.255.0 10.0.12.2`. R2: the same destination via R3.
4. Ping from PC to PC. It fails. Use simulation mode to see where the reply ends.
5. Add the routes back: R3 to `10.0.1.0/24`, and R2 as well.
6. On R1 replace the route by a default route: `ip route 0.0.0.0 0.0.0.0 10.0.12.2`.
7. Read `show ip route` on R1 and find the marks C, L, S and S*.
@plain Every router knows only the next step. And the way back must be known too. || You ask your way through a town, and everyone tells you only the next corner. You also need someone who can tell you how to get home.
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
