== dhcp-messages/packet-fields 1 | wireshark:two-servers | Fill in the form
> dhcp.type == 1
= 2
> dhcp.type == 2
= 3
! Open a packet of each kind. In the question, *Your IP address* is 0.0.0.0, in the answer it is filled in. It is the same form.

== dhcp-messages/packet-fields 2 | wireshark:two-servers | One number holds it together
> dhcp.id == 0x3903f326
= 5
! All five messages have the same transaction ID. If ten PCs start at the same time, this number separates the conversations.

== dhcp-messages/message-types 1 | wireshark | Record your own conversation
Start recording, then run `ipconfig /release` and `ipconfig /renew`.
> dhcp
! Release, Discover, Offer, Request, ACK. Then run only `/renew` again: Request and ACK are enough now.

== lease-lifecycle/t1-t2-expiry 1 | powershell | When does your address expire?
> ipconfig /all | Select-String 'Lease'
> Get-NetIPAddress -AddressFamily IPv4 | Where-Object PrefixOrigin -eq Dhcp | Format-Table IPAddress, ValidLifetime
! Divide the whole lease by two. At that time your PC asks for an extension, without you noticing. On a Windows in another language, search for its word for lease.

== lease-lifecycle/choosing-lease-times 1 | powershell | How many addresses are occupied?
> $visitorsPerHour = 60; $leaseHours = 8
> "occupied: $($visitorsPerHour * $leaseHours)"
> "with a one-hour lease: $($visitorsPerHour * 1)"
= occupied: 480
= with a one-hour lease: 60
! With 8 hours, a /24 is too small, with one hour it is easily enough. The number of visitors is the same.

== dhcp-scopes/ranges-and-reservations 1 | powershell | Which addresses are in use?
> 1..30 | ForEach-Object { ping -n 1 -w 150 "192.168.1.$_" | Out-Null }
> Get-NetNeighbor -AddressFamily IPv4 | Where-Object LinkLayerAddress -notin '00-00-00-00-00-00', 'FF-FF-FF-FF-FF-FF' | Sort-Object { [version]$_.IPAddress } | Format-Table IPAddress, LinkLayerAddress
! Only in your own network. Compare the list with the pool: a device with a fixed address inside the pool is a conflict waiting to happen.

== dhcp-scopes/utilisation 1 | powershell | Ask a Windows DHCP server
On the server, or with the DHCP tools installed.
> Get-DhcpServerv4ScopeStatistics | Format-Table ScopeId, Free, InUse, PercentageInUse
! Warn at 80 percent. At 100 percent the telephone is faster than the monitoring.

== dhcp-options/essential-options 1 | wireshark:two-servers | Find the options by number
> dhcp.option.router == 192.168.1.66
= 2
> dhcp.option.router == 192.168.1.1
= 1
! Option 3 is the gateway, 6 the DNS server, 51 the lease time. Compare them in both offers: one of them wants to control your traffic.

== dhcp-options/essential-options 3 | powershell | Which value did the option set?
> Get-NetIPConfiguration
> Get-DnsClient | Format-Table InterfaceAlias, ConnectionSpecificSuffix
! Gateway from option 3, DNS server from option 6, suffix from option 15. If one is wrong, you know which line on the server to look at.

== dhcp-relay/relay-and-giaddr 2 | wireshark:two-servers | Is a relay involved?
> dhcp.ip.relay == 0.0.0.0
= 5
! All messages show 0.0.0.0: client and servers are in the same network. If a gateway’s address stood here, the server would choose the pool by it.

== dhcp-security/rogue-and-starvation 2 | powershell | Who gave you your address?
> ipconfig /all | Select-String 'DHCP Server'
> Get-CimInstance Win32_NetworkAdapterConfiguration | Where-Object DHCPEnabled | Format-Table Description, DHCPServer, DHCPLeaseExpires
! Compare the address with the server you expect. If some PCs show another one, there is a second server in the building.

