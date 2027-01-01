== qos/classification-queuing
Priority helps only when there is a queue. It creates no extra capacity. || At an empty till “let me go first” makes no difference.
Voice needs punctuality, files need quantity. Each class gets what matters to it. || Ice cream has to arrive quickly, gravel may take its time.
Mark at the entrance, where you know the device, and trust the mark from then on. || At the hospital entrance you get a coloured wristband. Nobody examines you again at each door.
Different queues: one for all, one always first, or shares for each. || One queue, a lane for emergencies, or “three from the left, one from the right”.
The priority lane must remain small, otherwise it is no longer one. || If every second car has a blue light, no ambulance gets through.
== qos/designing-classes
Few classes that everyone understands. And begin with what can wait. || Before guests arrive you do not sort the whole flat. You first clear away what is lying in the way.
Count how many talk at the same time, not how many telephones there are. || A house has 40 residents, but the lift is planned for the morning, not for all 40 at once.
The mark has to be translated at every border, and can get lost there. || A suitcase with a “fragile” sticker in three languages. In the fourth country nobody can read it.
Whoever has never tried it under load only hopes. || A fire drill shows that the emergency exit is locked. The plan on the wall did not say so.

== qos/shaping-policing
One lets the surplus wait, the other throws it away. || “Please wait outside” or “sorry, full” – the club can do either.
Slow down yourself before the provider does it blindly. || Better to brake yourself before the bend than to be braked by the wall.
What has already arrived you can no longer sort. Only the sender can go slower. || You cannot tidy the letter box before the postman throws everything in.
Give an early warning before the queue is full. || The petrol lamp comes on before the tank is empty and not after that.
== mpls/labels-lsp
The first router sticks on a label, and the others look only at the label. || At the airport the suitcase gets a strip with a code. Nobody reads your address after that.
The core needs no knowledge about customers and can steer traffic deliberately. || The baggage belt does not know who you are. That is exactly why it works for everyone.
Different protocols distribute the labels. Newer ones do with fewer. || The luggage tags are printed by the airline, by the airport, or already at home.
Several labels: the outer one leads through the network, the inner one to the customer. || The container has a number for the ship, the box inside one for the shop.
== qos-shaping/aqm-and-path
A queue that is too long helps nobody. Everyone gets something, but much too late. || A restaurant that accepts every guest: nobody is turned away, and everybody waits two hours for the soup.
Say early that it is getting tight. Then the senders become slower before everything is jammed. || The sign “traffic jam in 5 km” helps more than the brake lights directly in front of you.
Each station has its own task, in both directions. || In a relay race it is not enough if the first runner is fast. And on the way back everything starts again.
For a rush at noon you need order. If it is full all day long, you need a bigger shop. || One queue at the baker’s on Saturday morning is normal. Every day from eight to five means: a second counter.
== mpls/label-operations
A small sticker with four pieces of information: number, class, “last one” and remaining steps. || A luggage tag: flight number, priority, “final destination”, and how many changes are left.
The map says where to go. But the parcel only moves on if the next one also knows the number. || The sat nav shows the new motorway. But the toll gate there does not know your badge yet.
Every sticker makes the parcel a little thicker. So the letter box has to be larger. || Whoever wraps a present twice needs a larger bag.
Do not test the road next to it, but the one the customers drive on. || The lift company presses the button and rides along. It does not take the stairs to check whether the top floor exists.

== mpls/l3vpn-te
Two customers may use the same addresses, because an extra number keeps them apart. || Two classes both have a pupil number 7. With the class name in front, it is clear.
The packet gets two labels, crosses the core, and is ordinary again at the end. || Your letter travels in the bag to Rome, in the box for the south, and there it is again just a letter.
Traffic can be led over a longer but free way. || The navigation app sends some of the cars over the country road, though the motorway would be shorter.
== mpls-vpn/segment-routing
The provider can play a router, a cable or a switch for you. With a switch, you also share the faults. || A shared wall with the neighbour is fine. A shared kitchen means that his burnt milk is your problem as well.
The sender writes the stations on the packet. Those on the way just cross one off. || A treasure hunt with a note: first to the oak, then to the bridge. Nobody on the way has to know the whole plan.
Everyone has thought about the detour before the road is closed. || Whoever knows the second way home does not stop to look at the map when the bridge is closed.
There are newer forms. You do not need all of them, you only have to recognise them. || You do not have to be able to repair the lift to know when it is the right choice.

