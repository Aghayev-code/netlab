== method/problem-definition
“The network is slow” is a feeling and not yet a problem. Ask until you can test it. || “I don’t feel well” – the doctor asks where, since when and how much.
Six questions: what, who, since when, where, how often, what has changed? || The journalist’s questions fit every story, and every fault too.
Write down what you see and not what you think. The two are easily mixed up. || “The window is broken and there is a ball on the floor” is seen. “Leo did it” is guessed.
== method/hypotheses-change
A good test can prove you wrong. If it cannot, it is of no use. || “If it’s the battery, it will start with the jump lead.” If it does not start, it is something else.
From below, from above, from the middle, or along the path: choose what fits. || Looking for a word in the dictionary, for a sock in the drawer, for a leak in the hose: three different ways to search.
Each check should cross something off the list. What crosses nothing off is a waste of time. || In the game “Guess who?” you ask about glasses or hats and not straight away for a name.
Change one thing, test, and take it back if it did not help. || If you turn five screws at once, you never know which one stopped the rattling.
Under pressure name a time and not a promise, and get help in time. || “I’ll ring you in fifteen minutes” calms people more than “it’ll be done any minute”.
== documentation-baseline/know-before
Draw your network while everything is working. In an emergency there is no time for it. || You write down where the water is turned off before the pipe bursts.
Write down every change with the time and the way back. Then you can see what happened just before the fault. || On the fridge it says: “Monday, new washing powder”. On Tuesday everybody is itching, and you know why.
Devices can tell you who their neighbours are. Ask them and draw along. || New to a village, you ask at each house who lives next door, and after ten houses you have a map.
== documentation-baseline/baseline-values
Without a comparison, a number says nothing. What is normal also depends on the time of day. || A full car park at the supermarket is normal on Saturday at noon and strange on Sunday at three in the morning.
Measure a few important things regularly, always from the same place and in the same way. || You always weigh yourself in the morning on the same scales, otherwise you only compare your shoes.
Save the values with date and place, and renew them after large changes. || On the door frame there are pencil marks with dates: only in this way can you see how the child has grown.
== tools-connectivity/ping-options
Ping can do more than one thing: once, for ever, with a certain size, from a certain address. || A Swiss army knife: most people use only the blade.
Who answers, and with what, is more important than whether it works. || “Nobody opens” is different from “the neighbour says they have moved”.
Ping shows only that the computer is alive, not that the program works. || The light is on in the shop. Whether the till works, you do not know yet.
On a router state from which address you are testing, otherwise you test something else. || If you want to know whether your child can reach the light switch, do not try it yourself.
== tools-connectivity/ping-patterns
Four attempts are too few to find a rare fault. Send several hundred. || You do not taste four grapes and then promise that there is not a single sour one in the whole crate.
The average hides the bad moments. Look at the middle value and at the worst five percent. || With one foot in ice water and the other in hot water, you are on average comfortably warm.
How the errors are spread tells you what is causing them: at random, in blocks or like a hill. || By the sound you know: dripping means the tap, every hour means the clock, and a rumble means the lorry.
== tools-connectivity/path-and-ports
Loss at one station in the middle means nothing if the last one answers without any. || One person in the queue does not say hello, but all behind them do. So the way is clear.
Loops, gaps, sudden jumps: every pattern has its own meaning. || Tracks in the snow that go in a circle, stop, or suddenly turn off.
Let both ends measure. Something can also get lost on the way back. || Your letter arrived, but the reply got lost. If you only look into your own letter box, you blame the wrong postman.
== tools-path/port-tests
Do not only test the host but also the port. That shows whether the service is reachable. || Not just “is the house there?” but “does someone open at counter 3?”
First the door, then the identity card, then the conversation. Each step can fail on its own. || The shop door is open, the light is on, but nobody is standing at the till.
== tools-host/windows-tools
A few commands give you a picture in one minute. || The paramedic checks pulse, breathing and pupils before asking anything else.
With several networks the best route wins, not the one you mean. || You have an umbrella and a raincoat. You take what is nearest the door, not what you planned.
Some commands repair things. But first note the state, otherwise the traces are gone. || Take a photo of the tangled cables before you pull them all out.
Windows has a “public” and a “private” setting. In the wrong one, it blocks more than you expect. || In a strange town you lock the car twice. If you do that in your own garage, you get annoyed.
== tools-host/linux-and-local
Some faults sit only in one computer: hosts file, firewall, proxy, wrong mask. || If only you see spots everywhere, clean your glasses and not the window.
With a mask that is too large the PC looks for distant hosts next door and does not find them. || You think the next town is a district of yours, so you walk instead of taking the train.
Put the good and the bad computer side by side. The difference is the cause. || Two cakes from the same recipe, one flat: compare the ingredients, not the theory.
== tools-linux/linux-set
On Linux one command says which way exactly this packet will take. || Not the whole timetable, but “for this journey: platform 4”.
Check from the bottom upwards and stop at the first strange answer. || If the lamp stays dark: first the plug, then the switch, and the bulb last of all.
Windows and Linux ask the same questions with different words. || “Where is the station?” works in every country, as soon as you know the local words for it.
== tools-linux/logs-and-capture
Always say which name server you are asking. Two servers may give two answers. || Mother says “at six”, father says “at seven”. So you do not ask for the time again but find out who has the old plan.
Cut the long log down to one service and ten minutes, and read from the beginning. || You do not watch the whole day’s video from the car park, only the ten minutes in which the scratch appeared.
Record only the packets that you need, and only their beginnings. Read them later at your desk. || From a conference you do not take home every word, only the notes on your own topic.
== layer1-2-cases/intermittent-links
The counters of a port tell what happened when nobody was looking. || The scales in the bathroom know about the chocolate.
Faults that come and go have a rhythm: lift, sun, wind, time of day. || The step creaks only in winter. So it is the wood and not the nails.
Swap one part at a time and see whether the fault moves with it. || If the bulb flickers in another lamp too, it is the bulb.
== layer1-2-cases/vlan-loop-cases
A VLAN is a chain of settings. If one link is missing, nothing gets through. || A chain of people with buckets: one goes for a coffee, and no water arrives.
Everything at once, all lights flickering, strange messages about moving addresses: that is a loop. || If the whole orchestra suddenly plays loudly and wrongly, it is not a single violin.
First unplug the last cable that was plugged in. Think later. || If the sink overflows, turn off the tap before you look for the cause.
A moving address may be harmless, for example when a phone changes the access point. || Someone was seen in two places: perhaps they simply took the bus.
== layer3-cases/one-way
Every ping goes there and back. Find out which half is missing. || You called and heard nothing. Did they not hear you, or did you not hear them?
Different ways there and back are fine for routers, but a firewall that sees only one half gets suspicious. || The doorman saw nobody go out, and now someone wants to “come back in”.
If you stored yesterday’s state, you can see today’s difference at once. || Two photos of the living room, before and after the party: you see what is missing.
At each router ask for the way there and for the way back. || On a hike you turn round now and then to remember the way back.
== layer3-cases/mtu-cases
Small things work, large ones hang. That is a problem of size. || Letters arrive, parcels disappear: so somewhere there is a slot that is too narrow.
Best is to let the warning messages through. Second best is to send smaller packets from the start. || Hang up the sign “maximum height 2 m”, or build only vehicles that are lower.
A short list of symptoms and causes for layer 3 saves a lot of thinking. || Grandmother’s list: “Milk sour: fridge. Bread hard: bag open.”
== service-cases/internet-is-down
Three tests: gateway, number, name. After one minute you know in which area to look. || No picture: is there power, is there a signal, is the right channel on?
Who is affected shows where to look: one person, a room, everybody. || One radiator cold, a floor cold, the whole house cold: valve, pump or boiler.
Tell people what does not work, what does, and when you will report again. || “The train is 20 minutes late, take the bus from platform 2” is better than silence.
== service-cases/hidden-dependencies
Some error messages point in the wrong direction. Behind “wrong password” there is sometimes a clock. || The smoke detector beeps not because of fire but because the battery is low.
Several odd reports at the same time often have one common cause. || Three neighbours each complain about something else. All of them have no water.
Work by importance: how many are affected and how much does it hurt? || In the emergency room the one with the heart attack comes first, not the one who shouts loudest.
== performance-cases/four-causes
Slow has four causes: too little room, long distances, losses, or a slow server. || Late for work: full road, long way, breakdowns on the way, or you simply got up too late.
You can calculate how fast it can be at most. If you have reached that, it is not a fault. || With a 40-seat bus and one trip per hour, 41 people cannot travel. No need to scold the driver.
Measure three pieces of time: network, server, transfer. The longest is the culprit. || Where does the time go when cooking: shopping, waiting for the water to boil, or washing up?
== performance-cases/iperf-bufferbloat
iperf3 measures only the network, without disk and program. || To test the water pipe, you turn on the tap and do not take the washing machine as a measure.
If someone uploads, everything waits in a long queue. A good queue order helps. || One person with three full trolleys is at the only till. A second lane “up to 5 items” solves it.
== wireless-vpn-cases/remote-diagnosis
On the phone the user is your eyes. One simple instruction at a time, and let them read out what it says. || Someone directs you on the phone to the fuse box: “Now the third switch from the left. What does it say?”
Two questions separate a lot: does it work with the phone’s hotspot, and does it work by cable? || Does the bread taste odd with other butter too? Then it is the bread.
At home there are typical causes: poor radio, someone uploading, the same address range as the company. || Three quarters of all bicycle problems are tyres, chain or brakes.
A small script collects everything in one go. That is quicker and more reliable than twenty questions. || The doctor’s practice sends the form beforehand instead of asking everything in the consulting room.
== wireless-vpn-cases/vpn-nothing-works
The green icon only says that you are logged in. Check way, access and names separately. || Your ticket was accepted. Whether the escalator works and the film is showing is another matter.
A call passes through many stations. Find out whom it affects, and swap the simplest thing first. || The guest speaks unclearly: microphone, cable, loudspeaker, or has he got something in his mouth?
== intermittent-faults/time-lines
If the fault is gone as soon as you come, collect times instead of trying things out. || The car only squeaks when the mechanic is not there. So for a week you write down when, where and at what speed.
Put all notes on one line by time, but first check whether all the clocks are right. || Four witnesses tell of an accident, and one of them forgot to change the clock for summer time.
Exact times come from machines, approximate ones from people or the weather. || The church bell rings on the minute; the neighbour comes home “around six”.
== intermittent-faults/ring-and-compare
Let a recording run that always keeps only the last part. Then the fault is already on it. || A dashboard camera in the car overwrites the old kilometres, but after the accident it has the last minutes.
A small program waits for the fault and notes everything at that very moment. || The wildlife camera in the forest takes the picture when the fox comes, not when the forester has time.
Put a healthy and a sick recording side by side, step by step. The step that differs is the place to look. || Two pictures, “find the difference”: whatever is the same you do not need to look at any longer.
== documentation-escalation/tickets
A good ticket says what, who, since when, and what has been tested. A bad one only shouts. || “Help, come quickly!” or “Fire, Garden Street 5, second floor, one person inside.”
There are fixed fields. They stop you from forgetting something under stress. || The accident form in the glove compartment asks for things you would never think of in that moment.
Passing it on early is professional. Hand over personally and remain reachable. || In the relay you run alongside for a moment until the other one really has the baton.
Write the title in the user’s words, otherwise nobody finds it. || In the recipe book you look for “birthday cake”, not for “sponge mixture 7b”.
== documentation-escalation/reviews
First only the timeline, then the questions, and no culprits. || After the accident the traffic light is examined and not only the driver.
Ask “why” until you reach something you can change. || The vase fell. Why? The dog. Why was it on the edge? There is no shelf.
A good measure is concrete, has a name and a date. || “We should tidy up some time” or “Mia clears the cellar on Saturday”.
== full-scenarios/under-pressure
First read, then judge the damage, and only then type. || The firefighter walks once round the house before the water starts.
If customers are standing still, help first and search later, but secure the traces. || First tow the car off the motorway and only then look into the engine.
With several faults write a list: seen, suspected, tested, done. || The waiter with ten tables writes everything down. In his head he would forget the soup.
After many hours you make mistakes. Change over, and let two people do the dangerous steps. || On long journeys you change drivers before the first one nods off.
== full-scenarios/multiple-faults
If you have to say “and strangely enough”, there are probably two causes. || Toothache and a sprained ankle at the same time: no single illness explains both.
Follow one packet from beginning to end and check each station. || You track a parcel station by station instead of ringing all the depots.
At the end go through a list from the user’s point of view, including what was never broken. || After the repair the mechanic also tests lights and brakes, not only the part that was replaced.
== full-scenarios/graded-cases
Solve the cases in a fixed order: read, suspect, check cheaply, and only repair at the end. || A good cook reads the whole recipe first and does not turn on the oven at the first line.
A handful of quick checks solves most cases. They cost a minute and need no special rights. || With a screwdriver, pliers and tape you can repair most things at home.
Now you get a broken network and only the sentence of a user. Write down what you find. || In the driving test, nobody tells you which mistake to avoid. You simply drive.
