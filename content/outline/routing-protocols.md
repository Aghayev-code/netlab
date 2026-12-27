%% dynamic-concepts | Dynamic Routing Concepts | Routers that talk to each other.
- Why dynamic :: Compare effort and convergence with static routing
- Distance vector, link state, path vector :: Explain what each router knows
- Convergence and metrics :: Measure how long a network needs to recover
! Simulate a link failure under three protocol families and compare.
%% rip | RIP and the Distance-Vector Idea | Routing by rumour.
- How distances spread :: Calculate tables round by round
- Count to infinity and its cures :: Explain split horizon, poison reverse and hold-down
- RIPv2 and RIPng :: Judge whether RIP is still acceptable anywhere
! Work through a count-to-infinity case and stop it.
%% eigrp | EIGRP | Distance vector with a memory.
- Composite metric :: Calculate feasible distance and reported distance
- Successor and feasible successor :: Identify loop-free backups
- DUAL and query scope :: Limit queries with stubs and summaries
! Find which routes fail over instantly and which must be recalculated.
%% ospf-basics | OSPF Fundamentals | Everyone holds the same map.
- Hello, neighbours and adjacency :: Bring two routers to FULL
- Link-state database and SPF :: Run Dijkstra by hand on a small network
- Cost :: Influence paths by adjusting cost
! Build a single-area network and predict every path before checking.
%% ospf-areas | OSPF Areas and LSAs | Large networks in digestible parts.
- Backbone and area border routers :: Design areas around area 0
- LSA types :: Relate each type to its scope
- Stub and NSSA areas :: Reduce tables in branches
! Split a 200-router network into areas and estimate the savings.
%% ospf-troubleshooting | OSPF Troubleshooting | Why neighbours do not become friends.
- Stuck states :: Assign causes to INIT, 2-WAY, EXSTART and LOADING
- MTU, timers and authentication :: Check the parameters that must match
- Designated router effects :: Explain unexpected paths on shared segments
! Bring up five adjacencies, each with one mismatch.
%% isis | IS-IS | The provider’s favourite interior protocol.
- Levels and NET addresses :: Read an address and assign levels
- Comparison with OSPF :: Argue for one in a given network
- IS-IS in data-centre fabrics :: Explain why it reappears there
! Translate an OSPF design into IS-IS.
%% bgp-basics | BGP Fundamentals | The protocol that holds the Internet together.
- Autonomous systems and policy :: Explain why BGP does not look for the shortest path
- eBGP and iBGP sessions :: Establish both and explain their differences
- Announcing prefixes :: Advertise a network and verify it outside
! Connect a company to two providers and announce its prefix.
%% bgp-path-selection | BGP Path Selection and Policy | Decisions step by step.
- Attributes in order :: Determine the best path from a table
- Influencing outbound and inbound traffic :: Use local preference, prepending and communities
- Route leaks, hijacks and RPKI :: Explain how origin validation protects
! Shift inbound traffic to the cheaper provider without losing redundancy.
%% redistribution | Redistribution and Protocol Choice | When worlds meet.
- One-way and mutual redistribution :: Recognise loop risks
- Filtering and tagging :: Protect against feedback
- Selecting a protocol :: Apply criteria to real organisations
! Merge an EIGRP and an OSPF network and prove that no loops arise.