== sd-wan/overlay-selection
Several lines are used at once, and the best one at the moment is chosen for each application. || For the date you take the taxi, for the shopping the bus, depending on what is running well today.
A rule says: which program, which quality, which order, and what if nothing is good enough. || “Take the train. If it is more than ten minutes late, the bus. If neither runs, ring me.”
The device is only plugged in and fetches its settings by itself. || A new phone: log in, and your contacts are there.
It makes no bad line good, and two cables in one trench are still one. || Two umbrellas do not help if both are in the same lost bag.
== sd-wan/migration-mpls
Include everything: licences, second line, work. Only then compare. || The printer is cheap. Then you look at the price of the ink.
Step by step: first the centre, then a few branches, then the rest. || You put one toe in the water first and do not jump in with your clothes on.
During the change both worlds exist. Watch out for loops, sizes and forgotten exceptions. || While the kitchen is being rebuilt you cook in the living room, and somebody always trips over a cable.
Agree beforehand when it is a success. || Before the diet you write down your weight. Afterwards everybody would otherwise remember a different one.
== vxlan-evpn/vxlan
VLANs run out of numbers, block links and become too large. VXLAN solves this with a tunnel over IP. || The old block of flats has three-digit door numbers. For a whole city that is not enough.
A complete frame travels inside an IP packet, with a number for its network. || The whole car stands on the ferry, including its number plate and passengers.
The wrapping needs 50 bytes. So the network below must allow larger packets. || If you put the picture in a frame, it no longer fits in the same box.
The local VLAN number and the global number are linked at each switch. || In every branch the drawer is a different one, but the article number is the same everywhere.
== vxlan-evpn/evpn
Instead of asking everybody, the switches tell each other who is where. || The school sends round a class list. Nobody has to shout “Is Tom with you?” any more.
Different messages: where a device is, who takes part, which networks there are. || On the notice board: who lives where, who is coming to the party, which rooms are open.
Every switch is the gateway, with the same address. So nobody has to take a detour. || On each floor there is a coffee machine instead of only one in the basement.
== vxlan-evpn/evpn-routes
Three kinds of notice: “I am in the group”, “this person lives with me”, “through me you get to that town”. || The notice board in a large building: members of the choir, who lives on which floor, and where the bus to the city leaves.
Between two groups the traffic changes into a common lane and then out again. || Two flats, one staircase. You go out of your flat, through the staircase, and into the other one.
A server with two cables must not receive everything twice. So one of the two is responsible. || Two parents, one child at kindergarten. They agree who picks it up, and the other one steps in if needed.
First the floor, then the walls, then the lamp. Whoever starts with the lamp searches for a long time. || If the light does not work, you first check the fuse, then the switch, and only then the bulb of the third lamp.

== datacenter-fabrics/clos-ecmp
In the past traffic went mostly out and in, today mostly from server to server. The old design is too narrow for that. || The road to the town centre is wide, but now everyone wants to go from suburb to suburb.
Every lower switch is connected to every upper one. So every way is equally long. || From each village there is a road to each market. Wherever you go, you change only once.
Each connection is assigned to a way by calculation. One alone cannot use several. || Each family takes one of the four doors. It does not split up.
If one of four upper switches fails, a quarter of the capacity is missing, but nothing is cut off. || With four tills, one closed is annoying. With only one, it is a disaster.
== datacenter-fabrics/sizing
Count server ports, uplinks and the ratio between them. || How many guests, how many waiters, how many tables per waiter?
The number of ports on the upper switch limits the size of the whole thing. || The power strip has six sockets. No matter how large the room is, there will be six devices.
Consider also a failure, the optics, the cables and the power. || With the car you also count tax, insurance and tyres.
== cloud-networking/vpc
In the cloud there are the same things as in your building, only with other names. || In another country the supermarket has different brands, but milk is still milk.
A subnet is public because of its route, not because of its name. || A door with the sign “exit” that leads to a wall is no exit.
Go through five points in order: route, address, group, list, program. || Television dark: plug, socket, remote control, input, channel.
One protects the single machine and remembers, the other protects the subnet and forgets. || The flat door knows its residents. The gate in the yard checks everyone each time, in both directions.
What goes out costs money. So the design decides on the bill. || With the mobile tariff calls within the family are free, abroad they are expensive. You choose accordingly.
== cloud-networking/reachability
Three floors, two buildings. Only the entrance is open to the street. || A bank has a hall for customers, offices behind it and the safe in the cellar. And if one branch burns down, the other one is open.
No answer at all and the answer “no” are two different faults. || You ring at a door. Silence means: wrong house or the bell is broken. “We are closed!” means: you are in the right place.
Do not write down who may enter but which role. || “Staff only” on the door remains right, even if ten new colleagues start tomorrow.
The provider writes down who wanted to go where and whether they got in. || The porter’s book: name, time, room, “let in” or “sent away”. What was talked about is not in it.

