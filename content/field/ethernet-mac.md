%% ethernet-mix | Wireshark: read the frames below IP | 25 | wireshark | ethernet-mix
Twelve seconds at a network socket in an office. The switch itself speaks here too.
@steps
1. Open the file. Packet 1 comes from the switch and uses LLDP. Open it and read *Port Subtype*, *System Name* and *Time To Live*.
2. Compare the destination MAC addresses of packets 1, 2, 4 and 5. Sort them: one receiver, a group, everybody.
3. In the destination address of packet 4 Wireshark marks the *IG bit*. Open the address and look at it.
4. Look at the lengths of the ARP packets. All have 60 bytes, although ARP needs only 42. Open *Ethernet II › Padding* or *Trailer*.
5. Filter for `eth.dst.ig == 1` to see everything that is not meant for a single receiver.
6. **Statistics › Endpoints › Ethernet** lists all devices.
@plain Even below IP there is a lot of talk: switches introduce themselves, and devices call to groups or to everybody. || In an open-plan office you hear three kinds of voices: someone talking to you, someone calling “the sales team, please”, and an announcement for all.
@quiz
?input To which switch port is this socket connected? Give the name as shown.
+ Gi1/0/14
= LLDP saves you the walk to the switch and the search for the cable.
?input Which destination MAC address does the multicast DNS query (packet 4) use?
+ 01:00:5e:00:00:fb
+ 01-00-5e-00-00-fb
= IPv4 multicast to 224.0.0.251 is mapped to this address.
? The smallest Ethernet frame has 64 bytes. Why does Wireshark show 60?
+ The four bytes of the checksum are removed by the network card before Wireshark sees the frame
- The frame is damaged
- Wireshark rounds down
- ARP is allowed to be shorter
= On the cable it was 64 bytes.
? Who received packet 5, sent to 33:33:00:00:00:02?
+ All devices that belong to the group “IPv6 routers”
- Only the device with this MAC address :: No card has it. 33:33 marks a group.
- All devices without exception
- Nobody
= Multicast: one frame for a group.

%% igmp-joins | Wireshark: who wants which stream? | 25 | wireshark | igmp-joins
Three minutes in a VLAN with two screens, a router, a switch that can ask as well, and a new device.
@steps
1. Open the file and sort by time. Packets 1 and 2 are both *Membership Query, general*. Compare their source addresses.
2. Filter for `igmp.type == 0x11`. Who asks from packet 3 on? That is the result of the election.
3. Look at the delta time between the two general queries of the router.
4. Open packet 3: compare destination IP, destination MAC and the group in the message.
5. Open packet 5. It looks different: read version, destination address, group and source.
6. Follow packets 9 to 11: a screen leaves, and the router asks twice for this one group.
@plain Devices order streams, one device regularly asks who is still interested, and whoever leaves says goodbye. || In the canteen, somebody asks every morning who wants soup. Whoever goes home early says so, and the cook asks once more: “Nobody else for soup?”
@quiz
?input Which address wins the election of the querier?
+ 10.4.0.1
= The lower address wins. 10.4.0.2 asks only once, in packet 1.
?input The new device orders a group from one chosen sender. Which source address does it name?
+ 10.9.0.80
= Only IGMPv3 has a field for it.
?input Which destination MAC address does the report for 239.20.1.17 have?
+ 01:00:5e:14:01:11
+ 01-00-5e-14-01-11
= 20 = 14, 1 = 01 and 17 = 11 in hexadecimal.
? After the leave message in packet 9 the router asks twice for the group. What is the purpose?
- It wants to persuade the screen to stay in the group :: The screen has already decided.
- It tells the source to stop the stream at once :: The source hears nothing of IGMP in this VLAN.
+ It checks whether another member is left
- It starts a new election among the switches :: Elections use general queries.
= Nobody answers, so the stream ends after two seconds and not after 260.

%% broadcast-share | Wireshark: how loud is your own network? | 20 | wireshark
Count what your own network says to everybody. Record only in a network where you may do so.
@steps
1. Start a capture on your active interface, close all programs and wait five minutes. Do nothing.
2. Stop. Note the number of packets at the bottom.
3. Filter `eth.dst == ff:ff:ff:ff:ff:ff` for broadcasts, then `eth.dst.ig == 1 and not eth.dst == ff:ff:ff:ff:ff:ff` for multicasts. Write down both numbers.
4. **Statistics › Protocol Hierarchy** shows which protocols they are.
5. **Statistics › Endpoints › Ethernet**: how many devices have you seen without asking anybody?
6. Calculate: broadcasts per second. In a home it is usually less than one or two.
@plain Every device in the network has to listen to a broadcast, even if it is not interested. || The caretaker’s announcement in a house with many tenants: useful once a day, unbearable every second.
@record The recording from step 2. If it holds more than 5,000 packets, save only the broadcasts and multicasts: filter `eth.dst.ig == 1`, then *File › Export Specified Packets › Displayed*.
* Frames to everybody ~~ 1 ~~ eth.dst == ff:ff:ff:ff:ff:ff
* Frames to a group ~~ 1 ~~ eth.dst contains "01:00:5e" or eth.dst contains "33:33:"
* A recording of more than four minutes ~~ 1 ~~ frame.time_relative > 240
@quiz
? Which protocol typically causes broadcasts even when nobody works?
+ ARP
- HTTPS
- SSH
- TCP
= Devices regularly ask for each other’s MAC addresses.
? You capture on a switch port in a company. Why do you not see the mails of your colleagues?
+ The switch sends their frames only to their own ports and the server
- Wireshark hides them for privacy reasons
- Mail does not use Ethernet
- Because the capture is too short
= You see your own traffic and what goes to all or to groups.
? In 300 seconds you count 9000 broadcasts. Is this normal for a home network?
+ No, 30 per second point to a loop or a faulty device
- Yes, that is below one per second :: 9000 divided by 300 is 30.
- Yes, broadcasts cost nothing
- The number says nothing without the IP addresses
= Compare it with a normal day: that is what a baseline is for.

