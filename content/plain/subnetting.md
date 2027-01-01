== why-subnet/broadcast-and-performance
In one huge network everyone hears every call. The more devices, the louder it gets. || A hall without walls for a whole school: one teacher speaks, and thirty classes look up.
Smaller networks are quieter, easier to protect, and faults stay in one place. || Fire doors in a building: a fire in one corridor does not fill the whole house with smoke.
Dividing brings order. Protection comes only from rules between the parts. || Two rooms with an open door between them are two rooms, but nobody is locked out.
== why-subnet/boundaries
Put together what has the same tasks and needs the same protection, not what stands in the same room. || In the kitchen you sort cutlery by kind and not by the colour of the drawer.
Every additional network brings work. So divide only where it is useful. || A cupboard with eighty tiny drawers looks tidy, but nobody finds the scissors.
You should be able to give a reason for every border. “We have always done it” is not one. || Before putting up a fence, ask what it is meant to keep in or out.
== binary-method/borrowing-bits
If you give one host bit to the network, one network becomes two halves. || You fold a sheet of paper once and get two halves of the same size.
Every further bit doubles. The row 2, 4, 8, 16 … is the most important tool here. || Fold the paper again and again: 2, 4, 8, 16 fields.
More networks means fewer places in each. The total does not grow. || A pizza does not get larger because you cut it into more pieces.
== binary-method/and-in-binary
Write the number in bits, draw a line after the prefix, and set everything behind it to 0 or to 1. || On a ruler you put your finger at a point. Everything to the right of it is “inside this section”.
If the border lies in the third number, you work there. The last number is filled up completely. || When you count in hours, the minutes run from 00 to 59 by themselves.
AND keeps a bit only where the mask has a 1. The rest becomes 0. || A stencil on paper: the paint reaches the wall only where there is a hole.
== block-size/fourth-octet
Subnets begin at equal distances. The distance is the block size. || Bus stops every 500 metres: if you know the first one, you know them all.
Find the last multiple before your number; that is the start. The end is one before the next start. || It is 14:50, and trains run every 20 minutes from the full hour. The last one left at 14:40, the next leaves at 15:00.
Start counting at 128 or 192 instead of at 0. It saves steps. || To find page 180 in a book, you do not turn over page by page from the front.
Speed comes from repetition. A few tasks every day are better than a long evening. || You learned the times tables by saying them, not by reading about them.
== block-size/second-third-octet
The method stays the same; only the place where you calculate moves one number to the left. || Seconds, minutes, hours: you calculate in the same way, but one column further left.
At /20 you count in steps of 16 in the third number. The last number runs from 0 to 255. || Floors in groups of 16: floor 77 belongs to the group that starts at 64, and each floor has all its rooms.
At /13 you count in steps of 8 in the second number, and everything behind it is filled up. || Decades in a century work just like years in a decade. Only the step is larger.
The classic mistake: calculating the right place but forgetting to fill what comes after it with 255. || “Open until the 31st” means until midnight of that day, not until 0:00 in the morning.
== subnet-requirements/hosts-first
Look for the smallest power of two that is enough, and remember that two addresses are lost. || Eggs come in boxes of 6 or 10. If you need 7, you buy the 10.
Count not only PCs but also the gateway, printers, switches and everything else with an address. || For the dinner table you must not forget to count the hosts themselves.
Plan with about half as much again. If it is tight, take the next size up. || Children’s shoes are bought a size larger, because the feet will grow.
== subnet-requirements/networks-and-both
When counting networks, nothing is subtracted. All of them can be used. || If you cut a cake into eight pieces, you can eat all eight.
If both the number and the size are given, the bits must be enough for both together. || A suitcase must hold both shoes and clothes. Checking each by itself does not help.
If it does not fit, say so and name the choices: a larger block, fewer networks or different sizes. || If the sofa does not fit in the lift, no pushing helps. You need the stairs, a smaller sofa or a crane.
First read what is given, then add what is always forgotten, and only then calculate. || A recipe for four, but six are coming, and the cook wants to eat too. Count first, then go shopping.

The total may be enough and still it does not work, since networks come only in fixed sizes. || Five bottles of 0.6 litres hold 3 litres, but not in three 1-litre slots: only one fits in each.
== flsm/dividing-evenly
All subnets are equally large, so you can write them in a simple table. || Parking spaces of equal width: number 7 begins after six widths.
To find a certain subnet you multiply its number by the block size. Counting begins at 0. || House numbers on one side go 0, 32, 64: the sixth house is number 160.
Equal sizes are good when all units are alike, or when a script does the work. || School desks are all the same size, although children are not. It makes everything simpler.
== flsm/subnet-zero-waste
Old books forbid the first and the last subnet. Today both can be used. || On old forms you had to leave the first line empty. Nobody knows why, and it is no longer true.
If all get the same size although their needs differ, much stays empty and something else gets tight. || Everyone in the family gets the same portion: the toddler leaves most of it, the teenager is still hungry.
== vlsm/largest-first
You may divide a subnet again. So everyone gets a size that fits. || You cut one half of the cake into small pieces for the children and leave the other half whole.
Assign from large to small, one after the other, and no gap arises. || When packing the car you load the large suitcases first and fill the gaps with bags.
Large blocks can start only at certain places. If a small one is standing there, the large one no longer fits. || If a bicycle stands in the middle of the parking space for a lorry, the lorry has to drive on.
== vlsm/links-and-overlap
Keep one block only for the tiny links between routers, so that they stay together. || Screws go in one box and not in every free corner of the workshop.
Two subnets are either separate or one lies inside the other. They never overlap halfway. || Matryoshka dolls stand next to each other or inside each other, never half in and half out.
Sort the networks and check that each one ends before the next begins. || In the calendar you check that the first appointment ends before the second starts.
Plan with the size of tomorrow, not with the size of today. Then check every line of the plan. || A flat for a couple expecting twins: you look for two more rooms now, not after the birth.

