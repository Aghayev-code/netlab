== why-ipv6/exhaustion-and-design
There are not enough IPv4 addresses. Buying, sharing or translating costs money and causes trouble. || A town has run out of phone numbers. Now three families share one line and argue about who may call.
IPv6 has so many addresses that every device can have its own. And some old habits were tidied up. || When moving into a bigger house you do not only get more rooms; you also throw away old stuff.
Only the addressing layer is new. Everything you know about cables, TCP and web pages stays. || The town gets new street names. The houses, shops and buses are the same.
== why-ipv6/adoption
IPv6 is in daily use. Many people use it without knowing. || You have probably eaten food with E-numbers today without reading the label.
Look for an address that begins with 2 or 3. Only then do you have IPv6 to the Internet. || A phone may show full bars for the home system and still have no outside line.
The old and the new protocol do not understand each other. So most networks speak both. || At a border people pay in two currencies. The till takes both, but coins of one do not fit the other machine.
== ipv6-notation/hextets-and-double-colon
An IPv6 address is eight groups of four hex digits, separated by colons. || A long bank account number is written in groups of four, so that you do not get lost.
Leave out zeros at the front of a group, and one row of zero groups may become a double colon. || You say “7” and not “0007”, and instead of “nothing, nothing, nothing” you say “nothing for a while”.
The double colon may be used only once, otherwise nobody knows how many zeros belong where. || “Then a few stops, then the market, then a few stops”: from this no one finds the right stop.
Count the written groups. What is missing to eight are the zeros behind the double colon. || Eight chairs, three people: so five are empty. You do not have to see them.
== ipv6-notation/canonical-form
The same address can be written in many ways. One agreed form makes searching possible. || “Mr J. Smith”, “John Smith” and “Smith, John” are one person, but a search finds only one of them.
Programs should compare addresses as numbers and not as text. || “½” and “0.5” look different, but the baker uses the same amount.
A link-local address exists on every interface, so you have to say which one you mean. || “Meet me at the entrance” – a department store has four of them. Say which one.
== ipv6-types/unicast-types
There are addresses for the whole world, for your own organisation, and only for your own link. || A passport for the world, a staff card for the company, and a first name for the family.
Every interface makes itself a link-local address at once, without any help. || As soon as you enter a room you can speak to the people in it. You need no phone number for that.
Private IPv6 addresses contain a random part, so that two companies hardly ever have the same. || If you choose a long random password, you do not have to ask whether someone else has it.
One device with several IPv6 addresses is normal. Each has its purpose. || You have a private mail address, one at work and one for newsletters, and you are still one person.
== ipv6-types/multicast-anycast
IPv6 no longer shouts to everybody but speaks to groups. || Instead of an announcement in the whole hospital, only the pagers of the children’s ward go off.
For each address there is a tiny group in which almost always only this one device is. || You call “everyone whose birthday is on 3 March, please”. Usually only one person looks up.
Anycast: many places have the same address, and the way leads to the nearest. || You follow the sign “toilet”. There are ten in the building, and you find the nearest one.
== ipv6-header/eight-fields
The addresses are longer, but the header has fewer fields and is always equally long. || The new form has longer lines for the name but only half as many questions.
There is no check value any more, because Ethernet and TCP check anyway. || If the parcel is weighed at the start and at the end, not every postman on the way has to weigh it.
Because everything is always in the same place, a router can read it very quickly. || In your own kitchen you find the salt in the dark.
The flow label shows which packets belong together, even if the content is hidden. || Suitcases of one tour group all carry the same coloured ribbon. No need to open them.
== ipv6-header/extension-and-pmtud
Extra information stands in additional headers. Each says which one comes next. || A treasure hunt: each note tells you where the next one is hidden.
Routers do not cut packets any more. They report “too big”, and the sender makes them smaller. || The post office no longer repacks. It sends the parcel back with a note: “maximum 60 cm.”
Every IPv6 link must carry at least 1280 bytes. So this size always works. || Hand luggage of this size is allowed on every airline. You need not ask.
== neighbor-discovery/ns-na-dad
IPv6 asks for a neighbour’s MAC address in a small group and not from everybody. || Instead of shouting through the whole office you ask only at the desk where the person probably sits.
Before a device uses an address, it asks whether somebody already has it. Silence means free. || “Does anyone mind if I take this chair?” Nobody says anything, so you take it.
The device remembers for each neighbour whether it is certainly there or has to be checked again. || In your phone book there are numbers you rang yesterday and others from years ago that you would try out first.
== neighbor-discovery/router-advertisements
The router introduces itself regularly and names the network. No server is needed. || The tour guide holds up a sign every few minutes: “City tour, group 4, here!”
Every device believes every router announcement, even a wrong one. The switch should block foreign ones. || Someone with a clipboard and a yellow vest sends the cars into the wrong car park. Everybody follows.
Look at which routers your computer has learned. Two of them should have a reason. || Two people both claim to be the head waiter. You ask who really works here.
== slaac-dhcpv6/slaac-privacy
The router gives the first half, the device makes up the second half. Nobody keeps a list. || At the campsite you get the row, and the place in it you choose yourself.
The second half used to be made from the MAC address. Today it is random, to protect you. || Earlier your initials were on every bag. Now you use a new tag for each trip.
Without a list nobody knows later who had which address. You have to collect that separately. || At the campsite with free choice, nobody can say in autumn who stood on place 12 in July.
== slaac-dhcpv6/dhcpv6-modes
With a few switches the router says who gives the address and who gives the DNS server. || The sign at the hotel: “Keys at reception, towels at the pool.” You go where the sign sends you.
DHCPv6 has similar steps to the old DHCP, but different names, ports and identifiers. || In another country breakfast works in almost the same way, only the words on the menu are different.
Android does not take addresses from DHCPv6. So offer SLAAC, too. || If some guests eat no meat, you do not serve only steak.
== ipv6-subnetting/why-64-and-48
Every network gets a /64, whether it has three devices or three thousand. || All letter boxes in the house are the same size, for the single person and for the family.
Between /48 and /64 you have four hex digits to number your networks as you like. || The town gives you a whole street. Which number goes on which house, you decide.
Divide only at whole hex digits. Then you can read the borders without calculating. || You cut the chocolate along the grooves. It works elsewhere too, but it crumbles.
== ipv6-subnetting/prefix-delegation
The home router gets not one address but a whole block, and hands out networks from it. || Not one bus ticket for the family but a whole booklet, from which each one takes theirs.
With a single /64 only one network is possible. A /56 gives 256, enough for guests and devices. || A house with only one room is enough until the first visitor wants to stay overnight.
If the provider changes the block, all addresses at home change. Fixed names or inner addresses help. || If the town renumbers your street every month, you tell your friends “the house with the blue door”.
== ipv6-routing/static-and-dynamic
Routing works as in IPv4. You only have to switch it on for IPv6 first. || A new bus follows the same timetable. The driver just has to turn the key.
The next hop is usually a link-local address. So the interface has to be named, too. || “Give it to Peter” – which Peter? “The one at the back door.” Now it is clear.
Some routing protocols have a new version for IPv6, others learned it as an additional language. || Some people take a new phone for the new network, others only a second SIM card.
A route is needed there and back. This rule never changes. || It does not help to find the way into the maze if you do not know the way out.
== ipv6-routing/first-hop-redundancy
Two routers may introduce themselves. If one fails, the devices notice and take the other. || Two bakeries in the street. If one is closed, you go to the other without anyone telling you.
You can set which router is preferred. And a router can say goodbye when it leaves. || “Please go to counter 1 first.” When the counter closes, the employee puts up a sign.
If it has to be quick, two routers share a virtual address, and one steps in within a second or so. || In the theatre the understudy stands ready in costume. The audience hardly notices the change.
== transition/dual-stack
A device tries both protocols almost at once and takes the one that answers first. || You ring the front door and the back door. Where someone opens, you go in.
Because the other one steps in, nobody notices that IPv6 is broken. Everything is only a little slow. || A bicycle with a dragging brake still moves. You just wonder why you are so tired.
Two protocols mean two plans and two sets of rules. The forgotten one is the open door. || Two front doors, two locks. It does not help if you lock only one.
== transition/nat64-and-tunnels
A translator helps a device with only IPv6 to talk to an old server with only IPv4. || An interpreter on the phone: you speak your language, the other side hears its own.
A tunnel packs one protocol into the other for a part of the way. || The car goes on the ferry. On the water it is cargo, afterwards it drives by itself again.
Best is real IPv6, then translating, and a tunnel only for a limited time. || A bridge is better than a ferry, and a ferry is better than swimming.
== ipv6-security-ops/firewalling-icmpv6
A firewall protects you, not NAT. It is needed with IPv6 just as before. || An unlisted number does not keep burglars out. The lock on the door does.
ICMPv6 must not be blocked completely, because IPv6 needs it to work. || If you forbid all phone calls in the company to stop private ones, no customer can call any more either.
On the local network anyone can claim anything. Protection belongs in the switch. || At a costume party anybody can say they are the host. Someone at the door has to know the real one.
== ipv6-security-ops/dual-stack-faults
First find out which of the two protocols has the fault. Test each by itself. || If the sound is bad, first unplug one loudspeaker, then the other.
Then go upwards: address, gateway, outside, name, application. || First see whether there is power, then whether the plug fits, and only then read the manual.
Certain symptoms belong to certain causes. Whoever knows them saves half the search. || Wet floor under the sink: the pipe. Wet floor under the window: the rain.
