%% monitoring-strategy | Monitoring Strategy | Measure what matters.
== user-metrics | What users notice, and what is normal | 13
@goals
- Derive measurements from what users experience
- Record a baseline before setting limits
- Choose meaningful thresholds
@terms
- SLI: Service Level Indicator, measured value that reflects the service quality
- SLO: Service Level Objective, target for this value
- Baseline: recorded normal course
- Percentile: value below which a given share of measurements lies
@theory
### Starting from the wrong end
Many monitoring systems begin with what is easy to measure: CPU, memory, interface load. After a year there are 9,000 values, and still the *user* reports the failure first. Begin at the other end: **What does someone who wants to work notice?**

| User says | Measured value |
|---|---|
| “I can’t get in” | Share of successful logins, tested every minute |
| “It’s slow” | Response time of the page, 95th percentile |
| “The call is choppy” | Loss, jitter, round-trip time to the call service |
| “No Internet” | DNS answer + download of a small page, *from the user’s network* |

These are **symptom** measurements. The technical ones (load, errors, temperature) are **cause** measurements: indispensable for searching, but bad for waking someone.
### Four values for every service
1. **Latency**: how long does it take? (failed requests separately)
2. **Traffic**: how much is requested?
3. **Errors**: which share fails?
4. **Saturation**: how full is the scarcest resource?
### Average deceives
Ten requests: nine take 50 ms, one takes 5 s. Average 545 ms: a value that *nobody* experienced. The **median** (50 ms) shows the typical case, the **95th percentile** (5 s) the bad one. With 20 requests per page view, almost every user hits the worst 5 %.
### Baseline first, then the threshold
Is 70 % load bad? On a backup line at 2:00: normal. On an internet line on Tuesday at 10:00 that otherwise shows 30 %: conspicuous. Collect at least **two to four weeks**, including the end of the month. Then:

- **Fixed** limits for physical boundaries: pool 90 % full, disk 85 %, optical power below −22 dBm
- **Deviation from normal** for things with a daily rhythm
- With a **duration**: “> 90 % for 10 minutes”, not at every spike
- **Trend**: “full in 14 days” is more useful than “85 % full”
@example All green
A shop is unreachable for customers for 50 minutes. In the monitoring room, everything is green: servers up, CPU normal, lines empty. *Too* empty, but nobody had a measured value for that. The cause was an expired certificate. Since then, a small program buys an article in the shop every minute from outside. This one test has since found four faults which 9,000 values had not shown.
@check
? Which measurement best reflects “the site is slow”?
- CPU load of the web server, every minute :: It may be idle and wait for the database.
- Average load of the internet line :: A line can be empty and the page slow.
+ p95 of the response time, seen by users
- Number of switches that are online :: It says nothing about duration.
= What users experience, including the bad cases.
? Nine requests take 100 ms, one takes 4 s. Which statement is right?
- All the users have to wait for about 490 ms :: Nobody waited for that long or that short.
+ The mean of 490 ms describes none of them
- The median of the ten requests is 490 ms :: The median is 100 ms.
- The maximum of the ten requests is 490 ms :: The maximum is 4 s.
= (900 + 4,000) / 10. Median 100 ms.
? What do you need before you can set a sensible threshold for a value with a daily rhythm?
- A switch that answers the queries faster :: The speed of the answer does not change what is normal.
- An alarm for every single change of the value :: It would ring every morning.
- Nothing, because 80 % fits everywhere :: In the case of a backup at night, 95 % may be normal.
+ A baseline over several weeks
= “Unusual” requires “usual”.

== alert-fatigue | Alarms that someone acts on | 12
@goals
- Separate alarm, ticket and graph
- Avoid cascades by dependencies
- Keep a list of alarms clean
@terms
- Alert fatigue: people stop reacting because most alarms are meaningless
- Dependency: a device behind a failed device is not reported separately
- Runbook: short instructions for one particular alarm
@theory
### The 400th mail
If 400 alarm mails arrive per day, people create a mail rule. Afterwards, the one real alarm is in the folder too. It is not laziness: whoever is woken for nothing 30 times will not hurry the 31st time. Every meaningless alarm makes the meaningful ones worse.
### Three outlets
| Outlet | Condition | Example |
|---|---|---|
| **Call / wake** | users affected *now*, and a human has to act *now* | shop login fails |
| **Ticket** | must be dealt with in the next few days | one of two power supplies dead; certificate expires in 21 days |
| **Graph / log** | only useful when searching | CPU 85 % for 3 minutes |

Test question for each alarm: **“What do I do when it arrives at 3 a.m.?”** If the answer is “look, and go back to sleep”, it is not an alarm.
### Damming the flood
- **Dependencies**: if the router of a branch fails, *one* message, not 45 for everything behind it.
- **Duration**: only after three failed measurements in a row.
- **Hysteresis**: alarm at 90 %, all-clear only below 80 %. Otherwise it flutters.
- **Grouping**: 12 access points on the same switch = one message.
- **Maintenance windows**: planned work does not wake anyone, but ends automatically.
### Every alarm carries a runbook
> **WAN-GRAZ down.** Impact: 40 people without ERP. Check: 1. Does the LTE backup work? (link) 2. Provider’s status page. 3. Provider hotline …, line number … Escalate after 30 min: …
### Hygiene
Once a month, look at the ten most frequent alarms: fix the cause, change the limit, or delete. And who monitors the **monitoring**? A second, simple system, elsewhere, which expects a sign of life every few minutes. Silence must be an alarm.
@example From 3,100 to 19
A team counts for one month: 3,100 alarms. For 61 % nobody did anything, 30 % were consequences of other faults. They delete, group, and introduce “3 measurements in a row”. The next month: 19 alarms, every single one read, two of them real failures that they noticed *before* the users. It was four afternoons of work and not a single new tool.
@check
? An alarm arrives several times a week, and each time the answer is “look and ignore”. What do you do?
+ Remove it, or keep it only as a graph
- Send it to more people than before :: Then more people learn to ignore it.
- Make it louder and repeat it every hour :: This is how the real one is missed as well.
- Leave it, because it does no harm :: It trains everybody to look away.
= An alarm without action trains people to ignore alarms.
? The router of a branch fails, 45 devices behind it report “down”. What helps?
- A higher polling rate for the branch :: Then the 45 messages come faster.
- A longer text in each of the 45 mails :: They remain 45.
+ Dependencies between the objects
- Instructions for each of the 45 devices :: The devices are not the cause.
= One cause, one message.
? One of two power supplies in the core switch is dead, everything is working. Which outlet?
- Wake someone at night :: Nobody is affected yet.
+ A ticket for tomorrow
- Only a line in a graph :: Nobody would see it until the second one fails.
- Nothing, since everything works :: The reserve is gone.
= Not urgent, but must not be forgotten either.

== challenge | Challenge: monitoring for five services | 12
@text
A company with 300 employees: **web shop** (60 % of turnover), **ERP** (internal), **telephony** (VoIP), **Internet access**, **backup** (nightly). Two people in IT, on-call duty by telephone. So far: ping to 80 devices, mail on every failure, 250 mails a day.
@quiz
? Which measurement do you set up first?
- The CPU load of the shop server, every ten seconds :: The shop may be closed although the CPU is fine.
- A ping to the shop server from the company network :: It takes a way that no customer takes.
- The temperature of the server room with an alarm :: Sensible, but not the biggest damage.
+ An external test: log in, article into the basket
= Biggest damage, view of the customer.
? What do you measure for telephony?
+ Loss, jitter and delay on the voice path
- Only the CPU load of the telephone system :: It may be bored while the calls crackle.
- The number of calls in the whole year :: This is for the bill.
- A ping to each telephone every second :: A telephone that answers can still sound bad.
= What makes a conversation bad.
? How do you monitor the backup?
- An alarm as soon as the backup job starts :: It would ring every night although all is well.
- A ping to the backup server every minute :: The server is running, the job may not be.
+ Alarm if no success by 6:00, plus restore tests
- Not at all, because it writes a log of its own :: Nobody reads it until the backup is needed.
= Absence of success is the fault; and a backup is only one once restored.
? For which events do you wake somebody at night? Choose two.
+ The shop cannot be used from outside for 3 min
- One access point in the warehouse is offline :: At night nobody works there.
+ Both lines down, and the shop is in-house
- The certificate of the shop expires in 30 days :: A ticket, with a deadline.
= Impact now, action now.
? The 250 mails a day: what is the first step?
- Buy a new system and import all the limits :: The same limits produce the same mails.
+ Sort by frequency, and decide for the top ones
- Divide the mails evenly between the two people :: 125 a day are just as unreadable.
- Set up a rule that moves them into a folder :: Then nobody sees the real one either.
= A new system with the old limits produces the same mails.

%% snmp | SNMP | Asking devices how they are.
== mib-oid | Manager, agent, MIB and OID | 12
@goals
- Explain the roles in SNMP
- Look up a value in the tree
- Choose the right interface counters
@terms
- Agent: program on the device that answers questions
- Manager: monitoring system that asks
- OID: Object Identifier, numerical path to a value
- MIB: Management Information Base, translation of the numbers into names and types
@theory
### A tree of numbers
Every value on a device has an address made of numbers:

```
1.3.6.1.2.1.1.3.0          sysUpTime         how long has it been running?
1.3.6.1.2.1.1.5.0          sysName           name
1.3.6.1.2.1.2.2.1.8.3      ifOperStatus.3    status of interface 3 (1 = up)
1.3.6.1.2.1.31.1.1.1.6.3   ifHCInOctets.3    bytes received on interface 3
1.3.6.1.4.1.9.…            enterprises.9     manufacturer-specific part (9 = Cisco)
```

The beginning `1.3.6.1.2.1` (*mib-2*) is the same for all manufacturers. Below `1.3.6.1.4.1`, everyone has their own branch. The final number is the *instance*: `.0` for single values, the index for tables.

A **MIB file** contains names, types and descriptions. Without it, everything works as well, but you only see numbers.
### Asking
```
snmpget  -v3 … sw1 IF-MIB::ifOperStatus.3
IF-MIB::ifOperStatus.3 = INTEGER: up(1)

snmpwalk -v3 … sw1 IF-MIB::ifName
IF-MIB::ifName.1 = STRING: Gi1/0/1
IF-MIB::ifName.2 = STRING: Gi1/0/2 …
```

*Get* fetches one value, *GetNext* the following one, *GetBulk* many at once. *Walk* is a series of them. Transport: **UDP 161**.
### Which ones do you need?
| OID | Purpose |
|---|---|
| ifHCInOctets / ifHCOutOctets | load (64 bits!) |
| ifInErrors, ifOutDiscards | faults, full queues |
| ifOperStatus, ifAdminStatus | broken or switched off? |
| ifHighSpeed | speed in Mbit/s |
| ifAlias | your description text |
| sysUpTime | restart detected |

Trap: the **index** may change after a restart or when installing a module. Then the graph “Uplink” suddenly shows a different port. Store by *ifName* and have the assignment persist (`snmp ifmib ifindex persist`).
@example Admin or oper?
A system reports 600 “interfaces down”. All of them are empty sockets. The condition was `ifOperStatus = down`. Better: `ifAdminStatus = up` **and** `ifOperStatus = down` **and** the description begins with “UPLINK” or “SRV”. Three messages remain, all real. Since then, empty ports are switched off, for security as well.
@check
? What is the task of the MIB?
- It stores the measured values of the last weeks :: The manager does that in its database.
- It encrypts the SNMP packets on their way :: Only SNMPv3 does that.
- It is the program that answers on the switch :: That is the agent.
+ It translates OIDs into names and types
= The dictionary for the tree.
? Which two values together show “should be running but is not”? Choose two.
- sysName = core1 :: Only the name of the device.
+ ifAdminStatus = up
- ifHCInOctets = 0 :: The counter is also 0 on a port that is switched off on purpose.
+ ifOperStatus = down
= Admin is the intention, oper is the reality.
? What does the last part of ifOperStatus.3 mean?
+ The index of the interface
- The version of SNMP in use :: It is in the message and not in the OID.
- The state “down” as a number :: This is the value; down would be 2.
- The number of queries so far :: Nobody counts them there.
= The instance in the table.

== polling-traps-v3 | Polling, traps and SNMPv3 | 13
@goals
- Calculate rates from counters
- Decide between polling and traps
- Configure SNMPv3 with authentication and encryption
@terms
- Trap: message from the device without confirmation
- Inform: trap with confirmation
- Community string: password of v1/v2c, transmitted in clear text
- authPriv: security level with authentication and encryption
@theory
### Counters only count
`ifHCInOctets` is not a speed but a kilometre counter. You need *two* readings:

```
rate = (reading2 − reading1) × 8 / seconds
load = rate / line speed
```

A 32-bit counter ends at 4,294,967,295 and starts again at 0 (**wrap**). At 1 Gbit/s this happens after 34 seconds! When polling every 5 minutes, several wraps go unnoticed. Therefore: 64-bit counters (*HC*).
::counter first=4294000000 second=36532704 seconds=60 speed=100 | A 32-bit counter has wrapped. Change the values, the interval and the counter size.

A *smaller* value can also mean: the device was restarted. `sysUpTime` tells you which.
### Asking or being told?
| | Polling | Trap |
|---|---|---|
| Who starts? | manager, every 1–5 min | device, immediately |
| Good for | curves, load, trends | events: port down, power supply |
| Weakness | does not see what happens in between | UDP 162, may be **lost**; a dead device sends nothing |

Use both: traps for speed, polling for certainty. *Inform* repeats until the manager confirms.
### SNMPv3 or not at all
v2c sends the community in clear text; “public” is known to everyone. With a *write* community, an attacker can download and change the configuration.

| Level | Protection |
|---|---|
| noAuthNoPriv | user name only |
| authNoPriv | signed (SHA) |
| **authPriv** | signed and encrypted (AES) |

```
snmp-server view MON iso included
snmp-server group MONITOR v3 priv read MON access 55
snmp-server user nms MONITOR v3 auth sha <…> priv aes 128 <…>
access-list 55 permit 10.90.0.10
no snmp-server community public
```

Read-only, only from the monitoring system, only in the management network. If old devices can do nothing but v2c: at least an ACL, an unusual string, never write access.
@example 12 % on a full line
A 1 Gbit/s uplink is supposed to be 12 % loaded, but users complain. The system was polling the 32-bit counter every 5 minutes. At real 900 Mbit/s it wraps about eight times per interval, and only the remainder is visible. After changing to `ifHCInOctets`, the graph jumps from 12 to 91 %. The line had been full for months, and the budget for a larger one had been refused with reference to the graph.
@check
?input Two readings, 60 s apart: 1,000,000 and 76,000,000 octets. What is the rate in Mbit/s?
+ 10
= 75,000,000 × 8 / 60 = 10,000,000 bit/s.
? A port goes down for 20 seconds, polling every 5 minutes. What shows it reliably and immediately?
- The next poll of ifOperStatus :: By then the port has long been up again.
- The MIB of the manufacturer :: It is a dictionary and reports nothing.
+ A trap or an inform
- The community string :: It is the password of v1 and v2c.
= Between two polls, polling is blind.
? Which SNMP configuration is recommended?
- v2c with “public” and write access for all :: Anybody could change the configuration.
+ v3 authPriv, read-only, limited by an ACL
- v1, because it is the fastest of the three :: It sends the password openly and has no 64-bit counters.
- v3 noAuthNoPriv with a very long user name :: Neither signed nor encrypted.
= Signed, encrypted, restricted.
@practice Calculate with a wrap | counter first=4290000000 second=20032704 seconds=300 speed=1000 bits=32
The two readings come from a 1 Gbit/s port.
? How many octets were transferred, assuming one wrap?
- 4,269,967,296 :: The wrong way round: first minus second.
- 20,032,704 :: Only the part after the wrap.
- 4,314,999,999 :: The start before the wrap was not 0.
+ 25,000,000
= 4,294,967,296 − 4,290,000,000 + 20,032,704.
? Why does the tool nevertheless warn against this result?
+ At 1 Gbit/s it can wrap several times in 300 s
- The line is much too slow for a 32-bit counter :: On the contrary, it is too fast.
- Both readings are larger than a counter may be :: 4,290,000,000 still fits.
- The second reading must never be the smaller one :: After a wrap it may be.
= After 34 s at full load.
? Switch the counter to 64 bits. After what time would it wrap at full load?
- After 34 seconds :: That applies to 32 bits.
- After 5 minutes :: That is the polling interval.
+ After 4,000 years and more
- After 68 seconds, twice as long :: Each additional bit doubles it, and there are 32 of them.
= 2⁶⁴ × 8 / 10⁹ seconds.
@lab watchers-only