== summarisation/finding-summary
Look for what the networks have in common at the front. That is the summary. || Anna, Andrew and Anita: on the sign you write “names beginning with An”.
Four networks in a row, starting at a multiple of four, become one that is two bits shorter. || Four quarter-hours make one hour only if you begin at the full hour.
If the start does not fit, use several entries instead of promising too much. || From 13:15 to 14:15 is one hour, but not “the 13 o’clock lesson”. You need two entries.
== summarisation/overreach
Whoever announces a large range also receives what they do not have. || If you put up a sign saying “all spare parts”, people come for things you have never sold.
Such packets can run in circles between two routers. A “throw away” route stops this. || “Ask counter 2.” – “Ask counter 1.” Someone finally has to say, “We don’t have it.”
Good summaries must be planned before the addresses are given out. || If you want to sit together in the theatre, you must book together. Afterwards it is too late.
== wildcard-masks/wildcard-basics
A wildcard mask says which bits do not matter. It is the mask turned round. || “Any car whose number plate begins with 10-AB; the rest does not matter.”
To get it, subtract the mask from 255.255.255.255. || If the glass holds 255 and the mask fills 240 of it, 15 remains.
Cisco lists use wildcards, most others prefixes. Mixing them up opens far too much or nothing. || Someone reads the discount as the price: “pay 20 %” is not the same as “20 % off”.
== wildcard-masks/wildcard-advanced
A range that is not a proper block must be put together from several blocks. || To pay 11 with notes, you need a 10 and a 1. There is no 11 note.
A wildcard may have gaps, for example “only odd addresses”. || “Everyone with an odd house number may water the garden on Mondays.”
Such patterns are clever but hard to read. Write a comment, or do without them. || A secret shortcut through the backyard is fine until someone else has to find the way.
== subnet-troubleshooting/asymmetric-overlap
With different masks one PC thinks the other is near, and the other thinks the first is far away. || For you your aunt lives “just round the corner”. For her it is a journey.
If two networks overlap, a part of the packets goes to the wrong router. || Two offices are both responsible for “street numbers 90 to 120”. Your form lies at the wrong one.
A router refuses overlapping interfaces. With routes it does not warn you. || The booking system rejects two guests for one room, but not two notes on the door.
== subnet-troubleshooting/migration
Enlarge a network from the router outwards: first the gateway, then the devices. || When a school gets bigger, first the new classroom is opened, and then the pupils are sent there.
When making it smaller, first move the devices out and only then shorten the mask. || Before you knock down half the house, everybody has to have moved out of it.
Before each step note how you recognise success and when you turn back. || On a mountain tour: “If we are not at the hut by two, we turn round.” You decide that in the valley.
== subnetting-mastery/shortcuts
Seven numbers are enough. Everything else follows from them. || With seven notes on the piano you can play thousands of songs.
Start with large numbers, halve, and count downwards. So you need fewer steps. || To go to the ninth floor you take the lift to the tenth and walk down one.
A quick check shows mistakes: network even, first host odd, broadcast odd. || Before you leave the shop you look briefly at the change. You see at once if something is badly wrong.
Set yourself a time and a number of tasks. Then you notice your progress. || A runner uses a stopwatch, not to be stressed, but to see that it is getting better.
== subnetting-mastery/exam-wordings
Read exactly whether hosts or networks are asked for. That decides from which side you count. || “A table for four” or “four tables”: one little word, a completely different evening.
The usual traps: the gateway was forgotten, or a number just fits or just does not. || A lift for 8 people, and you are 8 with a pram. Read the sign carefully.
Cross out what is impossible. Often only one answer is left. || Looking for the umbrella’s owner: not the child, not the one with the raincoat. That leaves one.

== subnetting-mastery/typical-mistakes
A wrong answer is a track. It shows at which step you left the path. || If the cake is flat, it was the baking powder; if it is burnt, it was the oven. You do not have to learn baking all over again.
First right, then mixed, then fast. And rather a little every day. || A pianist plays a new piece slowly until it is clean. Only then do they turn up the metronome.
Check every important result in a second way, for example with the computer. || “Measure twice, cut once”, says the carpenter.
