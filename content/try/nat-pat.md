== nat-motivation/scarcity-and-terms 3 | wireshark:inside-outside | Inside local, inside global
> ip.src == 192.168.1.10 and tcp.flags.syn == 1
= 1
> ip.src == 203.0.113.5 and tcp.srcport == 50000 and tcp.flags.syn == 1
= 1
! The same PC twice. The first address is *inside local*, the second *inside global*. The web server 198.51.100.25 is *outside global*.

== nat-motivation/scarcity-and-terms 2 | powershell | Who are you outside?
> (Get-NetIPAddress -AddressFamily IPv4 | Where-Object PrefixOrigin -ne WellKnown).IPAddress
> Invoke-RestMethod https://api.ipify.org
! Two different answers: your router translates. The second command asks an external website, which sees only your public address.

== static-nat/directions-and-limits 3 | powershell | Test from outside
Use the hotspot of your phone, so that you really come from outside.
> Test-NetConnection www.example.com -Port 443
! Insert your own public name. From inside, a wrong rule often looks right. Only the test from outside counts.

== dynamic-nat/timeouts 1 | powershell | Quiet connections
> Get-NetTCPConnection -State Established | Sort-Object CreationTime | Select-Object -First 5 CreationTime, RemoteAddress, RemotePort
! The oldest connections are the ones a short NAT timeout hits first.

== pat/port-mapping 1 | wireshark:inside-outside | The coat-check number
> tcp.srcport == 62001 or tcp.dstport == 62001
= 4
> ip.addr == 192.168.1.11
= 4
! Outside the port is 62001, inside 50000. Write down the line of the translation table that connects the two.

== pat/port-mapping 2 | wireshark:inside-outside | The collision
> tcp.srcport == 50000 and tcp.flags.syn == 1
= 3
! Two PCs, .10 and .11, chose the same port. The third packet is .10 behind the router: it was first and keeps its number.

== pat/capacity-and-icmp 1 | powershell | How many connections do you need?
> (Get-NetTCPConnection -State Established).Count + (Get-NetUDPEndpoint).Count
> [math]::Floor(64512 / 200)
! The first is an estimate for your PC now. The second: with 200 connections each, one public address is enough for 322 PCs.

== pat/capacity-and-icmp 2 | wireshark:first-look | Ping has no ports
> icmp.ident == 1
= 4
! In the ICMP header you find an *Identifier* instead of ports. The router uses this number to assign the replies.

== port-forwarding/destination-nat 2 | powershell | The checklist as commands
> Get-NetTCPConnection -State Listen -LocalPort 443
> Test-NetConnection 192.168.1.80 -Port 443
> Get-NetFirewallRule -Enabled True -Direction Inbound | Get-NetFirewallPortFilter | Where-Object LocalPort -eq 443
! The first and third on the server, the second on another PC in the LAN. Only if all three are right is it worth looking at the router.

== port-forwarding/hairpin-and-upnp 3 | wireshark | Who asks for open doors?
Record for a few minutes in your home network while a console or camera starts.
> ssdp
> http.request.method == "M-SEARCH" or http contains "AddPortMapping"
! *M-SEARCH* looks for devices such as your router. *AddPortMapping* would be the actual request to open a port.

== nat-tables/table-and-timers 2 | powershell | Your own table
> Get-NetTCPConnection -State Established | Group-Object RemoteAddress | Sort-Object Count -Descending | Select-Object -First 8 Count, Name
! Many connections to one server are normal for web pages. Many *different* targets on the same port would be a reason to look more closely.

== nat-tables/logs-to-users 2 | powershell | One hour makes the wrong person guilty
> $utc = [datetime]::SpecifyKind([datetime]'2026-03-14 21:07:33', 'Utc')
> $utc.ToLocalTime(); (Get-Date).ToUniversalTime()
! First convert the time of the complaint into your time zone, and only then search the log.

== nat-problems/payload-addresses 1 | wireshark:inside-outside | Envelope changed, letter unchanged
> http.request.uri == "/11"
= 2
! Compare both packets: IP address and port differ, the text of the request is identical. An address *in the text* would therefore remain wrong.