== challenge | Challenge: load from raw counters | 14
@text
`ifSpeed` 100 Mbit/s, 32-bit counter `ifInOctets`, polled every 60 seconds. `sysUpTime` rose evenly up to 10:03.

```
10:00   4,010,000,000
10:01   4,160,000,000
10:02      15,032,704
10:03     165,032,704
10:04       2,400,000      sysUpTime: 41 seconds
```

Use the tool to check your calculations.
@tool counter first=4010000000 second=4160000000 seconds=60 speed=100
@quiz
?input What was the rate from 10:00 to 10:01, in Mbit/s?
+ 20
= 150,000,000 × 8 / 60.
? What happened between 10:01 and 10:02?
- The device restarted and counted from 0 :: sysUpTime simply continued.
+ The counter wrapped; the rate was 20 Mbit/s
- 4.1 billion octets flowed in the other direction :: Counters never run backwards.
- The line failed for most of this minute :: 150,000,000 octets were transferred.
= 4,294,967,296 − 4,160,000,000 + 15,032,704 = 150,000,000.
?input What was the load from 10:02 to 10:03, in percent of 100 Mbit/s?
+ 20
= 150,000,000 octets again.
? What happened between 10:03 and 10:04?
- The counter wrapped once more, as it did before :: sysUpTime fell to 41 s, a wrap does not do that.
- The load rose to more than 500 Mbit/s :: The line can only do 100.
- Nothing, the value can be used like the others :: It would be wrong by far.
+ The device restarted; discard the value
= sysUpTime 41 s. With a “wrap”, 551 Mbit/s would result, more than the line can do.
? How many seconds does this counter need at least for one wrap at full 100 Mbit/s (rounded)?
- 34 :: That applies to 1 Gbit/s.
- 3,440 :: That applies to 10 Mbit/s.
+ 344
- 60 :: That is the polling interval of the example.
= 2³² × 8 / 10⁸ = 343.6 s. Polling every 60 s is safe here, every 10 minutes would not be.
? The line is upgraded to 10 Gbit/s. What do you change?
- Keep 32 bits and go on polling every 60 s :: At full load they wrap after 3.4 s.
+ Read ifHCInOctets with 64 bits
- Use traps for the load from now on :: A trap reports events and not curves.
- Nothing, the formula stays the same :: The formula does, but the counter is too small.
= Otherwise the values are worthless.

%% syslog-logging | Syslog and Central Logging | The network’s diary.
== severity-correlation | Severity, facility and correlation | 13
@goals
- Read a syslog line
- Set a sensible level for each destination
- Put events of several devices in order
@terms
- Severity: importance from 0 (emergency) to 7 (debug)
- Facility: which part of the system is reporting
- Correlation: linking related messages from different sources
@theory
### Anatomy of a line
```
<187>May  5 2026 09:02:14.331 UTC: %LINK-3-UPDOWN: Interface Gi1/0/24, changed state to down
 │    │                             │    │ │
 │    time, ideally with ms and UTC │    │ short name
 │                                  │    severity 3
 priority = facility × 8 + severity │
 187 = 23 × 8 + 3 (local7, error)   source
```

| No. | Name | Example |
|---|---|---|
| 0 | emergency | system unusable |
| 1 | alert | act immediately |
| 2 | critical | temperature |
| 3 | error | interface down |
| 4 | warning | configuration unsaved, limit exceeded |
| 5 | notice | user logged in, neighbour change |
| 6 | informational | ACL hit |
| 7 | debug | every packet |

`logging trap notifications` sends 5 **and everything more important** (0–5).
### Which level where?
- **Central server**: 6 (informational) for security devices, 5 for the others
- **Buffer in the device**: 6, large enough (for the case that the network is down)
- **Console**: 2–3. Otherwise a flood of messages blocks the CPU, just when you are typing.
- **Debug**: only purposefully, briefly, never permanently
### Central, because the device may be dead
Local logs are lost at a restart, and an attacker deletes them first. Send: UDP 514 (simple, lossy), TCP 514/601, or **TLS 6514**. Collect with rsyslog, syslog-ng, Loki, Elastic, Splunk, Graylog …
### Correlating
Requirement: **synchronised clocks** and one time zone. Then:

1. Find the **first** abnormal message, not the loudest one.
2. Sort by *cause → effect*: link → neighbour → route → service.
3. Look for what *should* be there but is missing.

```
09:02:14.331 core1  LINK-3-UPDOWN Gi1/0/24 down        ← cause
09:02:14.402 core1  OSPF-5-ADJCHG nbr 10.0.0.2 Down: Interface down
09:02:15.120 core2  OSPF-5-ADJCHG nbr 10.0.0.1 Down: Dead timer / interface
09:02:21.900 fw1    tunnel to Graz: peer unreachable
09:02:48.000 monitor  ERP Graz: timeout                ← reported to you
```

You receive the last line. The first one is what you are looking for.
@example Four minutes that did not exist
Two firewalls blame each other: according to the logs, each switched over *before* the other one. Impossible. One clock was 4:07 minutes slow, NTP had been blocked by an ACL for months. Corrected by the offset, the sequence was obvious within a minute: a defective optical module. The NTP rule was the measure from the review.
@check
? A message has severity 3. The device sends `logging trap 5`. Is it sent?
- No, only messages with exactly 5 are sent :: The number is a limit and not a filter for one value.
- No, only the messages from 5 to 7 are sent :: Exactly the other way round.
- Yes, but only as an SNMP trap :: “trap” here means syslog.
+ Yes, 3 is more important than 5
= The level and everything more important, i.e. smaller.
? Why is debug on the console dangerous?
+ The flood can overload the device
- It deletes the saved configuration :: It only displays.
- It sends the passwords by e-mail :: It writes to the screen.
- It is forbidden on rented devices :: There is no such rule.
= Slow serial console, high CPU load.
? Messages from five devices are to be put in order. What is the prerequisite?
- All five come from one manufacturer :: Syslog is the same for all.
- All the messages have one severity :: It says how bad, not when.
+ Synchronised clocks, one time zone
- SNMPv3 is running on every device :: It has nothing to do with syslog.
= Otherwise effect comes before cause.

== retention | Retention, integrity and structure | 12
@goals
- Set a retention period with a reason
- Protect logs against changes
- Search structured data efficiently
@terms
- Retention: how long data is kept
- Integrity: proof that nothing was changed
- Parsing: splitting a line into fields
- SIEM: Security Information and Event Management, evaluates logs for security
@theory
### How long?
There is a pull in both directions. **Longer**: break-ins are often noticed only after weeks or months. **Shorter**: logs contain personal data (who, when, where), and that may only be stored for as long as a *purpose* requires.

| Kind | Orientation |
|---|---|
| Debug, details | days |
| Operation (link, neighbours) | 30–90 days |
| Logins, firewall, VPN | 90 days–1 year |
| Changes to systems | 1 year or more |
| Specific legal requirements | whatever they say |

These are common values, not legal advice: the rules of the country, the industry (payment cards, health) and the company decide. Write down purpose, period, who may look, and automatic deletion.
### Nobody may rewrite history
- **Send immediately** to a system on which the network administrators have *no* delete rights
- **Write once** storage or append-only
- **Hash chain**: each block contains the hash of the previous one; a subsequent change breaks all that follow
- Access to the logs is itself logged
### Lines become fields
Searching in text: slow and error-prone. Better to split on arrival:

```
{ "time":"2026-05-05T09:02:14.331Z", "host":"core1", "severity":3,
  "event":"link_down", "interface":"Gi1/0/24" }
```

Then questions become simple: *link_down per interface in the last 30 days, sorted by count* → the flapping port.
### Do not log
Passwords, session cookies, full contents of messages. A classic: a user types the password into the *user name* field, and it is in the log. Therefore restrict access even to “harmless” logs.
### Volume
A firewall writes 500 lines per second × 300 bytes = 13 GB per day. Before buying more storage: which lines has nobody ever queried? Permitted internal DNS queries are often half of everything.
@example The tenth week
In March a company notices an intruder. Question: since when? The firewall logs go back 14 days, and at the oldest entry the intruder is already there. The *VPN* logs were kept for 180 days for a different reason: first login from abroad on 9 January. Only with this date was it clear which backup was still clean. The restore from 8 January worked.
@check
? Why should logs be sent to a central system immediately?
- Devices work faster if they have no clock of their own :: They need it more than ever.
+ There they survive failure and attackers
- Because local logs are forbidden by law :: They are allowed, but not enough.
- Because it saves bandwidth on the lines :: It costs a little.
= Both reasons are good enough on their own.
? What determines the retention period?
- Only the size of the hard disk in the server :: Then the disk would decide on the law.
- Always for ever, to be on the safe side :: Personal data must not be kept without a reason.
- Only the severity of the single message :: An informational line can be the evidence.
+ Purpose, law, and time until discovery
= Justified and documented.
? What must not end up in logs?
+ Passwords and session cookies
- Names of the interfaces :: Without them, the message is useless.
- Time stamps with time zone :: They are needed for putting things in order.
- The severity of a message :: It is needed for filtering.
= Whoever can read the log could otherwise log in.

== challenge | Challenge: an outage from six diaries | 13
@text
Extract from the central log. All devices are synchronised by NTP, except one. It is known that **fw1**’s clock is exactly 2 minutes **fast**.

```
14:05:03 dist2   %LINK-3-UPDOWN: Te1/1 (to core1) changed state to down
14:05:03 core1   %SYS-5-RESTART: System restarted          (sent at 14:08:41 with the start time)
14:04:58 ups-b   Battery test failed. Output OFF
14:07:02 fw1     HA: peer fw2 lost, taking over as active
14:05:04 dist1   %LINK-3-UPDOWN: Te1/1 (to core1) changed state to down
14:05:05 dist1   %OSPF-5-ADJCHG: Nbr 10.0.0.1 Down
14:05:06 core2   %VRRP-6-STATE: Vlan10 Backup → Master
14:05:07 dist1   route to 0.0.0.0/0 now via core2
14:12:30 nms     Alarm: core1 not reachable (since 14:05)
```
@quiz
? Which event is the cause?
- The restart of core1 :: It follows a few seconds later.
- The takeover by fw1 :: It is the reaction to the failure of fw2.
+ The battery test of UPS B
- The OSPF loss on dist1 :: It notices that core1 has gone.
= 14:04:58, before everything else.
? At what time did fw1 really take over (hh:mm:ss)?
- 14:07:02 :: This is what its own clock says.
+ 14:05:02
- 14:09:02 :: Added instead of subtracted.
- 14:03:02 :: Then it would be before the cause.
= Two minutes fast: subtract. So fw2 also hung on UPS B.
? What do core1 and fw2 obviously have in common?
- The same version of the software :: Nothing in the logs points to it.
- The same VLAN for management :: A VLAN does not switch off two devices.
- A defect, both at the same time :: Two coincidences within seconds are unlikely.
+ Power only from UPS B
= Both fail within seconds after its output switched off.
? How long was the default route missing on dist1, roughly?
+ 2 to 3 seconds
- 3 minutes 38 seconds :: This is how long core1 took to start.
- 7 minutes :: After that time the alarm came.
- It cannot be determined :: Two lines of dist1 are enough.
= 14:05:04 to 14:05:07: the redundancy worked.
? What did not work well?
- OSPF, because the route was gone :: It found a new one within seconds.
- VRRP, because fw1 took over :: That is its task.
+ The alarm, it came 7 minutes late
- The clock of core1, it was slow :: It was the one of fw1, and it was fast.
= 14:05 → 14:12:30. And: only redundancy prevented a total outage.
? Which measure prevents recurrence?
- Set the clock of fw1 with NTP :: Useful, but not the cause.
+ Two power supplies on two UPSs
- Install new software on core1 :: It had no power; software does not help.
- Switch off VRRP on both firewalls :: It was what saved the day.
= The single point of failure was the power supply.

%% flow-monitoring | Flow Monitoring | Who talks to whom, and how much?
== netflow-sampling | NetFlow, IPFIX and sFlow | 13
@goals
- Explain what a flow record contains
- Compare exact and sampled methods
- Answer typical questions with flow data
@terms
- Flow: packets with the same addresses, ports, protocol (and interface)
- Exporter: device that creates flow records
- Collector: system that receives and evaluates them
- Sampling: only every n-th packet is examined
@theory
### The itemised phone bill
SNMP says: “The line is 95 % full.” A capture says every word. In between is **flow**: like a phone bill. Who with whom, when, how long, how much. *Not* what was said.

```
start 02:14:03  duration 1,410 s   10.1.20.31:51022 → 198.51.100.77:443  TCP
packets 9,870,000   bytes 14.1 GB   flags S A P F   in Gi0/1  out Gi0/0
```

One record in one direction. The other direction is a second one. In IPFIX there are also bidirectional ones.
### Three families
| | NetFlow v5/v9 | IPFIX | sFlow |
|---|---|---|---|
| Origin | Cisco | standard (RFC 7011) | industry standard |
| Method | flow cache in the device, exact or sampled | the same, with free fields | **1 of n packets**, sent immediately |
| Memory in the device | yes | yes | hardly any |
| Typical | routers, firewalls | many | switches |

When is a record exported? At the end of the connection (FIN/RST), after inactivity (15 s), or for long ones at intervals (*active timeout*, 60 s–30 min). With 30 minutes, a large download only appears in the graph half an hour later, as a mountain at one point. Therefore: 60 seconds.
### Sampling: inaccurate and yet right
With 1:1,000, one packet represents a thousand. For **large** flows this is very precise, small ones are often completely missing. Rule of thumb for the error (95 %):

```
error ≈ 196 % / √(number of samples)       10,000 samples → 2 %     100 samples → 20 %
```

- “Who is filling the line?” → sampling is fine.
- “Did this PC contact that server *once*?” → only exact flows.
### Questions flow data answers
Top talkers · applications by port · conversations between sites · “what was going on last night?” · planning of lines · which rules does the firewall need?
@example Who called whom?
An administrator suspects streaming on a slow line. Top talkers of the last 24 hours: number 1 with 38 % is not a person but the *telephone system*: it sends its recordings to a cloud store every quarter of an hour, during the day. Moved to the night, the line runs freely. No packet content was needed, no colleague had been suspected without reason.
@check
? What is not contained in flow data?
- The addresses of both sides :: They are the core of every flow.
- The number of bytes :: It is counted for each flow.
- The time of the start :: Start and end are included.
+ The content of the talk
= Metadata only. But even these are personal data.
? You want to know whether a certain PC ever contacted a certain server. Which source do you need?
+ Exact flows without sampling
- sFlow, one packet in 4,096 :: Small connections slip through.
- SNMP counters of the switch port :: They only know quantities.
- The ARP table of the server :: It forgets after minutes, and it only knows its own network.
= Sampling misses small connections.
? A line is loaded, and you want to know by whom. What is sufficient?
- A complete capture for a week :: Terabytes for a simple question.
+ Sampled flow data
- Traps from both routers :: They report events and not quantities.
- A ping to every device :: It does not know who is sending.
= Large ones are represented reliably.

