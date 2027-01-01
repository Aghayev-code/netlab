%% rf-fundamentals | Radio Fundamentals | The physics behind Wi-Fi.
== waves-and-decibels | Waves and decibels | 13
@goals
- Relate frequency to wavelength and reach
- Calculate with dB, dBm and dBi in your head
- Convert power into dBm
@terms
- Frequency: oscillations per second; 2.4 GHz = 2.4 billion
- dB: ratio between two powers
- dBm: power relative to 1 milliwatt
- dBi: gain of an antenna compared with a point that radiates evenly
@theory
### Frequency and wavelength
Wavelength = speed of light / frequency:

| Band | Wavelength | Character |
|---|---|---|
| 2.4 GHz | 12.5 cm | reaches far, penetrates walls better, narrow and crowded |
| 5 GHz | 5.5 cm | shorter reach, a lot of space |
| 6 GHz | 4.8 cm | similar to 5 GHz, even more space, only new devices |

Doubling the frequency costs **6 dB** at the same distance (with the same antennas), and walls absorb more. So a phone in the next room but one still “sees” 2.4 GHz and no longer 6 GHz. This is not only a disadvantage: signals that end at the wall do not disturb the neighbour.
### Why decibels?
A transmitter sends 100 mW, the receiver gets 0.0000001 mW. Nobody can calculate with that. Decibels turn multiplication into addition:

| dB | Factor |
|---|---|
| +3 | × 2 |
| +10 | × 10 |
| −3 | half |
| −10 | a tenth |
| −20 | a hundredth |

With **3 and 10** you can do everything: 200 mW = 10 × 10 × 2 mW = 10 + 10 + 3 = **23 dBm**. 1 mW = 0 dBm.

| dBm | mW | |
|---|---|---|
| 20 | 100 | typical access point |
| 15 | 32 | typical phone |
| −50 | 0.00001 | very good reception |
| −67 | 0.0000002 | limit for calls |
| −80 | 0.00000001 | barely usable |

Be careful: **dB** is a ratio, **dBm** a power. dBm ± dB = dBm. Adding two dBm values makes no sense.
### Antennas do not amplify
An antenna of 6 dBi creates no energy, it only bundles: more in one direction, less in others. Like a reflector behind a lamp.
@example The router with 1,000 mW
“We’ll buy the powerful one with 30 dBm.” The laptops now show full signal in the garden, but pages do not load. The laptop hears the router; the router does not hear the laptop, which only sends with 15 dBm. Radio needs both directions. A higher transmit power than that of the clients is of little use; a second access point is.
@check
?input How many dBm are 400 mW? (whole number)
+ 26
= 400 = 10 × 10 × 2 × 2 → 10 + 10 + 3 + 3.
?input 17 dBm leave the transmitter, 3 dB are lost in the cable, the antenna has 6 dBi. How many dBm are radiated?
+ 20
= 17 − 3 + 6.
? What does an antenna with 12 dBi do?
- It creates additional energy :: It only distributes what it receives.
+ It bundles the power
- It lowers the frequency :: The transmitter determines this.
- It encrypts the signal :: It is a piece of metal.
= Gain through bundling.
? The signal becomes 10 dB weaker. What remains?
- Half of it :: That would be 3 dB.
- 90 % of it :: 90 % is what is lost.
- A hundredth :: That would be 20 dB.
+ A tenth
= −10 dB = ÷ 10.

== snr-link-budget | Noise, SNR and link budget | 13
@goals
- Add up a link budget
- Derive the data rate from the SNR
- Explain why wider channels need a better signal
@terms
- RSSI: received signal strength
- Noise floor: level of the background noise, around −94 dBm at 20 MHz
- SNR: Signal-to-Noise Ratio, distance between signal and noise in dB
- MCS: Modulation and Coding Scheme, step of the data rate
@theory
### An account for power
```
transmit power + antenna − loss by distance − walls + antenna = received signal
     20        +    3    −       82.5       −  10   +    0    =   −69.5 dBm
```

Loss by distance in free space at 5 GHz: 47 dB in the *first metre*, then 6 dB for each **doubling**. In furnished rooms, about 9 dB per doubling.
### What matters is the distance to the noise
−70 dBm is good or bad depending on how loud it is around. **SNR = signal − noise** = −69.5 − (−94) = 24.5 dB.

| SNR | What works |
|---|---|
| < 5 dB | nothing |
| 10–15 | slow, many repetitions |
| 20–25 | web, mail |
| **25+** | calls, video |
| 35+ | highest rates |

The device selects the rate (**MCS**) according to the SNR. With good SNR, one symbol carries 10 bits (1024-QAM), with bad SNR 1 bit (BPSK). So a phone at the edge does not “lose” the connection suddenly, but becomes slower and slower.

::link band=5 d=15 env=office walls=brick:1 width=20 | Change the distance, the walls and the width. When does the rate drop below 50 Mbit/s?
### Wider means noisier
Double the channel width doubles the speed, but also collects twice the noise: **−3 dB SNR**. At 160 MHz you lose 9 dB compared with 20 MHz. Close to the access point: great. At the edge: worse than narrow, since the connection fails sooner.
### Interference
The SNR falls not only because of a weak signal, but also because of more noise: neighbours on overlapping channels, microwave ovens, radio cameras. “Five bars” then mean nothing: the bars only show the *signal*.
@example Full bars, no speed
In a hotel lobby, phones display full bars (−48 dBm). Pages load sluggishly. A measurement shows noise at −62 dBm instead of −94: an analogue video transmitter of the building services, permanently on 2.4 GHz. SNR: 14 dB. More power from the access points would not have been the solution, but switching off the transmitter.
@check
?input Signal −66 dBm, noise −92 dBm. How large is the SNR in dB?
+ 26
= −66 − (−92).
? What happens to the SNR if you change from 20 to 40 MHz?
- It increases by 3 dB :: The signal does not grow, the noise does.
- It does not change :: Twice the width collects twice the noise.
+ It falls by 3 dB
- It halves in dB :: Half the power is 3 dB, not half the number.
= Double the noise.
? A phone shows full bars, but everything is slow. What do the bars not say?
+ How much noise there is
- How strong the signal is :: This is the one thing they do say.
- That the radio is switched on :: Without it there would be no bars.
- That an access point is in range :: This is why bars appear.
= Signal alone is only half the truth.
@practice Calculate a budget | link band=5 d=15 env=office walls=brick:1 width=20
Work with the calculator.
? What received signal results?
- About −50 dBm :: The wall and the distance are missing here.
+ About −70 dBm
- About −90 dBm :: That would be two more walls.
- About −30 dBm :: This is what you measure right next to the device.
= −69.5 dBm.
? You replace the brick wall by one of concrete. How does the signal change?
- 3 dB weaker :: That would be plasterboard.
- It does not change :: Concrete absorbs more than brick.
- 20 dB stronger :: No wall makes it stronger.
+ 10 dB weaker
= 20 instead of 10 dB.
? Set the width to 80 MHz with the brick wall. What does the SNR become?
- About 24 dB :: That is the value at 20 MHz.
- About 30 dB :: Wider means more noise, not less.
+ About 18 dB
- About 6 dB :: The loss is 6 dB, not what remains.
= Six decibels less, although the signal remains the same.

== challenge | Challenge: a link across the courtyard | 12
@text
Two buildings, 80 m apart, line of sight, 5 GHz, 20 MHz width. Use the calculator (surroundings: outdoors). First variant: access point with 20 dBm and 3 dBi in building A behind a window with **coated insulating glass**, laptop (0 dBi) in the open in front of building B. Second variant: outdoor devices with 20 dBm and 14 dBi antennas on both roofs.
@tool link band=5 d=80 env=free tx=20 gtx=3 grx=0 walls=coated:1
@quiz
? Which signal results in the first variant?
+ About −88 dBm
- About −62 dBm :: The coated glass has been forgotten here.
- About −50 dBm :: That is a value from the same room.
- About −75 dBm :: Half of the glass is missing.
= The coated glass alone costs 26 dB.
? Is that sufficient?
- Yes, for video :: This takes an SNR of 25 dB.
- Yes, for calls :: They need about −67 dBm.
- Yes, at the highest rate :: It needs more than 35 dB.
+ No, hardly at all
= An SNR of just under 6 dB.
? What signal does the second variant deliver?
- About −85 dBm :: This is the loss by distance alone.
+ About −37 dBm
- About −63 dBm :: One of the two antennas has not been added here as often as needed.
- About −20 dBm :: This would be a few metres.
= 20 + 14 − 85 + 14.
? Someone wants to mount the 14 dBi antennas indoors, behind the coated glass (one pane each). What is the result?
- No difference :: Each window costs 26 dB.
- −50 dBm :: That would only be 13 dB less.
+ −89 dBm
- Better, since it is dry :: Dry, but behind metal.
= 2 × 26 dB: the windows eat up the whole gain.
? The link works in winter and becomes bad in May. What do you suspect?
+ Leaves in the path
- The change to summer time :: The clock does not change the path.
- More users during the holidays :: That would be slow, not weak.
- Warmer cables on the roof :: This makes less than 1 dB.
= Water in leaves absorbs radio waves.

%% propagation | Propagation | Where the signal goes.
== obstacles | Reflection, absorption and diffraction | 11
@goals
- Predict the effect of building materials
- Explain multipath propagation
- Judge the location of an access point
@terms
- Absorption: material converts the signal into heat
- Reflection: signal bounces off, especially from metal
- Diffraction: bending round edges
- Multipath: the signal arrives by several paths at slightly different times
@theory
### What stands in the way?
| Material | Loss at 5 GHz (approx.) |
|---|---|
| Plasterboard | 3–5 dB |
| Wooden door | 4–6 dB |
| Plain glass | 2–4 dB |
| Brick | 8–12 dB |
| Reinforced concrete | 18–25 dB |
| Coated insulating glass | 25–30 dB |
| Metal, lift shaft, server cabinet | almost everything |
| A person | 3–6 dB; a full hall much more |

Typical surprises: **modern windows** (vapour-deposited metal), **underfloor heating**, **mirrors**, aquariums, filing cabinets, books, foil-clad insulation behind plasterboard.

The path *diagonally* through a wall is longer than straight on: at 30° through a 20 cm wall, it is 40 cm.
### Count the walls first
Before anyone orders a device, a pencil is enough. Draw a line from the access point to the desk and add up what it crosses. Two brick walls are 20 dB, a hundredth of the power. One concrete ceiling is the same. If the sum exceeds about 25 dB, this place needs its own access point, whatever the brochure promises.

Three mistakes occur again and again:

- **Only looking at the plan from above.** The signal also travels diagonally through the ceiling, and a ceiling with a metal grid or underfloor heating counts twice.
- **Forgetting the furniture.** A row of full filing cabinets is a metal wall that does not appear in any drawing.
- **Calculating with 2.4 GHz.** There everything looks nicer. Calculate with the band that the devices are to use.

The figures in the table are typical values, not promises: two brick walls of the same thickness can differ by 5 dB, depending on moisture and mortar. So measure one wall of the building, and correct the rest with it.
@example The aquarium in the waiting room
In a dental practice, the Wi-Fi works everywhere except at the reception desk, three metres from the access point. Between them stands a 400-litre aquarium. Water absorbs practically everything at 5 GHz. Moving the access point by two metres solves the problem that had led to the purchase of a “stronger” device beforehand.
@check
?order Sort by loss at 5 GHz, the lowest first.
+ Plasterboard
+ Brick
+ Reinforced concrete
+ Metal cabinet
= The denser and more conductive, the worse.
? Why is the reception often so bad outside a modern office building with an access point at the window?
- The air outside is too cold :: The temperature hardly matters.
- Glass amplifies the noise :: A pane cannot amplify anything.
+ The coated glass reflects
- The access point sees the building :: It does not know where it hangs.
= Around 25 to 30 dB.
? A line from the access point to the desk crosses two brick walls and a filing cabinet. What do you plan?
- Twice the transmit power for this one :: That is 3 dB. More than 40 are missing.
+ Another access point near the desk
- A change to the 6 GHz band for more speed :: Walls stop it even more.
- Nothing, two walls are no problem for Wi-Fi :: Together it is at least 40 dB.
= 20 dB for the walls, and the cabinet swallows almost everything.


== multipath-placement | Several paths, one place | 12
@goals
- Explain why a few centimetres can change the reception
- Use reflections as an advantage
- Choose a place for an access point and justify it
@terms
- Fading: the signal varies because several waves add up or cancel each other out
- Diversity: two antennas, the better one is used
@theory
### Several paths at once
In a room, the signal arrives directly and additionally by reflection from walls. It used to be disturbing: overlapping waves cancel each other out in places. That is why moving by 5 cm sometimes helps. Modern Wi-Fi **uses** multipath propagation: with several antennas (MIMO), it sends different data over different paths. A room with reflections can thus be faster than an open field.
### Where to put the access point?
- In the **room** where the people are, not in the corridor. Corridors guide the signal like a pipe to the next access point.
- On the **ceiling**, below it, not above a suspended metal ceiling.
- Not in the cabinet, not behind the television, not next to a metal duct.
- Not exactly above each other on every floor: a slight offset reduces mutual interference.
### Try the place before you drill
Theory rules places out, a test decides between those that remain. Put the access point on a ladder or a tripod at the planned height, connect it with a long cable, and walk the area with a phone:

1. Note the signal at the five most important places, not everywhere.
2. Turn round once at every place. Your own body costs 3 to 6 dB, and the worse value counts.
3. Move the device by two metres and repeat. If the values jump by 10 dB, something metallic is in the way.

Single values fluctuate by 5 dB because of **fading**, even if nobody moves. So never compare two places by one look at the display: wait ten seconds and take the average.
@example The beautiful corridor
An office hangs four access points in the corridor, in a straight line, because the cables were already there. In the corridor, everyone measures −45 dBm. At the desks behind the doors it is −74, and the four devices hear each other so loudly that they take turns. Two of them move into the large offices, the other two stay. The corridor now has −58, the desks −59, and nobody has bought anything.
@check
? What does MIMO use reflections for?
- To save power :: More antennas need more power.
- To increase the frequency :: It stays the same.
- To encrypt the data :: This is the job of WPA.
+ For several streams at once
= What used to be interference is now capacity.
? You move the phone by 5 cm, and the signal improves by 8 dB. What was the reason?
- The access point has turned up its power :: It does not notice such a small movement.
- The phone has changed to another band :: Then the network name or channel would show it.
+ Waves cancelled each other out there
- The air is thinner there :: Air plays no part over such distances.
= Fading. Half a wavelength at 5 GHz is not even 3 cm.
? Which place is best for the access point of an open-plan office?
+ On the ceiling above the desks
- In the corridor, where the cable already ends :: Then the wall is in between, and the corridor has the best signal.
- Above the suspended metal ceiling, out of sight :: The metal shields it.
- In the server cabinet with the switch :: That is a metal box.
= Free view down to the people.

== challenge | Challenge: three floors of an old house | 11
@text
A house from 1905 with three floors, used by a notary. Walls: brick, 10 dB. Ceilings: wooden beams with filling, 12 dB. In the staircase there is a lift with a steel shaft. The router stands on the ground floor in the cabinet of the electrical installation. Complaints come from the second floor and from the small office behind the lift. Measured at 5 GHz: router room −40 dBm, first floor above it −68, second floor −84, office behind the lift −88.
@quiz
? What do you change first, since it costs nothing?
- The name of the network :: The name has no influence on the signal.
+ Take the router out of the cabinet
- The passphrase, as it may be too long :: It is only used when joining.
- Increase the channel width to 160 MHz :: This lowers the SNR by another 9 dB.
= A cabinet with metal doors can cost 15 dB and more.
? Out of the cabinet, everything improves by 12 dB. Is the second floor then fit for calls (−67 dBm)?
- Yes, since 12 dB are sixteen times the power :: That is correct, but it is not enough here.
- Yes, as it is now as good as the first floor was :: The first floor had −68.
- No, and it has become worse than before :: The value has risen.
+ No, −72 dBm is still too weak
= −84 + 12 = −72. Five decibels are missing.
? Why is the office behind the lift so bad?
+ The steel shaft lets almost nothing through
- The motor of the lift jams the 5 GHz band :: Then it would only be bad while the lift is moving.
- The office has too few sockets for devices :: Sockets have nothing to do with it.
- The distance is greater than 100 metres :: The house is not that large.
= Metal reflects. The signal only arrives by detours.
? You may lay one cable. Where does the second access point go?
- Next to the router on the ground floor :: Then both cover the same place.
- Into the lift, as it reaches every floor :: A steel box is the worst of all places.
+ To the second floor, in the middle
- Into the garden, aimed at the windows :: Windows and walls would have to be crossed again.
= Where the signal is missing and people work.
? How do you check afterwards whether it has helped?
- Count the bars on one phone in the corridor :: Bars are coarse, and nobody works there.
- Wait and see whether anyone complains :: This is how the problem arose.
+ Measure again at the same places
- Read the data sheet of the new device again :: It does not know your walls.
= Before and after, same place, same device.