== cloud-networking/hybrid
Over the Internet quickly and cheaply, or by a line of your own, steadily and expensively. || Bus or company car: one is available today, the other you order.
If A knows B and B knows C, A still does not reach C. A hub connects them all. || My friend’s friend does not have my key. For that, we would need a common caretaker.
If both use the same addresses, it does not work. Plan the ranges before clicking. || Two trains with the same number at the same platform. Nobody gets on the right one.
Names must be found from both sides. This is often forgotten. || Two companies merge, but each still has only its own phone book.
== cloud-connectivity/hubs-endpoints
All are connected to one hub, but each has its own list of destinations. || One bus station for everybody. But with a school ticket you only get to the school, not to the airport.
Do not give the partner the key to the house, but a hatch to one service. || At the ice-cream parlour you order through the window. Nobody has to go into the kitchen for this.
In is free, out costs money. So let data leave as rarely as possible. || In the car park you drive in for nothing. You pay at the exit, and every time you leave.
Two providers only help if everything exists twice, including the knowledge. || Two cars in the yard are of no use if only one person in the family has a driving licence.

== sdn/planes
Three tasks: forward, decide, operate. In SDN the deciding moves to one central place. || In the past each traffic light decided for itself. Now there is a control centre that sees the whole city.
Switches get simple rules: if this, then that, with an order. || A recipe card: “If the light is red: stop. Otherwise: go.”
In practice there are controllers that set up normal devices, in many different forms. || Hardly anyone builds a self-driving car. But nearly everyone has a parking assistant.
You say what you want, and the controller works out how. || You tell the taxi driver “to the station” and not “second left, then right”.
== sdn/controller-failure
If the controller fails, the network usually goes on. It just cannot be changed. || If the architect is on holiday, the house still stands. You only cannot extend it.
If every new connection has to ask, the centre is quickly overloaded. || If every employee had to ask the boss before each phone call, nobody would work any more.
Several controllers vote, and they need a majority. So take three or five. || With two people voting there is a tie. With three someone always wins.
One wrong click now reaches all devices at once. So: preview, stages, a way back. || An e-mail “to all” with a mistake is read by all. Send it to yourself first.
== network-automation/data-apis
The same data can be written in different ways. Programs need it orderly. || A recipe as a list or as a table: the cake is the same.
A few verbs are enough: read, create, replace, change, delete. || With a list of contacts you do nothing else either.
A short script does the same thing on all devices and never forgets one. || You write the invitation once and let the computer print the names.
You describe the target, not the steps. If it is already right, nothing happens. || The thermostat is set to 21 degrees. If it is already warm enough, the heating stays off.
Begin with reading. It harms nothing and shows results at once. || As an apprentice you watch first and hand over the tools before you do the wiring yourself.
Passwords do not belong in the script but in a safe. || You do not write the PIN on the bank card.
== network-automation/yang-netconf
Text for people is a bad source for programs. Fixed fields are better. || A handwritten letter can be read by anyone at home. At the office they would rather have a form with boxes.
The form says which boxes there are and what may be entered. || In the box “date of birth” you cannot enter “blue”. The counter sends it back at once.
First a draft, then a check, then everything at once. And without a confirmation everything goes back. || You rearrange the living room on paper, try it out for an evening, and only then drill the holes.
Three ways to the same form. Choose the one that fits the task. || You can hand in your tax return by post, online, or through an adviser. It is the same form.
== automation-practice/python-practice
Read, compare, and only then act. Each part can be tested on its own. || Before shopping you look into the fridge, compare it with the list, and write down only what is missing.
The dry run shows surprises before they hurt. || At the dress rehearsal you notice that the door on the stage opens in the wrong direction.
Change, look again, and stop if it goes wrong several times. || If the third light bulb in a row burns out, you do not screw in a fourth one. You look at the cable.
The script gets its own key, not yours. || The cleaning company has a key of its own. If it is lost, you change one lock and not your whole life.
== automation-practice/ansible-practice
Write down each fact once, and as far up as possible. || “The whole school eats at 12:30, class 1b at 12:00.” You do not write the time on every child’s timetable.
One letter with gaps, and the computer fills in the names. || The certificate for the sports day: same text, 200 different names and times.
The check run says what is different. Why it is different, only people know. || The stocktaking shows three jackets too few. Whether they were stolen or lent out, the list does not know.
First one, then five, then many. And at the first bang you stop. || You salt the soup with a pinch, taste it, and do not empty the whole packet into the pot.

