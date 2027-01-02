%% ospf-hello | Wireshark: why do they not become neighbours? | 25 | wireshark | ospf-hello
Three routers on one network speak OSPF. Two of them are neighbours, the third stays alone. The hello packets give the reason.
@steps
1. Open the file. Note the destination address of all packets and, in the IP header, the protocol number.
2. Open packet 1: *Open Shortest Path First › OSPF Hello Packet*. Note mask, *Hello Interval*, *Dead Interval*, *Designated Router* and the *Active Neighbor* lines.
3. Do the same with the first packet from 10.0.0.2.
4. Compare the values. Which must be equal so that two routers become neighbours?
5. Filter for `ip.src == 10.0.0.2` and measure the interval between its packets.
6. Write the command for the repair. On Cisco it is set per interface: `ip ospf hello-interval 10`.
@plain Before two routers trust each other, they compare a few settings. A single difference, and they stay strangers. || Two people arrange to phone “regularly”. One means every five minutes, the other every ten. One of them soon thinks the other has died.
@quiz
?input Which router does not become a neighbour? Give its address.
+ 10.0.0.2
= Its hello lists no neighbours.
?input Which hello interval does this router use, in seconds?
+ 5
= The others use 10. The dead interval, 20 instead of 40, differs too.
?input Which multicast address do the hellos go to?
+ 224.0.0.5
= “All OSPF routers”.
? Which difference would NOT prevent the neighbourhood?
+ Different router priorities
- Different areas
- Different hello intervals
- Different subnet masks on a shared network
= Priority only decides about the designated router.

%% packet-tracer-ospf | Packet Tracer: OSPF with a spare path | 45 | packettracer
@steps
1. Three **2911** routers in a triangle, one PC on R1 and one on R3. Configure the interfaces with `ip address` and `no shutdown`:

| Device | Interface | Address | Leads to |
| --- | --- | --- | --- |
| R1 | g0/0 | `10.0.1.1/24` | PC1 `10.0.1.10` |
| R1 | g0/1 | `10.0.12.1/30` | R2 |
| R1 | g0/2 | `10.0.13.1/30` | R3 |
| R2 | g0/1 | `10.0.12.2/30` | R1 |
| R2 | g0/2 | `10.0.23.1/30` | R3 |
| R3 | g0/0 | `10.0.3.1/24` | PC2 `10.0.3.10` |
| R3 | g0/1 | `10.0.23.2/30` | R2 |
| R3 | g0/2 | `10.0.13.2/30` | R1 |

2. On each router: `router ospf 1`, `router-id 1.1.1.1` (2.2.2.2, 3.3.3.3), then `network 10.0.0.0 0.255.255.255 area 0`. This one line covers all the addresses of the table.
3. On R1 and R3, still under `router ospf 1`: `passive-interface g0/0`, the interface towards the PC.
4. Check `show ip ospf neighbor`: two neighbours each, state FULL.
5. `show ip route ospf`: which way leads from R1 to the network at R3?
6. Start an endless ping (`ping -t`) and delete the cable R1–R3. Count losses, then look at the routing table again.
7. Connect it again and make the direct way expensive: on R1 `interface g0/2`, `ip ospf cost 100`. Look at the routing table once more.
@plain The routers draw a common map, and each works out its own shortest route on it. || A navigation app: a road is closed, and everyone gets a new route without asking anyone.
@proof On R1: `show ip ospf neighbor`, then `show ip route ospf` before and after step 7.
* Two neighbours in the state FULL ~~ ^\S+ \d+ FULL/.*\n[\s\S]*^\S+ \d+ FULL/
* The same destination with another cost ~~ ^O (10\.0\.3\.0\S*) \[110/(\d+)\][\s\S]*^O \1 \[110/(?!\2\])\d+\]
@compare
The state before step 7. In step 7, `ip ospf cost 100` is added to interface g0/2 of R1.
```
hostname R1
interface g0/0
 ip address 10.0.1.1 255.255.255.0
 no shutdown
interface g0/1
 ip address 10.0.12.1 255.255.255.252
 no shutdown
interface g0/2
 ip address 10.0.13.1 255.255.255.252
 no shutdown
router ospf 1
 router-id 1.1.1.1
 network 10.0.0.0 0.255.255.255 area 0
 passive-interface g0/0

hostname R2
interface g0/1
 ip address 10.0.12.2 255.255.255.252
 no shutdown
interface g0/2
 ip address 10.0.23.1 255.255.255.252
 no shutdown
router ospf 1
 router-id 2.2.2.2
 network 10.0.0.0 0.255.255.255 area 0

hostname R3
interface g0/0
 ip address 10.0.3.1 255.255.255.0
 no shutdown
interface g0/1
 ip address 10.0.23.2 255.255.255.252
 no shutdown
interface g0/2
 ip address 10.0.13.2 255.255.255.252
 no shutdown
router ospf 1
 router-id 3.3.3.3
 network 10.0.0.0 0.255.255.255 area 0
 passive-interface g0/0
```
@quiz
? What does the state FULL mean?
+ Both routers have the same link-state database
- The neighbour table is full
- The link is fully loaded
- One router has taken over from the other
= Only then do they calculate with the same map.
? What does a passive interface do?
+ Its network is announced, but no hellos are sent there
- The interface is switched off
- Its network is hidden :: The network is still announced.
- It receives only
= No router should be able to join from the PC network.
? After step 7 the traffic takes the detour over R2. Why?
+ The sum of the costs over R2 is now lower
- OSPF counts only the number of routers :: That is what RIP does.
- The direct cable is defective
- R2 has the higher router ID
= OSPF adds up the cost of the outgoing interfaces.

