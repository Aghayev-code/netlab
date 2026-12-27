%% stuck-upload | Wireshark: the upload that hangs | 30 | wireshark | stuck-upload
“Signing in works, small files too, but large ones hang.” Support has replaced the PC, in vain. The capture was made on it.
@steps
1. Open the file. Does the TCP handshake work? Does the TLS handshake?
2. Look at the column *Length* up to packet 9. What is the largest packet the PC has sent so far?
3. Packets 10 to 12: how long are they? Do confirmations follow?
4. Filter for `tcp.analysis.retransmission`. Which sequence number is repeated, and in which intervals?
5. Look at the pings at the end. How long are they, and do they work?
6. Filter for `icmp.type == 3`. A router that cannot forward a packet that is too large should report it here.
7. State your suspicion, a test and a solution.
@plain Small things get through, large things vanish without a word. So something on the way is too narrow. || Letters reach your friend, but every parcel disappears. The letter box is too small, and nobody leaves a note.
@quiz
?input How often is the large segment repeated?
+ 5
= After 0.3, 0.9, 2.1, 4.5 and 9.3 seconds: the pause roughly doubles.
? Which cause fits best?
+ An MTU problem on the path, and the ICMP message about it is blocked
- A DNS fault :: The name has long been resolved.
- A closed port :: The handshake was successful.
- A wrong gateway
= Known as a “path MTU black hole”.
? Which test confirms it?
+ Ping with “do not fragment” and different sizes
- A second ping of normal size
- A DNS query to another server
- Restarting the PC
= On Windows: `ping -f -l 1472 <target>`, then smaller until it works.
? Why do the pings at the end mislead?
+ They are small and therefore pass
- They use another gateway
- They are answered by the PC itself
- Pings are never reliable
= “Ping works” proves only that small packets work.

%% mtu-real | Command line: measure the MTU of your line | 20 | terminal
@steps
1. Windows: `ping -f -l 1472 example.com`. Linux: `ping -M do -s 1472 example.com`. macOS: `ping -D -s 1472 example.com`.
2. If there is an answer, your path carries 1500 bytes: 1472 + 8 ICMP + 20 IP.
3. If “needs to be fragmented” or nothing comes, reduce the size: 1464, 1452, 1400.
4. Find the exact limit by halving the interval.
5. Calculate the MTU: found size + 28.
6. Connect to a VPN, if you have one, and repeat. What has changed?
7. Compare with the value of the adapter: `netsh interface ipv4 show subinterfaces`, `ip link` or `ifconfig`.
@plain You look for the largest packet that gets through in one piece. || Before you buy the sofa, you measure the narrowest door on the way to the living room.
@quiz
?input The largest successful value is 1464. What is the MTU of the path?
+ 1492
= 1464 + 28. Typical of PPPoE on DSL.
? Why is the MTU smaller inside a VPN?
+ The tunnel adds its own headers to every packet
- VPNs compress the data
- VPN servers are slower
- Encryption removes the IP header
= The outer packet must still fit into 1500 bytes.
? Which setting on a router often solves problems with too large TCP packets?
+ MSS clamping
- A shorter DHCP lease
- Port forwarding
- A higher TTL
= The router reduces the segment size announced in the handshake.

%% break-and-fix | Packet Tracer: break a network, let someone else repair it | 45 | packettracer
Best done in pairs. Alone: break it, save it, and repair it the next day.
@steps
1. Build: PC – switch – R1 – R2 – switch – server, with static routes. Test until everything works. Save it as *good.pkt*.
2. Save a copy. Choose three faults: an interface with `shutdown`, a wrong mask, a missing route back, a wrong VLAN on a port, a wrong gateway, or an access list that blocks TCP 80.
3. Exchange the files. Say only what a user would say: “I cannot open the web page.”
4. Before each change write down: observation, suspicion, test, result.
5. Change one thing at a time. If it does not help, take it back.
6. After the repair, test everything again, not only the web page.
7. Compare your notes with the list of faults built in.
@plain Only one change at a time, otherwise you never learn what helped. || If you take three medicines at once and get well, you still do not know which one worked.
@quiz
? Ping to the server works, the web page does not open. Which of the faults fits?
+ An access list that blocks TCP 80
- A missing route back :: Then the ping would fail too.
- An interface with shutdown
- A wrong gateway
= Layer 3 is in order. Look above it.
? You changed two things, and now it works. What do you do?
+ Take one back and test, so that you know the cause
- Close the ticket at once
- Change a third thing for safety
- Restart all devices
= An unknown cause comes back.
? What belongs in the documentation?
+ Symptom, cause, change and how it was tested
- Only the time needed
- Only “fixed”
- The name of the person to blame
= The next person with the same symptom will be grateful.
