== end-devices/network-adapter
The network card translates between the computer’s data and the signals on the cable or in the air. || An interpreter at a conference: on one side they hear English, on the other they speak French. Both sides understand only their own language.
The card listens to everything but passes on only what is meant for it, for its group, or for everybody. || In a waiting room many names are called. You look up only at your own name or when everyone is addressed.
Both ends of the cable agree on the best speed they have in common. The slower one decides. || Two hikers walk together at the speed of the slower one, however fit the other is.
== end-devices/host-types
Clients, servers and small smart devices all speak the same protocols, but need different care. || Bicycle, lorry and tram use the same street and the same traffic lights, yet each needs a different workshop.
Many people depend on a server, so it gets a fixed address and spare parts that take over. || A hospital has a fixed address and an emergency generator. Your garden shed needs neither.
Cameras and door locks are computers too. Because nobody sees them that way, nobody updates them. || The back door that everyone forgets to lock, because “it is only the back door”.
== hubs/repeaters-hubs
A repeater refreshes a weak signal and sends it on. It does not understand anything in it. || In a long queue you pass on a sentence to the person behind you, word for word, without knowing the language.
A hub sends everything to everyone. All share the speed, and all can listen. || A family with one phone line and several handsets: anyone who picks up hears the conversation.
All devices that can disturb each other by speaking at the same time form one collision domain. || People in one room talk over each other. In two separate rooms, two conversations are possible.
== hubs/csma
Listen first, speak only when it is quiet, and if two start together, both stop and wait a random time. || Two people meet in a doorway, both step aside to the same side, laugh, and one waits a moment longer.
A frame must be long enough that the sender is still talking when the crash report comes back. || If you say only “Hi” into a bad line, you hang up before you hear that nobody understood you.
A radio cannot hear others while it sends. So Wi-Fi avoids collisions and asks for a confirmation instead. || While you are shouting, you cannot hear whether someone else is shouting too. So you wait for a nod.
== switches/mac-learning
The switch looks at who is sending and remembers the port. Then it looks up the receiver; if unknown, it asks everywhere. || A new teacher learns names when children speak up. Until then the teacher asks the whole class, “Who is Lena?”
The first message goes to everybody. After the answer the switch knows both, and the talk becomes private. || The first time you look for a colleague you ask the whole floor. The second time you go straight to their desk.
What is not used is forgotten after about five minutes. Whoever moves is learned anew at the new place. || The barista knows your usual order while you come daily. After a long absence you have to say it again.
== switches/switch-types
A simple switch just works. A managed one can be set, watched and divided, and must be looked after. || An extension lead needs no instructions. A fuse box has labels, switches and someone who knows it.
VLANs turn one switch into several separate ones. To get from one to another you need a router. || One office building, several companies on the same floor. Their doors do not connect; you go through reception.
The data sheet tells you how many ports, how much power and how much total traffic the switch can handle. || When buying a stove you look at the number of plates, but also at whether your kitchen’s power supply can take all of them at once.
== routers/router-role
A switch connects devices in one network. A router connects whole networks with each other. || The corridor connects the rooms of one flat. The stairwell connects the flats.
The router unpacks the outer cover, reads the destination, counts down the life of the packet and packs it anew. || At the airport your suitcase is taken off one plane, its label is read, and it is put on the next one.
The hub repeats, the switch reads the envelope, the router opens it and writes a new one. || A loudspeaker, a postman, and a customs office that repacks every parcel.
Every interface of a router belongs to a different network. The same network twice would be confusing. || If two different exits had the same street name on the sign, no driver would know which one to take.

== routers/routing-decision
A route is known because it is directly connected, because someone entered it, or because it is the last resort. || You know your own street by living there, the way to work because someone showed you, and for the rest there is a sign “all directions”.
If several routes fit, the most precise one wins, not the first. || Two signs: “France” and “Paris, 5th district”. If you want to go to that district, you follow the more exact one.
Every direction is decided separately. A reply can fail even though the question arrived. || You find your friend’s house easily, but on the way back a one-way street is closed.
== access-points/ap-role
An access point translates between Wi-Fi and cable. It belongs to the same network as the switch behind it. || A conveyor belt that begins outside the warehouse and continues inside: the parcels do not notice the wall.
The access point calls out its name, the device registers, and only after the key check does it get an address. || At a hotel you see the sign, go to reception, show your booking, and only then receive a room number.
Many access points can share one network name. Each has its own technical address, and your device picks one. || A bakery chain: the same name above every door, but each shop has its own address. You go to the nearest.
== access-points/wireless-planning
More transmission power does not help if the phone’s answer is too weak to get back. || You shout with a megaphone across the valley. The other side hears you, but you still cannot hear their answer.
With many access points one central place should hold the settings, otherwise you repeat each change forty times. || A headteacher sends one notice to all classrooms instead of writing on forty blackboards.
Use WPA3, or WPA2 with a long passphrase. Older methods are as good as no lock. || A paper lock on the garden gate shows good will, but it stops nobody.
== firewalls/firewall-basics
The rules are read from the top. The first one that fits decides, and nothing below it matters. || The doorman has a list: “Ms Brown: no entry”, below it “all employees: enter”. Ms Brown stays outside, employee or not.
A modern firewall remembers who inside asked for something and lets only the answer back in. || The doorman saw you order a pizza. So the delivery is let in; a pizza nobody ordered is not.
The firewall writes down who has called whom. Whoever is on the list gets in, everybody else is asked for the rule. || The porter lets you back in after lunch because he saw you leave. A stranger who says “I was only at lunch” stays outside.
Networks are grouped by trust. Rules are written between groups, not for each single device. || At a concert there are the street, the hall and backstage. The staff check at the passages, not at each seat.

