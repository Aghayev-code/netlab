%% why-ipv6 | Why IPv6 | More than longer addresses.
- Exhaustion and its costs :: Explain what CGNAT and address trading cost users and providers
- What was changed and what was dropped :: Compare design decisions of IPv4 and IPv6
- Adoption today :: Assess where IPv6 is already in daily use
! Audit a home connection and determine which services already use IPv6.
%% ipv6-notation | Writing IPv6 Addresses | 128 bits, readable.
- Hextets and leading zeros :: Shorten and expand addresses correctly
- The double colon :: Apply it once and find ambiguous notations
- Canonical form per RFC 5952 :: Produce the one recommended spelling
! Bring a list of twenty differently written addresses into canonical form and find duplicates.
%% ipv6-types | Address Types and Scopes | One interface, many addresses.
- Global, unique local and link-local :: Choose the right type for a purpose
- Multicast instead of broadcast :: Name the important groups and their scope
- Anycast addresses :: Explain how the nearest instance is found
! Label every address on a host with type, scope and purpose.
%% ipv6-header | The IPv6 Header | Simpler, fixed and extensible.
- Eight fields :: Compare the header with IPv4 field by field
- Extension headers :: Follow the next-header chain
- No fragmentation by routers :: Explain the role of path MTU discovery
! Read a capture containing extension headers and determine the payload.
%% neighbor-discovery | Neighbor Discovery | What replaced ARP.
- Neighbor solicitation and advertisement :: Trace a resolution using solicited-node multicast
- Router advertisements :: Read prefix, lifetime and flags
- Duplicate address detection :: Explain when an address may be used
! Find the rogue router advertisement in a capture and name its effect.
%% slaac-dhcpv6 | SLAAC and DHCPv6 | Automatic configuration, two philosophies.
- Stateless autoconfiguration :: Derive how a host builds its address
- Stateless and stateful DHCPv6 :: Combine the M and O flags correctly
- Privacy extensions :: Explain temporary addresses and their effect on logs
! Configure three subnets with three different assignment methods.
%% ipv6-subnetting | Subnetting IPv6 | Planning without scarcity.
- Why /64 :: Justify the standard size of a LAN prefix
- Structuring a /48 :: Encode site and function in the subnet ID
- Prefix delegation :: Follow how a home router obtains its prefix
! Design a hierarchical plan for a university with a /48.
%% ipv6-routing | Routing IPv6 | Familiar principles, new details.
- Static and default routes :: Configure routes with global and link-local next hops
- Overview of dynamic protocols :: Compare OSPFv3 and MP-BGP to their IPv4 forms
- First-hop redundancy :: Explain how gateways are backed up in IPv6
! Connect three IPv6 sites and verify both directions.
%% transition | Coexistence and Transition | Two protocols side by side.
- Dual stack and Happy Eyeballs :: Predict which protocol a client will choose
- NAT64 and DNS64 :: Trace an IPv6-only client reaching an IPv4 server
- Tunnels :: Judge when a tunnel is acceptable
! Choose a transition strategy for a company with old and new sites.
%% ipv6-security-ops | Operating IPv6 Safely | The protocol you did not know was on.
- Firewalling ICMPv6 correctly :: Permit what is required and nothing more
- First-hop security :: Explain RA guard and ND inspection
- Troubleshooting dual-stack faults :: Prove which protocol is failing
! Solve a case in which “the website is slow” only over IPv6.