%% antennas | Antennas | Give the signal a direction.
== patterns-polarisation | Gain, patterns and polarisation | 13
@goals
- Read a radiation pattern from above and from the side
- Choose between omnidirectional and directional antennas
- Explain why turning an antenna can cost 20 dB
@terms
- Omnidirectional antenna: radiates evenly to all sides, flat above and below
- Patch / sector antenna: 60 to 120° to the front
- Dish: a few degrees, for point-to-point links
- Main lobe: direction in which an antenna sends most
- Polarisation: plane in which the wave oscillates, vertical or horizontal
@theory
### Shapes
| Antenna | Gain | Shape | Use |
|---|---|---|---|
| Omni | 2–5 dBi | doughnut | offices, ceiling |
| Patch | 6–9 dBi | wide cone | corridor, hall from the wall |
| Sector | 10–16 dBi | slice | yard, stadium |
| Dish | 20–30 dBi | beam of 5–10° | building to building |

The doughnut has a hole: directly *above and below* a rod antenna the signal is weak. A router with vertical antennas therefore serves its own floor well and the one above badly.
### Gain is taken from somewhere
An antenna distributes the same power differently. So the gain always has a price, and it is called **angle**:

| Gain | Typical opening angle | Consequence |
|---|---|---|
| 2 dBi | 360° around, 75° high | serves the room, also below |
| 8 dBi omni | 360° around, 15° high | far, but flat: nothing below the mast |
| 14 dBi | 30° | must be aimed by hand |
| 24 dBi | 7° | moves out of alignment in a storm |

An omnidirectional antenna with “more gain” on a tall pole therefore often makes things *worse* for the people directly below it. The manufacturer’s data sheet shows two pictures: the pattern from above (azimuth) and from the side (elevation). The second is the one that is usually forgotten.

Gain works in **both directions**: an antenna that sends better towards the laptop also hears the laptop better. That is why an antenna is a fairer improvement than more transmit power.
### Polarisation: both must lie the same way
A radio wave oscillates in a plane. If one antenna stands upright and the other lies flat, hardly anything arrives on a clear line of sight: **20 dB and more** are lost. Indoors, reflections turn the wave, and only 3 to 6 dB remain of the loss.

Three consequences:

- The rods of a router do not all have to point upwards. One vertical and one tilted one serve phones that are held at an angle.
- For a link between two roofs, the same polarisation must be set on both ends.
- Modern outdoor devices use both planes at once and send a stream of their own on each. This gives twice the speed, even without reflections.
@example The link that lay on its side
After a storm, a technician mounts one of two outdoor devices again. Alignment: perfect. Signal: −79 dBm instead of −58. He turns the dish left and right for an hour. A colleague looks up with binoculars: the device has been mounted turned by 90 degrees, as the clamp fitted better that way. Turned back: −58. The 21 dB were pure polarisation.
@check
? A tall mast gets an omnidirectional antenna with 8 instead of 2 dBi. What do the people right below it notice?
- Four times the signal, as with everyone else :: The gain only applies near the horizontal.
+ Their signal becomes weaker
- Nothing, the gain only affects the upload :: It works in both directions.
- The antenna needs a different channel :: The pattern does not change the frequency.
= The pattern becomes flatter, and its hole is directly below.
? Why is a better antenna often preferable to more transmit power?
- It creates additional energy by itself :: It only distributes what it gets.
- It makes the encryption unnecessary :: These are two different things.
+ It also hears better
- It works without any alignment at all :: The more gain, the more precisely it must be aimed.
= Gain counts in both directions, power only in one.
? One of two rooftop devices has been mounted turned by 90 degrees. What do you measure?
+ Around 20 dB less signal
- Exactly half, as half of the wave fits :: The loss is far greater with a clear view.
- The same signal, but a higher noise level :: The noise does not change.
- Nothing unusual, radio waves have no direction :: They oscillate in a plane.
= Cross-polarisation. Alignment alone does not solve it.

== propagation/antennas-fresnel | Outdoor links | 14
@goals
- Calculate the Fresnel zone
- Plan an outdoor link
- Calculate the budget of a link between two buildings
@terms
- Fresnel zone: ellipsoid between sender and receiver that should be free
@theory
### Line of sight is not enough
A radio wave needs space around the line of sight: the first **Fresnel zone**. Its radius in the middle:

```
r (m) = 8.66 × √( distance in km / frequency in GHz )

1 km at 5.5 GHz:   8.66 × √(1/5.5) = 3.7 m
5 km at 5.5 GHz:   8.66 × √(5/5.5) = 8.3 m
```

At least **60 %** of it must be free. So for 1 km, 2.2 m above the roof in between, even if you can *see* the other mast perfectly. Trees grow; plan for that.
### Planning a link
1. Line of sight and Fresnel zone, with the profile of the terrain.
2. Link budget with a **reserve** of 15–20 dB for rain, ice, misalignment.
3. Observe the **permitted radiated power** (EIRP = transmit power + antenna gain). In Europe, for instance, 30 dBm in the upper part of the 5 GHz band (5470–5725 MHz). A 25 dBi dish therefore only gets 5 dBm.
4. Mounting: stable, earthed, surge protection.
5. Align with a measurement: first horizontally, then vertically, maximum of the *main* lobe, not of a side lobe.

Alternatives: 60 GHz (1–10 Gbit/s, short, sensitive to rain), licensed microwave (guaranteed frequency), and fibre, whenever it is possible.
### Calculating the whole link
Two halls, 600 m apart, 5.5 GHz, both devices 13 dBm and 16 dBi (together 29 dBm, just below the limit of 30):

```
loss by distance:   20·log10(5500) − 27.55 + 20·log10(600)  = 102.8 dB
received:           13 + 16 − 102.8 + 16                    = −57.8 dBm
needed for 80 MHz at a good rate                            = −68 dBm
reserve                                                     = 10.2 dB
```

Ten decibels are too little for rain, ice and an antenna that has moved. Three ways to more reserve, without a single dB of transmit power: 40 instead of 80 MHz (+3 dB), a larger antenna **on the receiving side** (it counts when receiving, while the transmit power there is reduced in return), or a shorter path from a better roof.

Afterwards, write the value of the first sunny day on the device. If it is 6 dB lower in a year, you know that something has changed before anyone complains.
@example Good at night, bad during the day
A link over 800 m between two warehouses loses its connection on weekdays from 7 to 16 o’clock. The line of sight is clear. In between is a lorry park. Fresnel radius: 3.3 m, 60 % of it 2 m; the lorries reach to 1 m below the line. Only when they are parked there does the signal drop by 15 dB. Raising both masts by 2 m solves it.
@check
?input How large is the radius of the Fresnel zone in metres at 2 km and 5.5 GHz (one decimal place)?
+ 5.2
= 8.66 × √(2/5.5) = 5.22.
? What fraction of the first Fresnel zone should be free?
- About 10 % :: Then most of the energy is bent away.
+ At least 60 %
- Exactly 100 % :: That would be nice, but it is not necessary.
- 0 %, sight is sufficient :: The wave needs space around the line.
= Otherwise loss by diffraction.
? A dish with 25 dBi, permitted EIRP 30 dBm. How much transmit power is allowed?
- 30 dBm :: Then 55 would be radiated.
- 55 dBm :: This is the sum, not the difference.
- 25 dBm :: This is the gain of the antenna.
+ 5 dBm
= 30 − 25, cable losses not included.
? A link has 10 dB of reserve. What gives more without more radiated power?
- 160 instead of 80 MHz :: This costs another 3 dB.
- A longer cable to the antenna :: Every metre of cable costs something.
+ A narrower channel
- A lower mast, closer to the ground :: Then the Fresnel zone is no longer free.
= Half the width, half the noise, 3 dB more.

== challenge | Challenge: a warehouse with metal shelves | 11
@text
Warehouse: 120 × 60 m, ceiling 11 m, 14 rows of metal shelves, 9 m high, filled with drinks. Forklifts with scanners (small data, but no interruption while driving). Outside: a gatehouse 250 m away without a cable; in between a hedge 2 m high, both roofs 5 m high.
@quiz
? How do the shelves act?
- They amplify the signal :: Metal reflects, it does not amplify.
- They have no effect :: Water and metal are the worst obstacles.
+ Like walls between aisles
- They only disturb 2.4 GHz :: 5 GHz suffers even more.
= Each aisle is almost a radio cell of its own.
? Which solution suits the aisles?
+ Directional antennas along the aisles
- One strong access point in the middle of the hall :: It reaches two aisles at most.
- Omnidirectional antennas above all the shelves :: The signal then runs along the ceiling.
- Access points outside, aimed at the building :: There is a wall in between as well.
= The beam follows the free path.
? Omnidirectional antennas at a height of 11 m: what is the problem?
- The antennas become too warm :: Not at 20 dBm.
- Forklifts drive into them :: They hang above everything.
- There is no problem :: Look at the pattern from the side.
+ Too little arrives on the floor
= Flat doughnut: antennas for high ceilings radiate downwards.
?input Fresnel radius for the gatehouse link at 5.5 GHz and 0.25 km in metres (one decimal place)?
+ 1.8
= 8.66 × √(0.25/5.5).
? Is the hedge a problem?
- Yes, it must be removed :: It is 3 m below the line.
+ No, there is enough space
- Yes, the line of sight is blocked :: The roofs are 5 m high.
- Yes, but only in winter :: If at all, then with leaves in summer.
= 3 m of space, and 60 % of the radius are about 1.1 m. But keep an eye on its growth.
? What matters most to the scanners?
- Channels with a width of 160 MHz :: They send a few bytes.
- The highest possible data rate :: A barcode is tiny.
+ Coverage without gaps
- Access points with Wi-Fi 7 :: Old scanners do not benefit from it.
= Small amounts of data, fast roaming, no interruption.

%% wifi-standards | 802.11 Standards | From b to be.
== generations | Generations and names | 11
@goals
- Compare Wi-Fi 4 to 7
- Distinguish data rate from throughput
- Evaluate advertising claims
@terms
- 802.11: family of IEEE standards for wireless LAN
- PHY rate: speed on the air, without overhead
- Spatial stream: independent data stream through its own antenna
@theory
### Letters and numbers
| Name | Standard | Year | Bands | Maximum width | Highlight |
|---|---|---|---|---|---|
| – | 802.11b/g | 1999/2003 | 2.4 | 20 | 11 / 54 Mbit/s |
| Wi-Fi 4 | 802.11n | 2009 | 2.4, 5 | 40 | MIMO |
| Wi-Fi 5 | 802.11ac | 2013 | 5 | 160 | 256-QAM, MU-MIMO |
| Wi-Fi 6 / 6E | 802.11ax | 2021 | 2.4, 5 / **6** | 160 | OFDMA, TWT |
| Wi-Fi 7 | 802.11be | 2024 | 2.4, 5, 6 | **320** | multi-link, 4096-QAM |

### Where do the numbers in the adverts come from?
“AX6000” = 1,148 (2.4 GHz) + 4,804 (5 GHz) Mbit/s. Added up over both bands, with four streams each. Your laptop uses *one* band and has *two* streams. So:

```
Wi-Fi 6, 80 MHz, 1 stream, best rate:     600 Mbit/s
× 2 streams:                             1,201 Mbit/s   PHY rate
− overhead of the procedure (30–40 %):  ~ 750 Mbit/s    actually with TCP
÷ devices active at the same time
```

And only at a distance of a few metres. At 15 m with a wall, perhaps 300.
### What the newest generations are actually for
Wi-Fi 6 is not primarily *faster* for one device, but **better for many**: small packets of several devices share one transmission. Wi-Fi 6E and 7 bring the **6 GHz band**: fresh space without old devices.

**Multi-Link Operation** (Wi-Fi 7): a device uses two bands simultaneously and switches in milliseconds. Good for reliability and latency.
@example 6000 on the box, 480 on the screen
A customer complains: “I bought AX6000 and only get 480 Mbit/s!” Laptop: Wi-Fi 6, two streams, 80 MHz, one room further on: PHY rate 865 Mbit/s. 480 to 550 of these are a very good value. In addition, their internet line has 500 Mbit/s. There is no fault, just a big number on a box.
@check
? Which generation introduced the 6 GHz band?
- Wi-Fi 5 :: It only knows 5 GHz.
- Wi-Fi 4 :: 2.4 and 5 GHz.
- 802.11g :: Only 2.4 GHz, 54 Mbit/s.
+ Wi-Fi 6E
= The letter E stands for “extended”.
? A client reports a PHY rate of 866 Mbit/s. Which throughput is realistic?
- 866 Mbit/s :: The overhead is missing.
+ About 550 Mbit/s
- 1,732 Mbit/s :: The rate already contains both streams.
- 87 Mbit/s :: Then something would be wrong.
= 30 to 40 % overhead.
? What does “AX6000” mean for a phone?
- It gets 6,000 Mbit/s :: This is the sum of all bands.
- It has 6,000 m of range :: The number has nothing to do with metres.
+ Hardly anything
- 6,000 devices may connect :: A few hundred at most.
= The phone only uses one band and usually two streams.

== modern-techniques | MIMO, OFDMA and old clients | 12
@goals
- Explain MIMO and OFDMA in one sentence each
- Quantify what old devices cost
- Decide when an upgrade is worthwhile
@terms
- MU-MIMO: several clients simultaneously through different spatial streams
- OFDMA: the channel is divided into small portions for several clients
- Target Wake Time: agreed times at which a device wakes up
- Basic rate: slowest rate that everyone must be able to use, also for management frames
@theory
### Three ways of doing more at once
- **MIMO**: several antennas, several *streams* to **one** client. 2×2 doubles the speed.
- **MU-MIMO**: the streams go to **several** clients. Works for large downloads and well-separated clients.
- **OFDMA**: the *channel* is cut into up to 37 pieces (at 80 MHz). One transmission carries small packets for many clients. Ideal for voice, sensors, chats.

A picture: without OFDMA, a separate lorry drives for each letter. With OFDMA, one takes many letters along.

**Target Wake Time**: a sensor agrees “I will wake up every 60 seconds” and otherwise sleeps. Its battery lasts years.
### The burden of the past
Compatibility means that everyone must understand everyone. Two costs:

1. **Slow devices take up a lot of time.** For 1,500 bytes, a device with 6 Mbit/s needs 2,000 µs, one with 600 Mbit/s just 20 µs. More on this under “Airtime”.
2. **Management frames** are sent at the lowest *basic rate*. Each SSID sends a beacon 10 times per second. With 1 Mbit/s and a beacon of 300 bytes: 2.6 ms each → 2.6 % of the time per SSID and access point. Five SSIDs, four audible access points: **half of the time** for beacons alone.

Remedy: disable rates below 12 (or 24) Mbit/s, no more than three or four SSIDs. Check beforehand whether very old devices remain outside.
### Is an upgrade worth it?
| Problem | New access points help? |
|---|---|
| Lecture hall, 200 devices | yes: OFDMA, 6 GHz |
| Weak signal in the corner office | hardly: the physics is the same; position is what matters |
| Internet line with 50 Mbit/s full | no |
| Old scanners with 802.11b | only if they are replaced |
| 2.4 GHz overcrowded by neighbours | yes, if the clients can use 5/6 GHz |
@example Seven SSIDs
A school has the SSIDs Teachers, Pupils, Guests, Admin, Printers, Beamer and Test. At any point, six access points are audible in 2.4 GHz, basic rate 1 Mbit/s. A measurement shows 78 % channel use *with nobody working*. After reducing to three SSIDs and a minimum rate of 12 Mbit/s: 5 %. No device had to be bought.
@check
? What does OFDMA do?
+ It divides the channel among clients
- It doubles the transmit power of the device :: The law would not permit this.
- It encrypts the management frames :: That is PMF.
- It connects two access points by radio :: That is mesh.
= Many small packets at once.
? Why should there be few SSIDs?
- Clients can only read three names :: They show dozens.
- Each needs an IP address :: An SSID has none.
- They confuse the switch :: It only sees VLANs.
+ Each costs airtime
= Each one sends its own beacons at the lowest rate.
? The reception in the last office is weak. Will a Wi-Fi 7 access point in the same place solve it?
- Yes, always :: The signal has the same way to go.
+ Hardly
- Yes, since 6 GHz reaches further :: It reaches less far.
- Yes, because of 4096-QAM :: This needs an excellent signal.
= The loss by distance and walls remains, and the highest rates in particular need a very good signal.

