== address-structure/bits-and-octets
For us an address is four numbers, for the computer one long number of 32 bits. || We say “half past two in the afternoon”, the clock counts 52,200 seconds since midnight.
The prefix says how many bits belong to the network. The rest is for the devices in it. || In a phone number the first digits are the area code. How long it is, you have to know.
The first address of a block is its name, the last one calls everyone. Neither belongs to a device. || The number on the front of the building is not a flat, and “to all residents” is not a tenant.
== address-structure/mask-notations
Prefix, mask and wildcard say the same thing in three ways. || “Half”, “50 %” and “0.5”: three spellings, one amount.
In a mask only nine numbers are possible, because ones always stand together at the front. || A thermometer fills from the bottom without gaps. There is never a filled part above an empty one.
To convert, count full eights and add the rest from the short list of nine values. || 21 eggs are two boxes of eight and five single ones. The boxes you count at once, only the rest needs a look.
== classful-history/classes
In the past the first number of an address decided how large the network was. || Once there were only three clothing sizes, and the first letter on the label told you which.
Three sizes did not fit: one was much too small, the next much too large. || For five eggs you had to buy either four or a hundred. So most of them went bad.
Classes are history, but people still use the words. “Class C” usually means /24. || We still “dial” a number, although phones have had no dial for a long time.
== classful-history/cidr
Since CIDR the size is written next to the address, and any size is possible. || Fabric is now sold by the centimetre and no longer only in three fixed lengths.
Many small networks side by side can be announced as one large one. || Instead of listing 16 house numbers, you write: “numbers 112 to 127, please turn left here.”
If several entries fit, the most exact one wins, even if a larger one exists. || “Deliver all parcels to the reception, but those for Ms Kaya directly to her.” Ms Kaya’s go to her.
== private-public/rfc1918-registries
Three ranges may be used by everybody at home or in the company. They are not valid on the Internet. || Every school has a room 12. Inside the school that is clear, on a letter it is not enough.
Do not take the ranges that every home router uses, otherwise VPN users have two networks with the same name. || If you name your dog Max and the neighbour does too, both come running when you call.
Public addresses are handed out from the top down, and you can look up who has which. || Land is registered: from the state to the town to the owner, and the land register shows who it is.
== private-public/overlap
If two companies use the same private addresses, no router can tell them apart. || After the merger there are two offices with the number 101. Post for “101” ends up at random.
The clean solution is to renumber one side. It is a lot of work, but then there is peace. || One of the two streets with the same name gets a new one. Everyone has to change their papers, but only once.
Translating is quick, but everyone has to remember forever that addresses look different on the other side. || You give the second Max a nickname. It works, as long as everybody knows the nickname.
== special-ranges/loopback-linklocal-multicast
127.x.x.x is always your own computer. The packet never leaves it. || Writing a note to yourself and sticking it on your own fridge: the post office never sees it.
169.254 is an emergency address a computer gives itself when DHCP does not answer. || You find no name badge at the conference, so you write one yourself on a piece of paper.
Addresses from 224 upwards mean groups, not devices. || “To the choir” is no person. Everyone who sings in it feels addressed.
== special-ranges/bogons
Some sender addresses cannot be true on the Internet. Such packets are faulty or forged. || A letter from “the Moon, 3rd floor” may go straight into the bin.
At the outer door throw away everything whose sender cannot be right. || The doorman does not let in a man who claims to live in your flat, for you are at home.
Also check what leaves your network. Only your own addresses may be on it as sender. || In the company’s outgoing post, no letter should carry another company’s letterhead.
== unicast-broadcast/broadcast-types
You can call to everyone on your own link, or to everyone in a certain network. || “Hey, everybody in this room!” and “Attention, everybody on the second floor!”
Routers no longer deliver calls to whole foreign networks, because this was used for attacks. || After too many prank calls, the switchboard no longer connects callers to “all extensions”.
Services that shout to find each other stop working as soon as a router stands in between. || Calling “dinner’s ready!” works in the flat, but not across the street. There you have to phone.
== unicast-broadcast/anycast
The same address exists in many places on purpose. You automatically reach the nearest one. || You dial the emergency number anywhere in the country and reach the station in your region.
Short ways, and if one place fails, another one takes over. || If the nearest bakery of the chain is closed, you go to the next, under the same name.
In a long conversation you may suddenly land at a different place that knows nothing about you. || You call the hotline again, get another employee, and tell the whole story from the beginning.
== address-assignment/assignment-methods
Fixed by hand, always the same through DHCP, or any free one: choose by the role of the device. || The boss has a fixed parking space, the night nurse a reserved one, and visitors take what is free.
Addresses given by hand must not lie in the DHCP range, otherwise one is given out twice. || If you sit in a cinema without a ticket, sooner or later someone comes who has booked your seat.
Use the same pattern everywhere, so that an address tells you its role. || In every hotel of the chain the breakfast room is on the ground floor. You need not ask.
== address-assignment/conflict-detection
Before using an address, a computer asks whether anybody already has it. || “Is this seat taken?” you ask before you sit down.
With two devices on one address, it works sometimes and sometimes not, depending on who answered last. || Two people with the same phone number: each call reaches one or the other.
Switch off the known device and ask again. Whoever still answers is the second one. || Your doorbell rings although you have removed the button. So there must be a second one somewhere.
== host-configuration/windows-address
Save the old values before you change them. They are your way back. || Before you take a shelf apart, you take a photograph of it.
One command sets the address for good. Afterwards ask whether Windows really uses it. || You put your name on the doorbell, and then you step outside and press it once.
Going back means three things: address, gateway and name server. Whoever forgets one will meet it again. || When you move out, you hand back the flat, the cellar and the letter box key, not only the front door key.
== host-configuration/linux-address
What you set with `ip` applies at once, and is forgotten at the next start. || A note on a whiteboard: everybody sees it now, and the cleaner wipes it off in the evening.
What is to last belongs in the file of the program that manages the card. || An appointment only counts when it is in the calendar that the family really uses.
Try a change so that it undoes itself if nobody confirms it. || A lift that returns to the ground floor by itself if nobody presses a button.
== host-configuration/router-and-rollback
A router has a memory for now and one for the next start. They are only equal if you copy them. || Changes to a text on the screen are lost in a power cut if you have not saved them.
Build the new way first, try it, and only then remove the old one. || You only throw away the old key once the new one has opened the door.
Agree on a time at which everything goes back by itself, in case you are locked out. || “If I have not called by six, please come and fetch me.”
== neighbour-and-duplicate/arp-entry-life
An entry can be fresh, old but usable, or without any answer. Only the last one is a fault. || Bread from today, bread from yesterday, and an empty bread bin.
PC, switch and router forget at very different speeds. The router often remembers the longest. || The neighbour notices your new car at once, the insurance company only after the letter.

