== switch-internals/forwarding-methods
A switch can wait for the whole frame and check it, or pass it on as soon as it knows the receiver. || One secretary reads a letter to the end before passing it on. The other looks only at the name and hands it over, mistakes included.
Special chips find an address among thousands in a single step instead of searching line by line. || Asking a full hall “who is Leyla?” is quicker than going from seat to seat: everybody checks at the same time.
== switch-internals/buffers-microbursts
A port can be nearly idle on average and still overflow for a few thousandths of a second. || On average there are two people in the lift. At nine in the morning there are thirty in front of it.
Jams arise where many send to one, or where a fast line meets a slow one. || Three lanes of cars that have to squeeze into one: the jam is not on the motorway but at the narrow point.
If all wait in one line, the first can hold up everyone, even those whose way is free. || One lane for turning left and going straight on: the car turning left blocks all behind it.
Drops with little load are the sign of short bursts. A faster line or more memory helps. || If the sink overflows only when you empty the big pot, the tap is not the problem.
== mac-table-operations/ageing-static
The switch forgets addresses it has not seen for five minutes. That keeps the list correct. || The barber no longer keeps your appointment if you have not come for years.
After a change in the network, old entries are forgotten faster, so that nobody is sent the wrong way. || After road works begin, the old timetable is taken down at once and not only at the end of the year.
Entries can be learned, entered by hand, or learned once and then kept. || Contacts in your phone: some come from calls, some you typed in, and some you marked as favourites.
== mac-table-operations/overflow-and-tracing
If the table is full of invented addresses, the switch sends everything to everyone. A limit for each port prevents this. || If someone sticks a thousand false names on the letter boxes, the postman in despair throws everything into the hall.
From an IP address you find the MAC address, and from this, switch by switch, the socket. || Phone number, name, address, door: with each step you get closer to the person.
The number of addresses on a port tells you what is behind it: a device, a small switch or a whole floor. || One pair of shoes in front of the door: a single person. Twenty pairs: a party.
== loops-storms/storm-anatomy
Frames never expire. In a circle they go round endlessly and multiply. || A microphone in front of its own loudspeaker: a small sound becomes a loud howl within a second.
The lines are full, the switches confused, and every PC has to listen to the noise. || If everyone in the stadium shouts, you do not hear the referee, you find nobody, and you get a headache.
== loops-storms/emergency-control
If everything fails at once and all the lights flicker together, think of a loop. || If all the car alarms in the street go off at the same time, not every car has been broken into.
Go to the centre and separate one half after the other until it is quiet. || To find the crying doll in the toy box, you take out half of the toys and listen again.
A port may send only a small share of broadcasts. If there are more, it is limited or switched off. || The amplifier has a limiter: however loudly someone shouts, the loudspeaker survives.
== stp-fundamentals/root-election
Spare cables stay plugged in but are blocked until they are needed. Everything is based on one chosen switch, the root. || The emergency exit is there and is kept closed. It opens when the main door is blocked.
If you choose nobody, chance decides, and often the oldest switch wins. || If nobody wants to be the group’s speaker, the one who happened to sign up first gets the job.
Look at who is root. If it is the old switch in the cellar, change that. || You ring the head office, and the trainee in the store room answers. Something is not set up properly.
== stp-fundamentals/roles-costs-states
Each switch finds its shortest way to the root. Links that nobody needs for that are blocked. || Each village keeps its shortest road to the capital open. The other roads get a barrier.
If two ways are equally good, fixed rules decide, not chance. || With equal points in the league, the goal difference counts, and after that the direct match.
Add up the costs along each way. The smallest sum wins. || By bus and train 12, by taxi 38: you do not have to be fond of the bus to choose it.
A port waits and listens before it forwards. In the old version this takes up to 50 seconds. || Before crossing you look left, right, and left again. That takes longer than simply running.
== stp-fundamentals/calculate-tree
Choose the boss, add up the costs, mark the cheapest way, and close what is left over. || Four steps as for a parcel: weigh it, look up the price, stick the stamp on, hand it in.
Several fast links together can cost less than one slow link straight to the goal. || The motorway with a detour is often quicker than the short road through the village.
If the best cable of all is blocked, the boss is sitting in the wrong place. || All the letters of the company go through the branch in the mountains, because its secretary was elected head by mistake.

