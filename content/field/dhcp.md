%% two-dhcp-servers | Wireshark: one question, two answers | 30 | wireshark | two-servers
Since this morning, users in one office land on strange pages. A PC was restarted and recorded.
@steps
1. Open the file and filter for `dhcp`.
2. Packet 1 is the question to all. Who answers, and who is quicker?
3. Open both offers and compare: offered address (*Your IP address*), *DHCP Server Identifier*, *Router*, *Domain Name Server*, *IP Address Lease Time*.
4. Packet 4: whose offer does the PC accept? Look at the option *DHCP Server Identifier*.
5. Packets 6 to 9: whom does the PC ask for bank.example.test, and what is the answer?
6. The real server is 192.168.1.1. Note the MAC address of the other one, so that you can find its switch port.
@plain The PC believes whoever answers first. DHCP has no identity check. || A tourist asks at the station for a taxi. The first to call “here!” gets the customer, licensed or not.
@quiz
?input Which IP address does the foreign DHCP server have?
+ 192.168.1.66
= It answered after less than a millisecond.
?input Which address does the PC use as its DNS server afterwards?
+ 192.168.1.66
= Thus the attacker controls names and, as gateway, the traffic.
? Why is the foreign lease only 600 seconds long?
- It is the shortest value that is allowed :: There is no such limit.
- The PC has asked for exactly this time :: There is no wish in its Discover.
+ Clients return soon and take new values
- Short leases are more reliable in general :: They depend more on the server.
= The real server offers 86,400 seconds. A deviating time is a clue as well.
? Which switch function stops this?
+ DHCP snooping
- Spanning Tree :: It prevents loops.
- Port mirroring :: It only copies traffic.
- A larger address pool :: The faster server would still win.
= Server messages arriving on a user port are dropped.

%% renew-your-lease | Wireshark: record your own lease | 25 | wireshark, terminal
Your connection is interrupted for a few seconds. Do not do this over remote access.
@steps
1. Note the current values: `ipconfig /all` on Windows. Find DHCP server, lease obtained and lease expires.
2. Start a capture on the active interface with the display filter `dhcp`.
3. Windows: `ipconfig /release`, then `ipconfig /renew`. macOS: *System Settings › Network › Details › TCP/IP › Renew DHCP Lease*. Linux with NetworkManager: `nmcli connection down <name>`, then `up`.
4. Stop. Sort the messages: Discover, Offer, Request, Acknowledge. Is Discover missing?
5. Open the *Parameter Request List* in the request. What does your computer ask for?
6. Compare the *Transaction ID* of all messages.
@plain Asking for a new lease has four sentences: “Is anyone there?” – “Here is one.” – “I’ll take it.” – “Agreed.” || Renting a holiday flat: enquiry, offer, booking, confirmation. If you only want to extend, booking and confirmation are enough.
@record The recording from step 4.
* A DHCP message from your computer ~~ 1 ~~ dhcp and udp.dstport == 67
* An answer of the DHCP server ~~ 1 ~~ dhcp and udp.srcport == 67
@quiz
?order Put the messages of a new lease in order.
+ Discover
+ Offer
+ Request
+ Acknowledge
= D-O-R-A.
? You only see Request and ACK. Why?
- The capture has lost two of the messages :: Without an offer there would be no normal Request.
- The server skipped the offer under load :: The order is fixed.
- The address of the computer is static :: Then there would be no DHCP at all.
+ It confirms an address it already had
= Two messages are enough for an extension.
? How do you recognise that messages belong to the same process?
- By the source port of the messages :: It is always 67 or 68.
+ By the transaction ID
- By the source IP address of the client :: It is 0.0.0.0 for all of them.
- By the length of the single messages :: Different clients send the same length.
= In a busy network several devices ask at the same time.

