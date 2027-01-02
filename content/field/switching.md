%% root-change | Wireshark: who took over the root role? | 25 | wireshark | root-change
At 16 seconds the whole office lost its connection for half a minute. The capture holds only Spanning Tree messages, and they are enough.
@steps
1. Open the file. All packets are BPDUs, sent by one switch. Note the interval between them.
2. Open packet 1: *Spanning Tree Protocol › Root Identifier*. Note priority and MAC address of the root, and the *Root Path Cost*.
3. Step down with the arrow key and watch the same fields. When do they change?
4. Compare the two root priorities. Which one is better in Spanning Tree?
5. Open *BPDU flags* in packet 10. Which flag is set now, and until when?
6. Filter for `stp.root.hw == 02:00:5e:00:03:99` to find the first message about the new root.
@plain All switches agree on one boss, and the lowest number wins. Anyone who arrives with a lower number takes over. || A club elects as chair whoever has the lowest membership number. A stranger walks in with number 1, and the meeting has to reorganise itself.
@quiz
?input Which priority does the new root have?
+ 4096
= Lower than 24576, so it wins. The MAC address decides only between equal priorities.
?input In which packet does the new root appear for the first time?
+ 9
= At 16 seconds.
?input At which interval in seconds are the BPDUs sent?
+ 2
= The default hello time.
? How would you have prevented this event?
+ With Root Guard or BPDU Guard on the ports to users
- By switching Spanning Tree off :: Then the first loop brings down everything.
- With a larger MAC address table
- With a faster cable
= The access ports must not accept a better root.

%% lacp-talk | Wireshark: a bundle finds its partner | 25 | wireshark | lacp-talk
SW-A has been waiting for a partner, and then somebody configures the bundle on SW-B. You see one cable of the bundle and every word that the two switches exchange on it.
@steps
1. Open the file and look at the destination address. It is a group address that no switch forwards: LACP is only for the direct neighbour.
2. Open packet 1: *Link Aggregation Control Protocol*. Compare *Actor Information* with *Partner Information*. What does SW-A know about its partner?
3. Filter for `lacp.actor.state.defaulted == 1`. *Defaulted* means: I have heard nobody and use default values.
4. Remove the filter and step from packet 6 to packet 10. Watch the letters behind ACTOR in the column *Info*: **S** = in sync, **C** = collecting, **D** = distributing.
5. Look at the *Actor State* of SW-B. Is *LACP Activity* active or passive?
6. Compare the time between two messages of the same side at the end of the file.
@plain One side keeps calling until somebody answers. Then both repeat what they have understood, and only after that do they begin to work. || “Hello, can you hear me?” – “I can hear you.” – “I can hear you, too.” Only then do you start to talk.
@quiz
?input How many messages does SW-A send without knowing a partner?
+ 5
= One per second, all with a partner address of zeros.
?input Which port number does SW-B give for itself?
+ 33
= The numbers need not be equal at both ends. Only the system and the key must fit within each side.
?input In which packet does one side report for the first time that it is sending data (*distributing*)?
+ 8
= SW-B does so as soon as SW-A has reported “in sync” in packet 7.
? SW-B is passive. What would happen if SW-A were passive, too?
- The bundle would form more slowly :: Nobody would send the first message.
+ The file would be empty
- A loop would arise over all cables :: Without a bundle, Spanning Tree blocks the spare links.
- The bundle would form without a check :: That would be the mode on.
= Both would wait for the other one to begin.

%% packet-tracer-stp | Packet Tracer: choose the root bridge yourself | 35 | packettracer
@steps
1. Connect three 2960 switches in a triangle, each pair with its ports g0/1 and g0/2, and hang one PC on each of two switches: `192.168.1.11` and `192.168.1.12`, mask `255.255.255.0`.
2. Wait until one port stays amber. This is the blocked one that breaks the loop.
3. On each switch: `show spanning-tree`. Find the line *This bridge is the root*.
4. Decide which switch shall be root and configure it: `spanning-tree vlan 1 root primary`.
5. Watch which port is blocked now.
6. Start `ping -t <other PC>` on a PC and delete the active cable. Count the lost pings.
7. Set `spanning-tree mode rapid-pvst` on all three switches and repeat step 6.
@plain The spare road is closed with a barrier and opened as soon as the main road is broken. || Two bridges to an island. If both were open in a circle, the cars would drive round for ever. So one is closed, but its keeper is standing by.
@proof `show spanning-tree` of the switch you have chosen, and of the switch with the blocked port, after step 7.
* Your switch is the root ~~ This bridge is the root
* By your choice, not by chance ~~ Priority 24577\b
* A port that is blocked ~~ ^(Fa|Gi)0/\d+ Altn BLK
* The fast version is running ~~ enabled protocol rstp
@compare
PCs `192.168.1.11` at SW2 and `192.168.1.12` at SW3. Here SW1 is to be the root; any other choice is just as right.
```
hostname SW1
spanning-tree mode rapid-pvst
spanning-tree vlan 1 root primary

hostname SW2
spanning-tree mode rapid-pvst

hostname SW3
spanning-tree mode rapid-pvst
```
@quiz
? Nobody has configured anything. Which switch becomes root?
+ The one with the lowest MAC address
- The one switched on first
- The one with the most ports
- The one with the most connected PCs
= All have the same priority, so the MAC address decides. Often it is the oldest device.
? Why is one port of the triangle amber?
+ Spanning Tree blocks it, because otherwise frames would circle
- The cable is faulty
- The port is in the wrong VLAN
- The PC behind it is switched off
= Ethernet frames have no TTL. A loop does not end by itself.
? What did you observe with Rapid PVST?
+ The interruption becomes much shorter
- The interruption stays at 30 seconds
- No port is blocked any more
- The root bridge changes every second
= Rapid Spanning Tree negotiates instead of waiting for timers.