== rstp-mst/rstp
The fast version asks the neighbour instead of waiting for a fixed time. || Instead of waiting ten minutes “just in case”, you call out, “Is the bathroom free?”
The second-best way is already known and is used at once if the first one fails. || The substitute has already warmed up and is standing at the edge of the pitch.
Ports for PCs may start at once, since no circle can arise there. A guard makes sure that it stays a PC. || A dead-end street needs no traffic light. But if somebody extends it, one has to be put up.
== rstp-mst/mst
If all VLANs use the same tree, half of the cables are always idle. || Two bridges over the river, and everyone is sent over the same one. The other is there only to be looked at.
With one tree for each VLAN, some use this uplink and others that one. || Even house numbers take the left bridge, odd ones the right one. Now both are useful.
MST puts many VLANs into a few groups, so that the switch calculates only as many trees as are needed. || Not a separate bus for each class but two buses for the whole school.
Few VLANs: one tree each. Many VLANs or different makers: groups. || For three guests you cook to order. For three hundred there are two menus.
== rstp-mst/mst-regions
Switches compare a name, a number and a check value. Only if all three are the same do they work as a team. || Two halves of a torn banknote: only if every edge fits do they belong together.
At the border everything goes over the same way, and nobody reports it. || At the edge of the city all three bus lines suddenly use the same narrow street.
Divide all numbers in advance, and let every trunk carry all VLANs of a group. || You number all the seats in the theatre once, and not again for each guest.

== stp-protection/bpdu-root-loop-guard
Spanning Tree believes every device. So you must say where no messages may come from. || In the club anyone who speaks loudly enough could be elected. So only members may stand for election.
BPDU guard: if a switch appears on a port for PCs, the port is switched off. || In the library someone unpacks a drum kit. They are asked to leave before the first beat.
BPDU filter only closes the ears. Loops are then no longer noticed. || Taking the battery out of the smoke detector stops the beeping, but not the fire.
Loop guard: if the usual messages suddenly stop, the port stays closed instead of opening. || If the baby is suddenly very quiet, you go and look instead of assuming that everything is fine.
== stp-protection/root-placement
The root should be where the traffic goes anyway, i.e. at the gateway. || You build the car park next to the station and not at the other end of town.
Set the priorities by hand: the first core first, the second core second. || The headteacher and the deputy are appointed. Nobody wants to find out in an emergency.
After each change check on all switches whether the tree looks as planned. || After rearranging the signs you walk the route once yourself.
== link-aggregation/lacp-and-hashing
Several cables become one logical link. If one breaks, the others go on. || A rope of four strands holds even if one of them tears.
Both sides must agree that these cables belong together. At least one has to start the talk. || Two shy people at a party: if both only wait to be spoken to, nothing happens.
The two sides tell each other who they are and which cables they mean. If the messages stop, the cable is left out. || Two climbers call out to each other every few metres. If one of them is silent three times, the other stops.
One conversation uses one cable. So four cables help many people, not a single fast transfer. || Four tills at the supermarket: your own shopping still goes over only one of them.
== link-aggregation/mlag
Two switches act as one towards the outside, so that a bundle can end on both. || Two doctors run one practice. For the patients there is one phone number, and if one is ill, the other is there.
Both need a line between them, and a second one to check whether the other is still alive. || Two climbers have a rope and also a whistle, in case they no longer feel the rope.
Spanning Tree stays switched on, as a safety net in case someone plugs in a cable wrongly. || You wear the seat belt even though you are a good driver.
== port-security/port-security-modes
A port accepts only certain devices, or only a certain number of them. || The gym lets in only members, and each card opens the door for one person.
If a foreign device appears: ignore silently, block and report, or switch off completely. || An unknown guest at the party: you look away, you send them out and tell the host, or you end the party.
It prevents a flood of false addresses and shows when someone moves a device. || Fixed seats in class: the teacher sees at once when someone sits elsewhere.
A MAC address can be copied. So this is order, not real security. || A name badge from the printer impresses the visitor, but not the thief.
== port-security/violations-recovery
No signal, switched off by a person, or switched off by the switch: three words, three ways to continue. || The shop is closed: power cut, holiday, or the police have sealed it. The sign on the door tells you which.
First remove the cause, then open the port. The other way round it shuts again. || First you take the toast out of the smoke, then you reset the alarm.
The limit must fit the workplace, and devices that have gone must give their place free. || The cloakroom has three hooks. If nobody ever takes the coat away, the fourth guest has no place.

