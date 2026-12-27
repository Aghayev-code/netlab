# Architecture

One TypeScript code base: a Fastify API, a React client, and shared code that runs in both. The shared part is the reason for one language: the simulator that animates a ping in the browser is the same one the server uses to grade a lab.

| Concern | Location |
|---|---|
| Curriculum order | `content/curriculum.ts` |
| Lessons, questions | `content/modules/*.md` |
| Plans of unpublished modules | `content/outline/*.md` |
| Labs | `content/labs.ts` |
| Pass marks | `content/policy.ts` |
| Parsing and validation of content | `content/load.ts` |
| Progression engine | `shared/progress.ts` |
| Assessment engine | `shared/questions.ts` |
| Lab engine | `shared/labs.ts` |
| Network simulator, terminal | `shared/sim/` |
| Accounts, storage, API | `server/` |
| Interface | `web/src/` |

## Progression

The course is one ordered list of **stages** (lesson, challenge, final assessment). A stage is an ordered list of **steps** (theory, check, practice, lab, challenge, exam). Only one fact is stored: which steps a learner has passed. Everything else is derived:

- A stage is unlocked if it is already complete, or if every earlier stage is complete.
- A step is available if every earlier step of its stage is passed.
- Module, submodule and dashboard status are summaries of stage states.

No lesson is named in the engine. Content can be inserted or reordered without a migration. Completed work stays open when something new is inserted before it. Stage and step ids are part of stored progress, so do not rename slugs after publication.

## Assessment

The browser never receives correct answers. It gets shuffled options with opaque ids; the server grades and returns explanations. The shuffle and the exam's question draw depend on learner, step and attempt number, so each retry differs, yet the server can rebuild exactly what was shown. A submission carries its attempt number, which stops the same attempt being submitted twice.

## Labs

A lab consists of a start topology, permitted equipment, locked devices, and tasks with declarative checks (`ping`, `http`, `resolve`, `leased`, `vlan`, `ran` …). The server rebuilds the learner's network and runs the checks in a fresh simulation, so a result cannot be claimed by the client. One exception: "command was run" checks trust the command log sent by the browser.

## Simulator

An event-driven model of Ethernet, ARP, hubs, switches with VLANs and trunks, access points, IPv4 with static routing and TTL, ICMP errors, a stateful firewall, DHCP, DNS and TCP connection set-up. Every operation returns a trace, which drives the animation, the log and the frame details.

Not modelled: timing and bandwidth, spanning tree (loops are detected and reported), NAT, dynamic routing, router sub-interfaces, IPv6. The protocol sequences (NAT, TCP loss and so on) are separate scripted walk-throughs with selectable faults.

## Database

PostgreSQL in production; PGlite, the same engine compiled to WebAssembly, for development and tests.

| Table | Content |
|---|---|
| `users`, `sessions` | scrypt password hashes; session tokens stored as hashes only |
| `attempts` | every graded submission: answers, score, result |
| `step_passes` | the input of the progression engine |
| `workspaces` | saved lab and sandbox networks |

Migrations run at start-up (`server/db.ts`).

## Security

HttpOnly, SameSite=Strict cookies, an origin check on every change, strict input schemas, a Content Security Policy without inline scripts, and rate limits for sign-in and submissions. The limits are held in memory, so they count per server process; use a shared store before running several instances.
