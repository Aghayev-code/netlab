== ethernet-evolution/shared-to-switched
At first all computers shared one thick cable. Only one could send, and everybody heard it. || A village with a single telephone line: before you ring, you pick up and listen whether someone is already talking.
Each device got its own cable, and the switch learned to connect only the two who are talking. || The village gets a real telephone exchange. Now ten conversations can take place at the same time.
Cables and speeds have changed completely, but the frame looks the same as it did decades ago. || Envelopes were once carried by horse and now by plane. Address, stamp and flap are still in the same places.
== ethernet-evolution/standard-names
A name such as 10GBASE-T tells you speed, signal type and medium, if you read it piece by piece. || “Milk, 1 litre, 3.5 %” on the carton: three facts, always in the same order.
Two modules work together only if speed, light colour and fibre type agree. Fitting into the slot is not enough. || A key may slide into the wrong lock without turning. The shape at the front is not everything.
Ask how far, over what, and how fast, now and later. Then only one or two standards remain. || Buying shoes: for what, which size, for how long? After that, two pairs are left on the shelf.
== frame-anatomy/frame-formats
A frame has fixed places for receiver, sender, content type, content and a check value at the end. || A parcel label: to, from, content, and a seal. The place of each never changes.
The same two bytes can mean a type or a length. Large values are types, small ones lengths. || “20:15” is a time, “20.15” on a price tag is money. The size and the place tell you which.
Too short messages are filled up to the minimum. Frames that are too small or too large point to a fault. || A small ring is sent in a normal parcel with filling paper. A parcel the size of a coin would get lost in the machine.
== frame-anatomy/wire-efficiency
Before each frame there is a start signal, after it a pause. You never see them, but they take time. || Between two trains there must be a gap. The timetable does not list it, but the track is still occupied.
Large frames use the line well. With small ones a lot is spent on wrapping and gaps. || Driving to the shop for one egg costs as much petrol as driving for the whole week’s shopping.
Divide the speed by the real size of a frame with its gap, and you know how many fit in a second. || How many cars pass a toll gate per hour? You must count the car and the distance to the next one.
== mac-addresses/oui-and-bits
The first half of a MAC address names the manufacturer, the second half is their own numbering. || A car’s chassis number: the first characters show the maker, the rest the individual car.
Two bits in the first byte tell you whether a group is meant and whether the address was made up locally. || On a jersey a “C” marks the captain. One small letter changes how you read the whole shirt.
A sender is always one single device. So a group address as sender means a fault or a forgery. || A letter signed “all inhabitants of Paris” did not really come from all of them.
== mac-addresses/random-and-virtual
Phones invent a new address for each network, so that shops cannot follow them. || At each party you wear a different name badge. Nobody can tell that the same person was at all of them.
Lists and rules based on MAC addresses fail if the address keeps changing. || A guest list by hair colour works only until someone goes to the hairdresser.
Virtual machines and containers have MAC addresses too. Many addresses behind one port can be perfectly normal. || One letter box with six names: that is a shared flat, not a burglary.
Everyone can read a MAC address and copy it. It is a name badge, not a key. || If the doorman lets in everyone who says “I am Peter”, soon there are many Peters.
== ethernet-multicast/group-addresses
One message can go to one, to all, or to those who have signed up. || Phone call, school announcement, football club newsletter: three circles of listeners.
For a group nobody could answer the ARP question. So the MAC address is calculated from the IP address. || The room for a course is not asked for, it follows from the course number: course 312 is in room 312.
A simple switch does not know who belongs to a group and so sends it to all. || The supermarket puts the leaflet into every letter box, also into those of people who never shop there.
== ethernet-multicast/igmp-snooping
Whoever wants to receive a stream tells the router. Whoever stops wanting it is taken off the list. || You put your name on the list for the school lunch. The kitchen cooks only as many as have signed up.
The switch overhears these sign-ups and sends the stream only to those ports. || The caretaker hears who ordered the newspaper and lays it only in front of those doors.
Some broadcast is normal. If it suddenly becomes much more, something is wrong. || A little noise in the corridor belongs to school. If it is loud during lessons, somebody goes to look.
== ethernet-multicast/querier
Old and new version say the same, but the new one can also name the sender it wants. || “One newspaper, please” and “the local paper, please, not the other one”.
One device regularly asks who is still interested. If it fails, the next one takes over. || The class representative collects the lunch list. When she is ill, her deputy does it, not both at once.
If a stream always stops after the same time, somebody has forgotten to ask. || The light on the stairs goes out after three minutes. It is not broken, nobody has pressed the button again.