== port-security/snooping-dai-dot1x
Only the real DHCP server may hand out addresses. The switch throws away offers from other sockets. || Only the ticket office may sell tickets. Anyone selling them in the hall is stopped.
The switch remembers who got which address and rejects false claims in ARP. || “I am the manager of flat 12.” The doorman looks at the list and says, “No, you are not.”
802.1X asks for proof of who you are before the port opens. || At the airport it is not enough to stand at the gate. First you show your passport.
== access-layer-protection/protection-chain
One function writes the list, two others read it. Without the list they throw everybody out. || The doorman has strict orders, but nobody has given him the guest list.
First trust the way to the server, then fill the list, then add the fixed devices, and only then check. || You first hand out the keys and change the lock afterwards, not the other way round.
Look at the counters: they show whether an attacker or a forgotten printer was stopped. || The list at the gate shows who was turned away yesterday. Perhaps it was the postman.

== switch-management/stacking-mirroring
Several switches joined into a stack behave like one large one. || Several tables pushed together become one long one, with one tablecloth.
A mirror port gets a copy of the traffic, so that you can look without disturbing anything. || A camera above the till sees everything, and nobody has to wait for it.
Recordings contain private things. Do it only with permission, briefly, and delete them afterwards. || A locksmith can open any door. That does not mean that they may.
== switch-management/firmware-lifecycle
Changes work at once but are lost at the next start if you do not save them. || You write a long text and switch off the computer without saving.
Fetch all settings every night. Then you see what was changed and can restore everything. || Photos on the phone are nice until it falls into the water. Then only the copy counts.
Update for a reason, read what is known about it, and test it first on something unimportant. || You try a new recipe on yourself first and not at the wedding.
== switch-configuration/first-hour
A used device brings its old settings along. Clear it before it meets your network. || A used car: you first delete the previous owner’s addresses from the navigation system.
Name, address, way out, safe login, right time: each line closes one gap. || A new colleague gets a name badge, a desk, a key and a calendar on the first day.
Try the new door from outside while the old one is still open. Only then save. || You test the new front door key from outside while somebody is still at home.
== switch-configuration/port-documentation
Write on each port what is at the other end, where, and through which socket. || Moving boxes: “kitchen, plates” helps, “important things” does not.
Ports with the same job get the same settings. Free ports are closed twice. || All hotel rooms are furnished alike, and the empty ones are locked.
Ask the switch once a month whether the plan is still true. || Before a journey you compare the packing list with what is really in the suitcase.

== switching-design/ending-layer-two
Large layer 2 networks are convenient, but one fault then hits everyone. || One long table for the whole wedding: if someone knocks over the wine, it runs down to everybody.
Either the VLANs reach up to the distribution, or routing already begins at the access switch. || Either all visitors go to the main reception, or each floor has its own.
Ask whether a VLAN really has to be large. Usually it is just a habit. || “We need the big car for holidays.” And how many times a year do you go on holiday?
If it has to be: one VLAN on one switch only, with all protective functions. || If the children want to paint in the living room: with a cover on the floor and washable colours.
== switching-design/failure-analysis
Cross out each part of the plan in turn and count who is then without a network. || Before a mountain tour you ask: what if it rains, if someone twists an ankle, if the phone is empty?
In a chain, everybody behind the broken point is cut off. A star is better. || If water is passed along in buckets and one person goes home, nothing reaches the end.
Two devices help only if they do not depend on the same power, room or cable route. || Two alarm clocks on the same socket: in a power cut both stay silent.

== switching-troubleshooting/blocked-ports
Five questions in the same order: signal, guard, tree, address, VLAN. || The car does not start: battery, fuel, key. You do not begin by taking the engine apart.
Blocked can be right. Only if the switch adds a reason is something wrong. || A red traffic light is no fault. A red light with the note “out of order” is.
A cheap little switch can hide a loop. So count the noise as well, not only the messages. || If a guest ignores the bell, you still notice the music through the wall.
== switching-troubleshooting/flapping-bundles
An address jumps from port to port. How many jump, and where, tells you why. || One child running between two rooms is playing. If all run, there is a fire.
If only one side treats the cables as a bundle, its own frames come back to it. || You think that it is one big tunnel with four lanes. Your neighbour thinks that it is a roundabout.
If it always fails for the same people and never for others, one cable of the bundle is half broken. || One of four letter slots is blocked. Whoever always uses this slot never gets an answer.