== anomalies | Detecting anomalies with flows | 12
@goals
- Recognise patterns of scans and exfiltration
- Use ratios and counts instead of contents
- Judge a finding against the baseline
@terms
- Fan-out: number of different targets of one host
- Exfiltration: data flowing out without permission
- Beaconing: regular small contacts with the same target
@theory
### Patterns without contents
| Pattern in the flows | Could be |
|---|---|
| One source, **many targets**, one port, 1–3 packets each | network scan |
| One source, one target, **many ports** | port scan |
| Many sources, one target, small packets | DDoS |
| Workstation → outside: 10× more **sent** than received | exfiltration, cloud backup |
| The same target **every 60 s**, always the same size | beacon, or a harmless update check |
| PC ↔ PC on 445/3389 | lateral movement |
| DNS to foreign servers, a lot of volume on 53 | tunnel |
| Internal host sends mail on port 25 | infected host |
### Three numbers per host
1. **Fan-out** per 5 minutes. A PC has 20–80 targets. 3,000 → look.
2. **Ratio** out/in. Workstations usually receive 5–20 times more than they send.
3. **New** targets: never seen in the network in the last 30 days.
### Harmless explanations
The monitoring system “scans” everything, by profession. A printer server has a high fan-out. Video calls send as much as they receive. A cloud backup looks like exfiltration. So: maintain a list of known roles, and *ask* before you isolate someone.
### The way to a judgement
Flow says *that*, and *how much*. Then: DNS log (which name?), firewall log (which user?), end device (which program?). And only if all that is not enough: a capture. This order saves work and protects privacy.
@example 03:10, 60 GB
A workstation in development sends 60 GB to a storage provider at night. Alarm. DNS: a well-known cloud. User: on holiday. Program: a synchronisation tool that the person had set up so as to be able to work from home. No attack, but a clear breach of rules: customer data in a private account. The same method, a different result, and good that nobody had written “hacker attack” in the subject line.
@check
? One host contacts 2,400 addresses on port 445 within two minutes, 1–2 packets each. What is this?
- A backup to the file server :: One target, large amounts.
- A conference with many guests :: It goes to one server, and not on port 445.
+ A scan, perhaps by a worm
- Normal use of a file server :: Nobody uses 2,400 of them.
= Large fan-out, tiny flows.
? A PC sends 14 GB and receives 60 MB. Why is this conspicuous?
- 14 GB in a day is technically impossible :: At 1 Gbit/s, it takes two minutes.
- 60 MB is not enough for name resolution :: It would be enough for hundreds of thousands of queries.
- It is not conspicuous, every PC does that :: For a PC, the ratio is usually the other way round.
+ PCs normally receive more than they send
= Ratio 230:1.
? What do you do before isolating a conspicuous host?
+ Compare with role, DNS, user and program
- Report the case to the newspaper at once :: First you need to know whether there is a case.
- Delete the flow data of the last week :: It is the evidence.
- Restart the switch in front of the host :: It disturbs others and explains nothing.
= Except in the case of clear, ongoing damage.

== challenge | Challenge: what filled the line at 2:14? | 12
@text
Internet line 200 Mbit/s, load normally 5 % at night, last night 02:14–02:52 at 98 %. Users in the night shift reported failures of the till system. Flow data for this period (exact, total 55.9 GB):

```
source          target              port   flows   bytes out   bytes in   first seen
10.4.9.12       198.51.100.77        443      1     51.2 GB     0.3 GB    target new
10.4.9.12       198.51.100.77         53     36      0.0 GB     0.0 GB    –
10.4.7.0/24     203.0.113.10         443    410      0.4 GB     1.9 GB    known (till cloud)
10.4.1.5        192.0.2.123          123     38      0.0 GB     0.0 GB    known (NTP)
10.4.2.31       198.51.100.9         443     12      0.1 GB     2.0 GB    known (updates)
```

Inventory: 10.4.9.12 = video recorder of the cameras, network “building services”. The manufacturer’s cloud is *not* 198.51.100.77.
@quiz
?input What average rate results from 51.2 GB (10⁹) in 38 minutes, in Mbit/s (rounded to whole numbers)?
+ 180
+ 179
= 51.2 × 8 × 1,000 / 2,280 ≈ 179.6.
? Why did the till system suffer?
- The cloud of the tills was under attack :: Nothing in the flows points to it.
+ It shares the line that was full
- The name server of the company had failed :: The tills were slow and not unreachable.
- It was sending too much data of its own :: 1.9 GB is no problem for this line.
= 1.9 GB of its own traffic would not have been a problem.
? What is suspicious about the recorder? Choose two.
- It uses port 443 for its connection :: Almost everything does.
+ The target has never been seen before
- It has a private address in the network :: All devices inside have one.
+ It sends a lot, but not to its maker
= New target + large volume out + role does not fit.
? What do you do first?
- Switch the recorder off and reset it completely :: Then the traces are gone.
- Delete the flows so that nobody sees them :: They are the only evidence so far.
+ Block its way out, leave it on, save the logs
- Double the bandwidth of the internet line :: Then the data flows out twice as fast.
= Stop the outflow, preserve evidence.
? Which design measure would have prevented this? Choose two.
+ Building devices may only reach set targets
- More bandwidth on the line to the Internet :: The outflow would only have been faster.
- Shorter DHCP leases for building devices :: The address does not matter here.
+ Alarm: many gigabytes to a new target
= Least privilege and detection.

%% streaming-telemetry | Streaming Telemetry | From polling to pushing.
== models-dashboards | Models, encodings and dashboards | 13
@goals
- Explain how streaming telemetry differs from SNMP
- Classify YANG, gNMI and OpenConfig
- Build a dashboard that answers a question
@terms
- YANG: language that describes the structure of configuration and state data
- gNMI: protocol for subscribing to and changing such data (gRPC, HTTP/2, TLS)
- Time-series database: store for values with a time stamp and labels
- Cardinality: number of different label combinations
@theory
### Subscribe instead of asking
With SNMP, the manager asks 500 devices every 5 minutes for 200 values, one after the other. With **streaming telemetry**, it tells the device *once*: “Send me these values every 5 seconds, and that one immediately on every change.”

```
gnmic -a sw1:57400 subscribe
   --path /interfaces/interface[name=eth1]/state/counters --stream-mode sample --sample-interval 5s
   --path /interfaces/interface/state/oper-status          --stream-mode on-change
```

| | SNMP | Streaming |
|---|---|---|
| Start | manager asks | device sends |
| Interval | 1–5 minutes | 1–10 seconds, or on change |
| Transport | UDP | TCP + TLS |
| Structure | OID numbers | **YANG** paths with names |
| Load on the device | rises with every manager | low per value |
### Models
**YANG** describes: “An interface has a name, a counters container with in-octets: 64 bits.” From this, documentation, checks and code are generated. **OpenConfig** = models across manufacturers; in addition, each has its own (*native*), usually more complete. The same model is also used by NETCONF and RESTCONF for configuring.
### Storing
`in_octets{device="sw1", if="eth1"} 81726312 @ 14:05:05`. Database: Prometheus, InfluxDB, VictoriaMetrics. Watch the **cardinality**: every combination of labels is its own curve. A label “client IP” turns 500 curves into 5 million.

Raw data for 14 days, 5-minute averages for a year. When compressing, always keep the **maximum** as well, not only the average.
### A good panel
Each panel answers *one question*, which is its title: “Is the internet line sufficient?” Arrange from top to bottom: service OK? → which part? → details. Zero at the bottom of the axis, unit, limit as a line. 40 panels on one page answer nothing.
@example Wallpaper
On the large screen in the operations room, 60 graphs glow. In a failure, someone asks: “Where do I see whether Graz works?” Nobody knows. The new first page has six fields: one per site, green or red, the reason underneath. Everything else is one click deeper. It looks less impressive and is used.
@check
? What is the main difference between streaming telemetry and SNMP polling?
- It uses UDP, which SNMP is not able to do :: SNMP does use UDP.
- It works without a network connection :: Values have to travel somehow.
- It only transmits text that people can read :: It usually transmits compact binary data.
+ The device sends by itself once subscribed
= Subscribe once.
? What does YANG describe?
+ Structure and types of the data
- The colours of a dashboard :: This is done by Grafana or another program.
- The encryption used by SNMP :: YANG belongs to NETCONF, RESTCONF and gNMI.
- The tables of a database :: It describes the device and not the storage.
= A data model.
? You add the client IP as a label to a metric. What happens?
- The clock becomes more precise :: Labels have nothing to do with it.
- Nothing, a label is only text :: Each new value creates a new time series.
+ The number of series explodes
- The stored data becomes smaller :: It grows, often a thousandfold.
= Cardinality.

== migration-bursts | Microbursts and migration from SNMP | 12
@goals
- Explain what averages conceal
- Decide what to replace first
- Run both systems in parallel
@terms
- Microburst: very short overload, often milliseconds
- Output drop: packet discarded because the queue was full
- Aggregation: combining many values into one
@theory
### Five minutes hide everything
A line at 100 % for 0.4 seconds, then quiet again. In this time, the queue overflows and packets are lost. In the 5-minute graph: 17 %.
::load id=burst window=300 | Change the interval. From which point do the bursts become visible?

Calculate: 0.4 s of 100 % in 300 s contributes 0.13 percentage points. Nobody sees that. But a phone call hears it.

If the graph is calm and yet packets are being dropped, believe the **drop counter**: `ifOutDiscards`, `show interfaces | include drops`. It counts every single one, no matter how short the burst.
### Where do bursts come from?
- Ten servers answer *one* question at the same time (*incast*)
- 10 Gbit/s in, 1 Gbit/s out: the device in between has to buffer
- Backups and snapshots starting on the full minute
- Video key frames

Remedies: distribute start times, larger buffers in the right place, QoS so that voice does not wait, limit the sender (*shaping*), a faster port.
### Which to replace first?
SNMP is not dead. Many devices can do nothing else, and for “temperature every 5 minutes” it is sufficient. Order for the change:

1. **Uplinks and drop counters** in the core: greatest benefit from seconds
2. **On-change** for link, BGP and OSPF states
3. Optical levels, queues
4. Access switches, UPS, printers: *stay* with SNMP

Run both **in parallel** for a few weeks and compare. If the curves deviate, one of the two calculations is wrong, and better to find that out before the old system goes.
@example 17 % and yet choppy
For months, calls at a site break up for fractions of a second. Line: 17 % on average, therefore “not the network”. A look at the switch: 48,000 output drops per hour. Telemetry every second shows peaks exactly every 25 seconds: a database synchronises with 10 Gbit/s behind a 1 Gbit/s port. The sender was limited to 600 Mbit/s. Synchronising takes 0.3 seconds longer, calls are clean.
@check
? A line is at 100 % for 3 s and at 10 % for the remaining 297 s. What does the 5-minute average show?
- About 100 % :: The mean dilutes the peak.
+ About 11 %
- About 55 % :: The two values do not last equally long.
- About 3 % :: Seconds and percent have been mixed up.
= (300 + 2,970) / 300 = 10.9 %.
? Which SNMP value reveals microbursts even with slow polling?
- sysUpTime :: It shows a restart.
- ifOperStatus :: The port stays up all the time.
- ifAlias :: It is the description of the port.
+ ifOutDiscards
= The counter does not forget.
? What do you migrate to streaming first?
+ Uplinks and drops in the core
- All of the office printers :: One value per minute is enough for paper.
- The UPS down in the cellar :: It changes slowly, and SNMP is enough.
- Everything on one weekend :: Nobody could find a mistake in it.
= Where seconds matter.

== challenge | Challenge: detect a microburst | 14
@text
The call centre complains about dropouts “every now and then”. The monitoring system polls every 5 minutes. Use the tool with the line “Short bursts” and switch between the intervals.
@tool load id=burst window=300
@quiz
?input Read the highest value with averages over 5 minutes, in percent (rounded to whole numbers).
+ 17
+ 18
= One single point, completely harmless.
? What is the highest value with averages over 1 second?
- 100 % :: For this, the interval is still too long.
- 17 % :: That was the five-minute value.
+ About 50 %
- About 5 % :: The peak is clearly visible here.
= Even one second conceals half of it, since the burst lasts only 0.4 s.
? At which interval do you see the real 100 %?
- 1 second :: It still averages burst and silence.
- 10 seconds :: The burst has shrunk to a few percent.
- 1 minute :: Hardly anything is left to see.
+ 100 ms
= The interval must be shorter than the event.
?input At what distance do the bursts recur, in seconds?
+ 25
= At 0:12, 0:37, 1:02 …
? What does this regularity indicate?
+ A job with a fixed schedule
- A cable with a loose contact :: Loose contacts do not keep to a timetable.
- A storm of broadcast packets :: It would not stop after 0.4 s.
- An attack by many computers :: It would hardly pause every 25 seconds.
= Machines are punctual.
? How do you prove this without a new monitoring system?
- Set the average from five minutes to one hour :: This hides even more.
+ Compare the discards, capture briefly
- Restart the switch and see whether it goes away :: It deletes the counters that could prove it.
- Ask the users to count the drop-outs by hand :: They notice only a part of them.
= The counter proves loss, the capture shows the sender.

%% synthetic-monitoring | Synthetic Monitoring | Be your own first customer.
== active-tests | A test that behaves like a user | 14
@goals
- Distinguish passive measuring from active testing
- Choose how deep a test looks: ping, port, page, text, journey
- Calculate interval and number of failures from the outage you want to notice
@terms
- Synthetic test: a program that regularly does what a user would do
- Probe: the place from which such a test runs
- Detection time: time from the beginning of the fault to the alarm
@theory
### Watching and trying
SNMP, flows and logs are **passive**: they describe what is going on anyway. At night, when nobody orders anything, they describe silence, and a broken shop looks exactly like a quiet one.

A **synthetic test** does not wait for a user. Every minute, it does itself what a user would do: resolve the name, open the connection, load the page, look for a word on it. This gives you an answer even at 3 a.m., and always to the same question, so that today can be compared with last month.

Each test delivers two things: **did it work?** and **how long did each part take?** Name 3 ms, TCP 21 ms, TLS 24 ms, server 180 ms: if the total doubles, you can see at once which part is to blame.
### How deep does the test look?
A ping proves that a machine is alive. It does not prove that anybody can work. Try the faults one after the other and look at who stays green:

::probepoints fault=database | The application still answers, even with status 200, and yet nobody can buy anything.

The most frequent surprise is the line “status 200”. Many applications show their error page politely with “200 OK”. So look for a **word which only a healthy page contains**, for example the stock level from the database.

| Depth | Costs | Use it for |
|---|---|---|
| Ping, port | almost nothing | every device; narrowing down |
| Page with text | one minute to set up | every important page |
| Whole journey | maintenance with every redesign | the two or three things the company lives from |
### How often, and after how many failures?
A single failed test may be a lost packet. Three in a row are hardly chance. But three in a row also take time, and a short outage may be over by then:

::watchgap every=60 fails=3 lasts=120 | Make the two-minute fault trigger an alarm. Change the interval first, then the number.

```
detected for certain, if the fault lasts at least     failures × interval
alarm after at most                                   failures × interval
```