== ax-be-clients | Wi-Fi 6, 6E and 7 in detail | 14
@goals
- Say what 802.11ax changed and for whom
- Explain the new functions of 802.11be without advertising language
- Check what your clients can do before you buy access points
@terms
- BSS colour: number in the preamble that marks the own cell
- Resource unit: slice of a channel that one client gets with OFDMA
- MLO: Multi-Link Operation, one connection over two bands at once
- Puncturing: leaving out a disturbed part of a wide channel
@theory
### 802.11ax: order in the crowd
Earlier generations mainly raised the speed for one client. 802.11ax (Wi-Fi 6) takes care of the crowd:

- **OFDMA in both directions.** The access point sends a *trigger frame*: “You take slice 1, you slice 2, now.” For the first time, clients do not have to fight for every small packet.
- **BSS colour.** If a frame carries the colour of a neighbouring cell and arrives weakly, the device may transmit all the same.
- **Longer symbols** (12.8 instead of 3.2 µs). They cope better with reflections, especially outdoors.
- **Target Wake Time** for devices with a battery.

The catch: all of this only works **between Wi-Fi 6 devices**. An old laptop takes its turns as before, and everybody waits.
### 802.11be: wider, denser, twice
| New in Wi-Fi 7 | Brings | Only if |
|---|---|---|
| 320 MHz | twice the rate | 6 GHz, a few metres, hardly any neighbours |
| 4096-QAM | 20 % more | SNR above about 40 dB: same desk |
| **MLO** | shorter waiting times, no gap when a band is disturbed | both sides support it |
| Puncturing | a wide channel stays usable next to a radar or neighbour | both sides support it |

For an office, MLO is the interesting line: a packet takes whichever band is free at the moment. The record speeds on the box come from 320 MHz and 4096-QAM.
### Ask the clients first
An access point can only offer as much as the other side understands. So before buying, take an inventory:

- **Radio**: which generation, which bands, how many streams? Many phones and scanners have one or two.
- **Operating system**: 6 GHz requires Windows 11, Wi-Fi 7 requires version 24H2. With Windows 10, even the newest card stays at 5 GHz.
- **Security**: 6 GHz and the new functions of Wi-Fi 7 demand WPA3. An SSID that only offers WPA2 does not appear there.
- **Wires**: a fast access point needs a 2.5 Gbit/s port and more PoE (often 802.3at or bt). With too little power, it switches off a radio without asking.
@example Forty new access points, nothing new
An insurance company replaces 40 access points by Wi-Fi 7 models. The evaluation after two weeks: 0 clients at 6 GHz. Three reasons, one behind the other. The SSID only permits WPA2, so the 6 GHz radio does not offer it. The switches only supply 15 W, so this radio is switched off anyway. And 260 of 300 laptops still run Windows 10. The devices were not wrong, only the order.
@check
? A new access point offers 6 GHz, but the laptop does not show this network. What do you check first?
- Whether the DHCP server has a free address :: It is only asked after joining.
+ Card, operating system and WPA3
- Whether the laptop is in the domain of the company :: This plays no part for the list of networks.
- Whether the access point was restarted recently :: Then the other bands would be missing too.
= All three must fit, or the band stays invisible.
? What does Multi-Link Operation do for a video call?
- It doubles the picture resolution :: The application decides on that.
- It makes the encryption unnecessary :: On the contrary, it demands WPA3.
- It reserves a channel for this one device :: The air remains shared.
+ Packets take the band that is free
= Shorter waits, and a disturbance in one band is not noticed.
? A hall has Wi-Fi 6 access points, but all scanners are from 2012. What does OFDMA achieve there?
+ Nothing, the scanners cannot do it
- Twice the range for each of the scanners :: It divides the channel, it does not extend the reach.
- Faster scanning, as the access point translates :: Both sides must master it.
- Longer battery life for all the scanners :: For this, they would have to know Target Wake Time.
= New functions need new clients.

== challenge | Challenge: will an upgrade help? | 11
@text
Office, 60 people, five Wi-Fi 5 access points. Complaint: “Wi-Fi is slow, we need Wi-Fi 7.” (Offer: €14,000.) Measurements:

```
Client PHY rates 5 GHz:   390–780 Mbit/s     SNR 27–38 dB
Channel use 5 GHz:        18 %               2.4 GHz: 71 %
Clients on 5 GHz:         88 of 131          on 2.4 GHz: 43
Throughput, laptop → internal server:   310 Mbit/s
Throughput, laptop → Internet:           46 Mbit/s
Internet line: 50 Mbit/s down, full from 9 to 17 o’clock
Access points connected by:              1 Gbit/s
```
@quiz
? What is the bottleneck for most complaints?
- The Wi-Fi standard :: It manages 310 Mbit/s.
- The switch ports :: They have 1 Gbit/s.
+ The internet line
- The distance to the access points :: The SNR is good everywhere.
= 46 of 50 Mbit/s, while 310 are possible internally.
? Which figure proves that Wi-Fi is not limiting?
- 131 clients in total :: This says nothing about speed.
- 71 % use at 2.4 GHz :: This is rather a problem.
- 1 Gbit/s at the port :: That is the cable, not the air.
+ 310 Mbit/s internally
= Same radio link, different destination.
? What would Wi-Fi 7 change for the Internet speed?
+ Nothing
- It would double :: The line has 50 Mbit/s.
- It would rise to 300 Mbit/s :: This is already reached internally.
- It would drop :: There is no reason for this.
= The line remains the same.
? What should be done with 2.4 GHz?
- Increase the transmit power :: Then even more devices stay there.
- Use channels of 40 MHz :: There is no room for this.
+ Relieve it: fewer SSIDs and devices
- Add more access points in this band :: The three channels remain three.
= Move capable clients to 5 GHz, disable low rates.
? What do you recommend first?
- Buying Wi-Fi 7 access points :: The line stays full.
+ A faster internet line
- Replacing all the laptops at once :: They already reach 310 Mbit/s.
- Wired connections for everyone :: They would share the same line.
= And tidy up 2.4 GHz. This costs a fraction and hits the cause.

%% channels | Bands and Channel Planning | Sharing the spectrum.
== bands-and-width | Channels, bands and width | 13
@goals
- Create a plan without overlaps
- Choose the channel width by density
- Distinguish co-channel and adjacent-channel interference
@terms
- Co-channel interference: same channel, devices take turns
- Adjacent-channel interference: overlapping channels, mutual noise
- Reuse: using a channel again far enough away
@theory
### 2.4 GHz: three places for everyone
13 channels at a spacing of 5 MHz, but each signal is 20 MHz wide. Only **1, 6 and 11** do not overlap (in countries with 13 channels, 1, 5, 9, 13 is also in use, but only if everyone nearby does the same).

::channels ch=1,6,11 | Set two access points to channels 1 and 3, then both to channel 1. Which is worse?

Two on **the same** channel hear and understand each other: they *take turns*. It is slower but orderly. Two on **overlapping** ones hear each other only as *noise*: both send at the same time, and frames are destroyed. Hence the rule: rather the same channel than an overlapping one. “Channel 3, since nobody is using it” disturbs both sides.
### 5 GHz: a lot of space
| Channels | Remark |
|---|---|
| 36–48 | 4 channels, indoor use, without DFS |
| 52–64 | 4, with DFS |
| 100–144 | up to 12, DFS, higher power permitted |
| 149–165 | 5, in Europe only with restrictions |

About 19 to 25 channels of 20 MHz depending on the country, none of which overlap.
### 6 GHz
In Europe 480 MHz (24 channels of 20 MHz), in the USA 1,200 MHz (59). No old devices, no radar. Indoors with low power.
### Which width?
Wider = faster for *one* device, but fewer channels for everyone:

| Width | 5 GHz (Europe) | Suitable for |
|---|---|---|
| 20 | 19 | dense offices, lecture halls |
| 40 | 9 | normal offices |
| 80 | 4 | home, few access points |
| 160 | 2 | individual cases, 6 GHz |

In the dense office, 20 or 40 MHz brings *more total throughput*, since neighbouring cells can send simultaneously. At 2.4 GHz always 20 MHz.
@example 80 MHz everywhere
An open-plan office with 14 access points is set to 80 MHz “for maximum speed”. There are four such channels, so three to four access points in hearing distance share each one. Channel use 65 %, calls stutter. With 20 MHz, there is a separate channel for each access point. The displayed rate of a laptop drops from 866 to 173 Mbit/s, the measured total throughput triples, calls are clean.
@check
? Your neighbours use channels 1 and 6. Which do you choose at 2.4 GHz?
- 3 :: It disturbs both.
- 8 :: It overlaps with 6.
- 4 :: It lies right between both.
+ 11
= The only one without overlap.
? What is worse: another access point on the same channel, or on an overlapping one?
- On the same one :: They hear each other and take turns.
+ On an overlapping one
- Both are equally bad :: Taking turns is better than noise.
- Neither of them disturbs :: Both cost throughput.
= Noise instead of taking turns.
? 14 access points in one large office. Which width at 5 GHz?
- 80 MHz :: There are only four such channels.
- 160 MHz :: Two channels for 14 devices.
+ 20 or 40 MHz
- 320 MHz :: It does not exist at 5 GHz.
= Reuse beats peak speed.
@practice Three access points | channels ch=1,4,8
Change the channels until no overlap is displayed.
? Which combination is free of overlaps?
+ 1, 6, 11
- 1, 4, 8 :: Only three and four apart.
- 2, 6, 10 :: Four apart, five are needed.
- 3, 6, 9 :: Three apart.
= At least 5 channels apart.
? Set the width to 40 MHz with 1, 6, 11. What happens?
- Nothing changes :: Each signal is now twice as wide.
- The overlap disappears :: It only arises now.
- Channel 6 is switched off :: No device does this.
+ Neighbours overlap
= There is no room for 40 MHz at 2.4 GHz.

== dfs-and-regulation | DFS, power and automatic planning | 11
@goals
- Explain sudden channel changes
- Set the transmit power sensibly
- Judge automatic channel selection
@terms
- DFS: Dynamic Frequency Selection, giving way to radar
- CAC: Channel Availability Check, listening before use (60 s, for weather radar 10 min)
- Transmit power control: adjusting the power to the size of the cell
@theory
### Radar has priority
Weather and air-traffic radars operate on channels 52–144. Wi-Fi may only use them if it **listens** before sending, and leaves *immediately* when radar is detected:

1. Access point wants to use channel 100: listen for 60 seconds (120–128 in Europe: 10 minutes).
2. In operation: radar pulse detected → announcement to the clients, change of channel within 10 seconds.
3. The channel remains blocked for 30 minutes.

For users: a short interruption, sometimes at strange times. The log says `radar detected on channel 116`. Close to airports, seaports and weather stations, avoid the affected channels. There are also false alarms.

Do not simply forgo DFS: without it, only four channels remain in Europe.
### Power: quieter is often better
Set access points to **maximum** and you get:

- huge cells that overlap and share the channel
- clients that cling to a distant access point
- an imbalance: the access point is heard, but does not hear the client

Target: about the power of the clients (10–15 dBm at 5 GHz), and 2.4 GHz about 6 dB *less* than 5 GHz so that clients prefer the better band.
### Leave it to the automatic system?
Controllers measure the neighbours and distribute channels and power by themselves. Good for most, if you set limits: permitted channels, minimum and maximum power, changes only at night. Without limits, the system sometimes reacts in the middle of the day to a microwave oven. For stationary, critical environments (hospital, production), a fixed plan after a survey.

**Country setting**: always choose the right one. It determines channels and power. A “trick” with a foreign country is illegal and can disturb air-traffic control.
### 6 GHz has its own rules
No radar, no old devices, but licensed microwave links that must not be disturbed. Hence three classes:

| Class | Where | Europe | USA |
|---|---|---|---|
| Low power indoor | only inside buildings, mains-powered | 23 dBm | 30 dBm |
| Very low power | everywhere, for instance a phone | 14 dBm | 14 dBm |
| Standard power | outdoors too, after asking a database (AFC) | not yet | 36 dBm |

The values are radiated power (EIRP). They still change; before planning, look at the authority of your country.

With up to 59 channels, searching would take seconds. So there are **preferred scanning channels** (PSC): every fourth one. If a 6 GHz access point uses such a channel as its primary one, clients find it quickly. They find it even faster when the same access point mentions it in its 5 GHz beacon. That is why a network with *only* 6 GHz is often found late or not at all.

::sixband region=eu width=80 | Set 320 MHz. How many channels remain in Europe, and how many in the USA?
@example Every day at 11:20
A company at the seaport loses its Wi-Fi for a few seconds at around 11:20 every day. Log: `radar event, channel 120 → 36`. At this time, a ferry with its ship’s radar passes by. As the replacement channel is always 36, all six access points land on the same one and remain there until the night. Solution: channels 116–128 excluded, different replacement channels.
@check
? An access point changes its channel suddenly in the middle of the day; log: “radar detected”. What is the reason?
- A user has changed the settings :: The log would name them.
+ It gives way to radar
- The power supply is weak :: Then it would restart.
- It is under attack :: The log says something else.
= DFS: mandatory by law.
? What happens if all access points send at maximum power?
- Total throughput rises :: Louder cells share the channel.
- Clients become faster at sending :: Their own power stays the same.
+ Cells overlap more
- The background noise disappears :: It is added to.
= And clients stick to distant access points.
? Why should 2.4 GHz send with less power than 5 GHz?
+ Clients then prefer 5 GHz
- It saves a lot of electricity :: It is less than one watt.
- Radar also uses this band :: Radar is at 5 GHz.
- 2.4 GHz is prohibited indoors :: It is permitted everywhere.
= Otherwise 2.4 GHz always looks stronger.
? Why should a 6 GHz access point use one of the preferred scanning channels?
- Only there may it send with more power :: The power depends on the class, not on this.
- The other channels belong to the radar :: At 6 GHz there is no radar rule.
+ Clients search there first
- Encryption only works on these channels :: WPA3 applies on all of them.
= Otherwise it takes long to find it, or it is not found at all.
@practice Plan a floor | floorplan place=corridor power=14 channels=two wall=10
First with brick walls, then with fire doors and tiled bathrooms, as in a hotel.
?input Brick walls, five in the corridor, 14 dBm, two channels alternating. What percentage of the rooms share their channel? Then set five different channels: what percentage remains? (enter the second value)
+ 0
= More channels solve this without moving a single device.
? Now walls with 25 dB. What is better than turning the corridor devices up to 20 dBm?
- All of them on the same channel :: Then they also take turns.
+ Ten quiet ones in the rooms
- Turning them down to 8 dBm instead :: Then not a single room is fit for calls.
- Two channels instead of the five :: The channels do not make a wall thinner.
= At 20 dBm, about 58 % of the rooms are reached. With ten devices in the rooms, 8 dBm are enough for all.
? Why not simply always ten access points with the highest power?
- The switch can only manage five at once :: This is not where the limit lies.
- Their antennas would become too hot :: They are built for it.
- The law only permits five on each floor :: There is no such rule.
+ With thin walls they share channels
= Set 4 dB and 20 dBm: some rooms share their channel again.

== challenge | Challenge: twelve access points, three floors | 12
@text
Office block: three floors, four access points each (A–D in a row, spacing 15 m). Ceilings: concrete (20 dB at 5 GHz, 13 dB at 2.4 GHz). Available at 5 GHz: channels 36, 40, 44, 48, 100, 104, 108, 112 (20 MHz). An airport weather radar uses 5,600–5,650 MHz (channels 120–128). 2.4 GHz is only needed for old scanners on the ground floor.
@quiz
? Which plan suits a floor at 5 GHz?
- 36, 36, 36, 36 :: Then all four take turns.
- 36, 40, 36, 40 at 40 MHz width :: 36 and 40 together are one such channel.
+ 36, 100, 44, 108
- 116, 120, 124, 128 :: This is where the weather radar is.
= Four access points, four different channels.
? What applies to the access point directly above?
- It gets the same channel :: 20 dB of concrete are not enough.
+ It gets another channel
- It must be switched off :: Then the floor above has a hole.
- It uses a width of 160 MHz :: Then not a single channel would be left.
= One of the other four, so that the direct neighbour is not disturbed.
? Would 40 MHz be possible?
- No, never with twelve devices :: There are four such channels.
- Yes, without any consequences :: The floors then share them.
- Only at 2.4 GHz :: That is where it is impossible.
+ Yes, but floors share
= Four channels of 40 MHz are enough for one floor. 20 MHz is the calmer choice.
? What do you do with 2.4 GHz?
+ Switch most radios off
- All twelve radios on channel 6 :: Then all twelve take turns.
- All twelve at maximum power :: Three channels for twelve loud devices.
- 40 MHz so that the scanners are faster :: They send a few bytes.
= Only two or three on the ground floor, on 1, 6 and 11. You do not need to use every radio.
? Why do you exclude channels 116–128?
- They do not exist in Europe :: They do exist, with DFS.
- They are reserved for 2.4 GHz :: They are at 5.6 GHz.
+ Weather radar nearby
- They are slower than the others :: All are equally fast.
= 116 is adjacent and affected at greater width.

