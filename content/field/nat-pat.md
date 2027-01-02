%% inside-outside | Wireshark: look at NAT from both sides | 30 | wireshark | inside-outside
The router recorded inside and outside at the same time. So you see every packet before and after the translation.
@steps
1. Open the file. Packets 1 and 2 are the same SYN. Compare source address and source port.
2. Find the counterpart of packet 9. What is different this time?
3. Fill in a translation table: inside address and port, outside address and port, for all three PCs.
4. Packets 11 and 12 are the way back. Which field tells the router to whom the answer belongs?
5. Filter for the outside only: `ip.addr == 203.0.113.5`. This is what the web server sees.
6. Filter for `http.request` and compare inside with outside. Has the content changed?
@plain The router replaces the internal sender by its own and remembers, by a number, who it was. || A company secretary sends all letters with the company’s address and writes “file 62001” on them. When the answer comes, the file number shows whose desk it belongs on.
@quiz
?input Which public address do all three PCs use?
+ 203.0.113.5
= Three PCs, one address.
?input To which outside port was port 50000 of 192.168.1.11 changed?
+ 62001
= 50000 was already taken by 192.168.1.10 outside.
? Why did 192.168.1.10 and 192.168.1.12 keep their ports?
- They have a higher priority than the others :: NAT knows no priorities.
+ Outside, their ports were still free
- Their connections are not translated :: The address is replaced there too.
- They use port forwarding for this :: It is for visitors from outside.
= Many routers keep the port as long as it is free.
? The web server blocks 203.0.113.5 because of too many errors. Who is affected?
- Only the PC that caused the errors :: The server does not see it.
- Nobody, as NAT hides all of the PCs :: They share what is blocked.
- Only the router and its admin page :: Every PC goes out through it.
+ All PCs behind this address
= Outside, the three cannot be told apart by address.

%% packet-tracer-pat | Packet Tracer: configure PAT and a port forward | 45 | packettracer
@steps
1. Left: two PCs and a server on a switch, then router **R1**. Right: router **ISP** with one PC as “Internet”.
2. Addresses:

| Device | Interface | Address | Gateway |
| --- | --- | --- | --- |
| R1 | g0/0, inside | `192.168.1.1/24` | – |
| R1 | g0/1, outside | `203.0.113.1/30` | – |
| ISP | g0/0 | `203.0.113.2/30` | – |
| ISP | g0/1 | `198.51.100.1/24` | – |
| PCs, server | – | `192.168.1.11`, `.12`, server `.10` | `192.168.1.1` |
| PC on the right | – | `198.51.100.10/24` | `198.51.100.1` |

R1 gets a default route: `ip route 0.0.0.0 0.0.0.0 203.0.113.2`. ISP gets **no** route to 192.168.1.0.
3. Mark the interfaces on R1: `ip nat inside` and `ip nat outside`.
4. `access-list 1 permit 192.168.1.0 0.0.0.255`, then `ip nat inside source list 1 interface g0/1 overload`.
5. Ping from both PCs to the right PC, then `show ip nat translations`.
6. Port forward for the server: `ip nat inside source static tcp 192.168.1.10 80 203.0.113.1 80`.
7. From the right PC open `http://203.0.113.1` in the **Web Browser**. Then try `http://192.168.1.10`.
@plain From the inside everyone may go out; from the outside only one marked door leads in. || A house with a front door that locks itself: residents go in and out freely, but a visitor needs a bell with a name.
@proof `show ip nat translations` on R1 after step 7, while the entries are still there.
* A ping of a PC, translated ~~ ^icmp 203\.0\.113\.1:\d+ 192\.168\.1\.\d+:\d+ 198\.51\.100\.
* The port forward ~~ ^tcp 203\.0\.113\.1:80 192\.168\.1\.10:80 ---
* A visitor from outside uses it ~~ ^tcp 203\.0\.113\.1:80 192\.168\.1\.10:80 198\.51\.100\.\d+:\d+
@compare
PCs `192.168.1.11` and `.12`, server `192.168.1.10`, gateway `192.168.1.1`. The PC on the right has `198.51.100.10` and the gateway `198.51.100.1`.
```
hostname R1
interface g0/0
 ip address 192.168.1.1 255.255.255.0
 ip nat inside
 no shutdown
interface g0/1
 ip address 203.0.113.1 255.255.255.252
 ip nat outside
 no shutdown
ip route 0.0.0.0 0.0.0.0 203.0.113.2
access-list 1 permit 192.168.1.0 0.0.0.255
ip nat inside source list 1 interface g0/1 overload
ip nat inside source static tcp 192.168.1.10 80 203.0.113.1 80

hostname ISP
interface g0/0
 ip address 203.0.113.2 255.255.255.252
 no shutdown
interface g0/1
 ip address 198.51.100.1 255.255.255.0
 no shutdown
```
@quiz
? What does the word “overload” do?
+ Many share one address by ports
- More traffic than the line can carry :: The speed is unchanged.
- A spare router is switched on :: This is redundancy.
- The load is spread over two lines :: This is load balancing.
= Without it, one outside address would serve only one PC at a time.
? Why can the right PC not open http://192.168.1.10?
- Port 80 is blocked on all of the routers :: With 203.0.113.2 it works.
- The server only answers PCs from inside :: It also answers by the public address.
+ The ISP has no route to this network
- The browser forbids private addresses :: At home it opens them every day.
= Private networks are not routed in the Internet.
? The translation table remains empty. What do you check first?
- The cable type of every single PC :: They do reach the router.
+ “inside”, “outside” and the list
- The clock of the router and its zone :: NAT does not need it.
- The DNS server of the provider :: You test with an address.
= Mixed-up sides are the most common cause.