If you want to hear of every fault that lasts two minutes or longer, with three failures, then test every 40 seconds at the latest. Testing more often is better than requiring fewer failures: 10 s × 3 is both faster and more reliable than 60 s × 1.
@example The polite error
A ticket shop tests its start page every minute: status 200, green for months. On Saturday morning no tickets are sold. The page opens, and in the middle it says “Our offers are being updated”. The database had failed at 02:10, and the application returned this sentence with 200 OK. The test was extended by a single condition: the page must contain “from €”. The next time the database stopped, the call came after 90 seconds.
@check
? Why does passive monitoring not notice a broken shop at night?
- At night the devices do not send any measured values :: They do, just like during the day.
- Passive methods only measure during office hours :: They run all the time.
+ Without users, a fault looks like silence
- The logs are deleted at midnight by default :: Then they would be missing in the morning as well.
= Only a test of your own creates traffic that can fail.
? A page shows “please try later” and answers with status 200. Which test notices it?
- A ping once a second :: The machine is alive.
+ One that looks for a certain word
- A test of port 443 from two places :: The port is open.
- One that only reads the status code :: It reads 200 and is satisfied.
= Choose a word that comes from the database.
?input You test every 30 seconds and call after three failures. How many seconds must a fault last so that it certainly triggers a call?
+ 90
= 3 × 30. With 60 to 90 seconds it depends on chance, below 60 it never does.

== blind-spots | What tests do not see | 14
@goals
- Choose places for probes so that two results locate a fault
- Name what a synthetic test misses in principle
- Recognise monitoring that is wrong itself
@terms
- Vantage point: place from which you measure
- Real user monitoring: measured values sent by the browsers of real visitors
- Dead man's switch: an alarm that comes when a sign of life is missing
@theory
### Two places are worth more than two tests
A probe in your own server room takes a way that no customer takes: no internet line, no public name, no firewall from outside. So place at least two and read them **together**:

| Inside | Outside | Look at |
|---|---|---|
| green | green | nothing, or at what the test does not check |
| green | **red** | public name, internet line, NAT, firewall, certificate chain |
| **red** | **red** | server, application, database |
| **red** | green | the probe itself, or the internal name |

Outside, two providers are better than one. If only one of them reports a fault, the cause probably lies with this provider and not with you. Many systems therefore require: **two of three places**, otherwise no call.
### What a robot does not experience
- **Other ways.** The test buys article 4711 in the same browser every time. That the page fails on old phones, it will never find out.
- **Load.** One test per minute does not feel that 500 people are waiting.
- **The short ones.** Between two tests, the world is unobserved.
- **The warm cache.** The same page every minute is always stored somewhere. The first real visitor waits for the cold one.

That is why large sites add **real user monitoring**: a small script in the page reports how long it took for real visitors. It sees all devices and all ways, but only as long as visitors come, and it reports about people, so data protection has a say. The two complement each other: the robot is punctual, the visitors are many.
### When the monitoring itself is wrong
Before you believe a strange curve, rule out the instrument. Five classics:

| What you see | What is really the matter | Check |
|---|---|---|
| The load jumps to an impossible value, or down to 12 % | counter wrap or restart | `sysUpTime`, 64-bit counters |
| The effect comes before the cause | a clock is wrong | NTP state of the source |
| Packets are missing, yet they were confirmed | the mirror port was overloaded | drops of the recording |
| A flat line at exactly the last value | the data source has died, the chart repeats the old value | age of the last value |
| Everything red at the same second | the probe has lost its own network | a second probe |

And what if the monitoring fails completely? Then it is silent, and silence looks like health. Reverse the logic: the system sends a sign of life every minute to a second, simple service elsewhere. If it stays away for five minutes, **that one** calls.
@example The flat line
For three days, the temperature in the server room is exactly 22.4 °C. Nobody is surprised; 22.4 is a good value. On the third evening, the first server switches itself off because of the heat. The sensor had lost its network connection, and the chart drew the last known value to the right edge, again and again. Since then, each chart shows the age of its newest value, and “no data for 10 minutes” is an alarm of its own.
@check
? The probe inside is green, the one outside is red. Where do you look first?
- At the database of the application :: Then the inside probe would be red as well.
- At the load of the web server :: It serves the inside probe without problems.
- At the switch in the server room :: The inside probe uses it, too.
+ At public name, line and firewall
= The difference between the two ways is the list of suspects.
? A measured value has been exactly the same for hours, to the decimal place. What do you suspect?
+ No new values are arriving
- The system is especially stable today :: Real measured values always tremble a little.
- The interval between tests is too short :: Then there would be many, but different values.
- The limit for the alarm is too high :: It does not change the curve.
= Show the age of the newest value next to it.
? What does real user monitoring see that a synthetic test does not?
- Faults at night, when there are no visitors :: Exactly then it is blind.
- The reason why the server is slow :: It only sees the effect in the browser.
+ Devices and ways you never thought of
- The load of the internet line in percent :: That is what the counters of the router are for.
= The robot always takes the same way.
? How do you learn that the monitoring itself has stopped?
- It sends an alarm before it crashes :: A crashed program sends nothing any more.
+ Another system misses its sign of life
- All the displays turn red at once :: Most of them simply stop changing.
- The log of the monitoring contains it :: Nobody reads it at that moment.
= The second system must be elsewhere, with its own line.

== challenge | Challenge: green inside, closed outside | 22
@lab green-inside

%% dashboards-alerts | Percentiles, Dashboards and Alert Rules | From a number to a decision.
== percentiles | Percentiles without self-deception | 14
@goals
- Read mean, median, p95 and p99 side by side
- Explain why percentiles must not be averaged
- Calculate a rate and a percentile with PromQL
@terms
- p95: 95 % of the measured values are smaller or equal
- Histogram: counters for value ranges, for example “up to 100 ms”
- PromQL: query language of Prometheus
@theory
### Who waits for the average?
Eight of a hundred requests take two seconds, the others 50 ms. The mean is 206 ms, and it is the one duration that not a single request took. Change the share and watch which figure reacts first:

::latencymix slow=8 page=20 | With 20 requests per page, 8 % slow requests spoil four out of five pages.

- **Median (p50)**: the ordinary case. Good for “is it generally fine?”
- **p95**: one in twenty is worse. The usual value for alarms.
- **p99**: one in a hundred. Important if a page consists of many requests.
- **Maximum**: always looks terrible, one outlier is enough. Keep it, but do not wake anybody for it.

A percentile needs **enough values**. The p99 of 40 requests is simply the slowest one.
### Two traps in adding up
**Percentiles cannot be averaged.** Server A answers 9,900 requests with p95 = 50 ms, server B 100 requests with p95 = 4,000 ms. The average of both is 2,025 ms. But of all 10,000 requests, 95 % are faster than about 50 ms. The chart would report a catastrophe that one visitor in a hundred meets.

The same applies to time: the mean of twelve five-minute p95 values is not the p95 of the hour.

The solution is a **histogram**. Instead of a finished percentile, each server only counts: how many up to 100 ms, up to 250 ms, up to 1 s? Counters may be added, and the percentile is calculated afterwards from the sum. The price: the result is only as precise as the limits of the ranges.
### Five queries that are enough for a start
Prometheus collects values every few seconds from *exporters* and stores them with labels. You ask with PromQL:

```
up == 0                                                      which targets do not answer?
rate(node_network_receive_bytes_total{device="eth0"}[5m]) * 8        bits per second
rate(node_netstat_Tcp_RetransSegs[5m]) / rate(node_netstat_Tcp_OutSegs[5m])   share repeated
probe_success == 0                                           which synthetic tests fail?
histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))
```

`rate()` is the pocket calculator from the SNMP lesson: difference of two counter readings divided by the time. It also recognises a restart, because a counter must never become smaller. The brackets `[5m]` say over how long it averages: short ones show peaks and tremble, long ones are calm and late. Take at least four times the collection interval.
@example The chart that always said 300 ms
A portal shows “average response 300 ms”, for months. The support line is nevertheless overrun. The team adds p50 and p99: 80 ms and 9 s. Two kinds of visitors had been hidden in one number. The slow ones all came from one branch whose requests made a detour through an old proxy. After that, the median hardly changed, p99 fell from 9 s to 400 ms, and the phone fell silent.
@check
? 3 % of the requests take ten seconds. Which figure shows it?
- The median :: It only changes once half of them are slow.
- The 95th percentile :: 97 % are fast, so it still shows a fast one.
+ The 99th percentile
- The smallest value :: It shows the best case.
= The percentile must lie in the share you are looking for.
? Ten servers each report their own p95. How do you get the p95 of all requests?
- By averaging the ten values :: A server with ten requests would count as much as one with a million.
- By taking the largest of the ten :: That is the p95 of the worst server.
- By adding all ten values :: Durations of different requests cannot be added like that.
+ From the sum of their histograms
= Add the counters first, then calculate the percentile.
? What does `rate(x[5m])` calculate from a counter?
+ The increase per second over five minutes
- The last value of the past five minutes :: That would be x without rate.
- The sum of all values of five minutes :: Counter readings are never added up.
- The largest value within five minutes :: For this there is max_over_time.
= Multiply bytes by 8, and you have bits per second.

== alert-rules | Service levels and rules that call at the right time | 15
@goals
- Turn an objective into an error budget
- Derive call or ticket from the burn rate
- Write an alert rule and test it without an outage
@terms
- Error budget: what may fail while the objective is still met
- Burn rate: how many times faster than planned the budget is being used up
- Pending: the condition is true, but not yet for long enough
@theory
### 100 % is the wrong objective
Nobody reaches 100 %, and whoever promises it must never change anything again. Agree on a number together with those who use the service, and on the period: “99.9 % of the logins succeed, over 30 days”. What is left over is the **error budget**:

| Objective | Budget in 30 days | This means |
|---|---|---|
| 99 % | 7.2 hours | one bad working day |
| 99.9 % | 43 minutes | one failure, quickly repaired |
| 99.99 % | 4.3 minutes | nobody gets up in time for that; only automatic switchover helps |

The budget ends the dispute between “change quickly” and “touch nothing”: while some of it is left, changes are allowed. If it is used up, stability comes first.
### How fast is it burning?
An error rate of 2 % sounds small. With an objective of 99.9 %, it is twenty times more than planned: the budget of a whole month is gone after a day and a half.

::slobudget target=99.9 errors=2 | Find an error rate for which a ticket is enough. Then change the objective.

From this follow two simple rules, which replace dozens of limits:

- **Call**: burn rate above 14.4, measured over one hour *and* over the last five minutes. That is 2 % of the month in an hour. The short window makes sure that nobody is called for something that is already over.
- **Ticket**: burn rate above 1 for days. Nothing is on fire, but the month will not end well.
### A rule, line by line
```
groups:
  - name: shop
    rules:
      - alert: ShopBroken
        expr: probe_success{job="shop"} == 0
        for: 30s
        labels: { severity: page }
        annotations: { summary: 'The shop page does not show the stock' }
```

- `expr`: the condition. Every series that fulfils it becomes an alarm of its own.
- `for`: it must hold for this long. Until then the alarm is *pending*, afterwards *firing*.
- `labels`: decide who gets it. The **Alertmanager** groups, silences during maintenance, and sends: *page* to the telephone, *ticket* to the system.
- `annotations`: the text for a person who has just been asleep. Effect first, then a link to the instructions.

**Test the rule before you need it.** `promtool test rules` feeds invented values to it: three failures in a row → silence, half a minute of failures → alarm. And once a quarter, break the service on purpose, with an announcement, and see whether the telephone rings. An alarm that has never rung is only an assumption.
@example 41 rules become three
A booking system has 41 alert rules for CPU, memory, queues and lines. In March: 260 calls, and the two real failures were reported by customers. The team agrees on 99.5 % successful bookings and writes three rules: burn rate above 14.4, burn rate above 1, no data for five minutes. The old 41 remain as charts. In April: five calls. Each time bookings were really failing, and each time the old charts showed why.
@check
?input Objective 99 % over 30 days, 3 % of the requests are failing. What is the burn rate?
+ 3
= 3 % divided by the permitted 1 %. The budget lasts for ten days.
? Why is the burn rate also measured over the last five minutes?
- Because one hour contains too few values :: It contains more than five minutes do.
+ So that nobody is called after it is over
- To reach a more exact percentile value :: It is about a share, not about a percentile.
- Because Prometheus forgets after five minutes :: It stores data for weeks.
= A short failure raises the hourly value for a whole hour.
? The rule says `for: 30s`. The test fails once and then succeeds again. What happens?
- The telephone rings 30 seconds later :: By then the condition is no longer fulfilled.
- The alarm stays until somebody confirms it :: It never began.
- The rule is switched off for 30 seconds :: It is evaluated all the time.
+ It was pending, and nobody is told
= Nevertheless the failure is stored and visible in the chart.

== challenge | Challenge: four red devices, one cause? | 22
@lab six-red

%% capture-methods | Capturing Packets | In the right place at the right time.
== taps-spans | Mirror ports, TAPs and host captures | 13
@goals
- Choose a capture method without distorting the result
- Know the limits of a mirror port
- Choose the capture point according to the question
@terms
- SPAN / mirror port: the switch copies traffic to a port
- TAP: device in the cable that copies all signals
- Promiscuous mode: network card also accepts frames for others
@theory
### Three ways
| | Advantage | Weakness |
|---|---|---|
| **On the host** (tcpdump, dumpcap, pktmon) | immediate, sees what the program sees | loads the host; sees packets *before* the network card processes them |
| **Mirror port** | no interruption, any port | copies are dropped if overloaded; errors are filtered; times imprecise |
| **TAP** | complete, incl. damaged frames, precise times | must be plugged in (interruption), costs money |

Why not simply plug your laptop into the switch? A switch only sends frames to the port of the recipient. You would see broadcasts and your own traffic.
### Overflow in the mirror
A port with 1 Gbit/s in *both* directions generates up to **2 Gbit/s** of copies. The mirror port can do 1 Gbit/s. The rest is dropped silently, and you will search for “losses” which do not exist. Therefore: mirror only one direction, or use a faster port.

```
monitor session 1 source interface Gi1/0/5 rx
monitor session 1 destination interface Te1/1/1
```

*RSPAN* carries the copy in a VLAN to another switch, *ERSPAN* over IP (GRE).
### Deceptions of a host capture
- **Checksum wrong** on all outgoing packets: the network card calculates it later (*offload*). Harmless.
- **Packets with 9,000 or 60,000 bytes** despite an MTU of 1,500: the card splits and combines (*TSO/LRO*).
- **No retransmissions visible at the sender?** They are visible, but whether the first one was lost on the way only the *other side* shows.
### Where?
Question first, then place. “Does the request arrive at the server?” → at the server. “Does the firewall discard it?” → **before and after** the firewall, simultaneously. “Where is time lost?” → at the client *and* at the server; the difference is the network.
@example Loss that did not exist
In a mirror capture, 3 % of the packets are missing. “Our backbone loses packets!” But the servers have acknowledged *all* of the missing ones. An acknowledged packet cannot have been lost. The mirror port was overloaded. Rule: **“ACKed segment that wasn’t captured” is a fault of the recording, not of the network.**
@check
? You connect a laptop to a free switch port and start Wireshark. What do you see of the traffic between two other hosts?
- Everything that the two of them send :: This was the case with the hub.
- Only their TCP handshakes :: The switch does not look at TCP.
+ Almost only broadcasts
- Only their encrypted packets :: Encryption plays no role in forwarding.
= The switch forwards selectively.
? In a host capture, all outgoing packets have wrong checksums. What is the reason?
- The cable of the computer is defective :: Then the incoming ones would be wrong.
+ The card calculates them later
- Somebody is changing the packets :: An attacker would calculate them correctly.
- The router is calculating them anew :: The router comes after the recording.
= Checksum offload.
? Does a firewall discard packets? Where do you capture?
- Only on the client :: You see that something is missing, but not where.
- Only on the server :: The packet might have disappeared before the firewall.
- On the Internet behind it :: You cannot normally get there.
+ On both sides of it at once
= In before but not after = proof.