%% wifi-frames | Wi-Fi Frames | Who says what on the air.
== frame-types | Three kinds of frames | 14
@goals
- Distinguish management, control and data frames
- Say which address stands in which field
- Explain why every frame is confirmed
@terms
- Management frame: organises the cell: beacon, authentication, association
- Control frame: short and without content: ACK, RTS, CTS
- Data frame: carries an IP packet or an EAPOL message
- BSSID: MAC address of the radio cell, mostly that of the access point
@theory
### Three kinds, three tasks
On a cable there is only one kind of Ethernet frame. On the air, devices must also find each other, register and agree on who speaks. So there are three:

| Kind | Examples | Encrypted? |
|---|---|---|
| **Management** | beacon, probe, authentication, association, deauthentication | only some, and only with PMF |
| **Control** | ACK, RTS, CTS, block ACK | no |
| **Data** | everything from ARP to video, and the key handshake | yes, after joining |

In Wireshark, the field `wlan.fc.type` has the values 0, 1 and 2 for them. With normal software you never see the first two: the network card keeps them to itself and hands on only ready Ethernet frames. Making them visible requires a card in **monitor mode**.
### Three addresses instead of two
On the cable, source and destination are enough. On the air, a third party stands in between, the access point. So a frame names: who receives it *now*, who sends it *now*, and who is meant *in the end*.

::fouraddr way=up | Switch to the other direction. Which address is the same in both, and in which field does it stand?

This explains a well-known limit: a laptop on Wi-Fi cannot easily pass on frames for a virtual machine or a second PC behind it, because the field for “another original sender” is missing. Repeaters and mesh systems use four addresses or trick by rewriting them.
### Each frame asks: “Did it arrive?”
Every frame to a single device is confirmed with an **ACK** after 16 µs. If it is missing, the sender repeats the frame, sets the *retry* bit and lowers the rate if necessary. Frames to everyone (broadcast, multicast) are *not* confirmed: that is why the access point sends them slowly and why video by multicast stutters on Wi-Fi.

::frametime rate=600 | Compare one phone-call packet with 32 download packets in one go. Where does the time go?
@example 54 frames for one ping
Someone records how a laptop joins, asks DNS once and sends one ping; a second device fails with a wrong passphrase. The capture has 54 frames: 12 management, 26 ACKs and 16 data frames. Ten of the latter are key messages. Only six frames carry what the user calls “Internet”. Nobody has done anything wrong. That is the price of a medium in which everyone hears everyone.
@check
? A laptop sends a packet to a server in the cabled network. Whose address stands in the field “receiver on the air”?
- That of the server, since it is meant :: It stands in the third field.
- That of the router, as the next hop :: Only if the server is in another network, and then in field three.
+ That of the access point
- The broadcast address, as the air is shared :: Then nobody would confirm the frame.
= Everything in the cell passes through the access point.
? Why does a video by multicast often stutter on Wi-Fi although downloads are fast?
- Multicast is not permitted on Wi-Fi :: It works, only badly.
+ It is slow and never confirmed
- The access point encrypts it several times :: It is encrypted once, with the group key.
- It uses addresses that do not fit the laptop :: Joining a group is normal.
= No ACK, no repetition, lowest rate.
? You capture with Wireshark on a normal laptop and see only Ethernet frames. Why no beacons?
- The access point has stopped sending them :: Then nobody would find the network.
- Beacons are encrypted and are hidden :: They are readable for everyone.
- Wireshark has no decoder for these frames :: It has a very good one.
+ The card keeps them to itself
= Only monitor mode shows management and control frames.
@practice Take a frame apart | frametime rate=600
Set each situation and read the values.
?input 600 Mbit/s, one packet of 1500 bytes. How many µs does the whole transmission take?
+ 207
= 20 of them are data.
? You double the rate to 1200 Mbit/s. What happens to the throughput of a single packet?
- It doubles as well :: Only the smallest part becomes shorter.
+ It hardly changes
- It falls by half :: The data part becomes shorter, not longer.
- It rises by 40 % :: Calculate: 197 instead of 207 µs.
= From 58 to 61 Mbit/s.
? What brings by far the most for a download?
- Asking for permission first :: This costs another 92 µs.
- Smaller packets, as they are quicker :: Then the fixed costs arise even more often.
- A rate of 1200 Mbit/s with one packet :: 3 Mbit/s more.
+ 32 packets in one go
= 464 instead of 58 Mbit/s.

== beacons-probes | What a beacon tells | 13
@goals
- Read name, channel, rates and security from a beacon
- Say what a searching phone gives away
- Find settings that do not fit together
@terms
- Information element: building block of a beacon: number, length, content
- RSN element: block with encryption and login method
- AKM: login method in the RSN element, for instance PSK, SAE or 802.1X
- Randomised MAC address: invented address that a device uses when searching
@theory
### The access point introduces itself
About every 102 ms, an access point sends a beacon. It contains everything that a client needs in order to decide whether it wants to and can join:

| Block | Says | Typical error |
|---|---|---|
| SSID | name, 0 to 32 bytes | a space at the end that nobody sees |
| Supported rates | rates, the *basic* ones are marked | 1 Mbit/s still basic, so beacons are slow |
| DS / HT / HE operation | channel and width | 80 MHz in a dense office |
| **RSN** | encryption, login method, PMF | client and access point have no method in common |
| BSS load | connected devices and channel usage | often switched off |
| Country | permitted channels and power | wrong country, channels are missing |

The **AKM** in the RSN block is a number: 1 is 802.1X, 2 is PSK (WPA2), 8 is SAE (WPA3), 18 is OWE. If a beacon lists 2 *and* 8, the network runs in transition mode.
### The phone asks
Instead of listening, a client can also ask: a **probe request** on each channel. “Is anyone there?” without a name, or “Is HomeNet there?” with one. Everybody in the vicinity receives this.

Shops and airports used to count and recognise visitors by this, as the phone sent its real MAC address. Therefore, phones today use **invented addresses** when searching, and mostly a fixed but different one for each network when connected. You recognise them by the second digit: 2, 6, A or E.

For the operator this has consequences: a list of permitted MAC addresses loses its sense, a DHCP reservation no longer applies, and the same phone fills several leases in the guest network. So do not recognise devices by their MAC address, but by a login.
@example “The new laptops cannot see it”
A school buys 30 laptops. They see every network except their own. The beacon shows: AKM 2, encryption TKIP, set up in 2009. The new drivers no longer offer TKIP, so the system hides the network instead of displaying an error. After changing to CCMP (AES), all 30 connect. Looking at one beacon took a minute, looking for the fault in the laptops had taken two days.
@check
? A beacon lists the login methods 2 and 8. What does this mean?
- Two networks with different names are on the air :: Each has its own beacon.
- The network can be used without a password :: Then there would be 18, or no RSN block at all.
+ WPA2 and WPA3 side by side
- The network uses channels 2 and 8 in turns :: The channel stands in another block.
= Transition mode: PSK for old devices, SAE for new ones.
? A guest network uses a list of permitted MAC addresses. Why do the same phones fail again and again?
+ They use invented addresses
- The list can hold only a few addresses :: Then always the last ones would fail.
- Phones have no MAC address of their own :: They do, but they no longer show it.
- The access point deletes the list every day :: Then all devices would be affected.
= Use a login instead of a list.
? New laptops do not show one old network, phones from 2012 do. Where do you look?
- At the DHCP server and its pool :: It only comes into play after joining.
- At the cable of the access point :: The old phones do work.
- At the transmit power of the laptops :: To see a network, they only have to listen.
+ At the RSN block in the beacon
= Outdated encryption is hidden by modern systems.

== challenge | Challenge: fifty-four frames | 13
@text
A card in monitor mode has recorded two devices that want to join the network STUDIO. An extract, ACK frames left out:

```
  t (s)   from     to       frame
  0.000   AP       all      Beacon  SSID=STUDIO  ch=36  AKM=2
  0.040   A1       all      Probe Request  SSID=STUDIO
  0.041   AP       A1       Probe Response
  0.046   A1       AP       Authentication, answer OK
  0.049   A1       AP       Association Request, answer OK, AID 1
  0.054   AP       A1       Key (Message 1 of 4)  … 2, 3, 4 follow within 5 ms
  0.088   A1       AP       QoS Data, protected
  4.118   B2       AP       Authentication, answer OK
  4.121   B2       AP       Association Request, answer OK, AID 2
  4.125   AP       B2       Key (Message 1 of 4)
  4.127   B2       AP       Key (Message 2 of 4)
  5.124   AP       B2       Key (Message 1 of 4)
  5.126   B2       AP       Key (Message 2 of 4)
  6.123   AP       B2       Key (Message 1 of 4)
  6.125   B2       AP       Key (Message 2 of 4)
  7.125   AP       B2       Deauthentication, reason 15
```
@quiz
? What is the problem of device B2?
- It is too far away from the access point :: Every frame gets an immediate answer.
+ It has a wrong passphrase
- It gets no address from the DHCP server :: It does not even get that far.
- It supports the wrong band :: Then it would not hear the beacon on channel 36.
= Message 2 arrives, but its checksum does not fit, so message 3 never comes.
? Authentication and association of B2 were answered with OK. Is that a contradiction?
- Yes, the access point has made a mistake :: With WPA2 this is the normal order.
- Yes, as B2 was already connected before :: Otherwise there would be no new association.
+ No, the passphrase is checked later
- No, since B2 uses no passphrase at all :: Then there would be no key messages.
= In WPA2, this authentication is a formality.
? How many milliseconds after its first frame could A1 send protected data?
- About 5 ms :: This is only the key exchange.
- About 102 ms :: This is the interval between beacons.
- About 1,000 ms :: That is how long B2 waits for each attempt.
+ About 48 ms
= From 0.040 to 0.088 s. Joining is fast if the channel is known.
? What does AKM=2 in the beacon tell you about the security?
+ Login with a WPA2 passphrase
- The network is open to everyone :: Then there would be no RSN block.
- Each user has an account of their own :: That would be 1, 802.1X.
- WPA3 is required for all the devices :: SAE has the number 8.
= PSK. Whoever records messages 1 and 2 can guess offline.
? The user of B2 sees “Cannot connect to this network”. What do you ask them to do first?
- Restart the access point in the cabinet :: A1 works perfectly with it.
- Enter an IP address by hand :: Without a key, no packet gets through.
+ Delete the profile, type it in again
- Move closer to the access point :: The signal is not the problem.
= And pay attention to upper and lower case.

%% wifi-operation | How Clients Join and Roam | Frames before data.
== joining | Scanning, authentication, association | 12
@goals
- Put the frames of joining in order
- Tell at which step it fails
- Explain active and passive scanning
@terms
- Beacon: announcement of the access point, about every 102 ms
- Probe request/response: the client asks actively for networks
- Association: the client becomes a member of the cell
- 4-way handshake: deriving the encryption keys
@theory
### From switching on to the first packet
::seq id=wpa | Also try the wrong passphrase. At which step does it fail?

1. **Scan**: passive (listen for *beacons*) or active (*probe request*: “who is there?”).
2. **Authentication** (802.11): a formality from the 1990s; with WPA3, the actual password check (SAE) takes place here.
3. **Association**: client names its capabilities, the access point assigns a number (AID).
4. **4-way handshake** (WPA2/WPA3) or first 802.1X, then the handshake.
5. **DHCP**, ARP, DNS: from here on, it is like a wired network.
### Where does it fail?
| Observation | Step | Cause |
|---|---|---|
| Network not in the list | 1 | out of range, band not supported, SSID hidden, DFS channel |
| “Cannot connect”, immediately | 2–3 | access point full, minimum rate, MAC filter, incompatible security |
| “Wrong password” / asks again and again | 4 | passphrase; message 2 is correct for the client, message 3 never comes |
| “Connected, no Internet”, address 169.254 | 5 | DHCP, VLAN behind the access point |
| Connected, address right, nothing works | after | gateway, DNS, firewall |

The last two lines are **no Wi-Fi problems**. The radio part ended successfully at step 4.
### Hidden SSID
A network that does not send its name in beacons is not secure: the name appears in the clear as soon as a client connects. Worse: clients then ask for it *everywhere*, in every café, and give away where they work. Do not hide it.
@example “Wi-Fi is broken in the new wing”
Devices connect in the new wing, show full bars, and get 169.254.x.x. The Wi-Fi supplier is called: the access points are in order. The switch in the new wing has an access port in VLAN 1 instead of a trunk with VLAN 20. Steps 1–4 are fine, step 5 fails: look at the wire. The question “which address do you have?” would have saved the call-out.
@check
?order Order the steps of joining.
+ Scanning
+ Authentication and association
+ 4-way handshake
+ DHCP
= Only then does IP begin.
? A client is connected with a good signal, but has 169.254.20.3. Where do you look?
- Channel plan :: It is connected.
- Passphrase :: Without the right one, it would not be connected.
- Antenna :: The signal is good.
+ DHCP and VLAN
= Behind the access point. The radio part was successful.
? Why is hiding the SSID no protection?
- It uses more bandwidth than before :: The beacon even becomes shorter.
+ Every client reveals the name
- Only Wi-Fi 7 devices support it :: It has existed since the beginning.
- The access point then sends more strongly :: The power stays the same.
= It appears unencrypted as soon as someone connects, and clients ask for it everywhere.

== roaming | Roaming, sticky clients and 802.11k/v/r | 13
@goals
- Explain who decides about roaming
- Recognise sticky clients
- Judge what k, v and r do
@terms
- Roaming: changing the access point without giving up the network
- Sticky client: clings to a distant access point
- 802.11k: list of neighbours; 802.11v: recommendation to change; 802.11r: fast change with prepared keys
- Cell overlap: area in which two access points are good enough
@theory
### The client decides
Not the access point, not the controller: the **phone** decides when it changes. Every manufacturer has its own rules, typically: start searching below −70 to −75 dBm, change if another one is at least 8 dB better.

If everything is too loud, the threshold is never reached: the phone in the canteen still hears the access point at the entrance with −68 dBm and stays there, at a poor rate, though one with −45 hangs overhead: a **sticky client**. It slows down everyone in the distant cell.

Remedy, in this order: lower the **power**, disable **low rates** (a distant client then has to let go), a sensible distance between access points. Only then: forced disconnection below a threshold.

::corridorwalk power=20 gap=30 | At which power does the phone change in time? Then switch on k and r.
### How long does a change take?
| | Time |
|---|---|
| Searching (all channels) | 100–1,000 ms |
| Authentication, association | 5–10 ms |
| PSK: 4-way handshake | 10–20 ms |
| 802.1X completely, RADIUS | **200–1,000 ms** |

For a call, everything above 150 ms is audible.
### Three helpers
- **k**: the access point tells which neighbours exist on which channels. Search in 50 ms instead of 1,000.
- **v**: “I recommend changing to AP7.” A recommendation, no order.
- **r**: keys are prepared for the neighbouring access points. Changing with 802.1X takes 10 to 20 ms instead of 500.

**r** is worthwhile for voice with 802.1X. Some old devices cannot cope with it and do not connect at all; therefore in mixed operation (“adaptive”) or on a separate SSID for phones. With a passphrase network the gain is small.
### Prerequisites
At every place where calls are made: **−67 dBm** and SNR 25 from one, and −70 to −75 from a **second** access point. Same SSID, same security, and the **same VLAN**, or controller tunnels, since otherwise the IP address changes and the call ends.
@example The lift that ended calls
Nurses lose calls when getting out of the lift on the third floor. In the lift, the phone hears nothing and then searches all 25 channels when the door opens: 900 ms, plus 802.1X: 600 ms. After activating k and r: 60 + 20 ms. There is still a small gap, but nobody hangs up any more. In addition, an access point was installed directly opposite the lift door.
@check
? Who decides when a device changes to another access point?
- The controller :: It can only recommend.
- The switch :: It only notices afterwards.
+ The device
- The user :: They usually do not notice it at all.
= The network can only recommend.
? What does 802.11r accelerate?
- Searching for channels :: This is 802.11k.
- The DHCP request :: The address stays the same.
- The data rate :: It depends on the signal.
+ The key exchange
= Particularly important with 802.1X.
? How do you reduce sticky clients first?
+ Less power, no low rates
- More power for all access points :: Then they stick even longer.
- A longer lease for the addresses :: This has nothing to do with radio.
- A second SSID per access point :: This only costs airtime.
= The cell shrinks to its proper size.

== challenge | Challenge: calls that drop in the corridor | 12
@text
Hospital corridor, 60 m, access points AP1 (0 m), AP2 (30 m), AP3 (60 m), power 20 dBm each. Wi-Fi phones with 802.1X, minimum rate 6 Mbit/s. Log of a phone walking from AP1 to AP3:

