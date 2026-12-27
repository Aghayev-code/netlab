%% ethernet-evolution | From Shared Cable to Switched Fabric | How Ethernet changed almost everything except its frame.
- Coax, hubs and half duplex :: Explain which constraints of shared Ethernet still shape today’s frame format
- The move to switched full duplex :: Show why collisions and CSMA/CD disappeared from wired LANs
- Reading IEEE 802.3 names :: Decode names such as 1000BASE-T, 10GBASE-SR and 25GBASE-CR
! Match a rack of mixed links to their 802.3 standards and find the pair that can never link up.
%% frame-anatomy | Frame Anatomy in Depth | Ethernet II, 802.3 with LLC, and every byte on the wire.
- Ethernet II versus 802.3 framing :: Tell both formats apart by the value of the type/length field
- Preamble, inter-frame gap and wire efficiency :: Calculate the maximum frame rate of a link for any frame size
- Padding, runts and giants :: Classify undersized and oversized frames and their causes
! Dissect six captured frames byte by byte and label the damaged ones.
%% mac-addresses | MAC Address Structure | The meaning of each bit in 48.
- OUI, NIC-specific part and registry blocks :: Look up a vendor and explain MA-L, MA-M and MA-S assignments
- Unicast, multicast and local bits :: Read the I/G and U/L bits from the first octet
- Randomised and virtual addresses :: Predict how privacy addresses and hypervisors affect inventories
! Classify twenty addresses from an inventory and flag the clones.
%% ethernet-multicast | Multicast and Broadcast at Layer 2 | One frame, chosen receivers.
- Mapping IP multicast to MAC addresses :: Convert a group address and explain the 32:1 ambiguity
- IGMP and IGMP snooping :: Follow how a switch learns which ports want a stream
- Measuring broadcast load :: Judge when a broadcast domain has become too large
! Limit an IPTV stream to the rooms that subscribed, and prove it with port counters.
%% autonegotiation | Speed, Duplex and Auto-Negotiation | How two ports agree, and how they fail to.
- Fast link pulses and capability exchange :: Describe the negotiation sequence and its priority order
- Duplex mismatch in detail :: Prove a mismatch from counters on both ends
- Multi-gigabit and energy-efficient Ethernet :: Choose rates for existing Cat 5e cabling
! Repair three links whose speed or duplex is not what it should be.
%% high-speed-ethernet | 10 to 800 Gigabit Ethernet | Lanes, modules and forward error correction.
- Transceivers from SFP to OSFP :: Match form factors, lanes and reach
- Lanes, breakout cables and PAM4 :: Explain how 400G is composed and split
- Forward error correction :: Interpret pre-FEC and post-FEC error rates
! Select optics for a data-centre bill of materials with distance and budget limits.
%% ethernet-errors | Counters and Error Analysis | What a port tells you about its health.
- CRC, alignment and symbol errors :: Attribute each counter to signal, cable or hardware
- Drops, overruns and buffers :: Distinguish congestion from corruption
- Building an error baseline :: Decide from trends whether a link needs action
! Read counters from eight ports and rank them by urgency.
%% jumbo-mtu | MTU and Jumbo Frames | Larger payloads and their traps.
- Layer 2 MTU versus IP MTU :: Calculate sizes with tags and tunnels included
- When jumbo frames help :: Estimate the gain for storage traffic
- Diagnosing MTU mismatches :: Find the smallest link with DF pings
! Locate the one switch in a storage network that was left at 1500 bytes.
%% carrier-ethernet | Ethernet beyond the LAN | Ethernet as a provider service.
- E-Line, E-LAN and E-Tree :: Select a service type for a multi-site customer
- Q-in-Q and provider bridging :: Follow a customer tag through a provider network
- Ethernet OAM :: Use continuity checks to locate a fault in the provider’s path
! Choose and justify a carrier service for four sites with different needs.
%% ethernet-design | Designing an Ethernet LAN | From requirements to ports and optics.
- Counting ports and growth :: Produce a port and PoE plan with reserve
- Uplinks and oversubscription :: Size uplinks from measured traffic
- Acceptance and documentation :: Define tests that prove the installed base works
! Produce a complete layer 1 and 2 design for a three-floor building.
