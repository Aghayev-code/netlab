== dhcp-messages/packet-fields
Every DHCP message is the same form. Client, relay and server each fill in their fields. || The health insurance form: one part for the patient, one for the doctor, one for the office.
A random number tells each client which answer belongs to it. || At the takeaway you get number 73. When it is called, only you get up.
Either the client has no address and asks for one, or it already has one and wants to keep it. || “A room, please” and “I would like to stay another night” are two different sentences at reception.
The server can call the answer aloud to all or send it to the client directly. || In the waiting room they call your name, or the nurse comes to your chair.
== dhcp-messages/message-types
There are more messages than the four well-known ones: refuse, reject, return, and only ask for information. || At a hotel you can not only check in, but also ask for the breakfast time or hand back the key.
NAK means: this address does not fit here. The client begins again from the start. || You put your home key into the hotel door. It does not fit, so you go to reception.
If the new address is already in use, the client refuses it and gets another one. || You open the door of your hotel room, and somebody is lying in the bed. Back to reception.
Most devices simply disappear without returning the address. It becomes free only when the time is up. || Guests who leave without checking out. The room stays blocked until the booking ends.
After a restart two messages are enough, because the client only confirms its old address. || The regular guest just says, “As always.” – “Of course.”
== lease-lifecycle/t1-t2-expiry
At half time the client asks its server, later all servers, and at the end it must give the address back. || A library book: at half time you extend it at your branch, later at any branch, and in the end you have to return it.
If the server fails, at first only new devices notice. The others follow little by little. || The bakery has closed. Those who still have bread notice nothing until tomorrow.
You have half the lease time for the repair. With long leases that is comfortable, with short ones not. || With a full tank you find the next petrol station at leisure. With the lamp already on, it becomes exciting.
== lease-lifecycle/choosing-lease-times
Those who have left still occupy their address until the time is up. So many visitors need short times. || In a café with a two-hour limit there are always seats free, although many come.
Fixed PCs: days. Laptops: hours. Guests: an hour or so. || Permanent parking for residents, two hours for customers, ten minutes in front of the school.
Before a change make the time shorter in good time. Then everybody asks again sooner. || Before the club moves, you tell the members to look at the notice board daily and not only once a month.
== dhcp-scopes/ranges-and-reservations
Each kind of device has its own range of addresses in the subnet. || In the car park there are fixed zones: staff, customers, deliveries.
With a reservation the device always gets the same address, but it is managed centrally. || The regular guest has “their” table. It is written in the restaurant’s book and not in the guest’s pocket.
Whether a reservation lies inside or outside the pool depends on the product. Look it up. || In some cinemas the reserved seats are part of the normal rows, in others they have their own row.
== dhcp-scopes/utilisation
Measure how full the pool is, and warn before it is empty. || The fuel gauge has a lamp that lights up before the car stops.
Clean up, shorten the time, enlarge the range, or divide the network. In this order it takes longer and longer. || Fridge full: throw out old things, shop more often, buy a larger one, or get a second.
Many addresses gone in a minute from one socket: that is not a rush but an attack. || Fifty reservations in one minute, all from the same phone. Nobody is that popular.
== dhcp-options/essential-options
Options are numbered extras. If one is wrong, it shows a typical fault. || A furniture kit in which one bag of screws is missing: the cupboard stands, but the door does not close.
Set general things once at the top, special ones further down. The more specific one wins. || House rule: bed at nine. For the eldest: at ten. For tonight: at eleven.
A wrong option spreads slowly, because each device asks again at a different time. || If the wrong date is printed in the school calendar, not all the parents turn up wrongly on the same day.
== dhcp-options/provisioning-and-classes
A new phone learns from DHCP where its settings are. You only plug it in. || The new employee gets a note at reception: “Third floor, Ms Novak will explain everything.”
A PC without a system can start over the network. The answer names the server and the file. || The cook arrives without a recipe, and a note says: “Cookbook, shelf 4, page 20.”
The device says what kind it is, and the server gives it fitting settings. || “Vegetarian, please” – and you get a different menu from the others at the table.
== dhcp-relay/relay-and-giaddr
The relay takes the call from one network and carries it as a normal letter to the server. || Grandma does not write e-mails. She tells you, and you write for her.
The relay adds its own address. From this the server knows which network the client is in. || The operator says, “A call from Baku for you.” So you know which price list applies.
Three things are needed: the relay in the right place, a matching range, and a way back. || For the delivery you need someone to take the order, goods in stock and your address.
== dhcp-relay/placement-and-option-82
The relay belongs where the gateway is. If the gateway moves, the relay has to move too. || When the shop moves, the bell at the door has to move as well.
The switch adds a note about which socket the question came from. || On the restaurant order it says “table 14”, not only “soup”.
One device adds this note, the next one is suspicious and throws everything away. You have to teach it. || The new doorman does not know the stamp of the other gate and turns away honest visitors.
== dhcp-server-setup/kea-from-zero
Answer six questions first, then type. || Before you order a kitchen, you measure the walls. Otherwise the fitter stands there with the wrong cupboard.
The file contains nothing but these answers. What applies to all stands at the top. || A notice in the stairwell applies to everyone, a note on a flat door only to this flat.
A check finds typing errors, but not every fault. So look at the log after the start. || A spelling checker accepts “meat at nine” even if you meant “meet at nine”.
It is finished when a client can really work with its address. || A new door is finished when you have unlocked it from outside, and not when it stands in the frame.
== dhcp-server-setup/windows-and-router
Windows asks the same questions. In a company network it also needs a permission before it may speak. || A new employee can sit at the counter, but may only serve customers once the manager has signed.
The router gives out everything you do not forbid. So forbid first. || Before you let children loose on the buffet, you put the birthday cake away.
Choose the place so that one fault does not take too much with it. In every network one is responsible. || One key keeper per building. If there were two who do not talk to each other, one flat would be let twice.
Test with a newcomer and write down what your successor must know. || You let a guest find the way with your directions. You yourself know it, so you do not notice what is missing.

