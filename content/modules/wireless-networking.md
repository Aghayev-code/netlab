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
+ It concentrates the power in one direction
- It creates additional energy
- It lowers the frequency
- It encrypts the signal
= Gain through bundling.
? The signal becomes 10 dB weaker. What remains?
+ A tenth of the power
- Half
- 90 %
- A hundredth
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
+ It falls by about 3 dB
- It increases by 3 dB
- It does not change
- It halves in dB
= Double the noise.
? A phone shows full bars, but everything is slow. What do the bars not say?
+ How high the noise is and how busy the channel is
- How strong the signal is
- That the radio is switched on
- That an access point is in range
= Signal alone is only half the truth.
@practice Calculate a budget | link band=5 d=15 env=office walls=brick:1 width=20
Work with the calculator.
? What received signal results?
+ About −70 dBm
- About −50 dBm
- About −90 dBm
- About −30 dBm
= −69.5 dBm.
? You replace the brick wall by one of concrete. How does the signal change?
+ It becomes 10 dB weaker
- It becomes 3 dB weaker
- It does not change
- It becomes 20 dB stronger
= 20 instead of 10 dB.
? Set the width to 80 MHz with the brick wall. What does the SNR become?
+ About 18 dB
- About 24 dB
- About 30 dB
- About 6 dB
= Six decibels less, although the signal remains the same.

== challenge | Challenge: a link across the courtyard | 12
@text
Two buildings, 80 m apart, line of sight, 5 GHz, 20 MHz width. Use the calculator (surroundings: outdoors). First variant: access point with 20 dBm and 3 dBi in building A behind a window with **coated insulating glass**, laptop (0 dBi) in the open in front of building B. Second variant: outdoor devices with 20 dBm and 14 dBi antennas on both roofs.
@tool link band=5 d=80 env=free tx=20 gtx=3 grx=0 walls=coated:1
@quiz
? Which signal results in the first variant?
+ About −88 dBm
- About −62 dBm
- About −50 dBm
- About −75 dBm
= The coated glass alone costs 26 dB.
? Is that sufficient?
+ Barely a connection, at the lowest rate
- Yes, for video
- Yes, for calls
- Yes, at the highest rate
= An SNR of just under 6 dB.
? What signal does the second variant deliver?
+ About −37 dBm
- About −85 dBm
- About −63 dBm
- About −20 dBm
= 20 + 14 − 85 + 14.
? Someone wants to mount the 14 dBi antennas indoors, behind the coated glass (one pane each). What is the result?
+ −89 dBm: the windows eat up the whole gain
- No difference
- −50 dBm
- Better, since it is dry
= 2 × 26 dB.
? The link works in winter and becomes bad in May. What do you suspect?
+ Leaves of a tree in the path
- Summer time
- Holidays
- Warmer cables
= Water in leaves absorbs radio waves.

%% propagation | Propagation and Antennas | Where the signal goes.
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
### Several paths at once
In a room, the signal arrives directly and additionally by reflection from walls. It used to be disturbing: overlapping waves cancel each other out in places. That is why moving by 5 cm sometimes helps. Modern Wi-Fi **uses** multipath propagation: with several antennas (MIMO), it sends different data over different paths. A room with reflections can thus be faster than an open field.
### Where to put the access point?
- In the **room** where the people are, not in the corridor. Corridors guide the signal like a pipe to the next access point.
- On the **ceiling**, below it, not above a suspended metal ceiling.
- Not in the cabinet, not behind the television, not next to a metal duct.
- Not all on the same spot on each floor? For internal antennas pointing down, a slight offset is good.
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
+ Coated glass reflects radio waves
- The air outside is too cold
- Glass amplifies the noise
- The access point recognises the building
= Around 25 to 30 dB.
? What does MIMO use reflections for?
+ To transmit several data streams simultaneously by different paths
- To save power
- To increase the frequency
- To encrypt
= What used to be interference is now capacity.

