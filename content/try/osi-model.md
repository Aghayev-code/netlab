== why-layers/layered-thinking 3 | wireshark:five-stacks | The layers are really there
> http
= 2
> tls
= 4
! Open one packet of each kind. Everything below TCP looks exactly the same. Only the top layer was exchanged: that is the advantage of layers.

== why-layers/osi-overview 1 | powershell | One command touches five layers
> Test-NetConnection example.com -Port 443 -InformationLevel Detailed
! Read it from bottom to top: *InterfaceAlias* (1 and 2), *SourceAddress* and *NetRoute* (3), *RemotePort* (4), *NameResolutionResults* (7).

== physical/physical-faults 2 | powershell | Read the counters of layer 1
> Get-NetAdapterStatistics | Format-List Name, ReceivedPacketErrors, ReceivedDiscardedPackets, ReceivedUnicastPackets
! Errors are damaged frames, discards are healthy ones that found no room. The first points to the cable, the second to overload.

== physical/physical-faults 3 | powershell | Did the link go down last night?
> Get-WinEvent -FilterHashtable @{LogName='System'; StartTime=(Get-Date).AddDays(-2)} | Where-Object Message -match 'network link' | Format-Table TimeCreated, ProviderName, Message
! Lines about a lost or restored link, with exact times. Many drivers write them, some do not. Drops at regular times point to a person, a machine or a timer.

== data-link/framing 1 | wireshark:ethernet-mix | The first 14 bytes
> frame.number == 8
= 1
! Click on *Ethernet II*. Destination, source and type together light up 14 bytes. The checksum at the end is missing, since the card removes it.

== data-link/l2-technologies 3 | wireshark:trunk | Other vehicle, same packet
> vlan
= 13
> icmp and not vlan
= 2
! Both groups carry an ordinary ping. Only the frame around it differs: one has a VLAN tag, the other has none.

== network-layer/logical-addressing 1 | powershell | Two addresses, two tasks
> Get-NetIPAddress -AddressFamily IPv4 | Format-Table InterfaceAlias, IPAddress, PrefixLength
> Get-NetAdapter | Format-Table Name, MacAddress
! At home and in the café the MAC address is usually the same (unless randomised), the IP address is not. One says who, the other where.

== network-layer/l3-functions 1 | wireshark:two-networks | Death by counting
> ip.dst == 10.9.9.9
= 8
> icmp.type == 11
= 1
! Watch the TTL column fall from 7 to 1. Then the last router reports “Time-to-live exceeded”. Without this counter, the packet would circle for ever.

== transport/transport-tasks 1 | powershell | One host, many conversations
> Get-NetTCPConnection -State Established | Group-Object RemotePort | Sort-Object Count -Descending
! All of them share your one IP address. The port numbers keep them apart. Most go to 443.

== transport/tcp-udp 1 | wireshark:five-stacks | Registered letter or postcard
> tcp.stream == 0
= 10
> udp
= 2
! TCP needs ten packets for one small page, with greeting and farewell. The DNS question over UDP needs two: ask, answer, done.

== session/session-faults 1 | wireshark:stuck-upload | Silence is ambiguous
> tcp.analysis.retransmission
= 5
! The sender repeats the same data five times. It cannot know whether the packet was lost, the answer was lost, or the other side is gone.

== presentation/encoding 1 | powershell | Bytes have no meaning
> [Text.Encoding]::UTF8.GetBytes('ə') -join ' '
> [Text.Encoding]::UTF8.GetString([byte[]](195, 188))
= 201 153
= ü
! One letter, two bytes. If a program reads them with the wrong table, two strange characters appear instead. You have certainly seen that in an e-mail.

== presentation/encryption-layer 1 | wireshark:five-stacks | Readable and unreadable
> http.request
= 1
> tls.app_data
= 3
! In the first packet you can read the host name and the browser. In the second group you see only the length.

== application-layer/app-protocols 2 | powershell | Look at the HTTP headers
> (Invoke-WebRequest http://example.com -UseBasicParsing).Headers
! These lines are never shown in the browser window. They say what kind of content comes, how old it is and how long it may be kept.

== application-layer/layer7-devices 3 | powershell | Different tests, different truths
> Test-NetConnection example.com
> Test-NetConnection example.com -Port 443
> (Invoke-WebRequest https://example.com -UseBasicParsing).StatusCode
! Layer 3, layer 4, layer 7. Each may succeed while the next one fails. A green ping says nothing about the website.

== encapsulation/down-the-stack 3 | wireshark:five-stacks | Where does 1460 come from?
> tcp.options.mss
= 4
! Open *TCP › Options › Maximum segment size*. 1460 = 1500 minus 20 bytes for IP and 20 for TCP.

== encapsulation/down-the-stack 1 | wireshark:known-sizes | Work it out first, then look
> udp
= 3
> tcp.len > 0
= 4
! Each UDP message has 8 + 20 + 14 = 42 bytes of headers. So 100 bytes of content become 142 in the column *Length*. Check it, and then work out the size for 500 bytes over TCP before you click on it.

== encapsulation/up-the-stack 1 | wireshark:two-networks | The router opens only two envelopes
> frame.number == 1 or frame.number == 2
= 2
! Compare both packets byte by byte in the lowest pane. Ethernet, TTL and header checksum differ. From ICMP on, everything is identical: the router did not look that far.

== osi-troubleshooting/methods 2 | powershell | One test for each layer
> Get-NetAdapter | Format-Table Name, Status
> Get-NetNeighbor -AddressFamily IPv4 -State Reachable
> Test-NetConnection 9.9.9.9
> Test-NetConnection example.com -Port 443
> Resolve-DnsName example.com
! Layers 1, 2, 3, 4 and 7 in this order. Save the five lines in a file. On the next fault you will know in a minute where to search.

== osi-troubleshooting/symptom-reading 2 | wireshark:three-answers | Three symptoms side by side
> tcp.flags.syn == 1 or tcp.flags.reset == 1
= 8
! SYN with SYN-ACK: it works. SYN with RST: no service. SYN, SYN, SYN, SYN: nobody answers. Learn these three pictures by heart.
