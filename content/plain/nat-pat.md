== nat-motivation/scarcity-and-terms
NAT was meant as a bridge until IPv6 arrived. The bridge has been standing for thirty years. || The container classroom in the schoolyard, put up “just for one winter”, in which your own children now sit.
The router replaces the inner address by the public one, and on the way back it swaps them again. || The office sends all letters with the company’s address. When answers come, the secretary knows whose they are.
Four terms describe whose address it is and from which side you look at it. || At home you are “Dad”, at work “Mr Novak”. The same person, seen from two sides.
== nat-motivation/nat-is-not
NAT is not a firewall. It drops unknown packets only because it does not know whom they are for. || If the postman cannot read the name, he does not deliver the letter. That does not make him a guard.
NAT costs something: calls from outside are difficult, some programs need help, and tracing takes longer. || A shared letter box saves space, but somebody always has to sort.
It has honest advantages too: you can change the provider without renumbering everything inside. || If the company moves, only the address on the letterhead changes. The room numbers stay.
== static-nat/publishing
For a server someone outside begins. So the translation must be entered in advance. || If you expect a parcel for “the red house”, tell the postman beforehand which one that is.
Packets for the extra address come to your router only if it answers for it or the provider sends them there. || A second name on the letter box works only if the post office knows about it.
Such an entry opens the server completely. A rule must limit it to the ports you need. || You give the painter the key to the flat, but lock the bedroom.
== static-nat/directions-and-limits
Count your public addresses carefully. Some are already used by network, provider and router. || Of eight chairs, one belongs to the host, one is broken and two are taken. Do not invite eight people.
Often you do not need an address for each server. Names or ports can keep them apart. || One street door with several bells is enough for many tenants.
Test from outside as well. From inside something can look right that nobody else can reach. || Go out into the street to see whether your shop sign is lit.
== dynamic-nat/pools
Each device borrows a public address, as long as there are any left. || The library has thirty umbrellas to lend. When it rains and the thirty-first visitor comes, they get wet.
Whoever comes first has Internet, whoever comes later does not. So the fault seems to wander. || With too few towels at the pool, each day somebody else is without one.
A single word, “overload”, lets thousands share the addresses with the help of ports. || Instead of one taxi per person you now take a bus with numbered seats.
Those who are not on the list are not translated, and no answer ever finds its way back to them. || You post a letter without a sender. It may arrive, but nobody can answer you.
== dynamic-nat/timeouts
Entries have to disappear again at some time, otherwise the table fills up. || At the cloakroom, tickets that nobody collects are cleared away in the evening.
If the time is too short, quiet connections are cut without anyone noticing. || You think for a moment on the phone, and the operator hangs up because she hears nothing.
If it is too long, those who have long gone still block the places. || Towels on the sunbeds: the hotel is full, though half of the guests are at breakfast.
== pat/port-mapping
Many share one address. The port number tells whose answer it is. || At the cloakroom there are fifty black coats on one rack, but each has its own number.
If two PCs choose the same port, the router gives one of them another. || Two children with the same coat: one gets a red button, so that they are not mixed up.
In the table you can read who is talking to whom and how they were translated. || The guest book at reception: name, room, whom they are visiting.
== pat/capacity-and-icmp
One address has about 64,000 ports. That is enough for a few hundred busy computers. || A car park with 64,000 spaces seems endless, until everyone comes with ten cars.
Ping has no port. The router uses the number in the ping instead. || If the parcel has no address label, the clerk uses the order number.
Some protocols have neither. They need to be packed into another one. || An unusual sports bag that does not fit on the conveyor goes into a tray first.
== port-forwarding/destination-nat
A rule at the entrance says: whoever comes to this port is sent to that server. || “Deliveries: gate 3.” The sign sends the lorry to the right place.
Check in order: is the service running, does its address stay the same, does the rule match, does the firewall permit it? || The bell does not ring: button, wire, battery, or simply nobody at home?
An unusual port hides nothing. It only makes things quieter. || Painting the door green does not keep out a burglar. It only confuses the leaflet distributor.
== port-forwarding/hairpin-and-upnp
From inside, you often cannot reach your own server by its outside address. || You ring your own mobile from the same mobile: it is engaged.
Three ways out: another DNS answer inside, turning back at the router, or its own network. || To get to your own garden you do not have to go round the block; take the terrace door.
With UPnP devices open doors themselves, without asking. Switch it off if you do not need it. || A robot vacuum cleaner that opens the front door because it wants to clean the pavement.
== port-forwarding/nat-on-linux
One rule changes who should receive it, another one who sent it. Each has its place on the way. || At the reception, the room number is written on incoming parcels, and the hotel’s address on outgoing ones.
One line says how the PC asked and how the answer will look. || A cloakroom ticket has two halves: one says whose coat it is, the other one which number will be called out.
The kernel tells you step by step what it does with the packet. In the middle, the private address already applies. || Parcel tracking: at each station you see which label is on it at that moment.
From inside there are three different failures, and each has its own sign. || The door says “no such flat”, or someone answers from the wrong window, or you are let in.