```
 t      position  AP    RSSI    next best
 0 s      0 m    AP1   -42     AP2 -71
12 s     15 m    AP1   -58     AP2 -57
24 s     30 m    AP1   -69     AP2 -41
32 s     40 m    AP1   -76     AP2 -50   ← search begins
32.8 s   41 m    –      –      search, 25 channels
33.0 s   41 m    AP2   -51     authentication, 802.1X (RADIUS) 540 ms
33.6 s   42 m    AP2   -51     call continues / terminated
```
@quiz
? What kind of behaviour is this?
- DFS event :: The access points keep their channel.
- Hidden node :: Only one phone is involved here.
+ Sticky client
- Rogue access point :: All three belong to the hospital.
= AP1 is held on to up to −76 although AP2 is 28 dB better at 30 m.
?input How long was the interruption from the start of the search until the call continued, in milliseconds?
+ 1600
+ 1,600
= 32.0 to 33.6 s.
? What shortens the search?
- 802.11r :: It shortens what comes afterwards.
+ 802.11k
- WPA3 :: It does not change the search.
- A wider channel :: There would still be 25 to search.
= Neighbour list instead of 25 channels.
? What shortens the 540 ms?
- 802.11k :: It shortens the search before this.
- 40 MHz :: The time is spent waiting for RADIUS.
- A shorter SSID :: This saves a few microseconds.
+ 802.11r
= Keys are already prepared.
? What makes the phone start changing earlier?
+ Lower power, higher minimum rate
- Raising the power of all three access points :: Then −70 is reached even later.
- Removing the access point in the middle :: Then there is nothing to change to.
- Permitting more channels for the phones :: This makes the search longer.
= About 12 dBm and 12 or 24 Mbit/s. The cell of AP1 then ends at about 20 to 25 m.

%% medium-access | Airtime and Medium Access | Why nominal speed is never reached.
== csma-ca | CSMA/CA and its price | 13
@goals
- Calculate the overhead of a transmission
- Explain why bundling helps
- Recognise hidden nodes
@terms
- CSMA/CA: listen, wait a random time, send, await acknowledgement
- DIFS / SIFS: fixed waiting times
- Backoff: random additional waiting time
- Hidden node: two clients do not hear each other, but both hear the access point
- RTS/CTS: asking for permission before a large transmission
@theory
### Only one at a time
In a radio cell, *everyone* shares the channel, including the access point. A sender cannot hear a collision while sending. So it tries to avoid it:

1. Channel free for a **DIFS** (34 µs)?
2. Wait a random number of slots (0–15 × 9 µs, on average 67 µs).
3. Send: **preamble** (at least 20–40 µs, always at the slowest speed) + data.
4. The receiver waits a **SIFS** (16 µs) and sends an **ACK** (about 30 µs).
5. No ACK? Double the range of random numbers, repeat.
### Calculating
We take 100 µs of fixed costs per transmission (the bare minimum; often it is more). A packet of 1,500 bytes = 12,000 bits:

| Rate | Data time | + 100 µs | Actual throughput |
|---|---|---|---|
| 6 Mbit/s | 2,000 µs | 2,100 | 5.7 Mbit/s |
| 54 Mbit/s | 222 µs | 322 | 37 Mbit/s |
| 600 Mbit/s | 20 µs | 120 | **100 Mbit/s** |

At 600 Mbit/s, five sixths of the time is overhead! That is why modern devices **bundle** (*aggregation*): 16 packets in one transmission: 320 + 100 µs for 192,000 bits = **457 Mbit/s**. Small packets (voice) cannot wait and therefore hardly benefit.
### Hidden and exposed nodes
A and B sit on different sides of the access point, a wall in between. Each finds the channel free and sends: collision *at the access point*. Sign: many repetitions with good signal, only when both are active. Remedy: move the access point, or **RTS/CTS**: “May I?”, “Yes, for 400 µs”, and *everyone* hears the answer.

The opposite, the **exposed node**: a device hears a neighbouring cell and keeps silent although it would not disturb anyone. Remedy: different channels, less power. Wi-Fi 6 also marks frames with a cell “colour” (*BSS colouring*) in order to be able to ignore foreign ones.
@example Fast alone, slow together
Two laptops at opposite ends of a long shop each achieve 200 Mbit/s when tested alone. Together: 35 in total, with a retry rate of 45 %. The access point hangs in the middle above a metal shelf; the laptops do not hear each other. RTS/CTS raises the total to 160 Mbit/s. After mounting the access point on the open side of the shelf, RTS/CTS is no longer needed.
@check
? Why does a single packet at 600 Mbit/s only achieve about 100 Mbit/s?
- The cable is too slow :: It is not involved here.
- The packet is sent five times :: Once is enough here.
+ The fixed costs dominate
- Encryption takes 80 % :: The chip does this on the side.
= 20 µs of data, 100 µs of waiting, preamble and ACK.
? What improves this ratio?
- Smaller packets :: Then the costs arise more often.
+ Bundling packets
- More SSIDs :: This costs additional airtime.
- A longer preamble :: It is a part of the costs.
= The fixed costs are spread.
? Two clients have a good signal, but many repetitions as soon as both are active. What do you suspect?
+ Hidden nodes
- DFS :: This would affect everyone once.
- Wrong passphrase :: Then they would not be connected.
- A full DHCP pool :: Both already have an address.
= They do not hear each other.

== fairness | Airtime fairness | 11
@goals
- Show how a slow client slows down everyone
- Distinguish equal turns from equal airtime
- Derive measures
@terms
- Airtime: time during which the channel is occupied
- Airtime fairness: distributing time instead of turns
- Channel utilisation: proportion of the time the channel is busy
@theory
### Equal turns are not fair
Four clients want to download. Everyone gets a turn alternately, one packet each:

::airtime rates=600,600,600 frames=1 | Note the total. Then add a slow client and compare.

With three fast ones: 33 Mbit/s each, 100 in total. If a client with **6 Mbit/s** is added, everyone gets one turn, but its turn lasts 2,100 µs instead of 120. Result: *everyone* gets 4.9 Mbit/s, the total drops to **19.5**. The slow one takes up 85 % of the time.

Turns are equal, *time* is not. Like at a till where everyone may buy one item, but one person pays with small coins.
### Equal airtime
With **airtime fairness**, the access point distributes *time*: each gets a quarter. The fast ones keep a high rate, the slow one gets correspondingly little. This works in the direction *to* the client, as the access point decides the order there. In the opposite direction, only indirectly.

Is that fair to the slow one? It gets exactly what it would have achieved with a quarter of the channel. It is only no longer allowed to spend other people’s time.
### Practical measures
1. **Disable low rates**: whoever is too far away connects to another access point.
2. Better **coverage**: slow clients are usually not old but far away.
3. **Own band** for old devices: 2.4 GHz for scanners, 5/6 GHz for everyone else.
4. **Cable** for everything stationary: televisions, printers, desktop PCs. The best Wi-Fi measure of all.
5. Bring multicast under control: it is sent at the lowest rate; convert it to unicast.

Read **channel utilisation**: below 30 % fine, above 50 % voice begins to suffer, above 70 % everyone suffers.
@example The television in the meeting room
Every Wednesday at 10, the Wi-Fi in one wing is slow. The channel utilisation jumps from 20 to 85 %. The cause: a wall display streams a presentation at 12 Mbit/s of PHY rate, since it hangs in a niche behind a metal frame. A 5 € cable to the socket half a metre away frees up the entire cell. Nobody had thought of the display, since *it* never had a problem.
@check
? Three clients at 600 Mbit/s, a fourth at 6 Mbit/s, equal turns. What happens to the fast ones?
- Nothing :: They wait for its long turns.
- They lose a quarter of their speed :: That would be fair airtime.
- They become faster than before :: There is no reason for this.
+ They become as slow as it
= Everyone gets the same number of turns.
? What does airtime fairness distribute equally?
- Number of packets :: This is the normal case.
+ Transmission time
- Throughput in Mbit/s :: The slow one gets less.
- IP addresses :: This is what DHCP does.
= Then a slow client only slows itself down.
? What is the most effective measure for a stationary display?
- Increase the transmit power :: It still takes up airtime.
- A second SSID just for it :: This costs even more airtime.
+ Connect it by cable
- A longer lease for its address :: The air does not notice this.
= Every device off the air helps everyone.
@practice Measure the damage | airtime rates=600,600,600 frames=16
Work with 16 bundled packets.
? What total do three fast clients achieve?
+ 457 Mbit/s
- 1,800 Mbit/s :: They take turns, they do not add up.
- 100 Mbit/s :: That is without bundling.
- 600 Mbit/s :: The fixed costs are missing.
= 16 packets per 420 µs.
? Add a client with 6 Mbit/s. What is the total now?
- 343 Mbit/s :: That is with equal airtime.
- 450 Mbit/s :: The slow one hardly leaves any time.
+ 23 Mbit/s
- 6 Mbit/s :: The others still get their turns.
= Bundled, its turn lasts 32 ms. (Real devices limit this to about 5 ms.)
? Switch to equal airtime. What is the total?
- 23 Mbit/s :: That was with equal turns.
- 457 Mbit/s :: A quarter of the time belongs to the slow one.
- 0 Mbit/s :: Nobody is shut out.
+ 344 Mbit/s
= Three quarters of the original.

== challenge | Challenge: seventy percent less | 11
@text
A cell with four laptops at 300 Mbit/s each, single packets (no bundling), all downloading. Then a barcode reader is added that permanently transmits at 24 Mbit/s. Determine the values with the calculator: first set four clients to 300, then add a fifth with 24.
@tool airtime rates=300,300,300,300 frames=1
@quiz
? What total do the four laptops achieve?
- 1,200 Mbit/s :: They take turns.
+ 86 Mbit/s
- 300 Mbit/s :: The fixed costs are missing.
- 43 Mbit/s :: The channel is never used only half.
= 12,000 bits per 140 µs.
? And with the reader (all five together)?
+ 52 Mbit/s
- 86 Mbit/s :: The reader takes time away.
- 24 Mbit/s :: This is only the rate of the reader.
- 10 Mbit/s :: This is what each of them gets.
= 5 × 12,000 bits in 4 × 140 + 600 µs.
? What share of the airtime does the reader occupy?
- 20 % :: This is its share of the turns.
- 8 % :: This is its share of the data rate.
+ 52 %
- 90 % :: The laptops need 560 of 1,160 µs.
= 600 of 1,160 µs.
? What does each laptop have left, compared with before (21.4 Mbit/s)?
- About 21 Mbit/s :: This was before.
- About 17 Mbit/s :: This would be one more fast laptop.
- About 2 Mbit/s :: Calculate 12,000 bits per round.
+ About 10 Mbit/s
= Less than half.
? A reader at 6 Mbit/s: how much would the total of all fall compared with 86?
- By 20 % :: It occupies most of the time.
+ By 73 %
- By 5 % :: Its turn lasts 2,100 µs.
- By 99 % :: 22.6 Mbit/s remain.
= 5 × 12,000 / (560 + 2,100 µs) = 22.6 Mbit/s.
? What is the best solution for the reader, which needs just 2 kbit/s of data?
- Give it a higher priority :: Then it takes even more time.
- Assign it a static address :: The air does not change.
+ Move it to 2.4 GHz
- Increase the laptops’ power :: The reader remains slow.
= Or set up a closer access point. It needs little data, but a lot of time for it.

%% wifi-security | Wi-Fi Security | Protecting what everyone can hear.
== wpa-handshakes | WPA2: proving the passphrase | 13
@goals
- Explain what is exchanged in the 4-way handshake
- Name the weakness of WPA2-Personal
- Say what protects a passphrase and what does not
@terms
- PSK: pre-shared key, derived from the passphrase
- PMK / PTK: master key / key for one session
- MIC: checksum that only someone with the key can calculate
- GTK: group key for frames to everyone
@theory
### A handshake without revealing the password
Passphrase + SSID → 4,096 rounds of hashing → **PMK**. Both sides have it. Now each proves to the other that it knows it:

1. Access point → client: random number **ANonce**
2. Client → access point: random number **SNonce**, plus a checksum (MIC) with the key derived
3. Access point → client: group key, MIC
4. Client → access point: confirmation

Session key **PTK** = function(PMK, ANonce, SNonce, both MAC addresses). It is different for each session and client.
### The weakness of WPA2-Personal
Whoever records messages 1 and 2 has everything they need to **guess offline**: try a passphrase, calculate, compare the MIC. Billions of attempts per hour on a graphics card, without anyone noticing. `Summer2024!` falls in minutes, 20 random characters never.

And: whoever *knows* the passphrase and has recorded the handshake can decrypt the traffic of others in the same network. Guests, neighbours, former employees.
### One key for everyone, one for each
After the exchange, every client has two keys. With the **PTK** it speaks privately with the access point. With the **GTK**, the group key from message 3, the access point encrypts everything addressed to all: ARP questions, DHCP answers, multicast. All clients share it.

Two things follow from this:

- When a device leaves, the group key is renewed. In a hall with constant coming and going, this happens often and costs airtime; a fixed interval, for instance one hour, is the usual compromise.
- Encryption on the air does not separate clients from each other. Two guests in the same network still reach each other through the access point. Only **client isolation** prevents that.

How long should a WPA2 passphrase be? Random and at least 16 characters, or five to six random words. Length beats special characters.
@example The passphrase on the mirror
A restaurant uses the same Wi-Fi for guests and cash registers, passphrase `pizza123`, written on the mirror. A guest records the handshake of the till when it reconnects and reads the transfers to the kitchen printer. WPA2 encrypts, but everyone has the key. The tills now have their own SSID with a random 24-character key and their own VLAN; guests have one with client isolation.
@check
? Which two random numbers are exchanged in the 4-way handshake?
- PSK and PMK :: They are never transmitted.
- SSID and BSSID :: These are name and address.
- MIC and TKIP :: A checksum and an old cipher.
+ ANonce and SNonce
= From them and the PMK, the session key arises.
? Why is a weak passphrase worse with WPA2 than with WPA3?
+ It can be guessed offline
- WPA3 does not use a passphrase at all :: It does, only in another way.
- WPA2 sends the passphrase unencrypted :: It is never sent.
- WPA3 blocks the client for ever :: It only slows down attempts.
= SAE requires a live conversation for each attempt.
? Two guests are in the same WPA2 network. What keeps their laptops apart?
- The different session keys on the air :: The access point decrypts and passes on.
- The passphrase, which both of them know :: It lets both of them in.
+ Only client isolation
- The group key, as it is renewed :: All members share it.
= Encryption protects against outsiders, not against other members.

== sae-owe-pmf | WPA3, OWE and protected management frames | 14
@goals
- Explain why recordings are useless against SAE
- Say which frames PMF protects
- Plan the way from WPA2 to WPA3
@terms
- SAE: Simultaneous Authentication of Equals, method in WPA3
- Forward secrecy: a password learned later does not open old recordings
- OWE: encryption without a password for open networks
- PMF: Protected Management Frames, signed or encrypted management frames
@theory
### WPA3
**SAE** replaces this: both sides carry out a key agreement in which each guess requires *one conversation with the access point*. No guessing offline. In addition:

- **Forward secrecy**: a passphrase that becomes known later does not open old recordings.
- **Protected Management Frames** (mandatory): forged “log off!” frames are ignored.

**Transition mode** (WPA2 and WPA3 at the same time) helps old devices, but also leaves the door open for attacks on WPA2. In the 6 GHz band, WPA3 is mandatory.
### What SAE does in two rounds
1. **Commit**: both sides send a number that was mixed from the passphrase and a fresh random value. From the two numbers, both calculate the same secret. A listener sees the numbers but cannot calculate anything from them, not even with a list of passwords.
2. **Confirm**: each proves that it has arrived at the same secret. Whoever had the wrong passphrase fails here.

Only then does the well-known 4-way handshake follow, now with a master key that has never existed before. For an attacker there remains one guess per attempt, at the access point, and it can slow them down and log it.

In practice you recognise it by where it fails: a wrong passphrase now shows up in step 2, *authentication*, and no longer in the key exchange.
### PMF: signed farewells
Without protection, anyone can send a *deauthentication* in the name of the access point, and the phone hangs up. With **PMF** (802.11w), frames such as deauthentication and disassociation carry a proof with the session key. Forged ones are discarded. Beacons, probes and the first steps of joining remain open, as no key exists yet.

PMF can be *off*, *optional* or *required*. WPA3 and OWE require it. For WPA2 networks, *optional* is the sensible setting: new devices use it, old ones still connect.
### Open networks
In the café without a password: **OWE** (“Enhanced Open”) encrypts nevertheless, each client with its own key. It protects against listeners, but does not prove that the access point is genuine.

