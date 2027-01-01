# TCP/IP pilot: educational quality review

Module 4, `tcp-ip-model`, as published in commit `aee89af`. Scope: 15 submodules, 32 lessons, 15 challenges, 5 simulator labs, 5 labs with real tools, the module exam, in English and Azerbaijani.

**No lesson was changed for this review.** It reports findings and proposes corrections. Module 12 has not been started.

> **Status after the corrections:** the six “must” points of section 10 are done, see section 12. Sections 1 to 9 describe the module as it was before.

## 1. Verdict

**Not yet ready to be the quality standard.** The direction is right, and ten lessons already show what the standard should be. But the module currently has two quality levels, and its multiple-choice questions can often be guessed.

| Grade | Meaning | Lessons |
|---|---|---|
| **A** | Meets the standard; small corrections at most | 10 |
| **B** | Good and usable; named gaps to close | 18 |
| **C** | Needs real work before it can serve as a model | 4 |

The four most important findings:

1. **The questions reward test-taking.** In 111 of 152 single-answer questions (73 %) the right option is the only longest one; chance would be about 25 %. A learner who knows nothing and always picks the longest option passes **18 of the 32 knowledge checks**, one practice and one challenge.
2. **The core TCP lessons are the thinnest.** *Sequence numbers and acknowledgements* has the least theory in the module (188 words). *The receive window* has no figure and no guided practice. *Ending a connection* leaves four TCP states out of its table, although three of them appear in its figure.
3. **Prerequisites are out of order.** *Options* asks for a window ÷ RTT calculation that is only taught three submodules later.
4. **A few statements are wrong or misleading** (section 5). They are few, but a standard must not contain them.

## 2. Method and limits

| What | How |
|---|---|
| English | All 32 lessons, questions, challenges, plain-language boxes and labs read completely |
| Azerbaijani | Theory, examples, terms, goals and all questions read in translation. Plain-language boxes and lab texts were sampled |
| Accuracy | Compared with the RFC texts: 768, 826, 1122, 1812, 2018, 5681, 6298, 6928, 7323, 7413, 8985, 9000, 9001, 9002, 9114, 9293, 9438, 9460. Calculations redone by hand |
| Questions | Option lengths, explanations and a simulated “always the longest option” learner, calculated over the whole module. Ties were counted in that learner's favour |
| Function | A browser walked through all 48 stages in both languages (section 9) |
| Progress | Every position of the previous course compared with the new one (section 9) |

**Not covered:** no real beginners took part, so statements on clarity are an expert judgement. The Windows and macOS commands were not run on those systems; the Python labs were run on Linux only. A native speaker has not proofread the Azerbaijani.

## 3. The ten criteria

| # | Criterion | Result | Reason |
|---|---|---|---|
| 1 | Accuracy and depth | Good, with corrections | Numbers and protocol facts hold up against the RFCs. Exceptions are in section 5 |
| 2 | Clarity for beginners | Good | Short sentences, plain-language boxes, strong everyday examples. Three terms are used before they are explained |
| 3 | Completeness | Partly | Missing: delayed ACKs, full state diagram, origin of ssthresh, how QUIC detects loss |
| 4 | Logical progression | Partly | *Options* before the handshake and before RTT; DNS and DHCP stand between congestion control and QUIC |
| 5 | Practical exercises | Uneven | The 12 new lessons all have guided practice; 12 of the 20 older ones have neither practice nor lab |
| 6 | Wireshark and Python labs | Very good | Clear steps, real files, answers verifiable. No QUIC capture |
| 7 | Interactive visuals | Good, with gaps | Existing figures teach the topic. Nothing shows the sliding window or a timer |
| 8 | Quizzes and challenges | **Weak point** | Good reasoning questions, spoiled by option length and joke answers. Input, order and match questions are strong |
| 9 | Azerbaijani | Good, not consistent | Meaning is complete and natural; several terms have two translations |
| 10 | English | Good | Clear and concise; the older lessons are often too concise |

### Why and how, or only what?

The 12 new lessons explain causes consistently: why the RTO uses variation, why a timeout is treated more harshly than duplicate ACKs, why QUIC runs over UDP. The 20 older lessons are mostly correct summaries: on average about 240 words against about 480. They often name the mechanism and stop before the reason.

## 4. Topics checked explicitly

