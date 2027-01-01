== what-is-a-network/parts-of-a-network
A network needs someone who talks, something that carries the talk, and rules both sides follow. Take one away and nothing works. || Two children with tin cans and a string: the children are the devices, the string is the link, and “say over when you finish” is the rule.
End devices are where data begins and ends. The devices in between only pass it on; they do not want the data for themselves. || You write a parcel and your aunt opens it. The sorting centre in between never wants your parcel, it only sends it the right way.
Connecting computers lets people share things and reach each other, instead of buying everything once per desk. || One washing machine in the basement serves the whole house. Nobody needs their own, as long as there is a way to get to it.
== what-is-a-network/how-networks-grew
In the beginning each maker built its own kind of network, and they could not talk to each other. || Think of a drawer full of old phone chargers: every brand had its own plug, and yours never fitted your friend’s phone.
A router stands with one foot in each network and passes messages across. All networks only have to agree on one common language: IP. || Two villages with different dialects share one interpreter who lives at the border. Nobody has to learn a new dialect.
The Internet is the roads. The Web is only one of the things that travel on them, next to mail, calls and games. || The road network is not the same as the bus service. If the buses stop, lorries and bicycles still use the road.
== network-types/by-size
Networks are named after how far they reach. The larger the area, the more likely the cables belong to someone else. || Your kitchen shelf is yours. The street outside belongs to the city, and for the motorway you may have to pay.
Inside your building, speed is cheap and you own everything. Between cities you pay every month, and distance costs time. || Carrying a box to the next room is free and takes seconds. Sending it to another country costs money and takes days, however hard you hurry.
Wi-Fi replaces the cable, not the network. You are in the same local network, only without a wire. || A cordless phone at home still uses the house line. You can walk around with it, but it is no mobile phone.
== network-types/by-access
Internet, intranet and extranet work in the same way inside. They differ only in who is let in. || A restaurant has a dining room for everyone, a kitchen for staff and a back door for suppliers. The building is the same; the doors differ.
A VPN encrypts your data and sends it through the public Internet, so that outsiders see a stream they cannot read. || You send a locked metal box by ordinary post. The postman carries it like any other parcel, but only your branch office has the key.
“In the cloud” means: on somebody else’s computer, which you reach over the network. || You store your winter tyres at the garage instead of in your cellar. They are still real tyres in a real room, only not your room.
== topologies/physical-topologies
The shape of the cabling decides what happens when one piece breaks: everybody stops, or only one device does. || Old Christmas lights in a chain: one bulb dies and all go dark. With separate sockets, only one lamp goes out.
If every device is connected to every other one, the number of cables explodes as the group grows. || Four friends shaking hands need 6 handshakes. In a class of 30 it is 435, and nobody wants to organise that.
With a central switch each device has its own cable. A broken cable hurts one person, and you see at once which one. || In a block of flats each flat has its own fuse. If yours blows, the neighbours keep watching television.
== topologies/logical-topologies
One drawing shows where cables and boxes are, the other shows how the data moves. You need both, for different questions. || For a flat you have a floor plan and an electrical plan. To hang a picture you need the second one, to buy a sofa the first.
A hub looks like a star from outside but copies everything to everybody, so in reality all share one line. || A flat with separate bedrooms but paper-thin walls: you have your own door, yet everyone hears every word.
A good diagram uses the usual symbols, names, addresses and a date, so that a stranger can work with it. || A recipe that says “some flour, bake until done” helps only its author. With amounts and times, anyone can bake the cake.
== media/copper-and-fibre
Ones and zeros must be turned into something that can travel: voltage, light or radio. On the way it gets weaker. || Calling to someone across a field: your words become sound, and the farther away they stand, the less they hear.
Two wires twisted around each other cancel most of the outside noise. That is why the twisting must not be undone. || Two people carrying a table get pushed from the side equally. The table stays level, because both were pushed the same way.
Glass fibre sends light instead of electricity. It reaches far and does not care about electrical noise. || A torch signal between two hills is not disturbed by the thunder. Shouting would be.
Long distance or a lot of electrical noise: fibre. Short way to a desk or a device that needs power: copper. || For the way to the bakery you walk; for another city you take the train. Nobody asks which one is better in general.
== media/radio
Everyone on one radio channel shares the same air, so only one can speak at a time. || At a dinner table there is one conversation. If two talk at once, both have to repeat themselves.
Low frequencies pass through walls better, high ones carry more data but are stopped sooner. || Through the wall you hear the bass of your neighbour’s music, but not the high notes.
Distance, walls and water swallow the signal. Metal and concrete are the worst. || A lamp in the hall lights the next room a little through frosted glass, but not at all through a concrete wall.
== packets/packet-switching
Either a line is reserved for you alone, or everyone cuts data into pieces and shares the line. || A reserved table stays empty while you are late. In a canteen, every free chair is used at once.
Your message is cut into numbered pieces. Each travels by itself, and the receiver puts them in order again. || You send a friend a jigsaw in several envelopes, numbered. They may arrive in any order; the picture comes out the same.
The network promises to try, not to succeed. Pieces can be late, lost or in the wrong order. || Ordinary post without tracking: mostly it arrives. If it matters, you ask for a confirmation.
== packets/encapsulation-intro
Each layer packs what it received into its own wrapping with its own label. || Sweets are wrapped in paper, put in a bag, the bag in a box, the box on a pallet. Each wrapping is read by someone else.
The outer wrapping is new on every stretch. The inside, with the final address, stays the same. || On a trip with three trains you have three seat numbers, but your suitcase keeps the same label with your home address.
Wrapping costs space. With large messages you hardly notice; with tiny ones there is more wrapping than content. || A lipstick delivered in a shoebox full of paper. Ordering ten at once would have needed the same box.
== addresses/mac-ip-port
Three addresses answer three questions: which card here, which computer in the world, and which program on it. || A letter to a hospital: the city and street find the building, the ward finds the floor, the name finds the patient.
A MAC address says who you are, not where. To find a way through the world you need an address that contains the place. || Your fingerprint identifies you anywhere, but no postman could find your house with it.
The port number tells the computer which program the data is for. || One street address, many bells at the door. Without the name on the bell, the visitor would not know where to ring.
== addresses/names
People use names, machines need numbers. DNS looks up the number for the name. || You tap “Mum” on your phone. The phone dials a number you may not even know by heart.
A URL is a complete instruction: how to talk, to whom, at which door, and for which thing. || “Phone the library, ask for the reading room and request book 42.” Leave out a part, and a default is used.
If it works by number but not by name, the network is fine and only the name lookup is broken. || Your phone book is lost, but you remember a number and it rings. So the phone works; you need a new phone book.
== numbers/binary
Binary has only 0 and 1. Every place is worth double the place to its right. || Kitchen weights of 1, 2, 4, 8 and 16 grams: with each one either on the scales or not, you can weigh anything up to 31 grams.
Take the largest value that still fits, subtract it, and go on with the rest. || Paying 172 with notes and coins: you begin with the largest note that is not too much, then the next one.
An IP address is one long row of 32 bits, only written as four numbers for us. Subnet masks cut it between bits. || A phone number is one row of digits. We write it in groups so that we can read it, but the phone does not care.
== numbers/hexadecimal
One hex digit stands for exactly four bits. So a long row of bits becomes short without losing anything. || Instead of drawing 23 single lines, you bundle them in fives. Shorter to read, but the same number.
Split the byte into two halves and translate each half by itself. || The time 14:35 has two parts. You read hours and minutes separately and never mix them.
A MAC address is 48 bits in 12 hex digits. Colons, hyphens or dots are only a way of writing it. || A phone number with spaces, brackets or hyphens reaches the same person.
== performance/bandwidth
Lines are sold in bits, files are measured in bytes. Eight bits make one byte, so divide by eight. || The petrol price is per litre, but your grandfather thinks in gallons. Both are right; you just have to convert before you compare.
Size in bits divided by speed gives the shortest possible time. Real life takes a bit longer. || 100 kilometres at 100 km/h is one hour on paper. With traffic lights it is never exactly one hour.
Bandwidth is what the line could do, throughput what it does now, goodput what is useful to you. || A bus with 50 seats, 30 people on board, 20 of whom are travelling to work. Three numbers for the same bus.
Bits or bytes, steps of 1000 or of 1024: first make the units the same, then compare. || Ten euros and ten dollars look equal on paper. Only after converting do you know who has more.