Do not use any more: **WEP** (broken in minutes), **WPA/TKIP**, and **WPS** with a PIN (11,000 attempts are enough).
### From WPA2 to WPA3 without an angry Monday
1. Take an inventory: which devices can use SAE? Printers, scanners and displays are usually the problem.
2. Transition mode with PMF *optional*, for a limited time and with a date for its end.
3. Evaluate which devices still log in with PSK. Move them to a network of their own with a separate passphrase and VLAN.
4. Main network to WPA3 only. Only now is the protection complete: as long as WPA2 is offered with the same passphrase, it can be recorded and guessed there.
@example The café that encrypted nothing
A café has an open network “for simplicity”. A guest with a laptop can read along which names the others look up, and in the case of an old booking program even the password. The owner does not want a passphrase on the wall. He switches on OWE in transition mode: for guests nothing changes, they tap the same name. New phones now encrypt by themselves, old ones continue to surf openly. Whether the network really belongs to the café, nobody can still know. That is why a VPN or at least HTTPS remains necessary.
@check
? What does OWE offer?
- Proof of who the operator is :: This is exactly what is missing.
- Faster roaming between cells :: This is 802.11r.
+ Encryption without a password
- Access control by MAC address :: Everyone may join.
= Protection against listeners, not against forged access points.
? Someone has recorded a complete SAE exchange and has a list of a billion passwords. What can they do with it?
+ Nothing, no guess can be checked
- Try them all at home in a few hours :: This is how it is with WPA2.
- Decrypt at least the group traffic :: Its key is also transmitted in encrypted form.
- Log in once without the passphrase :: Replaying does not help, fresh random values are used.
= Each guess requires a conversation with the access point.
? Which frames does PMF protect?
- Beacons, so nobody can forge the name :: They must remain readable before joining.
- All ACK frames within the radio cell :: Control frames remain as they are.
- The data of the user, which were open before :: They were already encrypted.
+ Farewells such as deauthentication
= Forged farewells are discarded.
? WPA2 and WPA3 run side by side with the same passphrase. Why is this only a transition?
- Two methods halve the speed for everyone :: The speed hardly changes.
+ The passphrase is still guessable by WPA2
- The licence for WPA2 expires after a year :: There is no licence for it.
- New devices always choose WPA2 first :: They choose WPA3 if they can.
= Whoever finds it out there can also use it for WPA3.

== enterprise-and-rogues | 802.1X, EAP and foreign access points | 13
@goals
- Choose an EAP method
- Explain why clients must check the certificate
- Detect rogue access points and evil twins
@terms
- EAP: Extensible Authentication Protocol, frame for various login methods
- EAP-TLS: certificates on both sides
- PEAP: user name and password in a TLS tunnel
- Rogue access point: foreign device on your *cable*
- Evil twin: foreign device with your *name*
@theory
### An individual login
::seq id=dot1x | In Wi-Fi, the access point takes over the role of the switch.

WPA2/3-**Enterprise**: everyone logs in individually, by 802.1X against a RADIUS server. Advantages: when someone leaves, you block *one* account; the VLAN can be assigned per person; everyone has their own keys.

| Method | Client proves itself by | Effort | Security |
|---|---|---|---|
| **EAP-TLS** | certificate | distribute certificates (device management) | highest, nothing to guess, nothing to phish |
| PEAP / MSCHAPv2 | password | low | weak if the client does not check the server |
| EAP-TTLS | password | low | like PEAP |
| Personal keys (PPSK/iPSK) | own passphrase per device | low | good for devices without 802.1X |
### The certificate check
The client first builds a TLS tunnel to the RADIUS server. If it does **not check the certificate**, *any* access point with the right SSID can act as the server and collect the password hash. This is precisely what an **evil twin** does. The user only sees “Accept certificate?” and clicks yes.

Therefore: configure devices by *management*, with the CA **and** server name fixed. Never leave it to users to decide.

::eapcheck method=peap ca=none | Find the two settings that together keep every stranger out. Then change to EAP-TLS.
### When the login fails: who said no?
The access point only passes messages on. So the cause lies with the laptop or with the RADIUS server, and the wording tells you with whom. These messages come from a test with real software (FreeRADIUS and the client of Linux):

| Message | Who says no? | Cause |
|---|---|---|
| laptop: `unable to get local issuer certificate`; server: `Alert read:fatal:unknown CA` | laptop | CA is missing in the profile |
| laptop: `Domain suffix mismatch` | laptop | server name in the profile does not match |
| server: `certificate has expired` | server | certificate of the laptop is too old |
| server: `MS-CHAP2-Response is incorrect` | server | wrong password |
| nothing at all in the log | – | the request does not arrive: address, port, shared secret |

Two days a year are particularly dangerous: the day on which the **server certificate** is renewed by another CA, and the day on which the certificates of the laptops expire, usually all at the same time.
### Foreign access points
| | Rogue | Evil twin |
|---|---|---|
| Where? | connected to your network, by an employee | outside, uses your name |
| Danger | open door into the internal network | theft of passwords, listening |
| Detection | MAC address appears both on air *and* on the switch | your SSID with a foreign BSSID |
| Defence | port security, 802.1X on the cable | check certificates, WPA3, warn |

Your access points can listen and report foreign ones. “Containment” (throwing clients off foreign networks) is technically possible and prohibited in many countries: your *neighbour’s* network is not a rogue.
@example Free Wi-Fi in the car park
A tester parks in front of a company with an access point called `CORP`. During the lunch break, 23 phones connect automatically. 19 of them check no certificate and deliver user names with password hashes; seven passwords are cracked in one afternoon. After switching to EAP-TLS by device management, the next test yields: 23 attempts, 0 connections.
@check
? Which method is best for managed company laptops?
- A shared passphrase :: Everyone who leaves still knows it.
+ EAP-TLS
- PEAP without a certificate check :: This gives away passwords.
- WEP with a long key :: Broken in minutes.
= Certificates are distributed by the device management.
? Why is PEAP without a check of the server certificate dangerous?
- It is slower than all the others :: It is not noticeably slower.
- It needs WPA3 on all devices :: It also works with WPA2.
- Its certificates expire every day :: They last for months.
+ Strangers collect the logins
= The tunnel ends at the wrong party.
? An employee plugs their own router into the office socket. What is that?
- An evil twin :: It stands outside and uses your name.
- A mesh node :: It would belong to your system.
+ A rogue access point
- A controller :: It manages many access points.
= It opens the internal network to the outside.
? The RADIUS log says: `TLS Alert read: fatal: unknown CA`. What has happened?
- The server has rejected the password :: The password has not been sent yet.
+ The laptop does not trust the server
- The shared secret of the access point is wrong :: Then nothing like this would appear.
- The certificate of the laptop has expired :: Then the server itself would complain.
= “Alert read”: the alert came from the other side.
? The laptops check for “any public CA”, but not the name. Who can pretend to be your server?
- Nobody, a public CA checks everyone :: It only checks that someone owns their own name.
- Only a former employee with a password :: No password is needed for this.
- Only the operator of the public CA :: They would have no reason to.
+ Anyone with any public certificate
= They are free of charge. Only CA and name together help.

@lab guest-ssid

== challenge | Challenge: from one passphrase to individual logins | 11
@text
Company, 180 people. One SSID, WPA2, passphrase unchanged since 2018, known to all, including 60 former employees. Devices: 170 laptops (managed), 180 private phones, 25 label printers (WPA2-PSK only), 12 meeting-room displays (WPA2-PSK only), daily guests. RADIUS and device management exist.
@quiz
?sort Assign the devices to the future method.
+ 802.1X with certificates (EAP-TLS): Laptops
+ Individual keys, own VLAN: Label printers; Meeting-room displays
+ Guest network with isolation: Guests; Private phones
= Private phones need the Internet, not the internal network.
? In what order do you proceed?
+ Build the new one, move, switch the old one off
- Switch off the old network, then build the new one :: Until then, nobody can work.
- Change the old passphrase on Friday evening for all :: On Monday, 380 devices are offline.
- Everything together on one single weekend :: Nobody can move 380 devices in this time.
= Parallel operation with an end date.
? The laptops receive the profile by device management. What must it contain?
- Only the name of the network, nothing else :: Then the user has to decide.
- The shared passphrase from the old network :: The aim is to get rid of it.
- The setting “accept any certificate” :: This invites the evil twin.
+ CA and name of the RADIUS server
= And it decides automatically, without asking the user.
? One employee leaves. What do you do in the new world?
- Change the passphrase on 170 devices :: This was the old world.
+ Block the account
- Hide the name of the network :: They know it anyway.
- Nothing, the laptop has been returned :: The phone may still have the login.
= Or withdraw the certificate. One step instead of 170.
? How do you recognise when the old SSID can go?
- After exactly one day of parallel operation :: Some devices are on holiday.
- When the first complaint arrives :: It is the other way round.
+ When nobody has used it for weeks
- Never, you leave it on for safety :: It is the weakest point of all.
= Including a month-end. Contact stragglers, then switch off.

%% wifi-architecture | Wireless Architectures | One access point or a thousand.
== management-models | Autonomous, controller or cloud | 12
@goals
- Select an architecture for size and requirements
- Trace the path of client traffic
- Judge what a failure of the controller means
@terms
- Autonomous access point: configured individually
- WLC: Wireless LAN Controller, central management
- CAPWAP: tunnel between access point and controller, UDP 5246 (control) and 5247 (data)
- Local switching: traffic goes straight into the network at the access point
@theory
### Who thinks?
| | Autonomous | Controller | Cloud |
|---|---|---|---|
| Configuration | individually | central, own device | central, at the manufacturer |
| Sensible for | 1–5 | 20–thousands | many small sites |
| Roaming, channel plan | hardly coordinated | coordinated | coordinated |
| Without connection to the centre | continues to run | depends (see below) | continues to run, no changes |
| Costs | low | purchase + support | licence *per year and device* |
| Consider | effort grows with each device | redundancy needed | what happens when the licence ends? data protection |
### Which way does the data go?
**Central (tunnelled)**: the access point packs all client traffic into CAPWAP and sends it to the controller. It only enters the VLAN there.

- The access point needs just *one* VLAN on an access port.
- Client keeps its address when roaming throughout the building.
- Good for guests: they only appear in the DMZ.
- But: the detour. A client in the branch prints on the printer next to it: traffic goes to headquarters and back.

**Local**: the access point forwards directly into the VLAN. It then needs a **trunk** port. Short way, works without the controller. Roaming between areas with different VLANs is difficult.

Usual mixture: staff local, guests tunnelled. For branches always local.
### How does an access point find its controller?
By DHCP option 43, by the DNS name (`CISCO-CAPWAP-CONTROLLER.firm.test`), or broadcast in the same network. If the access point blinks and does nothing: does it have an address? Can it reach the controller? UDP 5246 and 5247 open? Is the time right (certificates!)?

CAPWAP costs about 60–70 bytes: watch the MTU across VPNs.
@example Printing via headquarters
In a branch with 12 people, Wi-Fi printing takes 40 seconds. The laptop and printer are next to each other. A traceroute shows: laptop → controller in headquarters (35 ms) → back to the branch. The SSID is centrally tunnelled. After switching to local forwarding: 2 seconds, and the VPN has 30 % less traffic. Only the guest network remains tunnelled.
@check
? 200 shops with two access points each, no IT staff on site. Which architecture?
- Autonomous, each one on its own :: 400 devices by hand.
- One controller for each shop :: 200 controllers for 400 access points.
+ Cloud-managed
- One cable to headquarters for each :: They are spread over the country.
= Plug in, and it fetches its configuration.
? With central forwarding, where does the client traffic enter the VLAN?
- At the access point’s switch port :: There it is still packed in CAPWAP.
+ At the controller
- At the client itself :: It knows nothing about VLANs.
- At the DNS server :: It only answers names.
= Before that it is in the CAPWAP tunnel.
? An access point with local forwarding serves three SSIDs in three VLANs. Which switch port does it need?
- An access port in VLAN 1 :: Then all three would be in one VLAN.
- Three cables, one each :: One is enough with tags.
- A console port :: It is only for configuring.
+ A trunk
= Plus a management VLAN.

== mesh-and-bridges | Mesh and wireless bridges | 11
@goals
- Estimate the loss per hop
- Distinguish mesh, repeater and bridge
- Decide when a cable is necessary
@terms
- Mesh: access points are connected to each other by radio
- Backhaul: connection of the access point to the network
- Repeater: repeats on the same channel
- Point-to-point bridge: fixed radio link between two buildings
@theory
### Each hop costs
A mesh access point receives a packet by radio and sends it on **by radio**. If both take place on the same channel, everything is on the air twice:

| Hops | Remaining throughput (same channel) |
|---|---|
| 0 (cable) | 100 % |
| 1 | ~ 50 % |
| 2 | ~ 33 % (or 25 %) |
| 3 | ~ 20 % |

With a **separate radio** for the backhaul (tri-band), the loss is considerably smaller, but the backhaul remains a radio link: shared and dependent on the weather, leaves and neighbours. Rule: at most two hops, and place the node where the *backhaul* is still good, not where the reception is already bad. A repeater in the dead spot repeats a dead spot.
### When which?
- **Cable**: whenever possible. Even an old telephone or coaxial cable can help (G.hn, MoCA).
- **Mesh**: listed buildings, events, homes, yards, temporary.
- **Bridge**: two buildings, line of sight, directional antennas, dedicated channel. Stable for years if planned with a reserve.
- **Powerline**: unpredictable; rather for emergencies.
### Pitfalls
- A mesh node *additionally* connected by cable can create a **loop**. Systems recognise this, but only if STP or their own protocol gets through.
- Bridges need VLANs: check whether the bridge forwards tagged frames.
- PoE cable outdoors: surge protection on both ends.
- Latency: 2–5 ms per hop, and much more under load.
@example Three repeaters in a row
A guest house extends its Wi-Fi with three cheap repeaters one after another. In the last room, phones show full bars and 4 Mbit/s of the 100 Mbit/s line. The bars show the reception of the *last repeater*. The owner lays one cable along the gutter to the second floor, with one access point there. 94 Mbit/s in every room, material cost 130 €.
@check
? Why does a repeater on the same channel halve the throughput?
+ It sends each packet again
- It halves the transmit power :: The power is not the reason.
- It compresses the data :: Then it would become faster.
- It uses half the frequency :: The channel stays the same.
= Receive, then send, on the same channel.
? Where do you place a mesh node?
- In the middle of the dead spot :: There it has no connection itself.
- Right next to the main access point :: Then nobody gains anything.
+ Where the backhaul is good
- In the cellar, protected from damage :: Concrete on all sides.
= Where the connection to the previous node is still good.
? Two buildings, 200 m, line of sight, permanent use. What do you choose if no cable is possible?
- Three repeaters in between :: Each one halves the speed.
- Powerline over the mains :: It ends at the meter at the latest.
- A stronger access point indoors :: The walls stay, and the other side does not reach back.
+ A directional radio bridge
= Its own channel, high gain, reserve.

@lab new-wing

== challenge | Challenge: a building without cables | 10
@text
A farm wants to connect a shop building: 140 m from the main house (fibre 250 Mbit/s there), clear line of sight, public path in between, excavation €9,000. In the shop: 1 till (critical), 2 cameras (6 Mbit/s each), guest Wi-Fi, card terminal.
@quiz
? Which connection do you recommend?
+ A radio bridge with directional antennas
- A repeater in the shop building :: At 140 m it hears nothing.
- Mesh with three nodes along the path :: They would need power and halve the speed.
- A Wi-Fi stick plugged into the till :: The antenna is tiny.
= 5 or 60 GHz, behind it an access point by cable. Backhaul and client radio stay separate.
?input What data rate do the cameras need permanently (Mbit/s)?
+ 12
= 2 × 6, a small part of the bridge.
? How do you separate the till and guests?
- By two bridges on the same channel :: They would disturb each other.
- By different passwords in one network :: Inside they would meet again.
+ By VLANs across the bridge
- Not at all, the shop is small :: Guests and card payments in one network are not permitted.
= The bridge must transmit tags.
? How do you protect the till against a failure of the bridge?
- A second passphrase for the till :: It does not help without a link.
+ A mobile router as backup
- A longer cable to the bridge :: It fails together with the bridge.
- More transmit power on both sides :: A broken device stays broken.
= And a card terminal with an offline function. The backup takes a completely different path.
? The bridge would work at −48 dBm; −70 is the lower limit for the desired rate. How do you rate this?
+ Good: 22 dB of reserve
- Too little reserve for rain :: 15 to 20 dB are recommended.
- Too loud, it will be damaged :: Damage only threatens close to 0 dBm.
- Irrelevant, only the speed counts :: The speed depends on it.
= 15 to 20 dB are recommended.

