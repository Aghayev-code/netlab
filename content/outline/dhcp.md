%% dhcp-messages | DHCP Messages in Depth | Every field, every type.
- Packet format :: Read op, xid, ciaddr, yiaddr and giaddr
- All eight message types :: Explain NAK, DECLINE, RELEASE and INFORM
- Broadcast flag and unicast replies :: Predict how an answer is sent
! Reconstruct a client’s history from a capture of thirty packets.
%% lease-lifecycle | The Lease Lifecycle | From binding to expiry.
- T1, T2 and expiry :: Calculate renewal times
- Choosing lease times :: Match lease time to user behaviour
- What happens after a server outage :: Predict who fails when
! Plan lease times for an office, a café and a training centre.
%% dhcp-scopes | Scopes and Pools | Managing address space.
- Ranges and exclusions :: Avoid overlap with static hosts
- Reservations :: Give printers predictable addresses
- Utilisation and alerts :: Detect exhaustion before users do
! Rescue a scope that runs out of addresses every Wednesday.
%% dhcp-options | DHCP Options | Far more than addresses.
- Essential options :: Configure router, DNS, domain and NTP
- Options for phones and network boot :: Provision devices with options 43, 66, 67 and 150
- Vendor and user classes :: Give different settings to different devices
! Boot IP phones and workstations from one server with different options.
%% dhcp-relay | DHCP Relay | One server for many subnets.
- How the relay works :: Follow giaddr and scope selection
- Configuration on routers and switches :: Place relays correctly
- Option 82 :: Use the information about switch and port
! Provide six VLANs from one central server.
%% dhcp-high-availability | DHCP High Availability | Leases must not depend on one box.
- Split scopes :: Calculate a distribution
- Failover and synchronisation :: Compare hot standby with load sharing
- Backup and restore of leases :: Avoid duplicates after recovery
! Fail over during ongoing renewals without a single conflict.
%% dhcp-security | DHCP Security | A protocol that trusts the first answer.
- Rogue servers :: Detect and locate one
- Starvation attacks :: Explain effect and defence
- DHCP snooping in depth :: Configure trusted ports and rate limits
! Find the home router someone plugged into the office network.
%% dhcpv6 | DHCPv6 | Same goal, different protocol.
- DUID and IAID :: Identify clients without MAC addresses
- SARR message exchange :: Compare with DORA
- Prefix delegation in practice :: Provide a branch router with a prefix
! Offer dual-stack configuration to one VLAN.
%% dhcp-dns-integration | DHCP and DNS Together | Names that follow addresses.
- Dynamic updates :: Explain who writes which record
- Stale records and scavenging :: Keep zones clean
- Secure updates :: Prevent takeover of names
! Repair a network in which names point to yesterday’s addresses.
%% dhcp-troubleshooting | DHCP Troubleshooting | From symptom to message.
- Which message is missing :: Locate the fault in the DORA sequence
- Right address, wrong options :: Recognise partial failures
- Intermittent failures :: Correlate pool, lease and time
! Solve five tickets using only captures and the lease table.