== performance/latency
Delay comes from distance, from putting the bits on the line, from waiting, and from processing. || A trip to the shop: the way there, loading the car, the queue at the till, and the cashier. Making the road wider helps only with one of them.
A page needs many short questions and answers. If each has to travel far, the waiting adds up. || Building a shelf with someone who answers only by post: each question costs two days, however short it is.
Jitter means that the delay keeps changing. Loss means that pieces are missing. Calls suffer from both. || A bus every ten minutes is fine. Three at once and then none for half an hour is not, though the average is the same.
== communication/patterns
The client asks, the server answers. It is a role in one conversation, not a kind of machine. || In a shop you are the customer. In your own shop you serve others. It depends on who asks.
You can speak to one, to all, or to a group that has signed up. || A private message, a loudspeaker announcement in the station, and a newsletter for subscribers.
One direction only, taking turns, or both at once: these are the three ways to share a link. || The radio only talks to you, walkie-talkies take turns, and on the phone both can talk at the same time.
== communication/standards
A protocol fixes how messages look, what they mean and in which order they come. || Ordering in a café: first the greeting, then the order, then paying. If you start by paying, the waiter is confused.
Different organisations look after different parts: IETF for the Internet, IEEE for local networks. || One authority decides on road signs, another on the shape of power sockets. You notice neither, because both work.
RFCs are the free, numbered documents that describe the Internet’s rules. A published one never changes; a new one replaces it. || A printed law gazette: old issues are never rewritten. If something changes, a new issue says so.
== first-network/host-configuration
Address, mask, gateway and DNS server: each does its own job, and each causes its own kind of fault. || To visit people you need your own address, a map of your quarter, the way out of town and a phone book.
The mask tells a computer who lives in the same street. Everyone else is reached through the gateway. || A note to a neighbour you put into their letter box yourself. A letter to another town goes to the post box.
Fixed addresses for devices others must find, automatic ones for everything else. || Employees on the road take any free desk. The reception always stays in the same place, so that visitors find it.
== first-network/testing
Ping asks another device whether it is there and measures how long the answer takes. || You call “are you there?” down the stairs. The answer tells you that someone is home, and roughly how far away they are.
Test close to yourself first and move outwards. The first failure shows the place. || No light in the lamp: first the bulb, then the socket, then the fuse, and only then do you ring the power company.
The wording of the error says who noticed the problem. “Timed out” means silence, “unreachable” means someone answered no. || A letter that never gets a reply is different from a letter that comes back stamped “address unknown”.