%% iperf-cable-or-wifi | iperf3: measure cable against Wi-Fi | 30 | iperf3
You need two computers in the same network. No second one? Use a public server from the list at `iperf.fr/iperf-servers.php` in step 3: `iperf3 -c <server> -p <port>`. You then measure your Internet line, and cable against Wi-Fi only as far as the line allows.
@steps
1. Install iperf3 on both. Allow it in the firewall for the private network only.
2. On the first computer: `iperf3 -s`. Note its IP address.
3. On the second one: `iperf3 -c <address>`. Read the last lines, *sender* and *receiver*.
4. Measure the other direction: `iperf3 -c <address> -R`.
5. Repeat with Wi-Fi, once next to the access point and once two rooms away. Fill a small table.
6. Stop the server with Ctrl+C when you have finished.

An example result over a cable: `[SUM] 0.00-10.00 sec 1.09 GBytes 941 Mbits/sec receiver`.
@plain iperf3 fills the line completely for ten seconds and counts what arrives. || You turn the garden hose fully on and measure how many buckets you fill in a minute, instead of believing the label.
@proof The last lines of at least two measurements, one of them with `-R`.
* Two results at the receiver ~~ bits/sec.* receiver$[\s\S]*bits/sec.* receiver$
* A measurement in the other direction ~~ ^Reverse mode, remote host \S+ is sending
@quiz
? A gigabit cable gives 941 Mbit/s. Is something wrong?
+ No. Headers and gaps between the frames take up the rest
- Yes, 1000 Mbit/s must be reached
- Yes, the cable is damaged
- It is a rounding error
= About 94 to 95 percent is the maximum for normal frames.
? You measure 94 Mbit/s over a cable between two gigabit cards. Most likely cause?
+ The link has negotiated only 100 Mbit/s, often because of a damaged pair of wires
- iperf3 is limited to 100 Mbit/s
- Broadcasts use the rest
- The IP addresses are wrong
= 94 is exactly what remains of 100. Look at the link speed.
? Why is iperf3 better than copying a file for this test?
+ It does not depend on disks and shows only the network
- It compresses the data
- It uses no TCP
- It also tests the Internet line
= A slow disk would look like a slow network.

%% own-mac-table | Command line: the MAC addresses around you | 20 | terminal
Your computer keeps a small table: which IP address belongs to which network card. You read it, empty it and watch it fill again.
@steps
1. Show your own cards. Windows: `getmac /v`. Linux: `ip link`. macOS: `ifconfig`.
2. Look at the second digit of the Wi-Fi address. With 2, 6, A or E, the address was made up by the system for privacy.
3. Show the neighbours. Windows and macOS: `arp -a`. Linux: `ip neigh`.
4. Find the line of your gateway (`ipconfig` or `ip route` tells you its IP address). The first six digits stand for the manufacturer.
5. Ping another device in your own network, for example your phone, and show the table again. A new line has appeared, even if the ping was not answered.
6. Now ping `9.9.9.9` and look again. This address is missing in the table. Think about why before you go on.
@plain The table contains only devices that your computer can reach without a router. || On a slip of paper beside the door you note the bells of your neighbours. The address of your aunt in another town is not on it, because for her you only need the way to the post office.
@proof The table from step 5 or 6. You may replace the last six digits of the MAC addresses by others.
* A private address with its MAC address ~~ \b(10|192\.168|172\.(1[6-9]|2\d|3[01]))\.[\d.]+\)?( at| dev \S+ lladdr)? \b([0-9a-f]{1,2}[:-]){5}[0-9a-f]{1,2}\b
* At least two entries ~~ \b([0-9a-f]{1,2}[:-]){5}[0-9a-f]{1,2}\b.*\n[\s\S]*\b([0-9a-f]{1,2}[:-]){5}[0-9a-f]{1,2}\b
* No entry for 9.9.9.9 ~~ !\b9\.9\.9\.9\b.*([0-9a-f]{1,2}[:-]){5}
@quiz
? After the ping to 9.9.9.9, no line for 9.9.9.9 appears in the table. Why?
+ The destination is in another network, so the frame goes to the gateway’s MAC address
- The ping did not work
- Public servers have no network card
- The table only stores names
= ARP only asks within your own network.
? Your phone shows the MAC address 5A:31:0C:22:90:1E in Wi-Fi. What does the A in second place tell you?
+ The address is locally assigned, probably random
- The phone was made by Apple
- It is a multicast address :: Then the second digit would be odd.
- The address is invalid
= 5A is 0101 1010. The second bit from the right is 1: locally administered.
? The phone does not answer ping, but it has a line with a MAC address in the table. What does that mean?
+ It is in the network and answered ARP, but blocks ping
- It is switched off
- It is in another network
- The table shows a mistake
= ARP is needed for every connection and can hardly be blocked, ping can.