%% packet-tracer-dhcp-relay | Packet Tracer: one server for two networks | 35 | packettracer
@steps
1. One 2911 router, two switches, a PC on each side. The left switch goes to *GigabitEthernet0/0*, the right one to *GigabitEthernet0/1*. The left side also gets a server.
2. Networks: left `10.1.1.0/24`, right `10.1.2.0/24`, the router has `.1` on both sides, the server `10.1.1.10` (static).
3. Server › **Services › DHCP**: create two pools, one for each network, each with its own gateway. Switch the service on.
4. Left PC: DHCP. It works. Right PC: DHCP. It fails and gets 169.254.x.x.
5. In simulation mode, watch where the Discover of the right PC ends.
6. Router, interface on the right side: `ip helper-address 10.1.1.10`. Try again.
@plain The PC’s call reaches only its own network. The relay passes it on to a server elsewhere. || Reception takes your order by word of mouth and passes it on to the kitchen, which you cannot see.
@proof `show running-config` of the router and `ipconfig` of the right PC after step 6.
* The router passes the requests on ~~ ip helper-address 10\.1\.1\.10
* The right PC has an address from its own pool ~~ IPv4 Address[. ]*: ?10\.1\.2\.(?!1$)\d+$
* Its gateway is the router ~~ ^(Default Gateway[. ]*: ?)?10\.1\.2\.1$
@compare
The pools stand on the server under *Services › DHCP*: `10.1.1.100` to `.150` with gateway `10.1.1.1`, and `10.1.2.100` to `.150` with gateway `10.1.2.1`, both with the mask `255.255.255.0`.
```
! Router: left network on g0/0, right network on g0/1
hostname R1
interface g0/0
 ip address 10.1.1.1 255.255.255.0
 no shutdown
interface g0/1
 ip address 10.1.2.1 255.255.255.0
 ip helper-address 10.1.1.10
 no shutdown
```
@quiz
? Why does the Discover of the right PC not reach the server at first?
- The server knows only one of the pools :: The question does not even arrive.
- The cable on the right is too long :: The PC reaches its gateway.
+ Routers do not forward broadcasts
- The PC lacks the server’s MAC address :: It calls to everyone anyway.
= A broadcast ends at the router.
? On which interface does the helper address belong?
+ On the side of the clients
- On the side of the server :: No Discover arrives there from the right side.
- On the switch port of the PC :: The switch port has no such setting.
- On both, or else it will not work :: One is enough.
= The router has to hear the call where it is made.
? How does the server know from which pool to give the address?
- From the MAC address of the PC :: It says nothing about the network.
- It takes the pools in turn :: Then half the addresses would be wrong.
- From the time at which it arrives :: The time plays no role.
+ From the relay address (giaddr)
= giaddr 10.1.2.1 leads to the pool 10.1.2.0/24.


%% lease-trouble | Wireshark: refused, occupied, used up | 30 | wireshark | lease-trouble
Laptop LAPTOP3 comes from another building and is plugged in here. Half a minute later somebody switches on a tablet. The capture was made on the DHCP server 10.70.20.5.
@steps
1. Open the file and look only at the column *Info*. Mark where a new conversation begins: by the transaction ID.
2. Packets 1 and 2: open the option *Requested IP Address*. Why does the server refuse it?
3. Packets 7 and 8: who asks whom, and what does the answer mean? Note the MAC address of the device that answers.
4. Packet 9: which message follows from this? Which address does the server offer next?
5. Packets 14 to 16: the same question as in packet 7. What is different this time?
6. From packet 17: write down two causes that fit equally well. What would you need in order to decide?
@plain One file, three kinds of trouble: wrong network, occupied address, no answer. || At the hotel: the key is from another hotel, the first room is taken, and for the next guest nobody comes to the desk.
@quiz
?input Which address does the laptop ask for in packet 1?
+ 10.70.30.55
= It comes from 10.70.30.0/24 and does not fit into 10.70.20.0/24.
?input Which MAC address does the device have that already uses 10.70.20.100?
+ 02:00:5e:00:20:60
+ 02:00:5E:00:20:60
= With it you find the switch port.
?input With which address does the laptop work in the end?
+ 10.70.20.101
= Nobody answers to the check in packets 14 to 16.
? The tablet sends four Discovers and hears nothing. What do you look at next?
- At the cable of the tablet :: Its messages arrive at the server.
- At the relay of this VLAN :: The server is in the same network.
+ At the log of the server
- At the DNS settings of the tablet :: Without an address they play no role.
= An empty pool and a filter look the same in the capture.

