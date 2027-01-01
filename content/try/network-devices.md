== end-devices/network-adapter 1 | powershell | Meet your network card
> Get-NetAdapter | Format-Table Name, InterfaceDescription, MacAddress, LinkSpeed
> Get-NetAdapter -Physical | Format-List DriverDescription, DriverVersion, DriverDate
! Each line is one adapter, real or virtual. An old driver date is worth remembering when a connection drops for no visible reason.

== end-devices/network-adapter 2 | wireshark:ethernet-mix | Which frames does a card accept?
> eth.dst == 02:00:5e:00:00:0a or eth.dst.ig == 1
= 7
! A card with the address …00:0a takes only these: its own, plus broadcast and multicast. Everything else it ignores, unless Wireshark switches on promiscuous mode.

== end-devices/host-types 2 | powershell | Your PC is a server too
> Get-NetTCPConnection -State Listen | Sort-Object LocalPort | Format-Table LocalAddress, LocalPort, OwningProcess
! Every line waits for visitors. *127.0.0.1* accepts only your own PC, *0.0.0.0* everybody who can reach you.

== hubs/repeaters-hubs 2 | wireshark:hub-or-switch | Prove that it is a hub
> frame.time_relative >= 60
= 12
! From second 60 on, the recording PC sees the ping between .11 and .12, although it is not involved. A hub repeats everything to everybody.

== hubs/csma 1 | powershell | Does your link still have collisions?
> Get-NetAdapter -Physical | Format-Table Name, Status, FullDuplex
! *True* means that both sides may talk at the same time. So the rules for collisions are no longer needed on your cable.

== switches/mac-learning 1 | wireshark:hub-or-switch | What does the switch learn from this?
> arp
= 6
! For every packet, read only the *source* MAC address: that is what a switch writes into its table. The destination decides only about the exit.

== switches/mac-learning 3 | powershell | Your own small table ages as well
> Get-NetNeighbor -AddressFamily IPv4 | Where-Object State -ne Permanent | Format-Table IPAddress, LinkLayerAddress, State
! *Reachable* has just been confirmed, *Stale* is old and will be checked before use. Ping a neighbour and run it again: its state changes.

== routers/router-role 2 | wireshark:two-networks | Before and after the router
> frame.number <= 2
= 2
! The same ping, recorded on both sides. Compare the packets: the MAC addresses have changed and the TTL fell from 64 to 63. The IP addresses are the same.

== routers/routing-decision 2 | powershell | Your PC decides like a router
> Get-NetRoute -AddressFamily IPv4 | Sort-Object DestinationPrefix | Format-Table DestinationPrefix, NextHop, InterfaceAlias
> Find-NetRoute -RemoteIPAddress 192.168.1.5 | Format-Table DestinationPrefix, NextHop
! The first list holds all the rules, the second command says which one wins for this address. The longest prefix always wins.

== access-points/ap-role 3 | wireshark:wifi | One name, one access point behind it
> wlan.fc.type_subtype == 8
= 13
! Beacons call out the network name (SSID). The sender address is the BSSID of the access point. Find the network that hides its name.

== access-points/wireless-planning 1 | powershell | Who else is on your channel?
> netsh wlan show networks mode=bssid
! Count how many networks share your channel. Many strong neighbours on it explain slow Wi-Fi better than any distance.

== firewalls/firewall-basics 1 | powershell | The firewall in your PC
> Get-NetFirewallProfile | Format-Table Name, Enabled, DefaultInboundAction, DefaultOutboundAction
> (Get-NetFirewallRule -Enabled True -Direction Inbound -Action Allow).Count
! *NotConfigured* means the Windows default: block inbound, allow outbound. The number shows how many exceptions have been added over time.

== firewalls/firewall-basics 2 | wireshark:three-answers | Blocked or closed?
> tcp.port == 8080
= 2
> ip.addr == 203.0.113.9
= 4
! Port 8080 answers with RST: the host is there, the door is closed. 203.0.113.9 never answers: that is how a silent firewall looks from outside.

== servers-services/infrastructure-services 3 | powershell | Which program is listening?
> Get-NetTCPConnection -State Listen | Select-Object LocalPort, @{n='Program';e={(Get-Process -Id $_.OwningProcess).ProcessName}} | Sort-Object LocalPort -Unique
! An unknown name on a port that is open to everybody deserves a question. That is the first step of every inventory.

== servers-services/scaling 1 | powershell | One name, several servers
> Resolve-DnsName google.com -Type A
> Resolve-DnsName microsoft.com -Type A
! If several addresses come back, the load is spread by DNS. Repeat it later: the order or the addresses may change.

== edge-devices/modem 3 | powershell | Router, line or provider?
> Test-NetConnection 9.9.9.9 -TraceRoute | Select-Object -ExpandProperty TraceRoute
! If only the first address appears, your router works and the fault is behind it: line, modem or provider. If not even that one appears, stay at home and look at your own cable.

== edge-devices/home-router 2 | wireshark:inside-outside | Three PCs, one address
> ip.src == 203.0.113.5 and tcp.flags.syn == 1
= 3
! Three different PCs opened these connections, but the web server sees only 203.0.113.5. Your home router does the same.

== infrastructure/structured-cabling 3 | powershell | A bad cable leaves traces
> Get-NetAdapterStatistics | Format-Table Name, ReceivedDiscardedPackets, ReceivedPacketErrors, OutboundPacketErrors
! Run it twice, ten minutes apart. If the error columns rise, look at the plug and the cable first.

== design/management 1 | powershell | Which ways into this device are open?
> foreach ($p in 22, 23, 80, 443) { Test-NetConnection 192.168.1.1 -Port $p | Select-Object RemotePort, TcpTestSucceeded }
! Use your own router’s address. SSH (22) and HTTPS (443) are encrypted. An open Telnet port (23) should be switched off today.

== device-access/console-and-cli 1 | wireshark:two-logins | Why nobody uses Telnet any more
> telnet
= 186
> ssh
= 35
! Right-click a Telnet packet and choose *Follow › TCP Stream*: every key that was pressed is there, the password included. Do the same with an SSH packet: after the greeting there is only gibberish.

== device-access/console-and-cli 2 | powershell | Is a console cable connected?
> Get-CimInstance Win32_PnPEntity | Where-Object Name -like '*(COM*' | Select-Object Name
! Every serial adapter appears with its number, for example “USB Serial Port (COM3)”. Type exactly this number into PuTTY. No line means: no adapter, or no driver.

== device-access/backup-and-replace 2 | powershell | Your own small diff
> (Compare-Object 'vlan 10','vlan 20' 'vlan 10','vlan 30').InputObject -join ', '
= vlan 30, vlan 20
! The line that is the same in both lists is missing from the answer. With `Get-Content old.cfg` and `Get-Content new.cfg` in place of the lists, you compare two real backups.