== antennas-fresnel | Antennas and outdoor links | 12
@goals
- Choose between omnidirectional and directional antennas
- Calculate the Fresnel zone
- Plan an outdoor link
@terms
- Omnidirectional antenna: radiates evenly to all sides, flat above and below
- Patch / sector antenna: 60 to 120° to the front
- Dish: a few degrees, for point-to-point links
- Fresnel zone: ellipsoid between sender and receiver that should be free
@theory
### Shapes
| Antenna | Gain | Shape | Use |
|---|---|---|---|
| Omni | 2–5 dBi | doughnut | offices, ceiling |
| Patch | 6–9 dBi | wide cone | corridor, hall from the wall |
| Sector | 10–16 dBi | slice | yard, stadium |
| Dish | 20–30 dBi | beam of 5–10° | building to building |

The doughnut has a hole: directly *above and below* a rod antenna the signal is weak. A router with vertical antennas therefore serves its own floor well and the one above badly.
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
@example Good at night, bad during the day
A link over 800 m between two warehouses loses its connection on weekdays from 7 to 16 o’clock. The line of sight is clear. In between is a lorry park. Fresnel radius: 3.3 m, 60 % of it 2 m; the lorries reach to 1 m below the line. Only when they are parked there does the signal drop by 15 dB. Raising both masts by 2 m solves it.
@check
?input How large is the radius of the Fresnel zone in metres at 2 km and 5.5 GHz (one decimal place)?
+ 5.2
= 8.66 × √(2/5.5) = 5.22.
? What fraction of the first Fresnel zone should be free?
+ At least 60 %
- 10 %
- Exactly 100 %
- 0 %, the line of sight is sufficient
= Otherwise loss by diffraction.
? A dish with 25 dBi, permitted EIRP 30 dBm. How much transmit power is allowed?
+ 5 dBm
- 30 dBm
- 55 dBm
- 25 dBm
= 30 − 25, cable losses not included.