| Topic | Result | What is missing |
|---|---|---|
| Sequence numbers, ACKs | Correct, thin | Relative and absolute numbers in Wireshark; that SYN *and FIN* consume one number; delayed ACKs (RFC 9293: below 0.5 s, at least every second full-sized segment) |
| Flags and header fields | Good | URG in the flag table; the 4 reserved bits, which the figure shows; the pseudo-header of the checksum |
| Flow vs congestion control | **Very clear** | Nothing essential. Lesson, challenge and exam agree. Use the comparison table as a model |
| Window scaling | **Very good** | Factor, SYN-only rule, unscaled SYN window, example and byte exercise are correct |
| SACK | Good | Explained twice in almost the same way; the permission applies per direction (RFC 2018); not in the exam |
| Retransmission, timeout | Good | Why *three* duplicates (tolerance for reordering); Karn's problem; a visual for timer and backoff |
| Congestion control | Good | Where the threshold comes from: starts high, set to half of the data in flight after a loss (RFC 5681); the name *fast recovery* |
| QUIC | Accurate, **not deep enough** | *How* it is reliable: packet numbers that are never reused, stream offsets, loss detection, flow control per stream and per connection; the 3× limit before address validation. TLS 1.3 early data over TCP is not mentioned, so the comparison is slightly unfair |
| Do packet exercises reinforce theory? | **Yes** | They cover handshake, loss, zero window, reset, silence. Missing: delayed ACK, QUIC |

## 5. Statements to correct

| Where | Problem | Correction |
|---|---|---|
| `four-layers` | A sentence in quotation marks is attributed to the RFCs, which are said to leave out the lowest layer. The sentence was not found in RFC 1122, which does describe a link layer | Remove the quotation. Say that the *physical* layer is not covered |
| `host-routing`, example | VPN server 10.20.0.5 is unreachable because the home uses 10.0.0.0/8. By the longest-prefix rule taught just before, a VPN route such as 10.20.0.0/16 would win | State that the VPN announces only 10.0.0.0/8, or use an equal prefix |
| `mask-and`, example | Replies are lost because the router “happens not to redirect them”. A router normally forwards them back out of the same interface | Name a cause, such as a firewall that drops the one-sided traffic |
| `arp-security` | “Every reply is believed even if nobody asked” is too general | “Many systems accept …; some only update existing entries” |
| `header-in-detail` | “ACK everywhere except in the first SYN”, yet a plain RST is listed as normal | Name the RST exception |
| `retransmission`, listing | SACK blocks end at 7241, the final ACK is 8689: one segment and one duplicate ACK are left out silently | Show the missing line |
| `three-way-handshake`, `broken-connections` | “Half-open” means two different things | Keep it for RFC 9293's meaning; call the other one “not yet complete (SYN-RECV)” |
| `traceroute` | The address shown is always that of the incoming interface | “Usually” |
| `udp-ports` | “Sockets” is in the submodule and lesson title but never defined | Define it: IP address and port, as used by a program |

## 6. Assessment of each lesson

Words are English theory words. Practice means guided practice or a lab inside the lesson.

