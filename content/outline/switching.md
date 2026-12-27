%% switch-internals | Inside a Switch | From ingress to egress in microseconds.
- Store-and-forward and cut-through :: Compare latency and error propagation
- ASICs, CAM and TCAM :: Explain why lookups take constant time
- Buffers and head-of-line blocking :: Relate microbursts to drops on idle-looking links
! Explain drops on a port whose average load is 12 percent.
%% mac-table-operations | MAC Table Operations | Learning, ageing, pinning.
- Ageing and topology changes :: Predict flooding after a change
- Static and sticky entries :: Decide when an address should be pinned
- Table overflow :: Explain what a full table does to privacy and load
! Track a device through four switches using only MAC tables.
%% loops-storms | Loops and Broadcast Storms | How one cable stops a building.
- Anatomy of a storm :: Calculate how fast a loop fills a link
- Symptoms and emergency response :: Find and cut a loop under pressure
- Storm control :: Set thresholds that do not harm normal traffic
! Stop a storm in a simulated campus with the fewest disconnections.
%% stp-fundamentals | Spanning Tree Fundamentals | A tree out of a mesh.
- Root bridge election :: Determine the root from bridge IDs
- Port roles and path cost :: Calculate root, designated and blocked ports
- States and timers :: Explain why classic convergence takes up to 50 seconds
! Compute the spanning tree of a five-switch topology by hand, then verify it.
%% rstp-mst | Rapid and Multiple Spanning Tree | Faster, and for many VLANs.
- Proposal and agreement :: Follow RSTP’s handshake
- Edge ports :: Configure access ports safely
- MST regions and instances :: Balance VLANs across uplinks
! Reduce failover from 30 seconds to under one.
%% stp-protection | Protecting Spanning Tree | Keep the root where it belongs.
- BPDU guard and BPDU filter :: Choose the right one and explain the danger of the other
- Root guard and loop guard :: Place each in a topology
- Placing the root deliberately :: Align layer 2 root and layer 3 gateway
! Prevent an old switch from taking over as root bridge.
%% link-aggregation | Link Aggregation | Many cables, one link.
- LACP negotiation :: Bring up a bundle and read its state
- Hashing and distribution :: Predict why a single flow stays on one member
- Multi-chassis aggregation :: Compare it with spanning tree redundancy
! Repair a bundle in which only one of four links carries traffic.
%% port-security | Securing Access Ports | The socket in the lobby.
- Port security and violation modes :: Choose between protect, restrict and shutdown
- DHCP snooping and ARP inspection :: Explain how both use one binding table
- 802.1X :: Describe supplicant, authenticator and server
! Harden a switch against five concrete attacks and test each one.
%% switch-management | Operating Switches | Daily work with many devices.
- Stacking and virtual chassis :: Weigh simplicity against a shared failure domain
- Port mirroring :: Set up a capture without losing packets
- Firmware and configuration lifecycle :: Plan an upgrade with rollback
! Upgrade a redundant pair without interrupting users.
%% switching-design | Campus Switching Design | Layer 2 as small as possible.
- Where to end layer 2 :: Compare routed access with switched access
- Redundancy without idle links :: Use all uplinks
- Failure analysis :: Predict the impact of each component failing
! Redesign a daisy-chained network and quantify the improvement.