== filters-privacy | Capture filters, ring buffers and permission | 12
@goals
- Write capture filters (BPF)
- Set up long recordings with a ring buffer
- Capture lawfully and with restraint
@terms
- BPF: Berkeley Packet Filter, language of capture filters
- Ring buffer: fixed number of files, the oldest is overwritten
- Snaplen: how many bytes of each packet are stored
@theory
### Two filter languages
**Capture filters** decide what is *stored* (BPF). What you do not store is lost. **Display filters** only hide. They look different:

| Purpose | Capture (BPF) | Display (Wireshark) |
|---|---|---|
| Host | `host 10.1.0.5` | `ip.addr == 10.1.0.5` |
| Port | `tcp port 443` | `tcp.port == 443` |
| Network | `net 10.1.0.0/16` | `ip.addr == 10.1.0.0/16` |
| Not my SSH | `not port 22` | `!(tcp.port == 22)` |
| SYN only | `tcp[tcpflags] & tcp-syn != 0` | `tcp.flags.syn == 1` |

Rule: capture **generously** (one host completely, including ARP, DNS and ICMP), display narrowly. Whoever only stores `tcp port 443` never sees that DNS was the cause.
### The fault comes at 3 a.m.
```
tcpdump -ni eth0 -s 128 -C 100 -W 50 -w /var/cap/ring.pcap host 10.1.0.5
```

`-C 100` = 100 MB per file, `-W 50` = 50 files, then overwrite: never more than 5 GB. `-s 128` stores only the first 128 bytes: headers complete, contents hardly at all. That saves space **and** protects privacy. When the fault occurs, stop within the time covered by the ring. (Calculate: 5 GB at 20 Mbit/s ≈ 33 minutes!)
### May I do this?
A capture may contain passwords, mails, health data. In most countries, intercepting *other people’s* communications without permission is a criminal offence, even for administrators.

- **Purpose** and **order** in writing (ticket), as restricted as possible: host, port, time
- Observe company rules; involve data protection and the employees’ representatives where required
- Store encrypted, limit access, **delete** after completion
- Before passing on to a manufacturer: shorten, anonymise (`editcap -s 96`, TraceWrangler)
- At home and in the laboratory: your own devices

This is an orientation, not legal advice. When in doubt: ask *first*.
@example The attachment
An engineer sends the manufacturer a 2 GB capture “for analysis”. It contains the unencrypted mail traffic of the personnel department. The network fault was harmless, the data protection incident was not: report to the authority, notification of those affected. With `-s 96` and a host filter, the file would have been 20 MB in size and contained the same information about the fault.
@check
? What is the effect of a capture filter that is too narrow?
+ Packets needed later are missing
- The packets are there but hidden :: This applies to the display filter.
- The recording grows much larger :: It becomes smaller.
- None, you can widen it later :: Only the next recording gets wider.
= Not recoverable.
? Which options limit a permanent recording to 5 GB?
- `-s 128` :: It shortens the packets, without an upper limit.
+ `-C 100 -W 50`
- `-n` :: It switches off name resolution.
- `-i eth0` :: It chooses the interface.
= 50 files of 100 MB.
? What do you need before capturing other people’s traffic at work?
- Only the password of the administrator :: It opens the door, but gives no permission.
- Nothing, the network belongs to the company :: The conversations of the staff do not.
+ A purpose, a mandate and the rules
- A faster laptop with a larger hard disk :: Technology is not the question here.
= Technical possibility is not permission.

== challenge | Challenge: five hypotheses, five capture points | 12
@text
Path: **PC** – SW1 – **FW** – R1 – Internet – R2 – LB – **SRV1/SRV2**. You may capture at: (1) PC, (2) FW inside, (3) FW outside, (4) LB inside, (5) SRV1. For each hypothesis, choose the smallest set of points which can *prove* or *refute* it.
@quiz
?match Assign the capture points.
+ The firewall discards the SYN-ACK -> FW inside and FW outside simultaneously
+ The PC sends its DNS queries to the wrong server -> PC alone
+ SRV1 receives no requests from the load balancer -> LB inside and SRV1 simultaneously
+ The server thinks for a long time before answering -> SRV1 alone
+ The Internet between the sites loses packets -> FW outside and LB inside simultaneously
= “Something disappears in X” always needs both sides of X.
? A mirror port with 1 Gbit/s is to copy a port with 800 Mbit/s in and 700 Mbit/s out. What happens?
- Everything fits, since 800 is less than 1,000 :: Both directions go into one.
- The original connection becomes slower :: The original has priority.
- The switch refuses to set up the mirror :: It sets it up without a warning.
+ About a third of the copies are lost
= 1,500 Mbit/s into 1,000.
? The fault occurs once a night. How do you set up the recording?
- One single file without any upper limit :: The disk is full before the fault comes.
+ Ring buffer, stopped by the alarm
- Somebody sits next to it and presses stop :: It works until the first tired night.
- Only ICMP, to save space on the disk :: The fault is hardly going to be in ICMP.
= The disk does not fill up, and the moment is included.
? You need headers and times, not contents. Which option do you set?
+ A short snaplen, such as 128 bytes
- Promiscuous mode switched off :: It decides whose packets, not how much of them.
- A longer MTU on the interface :: It changes the network instead of the recording.
- A display filter for the headers :: The contents would be stored all the same.
= Less data, less risk.
?input A ring of 40 files of 250 MB (10⁶ bytes); traffic 80 Mbit/s. How many minutes does it cover (rounded to whole numbers)?
+ 17
+ 16
= 10,000 MB / 10 MB/s = 1,000 s ≈ 16.7 min.

%% wireshark-skills | Working with Wireshark | From flood to finding.
== display-filters | Display filters in depth | 13
@goals
- Combine conditions precisely
- Avoid the pitfalls with != and addresses
- Find a filter you do not know
@terms
- Field: named part of a packet, for example `tcp.dstport`
- Operator: comparison such as ==, >, contains
@theory
### Building blocks
```
dns                                   protocol present
ip.addr == 192.168.1.20               sender OR recipient
tcp.dstport == 443                    only the destination
frame.len > 1000                      comparison
http.host contains "shop"             part of a text
tcp.flags.syn == 1 and tcp.flags.ack == 0      connection attempts
(dns or arp) and not ip.addr == 192.168.1.1    parentheses
tcp.stream == 4                       one conversation
```
::capture id=morning | Try the filters. This capture was built from real bytes and can also be opened in Wireshark.
### Filters that find faults
| Filter | Shows |
|---|---|
| `tcp.analysis.retransmission` | repeated segments |
| `tcp.analysis.zero_window` | receiver full |
| `tcp.flags.reset == 1` | aborted, rejected |
| `dns.flags.rcode == 3` | name does not exist |
| `http.response.code >= 400` | web errors |
| `icmp.type == 3` | “unreachable” |
| `tls.handshake.type == 1` | `Client Hello` with the server name |
### Pitfalls
- `ip.addr != 10.0.0.5`: `ip.addr` stands for *two* fields. Older versions of Wireshark understood “at least one of the two is different”, which is almost always true. Since version 4 it means “neither”. Unambiguous everywhere: `!(ip.addr == 10.0.0.5)`.
- `tcp.port == 80 or 443` is wrong. Correct: `tcp.port == 80 or tcp.port == 443`, or in Wireshark `tcp.port in {80, 443}`.
- `http` does not show the ACKs belonging to it. For the entire conversation: follow the stream.
### Finding a filter without knowing it
Click on the field in the packet → the name appears in the status bar at the bottom. Right-click → *Apply as Filter → Selected*. This way, you learn the names by the way.
@example Three filters, one diagnosis
“The PC does strange things in the morning.” 40,000 packets. `dns.flags.rcode == 3`: 300 queries for `wpad` and an old server name. `tcp.flags.syn == 1 and tcp.flags.ack == 0`: 60 attempts to 10.9.9.9, always three in a row, never an answer. `ip.addr == 10.9.9.9`: the old print server. A login script was still looking for it, 20 seconds per attempt. Four minutes from the file to the cause.
@check
? Which filter shows only connection attempts, not the answers?
- `tcp.flags.syn == 1` :: The SYN-ACK also carries SYN.
- `tcp.flags.ack == 1` :: That is almost everything except the attempts.
+ `tcp.flags.syn == 1 and tcp.flags.ack == 0`
- `tcp.connection.syn or tcp.connection.synack` :: This shows attempts and answers.
= The SYN-ACK also carries SYN.
? How do you unambiguously exclude a host?
- `ip.addr == not 10.0.0.5` :: This is not valid.
+ `!(ip.addr == 10.0.0.5)`
- `host != 10.0.0.5` :: There is no field of this name.
- `ip.src != 10.0.0.5` :: The packets sent to the host remain.
= Independent of the version.
? You see a field and want to filter by it but do not know its name. What do you do?
- Guess until the input line turns green :: Green only means valid, not right.
- Restart Wireshark with another profile :: The fields remain the same.
- Export the packet into a table first :: A detour, and the name is not in it.
+ Click on it: the status bar shows it
= The fastest reference there is.
@practice Filter precisely | capture id=morning
Apply filters and read off the number of packets.
? How many packets does `dns or arp` show?
+ 11
- 7 :: That is DNS alone.
- 4 :: That is ARP alone.
- 72 :: That is the whole file.
= 7 DNS and 4 ARP.
? Which host sent the only RST?
- 192.168.1.10 :: It sent the SYN before.
- 203.0.113.99 :: It never answers at all.
+ 192.168.1.20
- 192.168.1.1 :: The router answers DNS here.
= tcp.flags.reset == 1.
? Which name does `dns.flags.rcode == 3` reveal?
- portal.example.test :: It gets an address.
+ wpad.example.test
- api.example.test :: It is resolved as well.
- printer.example.test :: It does not occur in the file.
= No such name.

== streams-stats | Following streams, statistics and profiles | 12
@goals
- Get an overview of an unknown capture in two minutes
- Follow a stream
- Set up a view for each task
@terms
- Stream: all packets of one connection
- Expert Information: Wireshark’s list of conspicuous events
- Profile: saved combination of columns, colours and filters
@theory
### The first two minutes
Do not start at packet 1. Get an overview:

1. **Statistics → Capture File Properties**: how long, how many, any losses?
2. **Protocol Hierarchy**: what is there at all? 30 % of an unknown protocol?
3. **Conversations** (sort by bytes, then by duration): who is talking?
4. **Analyze → Expert Information**: retransmissions, resets, warnings, with counts
5. **I/O Graph**: when does something happen? where is a gap?

Only then: a filter on *one* conversation, and there from the first packet.
### Follow
Right-click → *Follow → TCP Stream* shows the contents as a dialogue, both sides in different colours, and sets the filter `tcp.stream eq n`. With TLS, you only see gibberish. With HTTP, everything. Even passwords.
### Columns are the best tool
The standard view has “Time” since the start. More helpful:

- **Delta displayed** (time since the previously *displayed* packet): waiting times catch your eye
- `tcp.stream`
- `tcp.time_delta`: time within this connection
- `http.host`, `dns.qry.name`, SNI: names instead of addresses

Sort by delta in descending order: the longest pause is at the top.
### Profiles
One profile per task, switch at the bottom right: “DNS” with columns name, response code, time; “TCP” with stream, sequence, window; “VoIP” … Colours: red for retransmissions and resets, the rest rather calm. You can take the profile folder with you to other computers.
### Command line
```
tshark -r file.pcapng -q -z conv,tcp                conversations as a table
tshark -r file.pcapng -Y "dns.time > 0.5" -T fields -e dns.qry.name -e dns.time
```

Good for large files and repeated tasks.
@example The gap
A program starts slowly: 21 s. 9,000 packets in this time. Sort by *delta*: three gaps of 7 seconds each. Before each one, an identical packet: a query for a licence server which no longer exists. Whoever scrolls through 9,000 lines sees activity everywhere. Whoever sorts by pauses sees *inactivity*, and that was the fault.
@check
? What do you look at first in an unknown capture?
- Packet 1, and then all the others in order :: With 100,000 packets that takes days.
- The colours in the list, above all the red ones :: They show details before you know the whole.
- The contents of the first HTTP request :: Perhaps it has nothing to do with the matter.
+ Properties, hierarchy, conversations
= Overview before detail.
? How do you find the longest waiting time quickly?
+ Sort by the delta time column
- Sort by the size of the packets :: Large packets are not slow ones.
- Filter for arp in the whole file :: It hides the waiting times.
- Count the packets per second :: Few packets can also mean that there is nothing to do.
= Delta column.
? What does “Follow TCP Stream” show with HTTPS?
- The password in clear text :: This is exactly what TLS prevents.
- Nothing, the menu item is missing :: It is there, but shows nothing you can read.
+ Unreadable, encrypted data
- Only the DNS query before it :: This belongs to another stream.
= Without the session keys, no contents.

== challenge | Challenge: ten questions about a capture file | 20
@text
Load the practice file into the analyser, or download it and open it in Wireshark: both work. The scenario: *“This morning everything was strange.”* The PC is 192.168.1.10. Use filters, conversations and *follow stream*. Later you can open your own recordings here in the same way; they do not leave your browser.
@tool import sample=morning
@quiz
? Why does the first name resolution take over a second?
- The name portal.example.test does not exist :: It does, as packet 7 shows.
+ The first DNS server does not answer
- The web server is slow with its answer :: It has not been asked yet.
- ARP does not find the address of the router :: It does, in less than a millisecond.
= Packet 3 without an answer, a new attempt to 192.168.1.1 after one second.
? Which IP address does portal.example.test have?
- 203.0.113.40 :: It belongs to another name.
- 192.168.1.1 :: This one gave the answer.
- 203.0.113.99 :: Nobody answers there.
+ 198.51.100.20
= Packet 7.
?input How many packets carry the mark “TCP Dup ACK”?
+ 3
= tcp.analysis.duplicate_ack; the third triggers the fast retransmission.
?input What is the number of the packet with the fast retransmission?
+ 25
= tcp.analysis.fast_retransmission
? Which server name does the PC give in the TLS `Client Hello`?
+ api.example.test
- portal.example.test :: The portal is contacted over HTTP.
- wpad.example.test :: This name does not exist.
- None, since it is encrypted :: The name is readable unless ECH is used.
= The SNI is readable in clear text.
? What happens when connecting to 192.168.1.20 on port 445?
- A firewall silently discards the SYN :: Then there would be no answer at all.
- The connection is established and closed :: No SYN-ACK ever arrives.
+ The host refuses with RST
- The name of the host is not found :: An address is used here.
= Answer after 0.4 ms: reachable, but no service.
? What happens with 203.0.113.99:8443?
- An immediate RST from the host :: This is how port 445 behaved on the other host.
+ Three SYNs, never an answer
- An ICMP message from the router :: It comes for another connection.
- A TLS error after the handshake :: There is no handshake.
= Packets 53 to 55: filtered or not reachable.
? Which password was transmitted in clear text?
- admin :: That is the user name.
- printer :: That only describes the device.
- Summer-2025 :: It does not occur in the file.
+ Copier-114
= Follow the stream to 192.168.1.30: POST /login over HTTP.
?input Which MTU does the router 203.0.113.1 report?
+ 1400
= icmp: fragmentation needed.
? How does the PC react to it?
+ It sends the data again in two parts
- It gives up and closes the connection :: The transfer goes on.
- It sends the same large packet again :: This would end at the same place.
- It raises the MTU of its network card :: It would make the packets even larger.
= Packets 61 and 62: 1,360 and 100 bytes. Path MTU discovery works.