== network-automation/source-of-truth
Decide on one place that is right. Everything else is only a copy. || On which calendar does the dentist’s appointment count: the phone, the fridge, or Dad’s memory?
Every change takes the same way: proposal, automatic check, second person, try out, apply. || A new dish: idea, tasting, second cook, small portion, and then onto the menu.
If you do not confirm, the device goes back by itself. That saves you if you lock yourself out. || The alarm clock rings again after five minutes unless you really switch it off.
Compare target and reality every night. Differences are either mistakes or missing knowledge. || In the evening you compare the till with the receipts and not only at the end of the year.
== linux-networking/namespaces
One computer can contain several separate network worlds, each at first completely empty. || Several flats in one house. Each has its own door, its own bell and its own mess.
A cable and a switch made of commands. You do the same as on a desk, only with the keyboard. || Building with toy bricks on the screen: the rules are the same, but nothing lies on the floor.
Afterwards you find everything again that you know: ARP, routes, a MAC address table. || In a model railway there are signals and points as well, only smaller.
A program that only listens to itself does not hear anyone outside. || Somebody with headphones on does not hear the bell, although they are at home.
== linux-networking/bridge-nat
To get out you need three things: a way, somebody who passes it on, and a sender’s address that can be answered. || A letter from a children’s camp: letter box, postman, and the address of the camp as the sender.
Look at several places until the packet no longer appears. The fault is just before. || You have lost your scarf. You go back the way you came: still on in the shop, gone at the bus stop.
On a server there are the same things as in a cabinet, but as commands. || A multi-tool: knife, screwdriver and scissors in one, instead of three tools in a box.
What you type applies until the next restart. What you write in a file stays. || Written with a finger on the steamed-up window, or with a pen in the notebook.

== container-networking/bridges-namespaces
In a computer with many virtual machines there is a switch made of software. || In a department store with many shops you do not go out into the street to change from one to the other.
A container is a normal program that sees only its own small network world. || A child in a play tent: it has its own house, though it is in the living room.
With -p you connect a port of the computer to one of the container. Think about who may use it. || You cut a cat flap in the door. The neighbour’s cat can come in too.
Use names, because the addresses change every time. || You look for your friend at the festival by name and not by “third tent on the left”, for tents move.
In a container “localhost” means itself and not the computer around it. || “At my place” means something different for each person who says it.
A few commands let you look inside the container’s network. || A small window in the oven door: you see what is happening without opening it.
== container-networking/docker-practice
One page describes which containers there are, who is next to whom, and which door is open. || The seating plan for a wedding: who sits at which table, and who is allowed behind the bar.
Ask in order: page, name, port, way out. Then you know where it stops. || If the coffee machine is silent: water, beans, plug, button. And not straight to the repair shop.
Docker takes addresses that look free. Perhaps somebody in the company already has them. || Someone sits down on an empty chair in the restaurant. The guest was only in the toilet.
If the outer road is narrower, the inner one has to be told so. || The lorry leaves the yard easily and then gets stuck at the low bridge. A sign in the yard would have helped.

