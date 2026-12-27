%% three-answers | Wireshark: three answers to a connection request | 25 | wireshark | three-answers
A PC tries to open three connections. One succeeds, one is refused, one gets no answer. Learn the three pictures by heart: you will meet them for your whole career.
@steps
1. Open the file and filter for `tcp.flags.syn == 1 and tcp.flags.ack == 0`. These are all connection requests.
2. Clear the filter. Follow the first attempt from packet 1: SYN, SYN-ACK, ACK. Then data flows.
3. Select packet 1 and open *Transmission Control Protocol › Options*. Read the *Maximum segment size*.
4. Look at packets 15 and 16. What does the server send back?
5. Look at packets 17 to 20 and compare the times. The pauses double.
6. **Statistics › Flow Graph** draws the same as arrows. Limit it to the displayed packets.
@plain “Yes”, “no” and silence are three different answers, and each has its own cause. || You ring a doorbell. Someone opens; or someone calls “go away”; or nothing happens and you do not know whether anybody is there.
@quiz
?input Which destination port was refused?
+ 8080
= Packet 16 carries RST, ACK: the host is there, but no service listens.
?input How often did the PC send a SYN to the silent address 203.0.113.9?
+ 4
= Packets 17 to 20, after 0, 1, 3 and 7 seconds.
?input Which maximum segment size does the PC announce?
+ 1460
= 1500 bytes minus 20 for IP and 20 for TCP.
? A user reports: “The program hangs for a long time, then says timeout.” Which picture fits?
+ SYNs without an answer
- SYN followed by RST :: That ends at once with “connection refused”.
- A complete handshake
- Two FINs
= Typical causes: a firewall that discards silently, or a host that is off.

%% own-connections | Command line: who is your computer talking to? | 15 | terminal
Look at the connections of your own computer.
@steps
1. Open three web pages.
2. Windows: `netstat -ano`. macOS: `netstat -an | grep tcp`. Linux: `ss -tanp`.
3. Find lines in the state **ESTABLISHED** with remote port 443. These are your web pages.
4. Find lines in the state **LISTENING** or **LISTEN**. Here your own computer waits for visitors. Is the address `0.0.0.0`, or `127.0.0.1`?
5. Windows: take the number in the last column and look it up: `tasklist /fi "PID eq <number>"`.
6. Close the browser and repeat after a few seconds. Look for **TIME_WAIT**.
@plain The list shows every open conversation of your computer and every door at which it waits. || The visitors’ book at reception: who is in which room now, and which counters are open.
@quiz
?match What does the state tell you?
+ LISTEN -> A program waits for connections
+ ESTABLISHED -> Both sides can send data
+ TIME_WAIT -> Closed; the port is kept for a while in case of late packets
+ SYN_SENT -> A request is out, no answer yet
= Many lines in SYN_SENT mean that something does not answer.
? A service listens on 127.0.0.1:5432. Who can reach it?
+ Only programs on the same computer
- Everyone in the local network
- The whole Internet
- Nobody
= 127.0.0.1 is the computer itself. 0.0.0.0 would mean all its addresses.
? Many connections go to the same remote address and port 443. How does your computer keep them apart?
+ By its own port, which is different for each connection
- By the MAC address
- By the time
- It cannot; they share one connection
= A connection is identified by both addresses and both ports together.

%% own-server | Python: run a server and break the connection | 25 | python, wireshark
You are both client and server, and you watch the connection between them.
@steps
1. Create an empty folder, put a file `hello.txt` into it and open a command line there.
2. Start a web server for this folder only on your own computer: `python -m http.server 8000 --bind 127.0.0.1` (on macOS and Linux `python3`).
3. In Wireshark choose the loopback interface: *Adapter for loopback traffic capture* on Windows, *lo0* on macOS, *lo* on Linux.
4. Open `http://127.0.0.1:8000/hello.txt` in the browser. Filter for `tcp.port == 8000`.
5. Find the handshake, the request and the answer. Read the client’s port.
6. Stop the server with Ctrl+C and reload the page. Which flag answers now?
7. Start the server again, and everything works.
@plain A server is just a program that waits at a door with a number. || A stall at the market: as long as somebody stands behind it, you are served. When they go home, the place is still there, but nobody answers.
@quiz
? The server is stopped, the computer is running. What does the client receive?
+ RST, and the browser reports “connection refused”
- Nothing, until it gives up :: The operating system answers, because the host is alive.
- A 404 page :: That would be the answer of a running web server.
- An ICMP redirect
= The host is there, the service is not.
? You reload several times. What changes from one connection to the next?
+ The client’s port
- The server’s port
- Both IP addresses
- Nothing
= The operating system picks a new free port for each connection.
? Why was the option `--bind 127.0.0.1` used?
+ So that nobody else in the network can read the folder
- So that the server is faster
- Because port 8000 is blocked otherwise
- So that Wireshark can record it
= Without it, everyone in the same network could open the folder.
