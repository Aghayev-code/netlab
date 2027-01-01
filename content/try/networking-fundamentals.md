== what-is-a-network/parts-of-a-network 1 | powershell | Find the three ingredients on your own PC
> Get-NetAdapter -Physical | Format-Table Name, Status, LinkSpeed, MediaType
> Get-NetIPConfiguration
! The adapter is the host’s door, *MediaType* the link, and the IPv4 address with its gateway follows the rules. All three ingredients are in two outputs.

== what-is-a-network/how-networks-grew 3 | powershell | Use the Internet without the Web
> Test-NetConnection pop.gmail.com -Port 995
> Test-NetConnection example.com -Port 443
! Port 995 is mail and has nothing to do with web pages, port 443 is the Web. Both travel over the same Internet. *TcpTestSucceeded: True* means that the service answered.

== network-types/by-size 1 | powershell | Leave your LAN, step by step
> Test-NetConnection 9.9.9.9 -TraceRoute
! The first address is your own gateway, the end of your LAN. Everything after it belongs to someone else: that is the WAN.

== network-types/by-access 2 | powershell | Is a private tunnel active?
> Get-NetAdapter | Where-Object InterfaceDescription -match 'VPN|TAP|WireGuard|WAN Miniport' | Format-Table Name, Status
> Get-NetRoute -DestinationPrefix 0.0.0.0/0 | Format-Table InterfaceAlias, NextHop, RouteMetric
! Run the second command with the VPN off and on. If a new line appears, your traffic now takes the private tunnel.

== topologies/logical-topologies 2 | wireshark:hub-or-switch | See a star behave like a bus
> eth.addr == 02:00:5e:00:00:0b and eth.addr == 02:00:5e:00:00:0c
= 9
! These are private frames between two *other* devices, yet a third one recorded them. So a hub stood in the middle. After a real switch, this filter would stay empty.

== media/copper-and-fibre 4 | powershell | What did your cable really achieve?
> Get-NetAdapter -Physical | Where-Object Status -eq Up | Format-Table Name, MediaType, LinkSpeed, FullDuplex
! 1 Gbps needs all four pairs. If you read 100 Mbps between two gigabit devices, one pair in the cable is probably broken.

== media/radio 3 | powershell | Read your Wi-Fi signal
> netsh wlan show interfaces
! Note *Signal*, *Channel* and *Receive rate*. Walk two rooms away and run it again: the signal falls first, and the rate follows. If Windows refuses, switch on location access for the terminal.

== packets/packet-switching 2 | wireshark:first-look | Watch a web page travel in pieces
> tcp
= 10
> http
= 2
! One small page needed ten TCP packets, but only two of them carry the question and the answer. The others open, confirm and close.

== packets/encapsulation-intro 1 | wireshark:five-stacks | Open the envelopes one by one
> frame.number == 10
= 1
! Click on the packet. The middle pane shows the layers from outside to inside: Ethernet, IP, TCP, HTTP. Click on each and watch which bytes light up below.

== packets/encapsulation-intro 3 | powershell | Calculate the overhead yourself
> [math]::Round(1460 / 1538 * 100, 1)
> [math]::Round(10 / (10 + 40 + 38) * 100, 1)
= 94.9
= 11.4
! A full packet carries about 95 percent content. Ten typed characters need 78 bytes of packaging and reach 11 percent.

== addresses/mac-ip-port 1 | wireshark:first-look | Three addresses in one packet
> frame.number == 8
= 1
! Ethernet II shows the MAC address of the *next* device, IPv4 the *final* host, and TCP the port 80 of the *program*. Three questions, three answers.

== addresses/names 3 | powershell | Name fault or network fault?
> Resolve-DnsName example.com
> Test-NetConnection 9.9.9.9
! If the second works and the first does not, your network is fine and the name service is broken. Remember this pair: it solves half of all “no Internet” calls.

== numbers/binary 2 | powershell | Check your conversion
> [Convert]::ToString(192, 2)
> [Convert]::ToInt32('10101100', 2)
= 11000000
= 172
! First calculate on paper, then compare. Change the numbers and repeat until you no longer need the computer.

== numbers/hexadecimal 2 | powershell | Decimal and hexadecimal
> '{0:X2}' -f 172
> [Convert]::ToInt32('FF', 16)
= AC
= 255
! Two hex digits are always exactly one byte. That is why a MAC address has six pairs.