| Lesson | Words | Figure | Practice | Grade | Specific improvements |
|---|---|---|---|---|---|
| **Architecture** | | | | | |
| `four-layers` | 256 | yes | no | B | Correct the quotation; add a sorting task with real protocols |
| `design-principles` | 246 | no | no | B | Hourglass figure; show what stays the same when the link changes |
| **Link layer and ARP** | | | | | |
| `arp-process` | 363 | yes | yes | **A** | Say that the owner also learns the asker's mapping (the figure already shows it) |
| `arp-security` | 198 | no | no | B | Correct the general claim; figure of normal and poisoned tables; practice finding the shared MAC |
| **IPv4** | | | | | |
| `header-fields` | 240 | yes | yes | **A** | Point to the fragmentation lesson in module 3 |
| `special-addresses` | 227 | yes | no | B | Add 0.0.0.0 and 240.0.0.0/4; practice: read addresses from a log |
| **Local or remote** | | | | | |
| `mask-and` | 220 | yes | yes | B | Correct the example; explain *why* AND keeps the network part |
| `host-routing` | 226 | yes | no | **C** | Correct the example; practice: choose the route from a table with VPN entries |
| **ICMP** | | | | | |
| `icmp-messages` | 255 | no | no | B | Practice: match message and sender in the terminal; link to path MTU in module 3 |
| `traceroute` | 227 | yes | no | B | Turn the figure's task (TTL 1 to 4) into graded practice; “usually” for the interface |
| **UDP and ports** | | | | | |
| `udp-details` | 242 | yes | no | B | Why some applications prefer loss to delay; zero checksum in IPv4; practice with a capture |
| `ports-sockets` | 253 | yes | no | B | Define the socket; practice: tell connections apart by 5-tuple |
| **TCP segment** | | | | | |
| `header-in-detail` | 577 | yes | yes | B | Reserved bits, URG, pseudo-header, RST exception |
| `options` | 497 | yes | yes | B | Move behind the handshake; introduce RTT before the calculation |
| **Connection** | | | | | |
| `three-way-handshake` | 225 | yes | yes | B | Explain the first use of RTT here; why the SYN consumes a number; unify “half-open” |
| `teardown` | 243 | yes | no | **C** | State diagram with FIN-WAIT-1/2, CLOSING and LAST-ACK; why FIN consumes a number; practice reading `ss` |
| `broken-connections` | 542 | yes | yes | **A** | Cross-reference for “half-open” |
| **Reliability** | | | | | |
| `seq-ack` | 188 | yes | yes | **C** | Work through both directions of a dialogue; relative numbers; delayed ACKs. Leave loss detection and SACK to the next lesson |
| `retransmission` | 526 | no | yes | B | Why three duplicates; Karn's problem; timer figure; complete the listing; a practice of its own |
| `windows` | 371 | no | no | **C** | Sliding-window figure with a movable read speed; practice with window, RTT and zero window; more questions |
| **Congestion control** | | | | | |
| `slow-start` | 451 | yes | yes | B | Origin of ssthresh; name fast recovery |
| `modern-congestion` | 510 | yes | yes | B | Five topics at once: move bufferbloat, AQM and ECN to a lesson of their own |
| **Services** | | | | | |
| `dns-at-work` | 223 | yes | lab | B | SERVFAIL; why DNS sometimes uses TCP |
| `dhcp-at-work` | 282 | yes | yes | **A** | Azerbaijani order question, see section 8 |
| **QUIC** | | | | | |
| `head-of-line` | 321 | yes | yes | **A** | None needed |
| `quic-http3` | 498 | yes | yes | B | Split: *connection setup* and *reliability in QUIC*; add a capture |
| **Reading packets** | | | | | |
| `decode-bytes` | 526 | yes | yes | **A** | None needed |
| `follow-conversation` | 421 | yes | yes | **A** | Mention delayed ACKs when judging times |
| **Troubleshooting** | | | | | |
| `reading-failures` | 477 | yes | yes | **A** | None needed |
| `layer-method` | 446 | no | yes | **A** | None needed |
| **End to end** | | | | | |
| `page-load` | 293 | yes | yes | **A** | None needed; repetition is intended here |
| `verify-everything` | 228 | yes | no | B | Repeats the command table of `layer-method`; replace it with a test report the learner fills in |

## 7. Challenges, labs and exam

**Keep as models:** *Three failed connections*, *Read the small print*, *Who is braking?*, *Packet C*, and the lab *Four tickets, one morning*. Each needs a conclusion from evidence.

**Labs with real tools**

| Lab | Usefulness | Improvement |
|---|---|---|
| Three answers (Wireshark) | Very good | None needed |
| Own connections (command line) | Good | Add a table to fill in |
| Own server (Python) | Very good | Run here on Linux: page, then RST after stopping, as described |
| Four stories (Wireshark) | **Best lab in the module** | None needed |
| Slow reader (Python) | Very good | Run here on Linux: 20,000,000 bytes, 15.0 s, zero windows from port 9000, as described. Wireshark did not label any packet as a window probe, so step 5 should say what to look for |

The Python labs use Python as a tool for showing TCP, which is right. But they ask for no change to the code beyond one number. Proposal: a length-prefix exercise showing that TCP keeps no message boundaries.

**Simulator labs:** some tasks in *DNS failure* and in the final lab give no hint after a failed check. That is acceptable in a final lab, not in a first one. The static-routes lab is no prerequisite problem: module 2 teaches static routes.

**Exam:** 20 questions with a good mix. SACK and the zero window are not examined.

**Questions, numbers**

| Measure | Now | Proposed limit |
|---|---|---|
| Right option is the only longest one | 73 % | at most 35 % |
| Average length, right / wrong option | 48 / 24 characters | within 20 % |
| Wrong options with an explanation | 104 of 464 (22 %) | at least 60 % |
| Checks passed by always picking the longest | 18 of 32 | at most 2 |

Joke options such as “UDP is faster than light” or “the cable gets cold at night” are eliminated without knowledge. Wrong options should be real misconceptions. The length problem exists in **all 21 modules** (59 to 82 %), so a test should enforce the limit as each module is revised.

## 8. Azerbaijani and English

The translation is complete: same sections, examples, numbers and questions. No passage was found where the Azerbaijani teaches something different. It is not yet of equal quality, for these reasons:

