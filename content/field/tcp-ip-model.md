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
@proof A few lines from steps 2 and 6. Replace the addresses you do not want to send by `x.x.x.x`, but leave the ports.
* An open connection to port 443 ~~ ([:.]443 .*ESTAB|ESTAB.*:443\b)
* A program that waits for visitors ~~ LISTEN
* A connection in its waiting time ~~ TIME[-_]WAIT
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
@record The recording from step 6.
* The connection request ~~ 1 ~~ tcp.dstport == 8000 and tcp.flags.syn == 1
* The request for the file ~~ 1 ~~ http.request and tcp.dstport == 8000
* The reset from step 6 ~~ 1 ~~ tcp.srcport == 8000 and tcp.flags.reset == 1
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

%% tcp-stories | Wireshark: four connections, four stories | 30 | wireshark | tcp-stories
Four connections of the same PC. In each one something goes differently. Find out what, and who is responsible. Work with one connection at a time.
@steps
1. Open **Statistics › Conversations › TCP**. Four lines, four ports. Note the number of packets and the duration of each.
2. Filter for `tcp.stream == 0`. Find the first *Dup ACK* and compare its acknowledgement number with the sequence number of the repetition a little later.
3. Stay there and choose **Statistics › TCP Stream Graphs › Time Sequence (Stevens)** for a packet from the server. Find the gap, and the point that comes too late.
4. Filter for `tcp.stream == 1`. Look at the column *Info* and at the field *Calculated window size*. Who is braking here?
5. Filter for `tcp.stream == 2`. The handshake succeeds. How does the connection end, and how long after the request?
6. Filter for `tcp.stream == 3` and set **View › Time Display Format › Seconds Since Previous Displayed Packet**. Look at the long pause and at the times after it.
7. Write one sentence for each connection: observed, suspected, next test.
@plain Four connections can all be “slow” or “broken”, and each time for a different reason. || Four guests complain about the restaurant: one plate was dropped, one guest eats slowly, one was thrown out, and one fell asleep over the soup.
@quiz
?input First connection: which acknowledgement number does the PC repeat until the gap is closed?
+ 1449
= Bytes 1449 to 2896 are missing. The SACK option at the same time reports what has already arrived behind them.
?input Second connection: in which packet does the PC report that it has room again? Give the number.
+ 29
= Packet 29 is the *Window Update*. Before it the PC reported window 0 three times: its own program was not reading.
?input Which server port breaks off the connection although the handshake succeeded?
+ 8081
= The RST comes 310 ms after the confirmation of the request. Port and network work; the next look goes to the log of the service.
?input Fourth connection: how often does the PC repeat its data without getting an answer?
+ 5
= After 0.3, 0.6, 1.2, 2.4 and 4.8 seconds. The doubling shows the exponential backoff.
? Fourth connection: which explanation fits best?
+ A device on the way has forgotten the connection after an hour of silence
- The password was wrong :: Then an answer would arrive.
- The receiver is overloaded and reports window 0 :: No report of any kind arrives.
- The PC has no address
= This is a suspicion, not an observation. The next test is a capture at the server: do the repetitions arrive there?
?match Who is responsible for the delay or the end?
+ Connection to port 80 -> One packet was lost on the way
+ Connection to port 8000 -> The PC’s own program reads too slowly
+ Connection to port 8081 -> The server breaks off
+ Connection to port 4700 -> The answers stop after a long pause
= Network, client, server and something in between: four places in a single file.

%% slow-reader | Python: a receiver that does not read | 25 | python, wireshark
Build a receiver that falls asleep, and watch TCP protect it. Everything stays on your own computer.
@steps
1. Save this as `slow_server.py`:

```
import socket, time
s = socket.create_server(("127.0.0.1", 9000))
c, who = s.accept()
print("connected:", who, "- not reading for 15 seconds")
time.sleep(15)
total = 0
while data := c.recv(65536):
    total += len(data)
print("received:", total, "bytes")
```

2. Save this as `fast_client.py`:

```
import socket, time
c = socket.create_connection(("127.0.0.1", 9000))
start = time.time()
c.sendall(b"x" * 20_000_000)
print("handed over after", round(time.time() - start, 1), "seconds")
```

3. In Wireshark choose the loopback interface, as in the previous lab, and start recording with the filter `tcp.port == 9000`.
4. Start `python slow_server.py` in one window and `python fast_client.py` in a second one (on macOS and Linux `python3`).
5. During the 15 seconds, look for *TCP ZeroWindow*. Who sends it, and what does the other side do in the meantime?
6. Wait for the end. The server must have received exactly 20,000,000 bytes, and the client reports about 15 seconds on Linux. On other systems the number may differ, as their buffers are managed differently.
7. Change `time.sleep(15)` to `time.sleep(0)` and repeat. Compare the time.
8. If “address already in use” appears, wait a minute or change 9000 to 9001 in both files.
@plain The sender is fast, but it may only send as much as the receiver has room for. Nothing is lost, it just takes longer. || You fill water into a funnel whose tap is closed. First the funnel fills up, then you have to wait, however large your jug is.
@proof The output of both programs from steps 6 and 7.
* Everything arrived, both times ~~ received: 20000000 bytes[\s\S]*received: 20000000 bytes
* Two times of the sender ~~ handed over after [\d.]+ seconds[\s\S]*handed over after [\d.]+ seconds
@quiz
? Who sends the message with window 0?
+ The receiver, whose buffer is full
- The sender, as it has no more data :: It still has millions of bytes to send.
- Wireshark
- The router
= The window always speaks about the sender’s own receive buffer, and here this is the server.
? The client has finished with `sendall`. What does this prove?
+ The operating system has accepted the data; not that the other program has read them
- The server program has processed all the data :: It may still be asleep.
- The data are on the hard disk of the server
- The connection is closed
= Between the two programs there are two buffers. If you need certainty, the application has to confirm it.
? In real life you see many window-0 messages from a backup server. Where do you start?
+ At the backup server: disk, processor, the program that receives
- At the provider’s line
- At the DNS server
- At the cable of the sender
= The network delivers faster than the server can write.