== autonegotiation/negotiation
Both sides say what they can do, and the best thing both can do is chosen. || Two travellers compare their languages: English, French, Turkish. They take the one both speak best.
If one side stays silent, the other can guess the speed, but not whether both may speak at the same time. || In a phone call you hear how fast the other one speaks, but not whether they would mind being interrupted.
With newer standards an old cable carries 2.5 or 5 instead of 1 gigabit. || The same old road with better traffic lights: more cars per hour without new asphalt.
== autonegotiation/duplex-mismatch
One side talks whenever it likes, the other expects to take turns. So they keep interrupting each other. || One is talking on the phone, the other on a walkie-talkie and waits for “over”. It works for short sentences only.
The error counters prove it: late collisions on one side, damaged frames on the other. || Two witnesses describe the same accident from two sides. Together, their stories show what happened.
Set both sides to automatic and then check that the counters stay at zero. || If you straighten only one leg of a wobbly table, it still wobbles.
== high-speed-ethernet/modules-lanes
The switch has empty slots. The module you insert decides whether light or electricity, short or long distance. || A camera with interchangeable lenses: the body stays the same, the lens fits the subject.
Great speed comes from several lanes side by side or from more data per lane. || To get more people across the river, you either build more bridges or put more people in each car.
A fast port with four lanes can be split into four slower ones with a special cable. || A four-lane motorway that ends in four single streets, each going to a different house.
== high-speed-ethernet/fec
At very high speed mistakes are normal. Extra data lets the receiver repair them itself. || “Tomrrow at 8 at teh station” – you understand it anyway, because there is more in it than strictly necessary.
Add up all losses between the two ends and check that enough light arrives. || You start with 20 litres of water in a leaky bucket. If 5 are lost on the way, 15 must be enough for the plants.
== ethernet-errors/corruption
The receiver counts the errors. So the cause is on the way to it or at the other end. || If your letters arrive wet, it is not your letter box that is leaking, but the postman’s bag.
Some fast switches pass a frame on before they have checked it. So the error also appears where it did not arise. || A rumour is passed on before anyone has checked it. In the end the wrong person gets the blame.
Clean, watch, and then change one part at a time, until the counter stands still. || If the soup is too salty, you do not change all ingredients at once. Otherwise you never learn which one it was.
== ethernet-errors/congestion-baseline
Dropped frames were healthy. There was simply no more room in the queue. || The bus is full and you stay behind at the stop. You are not ill; the bus was too small.
An error number means something only together with the time and the total. || “Three goals conceded” is bad in one match and wonderful in a whole season.
Read the lines always in the same order and compare two readings. Then a page of numbers becomes one clear sentence. || The doctor checks pulse, temperature and breathing in the same order every time, and again after the medicine.
Record normal values while all is well. Only then do you recognise the unusual. || You know the sound of your washing machine. So you hear at once when it rattles differently.
== jumbo-mtu/mtu-basics
MTU normally means the IP packet without the Ethernet cover. Some devices count the cover too. || Is the 2 kg on the tin with or without the tin? Compare the same thing on both.
Larger packets mean fewer packets for the same amount, and so less work for the devices. || Moving house with a lorry instead of a car: fewer trips, the same furniture.
Every device on the way must accept the large size. A single one that does not is enough to break it. || A tall lorry can use the route only if every bridge is high enough. One low bridge decides.
== jumbo-mtu/mtu-faults
Small things work and large ones hang: that is the typical picture of a size problem. || People get through the door, but the piano is stuck. Nobody would say that the door is locked.
With ping you can try out the size until you find the exact limit. || You try keys of different sizes until one just fits.
A router says that something is too big, a switch throws it away silently. || One doorman explains why you may not come in. The other simply closes the door.
== carrier-ethernet/service-types
The provider sells you something that behaves like a long cable between your sites. || The pneumatic post in the old bank: you put the capsule in here, and it comes out there. How the tube runs is not your problem.
If all sites are in one big network, the trouble of one becomes the trouble of all. || A shared wall-less office for five companies: when one has a birthday party, nobody works.
Read in the contract what is guaranteed, what is only possible, and how quickly repairs are made. || “Up to 5 days’ delivery” and “guaranteed tomorrow” are two different promises.
== carrier-ethernet/qinq-oam
The provider puts its own tag around yours. So two customers can use the same numbers. || Two schools both have a class 5b. As long as the name of the school is on the bus, nobody gets on the wrong one.
Test messages along the path show at which section the line is broken. || Lamps along a long tunnel: the first one that is dark shows where the cable is damaged.
Agree beforehand up to which point the provider tests and who is responsible for what. || Before the holiday flat is handed over, you walk through it together and note the scratches.
== power-over-ethernet/power-on-the-cable
The switch first asks whether the device wants power at all. Only then does it switch the power on. || A good waiter asks before pouring. He does not simply tip water into every glass, or into a lap without one.
Each device says by its class how much it may need at most. Small devices fit on strong ports, not the other way round. || A small plug in a strong socket is fine. A washing machine on a thin extension lead is not.
Part of the power turns into heat in the cable. Long, thin and bundled cables lose more. || A long thin garden hose: less water comes out at the end than went in, and ten of them under a blanket get warm.
== power-over-ethernet/budget-and-faults
The switch keeps power free for the highest demand, even if the device uses less. || A restaurant reserves a table for eight. Even if only five come, the three chairs are taken.
If power runs short, decide beforehand who keeps it. Otherwise chance decides. || In a power cut the hospital’s generator feeds the operating theatre first and the vending machine last.
Dark, restarting or weak: each picture has its own usual cause. A short test with another port separates device and network. || If a lamp stays dark, you try it in another socket before you buy a new one.

== ethernet-design/port-plan
First count devices, add some reserve, and then check whether the power is enough. || Before a party you count the guests, buy a little more, and see whether the oven is large enough.
Many ports share one uplink. That is fine in an office, but not for a storage network. || One coffee machine for ten colleagues is enough. For a wedding with 200 guests it is not.
Two ways up, over different routes. Then a single damage does not cut off the whole floor. || A tall building has two staircases, not two doors to the same one.
== ethernet-design/acceptance
Before the work begins, agree in numbers on what “finished and good” means. || “A nice haircut” leads to arguments. “Two centimetres shorter” can be checked.
Good names tell you place and kind at a glance, without a list. || “Floor 2, room 14” on the door helps every visitor. “Sunshine room” helps only those who know it.
At the end you hand over plans, lists and measurements, not only running devices. || With a used car you also want the service book and both keys.
