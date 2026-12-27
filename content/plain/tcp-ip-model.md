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
With several networks at the same time, the more exact route wins, and then the one with the lower cost. || You have a bicycle and a bus pass. For the bakery you take the bike, for the airport the bus, and if both would do, the quicker one.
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
Whoever closes first waits a moment, in case something late still arrives. || After the last guest has left, the host leaves the door open for a few minutes. Someone always forgets their umbrella.
The state of a connection shows where it is stuck: waiting, half open, or not cleaned up. || A parcel’s tracking says “registered”, “on the way” or “at the depot for three days”. The last one makes you ask.
== tcp-reliability/seq-ack
Every byte has a number. The receiver says which number it wants next. || You read out a long number, and your friend says, “I have everything up to the seventh digit, go on.”
A loss is noticed because no answer comes, or because the receiver asks for the same thing three times. || If the waiter does not come, you wave after ten minutes. If you call “the salt, please” three times, they come sooner.
With SACK the receiver says exactly which part is missing, so only that is sent again. || “I have pages 1 to 4 and 6 to 10.” So you copy only page 5 and not the whole book.
== tcp-reliability/windows
The sender does not wait after each piece. It may have a certain amount under way without an answer. || When washing up you do not wait until each plate is dry before you wash the next. There is room on the rack for ten.
For a long, fast line much must be under way at the same time, otherwise it stands empty. || A long garden hose must first fill up before water flows steadily at the end. The longer it is, the more it holds.
TCP begins carefully, speeds up, and brakes when something is lost. || On an icy road you first drive slowly, then a bit faster, and at the first skid you take your foot off.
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