== challenge | Challenge: a warehouse with metal shelves | 11
@text
Warehouse: 120 × 60 m, ceiling 11 m, 14 rows of metal shelves, 9 m high, filled with drinks. Forklifts with scanners (small data, but no interruption while driving). Outside: a gatehouse 250 m away without a cable; in between a hedge 2 m high, both roofs 5 m high.
@quiz
? How do the shelves act?
+ Each aisle is almost a radio cell of its own
- They amplify the signal
- They have no effect
- They only disturb 2.4 GHz
= Metal and liquids.
? Which solution suits the aisles?
+ Directional antennas at the end or above the aisle, pointing along it
- One strong access point in the middle
- Omnidirectional antennas above the shelves
- Access points outside
= The beam follows the free path.
? Omnidirectional antennas at a height of 11 m: what is the problem?
+ The signal spreads far across the top, and little arrives on the floor
- The antennas become too warm
- Forklifts drive into them
- There is no problem
= Flat doughnut: antennas for high ceilings radiate downwards.
?input Fresnel radius for the gatehouse link at 5.5 GHz and 0.25 km in metres (one decimal place)?
+ 1.8
= 8.66 × √(0.25/5.5).
? Is the hedge a problem?
+ No, there are 3 m of space and 60 % of the radius are about 1.1 m
- Yes, it must be removed
- Yes, since the line of sight is blocked
- Only in winter
= But keep an eye on its growth.
? What matters most to the scanners?
+ Continuous coverage and fast roaming
- 160 MHz channels
- The highest data rate
- Wi-Fi 7
= Small amounts of data, no interruption.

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
+ Wi-Fi 6E
- Wi-Fi 5
- Wi-Fi 4
- 802.11g
= The letter E stands for “extended”.
? A client reports a PHY rate of 866 Mbit/s. Which throughput is realistic?
+ About 500 to 600 Mbit/s
- 866 Mbit/s
- 1,732 Mbit/s
- 87 Mbit/s
= 30 to 40 % overhead.
? What does “AX6000” mean for a phone?
+ Little: the phone only uses one band and usually two streams
- It gets 6,000 Mbit/s
- It has 6,000 m of range
- 6,000 devices may connect
= Sum of all bands and streams.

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
+ It divides a transmission among several clients
- It doubles the transmit power
- It encrypts management frames
- It connects two access points
= Many small packets at once.
? Why should there be few SSIDs?
+ Each one sends its own beacons at the lowest rate
- Clients can only read three
- Each needs an IP address
- They confuse the switch
= Airtime without benefit.
? The reception in the last office is weak. Will a Wi-Fi 7 access point in the same place solve it?
+ Hardly, the loss by distance and walls remains
- Yes, always
- Yes, since 6 GHz reaches further
- Yes, because of 4096-QAM
= The highest rates in particular need a very good signal.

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
+ The internet line
- The Wi-Fi standard
- The switch ports
- The SNR
= 46 of 50 Mbit/s, while 310 are possible internally.
? Which figure proves that Wi-Fi is not limiting?
+ 310 Mbit/s to the internal server
- 131 clients
- 71 % at 2.4 GHz
- 1 Gbit/s at the port
= Same radio link, different destination.
? What would Wi-Fi 7 change for the Internet speed?
+ Nothing
- It would double
- It would increase to 300 Mbit/s
- It would drop
= The line remains the same.
? What should be done with 2.4 GHz?
+ Move capable clients to 5 GHz, reduce SSIDs and low rates
- Increase the power
- Use 40 MHz channels
- Add more access points in 2.4 GHz
= It relieves the narrow band.
? What do you recommend first?
+ A faster internet line and tidying up 2.4 GHz
- Buying Wi-Fi 7
- Replacing all laptops
- Wired connections only
= Costs a fraction and hits the cause.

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
+ 11
- 3
- 8
- 4
= The only one without overlap.
? What is worse: another access point on the same channel, or on an overlapping one?
+ On an overlapping one
- On the same one
- Both the same
- Neither disturbs
= Noise instead of taking turns.
? 14 access points in one large office. Which width at 5 GHz?
+ 20 or 40 MHz
- 80 MHz
- 160 MHz
- 320 MHz
= Reuse beats peak speed.
@practice Three access points | channels ch=1,4,8
Change the channels until no overlap is displayed.
? Which combination is free of overlaps?
+ 1, 6, 11
- 1, 4, 8
- 2, 6, 10
- 3, 6, 9
= At least 5 channels apart.
? Set the width to 40 MHz with 1, 6, 11. What happens?
+ All neighbours overlap
- Nothing changes
- The overlap disappears
- Channel 6 is switched off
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
@example Every day at 11:20
A company at the seaport loses its Wi-Fi for a few seconds at around 11:20 every day. Log: `radar event, channel 120 → 36`. At this time, a ferry with its ship’s radar passes by. As the replacement channel is always 36, all six access points land on the same one and remain there until the night. Solution: channels 116–128 excluded, different replacement channels.
@check
? An access point changes its channel suddenly in the middle of the day; log: “radar detected”. What is the reason?
+ DFS: it must give way to radar
- A user has changed the settings
- The power supply is weak
- An attack
= Mandatory by law.
? What happens if all access points send at maximum power?
+ Cells overlap more, and clients stick to distant access points
- Total throughput rises
- Clients become faster at sending
- The noise disappears
= Loud is not good.
? Why should 2.4 GHz send with less power than 5 GHz?
+ So that clients prefer 5 GHz
- To save electricity
- Because of radar
- Because 2.4 GHz is prohibited
= Otherwise 2.4 GHz always looks stronger.