== nat-problems/traversal 1 | powershell | Two PCs, one meeting point
> Get-NetUDPEndpoint | Where-Object OwningProcess -in (Get-Process | Where-Object ProcessName -match 'Teams|Zoom|chrome|msedge|firefox').Id | Format-Table LocalAddress, LocalPort
! Run it during a video call. These are the UDP ports through which the programs try to find a direct way.

== cgnat/double-translation 2 | powershell | Are you behind two NATs?
> (Test-NetConnection 9.9.9.9 -TraceRoute).TraceRoute | Select-Object -First 4
> function Test-CgnatAddress($a) { $b = $a.Split('.'); [int]$b[0] -eq 100 -and [int]$b[1] -ge 64 -and [int]$b[1] -le 127 }
> Test-CgnatAddress '100.72.4.9'
! If one of the first addresses lies between 100.64 and 100.127, your provider translates again. Then port forwarding at home is useless.

== cgnat/port-blocks 1 | powershell | Customers per address
> [math]::Floor(64512 / 1024)
> [math]::Ceiling(100000 / 63)
= 63
= 1588
! 63 customers share one address, 1,588 addresses are enough for 100,000 customers. Calculate it for blocks of 2,048 as well.

== nat-ipv6/nat64-dns64 1 | powershell | Build a NAT64 address
> $h = '198.51.100.7'.Split('.') | ForEach-Object { '{0:x2}' -f [int]$_ }
> "64:ff9b::$($h[0])$($h[1]):$($h[2])$($h[3])"
> Resolve-DnsName ipv4only.arpa -Type AAAA
! The IPv4 address stands in the last 32 bits. If the last command returns AAAA records, your network uses DNS64.

== nat-troubleshooting/order-of-operations 3 | wireshark:inside-outside | Both sides at the same time
> tcp.flags.syn == 1 and tcp.flags.ack == 0
= 6
! Six SYNs for three connections: each once inside and once outside, 0.1 ms apart. If the second one were missing, the router would be the culprit.

== nat-troubleshooting/overlapping-networks 1 | powershell | Local or through the tunnel?
> Find-NetRoute -RemoteIPAddress 192.168.1.50 | Format-Table InterfaceAlias, NextHop
> Find-NetRoute -RemoteIPAddress 10.102.1.50 | Format-Table InterfaceAlias, NextHop
! With overlapping networks the first shows your LAN card, although you mean the other company. The substitute address goes to the right place.


== port-forwarding/nat-on-linux 2 | powershell | Read a conntrack line
> $line = 'src=192.168.50.12 dst=203.0.113.9 sport=50000 dport=8080 src=203.0.113.9 dst=203.0.113.2 sport=8080 dport=26673'
> $v = [regex]::Matches($line, '=(\S+)') | ForEach-Object { $_.Groups[1].Value }
> "$($v[0]):$($v[2]) -> $($v[5]):$($v[7])"
= 192.168.50.12:50000 -> 203.0.113.2:26673
! Sender from the first half, recipient of the reply from the second: this pair is the translation. With one line per entry you can search a whole table.

== nat-problems/helpers 2 | powershell | Which port does the PC mean?
> $n = '192,168,50,11,195,203' -split ','
> "$($n[0..3] -join '.'):$([int]$n[4] * 256 + [int]$n[5])"
= 192.168.50.11:50123
! If you read a private address here in a capture outside, no helper has corrected the line.

== nat-traversal/nat-behaviour 3 | wireshark:hole-punch | Same port or a new one?
> ip.src == 203.0.113.9 and udp.srcport == 40100
= 7
> ip.src == 203.0.113.50 and udp.srcport == 40200
= 1
> ip.src == 203.0.113.50 and udp.srcport == 40201
= 4
! 203.0.113.9 uses port 40100 for the STUN server and for the partner. 203.0.113.50 changes: 40200 for the server, 40201 for the partner. Here hole punching has no chance.

== nat-troubleshooting/both-sides 2 | wireshark:inside-outside | The marker that stays
> tcp.flags.syn == 1 and tcp.flags.ack == 0
= 6
> tcp.seq_raw == 206618624
= 2
! The SYN of 192.168.1.12 occurs twice with the same raw number: once with the private source, once with the public one. This is one packet, before and after the router.