%% wifi-design | Site Surveys and Design | Measure, then mount.
== coverage-capacity | Coverage and capacity | 13
@goals
- Distinguish coverage from capacity planning
- Calculate the number of access points for a room
- Set target values for signal and overlap
@terms
- Coverage: signal everywhere strong enough
- Capacity: enough airtime for all devices
- Concurrent share: proportion of devices active at the same time
@theory
### Two different questions
**Coverage**: is it strong enough everywhere? Decisive in warehouses and hotels. **Capacity**: is there enough *time* for everyone? Decisive in lecture halls, trade fairs, canteens. One access point can *cover* a hall with 500 seats effortlessly, and yet nothing would work.
### Target values
| Use | Signal | SNR | Second access point |
|---|---|---|---|
| Web, mail | −70 dBm | 20 dB | – |
| Voice, video | **−67 dBm** | **25 dB** | −70 to −75 |
| Location | −67 | 25 | *three* at −72 |
| High density | −60 | 30 | – |

Always measure with the **weakest** important device. A phone receives 5–8 dB less than a good laptop.
### Calculating capacity
Lecture hall: 200 seats, 1.5 devices each = 300 devices. Active at the same time: 40 % = 120. Requirement: 2 Mbit/s each.

```
Demand:      120 × 2 = 240 Mbit/s
Per radio:   20 MHz, average phone, real ≈ 60–80 Mbit/s
Needed:      240 / 70 = 3.4 → 4 radios
Check:       300 associated devices / 4 = 75 per radio: OK (recommended < 100)
```

Four access points at 5 GHz on four *different* channels in **one** room. With the same channel, the second one brings nothing. That is the point: capacity comes from **channels**, not from devices.

Also important: the *uplink*. 240 Mbit/s need an internet connection that can bear it, plus a DHCP pool for 300 devices.
@example One per room, or one every 15 metres?
A hotel planner puts an access point in the corridor every 15 m. Guests complain. Between corridor and room: a fire door, a bathroom with tiles and a mirror, 25 dB. In the corridor, on the other hand, five access points hear each other at −45 dBm. New plan: small ones *in* every second room, power reduced. More devices, but each serves two rooms and does not hear its neighbours.
@check
? A lecture hall has strong signal everywhere, but nothing loads during lectures. What is missing?
- Coverage :: The signal is strong.
- A longer SSID :: The name has no effect.
- More transmit power :: The air is full, not quiet.
+ Capacity
= More radios on different channels: the time on the channel is used up.
?input 150 active devices with 3 Mbit/s each, 75 Mbit/s per radio. How many radios do you need?
+ 6
= 450 / 75.
? What is the target signal for voice?
- −85 dBm :: There, hardly a page loads.
+ −67 dBm
- −20 dBm :: You only measure this next to the antenna.
- −75 dBm :: Enough for the second access point.
= With an SNR of 25 dB and a second access point.

== surveys-environments | Surveys and special environments | 12
@goals
- Read a heat map critically
- Distinguish predictive, passive and active surveys
- Adapt designs to special environments
@terms
- Predictive survey: calculation with a floor plan and wall data
- Passive survey: walking and listening
- Active survey: being connected and measuring throughput and roaming
- Heat map: colour representation of the signal strength
@theory
### Three kinds, one after another
1. **Predictive**: import the floor plan, draw walls with losses, place access points on the screen. Quick and cheap, as good as the data on the walls.
2. **AP on a stick**: set up a real access point on a tripod and measure a few critical points. Verifies the assumptions about walls.
3. **Validation** after installation: walk through everything, passively (signal, noise, channels) and actively (throughput, roaming, calls).

Omitting step 3 means: the users carry it out.
### Reading a heat map
Colours deceive. Ask:

- *Which value* is displayed? Signal, SNR, number of access points, channel overlap?
- What does green mean: −65 or −75? The scale is freely selectable.
- With which device was it measured? With what offset?
- Was the building *empty*? People attenuate.
- Does it apply to 5 GHz? 2.4 GHz always looks nicer.

“Green everywhere” with a scale up to −80 is no proof.

::floorplan place=corridor power=14 channels=five wall=25 view=best | The corridor is green. Look at the rooms, and then find the cheapest repair.
### Special environments
| Environment | Special feature | Approach |
|---|---|---|
| Warehouse | shelves change with stock | directional antennas along aisles, measure *full* |
| Hospital | lead walls, life-critical, disinfection | high overlap, 802.11r, extra bands for medical technology |
| Hotel | bathrooms, fire doors | in the rooms |
| Stadium | extreme density | under the seats, directional antennas, 20 MHz, lowest power |
| Production | metal, motors, explosion protection | measure spectrum, special housings |
| School | everyone starts at the same second | one per classroom, 20/40 MHz |
| Listed building | thick walls, no drilling | mesh, existing shafts, agreement with the authority |
@example Measured in an empty warehouse
A new warehouse is surveyed in May, before the shelves are filled. All green. In September, 4,000 pallets of mineral water are in it, and scanners lose their connection in 9 of 14 aisles. Water absorbs. The second measurement led to directional antennas in the aisles. The first one was right, but for a warehouse that no longer exists.
@check
? A heat map is green everywhere. What do you ask first?
- Which printer was used :: The colour of the ink is not the question.
- How many colours there are :: What matters is what they stand for.
+ What green means
- Who paid for it :: Interesting, but not for the calls.
= Which value and which scale are shown? Green can mean −80 dBm.
? What distinguishes an active from a passive survey?
+ The device is connected
- It takes place outdoors :: Both can take place anywhere.
- It only uses software :: That is the predictive one.
- It is done by the users :: Only if you leave out the validation.
= It measures throughput and roaming. The passive one only listens.
? When should a warehouse be measured?
- Before the shelves are installed :: Then it is a different building.
- At night with the light off :: Light plays no part.
- Never, a calculation is enough :: Nobody knows the goods in advance.
+ When it is full
= Goods change the propagation.
? A map shows the strongest access point, and all is green. Calls still drop when walking. Which second map do you ask for?
- The same map, but with a finer scale :: It would still only show one access point.
- The map of the power sockets in the walls :: This helps with mounting, not with calls.
+ The one of the second strongest
- The one of the floor above, for comparison :: The caller is walking on this floor.
= Roaming needs two access points at the same place.

== challenge | Challenge: an auditorium for 300 | 12
@text
Auditorium: 300 seats, 25 × 20 m, ceiling 9 m. Events: every person brings 1.4 devices on average; 50 % active simultaneously; 1.5 Mbit/s each. Real throughput per 20-MHz radio in this environment: 60 Mbit/s. Available: 5 GHz channels 36–64 and 100–116 (20 MHz). The internet line has 200 Mbit/s. The guest network is a /24.
@quiz
?input How many devices are expected?
+ 420
= 300 × 1.4.
?input How much throughput is needed in Mbit/s?
+ 315
= 210 × 1.5.
?input How many radios are needed at least?
+ 6
= 315 / 60 = 5.25.
? How are the access points operated?
- All on one channel with maximum power :: Then six have the capacity of one.
+ Six channels of 20 MHz, low power
- With 80 MHz for more speed for each one :: There would only be two or three of these.
- Only at 2.4 GHz because of the better reach :: Three channels for 420 devices.
= With directional antennas downwards. Capacity by separate channels.
? Which other two components do not suffice?
- The number of channels and the ceiling :: Twelve channels are available.
- Electricity and light :: Nothing is said against them.
+ Internet line and address pool
- DNS server and time server :: They easily manage 420 devices.
= 200 < 315 Mbit/s and 254 < 420 addresses. Wi-Fi is only the first link in the chain.
? How long should the lease be for the guest network?
- 8 days with a /24 :: After the first event, the pool is empty.
- Unlimited with a /23 :: Then addresses never return.
- 10 seconds with a /24 :: Then there are only renewals.
+ 1–2 hours with a /23
= A /23 provides 510 addresses.

%% wifi-troubleshooting | Wireless Troubleshooting | Invisible faults made visible.
== isolate | Client, air or wire? | 12
@goals
- Isolate the segment responsible in a few tests
- Ask the right questions
- Interpret client statistics
@terms
- Retry rate: proportion of repeated frames
- Client statistics: signal, SNR, rate, retries per client
@theory
### “Wi-Fi is bad”
The word Wi-Fi is used by users for *everything* between the screen and the Internet. Ask first:

1. **Who?** One device, all in one place, all?
2. **Where?** One spot, one floor, everywhere?
3. **When?** Always, at certain times, when moving?
4. **What?** Everything or one application?

| Pattern | Look at |
|---|---|
| One device, everywhere | client: driver, saved profile |
| All devices, one place | coverage, interference, *that* access point |
| Everyone, at peak times | capacity, internet line, DHCP pool |
| Only when walking | roaming |
| Everyone, everywhere, suddenly | wire: DHCP, RADIUS, controller, uplink |
### Two tests that separate a lot
- **Cable to the same switch**: is it bad there too? → not Wi-Fi.
- **ping to the gateway** over Wi-Fi: 1–5 ms even → air OK, continue behind it. 3 to 400 ms jumping, loss → air.
### Reading client statistics
```
Client      AP     Ch  RSSI  SNR  Rate Tx/Rx     Retries  Data
LAP-14      AP3    44  -58    34  780/702         4 %     normal
PHONE-02    AP3    44  -79    13   26/6           38 %    → too far away
TAB-07      AP1     6  -51    11   58/13          41 %    → good signal, bad SNR: interference
SCAN-3      AP2   100  -62    30  300/6            6 %    → sends slowly: old, or power saving
```

- Retries up to 10 % normal, above 20 % a problem.
- **RSSI bad, SNR bad** → distance.
- **RSSI good, SNR bad** → interference.
- **Both good, many retries** → hidden node, full channel.
- **Everything good, slow anyway** → not the air.
### Three views side by side
Client, controller and air each see only part of the truth. Put their statements for the *same minute* next to each other:

| Case | Client says | Controller says | The air shows |
|---|---|---|---|
| Sticky client | “connected”, −76 dBm, slow | connected to AP1 for 40 minutes | many repetitions, low rate, AP2 loud next to it |
| Hidden nodes | good signal, jerky | retries 40 % on one access point | repetitions only while both are sending |
| DFS change | short interruption | `radar detected, channel 116 → 36` | announcement of a channel change, then silence on 116 |
| Certificate | “cannot connect” | rejected by RADIUS | association OK, then EAP breaks off |

Order of effort: first ask the client (free), then the controller (one click), and only then record the air (a card with monitor mode, on the right channel, close to the client). Whoever starts with the last one collects gigabytes without a question.

On the laptop, two commands are sufficient for the first column: `netsh wlan show interfaces` for now, `netsh wlan show wlanreport` for the past three days. On Linux: `iw dev wlan0 link` and `iw dev wlan0 station dump`.
@example The adapter that was to blame
One laptop out of 40 is slow, everywhere. RSSI and SNR are good, rate 6 to 54. Another laptop at the same desk: 780. A look at the driver: from 2017. After the update: 780. The user had complained for four months, and two access points had been replaced in the meantime. The question “only you, or your neighbour too?” costs ten seconds.
@check
? RSSI −50 dBm, SNR 11 dB. What do you suspect?
+ Interference
- Distance :: Then the RSSI would be poor as well.
- Wrong passphrase :: This does not change the SNR.
- Full DHCP pool :: This is not a question of radio.
= Strong signal, but loud surroundings.
? ping to the gateway over Wi-Fi: constantly 2 ms, no loss. Pages load slowly. Where do you continue?
- With the channel plan :: The air is fine.
- With the antennas :: 2 ms and no loss speak against it.
+ Behind the gateway
- With the driver :: Then the ping would be jumping.
= Line, DNS, server.
? One device has problems everywhere, all others none. Where do you look?
- At the controller :: It treats everyone the same.
+ At the device
- At the internet line :: Everyone shares it.
- At the RADIUS server :: The others log in there too.
= Driver, profile, settings. The pattern points to the client.
? The controller reports “rejected by RADIUS”, the air shows a successful association. Where is the cause?
- In the distance to the access point :: Then the association would already be shaky.
+ In the login: account or certificate
- In the channel, which is overcrowded :: This causes slowness, not a rejection.
- In the DHCP pool of this VLAN :: It is only needed after the login.
= Radio fine, login not. Continue in the RADIUS log.
? Repetitions reach 40 %, but only while two certain laptops are both sending. What is this?
- A channel change because of radar :: This interrupts everyone once.
- A sticky client on a distant access point :: It repeats even when it is alone.
- A wrong certificate on one of the two :: Then it would not be connected.
+ Two hidden nodes
= They do not hear each other, so they talk at the same time.

== spectrum | Spectrum analysis and interference | 11
@goals
- Recognise typical sources of interference by their pattern
- Distinguish Wi-Fi from non-Wi-Fi interference
- Track down a source
@terms
- Spectrum analyser: shows energy by frequency, regardless of the protocol
- Duty cycle: proportion of time in which a source transmits
- Non-Wi-Fi interference: energy that no Wi-Fi card displays as a network
@theory
### What a Wi-Fi scanner does not see
An app shows *networks*: names, channels, strength. A video camera, a microwave or a defective power supply does not appear there. The scanner says “channel 11 is free”, and nothing works on it. A **spectrum analyser** shows every kind of energy. Many company access points have one built in.
::spectrum on=neighbour,camera view=wifi | Which channel does the app recommend? Then change to the analyser.
### Fingerprints
| Source | Band | Pattern |
|---|---|---|
| Microwave oven | 2.4, mostly channels 6–11 | broad, pulsating at 50/60 Hz, at midday |
| Bluetooth | 2.4 | hops over all channels, narrow, usually harmless |
| Analogue camera, baby monitor | 2.4 or 5.8 | narrow, **100 % of the time**: fatal |
| Radio headset, DECT (USA) | 1.9/2.4 | hopping |
| ZigBee | 2.4 | narrow, short pulses |
| USB 3 cable or hub | 2.4 | noise directly at the laptop |
| Motion detector, radar | 5 | short pulses |
| Neighbouring Wi-Fi | all | typical shape 20/40/80 MHz: visible in the scanner |

Duty cycle is decisive: a microwave with 50 % halves the throughput, a camera with 100 % stops everything: CSMA waits politely until the channel is free, i.e. for ever.
### Hunting
1. When does it occur? Look for a match with habits (12:15 → canteen).
2. Directional antenna or simply the body as a shield: turn round and watch the level.
3. The signal grows by 6 dB each time the distance is halved. Follow it.
4. Switch it off, and measure *whether it was the cause*.
5. Not removable? Change channel or band. 5 and 6 GHz know hardly any of these sources.
@example Lunch break
In the open-plan office next to the tea kitchen, Wi-Fi headsets crackle between 12:00 and 12:45. Spectrum: broad pulses around 2,450 MHz, 50 % duty cycle. The microwave is 15 years old, its door seal defective. New microwave: 80 €. Two weeks before, an offer for a new Wi-Fi for 9,000 € had been obtained. The headsets now also run at 5 GHz.
@check
? A scanner app shows channel 11 as free, but nobody can work there. What do you use?
- Another scanner app :: It has the same kind of receiver.
- A cable tester :: The cable is not the problem.
- An SNMP query :: The device does not know the source either.
+ A spectrum analyser
= The source is not a Wi-Fi network.
? Which source is the worst?
- A Bluetooth mouse :: It hops out of the way.
+ An analogue camera
- A ZigBee sensor :: A few short pulses.
- A microwave for two minutes a day :: Annoying, but short.
= 100 % duty cycle.
? Disturbances only between 12:00 and 13:00 at 2.4 GHz. What is your first thought?
+ A microwave oven
- A radar on the same channel :: Radar is at 5 GHz.
- The DHCP lease of the devices :: It does not run out for all at noon.
- Sunspots during midday :: They do not disturb at this distance.
= Time and band fit.
@practice App against analyser | spectrum on=neighbour,camera view=wifi
A neighbour is on channel 1, an old camera hangs near channel 11.
? The app shows 0 % for channel 11. What does a laptop get there?
- The full speed, as nobody is there :: Somebody is there, just not with Wi-Fi.
- About half of the airtime :: The camera transmits without a pause.
+ Nothing at all
- More than on channel 6 :: Channel 6 is free in this situation.
= It waits for a pause that never comes.
?input Switch on the microwave oven as well. Which channel is now the best one?
+ 6
= 35 % occupied there, 45 % on channel 1. Neither is good: change to 5 GHz.
? All four sources are switched on. What is the lasting solution?
- More transmit power for all devices :: The camera does not listen to anyone.
+ Remove the camera, move to 5 GHz
- Change the channel every hour by script :: Two of the sources are on all or several channels.
- A new name for the wireless network :: The name does not change the air.
= Eliminate the worst source, avoid the others.

== challenge | Challenge: four complaints, all “Wi-Fi” | 26
@lab wifi-four

