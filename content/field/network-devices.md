%% hub-or-switch | Wireshark: hub or switch? | 20 | wireshark | hub-or-switch
The capture was made on PC C (192.168.1.13). In the first minute it was connected to one device, afterwards to another one. The traffic tells you which was which.
@steps
1. Open the file. Note which packets are sent to everybody (*Broadcast*).
2. Hide everything that belongs to C itself: `not eth.addr == 02:00:5e:00:00:0d`.
3. Look at the times. What is left before second 60, what after it?
4. Remove the broadcasts too: `not eth.addr == 02:00:5e:00:00:0d and not eth.dst == ff:ff:ff:ff:ff:ff`.
5. These are private conversations of others. C should never see them on a switch that has learned.
@plain On a hub everybody hears everything; a switch delivers only to the right port. || A hub is an announcement over the loudspeaker in a waiting room. A switch is a nurse who walks to the right person.
@quiz
?input What is the number of the first packet that is a private message between two other devices?
+ 10
= Packet 10 is the ARP reply from 192.168.1.12 straight to 192.168.1.11.
? What was C connected to after second 60?
+ A hub
- A switch that knows both addresses :: It would not send C these packets.
- A router
- Nothing; the capture was made on another PC
= C sees requests and replies between A and B.
? In the first minute C also sees packets of A and B, for example number 1 and 8. Does that speak against a switch?
+ No, these are broadcasts, and a switch forwards them to all ports
- Yes, a switch hides all foreign packets
- Yes, ARP exists only on hubs
- No, because C asked for them
= A switch separates collision domains, not broadcasts.

%% your-own-adapters | Command line: take stock of your own adapters | 15 | terminal
Your computer has more network cards than you think. Make a list, as a technician does with an unknown device.
@steps
1. Windows: `ipconfig /all`. macOS: `ifconfig`. Linux: `ip addr`.
2. For each adapter write down: name, physical (MAC) address, state, IPv4 address, default gateway.
3. Mark the virtual ones: names with *VPN*, *Virtual*, *vEthernet*, *docker*, *utun* or *Loopback*.
4. Windows: `Get-NetAdapter` in PowerShell shows the link speed. Linux: `ethtool <name>`. macOS: hold Option and open *About This Mac › System Report › Network*.
5. Pull the network cable or switch Wi-Fi off, repeat the command and compare. Switch it on again.
@plain Every way out of your computer has its own card, and some of the cards exist only as software. || A house has a front door, a back door and a garage door. Before you ask why the post does not arrive, you check which door the postman uses.
@proof The output of step 4 (Windows) or step 1, once before and once after step 5. You may change the MAC addresses.
* At least two adapters ~~ \b([0-9a-f]{1,2}[:-]){5}[0-9a-f]{1,2}\b[\s\S]*\b([0-9a-f]{1,2}[:-]){5}[0-9a-f]{1,2}\b
* One of them is connected ~~ (\bUp\b|state UP|status: active)
* After step 5 one is separated ~~ (Disconnected|state DOWN|NO-CARRIER|status: inactive)
@quiz
? What does “Media disconnected” next to an adapter mean?
+ There is no link: no cable, or no Wi-Fi connection
- The IP address is wrong :: The adapter has a link in that case.
- The driver is missing
- The Internet provider has a fault
= The message is about layer 1, before any address matters.
? Which entry tells you where packets to the Internet are handed over?
+ Default gateway
- Physical address
- Subnet mask
- DHCP server
= The gateway is the router of your network.
? You see an adapter “vEthernet” with its own address, but there is no such card in the computer. Why?
+ Software such as Hyper-V or WSL created a virtual adapter
- The computer has been attacked
- Windows shows the neighbour’s card
- It is the MAC address of the switch
= Virtual machines and VPNs bring their own adapters. They are often the reason why a packet takes an unexpected way.