== dhcp-high-availability/split-and-failover
Two servers with the same range that know nothing of each other give out addresses twice. || Two travel agents sell the same seat because each has their own list.
Simple solution: each server gets its own part of the range. || Agent A sells rows 1 to 16, agent B rows 17 to 20. No quarrel, but B soon has none left.
Better: both know the same list and keep each other up to date. || Two tills with the same stock system. If the last ticket is sold here, the other one knows it too.
== dhcp-high-availability/backup-and-restore
A server without memory gives out addresses that are already in use. || After losing the reservation book, the hotel gives rooms to new guests while others are asleep in them.
Back up the list, and let the server ask before it gives out an address. || Knock on the door before you hand over the room key.
When moving to a new server take everything along, also the leases, and check it with a few devices. || When changing doctors, you take your file along and not only your name.
== dhcp-security/rogue-and-starvation
The client believes the first to answer, even if it is an attacker or a forgotten home router. || The first taxi driver at the airport grabs your suitcase. Licensed or not, you are sitting in the car.
Compare the server address with the right one. If only some are affected, think of a second server. || Some guests got a different menu with strange prices. So someone else is handing out menus.
Via the wrong gateway’s MAC address you find the port and thus the device. || Follow the cable of the strange lamp, and you find who plugged it in.
If an attacker takes all addresses, nobody else gets one. Limits per port help. || One person takes all the free newspapers. “One each, please” would have been a good sign.
== dhcp-security/snooping
The switch lets DHCP answers through only from the ports you trust. || Only people with a staff badge may hand out food in the canteen.
Every port on the way to the server must be trusted, also the uplinks. Forgetting one stops everybody. || If one of the doors on the kitchen’s way to the hall is locked, everybody goes hungry.
The switch notes who has which address on which port. Other protective functions use this list. || The guest list at the door is also used by the cloakroom and by the bar.
== dhcpv6/duid-and-sarr
DHCPv6 has different names, ports and identifiers, though the idea is the same. || In another country you also drive a car, only on the other side.
DHCPv6 does not tell the gateway. Only the router itself does. || The hotel gives you the key, but the way to the lift is on a sign in the hall.
The device has one identifier for itself, not for each network card. || Your customer number stays the same, whichever phone you ring from.
If both sides agree, two messages are enough instead of four. || “The usual?” – “Yes.” You do not have to look at the menu.
== dhcpv6/prefix-delegation
The router asks for a whole block and divides it among its networks. || You rent an entire floor and decide yourself which room is for what.
On the inside, you refer to the block by a name, so it does not matter if it changes. || On the invitation it says “at our place”. If you move, you do not have to print new ones.
If the block changes, the old addresses must be cancelled, otherwise there are gaps. || After moving, you tell the post office that the old address is no longer valid.
== dhcp-dns-integration/dynamic-updates
When a device gets an address, its name can be entered in DNS at the same time. || When you move in, someone writes your name on the bell on the same day.
Not everyone may write names, otherwise a stranger calls their laptop “fileserver”. || If every visitor could screw on their own name plate, soon three doors would say “director”.
A fingerprint prevents two devices from fighting over one name. || At the lost property office you must describe the bag before you get it.
== dhcp-dns-integration/stale-and-scavenging
Old names remain if nobody deletes them, and lead to the wrong device. || The name on the bell is still that of the previous tenant. Your visitor rings, and a stranger opens.
Either the server deletes the name when the time is up, or a cleaning run removes old ones. || Either you take down the poster after the concert, or the town clears the wall once a month.
Be careful when switching it on: first look at what would be deleted. || Before the clear-out you look into the boxes. Grandma’s photos are sometimes in the one marked “old stuff”.
== dhcp-troubleshooting/missing-message
See which message was the last to come. The fault lies right after it. || In a relay race you see who still had the baton. Look between that runner and the next.
Set a fixed address as a test. If it works, only DHCP is at fault. || If the coffee machine works when you fill in water by hand, only the water pipe is broken.
Some traps are typical: the port starts too slowly, the firewall blocks, or the relay is missing. || Cake did not rise: baking powder, oven temperature, or opened too early. It is almost always one of the three.
== dhcp-troubleshooting/partial-and-intermittent
Ask who, where and since when. The three answers usually lead to the cause. || At the doctor’s: “Where does it hurt, since when, and does anyone else in the family have it?”
The times show a pattern. Problems in the morning have different causes from those exactly one day after a change. || If the dog barks every day at ten, it is the postman and not a burglar.
Faults that come and go are found by recording and not by watching at random. || You put up a wildlife camera. Sitting in the bush every night would be tiring.

== dhcp-troubleshooting/log-beside-capture
From outside you only see that there is no answer. The reason is in the server’s diary. || Nobody opens the door. Whether they are out, asleep or angry can only be told by those inside.
A line in the log says who, which conversation, and what was decided. || A receipt: customer number, order number, result. With the order number you find everything else.
Ask in the middle, and every answer removes half of the causes. || To find the blown bulb in a chain of lights, you test in the middle first.
One refusal is normal. If it repeats itself endlessly, two servers are contradicting each other. || One parent says yes, the other says no, and the child walks back and forth between two rooms.