== challenge | Challenge: twelve access points, three floors | 12
@text
Office block: three floors, four access points each (A–D in a row, spacing 15 m). Ceilings: concrete (20 dB at 5 GHz, 13 dB at 2.4 GHz). Available at 5 GHz: channels 36, 40, 44, 48, 100, 104, 108, 112 (20 MHz). An airport weather radar uses 5,600–5,650 MHz (channels 120–128). 2.4 GHz is only needed for old scanners on the ground floor.
@quiz
? Which plan suits a floor at 5 GHz?
+ 36, 100, 44, 108: all different
- 36, 36, 36, 36
- 36, 40, 36, 40 with 40 MHz width
- 116, 120, 124, 128
= Four access points, four channels.
? What applies to the access point directly above?
+ It gets one of the other four channels
- It gets the same channel
- It must be switched off
- It uses 160 MHz
= Although concrete attenuates, 20 dB are not enough for the direct neighbour.
? Would 40 MHz be possible?
+ Yes, 4 channels of 40 MHz: enough per floor, but then the floors above and below share them
- No, never
- Yes, without any consequences
- Only at 2.4 GHz
= A trade-off: 20 MHz is the calmer choice.
? What do you do with 2.4 GHz?
+ Ground floor: only two or three radios, channels 1, 6, 11; other floors: off
- All twelve radios on channel 6
- All at maximum power
- 40 MHz for the scanners
= You do not need to use every radio.
? Why do you exclude channels 116–128?
+ Because of the nearby weather radar
- They do not exist
- They are reserved for 2.4 GHz
- They are slower
= 116 is adjacent and affected at greater width.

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
+ DHCP and VLAN behind the access point
- Channel plan
- Passphrase
- Antenna
= The radio part was successful.
? Why is hiding the SSID no protection?
+ The name appears unencrypted as soon as a client connects
- It uses more bandwidth
- Only Wi-Fi 7 supports it
- The access point then sends more strongly
= And clients ask for it everywhere.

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
+ The device itself
- The controller
- The switch
- The user
= The network can only recommend.
? What does 802.11r accelerate?
+ Setting up the keys at the new access point
- Searching for channels
- The DHCP request
- The data rate
= Particularly important with 802.1X.
? How do you reduce sticky clients first?
+ Lower transmit power and disable low data rates
- Increase power
- Assign a longer lease
- Use a second SSID per access point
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
+ Sticky client
- DFS event
- Hidden node
- Rogue access point
= AP1 is held on to up to −76 although AP2 is 28 dB better at 30 m.
?input How long was the interruption from the start of the search until the call continued, in milliseconds?
+ 1600
+ 1,600
= 32.0 to 33.6 s.
? What shortens the search?
+ 802.11k
- 802.11r
- WPA3
- A wider channel
= Neighbour list instead of 25 channels.
? What shortens the 540 ms?
+ 802.11r
- 802.11k
- 40 MHz
- A shorter SSID
= Keys are already prepared.
? What makes the phone start changing earlier?
+ Lowering the power to about 12 dBm and raising the minimum rate to 12 or 24 Mbit/s
- Raising the power
- Removing AP2
- More channels
= The cell of AP1 then ends at about 20 to 25 m.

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
+ Waiting, preamble and ACK take longer than the data
- The cable is too slow
- The packet is sent five times
- Encryption takes 80 %
= 20 µs of data, 100 µs of overhead.
? What improves this ratio?
+ Sending many packets in one go
- Smaller packets
- More SSIDs
- A longer preamble
= The fixed costs are spread.
? Two clients have a good signal, but many repetitions as soon as both are active. What do you suspect?
+ Hidden nodes
- DFS
- Wrong passphrase
- A full DHCP pool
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
+ Their throughput collapses to that of the slow one
- Nothing
- They lose a quarter
- They become faster
= Everyone gets the same number of turns.
? What does airtime fairness distribute equally?
+ Transmission time
- Number of packets
- Bandwidth in Mbit/s
- IP addresses
= Then a slow client only slows itself down.
? What is the most effective measure for a stationary display?
+ Connect it by cable
- Increase the transmit power
- A second SSID
- A longer lease
= Every device off the air helps everyone.
@practice Measure the damage | airtime rates=600,600,600 frames=16
Work with 16 bundled packets.
? What total do three fast clients achieve?
+ About 457 Mbit/s
- 1,800 Mbit/s
- 100 Mbit/s
- 600 Mbit/s
= 16 packets per 420 µs.
? Add a client with 6 Mbit/s. What is the total now?
+ About 23 Mbit/s
- About 343 Mbit/s
- About 450 Mbit/s
- About 6 Mbit/s
= Bundled, its turn lasts 32 ms. (Real devices limit this to about 5 ms.)
? Switch to equal airtime. What is the total?
+ About 344 Mbit/s
- About 23 Mbit/s
- About 457 Mbit/s
- 0
= Three quarters of the original.

