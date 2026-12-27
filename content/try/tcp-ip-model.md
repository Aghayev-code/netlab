== tcpip-architecture/four-layers 2 | wireshark:five-stacks | Which protocols are in the file?
Open **Statistics › Protocol Hierarchy** as well.
> arp or icmp or dns or http or tls
= 12
! The tree in the statistics window is the four-layer model with real numbers: Ethernet at the bottom, IP above it, then UDP and TCP, then the applications.

== link-arp/arp-process 1 | wireshark:first-look | Question to all, answer to one
> arp.opcode == 1
= 1
> arp.opcode == 2
= 1
! The question goes to ff:ff:ff:ff:ff:ff, the answer straight to the PC. In the question, *Target MAC address* is zero: that is exactly what is missing.

== link-arp/arp-process 3 | powershell | Empty the cache and watch it fill
Start PowerShell as administrator.
> Remove-NetNeighbor -AddressFamily IPv4 -Confirm:$false
> ping @(Get-NetRoute 0.0.0.0/0)[0].NextHop
> Get-NetNeighbor -AddressFamily IPv4 -State Reachable
! The gateway is back at once. Record with Wireshark and the filter `arp` at the same time, and you see the question that did it.

== link-arp/arp-security 3 | wireshark:scan | Spot the false gateway
> arp.src.proto_ipv4 == 192.168.1.1
= 3
! Three replies that nobody asked for, always claiming the gateway’s address. The MAC address belongs to the host that ran a scan a few seconds earlier.

== ipv4-header/header-fields 1 | wireshark:first-look | Field by field
> frame.number == 8
= 1
! Open *Internet Protocol Version 4*. Find version, header length (20 bytes), total length, TTL and protocol 6 for TCP. Click on each and watch the bytes.

== ipv4-header/special-addresses 3 | powershell | What does this address tell you?
> Get-NetIPAddress -AddressFamily IPv4 | Format-Table IPAddress, PrefixOrigin, InterfaceAlias
! *Dhcp* came from a server, *Manual* was typed in, and *WellKnown* with 169.254 means: nobody answered, the PC helped itself.

== addressing-decision/mask-and 1 | powershell | The calculation in every host
> $ip = [ipaddress]'192.168.1.77'; $mask = [ipaddress]'255.255.255.192'
> ([ipaddress]($ip.Address -band $mask.Address)).IPAddressToString
= 192.168.1.64
! `-band` is the AND from the lesson. Insert the address of the destination too. If both results are equal, no router is needed.

== addressing-decision/host-routing 1 | powershell | The routing table of your PC
> Get-NetRoute -AddressFamily IPv4 | Sort-Object RouteMetric | Format-Table DestinationPrefix, NextHop, RouteMetric, InterfaceAlias
! 0.0.0.0/0 is the way out. *NextHop 0.0.0.0* means directly connected. The /32 lines are your own addresses.

== icmp/icmp-messages 2 | wireshark:fragments | Who sends the bad news?
> icmp.type == 11
= 1
! The sender is 192.168.1.1, not the destination. Open the packet: the header of the original packet is inside, so the PC knows which one is meant.

== icmp/traceroute 1 | wireshark | Watch traceroute at work
Start recording, then run `tracert -d 9.9.9.9` in PowerShell and stop.
> icmp
! Sort by the TTL column: 1, 2, 3 … three packets each. The answers *Time-to-live exceeded* come from a different router each time.

== tcp-connection/three-way-handshake 1 | wireshark:three-answers | Three steps
> tcp.stream == 0 and tcp.len == 0 and frame.number <= 3
= 3
! SYN, SYN-ACK, ACK. The time between the first and the second packet is 30 ms: that is the round trip to the server, measured for free.

== tcp-connection/teardown 3 | powershell | Read the states
> Get-NetTCPConnection | Group-Object State | Sort-Object Count -Descending
! *TimeWait* is normal after closing. Hundreds of *CloseWait* point to a program that forgets to close. Many *SynSent* mean that somebody does not answer.

== tcp-reliability/seq-ack 1 | wireshark:first-look | Counting bytes
> tcp.len > 0
= 2
> frame.number == 9
= 1
! The request carries 82 bytes, starting at 1. The next acknowledgement says 83: “I have everything up to 82, send me 83.”

== tcp-reliability/windows 2 | powershell | How much fits into the line?
> [math]::Round(100e6 * 0.040 / 8 / 1KB)
> [math]::Round(64KB * 8 / 0.040 / 1e6, 1)
= 488
= 13.1
! 100 Mbit/s with 40 ms holds 488 KB. With a window of only 64 KB, the connection never gets beyond about 13 Mbit/s, however fast the line is.

== udp-ports/udp-details 1 | wireshark:five-stacks | Only eight bytes
> udp
= 2
! Open *User Datagram Protocol*: two ports, length, checksum. No sequence number, no acknowledgement. That is all there is.

== udp-ports/ports-sockets 3 | powershell | Who is listening?
> Get-NetTCPConnection -State Listen | Format-Table LocalAddress, LocalPort, OwningProcess
> Get-NetUDPEndpoint | Sort-Object LocalPort | Format-Table LocalAddress, LocalPort, OwningProcess
! `Get-Process -Id` with the number from the last column gives you the program’s name.

== app-services/dns-at-work 2 | powershell | Watch the time run down
> Resolve-DnsName example.com -Type A
> Start-Sleep 10; Resolve-DnsName example.com -Type A
> Clear-DnsClientCache
! The *TTL* of the second answer is about ten seconds lower: it came from the memory. After clearing, the question goes out again.

== app-services/dhcp-at-work 1 | wireshark:two-servers | An address without having one
> dhcp.option.dhcp == 1
= 1
> dhcp
= 5
! The Discover comes from 0.0.0.0 and goes to 255.255.255.255. Read the types in order. One offer too many? You will deal with that in the DHCP module.

== end-to-end/page-load 1 | wireshark:first-look | The interview question as a recording
> not icmp
= 14
! ARP, DNS, TCP handshake, HTTP, farewell: 14 packets in the order of the lesson. Explain each line aloud. If you can, you have the answer to the interview question.

== end-to-end/page-load 2 | powershell | Measure your own page
> Measure-Command { Resolve-DnsName example.com } | Select-Object TotalMilliseconds
> Measure-Command { Invoke-WebRequest https://example.com -UseBasicParsing } | Select-Object TotalMilliseconds
! Run both twice. The first time includes name lookup and handshakes. The second is often faster since names and connections are remembered.

== end-to-end/verify-everything 3 | powershell | Write a report automatically
> Start-Transcript report.txt
> Get-NetIPConfiguration; Test-NetConnection 9.9.9.9; Resolve-DnsName example.com
> Stop-Transcript
! report.txt now holds commands, results and times. Attach it to the ticket instead of a photo of the screen.