== dhcp-security/rogue-and-starvation 1 | wireshark:two-servers | First come, first served
> dhcp.option.dhcp == 2 or dhcp.option.dhcp == 3
= 3
! The wrong server answers after 0.8 ms, the right one after 7.8 ms. The client takes the first. Nothing more is needed for this attack.

== dhcpv6/duid-and-sarr 3 | powershell | Your DUID
> ipconfig /all | Select-String 'DUID|IAID'
! One identifier for the whole PC. That is why a reservation by MAC address, as with IPv4, does not work here.

== dhcp-dns-integration/dynamic-updates 1 | powershell | Does your name lead to you?
> Resolve-DnsName $env:COMPUTERNAME
> Get-DnsClient | Format-Table InterfaceAlias, RegisterThisConnectionsAddress
! *True* means that the PC registers itself in DNS. In a company, the first command should show today’s address and not last week’s.

== dhcp-troubleshooting/missing-message 1 | wireshark | Where does it break off?
Record while `ipconfig /renew` is running.
> dhcp.option.dhcp
! Only Discover: no server hears you. Discover and Offer without ACK: address taken or offer not accepted. Request with NAK: wrong network. Four messages: DHCP is innocent.

== dhcp-troubleshooting/missing-message 2 | powershell | 169.254 on sight
> Get-NetIPAddress -AddressFamily IPv4 | Where-Object IPAddress -like '169.254.*' | Format-Table InterfaceAlias, AddressState
> Get-NetAdapter | Format-Table Name, Status
! Ignore adapters that are not connected. One that is *Up* with such an address asked and got no answer.

== dhcp-troubleshooting/partial-and-intermittent 2 | powershell | Read the clock
> Get-WinEvent -LogName 'Microsoft-Windows-Dhcp-Client/Admin' -MaxEvents 20 | Format-Table TimeCreated, Id, Message -Wrap
! Faults with exact times. If they repeat at the interval of half the lease, you have the connection.

== dhcp-high-availability/split-and-failover 2 | powershell | Is half enough?
> $pool = 200; $devices = 130
> foreach ($s in 0.5, 0.8) { "split $($s * 100)/$((1 - $s) * 100): smaller half $([math]::Round($pool * (1 - $s))) for $devices devices" }
= split 50/50: smaller half 100 for 130 devices
= split 80/20: smaller half 40 for 130 devices
! If the larger server fails, the smaller half has to be sufficient, at least until the leases run out. Here neither is. Failover with synchronisation shares the whole pool.

== dhcp-high-availability/backup-and-restore 2 | powershell | Back up a Windows DHCP server
On the server, or with the DHCP tools installed.
> Export-DhcpServer -File C:\Backup\dhcp.xml -Leases
> Get-Item C:\Backup\dhcp.xml | Format-List Length, LastWriteTime
! `-Leases` is decisive. Without it, the new server knows the ranges but not who is already using which address.


== dhcp-server-setup/kea-from-zero 1 | powershell | Check the plan before typing it
> $fixed = 1, 2, 60, 120; $pool = 100..199
> $fixed | Where-Object { $pool -contains $_ }
= 120
! The fixed address .120 lies in the pool. Found on paper, this costs a minute. Found by a Decline, it costs a morning.

== dhcp-server-setup/windows-and-router 2 | powershell | What is left after the exclusions?
> $left = 1..254 | Where-Object { $_ -notin 1..99 -and $_ -notin 200..254 }
> "$($left[0]) to $($left[-1]): $($left.Count) addresses"
= 100 to 199: 100 addresses
! This is how a Cisco router calculates: the whole subnet minus the exclusions. Compare the result with your plan before you enter the pool.

== dhcp-troubleshooting/log-beside-capture 2 | wireshark:lease-trouble | From the log line to the packets
> dhcp.id == 0x303b5234
= 4
> dhcp.option.dhcp == 6
= 1
> dhcp.option.dhcp == 4
= 1
> dhcp.type == 2
= 5
! The number from the log leads to exactly four packets: one complete lease. Besides, the file contains one refusal and one complaint. The server has spoken five times.
