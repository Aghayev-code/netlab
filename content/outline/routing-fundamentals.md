%% router-internals | How Routers Work Inside | Control, data and management plane.
- Three planes :: Assign processes to planes and explain their protection
- Process switching to hardware forwarding :: Explain FIB and adjacency table
- Router boot and configuration :: Follow the start-up sequence
! Decide from symptoms which plane of a router is failing.
%% routing-table-depth | The Routing Table in Depth | Everything a line can tell you.
- Source, prefix, distance and metric :: Interpret each part of an entry
- Administrative distance :: Predict which source wins
- Recursive lookups :: Resolve a next hop that is not directly connected
! Determine the path of ten packets from a table with overlapping entries.
%% longest-match | Longest Prefix Match | The one rule that always applies.
- Matching in binary :: Prove which entry matches best
- Host routes and default routes :: Use /32 and /0 deliberately
- Traffic engineering with specific prefixes :: Shift traffic without changing metrics
! Redirect one server’s traffic with a single additional route.
%% static-routing | Static Routing in Depth | Simple, predictable, unforgiving.
- Next hop, exit interface or both :: Choose the right form per link type
- Floating static routes :: Build a backup path
- Null routes :: Prevent loops with summaries
! Build a hub-and-spoke network with automatic fallback.
%% default-routing | Default and Edge Routing | The way out.
- Designing the default route :: Place defaults without creating loops
- Two providers :: Compare active-standby with load sharing
- Tracking reachability :: Withdraw a route when the far end fails
! Keep a branch online when its provider fails beyond the first hop.
%% packet-walk | A Packet’s Walk through the Network | Every rewrite explained.
- Address changes hop by hop :: Fill in MAC, IP and TTL for each link
- Asymmetric routing :: Explain why it matters for firewalls
- Load balancing per flow :: Predict the path of two connections
! Complete a header table for a five-hop path from memory.
%% first-hop-redundancy | First-Hop Redundancy | A gateway that never sleeps.
- VRRP and HSRP :: Describe election, virtual MAC and failover
- Tracking and pre-emption :: Configure sensible failover behaviour
- Load sharing between gateways :: Split VLANs across two routers
! Make a gateway redundant and measure how many pings are lost.
%% policy-routing | Policy-Based Routing and VRFs | Beyond the destination address.
- Routing by source or application :: Apply a policy and predict side effects
- Virtual routing tables :: Separate customers on one router
- Route leaking :: Permit a shared service between VRFs
! Host two customers with identical address ranges on one router.
%% routing-loops | Loops and Black Holes | When packets go in circles.
- How static loops arise :: Find contradictory routes
- Black holes and missing return paths :: Locate silent loss
- Tools and patterns :: Read a loop from a traceroute
! Repair a network in which three of eight destinations fail for different reasons.
%% routing-design | Designing Routed Networks | Structure before protocol.
- Hierarchy and summarisation points :: Place boundaries in a multi-site design
- Choosing static or dynamic :: Justify the decision for three network sizes
- Documenting intent :: Record why each route exists
! Design routing for a retailer with 60 branches.
