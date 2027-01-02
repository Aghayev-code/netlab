%% trunk-tags | Wireshark: read VLAN tags on a trunk | 25 | wireshark | trunk
The capture comes from the cable between a switch and a router. Several networks share it, and each frame says where it belongs. Or it does not.
@steps
1. Open the file and select packet 1. Between *Ethernet II* and *ARP* there is a new line: *802.1Q Virtual LAN*. Open it and read the *ID*.
2. Right-click *ID* and choose **Apply as Column**. Now you see the VLAN of each packet.
3. Filter for `vlan.id == 20`, then for `not vlan`.
4. Packets 13 and 14 are the same ping. Compare VLAN and TTL.
5. Select packet 15. How many VLAN lines does it have, and with which numbers?
@plain A tag is a sticker with a number, so that several networks can use one cable. || Suitcases of three travel groups on one conveyor belt. The coloured tag tells the porter which bus each one goes to.
@quiz
?input To which VLAN does the PC 10.0.10.15 belong?
+ 10
= The ID in the 802.1Q header.
? What are the packets without a tag (11 and 12)?
- Faulty packets :: Wireshark reads them without complaint.
- Broadcasts to all :: They have one sender and one recipient.
+ Traffic of the native VLAN
- Packets from VLAN 0 :: This number is reserved.
= The native VLAN crosses the trunk without a tag.
? What do packets 13 and 14 show?
+ The router moved the ping to VLAN 10
- The switch copied the ping :: The TTL fell by one, and only a router does that.
- There is a loop between the switches :: The packet appears twice, not endlessly.
- Two PCs have sent the same ping :: The source address is the same.
= Inter-VLAN routing over a single cable.
?input Which inner VLAN does the double-tagged packet 15 aim at?
+ 20
= The outer tag is 1. This is what a VLAN hopping attempt looks like. An unused native VLAN protects against it.

%% packet-tracer-router-on-a-stick | Packet Tracer: router on a stick | 40 | packettracer
Two departments, two VLANs, one router cable.
@steps
1. One 2960, one 2911, four PCs. On the switch: `vlan 10`, `name SALES`, `vlan 20`, `name LAB`.
2. Two PCs each: `interface range fa0/1-2`, `switchport mode access`, `switchport access vlan 10`; the same with `fa0/3-4` and VLAN 20.
3. Port to the router: `interface g0/1`, `switchport mode trunk`.
4. Router: `interface g0/0`, `no shutdown`. Then `interface g0/0.10`, `encapsulation dot1q 10`, `ip address 10.0.10.1 255.255.255.0`. Repeat for `.20`.
5. PCs: `10.0.10.11` and `.12` with gateway `10.0.10.1`, `10.0.20.11` and `.12` with gateway `10.0.20.1`, mask `255.255.255.0`.
6. Test inside a VLAN, then between them.
7. Check with `show vlan brief`, `show interfaces trunk` and, on the router, `show ip route`.
8. Provoke the fault: `switchport trunk allowed vlan 10` on the switch. Which test fails now?
@plain VLANs divide one switch into several. To get from one to the other you need a router. || Two flats in one house without a connecting door: to visit the neighbours, you go out through the stairwell.
@proof `show vlan brief` and `show interfaces trunk` of the switch before step 8, and `show ip route` of the router.
* The two VLANs with their names ~~ ^10 SALES active[\s\S]*^20 LAB active
* The port to the router is a trunk ~~ ^Gig?0/1 on 802\.1q trunking
* The router knows VLAN 10 ~~ ^C 10\.0\.10\.0\S* is directly connected, GigabitEthernet0/0\.10
* The router knows VLAN 20 ~~ ^C 10\.0\.20\.0\S* is directly connected, GigabitEthernet0/0\.20
@compare
Sales: `10.0.10.11` and `.12` with gateway `10.0.10.1`. Lab: `10.0.20.11` and `.12` with gateway `10.0.20.1`. The state before step 8:
```
hostname SW1
vlan 10
 name SALES
vlan 20
 name LAB
interface range fa0/1-2
 switchport mode access
 switchport access vlan 10
interface range fa0/3-4
 switchport mode access
 switchport access vlan 20
interface g0/1
 switchport mode trunk

hostname R1
interface g0/0
 no shutdown
interface g0/0.10
 encapsulation dot1q 10
 ip address 10.0.10.1 255.255.255.0
interface g0/0.20
 encapsulation dot1q 20
 ip address 10.0.20.1 255.255.255.0
```
@quiz
? What does “encapsulation dot1q 10” on g0/0.10 mean?
- The interface has ten ports :: It is a single logical interface.
+ It handles frames with the tag 10
- It is the tenth interface :: The number of the name is free.
- It allows ten different VLANs :: Exactly one.
= The number of the subinterface is only a name. The tag counts.
? After step 8 PCs in VLAN 10 still reach their gateway, those in VLAN 20 do not. Where do you see the cause?
- In `show mac address-table` :: It shows learned addresses, not permissions.
- In the ARP table of a PC :: It only shows that the reply is missing.
- In `show version` :: It names the software.
+ In `show interfaces trunk`
= The VLAN exists, but is not allowed across the trunk.
? Two PCs in different VLANs sit on the same switch. Which way does their ping take?
- Directly through the switch :: The VLANs are separate there.
- There is no way at all :: The router connects them.
+ To the router and back
- Over the native VLAN :: Nobody here uses it.
= That is why this cable becomes the bottleneck. A layer 3 switch avoids it.