== address-planning/hierarchical-plan
In a good plan the address itself says where a device is and what it is for. || Room 314: third floor, room 14. You find it without a plan.
If each site has one connected block, one line in the table is enough for it. || “All of flats 1 to 40: staircase A” is easier than 40 signs.
Leave generous gaps. Private addresses cost nothing, moving later costs a lot. || When planting a small tree you leave space around it, not only for today’s size.
Ask, choose a block, divide by site, divide by function, write it down. In this order the plan almost makes itself. || Before furnishing a house you count the people, choose the plot, draw the floors, then the rooms, and only then buy the beds.
== address-planning/ipam
A list of all addresses prevents two people from giving out the same one. || A calendar for the meeting room. Whoever just looks in and sees nobody has not booked it.
For a few addresses a table is enough. With more you need a tool that remembers and checks. || A shopping list on paper is fine for you, but not for a supermarket’s warehouse.
Compare the list with reality regularly. Differences are the interesting part. || Once a year the shop counts its stock. What is on paper but not on the shelf raises questions.
== ip-on-interfaces/interface-types
A loopback address belongs to the whole router and not to one cable. So it stays reachable if one cable fails. || Your mobile number works no matter by which door you left the house.
A switch forwards without an address, but to manage it you need one. || The lift works without a phone. For the technician to be able to call it, it needs one.
A second address on the same interface helps during a move, but should not stay for ever. || For a few weeks after moving, both names are on the letter box. After a year it only confuses the postman.
== ip-on-interfaces/p2p-links
Between two routers two addresses are enough. /31 gives exactly these, /30 wastes two more. || For a table for two you do not have to reserve four chairs.
Take all router links from one block, so that you can find them again and handle them together. || All spare keys hang on one board, not in different drawers.
Both ends need the same mask. If not, it works at first and causes trouble later. || Two people carry a table and count differently: one to three, the other to four. The first steps still go well.
== header-in-practice/dscp-ttl
A mark in the header says how urgent the packet is. It helps only if the routers respect it. || A “fragile” sticker protects the glass only if the person carrying the box reads it.
Do not believe every mark. Decide whose you accept and remove the others. || If every passenger could write “first class” on their own ticket, the class would soon be worthless.
On the Internet nobody has to respect your marks. They count only in your own network or by contract. || Your priority pass is valid in your company’s canteen, not in the restaurant next door.
== header-in-practice/fragmentation-options
A packet that is too large is cut up. Offset and flags tell the receiver how to put it together. || A long letter in three envelopes: “page 1 of 3”, “page 2 of 3”, “last page”.
Only the first piece carries the port. That makes checking hard, and one lost piece spoils all. || Only the first of three boxes has the label. If it gets lost, the other two are of no use to anyone.
Extra options in the header are hardly used today and are often blocked, because they can be misused. || A side door that nobody uses any more: it is safer to brick it up.
== ipv4-troubleshooting/mask-gateway-faults
A wrong address, mask or gateway each causes a different picture. Look at what still works. || No light, no water or no heating: each points to a different tradesman.
The reply needs correct settings too. So always check the other side as well. || Your letter arrived, but the friend wrote the answer to your old address.
Go in a fixed order: own values, neighbour, gateway, beyond. Then you overlook nothing. || Looking for your keys, you begin with your pockets and not with the lost property office.
Every fault leaves its own pattern in four simple tests. Compare the pattern, do not guess. || A doctor notes temperature, pulse and pain, and only together do they name the illness.
== ipv4-troubleshooting/two-gateways
A computer uses only one way out at a time, the one with the lowest cost. || You have two front doors, but you always leave by the one nearest to the stairs.
A reply can leave by a different door from the one the question came in by. Then it often never arrives. || Somebody rings at the front, and you call your answer out of the back window.
One exit for everything unknown, and exact directions for the rest. || “Everything to the main post office, only letters for the castle go to the porter.”

== ipv4-troubleshooting/duplicates-proxyarp
Ask from two places who owns the address. If the answers differ, it exists twice. || Two people describe “the new neighbour” completely differently. So there are two of them.
A router may answer for others and thereby hide a wrong setting. || A helpful colleague always answers your misdirected mails, so you never notice that you have the wrong address.
If many addresses show the same MAC address, the router is answering for all of them. || Ten different names, but always the same voice on the phone: that is a secretary’s office.
