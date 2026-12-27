%% address-structure | Structure of an IPv4 Address | 32 bits with an inner boundary.
- Bits, octets and dotted decimal :: Convert complete addresses without a calculator
- Network and host portion :: Separate both parts for any prefix length
- Prefix notation and masks :: Move freely between CIDR, mask and wildcard
! Decode a set of addresses given in mixed notation and find the invalid ones.
%% classful-history | From Classes to CIDR | Why A, B and C still appear in exams.
- Classes A to E :: Identify the historical class and default mask of an address
- How classful allocation wasted space :: Quantify the waste for a mid-size organisation
- CIDR and prefix allocation :: Explain how classless routing slowed exhaustion and table growth
! Re-plan a classful company network using CIDR and calculate what is freed.
%% private-public | Private and Public Space | Ownership, allocation and overlap.
- RFC 1918 in practice :: Choose a private range that will not collide with partners
- IANA, RIRs and ISPs :: Trace who assigned a public prefix
- Overlapping networks after a merger :: Compare renumbering with translation
! Resolve an address overlap between two merged companies with minimal downtime.
%% special-ranges | Special-Use Ranges in Depth | Addresses with a job description.
- Loopback and link-local behaviour :: Predict where packets to these ranges can go
- Multicast ranges and scopes :: Distinguish link-local, administratively scoped and global groups
- Bogons and filtering :: Build a filter list for an Internet edge
! Clean an edge router’s log by classifying each source address.
%% unicast-broadcast | Unicast, Broadcast and Anycast | Who receives a packet.
- Limited and directed broadcasts :: Explain why routers block directed broadcasts by default
- Anycast on IPv4 :: Describe how one address can exist in many places
- Broadcast-dependent applications :: Identify services that break across subnets
! Decide for eight services which delivery type they rely on and what a router will do.
%% address-assignment | Static, Dynamic and Reserved | Who gets which address, and how.
- Choosing an assignment method :: Assign static, reserved or dynamic to each device class
- Address conflict detection :: Explain ARP probes and how systems react to duplicates
- Naming and address conventions :: Define conventions a stranger can follow
! Repair an office in which static addresses overlap with the DHCP pool.
%% address-planning | Address Planning | Plans that survive growth.
- Hierarchical plans by site and function :: Design a plan that can be summarised
- Reserving growth :: Balance waste against renumbering risk
- IP address management tools :: Define the minimum an IPAM record must contain
! Create an address plan for a company with six sites and room for doubling.
%% ip-on-interfaces | Addresses on Interfaces | Configuration on hosts, routers and switches.
- Primary, secondary and loopback addresses :: Justify a loopback address on every router
- Switch management interfaces :: Give a layer 2 switch a reachable management address
- Point-to-point links with /30 and /31 :: Compare both and configure one
! Address a small routed network completely from a written plan.
%% header-in-practice | IPv4 Header in Practice | Fields that change behaviour.
- DSCP and precedence values :: Read and set markings for common traffic classes
- Fragmentation fields :: Reassemble a fragmented packet by hand
- IP options and why they are filtered :: Assess the risk of source routing
! Explain from a capture why large packets fail on one path only.
%% ipv4-troubleshooting | IPv4 Address Troubleshooting | Wrong by one digit.
- Mask and gateway mistakes :: Predict symptoms from a faulty configuration
- Duplicate addresses and stale ARP :: Prove a conflict from two vantage points
- Proxy ARP that hides faults :: Recognise when a router is covering up a mask error
! Fix six hosts, each with a different addressing fault, without breaking the seventh.