| Finding | Detail |
|---|---|
| Two words for one term | *ardıcıllıq / sıra nömrəsi*, *flag / bayraq*, *müştəri / client*, *əl sıxması / handshake*, *alıcı / alan tərəf*, *opsiya / seçim*, *düzgün–səhv / doğru–yanlış*, *süzgəc / filtr*, *routerlər / router-lər*. Older and newer lessons differ, which is hardest on beginners |
| **Display fault** | In the DHCP order question the interface dictionary translates the message name *Request* to *Sorğu*, while lesson and figure say *Request*. Seen in the browser. A search found 25 content strings in 10 modules exposed to the same collision |
| English left in formulas | Three lines, such as `data = total length of the IP packet − …` |
| English terms without explanation | *header*, *load balancer*, *default route* are not introduced in Azerbaijani at first use |

Proposal: a fixed glossary (one Azerbaijani term, English in brackets at first use) checked by a test, then one pass by a native reader.

## 9. Repetition, order, and test results

**Unwanted repetition:** `seq-ack` and `retransmission` (loss detection, SACK, the same animation with similar questions); `layer-method` and `verify-everything` (command table). The recap in `page-load` is useful.

**Proposed order**, without renaming any lesson: handshake → header → options → teardown → broken connections; and QUIC directly after congestion control, followed by DNS and DHCP.

**Interactive elements and progression**

| Check | Result |
|---|---|
| Walk through all 48 stages, English 1280 px and Azerbaijani 390 px | Right answers accepted and progress stored for 97 of 100 (English) and 98 of 100 (Azerbaijani) step visits in the automatic walk |
| The remaining visits | Faults of the test script: two drags towards a target outside the window (English), and a control that disappears by design (both languages). Checked separately: dragging and clicking work, and the traceroute figure answers correctly for TTL 1 to 4. The fifth visit is the *Request* fault above; it does not stop a learner from answering |
| Figures | 56 figures per language, 555 operations: every menu option, every animation step, sampled bytes. No faulty text, no overflow |
| Locking | The next stage was locked before completion at all 48 stages |
| Simulator labs | All 5 accepted with the reference solution in both languages |

**Existing progress:** all 1,130 step ids of the previous course still exist. At each of 1,130 possible positions, **no completed lesson loses its status**. At 5 positions, the lesson that was next and already open is now locked until the new lessons before it are done. Nothing stored is lost, but such a learner sees one lesson close. Proposal: keep a lesson open once it has been open. This matters more when further modules are expanded.

## 10. Proposed corrections

**Must, before this module becomes the standard**

1. Correct the nine statements in section 5.
2. Rework all single-answer questions of the module; add the length limit as a test.
3. Extend the four C lessons: `windows`, `seq-ack`, `teardown`, `host-routing`.
4. Repair order and prerequisites (section 9); introduce RTT in the handshake lesson.
5. Fix the *Request* display fault; unify Azerbaijani terms in this module.
6. Keep already opened lessons open.

**Should**

7. Guided practice for the older lessons without it.
8. Split `quic-http3` and `modern-congestion`; add a QUIC capture.
9. Sliding-window and retransmission-timer figures (the first is part of point 3).
10. Exam questions on SACK and the zero window; explanations for more wrong options.

**Later**

11. Python exercise on message boundaries; a capture showing loss from the sender's side.
12. Review by a native speaker, and a trial with two or three real beginners.

## 11. When is the module the standard?

- No open item in section 5, and no lesson graded C.
- Every lesson has a figure or listing, guided practice or a lab, and explains at least one *why*.
- No concept is needed before it is taught.
- The “longest option” learner passes at most 2 of the checks, and no challenge.
- One Azerbaijani term for each concept, enforced by a test.
- All stages pass the browser walk in both languages, and no learner loses access or results.

These criteria then apply to modules 12, 18, 21 and 8, in that order.

## 12. After the corrections

| Point | Result |
|---|---|
| 1. Nine statements | Corrected in English and Azerbaijani |
| 2. Single-answer questions | The right option is the only longest one in 21 % of the questions (Azerbaijani 29 %; before 73 %). Always choosing the longest passes no check in English, one in Azerbaijani (before 18), and no challenge. 68 % of the wrong options are explained. `tests/quality.test.ts` keeps it so |
| 3. Four lessons | `windows`, `seq-ack`, `teardown`, `host-routing` extended, each with guided practice; new sliding-window tool |
| 4. Order | Handshake, header, options, closing, reliability, congestion control, QUIC, then DNS and DHCP. Lesson ids unchanged; RTT is introduced with the handshake |
| 5. Language | Course texts no longer pass through the interface dictionary. One Azerbaijani term for each concept, enforced by a test |
| 6. Progress | A lesson that was open stays open. A completed one stays completed, also when it gets a new exercise. Tested for every position in both earlier orders |

Also corrected: answers with a decimal comma (`5,2`) are now accepted.

**Still open:** points 7 to 12. In particular, the Azerbaijani text has not been read by a second native speaker, and no real beginner has tried the module yet.
