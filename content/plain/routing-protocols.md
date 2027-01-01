== dynamic-concepts/why-dynamic
The routers tell each other what they know and find new ways themselves when something breaks. || Taxi drivers warn each other by radio about a traffic jam. Nobody waits for a new map to be printed.
Three kinds: trusting a signpost, having a whole map, or choosing by which countries you pass through. || One asks for directions, one reads the map, and one says, “Anywhere, but not through the toll road.”
== dynamic-concepts/convergence
After a failure: notice it, tell others, calculate, enter the new way. Noticing often takes longest. || A burst pipe: someone has to see the puddle first. After that everything goes quickly.
Each protocol measures “short” differently: number of stops, speed, or a mixture. || The shortest way home: fewest traffic lights, fewest kilometres or fewest minutes?
For a moment the routers disagree and packets go astray. It is only bad if it never stops. || When the timetable changes, there is confusion for a day. If it lasted a year, something would be wrong.
== rip/spreading-distances
Each router tells its neighbours its distances, and they add one. || “It’s two streets to the baker from me.” – “Then it’s three from me.”
If a network fails, two routers can keep raising each other’s number. At 16 they give up. || Two people each heard the rumour from the other. It gets bigger each time, until someone laughs.
Do not tell your neighbour what you learned from them, and report losses at once. || Do not tell a joke to the person you heard it from.
== rip/ripv2-ripng
Version 2 also sends the mask, version ng is for IPv6. Version 1 is out of date. || The first edition of the map had no street numbers. Nobody uses it any more.
One missing line and networks are summarised wrongly. Send updates only where routers are. || If the form asks only for the town and not for the street, all letters land at the town hall.
RIP is easy but slow and small. Only for tiny networks or for learning. || Training wheels are good for the first week, not for the Tour de France.
== eigrp/metric-and-successors
EIGRP looks at the narrowest point of the way and at the sum of all delays. || A journey is as comfortable as its worst section, and as long as all sections together.
A neighbour may be a reserve if it is closer to the destination than I am myself. || You ask the way of someone who lives nearer to the station than you do. They will certainly not send you past your own house.
This rule makes sure that the reserve does not lead back through myself. || “I know a short cut!” – if it goes through your own garden, it is none.
== eigrp/dual-and-queries
Without a reserve the router asks all neighbours, and they ask theirs. || You are looking for a recipe and ask friends, who ask their friends. Until all have answered, the kitchen stays cold.
If one does not answer, everyone waits. In large networks this can take minutes. || The group cannot leave because one person has not answered the message.
Two means keep the question small: small branches are not asked, and summaries answer for everyone. || You do not ask the new trainee about the company’s history, and the archivist answers for the whole department.
Good in existing Cisco networks. For new ones with different makers rather OSPF. || The old family car still drives perfectly. Nevertheless, for a new one you look around.
== ospf-basics/hello-and-adjacency
Neighbours get to know each other step by step: hear, be heard, compare, know the same. || First a nod, then a greeting, then a chat, and in the end you know the same news.
Certain settings must be equal on both sides, otherwise there is no friendship. || Two people want to play tennis: same place, same time, same rules, or it will not work.
Every router has a name in the form of an address. Set it yourself, so that it does not change. || A house number on the wall is better than “the house with the red car in front”.
On a shared network one router speaks for all, so that not everybody has to talk to everybody. || In class the class speaker collects the wishes. Otherwise there would be hundreds of conversations.
== ospf-basics/spf-and-cost
Every router describes only itself. Put together, all have the same map. || Each child paints their own house, and together it makes a picture of the whole village.
From the map each one works out the shortest ways, always taking the nearest unfinished point next. || When you spill water on the table, it reaches the nearest things first and then spreads.
Fast lines are cheap, slow ones expensive. Today the basic value has to be raised. || A scale for trucks that shows 0 for every letter. You need a finer one.
You can set the cost by hand, but rarely, and the same at both ends. || You can put a “slow” sign in front of your house, but if everybody does, nobody pays attention.
== ospf-areas/areas-and-abrs
Large networks are divided, so that not every small change is calculated everywhere. || A broken street lamp interests the district and not the whole country.
All areas touch area 0. Traffic between two areas goes through it. || All underground lines meet at the main station. To change you have to go there.
Borders save work, but only a summary makes the table smaller. || Sorting the shopping list by shops is good. Writing “fruit” instead of twelve kinds makes it shorter.
One area is enough for most. Divide only if there is a natural border. || A family of four does not need a floor plan with departments.
== ospf-areas/lsa-types-and-stubs
There are different kinds of messages: about myself, about my network, about other areas, about outside. || A newspaper has a local section, national news and foreign news. Each comes from a different desk.
A letter in the table shows whether a route comes from your own area, another one, or outside. || The label on the fruit: from the region, from the country, imported.
Small branches need no details about the outside world. “Everything else that way” is enough for them. || A mountain hut needs no city map, only the sign to the valley.
== ospf-troubleshooting/stuck-states
The state in which two neighbours are stuck shows the reason. || If the car clicks but does not start, it is the battery. If it turns over but does not fire, it is the fuel.
Go in order: does ping work, which state, which settings, which messages? || First ask whether it hurts, then where, and only then take an X-ray.
Small greetings get through, but the large table of contents does not if the packet sizes differ. || You can wave through the window, but the wardrobe does not fit through.
== ospf-troubleshooting/dr-and-segments
The first one to arrive becomes the speaker and stays so, even if a better one comes later. || Whoever sits in the driver’s seat first drives. Nobody changes while the car is moving.
Both ends must understand the link in the same way. Otherwise they are friends, but the map does not fit. || One thinks it is a date, the other a business dinner. They sit at the same table and still talk past each other.
Neighbours are there but a route is missing: check whether it is announced, known, and chosen. || The invitation did not come. Was it written, posted, or thrown away with the leaflets?
== isis/levels-and-net
IS-IS thinks like OSPF but was made for other networks and arranged a little differently. || Handball and football: ball, goal, team. Those who know one quickly learn the other.
It runs directly on Ethernet, without IP. So it works before any address has been set. || Talking across the garden fence works even if neither has a phone yet.
Its address is read from the right: end mark, device, and the rest is the area. || On an Arabic page you begin on the right. You just have to know it.
Level 1 knows its own area, level 2 connects the areas. The border lies on the cable and not in the router. || Two countries whose border runs through the middle of the river and not through a house.
== isis/compare-and-fabric
Both do the same job. They differ in transport, in extension and in who knows them. || Left-hand or right-hand traffic: both get you there. What counts is what the others around you do.
New information can simply be added, and old devices skip what they do not know. || In a letter with an unknown paragraph you read on. You do not throw the letter away.
In a data centre you need only simple reachability between many equal switches. || For a chessboard you do not need a navigation app.
Choose what your team knows and your devices do well. || The best tool is the one you have in the van and know how to use.
== bgp-basics/as-and-policy
The Internet consists of tens of thousands of independent networks. BGP connects them without any boss. || There is no world government for the post, and yet a letter from Peru arrives in Finland.
What counts is who pays whom, not which way is shortest. || You let your friend drive across your land for free, but not every stranger who wants a short cut.
Each network writes its number on the route. If you see your own, you throw the route away. || A chain letter with signatures: if you find your own on it, you know it has gone round in a circle.
BGP is slow but reliable. It sends only changes, and neighbours are chosen by hand. || Contracts are not signed with passers-by, but with partners you know.
== bgp-basics/sessions-and-prefixes
Neighbours are entered on both sides with their number. Inside your own network use the loopback address. || Two companies exchange contact persons in writing. Nobody relies on “just ask for me”.
Only what stands exactly like that in your own table is announced. || The shop may advertise only what is really on the shelf.
Check inside whether the session is up, and outside whether the world sees you. || You have hung up a poster. Now go across the street and see whether it can be read from there.
If the word “Active” appears, that is bad: the router is still trying to connect. || “We are working on it” does not mean that it is finished.
== bgp-path-selection/attributes-in-order
There is a fixed list of criteria. The first difference decides, the rest is not read. || Choosing a flat: first it must be free, then affordable, then light. If two are equal, the balcony decides.
How packets leave you, you decide yourself. The highest preference wins. || Which door you take when leaving your house is your business.
How others come to you, they decide. You can only make one way less attractive. || You can put up a sign “please use the back entrance”, but you cannot carry the visitors round.
== bgp-path-selection/leaks-hijacks-rpki
BGP believes what it is told. Whoever announces foreign addresses gets foreign traffic. || Someone changes the signpost, and all the cars for the hotel drive to his guest house.
With RPKI the owner signs who may announce the addresses. Others can check it. || On the official list it says who may sell tickets for this concert.
Only the origin is checked, not the whole way. So caution is still needed. || The label “made in Italy” is genuine. How many hands it passed through, you do not know.
== redistribution/one-way-and-mutual
Two protocols that do not understand each other need a router that translates. || At the border between two railway systems with different track widths, all goods have to be reloaded.
Often it is enough to translate in one direction and give the other side a default route. || The tourist does not need to speak the language perfectly. “To the hotel, please” is enough.
Two translators in both directions can pass their own news back as something new. || Two interpreters translate each other’s sentences back and forth. In the end nobody knows who said it.
== redistribution/tagging-and-choice
Mark what has come across the border, and do not let it back again. || A stamp on the hand at the disco: whoever has one has already been in.
Check from both sides and with a failure, not only the normal case. || You test the new door from inside, from outside, and also when someone holds it shut.
Choose by size, devices and knowledge. Do not run several protocols without need. || One language for the family dinner. Three would be possible but tiring.
Let the new protocol run alongside with a worse grade, compare, and then switch over. || The new heating runs a week beside the old one before the old one is taken out.

