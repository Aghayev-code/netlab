%% nat-motivation | Why NAT Exists | A workaround that became permanent.
- Address scarcity :: Relate NAT to private addressing
- Inside, outside, local, global :: Use the four address terms correctly
- What NAT is not :: Refute the claim that NAT is a firewall
! Label every address in a translated conversation.
%% static-nat | Static NAT | One to one.
- Publishing a server :: Configure and verify a fixed mapping
- Translation in both directions :: Trace a connection from outside
- Limits :: Calculate the public addresses needed
! Publish two servers and keep a third unreachable.
%% dynamic-nat | Dynamic NAT | A pool of public addresses.
- Pools and access lists :: Define who is translated
- Exhaustion :: Predict what the next user experiences
- Timeouts :: Tune entries for typical traffic
! Diagnose why the 31st user has no Internet access.
%% pat | Port Address Translation | Thousands behind one address.
- Port mapping :: Follow several flows through one address
- Capacity of one public address :: Estimate the number of connections
- ICMP and protocols without ports :: Explain how they are handled
! Predict the translation table for six simultaneous connections.
%% port-forwarding | Port Forwarding and Hairpinning | Visitors from outside.
- Destination NAT :: Write forwarding rules
- Hairpin NAT :: Explain why the public name fails from inside
- UPnP and PCP :: Judge the risk of automatic rules
! Make a camera reachable from outside and inside under one name, safely.
%% nat-tables | Reading Translation Tables | Evidence in motion.
- Table entries and timers :: Interpret a live table
- Matching logs to users :: Identify the internal host behind a public port
- Clearing entries :: Do so without breaking active sessions
! Find the infected host after a complaint from outside.
%% nat-problems | Protocols that Break | Addresses inside the payload.
- FTP, SIP and IPsec :: Explain why each has difficulties
- Application layer gateways :: Judge when to switch them off
- NAT traversal :: Describe STUN, TURN and ICE
! Restore one-way audio in a phone call.
%% cgnat | Carrier-Grade NAT | Translation at the provider.
- Double translation :: Recognise it from addresses and traceroute
- Consequences for users :: List what no longer works
- Port block allocation and logging :: Explain traceability
! Explain to a customer why hosting at home fails, and offer options.
%% nat-ipv6 | NAT and IPv6 | Life after translation.
- NAT64 in depth :: Follow address synthesis
- NPTv6 :: Assess its use for multihoming
- Security without NAT :: Build a stateful policy for IPv6
! Replace NAT-dependent rules with an equivalent IPv6 policy.
%% nat-troubleshooting | NAT Troubleshooting | Translation or routing?
- Order of operations :: Determine whether routing, ACL or NAT comes first
- Overlapping networks :: Connect two sites with the same range
- Systematic verification :: Capture on both sides and compare
! Repair a translation with four independent faults.
