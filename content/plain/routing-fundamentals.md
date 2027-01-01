== router-internals/three-planes
A router thinks slowly and carefully about ways, but it forwards packets extremely fast. || The railway plans the timetable for months. The points on the track are set in seconds.
From the thinking part a short list is made for the fast part. Only this one is used when forwarding. || The cook has a thick cookbook, but at the stove hangs a small note with the steps.
If too many talk to the router itself, its thinking part collapses. So it needs protection. || The receptionist who has to answer a thousand calls no longer notices who comes through the door.
== router-internals/boot-and-config
At the start the router tests itself, loads its system and then its settings. If there are none, it asks questions. || In the morning: open your eyes, get up, then look at the calendar. If it is empty, you ask what to do.
A few lines are enough for the beginning: name, addresses, switch on, encrypted access, save. || When moving into a flat: name on the door, key, electricity, and you can sleep there.
With a cable in your hand the password can be bypassed. So the room must be locked. || The best safe is of no use if the thief can take it home and work on it in peace.
== routing-table-depth/reading-entries
Every line says: where to, how trustworthy, how far, by whom, and through which door. || A signpost with the place, the distance and an arrow, and below it who put it up.
The first number asks whom I believe, the second how far it is. || Two people tell you the way. First you decide whom you trust, and only then whose way is shorter.
For the same destination the most trustworthy source wins, then the shortest way. If equal, both are used. || Two equally good roads to work: some days one, some days the other.
== routing-table-depth/recursive-lookup
Sometimes the next stop is not next door. Then the router has to look up the way to it as well. || “Go to Ms Berg.” – “And where is Ms Berg?” – “Second floor.” Two questions, one way.
If the next stop is unreachable, the route does not appear in the table at all. || A restaurant without a cook is still in the phone book, but no longer on today’s list.
A route must not depend on itself. Otherwise it switches itself on and off for ever. || The key to the car is locked in the car.
== longest-match/matching-binary
The router compares bit by bit. The entry that matches for longest wins. || Someone is looking for “Smith, Anna”. “Smith, Anna” fits better than “S” or “Smith”.
/32 means one single device, /0 means everything. || “For Peter personally” and “to whom it may concern” are the two ends of the same scale.
This rule makes exceptions possible: one general rule and a few exact ones on top. || “Lunch is at twelve; for Lisa at one.” Nobody has to write a rule for each child.
== longest-match/traffic-steering
With one more exact route you can send a single destination another way. || All parcels go by lorry, only the one with the cake goes by courier.
Two halves of the Internet are more exact than the default route. VPNs use this trick. || Two signs, “north” and “south”, together beat the one that says “everywhere”.
Old exceptions remain and cause trouble years later. Write down why they exist. || The detour sign still stands although the road works ended long ago. Everyone still drives around.
== static-routing/next-hop-forms
You can name the neighbour, the exit, or both. Best is both on shared networks. || “Go to the baker”, “go out by the left door”, or “out by the left door, to the baker”.
Ask every router about both networks. Every “no” in the table costs exactly one line. || Before a relay race you ask each runner: from whom do you get the baton, and to whom do you hand it?
Fixed routes are simple, calm and need no talk with others. || A paper map does not update itself, but it needs no battery either.
They do not notice when something breaks further away. || The paper map does not know that the bridge has been closed since yesterday.
== static-routing/floating-and-null
A second route with a worse grade waits in the background and appears only if the first one fails. || The spare wheel in the boot: you do not notice it until you need it.
A route into nothing throws packets away that would otherwise go in circles. || A dead-letter box: what nobody can deliver ends there and is not sent back and forth.
Linux uses one number for everything, and a route written by hand does not survive a restart of the port. || A note on the whiteboard is useful until someone wipes the board. What is to stay belongs in the book.
Pull the cable and look at what happens. Everything else is hope. || A fire drill shows whether the door really opens.
== default-routing/designing-defaults
All default routes must point towards the exit and never at each other. || On all escape signs the arrows point outside. Two arrows pointing at each other would be deadly.
With two providers you either keep one as a reserve or use both. If both, half must be able to carry everything. || Two income earners in the family: nice, as long as one salary is enough for the rent.
== default-routing/tracking
The cable to the modem can be fine although the Internet behind it is gone. || The lamp in your fridge is on, but the shop is closed. The light says nothing about the milk.
The router regularly pings a distant target and removes the route if no answer comes. || You call Grandma every evening. If she does not answer, you go and look.
Choose targets that really prove that the Internet works, and more than one. || To find out whether it is raining in town, do not ask only the neighbour next to you.
Switch over quickly but back slowly. A shaky line should first prove itself. || If the lift was stuck yesterday, you take the stairs today, even though it is running again.
== packet-walk/address-changes
The IP address is the destination, the MAC address only the next stop. || Your train ticket says “Vienna”. The conductor on the platform only says, “First take line 3.”
A router unwraps, checks, counts down, looks up and wraps again. || The hotel porter takes your suitcase, reads the room number, and loads it onto the right trolley.
With NAT the sender address changes too. Compare by things that stay the same. || Someone changes their jacket on the way. You recognise them by their shoes.
== packet-walk/asymmetry-and-ecmp
The way there and the way back can differ. That is normal, but firewalls do not like it. || You walk to work and take the bus home. The doorman who saw you leave wonders how you came back.
If two ways are equally good, whole conversations are distributed, not single packets. || A family stays together in one queue and does not split up over two tills.
traceroute can then show several addresses for one station. That is not a fault. || Ask ten colleagues about their way to work, and at the third corner some have turned left.
== first-hop-redundancy/vrrp-hsrp
Two routers share one address. The PC never notices which one is working. || The emergency doctor has one phone number. Who is on duty tonight, you do not need to know.
If the active router falls silent, the other one takes over address and work within seconds. || When the conductor faints, the assistant picks up the baton, and the orchestra goes on playing.
It protects only the first step. If the way behind it is broken, that is another matter. || The bus comes on time, but the bridge behind the next bend has collapsed.
== first-hop-redundancy/tracking-load-sharing
The router watches its own exit. If it fails, it voluntarily gives up the leading role. || The shift leader has lost their voice and says with gestures, “You take over.”
The better router may take the role back, but it should first be completely ready. || After an illness you do not go straight to the marathon.
With two VLANs each router leads one. So neither just stands around. || Two cooks: one is responsible for soups, the other for desserts, and each helps out if necessary.
== policy-routing/pbr
Sometimes the sender or the kind of traffic decides the way and not only the destination. || Cars and lorries go to the same town, but lorries have to use the ring road.
Such rules have side effects: internal targets, broken lines and no trace in the routing table. || You tell the children “always use the back door”. And then you wonder why nobody goes to the letter box.
A few rules are fine. Too many, and nobody understands the network any more. || One sticky note on the fridge helps. With fifty you no longer find the door.
== policy-routing/policy-linux
Before the system looks for a way, it asks a list of rules which table it should open. || At the town hall the sign in the entrance hall first sends you to the right counter. Only there is your question answered.
One command fills the extra table, a second one says for whom it applies. || You write a menu for children, and then you tell the waiter to whom to hand it.
Exceptions get a small number so that they come first. An empty table simply passes the question on. || If the first shop is closed, you walk on to the next one. Unless someone is standing there and sends you home.
A server with two lines must answer over the line on which it was asked. || Whoever rings at the back door does not want to be answered at the front door.

