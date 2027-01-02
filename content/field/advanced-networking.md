%% overlay | Wireshark: two networks in one tunnel | 30 | wireshark | overlay
In a data centre, two customers use exactly the same addresses. Nevertheless they never meet. The capture was made between two tunnel end points.
@steps
1. Open the file. Select packet 1 and count: how many Ethernet and how many IP headers are there?
2. Open *Virtual eXtensible Local Area Network* and read the *VNI*.
3. Compare outer and inner IP addresses. Which ones do the routers in the middle see?
4. Open packet 7. Which VNI, which inner addresses? Compare with packet 1.
5. In packet 7 compare the *Differentiated Services Field* of the outer and the inner header.
6. Filter for `vxlan.vni == 10200`.
7. Calculate how many bytes the tunnel adds in front of the inner Ethernet frame, including the outer Ethernet header.
@plain A complete frame travels inside another packet. The number on the tunnel says which customer it belongs to. || Two families named Miller live in different houses. As long as the house number is on the envelope, the letters never get mixed up.
@quiz
?input Which VNI does the voice packet (number 7) belong to?
+ 10200
= The pings belong to 10100.
?input Which UDP port does VXLAN use here?
+ 4789
= That is the official port.
?input How many bytes stand in front of the inner Ethernet frame?
+ 50
= 14 Ethernet + 20 IP + 8 UDP + 8 VXLAN. So the network below needs a larger MTU.
? Why is the outer header of packet 7 marked with EF as well?
+ The routers in the middle read only the outer header
- VXLAN always marks EF :: The pings have no marking.
- So that the inner header can be removed
- It is a transmission error
= Without copying the mark, the voice packet would wait like any other.

%% docker-network-namespaces | Docker: look underneath the containers | 40 | docker
Containers are connected with the means you know: bridges, virtual cables, routes and NAT.
@steps
1. `docker network create red` and `docker network create blue`.
2. `docker run -d --name red1 --network red nicolaka/netshoot:v0.17 sleep infinity`; `red2` the same way in `red`, `blue1` in `blue`.
3. In the first one: `docker exec red1 ip addr`, `docker exec red1 ip route`. Who is the gateway?
4. `docker exec red1 ping -c 2 red2` and `docker exec red1 ping -c 2 blue1`. Which one fails, and with which message?
5. `docker network inspect red`: subnet, gateway, containers.
6. Record inside the container: `docker exec red1 tcpdump -ni eth0 -c 6 icmp`, and in a second window ping red2.
7. Connect red1 to the second network: `docker network connect blue red1`. Repeat steps 3 and 4.
8. Clean up: `docker rm -f red1 red2 blue1`, `docker network rm red blue`.
@plain Each container has its own small network world, and a virtual switch connects those that belong together. || A block of flats: each flat has its own sockets, and the fuse box decides which flats hang on the same circuit.
@proof The output of steps 4, 6 and 7.
* red1 reaches red2 ~~ bytes from red2
* At first, red1 does not know the name blue1 ~~ blue1: .*(not resolve|not known|bad address|try again)
* After step 7, red1 reaches blue1 ~~ bytes from blue1
@quiz
? Why does the ping from red1 to blue1 fail at first?
+ They are in separate networks, and even the name is not known there
- Containers cannot ping
- blue1 was started too late
- Both have the same IP address
= Docker’s DNS knows only names in shared networks.
? What does red1 have after step 7?
+ A second network interface with an address in the other subnet
- A new default gateway instead of the old one
- The same address in both networks
- Nothing; a restart is needed
= Like a PC with two network cards.
? Which part of this set-up corresponds to a physical switch?
+ The bridge that Docker creates for each network
- The container
- The image
- The published port
= On Linux you see it with `ip link` as br-….

%% python-automation | Python: check many devices with one script | 40 | python
Automation begins small: a list, a loop, a clear result.
@steps
1. Create `check.py`:

```
import socket
targets = [("example.com", 443), ("example.com", 81), ("nothing.invalid", 443)]
for host, port in targets:
    try:
        with socket.create_connection((host, port), timeout=3):
            result = "open"
    except socket.gaierror:
        result = "name not found"
    except TimeoutError:
        result = "no answer"
    except OSError as e:
        result = f"refused or unreachable: {e}"
    print(f"{host}:{port}", result)
```

2. Run it: `python check.py`. Compare the three results with what you know about TCP and DNS.
3. Add your router and your printer. Use only devices you are responsible for.
4. Move the list into a file `targets.csv` and read it with the module `csv`.
5. Write the result with the time into a file. Run it twice and compare.
6. Let the script end with an error code if something that should be open is not: `raise SystemExit(1)`.
@plain What you do by hand the third time, a script can do, always in the same way and with a record. || A baker uses a recipe and a scale. Not because baking without them is impossible, but because the hundredth loaf should be like the first.
@proof The output of your finished script from two runs, with the time.
* A port that is open ~~ ^.*:\d+.*\bopen\b
* A name that does not exist ~~ name not found
* Two runs with their times ~~ \b\d\d:\d\d\b[\s\S]*\b\d\d:\d\d\b
@quiz
?match Which result do you expect?
+ A web server on 443 -> open
+ A port dropped by a firewall -> no answer
+ A name that does not exist -> name not found
+ A running host without a service on this port -> refused
= Four results, four causes. A good script keeps them apart.
? Why does the script need a timeout?
+ Otherwise a single silent target holds everything up for a long time
- To protect the target from overload
- Python requires it
- So that the ports close again
= With 200 devices the difference is minutes against hours.
? What does “idempotent” mean for an automation script that configures devices?
+ Running it twice leads to the same state as running it once
- It never makes mistakes
- It runs only at night
- It needs no password
= It checks the current state first and changes only what differs.