== firewalls/security-appliances
An ordinary firewall looks at address and port. A next-generation firewall also looks at what is really inside. || The first guard checks only the address on the parcel. The second one also puts it through the X-ray machine.
An IDS watches and warns. An IPS stands in the way and stops, and can therefore stop the wrong thing too. || A smoke detector makes a noise. A sprinkler puts water on it, even if it was only burnt toast.
A forward proxy speaks for the users, a reverse proxy speaks for the servers. || Your assistant makes calls for you; a company’s receptionist answers calls for the company. Both stand in between, on different sides.
== servers-services/infrastructure-services
DNS and DHCP are programs, not boxes. One machine can offer several, and one service can run on several machines. || “The bakery” and “the post office” can be two counters in the same village shop.
When a service like DHCP or DNS fails, not everybody notices at once, because old answers are still valid. || The water is cut off, but the flats with a full kettle still make tea. The complaints arrive one after another.
Look which ports are open on the server itself before you search for the fault in the network. || Before you complain about the road to the shop, check whether the shop is open at all.
== servers-services/scaling
A load balancer gives several servers one common address and sends each visitor to a free one. || At the bank there is one queue and several counters. The display tells you which one is free.
A NAS offers finished files and folders, a SAN offers raw storage that looks like a built-in disk. || One is a library where you borrow books. The other rents you an empty room where you build your own shelves.
Capacity asks how much is possible at once. Availability asks whether it still runs when something fails. || Two lifts that are both always full move many people. If one breaks, you see that there was no reserve.
== edge-devices/modem
A modem translates the signals of your home network into those of the provider’s line, and back. || A travel adapter for your plug: the electricity is the same, but the socket abroad has a different shape.
DSL, cable, fibre, mobile and satellite differ in speed, in reach and in delay. || Bus, train, car or ferry: all take you to town, but which one is good depends on where you live.
There is one point where the provider’s responsibility ends and yours begins. Find out on which side the fault is. || The water company repairs the pipe up to your meter. The dripping tap behind it is yours.
== edge-devices/home-router
The box at home is router, switch, access point, firewall, DHCP and DNS helper in one. || A Swiss army knife: practical and enough for the picnic, but a cook uses proper knives.
All your devices share one public address. The router remembers who asked for what. || One doorbell for a shared flat. The person at the door remembers who ordered which parcel.
Change the password, install updates, use good encryption and switch off what you do not need. || When you move in, you change the lock, shut the windows and do not leave a key under the mat.
== infrastructure/structured-cabling
From the desk, a flexible cable leads to the wall, a fixed one to the cabinet, and another flexible one to the switch. || The power in your home: the lamp has a flexible lead, the wall a fixed cable, and in the basement there is a panel.
Label every socket and every cable at both ends. Otherwise a small fault becomes a long search. || Moving house with 40 boxes and no writing on them: the coffee machine is always in the last one.
Cables suffer from sharp bends, squeezing, bad plugs and being too long. They often work a little, and that is worse. || A kinked garden hose still gives water, just less. You look at the tap for a long time before you look at the hose.
Eight wires must sit in the same order at both ends, and each pair must stay a pair. || In a dance, it is not enough that all eight people are in the hall. The right partners must hold hands.

== infrastructure/power-and-environment
The network cable can also carry electricity for phones, cameras and access points. The switch must have enough power for all. || One extension lead can feed many lamps. But if you add the heater, the fuse blows.
A UPS bridges a short power cut and gives time to shut down properly. It is not a power station. || The torch in the kitchen drawer is for finding the fuse box, not for reading all night.
Cool air, dry rooms, order and locked doors keep devices alive. || Milk left beside the stove goes off. It is not the milk’s fault.
First find out whether it is running at all. Only then ask what it has been told to do. || If the car does not start, you look at the battery before you argue about the route.

== design/hierarchy
One layer connects people, one gathers and sets rules, one moves everything quickly. || Village road, main road, motorway. Each is built for its own traffic, and nobody has a driveway onto the motorway.
A small company combines the upper two layers, because three would only cost money. || In a small restaurant the owner is cook and boss. Only a hotel needs a kitchen manager.
Many ports share one line upwards, because hardly ever do all need full speed at the same time. || A block of 100 flats has two lifts, not 100. That is fine, except on moving day.
Choose the device by its task: same network, different networks, rules, or radio. || You take a screwdriver for screws and a hammer for nails. The hammer also gets screws in, but not well.
== design/management
A device can be reached by a direct cable or over the network. Use encrypted ways for daily work, the cable for emergencies. || You usually enter through the front door. The spare key at your neighbour’s is for the day the lock is stuck.
If you change the device you are connected through, you can lock yourself out. Plan a way back first. || Before you lock the car from inside to test it, make sure that the key is not on the seat outside.
Backups, logs, monitoring and updates are not extras. They are what keeps a network running. || A car needs oil and inspections. Whoever saves on them pays for the tow truck later.

== device-access/console-and-cli
A brand-new device has no address, so you plug a cable straight into it. || A new flat has no bell yet. You have to go to the door and knock.
The sign in front of the cursor shows in which room you are. Each command works in one room only. || You can shout for a pancake in the bathroom as long as you like. Cooking happens in the kitchen.
Ask the device who it is and what it is doing, before you give it orders. || A new doctor first asks and examines, and does not begin with the operation.
== device-access/backup-and-replace
Keep a fresh copy of the settings in another place, and keep it secret. || The spare key does not hang on the inside of the same door.
Let the computer find the differences. It does not get tired. || In a puzzle with two pictures, it would be nice if somebody circled the five differences at once.
Prepare the new device in peace, then exchange it quickly. || Actors change their costume behind the stage, not in front of the audience.