%% tcp-analysis | TCP Analysis | Reading a conversation’s health.
== symptoms | Retransmissions, duplicates and resets | 13
@goals
- Assign symptoms to causes
- Judge the number instead of the mere existence
- Read resets by sender and time
@terms
- Fast retransmission: repetition after three duplicate ACKs
- RTO: retransmission timeout, repetition after waiting
- Out-of-order: packet arrives after a later one
- RST: immediate termination
@theory
### What the marks mean
| Mark | Happened | Cost |
|---|---|---|
| *Previous segment not captured* | a gap: lost, or late, or missed by the recording | – |
| *Dup ACK* | receiver: “I am still waiting for byte X” | little |
| *Fast retransmission* | sender reacts to 3 dup ACKs | about 1 RTT |
| *Retransmission* (after RTO) | nothing came back at all | 200 ms to seconds, throughput collapses |
| *Out-of-order* | different paths | little |
| *Spurious retransmission* | had already arrived | hint of a delay |

A few repetitions are **normal**: TCP deliberately accelerates until something is lost. Under 0.1 % is unremarkable, above 1 % noticeable, above 3 % bad. Calculate the ratio, instead of being frightened by red lines.
### Where was it lost?
Captured **at the sender**: you see the original *and* the repetition → loss lies behind you. Captured **at the receiver**: you see the gap, then the repetition → loss before you. If you see original and repetition at the receiver, the *ACK* was lost or late.
### Reading a reset
| Pattern | Meaning |
|---|---|
| SYN → RST at once | port closed |
| SYN → RST, but TTL differs from the server’s other packets | a device *in between* refuses |
| Data flows, then RST from the server | program crashed or terminated |
| After exactly 300 or 3,600 s of silence: RST or nothing | firewall or load balancer has forgotten the connection |
| Client sends RST after all data | browser saves the friendly goodbye; harmless |

Remedy for idle connections: *keepalive* shorter than the timeout of the firewall.
### SYN without an answer
1 s, then 2, then 4 … between the attempts: nothing comes back. Capture on the other side decides whether it arrives there.
@example 3,600 seconds
Database connections “break off at random”. In the captures, RST always comes after a pause of exactly 3,600 seconds, and the TTL of the RST is 63 instead of 57. So not from the server, but from the firewall one hop away: its table forgets idle connections after an hour. Keepalive every 10 minutes: solved. Two teams had previously exchanged database drivers.
@check
? Three duplicate ACKs are followed immediately by the missing segment. What is this called?
- RTO, the retransmission timeout :: Then there would be a pause of 200 ms or more.
+ Fast retransmission
- Handshake of a new connection :: It consists of SYN packets.
- Zero window of the receiver :: This is about room in the buffer.
= Without waiting for the timer.
? A reset has a clearly different TTL from the other packets of the server. What do you suspect?
- The server has two power supplies :: They do not change a TTL.
- The name server gave a wrong address :: Then the other packets would differ as well.
- The MTU on the path is too small :: This is reported by ICMP.
+ A device in the path sent it
= A different distance, therefore a different sender.
? 40 retransmissions in 100,000 packets. How do you judge this?
+ Unremarkable, 0.04 %
- A serious fault, 40 % :: Divide once more.
- Noticeable, about 4 % :: Two places too far.
- An attack on the server :: Loss is not an attack.
= Ratio, not absolute number.

== windows-response | Window, throughput and response time | 13
@goals
- Recognise receiver, network and sender limits
- Read a sequence graph
- Separate network time from server time
@terms
- Receive window: how much the receiver can still accept
- Congestion window: how much the sender believes the network can take
- Zero window: receiver is full
- Bytes in flight: sent but not yet confirmed
@theory
### Who is slowing down?
A sender is slowed by exactly one of three:

| Limit | In the capture |
|---|---|
| **Receiver** | bytes in flight = receive window; *Window full*, *Zero window* |
| **Network** | bytes in flight well below the window, rise and drop after losses (saw teeth) |
| **Sender** | pauses, although window and network have room: the program delivers nothing |

*Zero window* means: the program on the receiving side does not fetch the data. Overloaded PC, slow hard disk, a paused video. The network is innocent.
### Window and scaling
The field has 16 bits, max. 65,535. In the handshake, both sides agree on a factor (*window scale*). If the handshake is **missing** in the recording, Wireshark does not know the factor and shows windows that are far too small. So always start recording *before* the connection.
### The sequence graph
*Statistics → TCP Stream Graphs → Time Sequence*:

```
 bytes │            ╱  steep and even: good
       │         ╱
       │     ───       horizontal: pause – who is it waiting for?
       │   ╱
       │ ╱              small step back: retransmission
       └────────────── time
```

The gradient is the throughput.
### Response time: three numbers
1. **iRTT**: SYN → ACK of the handshake = pure network
2. **Time to first byte** from the request
3. **Transfer**: first to last byte

`server time ≈ time to first byte − iRTT`. This works if the capture is at the client. The ACK of the request before the answer is additional evidence that it *arrived*.
@example Zero window
“The network is too slow for our CAD files.” The capture on the workstation shows: every 2 seconds *Zero window* **from the workstation**. A virus scanner was checking each block before the program could accept it. An exception for this directory made loading four times as fast. The new 10-gigabit network that was already being tendered was not needed.
@check
? The receiver repeatedly reports “Zero window”. Where is the bottleneck?
- In the network between the two :: It delivers; the buffer is full because of that.
- In the program of the sender :: It would like to send more.
+ In the receiving computer
- In the resolution of the name :: This was finished long ago.
= Its buffer is not being emptied.
? Handshake 20 ms, first byte of the answer 1,520 ms after the request. How large is the server time, roughly?
- About 20 ms :: That is the network.
+ About 1.5 s
- About 1.54 s, all network :: Added instead of subtracted.
- It cannot be estimated :: The two numbers are enough.
= 1,520 − 20.
? Wireshark shows a window of 500 bytes, and yet it is running fast. What is likely?
- The network is defective in one direction :: Then it would not be fast.
- The server reports a wrong window on purpose :: There is a simpler explanation.
- TCP does not make use of the window at all :: It always does.
+ The handshake, and with it the factor, is missing
= Start recording before the connection.
@practice Losses in a real file | capture id=morning filter="tcp.stream==0"
The filter shows the connection to the portal.
? How long did the repair of the lost segment take, from the gap (packet 19) to the repetition (25)?
+ About 23 ms
- About 1 s :: This would be a timeout.
- About 0.3 ms :: A round trip is needed at least.
- About 200 ms :: This is the smallest timeout, and it was not needed.
= One round trip: fast retransmission.
? Which acknowledgement number do the duplicate ACKs repeat?
- 3576 :: The next segment begins there.
- 171 :: This is the length of the request.
+ 2128
- 7920 :: It comes after the repair.
= The first byte of the missing segment.
? What does ACK 7920 in packet 26 mean?
- 7,920 packets were lost on the way :: The number counts bytes.
+ Everything up to there has arrived
- The receiver still has room for 7,920 bytes :: This would be the window.
- The connection ends after 7,920 bytes :: This is shown by FIN.
= Segments 21 and 23 had been buffered.

== three-slow | Three slow transfers, three causes | 15
@goals
- Tell loss, slow receiver and slow sender apart in the sequence graph
- Support each finding with a filter and a number
- Say which change would help, and which would not
@terms
- tcptrace graph: bytes over time, with confirmations and the receiver’s limit
- Bytes in flight: sent, but not yet confirmed
- Window update: the receiver has room again
@theory
### Same size, same line, same complaint
These three transfers were really recorded for this lesson: the same file of 200,000 bytes, the same line with a 40 ms round trip, three different brakes. Without a brake, it would take about a third of a second. Decide for each picture who is slowing things down, before you let it show you the finding:

::threeslow id=loss | Look at the distance between the confirmed bytes and the limit, and at the horizontal places.

Three lines are enough to read such a picture:

- **Data** rises with every packet sent.
- **Confirmed** follows one round trip later. The vertical distance between the two is what is in flight.
- **Limit** is the last confirmation plus the window. The sender may never go beyond it.

If data sticks to the limit, the receiver brakes. If it stays far below it and steps back again and again, the network brakes. If there is room and nothing comes, the sender brakes.
### The evidence in numbers
| Measured | A | B | C |
|---|---|---|---|
| Duration | 1.67 s | 2.95 s | 2.82 s |
| First byte after | 0.3 ms | 0.4 ms | **1,500 ms** |
| Repeated packets | **18 of 157** | 0 | 0 |
| Window 0 | 0 | **11** | 0 |
| Longest pause | 86 ms | 220 ms | 260 ms |

The display filters for it:

```
tcp.analysis.retransmission          A: the network loses packets
tcp.analysis.zero_window             B: the receiver is full
tcp.analysis.window_full             B: the sender has used the window completely
tcp.time_delta > 0.1                 B and C: pauses. Who ends them?
```

The last filter hits B **and** C. A pause alone proves nothing. Look at the packet that ends it: in B it is always a *Window update* from the receiver, “I have room again”. In C it is data from the server, although the window had been wide open all the time.
### What helps, and what does not
| Brake | Helps | Does not help |
|---|---|---|
| Loss | find the place: cable, duplex, overloaded queue, radio; shorter round trip | more bandwidth on a healthy part of the path |
| Receiver | make the program faster, look at disk or virus scanner; larger buffer against short peaks | anything in the network |
| Sender | find the slow query, storage or calculation | anything in the network, larger windows |

Loss costs more the longer the way is, because TCP needs round trips to recover. A rule of thumb for classic TCP: **throughput ≈ 1.2 × segment size ÷ (RTT × √loss)**. With 1,460 bytes, 40 ms and 1 % loss, that is about 3.5 Mbit/s, no matter whether the line has 100 Mbit/s or 10 Gbit/s. Newer methods such as CUBIC and BBR do better, but the direction is the same.
@example Two teams, one file
A design office fetches plans from head office, and it is slow. The network team finds no loss and closes the ticket. The server team finds no load and closes the ticket. An apprentice opens the capture as a graph: the data sticks to the limit, eleven times the window falls to 0. So neither of the two. The workstation writes each plan to an old USB disk at the same time. With the internal disk, the transfer takes half a second.
@check
? The data sticks to the receiver’s limit, and there is not one repetition. Who is slowing it down?
- The network, through a loss :: Loss leaves repetitions behind.
+ The receiving program
- The server, because it has nothing :: Then the data would stay below the limit.
- The name resolution before it :: It is over before the first byte flows.
= The sender would like to send more, but may not.
? A pause of 260 ms. The last window before it was 64,000 bytes, and everything was confirmed. What follows?
- The receiver was full at that moment :: Then it would have reported 0.
- A packet was lost and was repeated :: Nothing was outstanding.
- The line was overloaded by others :: This delays packets, but there were none.
+ The sender had nothing to send
= Window open, nothing in flight: the program on the server is calculating or reading.
? 1 % loss on a line with 40 ms. The company orders ten times the bandwidth. What happens to this one classic TCP connection?
+ Hardly anything
- It becomes ten times as fast :: Only if the line had been the brake.
- It becomes about three times as fast :: In the formula the root is above the loss, not above the bandwidth.
- It breaks off more frequently :: More room does no harm.
= Bandwidth does not appear in the formula. First find the loss.
@practice Zero window in numbers | capture id=slow
This is a different, short file: one request and one report. Compare it with the three pictures above.
? Which of the three transfers does it resemble the most?
- A, because one packet was repeated :: The repetition costs 30 ms of 3 s.
- B, because the window falls to zero :: Look at the column: it never does.
+ C, because the first byte comes late
- None, because nothing slows it down :: A report takes three seconds.
= Almost the whole time passes before the first byte.
? Which packet proves that the request had arrived long before the answer?
+ The ACK with number 5
- The SYN with number 1 :: At that point there was no request yet.
- The data in number 6 :: This is already the answer.
- The request in number 4 itself :: It only proves that it was sent.
= 30 ms after the request the server confirms it, and then it is silent for almost three seconds.

== challenge | Challenge: “network or server?” | 15
@text
The ERP team: “Reports take three seconds, the network is too slow.” The network team: “It’s your server.” You receive a single capture, recorded on the user’s PC 192.168.1.10. Settle it.
@tool capture id=slow
@quiz
?input How long is the network round trip according to the handshake, in ms?
+ 30
= Packets 1 and 2.
? When was it proven that the request had arrived at the server?
- With packet 1, at the very beginning :: At that time no request had been sent.
- With packet 6, after almost three seconds :: There is an earlier proof.
- Never, the file does not show it :: Look for an ACK from the server.
+ With packet 5, 30 ms later
= The ACK from the server.
? How long did the server then take until the first data?
+ About 2.87 s
- About 30 ms :: This is one round trip.
- About 0.3 s :: One place too far.
- About 1 s :: Subtract packet 5 from packet 6.
= From packet 5 (0.06 s) to packet 6 (2.93 s).
? The network team finds a lost packet in the file. How much did it contribute to the waiting time?
- All of it, loss always has this effect :: The waiting was over before the loss.
- About half, the rest was the server :: Compare 30 ms and 3 s.
+ About 1 %, one round trip
- Nothing at all, no packet was lost :: One was, and it was repeated.
= 30 ms of 3 s.
? What do you write in the ticket?
- The network has been checked and is completely OK. :: No number, nothing that could be checked.
+ Round trip 30 ms, server 2.87 of 2.96 s, see packets 4–6.
- The server team has to improve its server at last. :: A verdict and not a finding.
- Both sides are probably a little to blame for it. :: Polite, but the file says something else.
= Numbers, packet numbers, no verdict on people.
? The network team would also like to do something. Which statement about faster lines is right?
- They would halve the time of the report :: The server would take just as long.
- They would solve the problem completely :: 97 % of the time is not in the network.
- They would make the report even slower :: They do no harm.
+ They would save a few milliseconds
= Only 90 of 2,960 ms are network time.

%% protocol-analysis | Analysing Application Protocols | DNS, HTTP, TLS and SMB on the wire.
== dns-http-tls | DNS, HTTP and TLS in captures | 13
@goals
- Find slow and failed requests
- Obtain information from encrypted traffic
- Read a TLS failure
@terms
- `dns.time`: time between query and answer
- SNI: Server Name Indication in the `Client Hello`
- ALPN: agreement on HTTP/1.1 or HTTP/2
- JA3/JA4: fingerprint of a TLS client
@theory
### DNS
| Look for | Filter |
|---|---|
| slow answers | `dns.time > 0.2` |
| no answer | `dns.flags.response == 0 and !dns.response_in` |
| errors | `dns.flags.rcode != 0` |

One lost query costs 1–5 seconds, depending on the operating system. This is the most common cause of “it hangs at the beginning, then it is fast”.
### HTTP
`http.time > 1` shows slow answers, `http.response.code >= 400` errors. Watch out for **redirect chains**: 301 → 302 → 301, each costs a round trip, with a new host name additionally DNS + TCP + TLS.

Today, however, almost everything is encrypted.
### What TLS nevertheless reveals
| Visible | Benefit |
|---|---|
| **SNI** in the `Client Hello` | which name (except with ECH) |
| Version, cipher suite | outdated? |
| Certificate (up to TLS 1.2) | expired, wrong name |
| Sizes and times | request and answer can be recognised |
| Fingerprint JA3/JA4 | browser or malware? |

**How far does it get?** The last message is decisive:

- `Client Hello`, then nothing → filtered by a device in the path
- `Client Hello` → RST → the server or a proxy refuses this name
- `Alert: handshake_failure` → no common cipher suite or version
- *Alert: unknown CA* **from the client** → client does not trust the certificate
- *Alert: certificate expired* → self-explanatory

