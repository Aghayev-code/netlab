# NETLAB

A networking course with a simulator in every lesson. Learn a concept, prove you understood it, apply it, unlock the next one.

| | |
|---|---|
| Curriculum | 21 modules, 273 submodules, every lesson with a stated outcome |
| Content | 571 lessons, 273 challenges, 21 final assessments, over 3,600 questions, about 190 hours |
| Real tools | 111 labs with Wireshark, the command line, Packet Tracer, Nmap, iperf3, Docker, Python and the browser; at least one ready capture file per module |
| Network visualiser | OSI, TCP/IP, DNS, DHCP and TCP as step-by-step animations with 13 outcomes, among them a damaged frame, a lost packet and a missing server |
| Exercises inside the lessons | 609 short exercises under single theory sections: 196 with Wireshark, 413 with PowerShell, at least one in every submodule |
| Plain words | A simple explanation and an everyday example under each of the 1,904 theory sections |
| Practice | 95 graded labs in the network simulator, some of them on the command line of routers and switches, 128 tools, ten packet captures and an analyser for your own `.pcap` files |

## Run it

Needs Node 22 or newer. No database to install: development uses an embedded PostgreSQL in `.data/`.

    npm install
    npm run dev        # http://localhost:5173

Production: set `DATABASE_URL` (see `.env.example`), then `npm run build` and `npm start`. `Dockerfile` and `render.yaml` are included.

Without costs: create a free PostgreSQL database at Neon and give Render its connection string as `DATABASE_URL`. The free web service sleeps when idle, so the first visit takes about a minute. Free plans have no guarantees: export the database regularly with `pg_dump`.

## Administrators

Sign up on the site, then set `ADMIN_EMAIL` to that address (several are separated by commas) and restart. In this order, because addresses are not verified and a listed address can no longer be registered. An administrator has every lesson open, sees users, progress and results, and can set a new password for a learner.

## Languages

English and Azerbaijani, with a switch on every page. The interface, all tools and simulator labs are translated; the lessons follow module by module (`npx tsx scripts/i18n.ts status`), and an untranslated module says so. See [Writing content](docs/CONTENT.md#translating).

## Check it

    npm run check      # types, tests, build
    npm run test:e2e   # browser test; needs a build and Playwright with Chromium

`TEST_DATABASE_URL=postgres://… npm test` runs the API tests on a real server. **It empties the users table of that database.**

## Documentation

- [Status (Azerbaijani)](docs/STATUS.md): what is finished, what was checked, what was not, and where each module is
- [Architecture](docs/ARCHITECTURE.md): how the parts fit, database, progression, simulator, limits
- [Curriculum](docs/CURRICULUM.md): all modules with their submodules
- [Writing content](docs/CONTENT.md): file format for lessons, questions and labs

## Known limits

- The simulator is a teaching model. It computes the settled state of a network and does not run device software. Routers and switches have a command line in the style of Cisco IOS with the commands of the course (`shared/sim/ios.ts`); access lists, NAT and DHCP pools are set in the form instead. Timing, convergence, DHCPv6, link aggregation, layer 3 switches, BGP and VPN tunnels are not simulated; the lessons cover them with other tools and with step-by-step sequences.
- PowerShell exercises that calculate are run by the tests and their output is compared. Commands that exist only on Windows (Get-NetAdapter and others) are only checked for syntax and name.
- The capture analyser reads up to 5,000 packets and 30 MB, supports the common protocols and a documented subset of Wireshark’s display filters.
- The texts were checked by automated tests and by calculation, not yet by an independent networking expert. Plan such a review before selling the course.
- No emails are sent, so there is no address verification, and learners cannot reset a password themselves; an administrator can do it for them.
- Content is edited as text files, not in the admin area.