== ospf-neighbours/neighbour-states
Six columns tell you who the neighbour is, how far you have got and how long you will still wait. || A contact list: name, role, when you last heard from them, and through which door you reach them.
First compare the list of contents, then order only the missing pages. || Two friends compare their sticker albums by number and swap only the ones that are missing.
The countdown shows whether the greetings arrive regularly. If it often falls low, the line is ill. || Grandma calls every evening. If she misses two evenings, you look in, even if nothing has happened yet.
== ospf-basics/lsdb-flooding
Each router writes down only what it sees itself. All the notes together are the map. || Everyone in the house draws only their own flat. Laid side by side, this gives the plan of the whole building.
News is copied and passed on without a single word being changed. || A photo of the notice goes through all the chat groups. It stays the same photo, no matter who sends it on.
Every note has a version number. The higher one counts, and very old ones are thrown away. || Of two timetables on the door, the one with the later date applies.
== ospf-networks/network-types
You have to tell OSPF whether there is one neighbour behind the port or a whole room. || A phone call and a conference need different rules, although both use a microphone.
Two routers on one cable need no chairperson. Say so on both sides. || Two people at a kitchen table do not elect a chair before they talk.
The network is made known, but nobody there is greeted. || The hotel prints the address of the kitchen in the plan, but guests are not invited in.
== ospf-networks/dr-election
Instead of everyone talking to everyone, all report to one speaker, who tells the others. || Parents tell the class representative, who writes to everybody once.
The best one is elected, but then stays until it fails. The deputy takes over at once. || A team captain is not replaced in the middle of the season because a better player joins.
Decide with the priority who may have the job, and who never. || Before the election you write down who is a candidate at all.
== ospf-configuration/single-area
Five decisions on paper save a hundred corrections on devices. || Carpenters say: measure twice, cut once.
You tell OSPF which interfaces take part. What they announce follows from that. || You do not write the guest list of the village, you only say whose door is open.
Check from the bottom up: ports, neighbours, map, routes, and the PC last of all. || First the foundation, then the walls, then the roof. Nobody checks the curtains first.
The router at the exit says “everything else through me”, but only as long as the exit is open. || The sign “way out” should be switched off when the door is bricked up.
== ospf-configuration/authentication
Without a password, anyone who says the right words may draw on the map. || If anybody can write on the notice board, sooner or later something wrong is on it.
Do not send the password itself, but a proof that you know it. || At the door you do not call out the PIN. You type it in covered by your hand.
When changing the lock, both keys fit for a while, so that nobody stands outside. || New keys are handed out first. Only then is the old lock removed.