== nat-tables/table-and-timers
The table shows every conversation with its age and remaining time. It is a rich source. || The parking attendant’s list: who, since when, until when.
From the pattern you recognise scans, regular reports or forgotten sessions. || Someone who rings at every door in the street is not visiting a friend.
Do not delete everything, only the entry that causes trouble. Otherwise you cut off everybody. || Because of one wrong name you do not throw away the whole guest list.
== nat-tables/logs-to-users
To find out who it was, you need address, port and exact time, and several logs together. || “A white car” is not enough. Number plate, place and time lead to the driver.
If a clock is wrong, you blame an innocent person. || The camera is one hour slow, and suddenly the cleaner is on the picture instead of the thief.
Such logs are large and contain private things. Store what is needed, for a limited time. || The doorman notes who came, not what they talked about, and after a while the book is destroyed.
== nat-problems/payload-addresses
Some programs write their address in the letter as well. NAT changes only the envelope. || On the envelope is the company’s address, but in the letter it says “come to room 7”. Nobody outside finds room 7.
A helper in the router corrects the letter. But it can also make mistakes or be blind because of encryption. || The secretary who “improves” your letters sometimes changes what you meant.
“It rings, but I hear nothing”: the signalling gets through, the voice does not. Look at both separately. || The parcel slip arrived but not the parcel. So the post is working, just not the parcel service.
== nat-problems/helpers
It becomes difficult when a second connection is arranged in the first one. || On the phone you say “call me back on extension 12”. Outside, nobody can dial an extension.
The PC tells the server its private address, and the server calls into nothing. || You leave a note “come to the kitchen” for a craftsman who does not know which house is meant.
A helper only makes sense if nobody else is correcting already. || Two people who straighten the same picture at the same time will hang it crooked.

== nat-problems/traversal
Two people behind NAT need a meeting point to find out how each can reach the other. || Two friends in different hotels do not know their room numbers. A common friend tells them both.
Some routers change the port each time. Then only a middleman helps who passes on everything. || If the direct meeting does not work, the friend carries the messages back and forth.
Companies must allow the right UDP ports, otherwise it works only by detours and with worse quality. || If the main road is closed, the delivery comes by the field path: late and shaken.
== nat-traversal/nat-behaviour
Ask two things: which number do I show outside, and who may call me back on it? || With some offices, you always see the same number on your display, with others a different one each time.
Both sides must meet at the same door and recognise each other. || Two friends who agree on “entrance 3” only meet if nobody has locked or moved it.
In the experiment one word in the configuration decided between success and failure. || A lock that changes its number after every visit is of no use for a key that has been agreed upon.
There are agreed manners for NAT, but not every device has read them. || In a queue you keep your place for a while if you step out briefly, but not all queues are equally patient.

== cgnat/double-translation
Your provider translates once more, so you share the public address with strangers. || Your flat has no letter box of its own. The whole block shares one in the next street.
Compare the address on your router with the one websites see. If they differ, there is a second NAT. || You think you live at number 5, but all letters to you say “number 80, staff entrance”.
Nobody can reach you from outside, because the outer NAT knows no rule for you. || You have hung a sign on your own flat door, but the front door of the building stays locked.
Solutions: IPv6, a public address on request, or a tunnel that starts from inside. || If visitors cannot get in, you meet them outside or hold the line from inside.
== cgnat/port-blocks
Each customer gets a fixed block of ports. That limits how many can share one address. || 64,000 sheets of paper, each class gets a pack of 1,000: that is enough for 63 classes.
With fixed blocks the provider only has to note who had which block when. || Instead of every single sheet you note only who took which pack.
== nat-ipv6/nat64-dns64
Phones with only IPv6 reach old servers through a translator that DNS helps to find. || You dial a special prefix, and an interpreter joins the call automatically.
It fails if a program uses a bare IPv4 number instead of a name. || The interpreter is only added when you dial via the exchange, not when you knock on the door directly.
This is common in mobile networks. Devices that can do without IPv4 say so. || At the buffet: “I don’t need a plate, I brought my own.” So fewer plates are needed.
== nat-ipv6/nptv6-and-policy
With two providers you may swap only the front part of the address. The devices keep theirs. || The office changes its dialling code, but all extensions stay the same.
A firewall protects without NAT: answers in, nothing uninvited, useful ICMPv6 allowed. || A house without a hedge is safe if the door is locked.
== nat-troubleshooting/order-of-operations
Rules at the outside see the public address, routing and rules inside the private one. Order matters. || First take off your coat, then your jumper. The person at the door sees the coat, the one inside the jumper.
Check first without NAT, then the sides, then the list, then the way back. || The car does not start: first fuel, then battery, then key, and only then the engine.
Record inside and outside at the same time. The comparison shows what the router did. || Two cameras, one on each side of the tunnel, show whether the car came out again.
== nat-troubleshooting/both-sides
Look from both sides at the same time. Then you know whether it gets lost before, in or behind the router. || A parcel was handed in and did not arrive. Ask at both counters before you blame the lorry.
Look for a feature that the router does not change. || At the airport you recognise your suitcase by the scratch, even if a new label is stuck on it.
Every manufacturer replaces the address at a different point. So ask the manual, not your memory. || In one country you pay before eating, in another one afterwards. Ask instead of guessing.

== nat-troubleshooting/overlapping-networks
If both sides use the same network, the PC looks for the other one next door and does not find it. || There is a Garden Street in both towns. You go to the one round the corner and wonder.
Each side gets a substitute address for the other. Both directions must be translated. || In a class with two Annas, one is called “Anna B.” – by everybody, always.
DNS must give out the substitute addresses, otherwise nobody knows them. || The nickname has to be in the phone book, or nobody will find it.
It is only a temporary solution. Set a date for proper renumbering. || Tape on the hosepipe lasts one summer. After that you buy a new one.