%% packet-tracer-mac-table | Packet Tracer: watch a switch learn | 25 | packettracer
You read the memory of a switch while it fills.
@steps
1. Connect three PCs to a 2960 switch and give them `192.168.10.1` to `192.168.10.3`, mask `255.255.255.0`.
2. Click the switch › **CLI**. Type `enable`, then `show mac address-table`. Note the entries.
3. Ping from PC0 to PC1. Show the table again. Which addresses are new?
4. Empty it with `clear mac address-table dynamic`.
5. Go to simulation mode and ping again. Watch which PCs receive the first ARP request, and which receive the ping.
6. Move PC1’s cable to another port, ping, and read the table once more.
@plain A switch writes down behind which port it has seen each address. || A new postman on his first day asks at every door. After a week he knows who lives where.
@proof The three tables from steps 3, 5 and 6.
* Learnt entries ~~ ^1 [0-9a-f]{4}\.[0-9a-f]{4}\.[0-9a-f]{4} DYNAMIC Fa0/\d+
* The same MAC address at another port after the move ~~ ^1 ([0-9a-f]{4}\.[0-9a-f]{4}\.[0-9a-f]{4}) DYNAMIC (Fa0/\d+)$[\s\S]{0,3000}?^1 \1 DYNAMIC (?!\2$)Fa0/\d+
@compare
The switch needs no configuration. After the first ping the table looks like this; your MAC addresses are different:
```
Vlan    Mac Address       Type        Ports
----    -----------       --------    -----
   1    0001.42aa.0101    DYNAMIC     Fa0/1
   1    0001.42aa.0202    DYNAMIC     Fa0/2
```
@quiz
? What does the switch learn from?
+ From the source MAC address of arriving frames
- From the destination MAC address :: The destination is looked up, not learned.
- From the IP address
- From a configuration file
= Whoever sends reveals the port behind which they are.
? How are learned entries marked in the table?
+ DYNAMIC
- STATIC
- TRUNK
- LEARNED BY IP
= Dynamic entries age and disappear, static ones stay.
? After you moved PC1 and it sent something, what does the table show?
+ The same MAC address on the new port
- The address on both ports
- No address at all until a restart
- A new MAC address on the new port :: The address belongs to the PC, not to the port.
= The last sighting counts.


%% two-logins | Wireshark: the same change, twice | 25 | wireshark | two-logins
An administrator moves a port into another VLAN. The first time over Telnet, a minute later over SSH. Somebody in the same network has recorded both. Name, password and keys are invented.
@steps
1. Open the file and look at *Statistics › Conversations › TCP*. There are two connections. Write down their ports.
2. Filter for `telnet`, right-click a packet and choose **Follow › TCP Stream**. Read the session from the beginning to the end.
3. In this window, choose at the bottom only the direction from 10.20.99.10. Why does every letter of the name appear twice in the full view, but not the password?
4. Write down which port was changed and into which VLAN.
5. Filter for `ssh` and follow this stream as well. What remains readable?
6. Compare: what does an eavesdropper know after the first session, and what after the second?
@plain With Telnet, everybody on the way reads along. With SSH, they only see that somebody is talking. || The first is a postcard, the second a sealed letter. On both you can read the address.
@quiz
?input Which password was typed in the Telnet session?
+ Lamp-4711
= Every key travels in a packet of its own, unencrypted.
?input How does the switch introduce itself in the SSH session? Write the first line of the server.
+ SSH-2.0-Cisco-1.25
= The greeting is unencrypted, so that both sides can agree on a version.
? In the Telnet session, the password is not shown on the screen. Why can Wireshark read it all the same?
- Wireshark has decrypted it with a key :: Nothing was encrypted here.
- The switch sends it back in clear text :: It is exactly this echo that is missing.
+ Only the echo was left out
- The administrator typed it too slowly :: The speed does not matter.
= The switch does not repeat the letters, but they have travelled to it nevertheless.