%% kea-lab | Linux: your own DHCP server in a sealed room | 45 | linux
You set up a Kea server and a client in two network namespaces on one Linux machine. Both are connected only to each other, so no message gets into your real network. A virtual machine with Ubuntu 24.04 is suitable.
@steps
1. Install the packages and stop the service that starts automatically:
```
sudo apt install kea-dhcp4-server udhcpc
sudo systemctl disable --now kea-dhcp4-server
```
2. Build two rooms with a cable between them:
```
sudo ip netns add srv
sudo ip netns add cli
sudo ip link add s0 netns srv type veth peer name c0 netns cli
sudo ip -n srv addr add 10.70.20.5/24 dev s0
sudo ip -n srv link set s0 up
sudo ip -n cli link set c0 up
```
3. Write `/etc/kea/lab.conf`. The pool contains only a single address, and this is intentional:
```
{ "Dhcp4": {
    "interfaces-config": { "interfaces": [ "s0" ] },
    "lease-database": { "type": "memfile", "name": "/var/lib/kea/lab.csv" },
    "valid-lifetime": 120,
    "authoritative": true,
    "subnet4": [ {
        "id": 20,
        "subnet": "10.70.20.0/24",
        "pools": [ { "pool": "10.70.20.100 - 10.70.20.100" } ],
        "option-data": [ { "name": "routers", "data": "10.70.20.1" } ]
    } ],
    "loggers": [ { "name": "kea-dhcp4", "severity": "INFO",
        "output_options": [ { "output": "stdout" } ] } ]
} }
```
4. Create the folders, check the file, then start the server. It remains in the foreground and shows its log:
```
sudo mkdir -p /run/kea /var/lib/kea
sudo ip netns exec srv kea-dhcp4 -t /etc/kea/lab.conf
sudo ip netns exec srv kea-dhcp4 -c /etc/kea/lab.conf
```
5. In a second terminal let the client ask. Find the two lines in the log and the line in the lease file:
```
sudo ip netns exec cli udhcpc -i c0 -n -q -f -s /bin/true
sudo cat /var/lib/kea/lab.csv
```
6. Now a “second device” comes: change the MAC address and ask again at once. What does the client say, and what does the log say?
```
sudo ip -n cli link set c0 address 02:00:5e:00:20:09
sudo ip netns exec cli udhcpc -i c0 -n -q -f -s /bin/true
```
7. Wait two minutes and repeat the last command. Explain the result with the value from the configuration.
8. Clean up: stop the server with Ctrl+C, then `sudo ip netns del srv` and `sudo ip netns del cli`.
@plain You build a network that exists only inside your computer, and you may break everything in it. || A model railway: the trains may collide, and nobody at the real station is late.
@proof The log of the server and the messages of the client from steps 5 and 6.
* The server has given the address to the first client ~~ DHCP4_LEASE_ALLOC .*10\.70\.20\.100
* For the second one there was none left ~~ ALLOC_ENGINE_V4_ALLOC_FAIL .*02:00:5e:00:20:09
* The second client gives up ~~ no lease, failing
@quiz
? Why do you build this lab in network namespaces?
- Kea does not run anywhere else :: It runs on any Linux server.
- So that the leases last longer :: The configuration decides this.
- Because Ubuntu has no other way :: The normal service would work too.
+ So that no real client gets an answer
= In the real network, this would be a rogue DHCP server.
? What does the log show in step 6?
+ failed to allocate an IPv4 lease
- failed to select a subnet :: The subnet does exist.
- Received DHCPDECLINE :: The client has not received any address.
- Nothing, as the message is lost :: The server is at the other end of the cable.
= The only address still belongs to the first MAC address.
? Why does it work again after two minutes?
- The server restarts itself regularly :: It keeps running.
+ The first lease has expired
- The client has found another server :: There is no other one in the room.
- The pool grows when it is empty :: It stays as you wrote it.
= valid-lifetime is 120 seconds, and the first client never renewed.
