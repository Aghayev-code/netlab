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

== tcp-connection/teardown 4 | powershell | Read the states
> Get-NetTCPConnection | Group-Object State | Sort-Object Count -Descending
! *TimeWait* is normal after closing. Hundreds of *CloseWait* point to a program that forgets to close. Many *SynSent* mean that somebody does not answer.

== tcp-reliability/seq-ack 1 | wireshark:first-look | Counting bytes
> tcp.len > 0
= 2
> frame.number == 9
= 1
! The request carries 82 bytes, starting at 1. The next acknowledgement says 83: “I have everything up to 82, send me 83.”

== tcp-reliability/windows 3 | powershell | How much fits into the line?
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

== tcp-segment/header-in-detail 4 | wireshark:tcp-stories | Full segments and long headers
> tcp.len == 1448
= 6
> tcp.hdr_len > 20
= 12
! Every full segment of the download carries 1448 bytes. Open some of the twelve long headers: in eight of them the extra bytes are agreements made while opening the connection, in the other four they report a gap.

== tcp-segment/options 3 | wireshark:tcp-stories | Options only in the SYN
> tcp.options.wscale
= 4
> tcp.options.wscale and tcp.flags.syn == 0
= 0
> frame.number == 3
= 1
! Packet 3 shows *Window: 502* and below it *Calculated window size: 64256*. Wireshark has remembered the factor 128 from the SYN. Without packets 1 and 2 it could not calculate this.

== tcp-connection/broken-connections 2 | wireshark:tcp-stories | One dies loudly, one silently
> tcp.flags.reset == 1
= 1
> tcp.stream == 3 and tcp.analysis.retransmission
= 5
! The first connection is broken off, and the program learns of it at once. In the second, five repetitions remain unanswered after an hour of silence, and nobody says a word.

== tcp-connection/broken-connections 4 | powershell | How old are your connections?
> Get-NetTCPConnection -State Established | Sort-Object CreationTime | Select-Object -First 5 CreationTime, RemoteAddress, RemotePort, OwningProcess
! The oldest ones have often been quiet for a long time. They survive only if the program sends a sign of life now and then. Look up the program with `Get-Process -Id`.

== tcp-reliability/retransmission 2 | powershell | Calculate the timer
> $srtt = 100; $var = 50
> foreach ($r in 140, 100, 100) { $var = 0.75 * $var + 0.25 * [math]::Abs($srtt - $r); $srtt = 0.875 * $srtt + 0.125 * $r; [math]::Round($srtt + 4 * $var) }
= 295
= 252
= 219
! After one restless measurement the timer calms down again, step by step. Insert 500 as the last value and watch how strongly a single outlier acts.

== tcp-reliability/retransmission 4 | wireshark:tcp-stories | One gap, four complaints, one repetition
> tcp.analysis.duplicate_ack
= 4
> tcp.options.sack_le
= 4
> tcp.stream == 0 and tcp.analysis.retransmission
= 1
! Open packet 15 and look at the SACK option: left edge 2897, right edge 8689. The acknowledgement number is still 1449. Exactly the piece between 1449 and 2897 is missing.

== tcp-reliability/windows 4 | wireshark:tcp-stories | The receiver says stop
> tcp.analysis.zero_window
= 3
> tcp.analysis.window_update
= 1
! The PC reports window 0 three times, and about one second later it has room again. Wireshark labels the sender’s probes *Keep-Alive*, because they look exactly the same from outside.

== tcp-congestion/slow-start 4 | powershell | How many round trips does a file need?
> $segments = [math]::Ceiling(1MB / 1460); $window = 10; $trips = 0
> while ($segments -gt 0) { $segments -= $window; $window *= 2; $trips++ }
> "$trips round trips"
= 7 round trips
! This holds without loss and with a receive window that is large enough. With 20 ms per round trip that is 0.14 seconds, with 200 ms it is 1.4 seconds, on the same line.

== tcp-congestion/modern-congestion 3 | powershell | Which method does your Windows use?
> Get-NetTCPSetting | Format-Table SettingName, CongestionProvider, InitialCongestionWindow
! On current Windows versions you usually see CUBIC for connections to the Internet. This applies only to what *you* send. For a download, the setting of the server counts.

== tcp-congestion/modern-congestion 4 | powershell | Is your queue too long?
> ping -n 30 9.9.9.9
! Start a large upload to your own cloud storage after ten answers, and stop it after twenty. If the time rises from perhaps 15 ms to several hundred, you have found bufferbloat in your own line.

== modern-transport/head-of-line 1 | powershell | How many connections per server?
> Get-NetTCPConnection -RemotePort 443 -State Established | Group-Object RemoteAddress | Sort-Object Count -Descending | Select-Object -First 5 Count, Name
! Open a page with many pictures first. With HTTP/2 a single connection per server is often enough. If a server is missing entirely although its page is open, the page probably came over UDP.

== modern-transport/quic-http3 4 | powershell | Does the server offer HTTP/3?
> (Invoke-WebRequest https://www.cloudflare.com -UseBasicParsing).Headers['Alt-Svc']
! If the answer contains `h3`, the server offers HTTP/3 on the port behind it. `ma` is the number of seconds for which the browser may remember this. If nothing appears, the server does not announce it in this way.

== modern-transport/quic-http3 5 | wireshark | Find QUIC on your own line
Start recording, open a large video platform in the browser, and stop after ten seconds.
> quic
> tcp.port == 443
! Compare how many packets remain with each filter. In the first QUIC packets Wireshark can still show the server name. After that it says only *Protected Payload*.

== packet-reading/decode-bytes 2 | powershell | Two bytes become a port
> $b = '01 bb' -split ' ' | ForEach-Object { [Convert]::ToInt32($_, 16) }
> $b[0] * 256 + $b[1]
= 443
! Insert `00 35`, `0d 3d` or `1f 90` and say beforehand which service it could be. The larger half always comes first.

== packet-reading/decode-bytes 3 | wireshark:tcp-stories | Filter by raw bytes
> frame[12:2] == 08:00
= 50
> ip[9] == 06
= 50
> tcp[13] == 02
= 4
! You have just built a filter without using a single field name. All fifty packets are IPv4 with TCP, and four of them open a connection.

== packet-reading/follow-conversation 1 | wireshark:tcp-stories | Fifty packets, four conversations
Open **Statistics › Conversations › TCP** first.
> tcp.stream == 0
= 17
> tcp.stream == 1
= 14
> tcp.stream == 2
= 6
> tcp.stream == 3
= 13
! Nothing is left over: 17 + 14 + 6 + 13 = 50. From now on you read four short stories instead of one long list.

== tcpip-troubleshooting/reading-failures 3 | powershell | Quick no, slow silence
> (Measure-Command { Test-NetConnection 127.0.0.1 -Port 9 }).TotalSeconds
> (Measure-Command { Test-NetConnection 192.0.2.1 -Port 443 }).TotalSeconds
! 192.0.2.1 is a documentation address that nobody uses. Your own computer refuses after a moment; Windows asks a few more times before it believes the refusal. The other attempt takes much longer: nobody answers there.

== tcpip-troubleshooting/layer-method 3 | powershell | Ask without sending anything
> Find-NetRoute -RemoteIPAddress 9.9.9.9 | Select-Object -Last 1 NextHop, InterfaceAlias
> Find-NetRoute -RemoteIPAddress 127.0.0.1 | Select-Object -Last 1 NextHop, InterfaceAlias
! Windows tells you which way it would take. With a VPN switched on, the answer often changes, and this explains many a “strange” fault.
