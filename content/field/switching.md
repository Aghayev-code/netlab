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

%% packet-tracer-stp | Packet Tracer: choose the root bridge yourself | 35 | packettracer
@steps
1. Connect three 2960 switches in a triangle and hang one PC on each of two switches.
2. Wait until one port stays amber. This is the blocked one that breaks the loop.
3. On each switch: `show spanning-tree`. Find the line *This bridge is the root*.
4. Decide which switch shall be root and configure it: `spanning-tree vlan 1 root primary`.
5. Watch which port is blocked now.
6. Start `ping -t <other PC>` on a PC and delete the active cable. Count the lost pings.
7. Set `spanning-tree mode rapid-pvst` on all three switches and repeat step 6.
@plain The spare road is closed with a barrier and opened as soon as the main road is broken. || Two bridges to an island. If both were open in a circle, the cars would drive round for ever. So one is closed, but its keeper is standing by.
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

%% packet-tracer-port-security | Packet Tracer: lock a port to one device | 25 | packettracer
@steps
1. Connect a PC and a switch, give the PC an address, and connect a second PC as a target.
2. On the port of the first PC: `switchport mode access`, `switchport port-security`, `switchport port-security maximum 1`, `switchport port-security mac-address sticky`.
3. Ping, then read `show port-security interface fa0/1` and `show running-config`.
4. Replace the first PC by another one with the same IP address and ping again.
5. Read the state of the port: `show interfaces fa0/1` and `show port-security`.
6. Connect the original PC again. Does the port come back by itself?
7. Bring it back: `shutdown`, then `no shutdown` on the interface.
@plain The port remembers the first device and refuses every other one. || A cloakroom ticket: whoever brings another number does not get the coat, and the attendant calls the manager.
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