%% own-nat | Browser and router: your own NAT | 20 | browser, terminal
@steps
1. Note your own IPv4 address and the public one your router shows on its status page.
2. In the router, look for the page *Port forwarding*, *Port sharing* or *NAT*. Only read, change nothing.
3. List every entry: outside port, inside address, purpose. Do you know each one?
4. Look for *UPnP*. If it is on, programs may open ports themselves.
5. If an address on the router’s Internet side begins with 100.64 to 100.127 or is private, you are behind a second NAT.
6. Look at active connections with `netstat -ano` or `ss -tan`: these are the lines the router has to remember.
@plain Your router keeps a list of who asked for what, and a second one of doors you have opened for good. || The doorman lets answers through to those who asked. Permanent guests stand on a separate list, and it should be checked now and then.
@quiz
? You find a forward for TCP 3389 to a PC you no longer own. What do you do?
- Leave it, as the PC is gone anyway :: Its address will be used again.
- Change the port to 3390 :: Scanners find that as well.
- Switch NAT off on the router :: Then nobody gets out.
+ Delete the rule
= Forgotten forwards are a real entry point.
? Port forwarding is right, the server works inside, but nobody reaches it from outside. The router’s Internet address is 100.80.1.5. What is the reason?
+ The provider translates once more
- The server needs a second network card :: One is enough.
- Forwarding only works with UPnP :: Rules by hand are equal.
- The address is a multicast address :: These begin with 224 to 239.
= Solutions: a public address from the provider, IPv6, or an outgoing tunnel.
? Is NAT a firewall?
- Yes, and a complete one at that :: It checks neither content nor sender.
- Yes, as long as UPnP is enabled :: This opens it even further.
+ No, it checks nothing
- Only when it is used with IPv6 :: There it is usually absent.
= Real rules belong in a firewall.


%% hole-punch | Wireshark: one call finds its way, one does not | 30 | wireshark | hole-punch
The capture was made on the Internet, between the routers. 192.0.2.10 is a STUN server. First 203.0.113.9 calls 198.51.100.4. A minute later 203.0.113.50 tries the same.
@steps
1. Packets 1 and 2: open *XOR-MAPPED-ADDRESS*. What does the server tell the caller about themselves?
2. Packets 5 and 6: both send to each other. Which of the two packets is answered, and why not the other one?
3. Packets 8 to 15: note both ports. Are they those from packets 2 and 4?
4. Packet 17: which port has been reported to 203.0.113.50?
5. Packets 20 to 27: compare the source port of 203.0.113.50 with this number. To which port is the partner sending?
6. Write one sentence for the user on why this call needs a relay.
@plain Both call each other at the same moment so that both doors are open. In the second attempt, one of them stands at a different door. || Two people ring each other’s bell at the same time. It only works if each of them has told the other the right address.
@quiz
?input Which port does the STUN server report to 203.0.113.9?
+ 40100
= The same one is used for the call afterwards.
?input Which port does the STUN server report to 203.0.113.50?
+ 40200
= The partner will send to it in vain.
?input From which port do the packets from 203.0.113.50 to the partner come?
+ 40201
= A new destination, a new port: the announced one was of no use.
? Packet 5 does not receive any answer. Why is this not a fault?
- The STUN server answers in its place :: It is not involved any more.
+ It opens its own router
- Binding Requests never get an answer :: Packets 7 and 9 are answers.
- The partner’s computer was still off :: It sends 12 ms later.
= Because of its entry, packet 6 is let in.