== policy-routing/vrf
A VRF makes several separate routers out of one, each with its own table. || Two companies share a building but have separate phone books. Extension 10 exists in both.
You must say in which table you are asking, otherwise you get an answer from the wrong one. || “What’s on today?” – “In which cinema?”
Used for separating customers, management or guests from each other. || Separate wallets for club money and your own. You do not mix them up, even on long evenings.
A shared service can be opened deliberately, one route for each side. || In the wall between two gardens there is a small gate leading only to the shared well.
== vrf/route-leaking
A door between two tables needs a route on each side, otherwise only the question gets through. || A hatch between kitchen and dining room is of use only if it can be opened from both sides.
With many customers you put tags on the routes, and each table takes only the tags it knows. || At the airport each suitcase has a tag, and each belt collects only its own flight.
Open only what is needed: one server, not a whole network. For single ports you need a firewall. || The plumber gets the key to the cellar, not the whole bunch of keys.
With Linux you can have two separate networks on one computer and practise without any device. || Two doll’s houses on one table: what happens in one is not noticed in the other.

== routing-loops/loops-and-holes
Two routers each think the other knows the way. The packet runs back and forth. || “Ask Dad.” – “Ask Mum.” The child runs to and fro until it gives up.
A black hole attracts packets and swallows them without a word. || A letter box that is no longer emptied: it looks fine, and everything thrown into it disappears.
Often only the way back is missing. From the sender’s side it looks exactly like a black hole. || You send an invitation and hear nothing. It arrived; only the reply had the wrong address.
== routing-loops/loop-patterns
Four pictures: arrived, repeating, stopping, or gaps in the middle. Each means something different. || From the tracks in the snow you see whether someone arrived, walked in circles, or turned back.
Go to the last router that answered and look at its table, then at the next one. || You ask the last person who saw your cat, then the person in the next garden.
Do not simply add a route. First find out why it is missing. || Do not just put a bucket under the leak. Look at the roof.
== routing-design/hierarchy
Each level knows only what it needs: sites their own, regions theirs, the core only the regions. || The village postman knows the houses, the district office the villages, the capital the districts.
A fault in one place remains there, and the others do not even notice. || If a light bulb burns out in one flat, nobody rebuilds the power grid.
If a region has two exits, a summary can lead to detours. Then announce a bit more detail. || “The museum has two entrances.” For most that is enough. For the wheelchair user you say which one.
== routing-design/choose-and-document
A few routers without a second way: fixed routes. Many routers or several ways: a protocol. || For two people you cook by feel. For a hundred you need a plan.
Always write why a route exists, when it was made and for how long. || On the frozen container it says what is in it and from when. Otherwise nobody dares to eat it.
If you cannot explain the network in five minutes, it is too complicated. || The rules of a game that no one can explain to the guests will not be played twice.

