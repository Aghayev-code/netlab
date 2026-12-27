== why-subnet/broadcast-and-performance 1 | wireshark:wrong-mask | Who has to listen?
> eth.dst == ff:ff:ff:ff:ff:ff
= 8
! Every device in the subnet had to read these eight frames. In a network with 2,000 devices, that happens all day long.

== why-subnet/boundaries 3 | powershell | Test a boundary
> foreach ($p in 80, 443, 445, 3389) { Test-NetConnection 192.168.20.10 -Port $p | Select-Object RemotePort, TcpTestSucceeded }
! Use a host behind your own boundary. Ports that should be closed must show *False*. A boundary that nobody has tested is only a wish.

== binary-method/borrowing-bits 2 | powershell | The powers of two
> 1..8 | ForEach-Object { "$_ bits: $([math]::Pow(2, $_)) subnets, $([math]::Pow(2, 8 - $_)) addresses each" }
= 1 bits: 2 subnets, 128 addresses each
= 2 bits: 4 subnets, 64 addresses each
= 3 bits: 8 subnets, 32 addresses each
= 4 bits: 16 subnets, 16 addresses each
= 5 bits: 32 subnets, 8 addresses each
= 6 bits: 64 subnets, 4 addresses each
= 7 bits: 128 subnets, 2 addresses each
= 8 bits: 256 subnets, 1 addresses each
! The two numbers always multiply to 256. Every borrowed bit doubles one and halves the other.

== binary-method/and-in-binary 1 | powershell | AND, one octet
> '{0} AND {1} = {2}' -f 77, 192, (77 -band 192)
> [Convert]::ToString(77, 2).PadLeft(8, '0'); [Convert]::ToString(192, 2); [Convert]::ToString(64, 2).PadLeft(8, '0')
= 77 AND 192 = 64
= 01001101
= 11000000
= 01000000
! Look at the three lines below each other: a 1 remains only where both have a 1.

== block-size/fourth-octet 2 | powershell | Check the three steps
> $ip = 77; $mask = 192; $size = 256 - $mask; $net = [math]::Floor($ip / $size) * $size
> "network .$net  broadcast .$($net + $size - 1)  hosts .$($net + 1) to .$($net + $size - 2)"
= network .64  broadcast .127  hosts .65 to .126
! Replace 77 and 192 by the values of your exercise. Calculate by hand first and use the script only for checking.

== block-size/second-third-octet 2 | powershell | The same for the third octet
> $o = 45; $size = 256 - 240; $n = [math]::Floor($o / $size) * $size
> "172.16.$n.0/20 to 172.16.$($n + $size - 1).255"
= 172.16.32.0/20 to 172.16.47.255
! Only the place has moved. In a /20 the block size 16 counts in the third octet.

== subnet-requirements/hosts-first 1 | powershell | From hosts to prefix
> foreach ($h in 2, 25, 60, 120, 500) { $b = [math]::Ceiling([math]::Log($h + 2, 2)); "$h hosts: /$(32 - $b)" }
= 2 hosts: /30
= 25 hosts: /27
= 60 hosts: /26
= 120 hosts: /25
= 500 hosts: /23
! The +2 is for network and broadcast address. Add your own reserve to the number of hosts first.

== flsm/dividing-evenly 1 | powershell | Let the table be written
> 0..7 | ForEach-Object { "subnet $($_): 10.0.0.$($_ * 32)/27" }
= subnet 0: 10.0.0.0/27
= subnet 1: 10.0.0.32/27
= subnet 2: 10.0.0.64/27
= subnet 3: 10.0.0.96/27
= subnet 4: 10.0.0.128/27
= subnet 5: 10.0.0.160/27
= subnet 6: 10.0.0.192/27
= subnet 7: 10.0.0.224/27
! Eight subnets of 32 addresses. Now predict the third one of a /28 division, and check by changing 32 to 16.

== vlsm/links-and-overlap 2 | powershell | Do two subnets overlap?
> function Span($n, $p) { $b = ([ipaddress]$n).GetAddressBytes(); [array]::Reverse($b); $s = [BitConverter]::ToUInt32($b, 0); $s, ($s + [math]::Pow(2, 32 - $p) - 1) }
> $a = Span 10.1.0.64 26; $b = Span 10.1.0.96 27; ($a[0] -le $b[1]) -and ($b[0] -le $a[1])
= True
! *True*: 10.1.0.96/27 lies inside 10.1.0.64/26. Two ranges overlap if each begins before the other ends.

== summarisation/finding-summary 1 | powershell | Look for the common beginning
> 168..175 | ForEach-Object { "$_  $([Convert]::ToString($_, 2))" }
= 168  10101000
= 169  10101001
= 170  10101010
= 171  10101011
= 172  10101100
= 173  10101101
= 174  10101110
= 175  10101111
! The first five bits are equal in all eight lines, the last three run through every combination. So 192.168.168.0/21 covers them exactly.

== wildcard-masks/wildcard-basics 1 | powershell | From mask to wildcard
> ('255.255.255.224'.Split('.') | ForEach-Object { 255 - [int]$_ }) -join '.'
= 0.0.0.31
! 255 minus each octet, that is all. Watch out: 0 means “must match”, the other way round from a mask.

== subnet-troubleshooting/asymmetric-overlap 1 | wireshark:wrong-mask | Two views of the same cable
> ip.src == 192.168.50.71 or arp.src.proto_ipv4 == 192.168.50.71
= 7
! This PC believes that .140 is its neighbour and that the broadcast ends in .255. Both fit a /24, although a /26 applies here.

== subnet-troubleshooting/migration 1 | powershell | Before and after enlarging
> Get-NetIPAddress -AddressFamily IPv4 | Where-Object PrefixOrigin -eq Dhcp | Format-Table IPAddress, PrefixLength
> ipconfig /renew
! Check on some PCs whether the new prefix length has arrived. Devices with fixed addresses do not get it by themselves. They are the typical leftovers.

== subnetting-mastery/shortcuts 4 | powershell | An endless trainer
> $ip = Get-Random -Maximum 255; $p = Get-Random -Minimum 25 -Maximum 31; $s = [math]::Pow(2, 32 - $p)
> $a = Read-Host "Network of 192.168.1.$ip/$p, last octet"
> if ($a -eq [math]::Floor($ip / $s) * $s) { 'Right' } else { "No: $([math]::Floor($ip / $s) * $s)" }
! Ten tasks a day for two weeks are better than two hours before the exam. Aim for under ten seconds each.