== bgp-sessions/session-states
First the line must be up, then both introduce themselves, and only then do they talk about routes. || A phone call: dialling, “hello, this is …”, and only then the actual matter.
Only four kinds of message are needed: introduce, sign of life, news, and hanging up with a reason. || Hello. Still there? Here is the news. I am hanging up, because …
The partner must sit right next to you, and a password keeps strangers away. || Money is handed over only at the counter, and only on showing the identity card.
== bgp-basics/next-hop-and-reflectors
BGP names a far-off door. How to get to this door, the router has to find out elsewhere. || The invitation says “entrance at the harbour”. For the way to the harbour you need a town map.
Inside the company the address of the foreign door is passed on unchanged, and nobody knows it there. Better name your own gatekeeper. || Do not say “ask Mr Smith in the other firm”, say “ask at our reception”.
Instead of everyone phoning everyone, all report to two people who pass it on. || A family has two aunts who know everything. Whoever tells them has told everybody.
== bgp-security/prefix-filters
Write down what may pass. Everything that is not on the list stays outside. || At a wedding there is a guest list, not a list of all the people who are not invited.
What you believe and what you tell depends on who is standing in front of you. || You tell your family other things than your supplier.
If somebody suddenly tells a thousand times more than usual, hang up first and ask later. || If the water meter spins like mad, you turn off the tap first and then look for the leak.
== bgp-path-selection/comparing-paths
A star means “usable”, an arrow means “chosen”. Without a star the way does not count. || On the job list, a tick means “suitable”, and a circle “hired”.
Cross out step by step until one is left. What comes after that no longer matters. || In a knockout tournament nobody asks how well the loser would have played in the final.
You compare wishes only if they come from the same partner. And everyone leaves by the door nearest to them. || The grades of two schools cannot be compared. In the theatre everybody takes the nearest exit.
== bgp-path-selection/route-maps-and-communities
A list of rules from top to bottom. The first one that fits applies, and whoever fits none stays outside. || The bouncer goes through his rules: member – come in; ticket – stamp, come in; everyone else – no.
Stick a label on the route at the entrance. At the exit, one glance at the label is enough. || At the airport your suitcase gets a tag when you hand it in. Nobody asks you again after that.
Some labels are addressed to your partner: “please do not pass on”, “please throw away”. || On a parcel it says “do not bend”. Whether the postman sticks to it is up to them.