== challenge | Challenge: seventy percent less | 11
@text
A cell with four laptops at 300 Mbit/s each, single packets (no bundling), all downloading. Then a barcode reader is added that permanently transmits at 24 Mbit/s. Determine the values with the calculator: first set four clients to 300, then add a fifth with 24.
@tool airtime rates=300,300,300,300 frames=1
@quiz
? What total do the four laptops achieve?
+ About 86 Mbit/s
- 1,200 Mbit/s
- 300 Mbit/s
- 43 Mbit/s
= 12,000 bits per 140 µs.
? And with the reader (all five together)?
+ About 52 Mbit/s
- About 86 Mbit/s
- About 24 Mbit/s
- About 10 Mbit/s
= 5 × 12,000 bits in 4 × 140 + 600 µs.
? What share of the airtime does the reader occupy?
+ About 52 %
- 20 %
- 8 %
- 90 %
= 600 of 1,160 µs.
? What does each laptop have left, compared with before (21.4 Mbit/s)?
+ About 10.3 Mbit/s
- About 21 Mbit/s
- About 17 Mbit/s
- About 2 Mbit/s
= Less than half.
? A reader at 6 Mbit/s: how much would the total of all fall compared with 86?
+ By about 73 %
- By 20 %
- By 5 %
- By 99 %
= 5 × 12,000 / (560 + 2,100 µs) = 22.6 Mbit/s.
? What is the best solution for the reader, which needs just 2 kbit/s of data?
+ Move it to 2.4 GHz or set up a closer access point
- Give it a higher priority
- Assign it a static address
- Increase the laptops’ power
= It needs little data, but a lot of time for it.

%% wifi-security | Wi-Fi Security | Protecting what everyone can hear.
== wpa-handshakes | WPA2 and WPA3 | 13
@goals
- Explain what is exchanged in the 4-way handshake
- Name the weakness of WPA2-Personal
- Compare WPA3 and OWE
@terms
- PSK: pre-shared key, derived from the passphrase
- PMK / PTK: master key / key for one session
- SAE: Simultaneous Authentication of Equals, method in WPA3
- Forward secrecy: a password learned later does not open old recordings
- OWE: encryption without a password for open networks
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
### WPA3
**SAE** replaces this: both sides carry out a key agreement in which each guess requires *one conversation with the access point*. No guessing offline. In addition:

- **Forward secrecy**: a passphrase that becomes known later does not open old recordings.
- **Protected Management Frames** (mandatory): forged “log off!” frames are ignored.

**Transition mode** (WPA2 and WPA3 at the same time) helps old devices, but also leaves the door open for attacks on WPA2. In the 6 GHz band, WPA3 is mandatory.
### Open networks
In the café without a password: **OWE** (“Enhanced Open”) encrypts nevertheless, each client with its own key. It protects against listeners, but does not prove that the access point is genuine.

Do not use any more: **WEP** (broken in minutes), **WPA/TKIP**, and **WPS** with a PIN (11,000 attempts are enough).
@example The passphrase on the mirror
A restaurant uses the same Wi-Fi for guests and cash registers, passphrase `pizza123`, written on the mirror. A guest records the handshake of the till when it reconnects and reads the transfers to the kitchen printer. WPA2 encrypts, but everyone has the key. The tills now have their own SSID with a random 24-character key and their own VLAN; guests have one with client isolation.
@check
? Which two random numbers are exchanged in the 4-way handshake?
+ ANonce and SNonce
- PSK and PMK
- SSID and BSSID
- MIC and TKIP
= From them and the PMK, the session key arises.
? Why is a weak passphrase worse with WPA2 than with WPA3?
+ With WPA2, it can be guessed offline from one recording
- WPA3 does not use a passphrase
- WPA2 sends it unencrypted
- WPA3 blocks the client for ever
= SAE requires a live conversation for each attempt.
? What does OWE offer?
+ Encryption in networks without a password
- Proof of the operator’s identity
- Faster roaming
- Access control by MAC address
= Protection against listeners, not against forged access points.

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
+ EAP-TLS
- A shared passphrase
- PEAP without a certificate check
- WEP
= Certificates are distributed by the device management.
? Why is PEAP without a check of the server certificate dangerous?
+ A forged access point can collect the login data
- It is slower
- It needs WPA3
- Certificates expire
= The tunnel ends at the wrong party.
? An employee plugs their own router into the office socket. What is that?
+ A rogue access point
- An evil twin
- A mesh node
- A controller
= It opens the internal network to the outside.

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
+ Build new SSID, move laptops in groups, then devices, then switch off the old SSID
- Switch off the old SSID, then build the new one
- Change the passphrase on Friday evening
- Everything on one day
= Parallel operation with an end date.
? The laptops receive the profile by device management. What must it contain?
+ CA and the name of the RADIUS server, automatic decision without asking the user
- Only the SSID
- The shared passphrase
- “Accept any certificate”
= Otherwise the evil twin works.
? One employee leaves. What do you do in the new world?
+ Block the account or withdraw the certificate
- Change the passphrase on 170 devices
- Hide the SSID
- Nothing
= One step instead of 170.
? How do you recognise when the old SSID can go?
+ No more clients have connected for several weeks, including a month-end
- After exactly one day
- When the first complaint comes
- Never
= Evaluate, contact stragglers, then switch off.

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
+ Cloud-managed
- Autonomous
- One controller per shop
- One cable per customer
= Plug in, and it fetches its configuration.
? With central forwarding, where does the client traffic enter the VLAN?
+ At the controller
- At the access point’s switch port
- At the client
- At the DNS server
= Before that it is in the CAPWAP tunnel.
? An access point with local forwarding serves three SSIDs in three VLANs. Which switch port does it need?
+ A trunk
- An access port in VLAN 1
- Three cables
- A console port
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
+ Each packet must be transmitted twice in the same channel
- It halves the transmit power
- It compresses data
- It uses half the frequency
= Receive, then send.
? Where do you place a mesh node?
+ Where the connection to the previous node is still good
- In the middle of the dead spot
- Next to the main access point
- In the cellar
= Otherwise it passes on a bad connection.
? Two buildings, 200 m, line of sight, permanent use. What do you choose if no cable is possible?
+ A point-to-point bridge with directional antennas
- Three repeaters
- Powerline
- A stronger access point indoors
= Its own channel, high gain, reserve.