%% docker-frr | Docker: a real routing daemon in a container | 40 | docker
FRRouting is used in real networks. Two containers become two routers. The commands resemble Cisco’s.
@steps
1. Create a network: `docker network create --subnet 10.99.0.0/24 frrnet`.
2. Start two routers: `docker run -d --name r1 --privileged --network frrnet --ip 10.99.0.11 frrouting/frr:v8.4.1`, and `r2` with `10.99.0.12`.
3. Switch on OSPF in both: `docker exec r1 sed -i 's/^ospfd=no/ospfd=yes/' /etc/frr/daemons`, then `docker restart r1`. The same for `r2`.
4. Give each a network of its own: `docker exec r1 ip addr add 10.1.1.1/24 dev lo` and on r2 `10.2.2.1/24`.
5. Open the console: `docker exec -it r1 vtysh`. Type `configure terminal`, `router ospf`, `network 10.0.0.0/8 area 0`, `end`. Repeat on r2.
6. After about a minute on r1: `show ip ospf neighbor` and `show ip route ospf`.
7. Look at the real routing table of the system: `docker exec r1 ip route`.
8. Clean up: `docker rm -f r1 r2` and `docker network rm frrnet`.
@plain A router is a program that keeps a map and tells the operating system the way. || The navigation app and the car are two things: the app calculates, the car drives.
@proof On r1: the output of steps 6 and 7.
* r2 is a full neighbour ~~ ^10\.2\.2\.1 \d+ Full/
* OSPF has learnt the network of r2 ~~ ^O>\* 10\.2\.2\.1/32 \[110/\d+\] via 10\.99\.0\.12
* The route has reached the kernel ~~ ^10\.2\.2\.1 .*via 10\.99\.0\.12 .*proto ospf
@quiz
? Which route does r1 learn from r2 by OSPF?
+ The one to the network of r2’s loopback, 10.2.2.x
- 0.0.0.0/0 :: Nobody announces a default route here.
- 10.99.0.0/24 as a new network :: It is directly connected already.
- None, containers cannot route
= The network behind the neighbour is the new knowledge. OSPF usually announces loopbacks as /32.
? What does the table of the operating system (`ip route`) add to the FRR console?
+ It shows that the learned route is really used for forwarding
- It shows the OSPF database
- It shows the neighbour’s password
- Nothing, both are the same program
= Control plane and data plane: calculated and used.
? You restart the container without having saved. What happens to the OSPF configuration from vtysh?
+ It is gone; `write memory` would have saved it
- It is always kept
- It moves to r2
- The container does not start
= As with hardware: running and saved configuration are two things.