== fast-convergence/bfd-and-timers
Most of the time is lost because nobody notices the failure. Repairing itself is quick. || The plumber needs ten minutes. But the water had been running since yesterday.
One small watchman checks the line all the time and wakes everybody at once. || One smoke detector for the whole house is better than every resident sniffing the air each minute.
Whoever is too nervous raises the alarm when nothing is wrong. Adjust the watchman to the line. || A car alarm that goes off whenever it rains is soon ignored by the whole street.
== fast-convergence/spare-paths
Two equal ways in daily use are the simplest insurance. || Two staircases in the building: if one is closed, you take the other without thinking.
A detour is only good if it does not lead back to you. This can be calculated beforehand. || Ask for a detour, and if the answer is “drive back to where you are standing”, you ask somebody else.
In a ring the neighbour may send you straight back. Then you give the packet a note with the route. || You put a note in the child’s hand: “First to grandma, then to school.” Nobody on the way has to decide.
If somebody is only away for a moment, there is no need for the big alarm. || The shop has a sign “back in five minutes”. Nobody looks for a new baker because of that.
== multicast-routing/from-igmp-to-trees
One copy leaves, and the routers copy it only where the ways part. || A newsletter goes once to each office, and only there is it photocopied for the staff.
The path grows backwards: whoever wants something asks the next one in the direction of the source. || At the dining table you ask your neighbour for the salt, and the neighbour asks the next, until it reaches the one who has it.
Either all meet at an agreed place, or everyone goes the shortest way to the source. || You buy vegetables at the market, or you drive straight to the farmer.
== multicast-routing/pim-sparse-mode
Receiver and source do not know each other. A router in the middle introduces them, and then steps back. || The estate agent brings the tenant and the owner together. After that, the two phone each other directly.
All must know the same meeting point. If it is missing, old acquaintances carry on, but new ones do not find each other. || The café where everyone used to meet has closed. Old friends have each other’s numbers, newcomers stand in front of a locked door.
If you know from the start who is sending, you need no meeting point. || If you have the farmer’s address, you do not have to go to the market and ask around.
== multicast-routing/rpf-and-faults
A stream is only believed if it comes from the direction in which its sender lives. || A letter from your neighbour on the left does not come over the fence on the right.
The entry names one entrance and all exits. If one of the two is missing, you know on which side to search. || No water from the tap: is there nothing coming into the house, or is the tap closed?
Go from the thirsty one to the spring, one station after the other. || If the garden hose is dry, you walk along it from the nozzle to the tap until you find the kink.
