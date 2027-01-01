== tcpip-architecture/four-layers
TCP/IP was built first and described later. That is why its model has only the four layers that were needed. || A path across the lawn: people walked there first, then someone laid stones on it.
Some books count four layers, some five. They split the bottom one differently, and mean the same thing. || Is a hand five fingers, or four fingers and a thumb? The hand does not change.
People speak in OSI numbers when they talk, and think in TCP/IP when they look at real packets. || Doctors use Latin names among themselves and “tummy” with a child. Both know which place is meant.
== tcpip-architecture/design-principles
Everything meets at IP: any application above, any cable below. So both sides can change freely. || The power socket in the wall: any device in front, any power station behind. Only the socket must stay the same.
The network only forwards. The clever work is done by the computers at both ends. || The road does not know what your lorry carries. Packing carefully and checking on arrival is your job.
Today there are boxes on the way that look inside and remember things. They help, but they also cause surprises. || A straight country road that now has toll stations. Safer perhaps, but sometimes you are stuck without knowing why.
== link-arp/arp-process
IP says which neighbour is next. ARP finds out which network card that is, by asking everybody. || In the lecture hall you call, “Who is Mr Aliyev?” One hand goes up, and now you know the face.
For a target in your own network you ask for the target. For everyone else you ask for the gateway. || A letter within the house you carry to the flat. For a letter abroad you only need to find the post box.
The answer is remembered for a short time, so that you need not ask before every packet. || You write a new colleague’s extension on a sticky note. After a while you throw the note away and look again.
If nobody answers the question, the packet never leaves your computer. Your own system reports the failure. || You call a name across the courtyard three times. Nobody answers, so you go back in with the letter still in your hand.
== link-arp/arp-security
ARP believes every answer, even if nobody asked. It comes from a time when everyone knew each other. || In a village nobody locks the door. That is nice until strangers come.
An attacker claims to be the gateway, and all your traffic passes through their computer. || Someone puts their own letter box in front of yours. They read your post and then drop it in the right one.
Two IP addresses with the same MAC address are suspicious. Encryption and checks in the switch protect you. || If the plumber and the electrician turn out to be the same man with two jackets, you ask for an identity card.
== ipv4-header/header-fields
The IPv4 header is a form with fixed fields: version, length, lifetime, protocol, sender, receiver. || A customs form: every box has its place, so officials everywhere can read it quickly.
A router counts the lifetime down and recalculates the check value. The addresses stay as they are. || At each border your passport gets a stamp. Your name in it stays the same.
IP has no numbering, no receipt and no encryption. Others have to add that if they need it. || A postcard has no tracking number and no envelope. If you want either, you have to pay for another service.
== ipv4-header/special-addresses
There are fewer IPv4 addresses than people. So private ones are used again and again in different places. || Room 101 exists in thousands of hotels. That is no problem as long as nobody writes only “Room 101” on a letter.
Certain address ranges have fixed meanings: private, own computer, self-assigned, or for examples. || Phone numbers beginning with 0800 are free everywhere. You recognise the kind before you dial.
Some addresses tell you the fault at once, such as 169.254 for “no DHCP answer”. || A lost child with a wristband from the holiday camp: you know at once whom to ring.
== addressing-decision/mask-and
Before each packet the computer checks with the mask: is the target in my network or not? || Before you set off you look at the postcode. The same as yours: walk. A different one: take the car.
From address and mask come four values: first, last, range between them, and how many fit. || A row of houses from number 64 to 127: the first carries the street sign, the last the notice board, and people live in between.
Nobody checks the mask. If it is wrong, some targets work and others do not. || Someone with an old town map finds most streets. Only the new quarter seems not to exist.
== addressing-decision/host-routing
Your PC has a small table too. The gateway is just the last line: “everything else, over there”. || Even at home you have rules: rubbish to the yard, letters to the post box, everything else ask Dad.
The gateway must be in your own network, otherwise you cannot reach it to ask it for anything. || A front door that is in the house next door does not help you to leave your own.
With a cable, Wi-Fi and a VPN your PC knows several ways out at once. Its table says which one is used for what. || You have a bicycle, a bus pass and a car key. Which one you take depends on where you want to go.
The more exact route wins. Only if two are equally exact does the cheaper one win. || The sign “Blue Street 7” beats the sign “city centre”. If two signs name the same house, you take the shorter way.
== icmp/icmp-messages
ICMP asks simple questions or reports errors. The error contains the start of the packet that failed. || The returned letter comes back with a note, and from the envelope you see which of your letters it was.
Look at who reports the error. The place of the sender shows how far your packet got. || A call from the hotel reception, “your guest is not in the room”, tells you that the taxi at least found the hotel.
Whoever blocks all ICMP throws away useful warnings. Allow the important ones and limit the rest. || If you take out the warning lamps in the car because they are annoying, the journey ends without a warning.
== icmp/traceroute
traceroute sends packets that expire after one, two, three stations. Each station reports, and so the path becomes visible. || You give a child enough coins for one bus stop, then two, then three. Each time they ring from where they got off.
Stars in the middle are harmless if later stations answer. Look at the last lines. || One guest at the party does not greet you. Since everyone behind them does, they are just not talkative.
You see only the way there, and it can be different each time. || You know the way you drove to work. How your colleague drove home, it does not tell you.
== tcp-connection/three-way-handshake
Three short messages, and both sides know that the other one can hear and can answer. || “Can you hear me?” – “Yes, can you hear me too?” – “Yes.” Now you begin to talk.
Yes, no or silence: open, nobody working there, or blocked. || At the ticket window: someone serves you, a sign says “closed”, or the shutter is down and you do not know whether anyone is behind it.
A server keeps a place free for each half-finished greeting. Attackers use up these places. || Someone reserves all the tables in the restaurant under false names. The real guests stand outside.
== tcp-connection/teardown
Each side says for itself that it has finished. Until the other does so too, it may still send. || “That’s all from me.” – “Okay, one more thing from my side … that’s all.” Only then do both hang up.
The one who says goodbye first waits for the other. The other one still has to say goodbye as well. || You stand at the door with your coat on, and your friend is still looking for their keys. Who keeps whom waiting is easy to see.
Whoever closes first waits a moment, in case something late still arrives. || After the last guest has left, the host leaves the door open for a few minutes. Someone always forgets their umbrella.
The state of a connection shows where it is stuck: waiting, not yet answered, or not cleaned up. || A parcel’s tracking says “registered”, “on the way” or “at the depot for three days”. The last one makes you ask.
== tcp-reliability/seq-ack
Every byte has a number. The receiver says which number it wants next. || You read out a long number, and your friend says, “I have everything up to the seventh digit, go on.”
Both sides send, so both sides count, each for itself. || Two people exchange books by post. Each numbers their own parcels and ticks off those of the other.
“Hello” and “goodbye” also get a number, so that the other side can confirm them. || A registered letter that contains only “I have moved out” is still signed for.
The real numbers are long and random. The program shows you small ones that are easier to read. || In the car you reset the trip counter to zero. The big counter behind it keeps the true number.
The receiver does not confirm every piece at once. It waits briefly and answers for two at a time. || You do not say “received” after every spoonful of sugar handed to you, but after every second one.
== tcp-reliability/windows
The sender does not wait after each piece. It may have a certain amount under way without an answer. || When washing up you do not wait until each plate is dry before you wash the next. There is room on the rack for ten.
With every confirmation the permitted range moves on a little. || You read with a ruler under the line. When a line is done, the ruler slides down, and the next one becomes visible.
For a long, fast line much must be under way at the same time, otherwise it stands empty. || A long garden hose must first fill up before water flows steadily at the end. The longer it is, the more it holds.
The window shows how much room the receiver still has. At 0 the sender has to pause. || The dishwasher calls: “Stop, the sink is full!” The waiter stands there with the plates until a place is free.
The network cannot complain. It loses packets, and the sender understands the hint. || On an icy road you first drive slowly, then a bit faster, and at the first skid you take your foot off.
== udp-ports/udp-details
UDP adds only two ports, a length and a check. Each message stays one message. || A postcard has room for the address and a greeting. Every card is complete in itself.
What UDP leaves out, the program has to do itself, if it needs it. || Furniture from the discount store: cheaper and lighter, but you bring your own tools.
With UDP silence can mean “open”, “blocked” or “lost”. Only an ICMP error is a clear no. || You throw a note over the wall. If nobody answers, you do not know whether nobody is there or nobody wants to answer.
Because nobody checks the sender, attackers have answers sent to their victims. || Someone orders twenty pizzas in your name. The delivery is real, only you never ordered.
== udp-ports/ports-sockets
Low ports are for known services, high ones for short-lived use by clients. || In a station the platforms have fixed numbers. The seat you get on the train is a different one each time.
A connection is recognised by both addresses, both ports and the protocol together. So one port can serve thousands. || One hotline number, thousands of callers. The system keeps them apart by who is calling.
The address in front of the port shows who may connect: only this computer, or everyone. || A bell inside the flat calls only the family. A bell at the front door can be rung by anyone.
== app-services/dns-at-work
Your PC asks one helper, and the helper asks its way through from top to bottom. || You ask the librarian for a book. They go to the department, then to the shelf, and come back with it.
Every answer has a shelf life. As long as it lasts, nobody asks again. || Milk has a date on it. Until then you use it without tasting it first.
No answer, “does not exist” and “server failure” look the same to the user, but have different causes. || The shop is closed, the shop does not have it, or the till has crashed. In each case you go home without milk.
== app-services/dhcp-at-work
A new device has no address yet, so it calls to everyone and is answered. || On the first day at school you stand in the corridor and ask loudly where class 1b is.
DHCP delivers not only the address but also mask, gateway, DNS server and more. || At check-in you get the room key, the Wi-Fi password, the breakfast times and a map.
The address is only lent. Halfway through the time, the device asks to keep it. || A library book: you extend it before it is due, not on the last evening.
A router does not let the call through. A relay passes it on to the DHCP server in another network. || The night porter has no keys, but rings the manager at home and tells you the answer.
Ask first who is affected. That separates a fault of one device from a fault of the server. || If only your letter box is empty, ask the postman. If the whole street has no post, ask the post office.
== end-to-end/page-load
Opening one page uses everything you have learned: address, name, connection, encryption, request, answer. || Making breakfast looks simple. But the farmer, the baker, the lorry driver and the power station were all involved.
Each step costs a journey there and back. Add up the journeys and you know the waiting time. || If each question to an office takes one day there and one back, count the questions, not the pages of the form.
Each step fails in its own words. So the message shows you the step. || “No dial tone”, “number not in service” and “engaged” are three faults in three places.
== end-to-end/verify-everything
Seven short commands, always in the same order, and you know how far everything works. || Before a long trip: tyres, oil, water, lights, fuel, papers, belt. It takes two minutes.
After a change, test what is new, what was there before, and what must stay forbidden. || After fitting a new lock you try your key, the back door, and also whether a wrong key stays out.
Write down what you did and what came out, so that someone else can repeat it. || “Add salt to taste” is no recipe. “Half a teaspoon, tasted, good” is one.
== tcp-segment/header-in-detail
IP may lose and mix up packets. Each field in the TCP header repairs one of these problems. || A parcel sent abroad carries more stickers than a note on the fridge: number, sender, contents, “part 2 of 5”.
Every segment can bring something and confirm something at the same time. || The courier hands you a parcel and takes your signed receipt for yesterday’s along on the same trip.
Flags are small switches: begin, understood, please now, finished, stop. || Hand signals on a building site: one for “start”, one for “stop”, and nobody shows both at once.
The receiver works out the amount of data by subtracting the headers. || You weigh the full jar, subtract the glass and the lid, and know how much honey is in it.
== tcp-segment/options
Options are spare room in the header, so that new abilities could be added without replacing everything. || An old house with empty pipes in the walls: later the Internet cable goes in without tearing anything down.
MSS: size of the pieces. Window scale: bigger numbers. SACK: name gaps exactly. Timestamps: measure time. || Before moving house, two helpers agree: how heavy a box may be, how many fit in the hall, and how to report a missing one.
Both sides say what they can do only once, right at the beginning. Whoever joins later has missed it. || The rules of a card game are agreed before the first round. If you come in at round three, you have to guess.
The window field is small, so both sides agree on a multiplier. || A map says 5 centimetres. Only with the scale at the edge do you know whether that is 5 or 50 kilometres.
If there is a narrow place on the way, the pieces must be smaller from the start. || The sofa fits through your front door, but not through the friend’s stairwell. Better ask before you carry it.
== tcp-connection/broken-connections
A connection exists only in the memory of both ends. In between there is nothing. || Two friends have agreed to meet on Saturday. If one of them forgets, the other notices nothing until Saturday.
A crash is reported, a power failure is not. Silence is the most unpleasant answer. || Somebody hangs up: you hear the tone. Their battery is empty: you keep talking for a while into nothing.
A reset means: I do not know this conversation, or I do not want it. Sometimes a device in between says it. || The secretary says “the boss is not available for you”. Whether the boss knows about it is another question.
A small sign of life from time to time keeps the entry on the way alive. || In a quiet waiting room you wave now and then so that the light with the motion sensor does not go out.
TCP is patient. It tries for many minutes before it gives up. || You call an old friend again and again, with longer and longer breaks, before you accept that the number is no longer valid.
== tcp-reliability/retransmission
Too impatient makes things worse, too patient wastes time. So TCP measures how long an answer usually takes. || If your pizza normally takes 30 minutes, you do not call after 5. After 60 you do.
From the average and the variation TCP calculates how long waiting makes sense. || The bus is usually on time: after five minutes you worry. Another one always comes at random: there you wait longer.
After every failed attempt TCP waits twice as long, so that an overloaded network can recover. || If the hotline is busy, you do not redial every second. First one minute later, then two, then four.
If later pieces arrive, the receiver reports the gap at once, and nobody has to wait for the timer. || Page 4 is missing from the pile. You call at once, “Page 4 please, I have 5 to 9”, and do not wait until evening.
If the very last piece is lost, nobody notices it at first, as nothing follows it. || If a page in the middle of a letter is missing, you see it. If the last one is missing, you think the letter simply ends there.
== tcp-congestion/slow-start
One limit protects the receiver, the other protects the road in between. || The guest’s plate is full: one limit. The kitchen door is too narrow for three waiters: quite another one.
When everybody repeats faster in a jam, nothing moves at all any more. || At a blocked junction everyone pushes forward a little. In the end nobody can go forwards or backwards.
TCP begins small, doubles quickly, later grows carefully, and steps back after a loss. || In a new shower you first open the tap a little, then more, and when it gets too hot you turn it back.
Small files are finished before TCP gets up to speed. So the distance counts, not the line. || For a trip of 300 metres a sports car is of no use: you are there before you reach third gear.
== tcp-congestion/modern-congestion
On a long fast line, one step per round trip is far too slow. || Refilling a swimming pool with a teaspoon: each spoon is correct, but the summer is over before it is full.
CUBIC remembers where it went wrong, returns there quickly, and is careful only near that place. || You know the speed camera on your way to work. You drive normally until shortly before it, and only there do you slow down.
BBR measures how much the line really carries, instead of pushing until something falls down. || One driver brakes only when the bumper touches. Another one keeps an eye on the distance.
A queue that is too long loses nothing, but makes everyone wait. || The lift never turns anybody away, but there are fifty people in front of it. You get up safely, only twenty minutes later.
== modern-transport/head-of-line
One file after another is slow. HTTP/2 mixes pieces of all files on one connection. || Instead of serving table after table, the waiter brings each table something on every round.
TCP hands over only complete rows. If one piece is missing, everything behind it waits, even what belongs to others. || One car breaks down in the single-lane tunnel. Everyone behind it stands still, wherever they want to go.
TCP sits in every device and is checked by many others on the way, so it can hardly be changed. || Try to change the shape of power sockets: every house, every device and every adapter would have to take part.
== modern-transport/quic-http3
QUIC does the work of TCP and TLS itself and uses UDP only as an envelope. || A furniture maker brings their own packers and insurance, and rents only the empty van.
QUIC introduces itself and agrees on the key in one step. || At reception you show your ID and sign at the same counter, instead of queueing twice.
The connection hangs on a number of its own, not on the address. So it survives a change of network. || Your customer number stays valid when you move house. The shop only asks briefly whether the new address is right.
The server mentions HTTP/3, or DNS does, and the browser remembers it. || At your first visit the shop tells you, “There is a quicker entrance at the side.” Next time you go straight there.
With QUIC you see less from outside. Test UDP and TCP separately. || A delivery van with dark windows: you see when it comes and how big it is, but not what is inside.
== packet-reading/decode-bytes
If you have done it once by hand, you can tell later whether the tool is right. || Whoever has changed a tyre once knows what the garage is talking about, and is not told any stories.
On the left is the place, beside it are the values, two digits for each byte. || Rows and seats in the cinema: row 2, seat 5, and there sits exactly one person.
Each header says what comes next. You need to know only the first one. || A treasure hunt: each note tells you where the next one is. Only the first one you are given.
Several flags are added up into one number. From the sum you can tell which ones are set. || With coins of 1, 2, 4 and 8 there is only one way to lay out 5: the 1 and the 4.
Fixed positions are right only as long as nothing additional is inserted in front. || “The third house on the left” is wrong as soon as somebody builds a new one. The house number still fits.
== packet-reading/follow-conversation
First choose one conversation, then read. Never everything at once. || In a full restaurant you understand nothing until you listen to a single table.
Did it open, how far is it, who keeps whom waiting, is anything lost, how did it end? || The doctor always asks the same questions first: since when, where, how badly. That makes the picture clear quickly.
Subtract the journey time, and you see how long the server thought about it. || The letter was two days on the way each time, but the reply took three weeks. So it was not the post.
You see only what passes your place. Note where you stood. || Whoever stands at the exit of the car park sees who leaves, but not who is still searching for their car.
Write down separately what you saw and what you believe. || “The window is open and the vase is broken” is what you saw. “It was the cat” is what you think.
== tcpip-troubleshooting/reading-failures
The error message is a translation. Behind it there are only a few real events. || “We regret to inform you …” in ten different letters, and it always means: no.
Each message proves that certain things work. Strike them off first. || Somebody shouts “We are closed!” through the door. So the address is right, and somebody is there.
A quick no means that somebody answered. A long wait means that nobody did. || “Not at home”, says the neighbour at once. With an empty house you stand at the bell for minutes.
A few messages sound clearer than they are. Check where the answer really came from. || The caretaker says that nobody lives there. Perhaps they only want to get rid of you.
== tcpip-troubleshooting/layer-method
First who, what and since when. Only then the keyboard. || If the light goes out, you first look whether the neighbour’s light is on. Then you know whether to look for your fuse.
One test in the middle tells you whether to search above or below. || Guess a number from 1 to 100: with “50, higher or lower?” you have it after seven questions.
For each question there is a command that answers exactly this one. || A thermometer for the fever, a scale for the weight. Nobody measures their temperature with a ruler.
Ask before each test what you will do with the answer. If nothing, leave it out. || You do not ask for the way if you will go straight on in any case.
If the findings contradict each other, look at the packets at both ends. || If sender and recipient quarrel about a parcel, the scan at both depots decides where it went missing.