%% packet-tracer-native-mismatch | Packet Tracer: find a native VLAN mismatch | 25 | packettracer
@steps
1. Connect two 2960 switches with one cable, *g0/1* to *g0/1*. On both: `vlan 10`, `vlan 20`, then `interface g0/1`, `switchport mode trunk`.
2. One PC per VLAN on each switch: *Fa0/1* with `switchport access vlan 10` and `10.0.10.11` or `.12`, *Fa0/2* with `switchport access vlan 20` and `10.0.20.11` or `.12`, mask `255.255.255.0`. Test: the same VLAN across both switches works.
3. On the first switch only: `interface g0/1`, `switchport trunk native vlan 10`.
4. Wait a minute and read the messages in the CLI of the switch.
5. Read `show interfaces trunk` on both sides and compare the column *Native vlan*.
6. Test again and note which connections still work.
7. Correct it by setting the same unused VLAN on both sides: `vlan 999`, then on g0/1 `switchport trunk native vlan 999`.
@plain Both ends must agree on what an unlabelled frame means. || Two warehouses agree that parcels without a label belong to customer A. If one of them thinks of customer B, the parcels land with the wrong person, and nobody notices.
@proof The message from step 4, then `show interfaces trunk` of both switches after step 7.
* The switch has noticed the difference ~~ NATIVE_VLAN_MISMATCH
* Both sides use VLAN 999 ~~ trunking 999$[\s\S]*trunking 999$
@compare
The same for both switches after step 7. PCs in VLAN 10: `10.0.10.11` and `.12`; in VLAN 20: `10.0.20.11` and `.12`.
```
hostname SW1
vlan 10
vlan 20
vlan 999
interface fa0/1
 switchport mode access
 switchport access vlan 10
interface fa0/2
 switchport mode access
 switchport access vlan 20
interface g0/1
 switchport mode trunk
 switchport trunk native vlan 999
```
@quiz
? Which protocol reports the mismatch in the console?
+ CDP
- ARP :: It asks for MAC addresses.
- DHCP :: It hands out addresses.
- OSPF :: It exchanges routes.
= CDP tells the neighbour its own native VLAN. The message reads “Native VLAN mismatch”.
? A frame from VLAN 10 leaves the first switch untagged. In which VLAN does it land if the other side has native VLAN 1?
- VLAN 10 :: Without a tag the other side cannot know that.
- VLAN 20 :: It is tagged at both ends.
- None, it is discarded :: The receiver does accept it.
+ VLAN 1
= Each side interprets untagged frames by its own setting.
? Why is an unused VLAN recommended as native?
- It makes the trunk faster :: Four bytes do not matter.
+ No user’s frames lack a tag
- VLAN 1 is not possible in trunks :: It is even the default.
- It saves MAC addresses in the table :: The number stays the same.
= It also takes the ground away from double tagging.