== challenge | Challenge: a building without cables | 10
@text
A farm wants to connect a shop building: 140 m from the main house (fibre 250 Mbit/s there), clear line of sight, public path in between, excavation €9,000. In the shop: 1 till (critical), 2 cameras (6 Mbit/s each), guest Wi-Fi, card terminal.
@quiz
? Which connection do you recommend?
+ Point-to-point bridge at 5 or 60 GHz, access point in the shop by cable behind it
- A repeater in the shop
- Mesh with three nodes along the path
- A Wi-Fi stick at the till
= Backhaul and client radio separate.
?input What data rate do the cameras need permanently (Mbit/s)?
+ 12
= 2 × 6, a small part of the bridge.
? How do you separate the till and guests?
+ By VLANs across the bridge
- By two bridges on the same channel
- By different passwords in one network
- Not at all
= The bridge must transmit tags.
? How do you protect the till against a failure of the bridge?
+ Mobile router as a backup, and card terminal with offline function
- A second passphrase
- A longer cable
- More transmit power
= The backup takes a completely different path.
? The bridge would work at −48 dBm; −70 is the lower limit for the desired rate. How do you rate this?
+ 22 dB of reserve: good
- Too little
- Too loud, it will be damaged
- Irrelevant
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
+ Capacity: more radios on different channels
- Coverage
- A longer SSID
- More transmit power
= The time on the channel is used up.
?input 150 active devices with 3 Mbit/s each, 75 Mbit/s per radio. How many radios do you need?
+ 6
= 450 / 75.
? What is the target signal for voice?
+ −67 dBm
- −85 dBm
- −20 dBm
- −75 dBm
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
+ Which value and which scale are shown
- Which printer was used
- How many colours there are
- Who paid for it
= Green can mean −80 dBm.
? What distinguishes an active from a passive survey?
+ In an active one, the device is connected and measures throughput and roaming
- It takes place outdoors
- It only uses software
- It is done by the users
= The passive one only listens.
? When should a warehouse be measured?
+ In its normal, filled state
- Before the shelves are installed
- At night with the light off
- It is not necessary
= Goods change the propagation.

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
+ Six different channels, 20 MHz, low power, directional antennas downwards
- One channel for all, maximum power
- 80 MHz for more speed
- 2.4 GHz only
= Capacity by separate channels.
? Which other two components do not suffice?
+ The internet line (200 < 315) and the address pool (254 < 420)
- The number of channels and the ceiling
- Electricity and light
- DNS and NTP
= Wi-Fi is only the first link in the chain.
? How long should the lease be for the guest network?
+ 1 to 2 hours, with at least a /23
- 8 days with a /24
- Unlimited
- 10 seconds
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
@example The adapter that was to blame
One laptop out of 40 is slow, everywhere. RSSI and SNR are good, rate 6 to 54. Another laptop at the same desk: 780. A look at the driver: from 2017. After the update: 780. The user had complained for four months, and two access points had been replaced in the meantime. The question “only you, or your neighbour too?” costs ten seconds.
@check
? RSSI −50 dBm, SNR 11 dB. What do you suspect?
+ Interference
- Distance
- Wrong passphrase
- Full DHCP pool
= Strong signal, but loud surroundings.
? ping to the gateway over Wi-Fi: constantly 2 ms, no loss. Pages load slowly. Where do you continue?
+ Behind the gateway: line, DNS, server
- With the channel plan
- With the antennas
- With the driver
= The air is fine.
? One device has problems everywhere, all others none. Where do you look?
+ At the device: driver, profile, settings
- At the controller
- At the internet line
- At the RADIUS server
= The pattern points to the client.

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
+ A spectrum analyser
- Another scanner app
- A cable tester
- An SNMP query
= The source is not a Wi-Fi network.
? Which source is the worst?
+ An analogue camera that transmits permanently
- A Bluetooth mouse
- A ZigBee sensor
- A microwave in use for two minutes a day
= 100 % duty cycle.
? Disturbances only between 12:00 and 13:00 at 2.4 GHz. What is your first thought?
+ A microwave oven
- DFS
- The DHCP lease
- Sunspots
= Time and band fit.