In TLS 1.3, alerts after the Server Hello are encrypted; then only the size and direction help.
### With permission: decrypting
Your own browser writes down the session keys with `SSLKEYLOGFILE=/tmp/keys`; Wireshark reads them. For your own tests, that is the correct way, no man-in-the-middle needed. Then *delete* the key file.
@example Only at the partner’s
“Our application cannot establish a connection with the partner.” Capture: `Client Hello` offers TLS 1.0 and 1.1, answer: *Alert: protocol version*. The partner had switched off old versions on Monday. The application was using a library from 2014. No firewall rule in the world would have solved that, but three had already been requested.
@check
? Which information about an HTTPS connection is usually readable without a key?
- The password of the user :: It is encrypted.
+ The name of the server
- The address of the page with its parameters :: It is part of the encrypted request.
- The cookies of the session :: They are in the encrypted header.
= SNI, plus sizes and times.
? The client sends “Alert: unknown CA”. What is the matter?
+ It does not trust the issuer
- The server does not know this client :: Then the alert would come from the server.
- The name could not be resolved :: Without a name, there would be no TLS.
- The two share no cipher suite :: This is called `handshake_failure`.
= The sender of the alert matters.
? You want to analyse your own HTTPS test traffic in Wireshark in readable form. What do you use?
- A longer snaplen for the recording :: More bytes, but still encrypted.
- The private key of the public website :: You do not have it, and with TLS 1.3 it is no use.
+ The session keys from SSLKEYLOGFILE
- Telnet to port 443 of the server :: It does not speak TLS.
= Works with TLS 1.3 as well.

== smb-voice | File services and voice streams | 12
@goals
- Recognise why file access is slow over distance
- Calculate jitter and loss from RTP
- Interpret the direction of a voice fault
@terms
- SMB: Server Message Block, Windows file sharing (TCP 445)
- RTP: Real-time Transport Protocol, transports voice and video
- Jitter: fluctuation of the arrival intervals
- MOS: Mean Opinion Score, voice quality from 1 to 5
@theory
### SMB: many small questions
Opening a file: open, read attributes, check rights, read, close … 30 to several hundred round trips. In the LAN with 0.3 ms: unnoticeable. Over a VPN with 40 ms:

```
150 round trips × 0.3 ms = 45 ms          150 × 40 ms = 6 s
```

The line is empty and it is nevertheless slow. Filter `smb2.time > 0.1` for slow answers of the server, and *count* the requests. Remedies: work where the data is (remote desktop), synchronise, web-based storage. More bandwidth does not help.
### RTP: every 20 ms a packet
A voice packet (G.711) carries 20 ms: 50 packets per second, 160 bytes of voice. UDP: what is lost stays lost. RTP headers contain a **sequence number** (loss!) and a **time stamp** (jitter!).

Wireshark: *Telephony → RTP → RTP Streams → Analyze*.

| Value | Good | Bad |
|---|---|---|
| Loss | < 1 % | > 3 % |
| Jitter | < 20–30 ms | > 50 ms |
| Delay, one way | < 150 ms | > 250 ms |

**Calculate jitter**: arrival intervals 20, 20, 35, 5, 20 ms → deviations 0, 0, 15, 15, 0. RFC 3550 smooths this: `J = J + (|D| − J) / 16`. The jitter buffer in the telephone evens out fluctuations, at the price of delay. What arrives later than the buffer allows is lost as well.
### Direction
A call has **two** RTP streams. “I hear them badly” = the stream *towards me*. “I hear nothing at all” (*one-way audio*): one of the streams does not arrive, classically because of NAT: the telephone writes its private address into the SIP message. In the capture, you see where the stream is sent: to 192.168.x.x across the Internet? There you are.

Is the priority marking still there? Check the DSCP field: 46 (EF) for voice. If it is 0 on arrival, someone has reset it on the way.
@example Only in one direction
“Customers hear us choppily, we hear them well.” The RTP analysis at the telephone system: incoming 0.0 % loss, outgoing stream clean *when leaving*. At the internet router, outside: 4 % missing. So between the two: the router’s upload queue. Upload was full of camera recordings. Voice prioritised, done. The first question “in which direction?” had already excluded the download, the provider’s network and the headsets.
@check
? A program opens a file with 200 round trips. How long does this take at 50 ms RTT?
- 50 ms :: That is a single round trip.
- 1 s :: That would be 20 round trips.
- 200 ms :: The number of trips is not their duration.
+ 10 s
= 200 × 0.05 s, with any bandwidth.
? What reveals the loss in an RTP stream?
+ Gaps in the sequence numbers
- Retransmissions in the TCP stream :: RTP runs over UDP.
- Changes in the TTL of the packets :: They point to another path.
- The MAC address of the telephone :: It stays the same.
= UDP does not repeat anything.
? The other party hears you badly, you hear them well. Which stream do you examine?
- The one that comes from them to you :: You hear it well.
+ The one from you to them
- The DNS queries of both telephones :: The call is already running.
- Only the SIP registration :: It worked, otherwise there would be no call.
= Each direction has its own stream.

== challenge | Challenge: why does the page need eight seconds? | 16
@text
“The shop takes eight seconds to load. In the afternoon it’s the same.” Capture from the click to the finished page. Distribute the eight seconds among their causes, using evidence only.
@tool capture id=page
@quiz
? When does the PC send its first TCP packet?
- Immediately, at 0 s :: First comes DNS.
- After about 0.4 s :: One place too far.
+ After about 4.0 s
- After about 7.7 s :: Then the page is almost ready.
= Packet 5.
? What happened during this time?
- The web server did not answer its SYN :: No SYN had been sent yet.
- The TLS handshake took this long :: It comes after the TCP connection.
- TCP was repeating lost packets :: There was no TCP yet.
+ Two DNS queries stayed unanswered
= 0 s, 2 s, then the second server at 4 s: answer in 18 ms.
? How large is the network round trip to the shop server, according to the handshake?
+ 25 ms
- 4 s :: This is the waiting for DNS.
- 250 ms :: One place too far.
- 2 ms :: This would be in the same building.
= Packets 5 and 6.
? The first answer of the shop is a 301. What does it cost here?
- About 2 s :: That is a DNS query without an answer.
+ About 30 ms, the connection stays
- Nothing at all, it is only a hint :: The browser has to ask once more.
- About 3.7 s :: This is what the price query costs.
= One round trip: unattractive, but not the problem.
? Which request causes the second long wait?
- `GET /style.css` :: It is answered within one round trip.
- `GET /en/` :: It comes right after the redirect and is fast.
+ `GET /v1/prices?all=1`
- The DNS query for cdn.example.test :: The second name server answers quickly.
= 4.25 s → 7.98 s.
? Is it the network or the server in this case?
- The network, its round trip is 3.7 s :: The handshake says 25 ms.
- The PC, it is too slow for the page :: It is waiting.
- DNS, as it was at the beginning :: The name has already been resolved.
+ The server: ACK in 32 ms, data 3.7 s later
= Packets 30, 31, 32.
?order Order the measures by benefit.
+ Repair or remove the failed DNS server (−4.0 s)
+ Speed up or cache the price query (−3.7 s)
+ Link directly to /en/ instead of redirecting (−0.03 s)
= Together, less than half a second remains.
? Would double the bandwidth help?
+ No, the transfers take milliseconds
- It would halve the eight seconds :: Waiting does not get shorter.
- It would speed up the DNS queries :: The server does not answer at all.
- It would only help in the afternoon :: The times have nothing to do with the load.
= A few kilobytes in total.

%% security-analysis | Security Analysis of Traffic | Looking for what should not be there.
== scans-beacons | Scans, brute force and beacons | 13
@goals
- Distinguish an attack from a misconfiguration
- Find regular beacons
- Use indicators with caution
@terms
- Beacon: regular sign of life of malware to its control server
- C2: Command and Control, the attacker’s control server
- Jitter (in beacons): intentional random deviation
- IoC: Indicator of Compromise, trace such as an address, name or hash
@theory
### Attack or clumsiness?
| | Attack | Misconfiguration |
|---|---|---|
| Failed logins | many *different* names, or one password for many | *one* name, the same interval: an old password in a script |
| Many targets | consecutive addresses, one port | a fixed list, e.g. old servers |
| Time | also at night, fast | since the last change |
| Source | workstation, unknown device | service account, server |

After a password change, a phone with the old password in the mail program looks exactly like brute force. Look at user, interval and source first.
### Finding beacons
Malware reports to its control server: “Here I am, anything to do?” Characteristics:

- **same target**, **similar interval** (60 s ± a little), **same size**
- small, for hours, also when nobody is at the computer
- often to young or random-looking names

```
interval:  60.1  59.3  60.5  60.3  59.1 s      average 60, spread < 1 s   → machine
interval:   3    41    7     260   12 s        → human
```

People are irregular, machines are not. Clever malware scatters by ±30 % or hides in large clouds. Then the *duration* is conspicuous: twelve hours, every day, one target.

Harmless beacons: NTP, update checks, telemetry, monitoring, chat programs. So maintain a list of the known ones.
### DNS as a hiding place
- **Tunnel**: many long, random subdomains of *one* domain, TXT queries
- **DGA**: many NXDOMAIN for senseless names; malware searches through generated domains
### Handle indicators with care
An IP address on a “bad list” may belong to a cloud where 10,000 others also live. An indicator is a *question*, not a verdict. Conversely, no hit proves nothing.
@example Sunday, 4:00 a.m.
Flows show: one PC in the accounting department, every 300 ± 4 s, 212 bytes to the same address, since Friday 17:40, throughout the weekend. DNS: a name registered 6 days ago. On Friday at 17:38 an attachment had been opened. The PC was isolated on Sunday at noon. On Monday, the laboratory found the loader of a ransomware. It had not yet fetched its second stage.
@check
? 500 failed logins of the same service account every 30 s, since yesterday’s password change. What is likely?
- Password spraying against the company :: It tries many names with few passwords.
+ A service with its old password
- A port scan from inside the network :: It does not log in anywhere.
- A beacon to a server of the attacker :: It goes outside and needs no login here.
= One name, constant interval, matching change.
? Which pattern indicates a beacon?
- Large downloads at irregular times :: This is how people work.
- One connection to a news page :: It is not repeated.
- A DHCP request every morning :: This is when the PC is switched on.
+ Equal connections every 60 s
= Regularity.
? A destination address is on a warning list. What do you conclude?
+ A reason to look more closely
- The host is certainly infected :: Many sites share one address.
- The list is useless and can go :: It points to where you should look.
- It has to be entered in the DNS :: This has nothing to do with it.
= Shared addresses and outdated lists are frequent.

== evidence | Preserving and describing evidence | 12
@goals
- Secure traces in the right order
- Document so that others can verify it
- Separate finding, assumption and recommendation
@terms
- Order of volatility: secure the most fleeting first
- Chain of custody: complete proof of who had what and when
- Hash: fingerprint of a file, proves it is unchanged
@theory
### The most fleeting first
1. Main memory, running connections, processes
2. ARP, routing and NAT tables, DNS cache
3. Captures and flows
4. Logs on the device
5. Hard disk
6. Central logs, backups

So: **do not switch off**. Isolate (quarantine VLAN), leave running, call the responsible people. A restart destroys levels 1 to 3.
### Every file with a fingerprint
```
sha256sum host23_2026-05-05.pcapng  >  host23_2026-05-05.sha256
```

Note: who recorded it, where, with what, from when to when (UTC), clock offset, where it is stored, who received a copy. Work only on **copies**. If the matter goes to court or to the insurance company, a file without this proof is worth little.
### Describing
Three separate sections:

> **Finding**: 192.168.1.23 established 6 connections to 203.0.113.66:443 between 14:00:20 and 14:05:20 UTC, at intervals of 59.3–60.5 s (packets 15, 29, 43, 57, 86, 140).
>
> **Assessment**: The regularity and the name `cdn-7f3a91.invalid` suggest a beacon. Confidence: high. Alternative: unknown update program; not yet ruled out on the device.
>
> **Recommendation**: Isolate, secure memory, search all hosts for the name.

Whoever writes “PC 23 has been hacked” mixes all three. If the assessment later turns out to be wrong, the entire report is no longer credible.
### Searching the others
One host has been found. The most important question is: **Who else?** Query flows, DNS and firewall logs for *all* hosts with the characteristics found: address, name, interval, size, fingerprint. Also look back in time.
### Limits of your role
Report to the responsible person *immediately*; do not log in to the attacker’s server, do not “hack back”, do not confront the user as a culprit. Whether police and authorities must be informed is decided by management and lawyers. There are often deadlines, e.g. 72 hours for personal data in the EU.
@example Reinstalled and blind
A technician finds malware, reinstalls the PC within 40 minutes and closes the ticket: “cleaned”. A week later: five other PCs. Now the questions come: how did it get in? Which control server? What did it copy? All the answers had been on the first PC. Speed was good, but the order was wrong: isolate – secure – search – clean.
@check
? An infected PC is discovered. What do you do first?
- Switch it off immediately :: Memory and connections would be lost.
- Install the system anew :: This comes at the very end.
+ Isolate it, leave it running
- Ask the user why they did it :: It makes them silent, and you need their help.
= Memory and connections would be lost.
? What is the purpose of a hash value on a capture file?
- To encrypt it for the transport :: Everybody can still read the file.
+ To prove that it is unchanged
- To make it smaller for storage :: This is what compression is for.
- To speed up searching in it :: The search reads the file itself.
= Fingerprint.
? Which sentence is a finding, not an assessment?
- The PC was hacked some time in the last night :: This is a conclusion.
- The user has opened the wrong attachment again :: This is an accusation.
- It is certainly malware that came from abroad :: Nobody has measured that.
+ Six connections to 203.0.113.66, 59–61 s apart
= Measurable and verifiable.

== challenge | Challenge: a suspicious host | 18
@text
The antivirus program reports nothing, but the helpdesk says that 192.168.1.23 is “sluggish”. You receive flows, a log extract and a capture of five and a half minutes.

```
Flows, last 24 h, host 192.168.1.23
203.0.113.66:443     1,398 flows    0.9 MB out    1.5 MB in     first: yesterday 14:02
203.0.113.80:443         4 flows    1.3 GB out    0.1 MB in     first: today 02:10
192.168.1.0/24:445     254 flows    each 1–4 packets             today 03:00, repeated hourly

Mail log   yesterday 13:58   delivered to user of .23   attachment "invoice_0881.zip"
Proxy log  –                 no entries for 203.0.113.66
```
@tool capture id=beacon
@quiz
? At what interval does the host contact 203.0.113.66?
+ About every 60 s
- About every 5 s :: Look at the time column again.
- At irregular times :: The distances differ by one second at most.
- Only a single time :: Filter for the SYN packets.
= Filter ip.dst == 203.0.113.66 and tcp.flags.syn == 1 and tcp.flags.ack == 0. 1,398 flows in just under 24 hours fit this.
? Which name does the host resolve for this?
- www.example.test :: The visit to this page is harmless.
- 203.0.113.80 :: This is an address, and a different one.
+ cdn-7f3a91.invalid
- wpad.example.test :: Every Windows PC asks for it.
= Also visible in the SNI.
?input How many different internal hosts does it contact on port 445 in the capture?
+ 6
= .11, .12, .20, .21, .22, .30
? Which of them accepted the connection?
- 192.168.1.11 :: It answers with RST.
- 192.168.1.22 :: It does not answer at all.
- None of the six :: Look for a SYN-ACK.
+ 192.168.1.20
= SYN-ACK. The others refuse, .22 is silent. .20 must be examined as well.
? What does the connection to 203.0.113.80 look like?
- A download of a large update :: The bytes flow in the other direction.
+ Much more out than in
- A resolution of several names :: This uses port 53.
- A failed connection attempt :: Data was transferred.
= 35 KB out against 1 KB in the capture, 1.3 GB in the flows.
? Which event is probably the entry point?
+ The attachment, four minutes before
- The visit to www.example.test :: The time does not fit.
- The scan at 3:00 in the night :: At that time the beacon had long been running.
- The program against viruses :: It reported nothing, which is not a cause.
= 13:58 → 14:02.
?order Put the next steps in order.
+ Isolate .23, leaving it running, and report
+ Secure memory, capture and logs with hashes
+ Search all hosts for the address, name and interval
+ Reinstall affected hosts and change passwords
= Isolate – secure – search – clean.
? Which sentence belongs in the “finding” section?
- .23 was taken over by professional attackers :: Nobody can know that from the files.
- The user of .23 acted carelessly once again :: A verdict on a person.
+ .23 sent 1.3 GB to 203.0.113.80 since 02:10
- All the data of the company has been stolen :: 1.3 GB, contents unknown.
= What has been sent must still be clarified on the device.