%% linux-nat | Linux: build your own NAT router | 45 | linux
Three rooms on one Linux machine: a PC, a router and a server “on the Internet”. Everything takes place in network namespaces, so your real network is not touched.
@steps
1. Install the tools: `sudo apt update`, then `sudo apt install nftables conntrack tcpdump curl python3`. Become root with `sudo -s`; the prompt now ends with `#`. Work in an empty folder, because the web servers show the folder they start in: `mkdir /tmp/natlab`, `cd /tmp/natlab`.
2. Build the rooms and the cables:
```
ip netns add pc; ip netns add rt; ip netns add ext
ip link add eth0 netns pc type veth peer name lan netns rt
ip link add eth0 netns ext type veth peer name wan netns rt
ip -n pc addr add 192.168.50.11/24 dev eth0
ip -n rt addr add 192.168.50.1/24 dev lan
ip -n rt addr add 203.0.113.2/24 dev wan
ip -n ext addr add 203.0.113.9/24 dev eth0
ip -n pc link set eth0 up; ip -n rt link set lan up
ip -n rt link set wan up; ip -n ext link set eth0 up
ip -n pc route add default via 192.168.50.1
ip netns exec rt sysctl -w net.ipv4.ip_forward=1
```
3. The last command has answered `net.ipv4.ip_forward = 1`. Start a web server on both sides:
```
ip netns exec ext python3 -m http.server 8080 --bind 0.0.0.0 &
ip netns exec pc python3 -m http.server 80 --bind 0.0.0.0 &
```
4. Each server says *Serving HTTP on 0.0.0.0*; press Enter to get the prompt back. Now without NAT: open a second terminal, become root there too, and run `ip netns exec ext tcpdump -ni eth0 tcp`. Call the server from the first one. tcpdump shows lines with `Flags [S]`, and after three seconds curl says `(28) Connection timed out`. Which source address arrives, and why does no answer come back?
```
ip netns exec pc curl -m 3 http://203.0.113.9:8080/
```
5. Write the rules into a file with `nano nat.nft`; save with Ctrl+O and Enter, leave with Ctrl+X:
```
table ip nat {
  chain prerouting {
    type nat hook prerouting priority dstnat;
    iifname "wan" tcp dport 8443 counter dnat to 192.168.50.11:80
  }
  chain postrouting {
    type nat hook postrouting priority srcnat;
    oifname "wan" counter masquerade
  }
}
```
6. Check them with `ip netns exec rt nft -c -f nat.nft`. No output means no mistake. Load them: the same without `-c`. Call the server again as in step 4: now the page appears, and tcpdump shows `203.0.113.2` as the source. Read the table within two minutes: `ip netns exec rt conntrack -L`.
7. Now from outside: port 8443 is published and shows a page, 8444 is not and answers `(7) Failed to connect`. In the rules, both counters stand above 0:
```
ip netns exec ext curl -m 3 http://203.0.113.2:8443/
ip netns exec ext curl -m 3 http://203.0.113.2:8444/
ip netns exec rt nft list ruleset
```
8. Clean up: stop tcpdump with Ctrl+C, then `kill %1 %2`, `ip netns del pc`, `ip netns del rt`, `ip netns del ext`. If something went wrong on the way, do this step and begin again with step 2: `File exists` only means that the rooms of the last attempt are still there.
@plain You build a home router out of a few lines and see what is otherwise hidden in the plastic box. || You take the clock apart, turn the wheels by hand and then know why it ticks.
@proof The lines of tcpdump from step 4, the connection table from step 6 and everything from step 7.
* Without NAT the private address reaches the server ~~ IP 192\.168\.50\.11\.\d+ > 203\.0\.113\.9\.8080: Flags \[S\]
* The table knows both views of the connection ~~ src=192\.168\.50\.11 dst=203\.0\.113\.9 sport=\d+ dport=8080 .*src=203\.0\.113\.9 dst=203\.0\.113\.2
* The masquerade rule was used ~~ counter packets [1-9]\d* bytes \d+ masquerade
* The port forward was used ~~ dport 8443 counter packets [1-9]\d* bytes
* Port 8444 refuses ~~ 203\.0\.113\.2 port 8444.*(refused|Couldn't connect)
@quiz
? In step 4 packets arrive at the server, but the PC gets nothing. Why?
- The web server has not been started :: Then it would say “refused”.
- The router does not forward at all :: The SYN did arrive.
- The PC has no default route set :: It reached the router.
+ The server has no way to 192.168.50.11
= Exactly as on the Internet: private addresses lead nowhere.
? Port 8444 says “connection refused”. Who answers?
- The PC behind the router :: No rule leads to it.
+ The router itself
- The web server on the PC :: It never sees this packet.
- Nobody, it is a timeout :: The answer comes at once.
= Without a filter, the router answers for closed ports. A firewall would drop the packet silently.
? The counter at masquerade stands at 1, although the page consisted of several packets. Why?
+ Only the first packet asks the rule
- The other packets were not translated :: Then the page would not have arrived.
- The counter only shows complete pages :: It counts packets.
- The counter is renewed every second :: It keeps its value.
= For all the others, the entry in conntrack is enough.