== standards-and-documents/who-decides
There is no authority for everything. Cable, Ethernet and Internet each have their own rule makers. || With a toothache you go to the dentist, with a broken tooth on the bicycle to the workshop. Both are about teeth.
A standard is for everybody, a logo means tested, and an invented name belongs to one company. || A screw M6 fits everywhere. The special screw of a furniture maker only fits that maker’s cupboard.
Order so precisely that afterwards anybody can check whether it has been delivered. || “A nice cake, please” leads to arguments. “Chocolate, for twelve people, Saturday at ten” does not.
== standards-and-documents/read-an-rfc
First look at the top of the document: is it still valid, and how binding is it? || With a milk carton you also look at the date before you pour.
MUST, SHOULD and MAY in capitals are not decoration. They say how free a maker is. || House rules: the front door must be locked, the stairs should be swept, flowers may be planted.
Search for one word, and give number and section, so that others find it at once. || In a cookery book nobody reads from page one. You look in the index under “pancakes”.
== your-lab/three-places
Break things in the simulator, look closely in the prepared file, and see real life on your own computer. || Learner drivers begin on the empty car park, watch films of accidents, and only then drive into town.
Wireshark needs a helper in the system in order to listen. Without it, the program opens, but stays deaf. || A radio without an aerial switches on and lights up. It just does not receive anything.
Write down how it was before you change anything. Then every experiment is harmless. || Before taking a clock apart, you photograph it. Otherwise one small wheel is left over at the end.
== your-lab/may-i
Ask whose network it is and whose data you will see. If the answer is not “mine”, ask first. || You may open your own letters. Your neighbour’s stay shut, even if they are lying in your hall.
Even with encryption it remains visible who talks to whom. That alone can be very private. || Nobody hears what you say at the doctor’s. But whoever sees you go in every week has learned something.
Record little, pass on even less, and throw it away afterwards. || For the locksmith you photograph the lock, not the whole flat with the safe.