== performance/bandwidth 2 | powershell | How long will the download take?
> [math]::Round(4GB * 8 / 100e6 / 60, 1)
= 5.7
! 4 GB over 100 Mbit/s takes almost six minutes. Replace 100e6 by your own rate. The “times 8” is what most people forget.

== performance/bandwidth 4 | powershell | Convert a measured download
> [math]::Round(22068596 * 8 / 14.72 / 1e6, 1)
= 12
> [math]::Round(22068596 / 14.72 / 1MB, 2)
= 1.43
! First megabits per second, then what Windows calls “MB/s”. In PowerShell `1MB` means 1 048 576, so it is really a MiB. Put in the size and the time of a download of your own.

== performance/latency 1 | powershell | Near and far
> ping -n 10 9.9.9.9
> ping -n 10 www.gov.au
! Compare the *Average* lines. No new cable will make the far one fast: light itself needs time. If a large provider answers from a nearby copy, the difference is small. Try other countries.

== communication/patterns 2 | wireshark:ethernet-mix | One, all or some
> eth.dst == ff:ff:ff:ff:ff:ff
= 2
> eth.dst.ig == 1 and not eth.dst == ff:ff:ff:ff:ff:ff
= 3
> eth.dst.ig == 0
= 6
! The first filter shows broadcast (all), the second multicast (some), the third unicast (one). Eleven packets, all three patterns.

== communication/standards 3 | wireshark | From a field to its RFC
Record a few seconds while you open a website.
> dns or tcp.flags.syn == 1
! Click on any field and look at the bottom left: Wireshark shows its official name. Search the web for this name together with “RFC” and you hold the document that defines it.

== first-network/host-configuration 1 | powershell | Your four settings
> Get-NetIPConfiguration -Detailed
> (Get-NetIPAddress -AddressFamily IPv4).PrefixLength
! Find address, prefix length, gateway and DNS server. Write them down. You will need them in almost every later lesson.

== first-network/host-configuration 2 | powershell | Local or remote?
> Find-NetRoute -RemoteIPAddress 9.9.9.9 | Format-Table IPAddress, NextHop, InterfaceAlias
! A *NextHop* with your router’s address means remote. Repeat it with the address of your printer or phone: 0.0.0.0 means local, no router needed.

== first-network/testing 2 | powershell | From near to far
> ping 127.0.0.1
> ping @(Get-NetRoute 0.0.0.0/0 | Sort-Object RouteMetric)[0].NextHop
> ping 9.9.9.9
> ping example.com
! Your own software, your router, the Internet, the name service. The first line that fails tells you where to look.

== standards-and-documents/who-decides 1 | wireshark | Which body stands behind which layer?
Record a few seconds while you open a website, and select one packet.
> tcp.port == 443
! Name the source for each line in the middle of the window: *Ethernet II* IEEE, *Internet Protocol* and *Transmission Control Protocol* IETF, the 443 in the port line IANA.

== standards-and-documents/read-an-rfc 1 | powershell | Read only the head
> $t = (Invoke-WebRequest https://www.rfc-editor.org/rfc/rfc9293.txt).Content
> $t -split "`n" | Select-Object -First 12
! You see the STD number, the date, “Obsoletes” and “Updates”. Replace 9293 by 793: the old text does not mention its successor anywhere. Only the info page does.

== standards-and-documents/read-an-rfc 3 | powershell | Search a rule in one line
> $t = (Invoke-WebRequest https://www.rfc-editor.org/rfc/rfc1918.txt).Content
> $t -split "`n" | Select-String '255\.255 '
! Three lines remain: the three private blocks with their first and last address. That is the whole proof for most arguments about “private or public”.

== your-lab/three-places 2 | powershell | Can Wireshark listen?
> Get-Service npcap
> & 'C:\Program Files\Wireshark\tshark.exe' -D
! The service must be *Running*, and the second command lists the interfaces. If the list is empty, install Wireshark again and accept Npcap.

== your-lab/three-places 3 | powershell | A photo of your settings
> ipconfig /all | Out-File $HOME\before.txt
> Compare-Object (Get-Content $HOME\before.txt) (ipconfig /all)
! No output means: nothing has changed. Repeat the second line after every experiment, and you see at a glance what you still have to set back.

== your-lab/may-i 2 | wireshark:first-look | What does this file reveal about a person?
> dns
= 2
> http
= 2
! From a handful of packets you learn which site somebody visited, and even which page, because HTTP is not encrypted. With HTTPS the name would remain, but the page would not.