%% packet-tracer-first-hour | Packet Tracer: a switch from the box | 35 | packettracer
You set up a blank 2960 so that you can manage it from another subnet, and prove each step before you save.
@steps
1. Place a 2960 switch, a 2911 router and two PCs. PC1 and the router (g0/0) go to the switch, PC2 goes to router port g0/1.
2. Addresses: router g0/0 `192.168.1.1/24`, g0/1 `192.168.2.1/24`, PC1 `192.168.1.10`, PC2 `192.168.2.10`, each PC with its gateway. Open the router ports with `no shutdown`.
3. Switch, tab *CLI*: `hostname SW1`, then `interface vlan 1`, `ip address 192.168.1.2 255.255.255.0`, `no shutdown`.
4. Ping 192.168.1.2 from PC1 and then from PC2. Note both results.
5. Add `ip default-gateway 192.168.1.1` and repeat step 4.
6. SSH: `ip domain-name lab.test`, `username netadmin secret <password>`, `crypto key generate rsa` (1024 or more), then `line vty 0 15` with `login local` and `transport input ssh`.
7. From PC2, *Command Prompt*: `ssh -l netadmin 192.168.1.2`. Then try `telnet 192.168.1.2`.
8. Switch the 2960 off and on again (tab *Physical*) **without** having saved. Look at what is left. Then configure it once more and save.
@plain A switch works without an address, but nobody can visit it. Address, way out and a safe door turn it into a device that you can look after. || A lighthouse shines without a telephone. But if the lamp flickers, the keeper has to be able to call.
@proof `show running-config` of the switch after step 8, and the ping of PC2 from step 5. Delete the line with the user name.
* The switch has a gateway ~~ ^ip default-gateway 192\.168\.1\.1$
* Only SSH is allowed ~~ ^transport input ssh$
* PC2 reaches the switch ~~ ^Reply from 192\.168\.1\.2: bytes=32
@compare
Use a password of your own instead of the one shown.
```
hostname SW1
ip domain-name lab.test
username netadmin secret Choose-Your-Own
interface vlan 1
 ip address 192.168.1.2 255.255.255.0
 no shutdown
ip default-gateway 192.168.1.1
crypto key generate rsa
line vty 0 15
 login local
 transport input ssh

hostname R1
interface g0/0
 ip address 192.168.1.1 255.255.255.0
 no shutdown
interface g0/1
 ip address 192.168.2.1 255.255.255.0
 no shutdown
```
@quiz
? Why does the ping from PC2 fail in step 4, although the one from PC1 works?
- PC2 has no gateway of its own :: You entered it in step 2.
- The router blocks ping between networks :: It forwards everything as long as no rule is set.
+ The switch does not know the way back
- VLAN 1 is not allowed towards routers :: PC1 uses the same VLAN.
= The request arrives. Without a default gateway there is no reply.
? What do you see in step 7 with Telnet?
+ The connection is refused or closed
- The same login as with SSH, only faster :: `transport input ssh` excludes Telnet.
- A login without any password at all :: Nobody gets that far.
- A warning, and then the normal prompt :: There is no second chance here.
= Only the encrypted door is open.
? What is left after step 8 without saving?
- Everything except the passwords :: Passwords are part of the same configuration.
- Only the address of VLAN 1 :: It was in the running configuration, too.
- Everything, since the switch saves by itself :: It never does.
+ None of your settings
= The running configuration lives in memory.

%% packet-tracer-port-security | Packet Tracer: lock a port to one device | 25 | packettracer
@steps
1. Connect a PC to *Fa0/1* of a 2960 switch and give it `192.168.1.10`, mask `255.255.255.0`. Connect a second PC with `192.168.1.20` to *Fa0/2* as a target.
2. On the port of the first PC: `switchport mode access`, `switchport port-security`, `switchport port-security maximum 1`, `switchport port-security mac-address sticky`.
3. Ping, then read `show port-security interface fa0/1` and `show running-config`.
4. Replace the first PC by another one with the same IP address and ping again.
5. Read the state of the port: `show interfaces fa0/1` and `show port-security`.
6. Connect the original PC again. Does the port come back by itself?
7. Bring it back: `shutdown`, then `no shutdown` on the interface.
@plain The port remembers the first device and refuses every other one. || A cloakroom ticket: whoever brings another number does not get the coat, and the attendant calls the manager.
@proof `show port-security interface fa0/1` after step 4 and after step 7, and the port in `show running-config`.
* The learnt address is stored ~~ ^switchport port-security mac-address sticky [0-9a-f]{4}\.
* The port switched itself off ~~ ^Port Status : Secure-shutdown
* You have brought it back ~~ ^Port Status : Secure-up
@compare
PC0 and its replacement have `192.168.1.10`, the target at Fa0/2 has `192.168.1.20`, mask `255.255.255.0`.
```
hostname SW1
interface fa0/1
 switchport mode access
 switchport port-security
 switchport port-security maximum 1
 switchport port-security mac-address sticky
```
@quiz
? Which state does the port have after the foreign PC has sent something?
+ err-disabled
- blocking
- trunk
- up, but slower
= The default reaction is “shutdown”.
? You connect the original PC again, and the port stays down. Why?
+ The state remains until someone resets the port, or automatic recovery is configured
- The PC has lost its MAC address
- The sticky entry was deleted
- The cable has been damaged
= That is intended: someone should look at the cause first.
? Against which attack does this help, and against which not?
+ Against flooding the MAC table; not against someone who copies the permitted MAC address
- Against every unknown device without exception :: A MAC address can be changed.
- Against phishing mails
- Against copied addresses, but not against flooding
= Real identification needs 802.1X.