== challenge | Challenge: four complaints, all “Wi-Fi” | 26
@lab wifi-four

%% exam | Wireless Networking: final assessment
? A transmitter radiates 23 dBm. How many milliwatts are that?
+ 200
- 23
- 100
- 2,300
= 10 + 10 + 3 dB = 10 × 10 × 2.
? Signal −64 dBm, noise −90 dBm. What is the SNR?
+ 26 dB
- 154 dB
- −26 dB
- 64 dB
= The difference.
? What does doubling the channel width from 40 to 80 MHz mean?
+ Twice the rate at best, 3 dB less SNR, half as many channels
- Only advantages
- Greater reach
- Fewer clients possible
= It is a trade-off.
? Which material attenuates 5 GHz the most?
+ Coated insulating glass
- Plasterboard
- Plain glass
- A wooden door
= Metal coating.
? Two access points at 2.4 GHz are within hearing distance. Which pair is best?
+ 1 and 6
- 1 and 3
- 6 and 8
- 9 and 11
= At least five channels apart.
? Which statement about roaming is true?
+ The client decides when to change
- The controller changes the client over
- Roaming needs different SSIDs
- It only works with WPA3
= The network can support and recommend.
? A dense office with 16 access points. Which width at 5 GHz?
+ 20 or 40 MHz
- 160 MHz
- 80 MHz
- 320 MHz
= Reuse of channels.
? One slow client joins three fast ones. Without airtime fairness, …
+ the throughput of all clients falls drastically
- only the slow one is slow
- the fast ones become faster
- nothing changes
= Equal turns, unequal time.
? Two clients do not hear each other but transmit to the same access point. What is this called?
+ Hidden node problem
- Sticky client
- Evil twin
- DFS event
= Collisions at the access point.
? What is the main advantage of SAE (WPA3) over WPA2-PSK?
+ No guessing of the passphrase offline from a recording
- Higher speed
- No passphrase necessary
- Hidden SSID
= Every attempt needs the access point.
? Which login is recommended for 500 managed laptops?
+ 802.1X with EAP-TLS
- A shared passphrase
- MAC filter
- Open with a portal
= Individual, nothing to phish.
? An access point leaves channel 116 suddenly. What is probable?
+ Radar was detected
- The lease has expired
- The SSID is too long
- A client requested it
= DFS.
? What does a repeater on the same channel cost?
+ About half of the throughput
- Nothing
- 5 %
- Only range
= Everything is on the air twice.
? 240 active devices with 2 Mbit/s each, 80 Mbit/s per radio. How many radios?
+ 6
- 3
- 12
- 2
= 480 / 80, on different channels.
? A client is connected with a very good signal and has the address 169.254.8.8. Where is the fault?
+ Behind the access point: DHCP or VLAN
- In the channel plan
- In the passphrase
- In the antenna
= The radio part was completed successfully.
