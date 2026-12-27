%% vlan-concepts | Why VLANs | Logical separation on shared hardware.
- Broadcast domains by configuration :: Show how VLANs replace separate switches
- Grouping by function, not by floor :: Derive VLANs from an organisation’s needs
- VLAN ranges and special IDs :: Name normal, extended and reserved ranges
! Translate an office floor plan into a VLAN concept.
%% access-ports | Access Ports and Membership | One port, one network.
- Assigning ports :: Configure and verify membership
- Voice VLANs :: Connect a phone and a PC on one port
- Dynamic assignment :: Describe assignment by login or device type
! Move a department to a new VLAN without interrupting its phones.
%% dot1q | 802.1Q Tagging | Four bytes that carry the difference.
- Tag structure :: Read TPID, priority and VLAN ID from a frame
- Native VLAN :: Predict what happens to untagged frames
- MTU and tagged frames :: Explain baby giants
! Identify the VLAN of ten captured frames and find the mislabelled one.
%% trunks | Trunk Links | Many VLANs, one cable.
- Configuring trunks :: Set mode, native VLAN and allowed list deliberately
- Dynamic trunk negotiation and why to disable it :: Explain the risk of automatic trunks
- Pruning :: Limit VLANs to where they are used
! Repair a trunk that carries three of five VLANs.
%% inter-vlan-router | Router on a Stick | One interface, many gateways.
- Subinterfaces :: Configure a gateway per VLAN on one link
- Following a packet between VLANs :: Trace tag removal and insertion
- The bottleneck :: Calculate the load on the single link
! Connect three VLANs through one router and test isolation of a fourth.
%% svi-routing | Layer 3 Switches and SVIs | Routing at switching speed.
- Switched virtual interfaces :: Explain when an SVI is up
- Routed ports :: Choose between routed port and SVI
- Migrating from router to layer 3 switch :: Plan the move of gateways
! Replace a router on a stick during a ten-minute maintenance window.
%% vlan-protocols | VLAN Distribution Protocols | Convenience with a history of outages.
- VTP modes and revision numbers :: Explain how one switch can erase all VLANs
- MVRP as the open alternative :: Compare registration with manual configuration
- Automation instead :: Distribute VLANs from a source of truth
! Reconstruct a VTP accident from logs and define prevention.
%% private-vlans | Isolation within a VLAN | Neighbours that cannot see each other.
- Protected ports :: Isolate guests on one switch
- Private VLAN roles :: Assign promiscuous, isolated and community ports
- Use cases :: Apply the concept to hotels and hosting
! Isolate forty hotel rooms while keeping the gateway reachable.
%% vlan-security | VLAN Security | Boundaries that hold.
- Switch spoofing and double tagging :: Explain both forms of VLAN hopping
- Hardening rules :: Apply a checklist to unused ports and native VLANs
- Rules between VLANs :: Write access rules on the gateway
! Attack a deliberately weak configuration on paper, then close each gap.
%% vlan-troubleshooting | VLAN Troubleshooting | Link up, neighbour missing.
- Mismatches at trunk ends :: Recognise native VLAN and allowed list faults
- Missing VLANs on the path :: Check every switch in between
- A method for layer 2 paths :: Trace a MAC address per VLAN
! Restore five VLANs across four switches with six hidden faults.