%% leaking-trunk | Wireshark: a question without an answer | 25 | wireshark | leaking-trunk
The capture was made on the cable between two switches. Users do not complain. But switch 10.8.99.2 has not reached its neighbour 10.8.99.3 since yesterday.
@steps
1. Open the file. Select packet 1, open *802.1Q Virtual LAN*, right-click *ID* and choose **Apply as Column**.
2. Look at VLANs 10 and 20: does every question get its answer, and with the same tag?
3. Filter for `arp and not (vlan.id == 10 or vlan.id == 20)`. Compare question and answer in the new column.
4. The answer is there, and still the question is asked again every time. Write down your explanation before you go on.
5. Draw both switches and write at each end of the trunk which native VLAN it must have.
@plain The answer arrives, but at the wrong door, because a label is missing. || You send your neighbour a letter with the flat number. They reply without one, and the caretaker puts the letter into flat 1.
@quiz
?input With which VLAN ID does 10.8.99.2 send its question?
+ 99
= The left switch tags VLAN 99.
?input How many frames in the file have no tag at all?
+ 4
= These are the four answers of 10.8.99.3.
? What is the cause?
- The cable loses every second frame :: VLANs 10 and 20 are complete.
+ The right end has native VLAN 99
- The address 10.8.99.3 is used twice :: Always the same MAC address answers.
- VLAN 99 is missing from the allowed list :: The questions cross the trunk.
= For the right switch, 99 is native, so it sends without a tag. The left one puts untagged frames into its own native VLAN.
? Why do the users notice nothing?
- Their PCs correct the tag themselves :: PCs never see a tag.
- They only work in the evening :: The time plays no role.
- The switches use another cable for them :: All VLANs share this one.
+ Their VLANs are tagged at both ends
= Only the native VLANs are affected, and here management lives in one of them.

%% python-tag | Python: build a tagged frame yourself | 30 | python
You put a frame together byte by byte, write it into a file and let Wireshark judge it. Nothing is sent into the network.
@steps
1. Create a file `tag.py` with this content:
```
import struct
dst = bytes.fromhex('ffffffffffff')
src = bytes.fromhex('020000000011')
vlan, prio = 20, 5
tag = struct.pack('!HH', 0x8100, prio << 13 | vlan)
arp = struct.pack('!HHBBH6s4s6s4s', 1, 0x0800, 6, 4, 1,
    src, bytes([10, 0, 20, 11]), bytes(6), bytes([10, 0, 20, 1]))
frame = dst + src + tag + struct.pack('!H', 0x0806) + arp
frame += bytes(64 - len(frame))
head = struct.pack('<IHHiIII', 0xa1b2c3d4, 2, 4, 0, 0, 65535, 1)
with open('tag.pcap', 'wb') as f:
    f.write(head + struct.pack('<IIII', 0, 0, len(frame), len(frame)) + frame)
print(frame[12:18].hex(' '), len(frame))
```
2. Before you run it, work out on paper which four bytes the tag has for VLAN 20 and priority 5.
3. Run `python tag.py` (on Linux and macOS `python3 tag.py`) and compare the printed bytes with your result.
4. Open `tag.pcap` in Wireshark. Does it show the VLAN, the priority and the ARP question correctly?
5. Change `vlan, prio` to `30, 3`, predict the bytes, and run it again.
6. Set the VLAN to 0xFFF. Wireshark shows a number that no switch may use. Which one?
@plain You write the label by hand and have a strict inspector check it. || Like filling in a customs form yourself: after that you know what every field means.
@proof The printed lines from steps 3 and 5.
* The tag for VLAN 20 with priority 5 ~~ ^81 00 a0 14 08 06 64$
* The tag for VLAN 30 with priority 3 ~~ ^81 00 60 1e 08 06 64$
@quiz
?input Which two bytes follow 81 00 for VLAN 20 and priority 5? (four hexadecimal digits)
+ a014
+ A014
+ a0 14
+ A0 14
= 101 0 in front gives a, then 0x014 = 20.
? What does “prio << 13” do in the program?
- It multiplies the VLAN by 13 :: The VLAN stays as it is.
- It waits 13 milliseconds before sending :: Nothing is sent.
+ It moves the priority into the top three bits
- It makes the frame 13 bytes longer :: The tag always has four bytes.
= 16 bits: three for priority, one DEI, twelve for the VLAN. 16 − 3 = 13.
?input Which VLAN number does 0xFFF stand for?
+ 4095
= Twelve ones. 0 and 4095 are reserved.
