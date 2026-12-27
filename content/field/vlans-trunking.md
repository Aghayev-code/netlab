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
+ Traffic of the native VLAN
- Faulty packets
- Broadcasts
- Packets from VLAN 0
= The native VLAN crosses the trunk without a tag.
? What do packets 13 and 14 show?
+ The router moved the ping from VLAN 20 to VLAN 10
- The switch copied the ping :: The TTL fell by one, and only a router does that.
- A loop
- Two different PCs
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
5. PCs: addresses from their network and the router as gateway.
6. Test inside a VLAN, then between them.
7. Check with `show vlan brief`, `show interfaces trunk` and, on the router, `show ip route`.
8. Provoke the fault: `switchport trunk allowed vlan 10` on the switch. Which test fails now?
@plain VLANs divide one switch into several. To get from one to the other you need a router. || Two flats in one house without a connecting door: to visit the neighbours, you go out through the stairwell.
@quiz
? What does “encapsulation dot1q 10” on g0/0.10 mean?
+ This subinterface handles frames with the tag 10
- The interface has 10 ports
- It is the tenth interface
- Ten VLANs are allowed
= The number of the subinterface is only a name. The tag counts.
? After step 8 PCs in VLAN 10 still reach their gateway, those in VLAN 20 do not. Where do you see the cause?
+ In `show interfaces trunk`, list of allowed VLANs
- In `show mac address-table`
- In the ARP table of a PC
- In `show version`
= The VLAN exists, but is not allowed across the trunk.
? Two PCs in different VLANs sit on the same switch. Which way does their ping take?
+ Over the trunk to the router and back over the same cable
- Directly through the switch
- It is not possible at all
- Over the native VLAN
= That is why this cable becomes the bottleneck. A layer 3 switch avoids it.

%% packet-tracer-native-mismatch | Packet Tracer: find a native VLAN mismatch | 25 | packettracer
@steps
1. Connect two switches with one cable. Create VLAN 10 and 20 on both and make the connection a trunk on both sides.
2. One PC per VLAN on each switch. Test: the same VLAN across both switches works.
3. On the first switch only: `interface g0/1`, `switchport trunk native vlan 10`.
4. Wait a minute and read the messages in the CLI of the switch.
5. Read `show interfaces trunk` on both sides and compare the column *Native vlan*.
6. Test again and note which connections still work.
7. Correct it by setting the same unused VLAN on both sides, for example 999.
@plain Both ends must agree on what an unlabelled frame means. || Two warehouses agree that parcels without a label belong to customer A. If one of them thinks of customer B, the parcels land with the wrong person, and nobody notices.
@quiz
? Which protocol reports the mismatch in the console?
+ CDP
- ARP
- DHCP
- OSPF
= CDP tells the neighbour its own native VLAN. The message reads “Native VLAN mismatch”.
? A frame from VLAN 10 leaves the first switch untagged. In which VLAN does it land if the other side has native VLAN 1?
+ VLAN 1
- VLAN 10 :: Without a tag the other side cannot know that.
- VLAN 20
- It is always discarded
= Each side interprets untagged frames by its own setting.
? Why is an unused VLAN recommended as native?
+ Then no user’s traffic crosses the trunk without a tag
- It makes the trunk faster
- VLAN 1 cannot be used in trunks
- It saves MAC addresses
= It also takes the ground away from double tagging.