== container-networking/kubernetes
Every pod has its own address and reaches every other one directly. How, a plug-in takes care of. || Everyone in the company has a direct extension. How the lines run does not interest anyone.
A service has a fixed name in front of pods that come and go. || “Table service” stays, even if a different waiter is working today.
From outside, a request passes several stations, each with its own task. || Main gate, reception, department, person: that is how a visitor gets to your desk.
By default everyone may talk to everyone. Rules have to be added. || A new open-plan office without doors: nice, until someone discusses salaries.
Search from the inside out: pod, service, name, entrance. || No light on the balcony: first the bulb, then the switch, then the fuse, and not the other way round.
== kubernetes-networking/policies-ingress
One number on the front door, another one on the door of the room. Both have to be right. || “Dentist, 2nd floor” is on the bell. Upstairs the practice has the door number 14.
Switched on does not mean ready. Only those who are ready get customers. || The shop assistant has arrived, but is still taking off their coat. The till opens in five minutes.
First watch who talks to whom, then permit, then lock. And then try the lock. || Before you lock the garden gate, ask who uses the short cut: the postman, the neighbour, the cat.
Every station has its own error message. It tells you how far you have got. || At the authority: “wrong building”, “counter closed”, “please come back tomorrow”. Each sentence means a different door.
== network-change/planning
What breaks most often is what was just being improved. So write down beforehand what you will do. || The tap had only dripped a little. After the repair there is a bucket in the hall.
Calculate from the end: when must I turn back in order to be home in time? || On a mountain hike you turn back at 14:00 at the latest, even if the summit is near.
Small things you just do. For large ones you need time, help and a way back. || You change a light bulb by yourself. To move the piano you call three friends and measure the door.
Let somebody read it who was not there. Their questions are your gaps. || You give your recipe to a friend. “How much is *a little* flour?”
== network-change/execution
Count beforehand and count afterwards. A difference always has a reason. || After the school trip the teacher counts the children. “It looks like all of them” is not enough.
Build the new one beside the old one, move over, and only then clear away. || You rent the new flat before you give up the old one. A week with two flats is cheap.
One works, one reads along, and nobody has new ideas now. || In the cockpit one reads out the list, the other one presses. Even after ten thousand flights.
Ask how it could happen and not who it was. || The glass has fallen from the edge of the table. The next one will be placed in the middle, whoever lays the table.

== resilience-capstone/availability
Each additional nine costs much more. Short repairs help as much as rare faults. || A car that breaks down rarely, or a garage round the corner that is quick: both get you to work.
In a chain all must work. So the whole is worse than its weakest part. || Bus, train, underground: if one is late, you are late.
Two in parallel are far better, because both would have to fail at the same time. || Two alarm clocks: it is very unlikely that both fail on the same morning.
This is true only if they do not share a cause. || Both alarm clocks are plugged into the same socket. In a power cut both are silent.
If each line is more than half full, one alone is not enough. || Two people carry a wardrobe. If one lets go, the other cannot hold it.
== resilience-capstone/failure-domains
Borders keep a fault small. || Fire doors in the corridor: one room burns, but not the hotel.
Simple solutions fail less often and can be repaired at night. || A bicycle can be mended by the roadside, a sports car cannot.
Test the reserve by really pulling the cable, announced and in daylight. || Whether the spare tyre has air in it, you do not want to find out in the rain on the motorway.
Before the panel explain why you decided this way and what you left out. || The architect does not say “here is a wall” but why it stands there and not somewhere else.

== resilience-capstone/requirements
Ask until the wish becomes a number. || “A big cake, please.” For how many people? By when? Any nuts? Only then does the confectioner start.
Show three ways with price and consequence. Then the other person can really choose. || The garage names three prices: only the brakes, brakes and tyres, or a different car.
Write down why. In two years you will have forgotten it yourself. || On the back of the photo: “Summer 2019, the day the boat had a leak.” Without it, it is just a wet group.
== resilience-capstone/dossier
A few pages that are right help more than a shelf that nobody opens. || On the fridge there is a note with five telephone numbers. The thick telephone directory is in the cellar.
Watch the reserve as well. You do not notice it when it is missing. || The spare key at the neighbour’s. That they moved away in spring you learn in front of the locked door.
First say what will happen, then try it. Otherwise everything is right afterwards. || “I knew it” does not count if nobody heard you say it before the match.
It is handed over when it works without you. || You can ride a bicycle when the hand on the saddle has long since let go.