%% compare-configurations | Terminal: watch a configuration change | 25 | terminal
No switch is necessary for this: a configuration is a text file. With Git, a free program for versions, you build the nightly backup of a small company.
@steps
1. Install Git if `git --version` shows nothing. Create a folder and make it a repository:
```
mkdir config-backup
cd config-backup
git init
```
2. With a text editor, save this “backup” as `sw1.cfg`:
```
hostname SW1
interface g0/4
 switchport access vlan 10
interface g0/5
 switchport access vlan 20
```
3. Store it as Monday’s state: `git add sw1.cfg`, then `git commit -m "Monday"`. If Git asks for your name, set it with the two commands it shows.
4. Now somebody “works” on the switch: in the file, change VLAN 20 into 30 and save it.
5. Ask `git diff`. Which line is marked with `-` and which one with `+`?
6. Store it as Tuesday’s state, then look at the history with `git log -p`.
7. Get Monday’s file back into a second file: `git show HEAD~1:sw1.cfg > monday.cfg`.
@plain Every night a photo of the settings. In the morning the computer tells you what is different. || Like the photos of a child on the door frame: nobody notices the growing, but in comparison it is obvious.
@proof The output of `git log -p` from step 6. Delete the lines with your name.
* Two stored states ~~ ^commit [0-9a-f]{40}\b[\s\S]*^commit [0-9a-f]{40}\b
* VLAN 20 was removed ~~ ^- ?switchport access vlan 20$
* VLAN 30 was added ~~ ^\+ ?switchport access vlan 30$
@quiz
?input How many lines does `git diff` mark with a single `+` at the beginning (without the line `+++`)?
+ 1
= One line has changed: it appears once with `-` and once with `+`.
? Why is the history worth more than one current copy?
- The files become smaller with each version :: The history even grows a little.
+ It shows when something changed
- The switch reads the history when it starts :: It knows nothing about it.
- Passwords are removed automatically :: They remain in all the versions.
= “Since Tuesday the printer does not work” plus the diff of Tuesday is usually the solution.
? Somebody suggests publishing this repository on the Internet, “then it is safe”. What do you say?
- Good idea, as Git encrypts every file :: It stores them in readable form.
- Good idea, as long as nobody knows the name :: Search engines find it.
- It does not matter, they are only settings :: They show structure and passwords.
+ No: they are confidential
= Configurations show an attacker the way. They belong on a protected server.

%% packet-tracer-replace-switch | Packet Tracer: replace a switch from its backup | 35 | packettracer
You back up a switch to a server, let it “die” and bring a new one to the same state.
@steps
1. Place a **2960** switch, two PCs (*Fa0/1*, *Fa0/2*) and a server (*Fa0/24*). Server: `192.168.1.100`, mask `255.255.255.0`. Check under *Services › TFTP* that the service is on.
2. On the switch, tab **CLI**: give it an address and a configuration:
```
enable
configure terminal
hostname SW-OG2
vlan 10
 name Office
interface range fa0/1-2
 switchport mode access
 switchport access vlan 10
interface vlan 1
 ip address 192.168.1.2 255.255.255.0
 no shutdown
end
copy running-config startup-config
```
3. Back it up: `copy running-config tftp:`, address `192.168.1.100`, name `sw-og2.cfg`. Look for the file at the server.
4. Delete the switch from the workspace. Place a new 2960 and connect only the server to *Fa0/24*.
5. The new one has no address. Give it `192.168.1.2` on VLAN 1 by console (tab CLI), then `copy tftp: running-config`.
6. Check with `show running-config` and `show vlan brief`: are the ports in VLAN 10, and does the VLAN still have its name?
7. Add what is missing, connect the PCs, test with ping and **save**.
@plain The backup gives the new device the memory of the old one. But check what it has forgotten. || A new telephone with the old backup: the contacts are there, but one app wants the password again.
@proof From the CLI of the new switch: the message of step 5, then `show vlan brief` and `show running-config` after step 7.
* The backup has arrived ~~ \[OK - \d+ bytes\]
* VLAN 10 has its name and its ports ~~ ^10 Office active .*Fa0/1, ?Fa0/2
* The switch has its address ~~ ^ip address 192\.168\.1\.2 255\.255\.255\.0$
@compare
The VLAN database is not part of the running configuration. That is why the name is missing on the new switch until you enter it again.
```
hostname SW-OG2
vlan 10
 name Office
interface range fa0/1-2
 switchport mode access
 switchport access vlan 10
interface vlan 1
 ip address 192.168.1.2 255.255.255.0
 no shutdown
```
@quiz
? Why does the new switch need an address before it can load the backup?
- Without one, its ports do not forward any frames :: Switching works without an address.
- Without one, the console cannot be opened :: The console does not need an address.
+ TFTP runs over IP
- The server would otherwise delete the file :: The server does not delete anything.
= For loading over the network, both ends need an address.
? After loading everything works, but you restart without saving. What happens?
+ The switch is empty again
- The switch fetches the file again by itself :: It does not know about the server.
- Nothing, as the backup was already loaded :: It was only loaded into the working memory.
- Only the addresses of the PCs are lost :: They are not on the switch.
= `copy tftp: running-config` changes the active configuration only.
? What is the advantage of preparing the new switch before it is connected to the network?
- It learns the MAC addresses in advance :: It learns them only from real frames.
- It consumes less power in the cupboard :: This is not the point.
- It gets a faster uplink afterwards :: The uplink remains the same.
+ Mistakes disturb nobody
= At the desk you have time. On floor 2, thirty people are standing behind you.