%% other-wireless | Other Wireless | When Wi-Fi is the wrong tool.
== short-range | Bluetooth, Zigbee and Thread | 13
@goals
- Say when Bluetooth, Zigbee or Thread suits better than Wi-Fi
- Choose channels so that the sensors do not stand under the Wi-Fi
- Connect a sensor network to the rest safely
@terms
- Frequency hopping: constantly changing channel following a pattern
- 802.15.4: radio standard under Zigbee and Thread, 250 kbit/s
- Border router: connects a Thread network with the IP network
- Pairing: exchange of keys at the first meeting
@theory
### Why not simply Wi-Fi everywhere?
A door sensor says “open” or “closed” five times a day: a few bytes. With Wi-Fi, it would have to join, negotiate keys, get an address and listen for beacons. A coin cell would be empty after weeks. Other radio technologies leave out everything that a sensor does not need:

| | Wi-Fi | Bluetooth LE | Zigbee / Thread |
|---|---|---|---|
| Data rate | hundreds of Mbit/s | 1–2 Mbit/s | 0.25 Mbit/s |
| Reach indoors | 15–30 m | 10 m | 10–20 m, further by mesh |
| Battery | hours to days | months | years |
| Arrangement | access point and clients | pairs, or a beacon to everyone | mesh: lamps and sockets pass on |
| Typical | laptops, cameras | headsets, locks, tracking | lamps, heating, sensors |

**Zigbee** has its own addresses and needs a translating gateway. **Thread** uses the same radio, but carries **IPv6**: each lamp has an address, and the border router only forwards. *Matter* is the common language above it, which runs over Thread, Wi-Fi and Ethernet.
### All of them at 2.4 GHz
Bluetooth, Zigbee, Thread and Wi-Fi share the same narrow band, each with its own trick:

- **Bluetooth** hops up to 1,600 times per second and leaves out occupied channels. Its three channels for finding each other lie exactly in the gaps between the Wi-Fi channels 1, 6 and 11.
- **Zigbee and Thread** stay on one channel (11 to 26). It is as weak as a whisper next to a Wi-Fi access point. Channels **15, 20, 25 and 26** lie between or above the Wi-Fi channels 1, 6 and 11.

Be careful, the numbers mean different things: Zigbee channel 11 lies under Wi-Fi channel 1.

Rules for a building: Wi-Fi at 2.4 GHz only on 1, 6 and 11 with 20 MHz; the sensor network on 25 if the devices support it; gateway at least one metre away from access points; everything that can use 5 GHz belongs there.
### Small devices, large door
The radio link of these technologies is encrypted. The weak points lie elsewhere:

- **Pairing.** In the moment of introduction, the keys are exchanged. Do this where nobody is listening, and do not leave the gateway open for new devices.
- **The gateway.** It stands with one leg in the sensor network and with the other in yours. It belongs in its own VLAN with access only to what it needs.
- **Updates.** A lamp lives for ten years, its manufacturer perhaps not. Before buying, ask for how long there will be updates, and whether it works without a cloud.
@example The lamps that fell asleep at nine
In an office, 80 Zigbee lamps react perfectly until nine in the morning, then only after several seconds. At nine the staff arrive with 150 phones and laptops. The lamps are on channel 18, in the middle of Wi-Fi channel 6, and the gateway lies on top of an access point. Moved to channel 25 and two metres to the side: the delay has gone. Nobody had thought of the Wi-Fi, since the lamps “are not in it”.
@check
? A temperature sensor is to run for five years on one battery and sends ten bytes every ten minutes. What fits?
- Wi-Fi 7, as it is the most modern one :: Joining and listening empty the battery.
- A mobile network card with a data plan :: Expensive, and it needs more power.
+ Zigbee or Thread
- Classic Bluetooth, as with headphones :: It is made for a continuous stream.
= Little data, long sleep, no joining each time.
? Wi-Fi uses channels 1, 6 and 11. Where does the Zigbee network go?
- On channel 11, which is the same as Wi-Fi 11 :: The numbers do not match. It lies under Wi-Fi 1.
+ On channel 25
- On channel 18, in the middle of the band :: It lies under Wi-Fi 6.
- On all of them, by hopping like Bluetooth :: Zigbee stays on one channel.
= Above the upper edge of Wi-Fi 11.
? What is the difference between Thread and Zigbee, although both use the same radio?
- Thread reaches through thicker walls :: The physics is the same.
- Thread is not encrypted, Zigbee is :: Both are.
- Thread only works with mains power :: Battery sensors are its main purpose.
+ Thread devices speak IPv6
= The border router forwards, it does not have to translate.

== long-range | LoRaWAN, 4G and 5G | 14
@goals
- Calculate how often a LoRaWAN sensor may transmit
- Judge 4G and 5G as an internet line
- Read the signal values of a mobile router
@terms
- LoRaWAN: network for small messages over kilometres
- Duty cycle: share of the time that a device may transmit
- RSRP / SINR: strength and quality of the mobile signal
- APN: entry point into the operator’s network that the SIM uses
@theory
### LoRaWAN: far, slow, frugal
Water meters in cellars, soil moisture in a field, full bins in a town: small messages, no power supply, kilometres in between. LoRa stretches every bit over a long time and is still understood when it lies *below* the noise. Reach: 2–5 km in town, 10 km and more in open country, from a coin-sized device with 14 dBm.

The price is time. The **spreading factor** decides: SF7 is fast, SF12 about 25 times slower but audible furthest away. In Europe, each device may only occupy most channels for **1 %** of the time.

::loraair sf=7 data=20 | Change to SF12. How many readings per hour remain?

The gateways only pass on. A *network server* removes duplicates, since several gateways hear the same message, and checks the key. Commands to the sensor usually have to wait until it reports itself the next time. So this is not suitable for an emergency stop button.
### 4G and 5G as an access line
Where no fibre arrives, or as a second way for emergencies, a mobile router takes over. Three things distinguish it from a cable:

- **Shared cell.** In the evening, the whole village shares the mast. Measure at 8 p.m., not at 10 a.m.
- **No public IPv4 address.** You are behind the operator’s NAT (CGNAT). Nobody can reach you from outside. Ways out: IPv6, a VPN that is set up from the inside, or a tariff with its own APN and a fixed address.
- **Fluctuating values.** Latency 30–50 ms with 4G, 10–25 ms with 5G, but with outliers.

| Value | Good | Usable | Bad |
|---|---|---|---|
| RSRP (strength) | above −85 dBm | −85 to −105 | below −110 |
| SINR (quality) | above 15 dB | 3 to 15 | below 0 |

RSRP −100 is normal here and no catastrophe as in Wi-Fi: it measures only a narrow slice of the signal. SINR decides about the speed. The most effective improvement is a directional antenna outdoors, with **two** cables for two polarisations.
### A mobile network of your own
In some countries, companies can obtain their own frequencies and operate a **private 5G network**: a harbour, a mine, a large factory. Advantages over Wi-Fi: a few masts for a square kilometre, no gap when changing the cell (the network decides, not the device), login by SIM card, guaranteed sending times. Disadvantages: expensive, own expertise, few cheap devices. In an office, Wi-Fi remains the better choice.
@example The backup that nobody could reach
A shop has a 4G router as backup. During a failure of the fibre line, the tills continue to work, just as planned. But head office can no longer reach the cameras, and the VPN from there to the shop stays dead. Reason: CGNAT. The tunnel used to be set up from *headquarters* to the shop’s public address, which does not exist on 4G. Since then, the shop sets up the tunnel to headquarters, over both lines. The test takes place on the first Monday of every month by pulling the plug.
@check
? A LoRaWAN sensor at the edge of the area uses SF12. What does this change?
- Its messages can be much longer :: On the contrary, the limit is lower.
- It gets a channel for itself :: The band remains shared.
- It no longer needs a battery :: It needs more energy per message.
+ It may send far less often
= Longer on the air, so the 1 % is used up sooner.
? A mobile router shows RSRP −98 dBm and SINR 19 dB. How do you judge this?
- Useless, as −98 would be dead in Wi-Fi :: RSRP is measured differently.
+ Good: little noise
- Too strong, the router will be damaged :: This is far away from that.
- Undecidable without the name of the operator :: The values are comparable.
= Quality decides about the speed, and it is very good.
? Why can head office not reach a camera behind a 4G router?
+ The router has no public address
- Cameras are not permitted in mobile networks :: The network does not know what is connected.
- The latency of 40 ms is too high for it :: A picture works even with 200 ms.
- The SIM card can only send, not receive :: Web pages do arrive.
= CGNAT. Set up the connection from the inside.
@practice Count the messages | loraair sf=7 data=20
Set the figure to each situation.
?input SF12 and 20 bytes. How many messages per hour are possible at most?
+ 19
= 1.8 seconds on the air for 20 bytes.
? The customer wants a reading every minute with 20 bytes. Up to which spreading factor does this work?
- SF12, if the battery is large enough :: The limit is the law, not the battery.
- SF11, with 36 messages per hour :: 60 are needed.
+ SF10, with 79 per hour
- SF7 only, all others are too slow :: SF8 and SF9 work too.
= 79 is more than 60. At SF11 it is over.
? What do you suggest to the customer at the edge, where only SF12 gets through?
- Ignoring the limit of one per cent at night :: It applies at all times, and for everyone.
+ A closer gateway or fewer readings
- Sending each reading twice for safety :: This halves the number again.
- Attaching pictures instead of numbers :: 20 bytes already take 1.8 seconds.
= Or the sensor collects ten readings and sends them together.

== challenge | Challenge: one technology for each task | 12
@text
A winery in the hills: a main building with fibre, a tasting room 90 m away with a clear view, and 40 hectares of vineyards up to 4 km away. Wishes of the owner: (1) 60 soil sensors in the vineyards, a few bytes every 30 minutes, batteries for years. (2) Wi-Fi for guests in the tasting room. (3) 25 lamps and 12 temperature sensors in the cellar. (4) Payment terminal and till that continue to work when the fibre fails. (5) Headphones for the audio guide, one per guest.
@quiz
?sort Assign each task to a technology.
+ LoRaWAN: 60 soil sensors in the vineyards
+ Zigbee or Thread: Lamps and sensors in the cellar
+ Bluetooth: Headphones of the audio guide
+ 4G or 5G: Second way for till and terminal
= Distance, amount of data and battery decide, not fashion.
? How does the tasting room get its connection?
- Three repeaters along the path :: Each hop halves the speed.
- LoRaWAN, since it reaches for kilometres :: It manages a few hundred bits per second.
+ By a directional radio bridge
- By a stronger router in the main building :: The phones of the guests do not reach back.
= 90 m with a clear view, behind it an ordinary access point.
? The cellar has Wi-Fi on channels 1, 6 and 11. Which channel does the lamp network get?
- 11, to keep everything uniform :: In Zigbee counting, this is under Wi-Fi channel 1.
+ 25
- 17, in the middle of the band :: This is under Wi-Fi channel 6.
- 36, as it is free of radar :: That is a Wi-Fi channel at 5 GHz.
= Above the edge of Wi-Fi channel 11.
? The till uses 4G during a failure. Which connection will not work as before?
- Payments to the bank over the Internet :: They are set up from the inside.
- Names such as bank.example.test :: The router uses the DNS of the operator.
- The time of day on the till display :: NTP works from the inside outwards.
+ Access from outside to the till
= CGNAT lets nobody in who was not called.
? After a year, 5 of the 60 soil sensors, all in the same valley, report only rarely. What do you check first?
+ Their spreading factor and signal
- The passphrase of the guest Wi-Fi :: The sensors do not use it.
- The channel plan of the access points :: They transmit in a completely different band.
- The batteries of all the other 55 sensors :: They do work.
= Same place, same cause: the hill is in the way. A second gateway helps.

%% exam | Wireless Networking: final assessment
? A transmitter radiates 23 dBm. How many milliwatts are that?
- 23 mW :: dBm is not a number of milliwatts.
- 100 mW :: That is 20 dBm.
+ 200 mW
- 2,300 mW :: That would be about 34 dBm.
= 10 + 10 + 3 dB = 10 × 10 × 2.
? Signal −64 dBm, noise −90 dBm. What is the SNR?
- 154 dB :: This is the sum.
- −26 dB :: The signal is above the noise.
- 64 dB :: The noise is missing.
+ 26 dB
= The difference.
? What does doubling the channel width from 40 to 80 MHz mean?
+ More speed, but fewer channels
- Only advantages for all the devices :: The neighbours share fewer channels.
- Greater reach of the access point :: It becomes smaller.
- Fewer clients can join the network :: The number does not depend on it.
= And 3 dB less SNR. It is a trade-off.
? Which material attenuates 5 GHz the most?
- Plasterboard :: 3 to 5 dB.
+ Coated glass
- Plain glass :: 2 to 4 dB.
- A wooden door :: 4 to 6 dB.
= Metal coating.
? Two access points at 2.4 GHz are within hearing distance. Which pair is best?
- 1 and 3 :: Two apart.
- 6 and 8 :: Two apart.
+ 1 and 6
- 9 and 11 :: Two apart.
= At least five channels apart.
? Which statement about roaming is true?
- The controller moves the client over :: It can only recommend.
- Roaming needs different SSIDs :: On the contrary, the same one.
- It only works with WPA3 :: It has always existed.
+ The client decides
= The network can support and recommend.
? A dense office with 16 access points. Which width at 5 GHz?
+ 20 or 40 MHz
- 160 MHz :: Two channels for 16 devices.
- 80 MHz :: Four channels for 16 devices.
- 320 MHz :: Does not exist at 5 GHz.
= Reuse of channels.
? One slow client joins three fast ones. Without airtime fairness, …
- only the slow one is slow :: The others wait for its turns.
+ everybody becomes slow
- the fast ones become faster :: They get less time.
- nothing changes at all :: Its turn lasts many times longer.
= Equal turns, unequal time.
? Two clients do not hear each other but transmit to the same access point. What is this called?
- Sticky client :: It concerns roaming.
- Evil twin :: It is a forged access point.
+ Hidden node
- DFS event :: It concerns radar.
= Collisions at the access point.
? What is the main advantage of SAE (WPA3) over WPA2-PSK?
- Higher speed on all channels :: The speed is the same.
- No passphrase necessary :: That is OWE.
- A hidden network name :: It is as visible as before.
+ No offline guessing
= Every attempt needs the access point.
? Which login is recommended for 500 managed laptops?
+ EAP-TLS
- A shared passphrase :: 500 people know it.
- A MAC filter :: Addresses can be copied.
- Open with a portal :: Nothing is encrypted.
= Individual, nothing to phish.
? An access point leaves channel 116 suddenly. What is probable?
- The lease has expired :: Its address has nothing to do with this.
+ Radar was detected
- The SSID is too long :: 32 bytes are permitted on every channel.
- A client requested it :: Clients cannot do this.
= DFS.
? What does a repeater on the same channel cost?
- Nothing :: Everything is on the air twice.
- About 5 % :: It is far more.
+ Half the speed
- Only some range :: It even increases the range.
= Everything is on the air twice.
? 240 active devices with 2 Mbit/s each, 80 Mbit/s per radio. How many radios?
- 3 :: This would be 160 Mbit/s each.
- 12 :: Twice as many as needed.
- 2 :: This would be 240 Mbit/s each.
+ 6
= 480 / 80, on different channels.
? A client is connected with a very good signal and has the address 169.254.8.8. Where is the fault?
- In the channel plan :: The radio part is fine.
- In the passphrase :: Then it would not be connected.
+ Behind the access point
- In the antenna :: The signal is very good.
= DHCP or VLAN.
? One of two rooftop antennas has been mounted turned by 90 degrees. What is the consequence?
- The frequency shifts by a few megahertz :: The transmitter determines it, not the position.
- The link works, but only in one direction :: Both directions suffer equally.
+ Around 20 dB are missing
- The encryption can no longer be negotiated :: It does not depend on the antennas.
= Wrong polarisation.
? Which frames does the receiver not confirm with an ACK?
- Frames that are longer than 1,000 bytes :: The length plays no part.
+ Broadcast and multicast
- Encrypted data frames to a single client :: Each one of them is confirmed.
- Association requests of new clients :: These are confirmed too.
= Nobody would know who should answer.
? A network with 6 GHz does not appear on any laptop with Windows 10. Why?
- The passphrase contains special characters :: It is only needed when joining.
- 6 GHz only works outside of buildings :: On the contrary, mostly inside.
- The laptops are too far from the router :: Then at least those nearby would see it.
+ This system cannot use the band
= Windows 11, a suitable card and WPA3 are required.
? The RADIUS server reports “Alert read: fatal: unknown CA”. Who has broken off the login?
+ The laptop
- The RADIUS server itself :: It is reading the alert, not writing it.
- The access point on the ceiling :: It only passes on.
- The certification authority :: It is not asked during a login.
= It does not know the CA that has signed the server’s certificate.
? 60 sensors up to 4 km away, a few bytes every half hour, batteries for years. Which technology?
- Wi-Fi with directional antennas :: Joining costs too much energy.
- Bluetooth with a stronger battery :: It reaches about ten metres.
+ LoRaWAN
- Zigbee as a mesh of sensors :: The gaps between them are too large.
= Far, slow, frugal.