== routing-troubleshooting/no-route
Look at who is answering. That router tells you where the way ends. || “There is no Mr Berg here,” says the porter. Now you know in which building you have to ask.
What is written down is not necessarily in use. Compare the two lists. || On the duty roster there are five names, but only four people have come to work.
Do not search in the table yourself. Give the router the address and let it find the line. || You ask the librarian for the title instead of walking along all the shelves.

== routing-troubleshooting/wrong-route
The router follows its rules. If it goes wrong, there is a line that you have not seen. || The satnav leads you through the field because someone once ticked “avoid motorways”.
A large route promises a whole area. If a part moves away, somebody has to say so. || The sign says “all doctors on the second floor”. The dentist moved out last year.
First look for the line that is too many. Do not put a second exception on top of the first. || If a door sticks, you do not build another one beside it. You plane off a bit of wood.

== routing-troubleshooting/no-way-back
Each router gets two questions: how do you get there, and how do you get back? || Before a hike you ask not only about the path to the hut but also about the last bus home.
A test from the router has a different sender than the PC. So it can succeed although the PC fails. || If you order under your own name, the parcel arrives. That says nothing about your neighbour’s address.
Two good ways are not enough if a guard stands on one who never saw you leave. || You leave through the main gate and come back through the side gate. That guard wants to see your pass.
You are finished only when there and back have been tested, from the right device. || After repairing a tap you turn it on and off again, and then you look under the sink.