%% host-observability | Inside the Server | The packet arrived. And then?
== counters-processes | Counters that know where packets end | 14
@goals
- Name the stations of a packet inside a server
- Assign a counter to each station and compare two readings
- Assign a connection to the process behind it
@terms
- Socket: the end of a connection inside the operating system
- Listen queue: finished connections which the program has not yet collected
- Softirq: part of the kernel that processes received packets
@theory
### Six stations after the cable
The capture on the switch says: delivered. The program says: never received. Both may be right, for a packet can still be lost at five places inside the server. Each of them keeps a counter:

::hostdrops case=1 | The value itself says little. What has grown within this minute?

| Station | It loses packets when | Counter |
|---|---|---|
| Network card | the kernel collects too slowly | `ethtool -S`: missed, no_buffer |
| Kernel queue | one processor core has to do everything | `/proc/net/softnet_stat`, 2nd column |
| Host firewall | a rule forbids it | `nft list ruleset` with `counter` |
| Listen queue | the program does not accept connections quickly enough | `nstat -az TcpExtListenOverflows` |
| Socket buffer | the program reads too slowly (UDP) | `nstat -az UdpRcvbufErrors` |
### Two experiments with real numbers
**UDP.** A program opens a port, but does not read. Another one sends it 1,000 datagrams. Result: 6 arrive, and the counter says exactly where the others are:

```
$ nstat -az UdpRcvbufErrors
UdpRcvbufErrors                 994                0.0
```

No error message at the sender, no line in the log. That is how log servers lose syslog messages at the very moment when things become interesting.

**TCP.** A program allows a queue of 3 and accepts nobody. Twelve clients connect:

```
$ ss -ltn 'sport = :9000'
State   Recv-Q  Send-Q  Local Address:Port
LISTEN  4       3       127.0.0.1:9000
$ nstat -az TcpExtListenOverflows
TcpExtListenOverflows           16                 0.0
```

With a **listening** socket, the columns have a special meaning: Recv-Q = waiting right now, Send-Q = how many may wait. If Recv-Q has reached the limit, new visitors hang in `SYN-SENT`, while ping and the existing connections work perfectly.
### Whose connection is this?
```
ss -tnp                which process holds which connection?
ss -ti dst 10.1.9.40   RTT, window, retransmissions of this connection
ss -ltnp               who is listening, and how full is the queue?
ip -s link             errors and drops of the interface
```

On Windows, `Get-NetTCPConnection` shows the process number in the column OwningProcess, and `Get-Process -Id` shows the name.

`ss -ti` saves many a capture: `retrans:0/18` means 18 repeated packets since the beginning, `rtt:40.5/0.2` mean and variation in ms, `rwnd_limited` the share of time in which the receiver was the brake, `app_limited` that the program delivers too little. These are the three causes from the TCP lesson, calculated by the kernel.
@example Every full hour
On the hour, 200 shops send their sales to one server. About a fifth of them report a timeout and try again later. CPU 20 %, line 3 %, no loss on the switch. `nstat` twice, one minute apart: TcpExtListenOverflows rises from 40 to 2,264. The application was started years ago with a queue of 50. Set to 1,024, with a little random delay in the shops, no more timeouts occur.
@check
? `ss -ltn` shows Recv-Q 129 and Send-Q 128 at a listening port. What does it mean?
- 129 bytes have not been read yet :: This applies to an existing connection, not to a listening port.
+ The queue for new connections is full
- 129 clients are being served at the moment :: Those served are no longer in this queue.
- The network card loses 129 packets :: It has counters of its own.
= The program does not call accept() quickly enough.
? A counter for drops shows 88,214. What do you do first?
- Replace the network card immediately :: The number may be years old.
- Restart the server so that it becomes zero :: Evidence and service would both be gone.
- Increase all the buffers as a precaution :: You do not yet know whether anything is being lost.
+ Read it again after a minute
= Only the difference belongs to today’s complaint.
? The log server is missing messages that were sent by UDP. Nobody reports an error. Which counter do you read?
+ `UdpRcvbufErrors`
- `TcpExtListenOverflows` :: UDP has no connections that could wait.
- `TcpRetransSegs` :: UDP does not repeat anything.
- `sysUpTime` :: It only says when the device started.
= The program reads too slowly, and the kernel has to discard.

== ebpf | eBPF: asking the kernel directly | 13
@goals
- Explain what an eBPF program is and why it is safe to load
- Read one-line queries with bpftrace
- Choose between counter, capture and eBPF
@terms
- eBPF: small verified programs that run inside the Linux kernel
- Tracepoint: a fixed place in the kernel where a program may be attached
- bpftrace: language for such programs in one line
@theory
### A question to the kernel
Counters say **how many**. A capture says **which packets**. Neither says **which program was affected and why the kernel discarded the packet**. The kernel knows, but it does not write it down anywhere.

With **eBPF** you attach a tiny program to a place in the kernel: “whenever a packet is repeated, count it, sorted by port”. Before loading, a **verifier** checks that the program ends and only reads permitted memory. That is why it cannot easily crash the system, unlike a kernel module. The sorting takes place in the kernel; only the result comes out. So it is usually far cheaper than copying every packet into a file.
### Three real queries
**Which connection is losing packets?** During transfer A from the TCP lesson, this was running on the server:

```
# bpftrace -e 'tracepoint:tcp:tcp_retransmit_skb { @again[args->sport, args->dport] = count(); }'
 @again[8081, 51562]: 18
```

18, exactly as many as in the capture, without having recorded a single packet.

**Why does the kernel discard packets?** Newer kernels give a reason. While 500 datagrams were being sent to a program that does not read:

```
# bpftrace -e 'tracepoint:skb:kfree_skb { @[args->reason] = count(); }'
 @[2]: 8
 @[6]: 494
```

On this kernel, 6 stands for `SOCKET_RCVBUFF`: the buffer of the socket was full. The numbers differ between kernel versions, so look them up in the file `/sys/kernel/tracing/events/skb/kfree_skb/format`.

**Who is opening connections?** Every new connection with the name of its program, also those which live for only a few milliseconds and which `ss` never catches:

```
# bpftrace -e 'tracepoint:sock:inet_sock_set_state /args->newstate == 2/ { printf("%s %d -> %s:%d\n", comm, pid, ntop(args->daddr), args->dport); }'
python3 7088 -> 127.0.0.1:19997
```

Ready-made tools for the same purpose: `tcpretrans`, `tcplife`, `tcpconnect` from the bcc collection. Kubernetes networks such as Cilium use eBPF not only to look, but also to forward and filter.
### Which instrument first?
| Question | Instrument |
|---|---|
| Is anything being lost at all, and where? | counters, read twice |
| How is this connection doing? | `ss -ti` |
| What exactly was said, and by whom? | capture |
| Which program, which reason, over hours? | eBPF |

Two limits: you need root rights, so this tool sees everything on the machine, including other people’s data. Use it on your own systems or with a clear order. And a busy place such as “every packet” can cost noticeable CPU time: count in the kernel instead of printing each event, and stop after a minute.
@example The connection that nobody saw
Every few minutes, the firewall reports a blocked connection from a server to an unknown address. `ss -tnp` shows nothing: the attempt lasts 3 ms. A one-line query for new connections runs for ten minutes and catches it: `curl`, started by `cron`. It was a forgotten script of a colleague who left the company two years ago; it wanted to report a licence. The script was removed, with a note in the ticket.
@check
? What does the verifier check before an eBPF program is loaded?
- Whether its author has a certificate :: It checks the code, not the person.
- Whether its result is correct :: It does not know what you wanted to measure.
+ Whether it ends and keeps to its memory
- Whether the network has enough bandwidth :: It has nothing to do with that.
= You still need root rights.
? Connections lasting 3 ms appear again and again. Why does `ss -tnp` not find the program?
+ It only shows the present moment
- It does not know any program names :: With -p and root rights it does.
- It only displays incoming connections :: It shows both directions.
- It hides connections which were blocked :: While they exist, they are in SYN-SENT.
= A program on the tracepoint is called with each event, however short it is.
? You want to know what text a server sent in its faulty answer. Which instrument fits?
- A counter, read twice in a minute :: It knows quantities, no content.
- `ss -ti` on the server :: It shows state and times of the connection.
- `nstat` with the option -az :: Counters again.
+ A capture of this connection
= Take the cheapest instrument that can answer the question.

== challenge | Challenge: delivered, but never received | 15
@text
Four servers, four complaints. The capture on the switch proves each time that the packets were delivered. Go through the cases in the tool and note the counter that moves. Then answer without it.
@tool hostdrops case=1
@quiz
?match Assign the finding to the remedy.
+ ListenOverflows is rising -> Accept connections faster, longer queue
+ UdpRcvbufErrors is rising -> Read faster, larger socket buffer
+ A drop rule is counting -> Correct the rule on the host
+ rx_missed_errors is rising -> Larger ring, spread over more cores
= Each station has a counter and a remedy of its own. “More memory for everything” is not one.
?input First reading UdpRcvbufErrors 1,200, one minute later 48,210. How many datagrams did this minute cost?
+ 47010
= The difference, not the last value.
? New visitors hang, connected ones work normally, ping is fine. Which counter do you read first?
- `UdpRcvbufErrors` :: This is about UDP, the visitors use TCP.
+ `TcpExtListenOverflows`
- `rx_missed_errors` :: Then everybody would suffer, ping included.
- `sysUpTime` of the switch :: The capture already acquits the network.
= Only those who still have to come in are affected.
? `ss -ti` shows `rwnd_limited:2400ms(81%)` for a slow transfer. Who was the brake?
- The line, because it lost packets :: This would be in the field retrans.
- The sender, because it calculated for long :: This would be app_limited.
- The switch, because it was overloaded :: TCP sees that as loss or a longer RTT.
+ The receiver
= For 81 % of the time its window was the limit: transfer B.
? The cause is found: a program reads its UDP socket too slowly. What is the best wording for the ticket?
- The server is overloaded, please buy a new one. :: No number, and the wrong remedy.
- The network is in order, please ask somebody else. :: True, but of no use to anybody.
+ UdpRcvbufErrors +47,010 per minute; logd reads too slowly.
- Some packets are sometimes lost in the log server. :: Which ones, how many, where?
= Counter, difference, period, program: with this, somebody can continue immediately.

%% exam | Monitoring and Analysis: final assessment
? Which measurement is best suited for waking someone at night?
- CPU at 85 % on two servers :: Perhaps a job that is allowed to do that.
- One of two power supplies failed :: A ticket for the morning.
+ For 3 minutes, no customer can log in
- An access point restarted once :: It is over already.
= Users affected now, action needed now.
? Ten answers: nine at 40 ms, one at 3,000 ms. What is the median?
- 336 ms :: This is the mean.
+ 40 ms
- 3,000 ms :: This is the maximum.
- 1,520 ms :: This is the middle between the two values.
= The average (336 ms) describes nobody.
?input Counter: 200,000,000 octets, 40 s later 700,000,000. Rate in Mbit/s?
+ 100
= 500,000,000 × 8 / 40.
? Why are 32-bit counters unusable on a 10 Gbit/s port when polling every minute?
- They only count packets and no bytes :: There are counters for both.
- They can only be read if encrypted :: SNMP versions make no difference here.
- They require a switch with SNMPv3 :: They have existed since v1.
+ At full load they wrap after 3.4 s
= 2³² × 8 / 10¹⁰.
? What is the advantage of a trap over polling?
+ An event is reported at once
- It can never be lost on the way :: It is a single UDP packet.
- It provides curves for the load :: This is what polling is for.
- It also works if the device is dead :: The dead send no traps.
= It complements polling, does not replace it.
? A device is configured with `logging trap warnings` (4). Which message is not sent?
- Severity 0 :: The most important one of all.
- Severity 3 :: More important than 4, so it is sent.
+ Severity 6
- Severity 4 :: The limit itself is included.
= Only 0 to 4.
? What do you need in order to put logs from several devices into one sequence?
- The same manufacturer for all :: Formats differ, but this is no obstacle.
+ Synchronised clocks
- The level debug on all of them :: More lines, but no better order.
- An sFlow collector in the network :: It collects samples of traffic.
= NTP.
? “Who filled the line last night?” Which source answers this best?
- SNMP counters of the interface :: They know how much, but not who.
- The ARP table of the router :: It knows who is there now.
- Traps of the last night :: They report events.
+ Flow data
= Who, with whom, how much.
? Calls drop out, the 5-minute graph shows 15 %. Which value do you check?
+ The output discards of the port
- The sysName of the switch :: Only a name.
- The number of VLANs on the trunk :: It does not cause drop-outs.
- The version of the MIB file :: It only translates names.
= Microbursts leave traces there.
? Two directions of 700 Mbit/s each are mirrored to a 1 Gbit/s port. What follows?
- The original traffic is slowed down :: It is not affected.
- Nothing, since 700 fits into 1,000 :: Both directions have to fit.
+ Copies are lost and look like loss
- The switch combines small packets :: It copies or discards.
= 1.4 into 1.0.
? What distinguishes a capture filter from a display filter?
- It is written in the same language :: The two languages differ.
+ What it excludes is never stored
- It can still be changed afterwards :: This applies to the display filter.
- It works only with TCP connections :: It works with everything.
= BPF, decided in advance.
? Which filter shows the names from TLS connections?
- `http.request` :: This is unencrypted HTTP.
- `dns.flags.rcode == 3` :: This shows names that do not exist.
- `tcp.flags.fin == 1` :: This shows the ends of connections.
+ `tls.handshake.type == 1`
= `Client Hello` with SNI.
? The receiver reports a window of 0. Who is slowing down?
+ The receiving computer
- The network between the two :: It delivers faster than anybody reads.
- The program of the sender :: It is waiting for permission.
- The server for the names :: It has nothing to do with this connection.
= It is not collecting its data.
? Request at 0.030 s, ACK at 0.055 s, first data at 4.1 s. Where does the time go?
- In the network :: It needs 25 ms.
- On the client :: It sent its request long ago.
+ On the server
- In the handshake :: It is over before the request.
= The request arrived after 25 ms.
? Six connections of the same size to the same address, 60 s apart, at night. What do you do first?
- Switch the host off at once :: Memory and connections are lost.
+ Compare with known services first
- Delete the logs of this night :: They are the evidence.
- Ignore it, since it is encrypted :: The pattern speaks without the contents.
= Possible beacon.

? A page says “please try later” with status 200. Which probe turns red?
- The ping once per second :: The server is alive.
- The test of port 443 :: The port is open.
- The test for status 200 :: This is exactly what it gets.
+ The test for a word
= Choose a word which only the database can deliver.
?input Objective 99.9 %, and 1 % of the requests are failing. What is the burn rate?
+ 10
= 1 % divided by the permitted 0.1 %: the budget of a month is gone in three days.
? In the sequence graph, a transfer pauses. The packet that ends each pause is a *Window update*. Who was the brake?
- The server, it was calculating :: Then data would end the pause.
+ The receiver
- The line, it was losing packets :: Then a repetition would end it.
- The name server, it was slow :: It is not asked during a transfer.
= “I have room again” means that before it had none.
? New connections hang, old ones work. Which command on the server shows the cause?
+ `ss -ltn`
- `ip route` :: The old connections prove that the routes are right.
- `arp -a` :: The neighbours are known.
- `df -h` :: It shows the free space on the disks.
= Recv-Q at the limit: the program does not accept them quickly enough.
