# NETLAB

A networking course with a simulator in every lesson. Learn a concept, prove you understood it, apply it, unlock the next one.

| | |
|---|---|
| Curriculum | 21 modules, 210 submodules, every lesson with a stated outcome |
| Playable now | Modules 1–4: 80 lessons, 40 challenges, 4 final assessments, 14 labs |
| In preparation | Modules 5–21: complete plans, shown as such and not playable |

## Run it

Needs Node 22 or newer. No database to install: development uses an embedded PostgreSQL in `.data/`.

    npm install
    npm run dev        # http://localhost:5173

Production: set `DATABASE_URL` (see `.env.example`), then `npm run build` and `npm start`. `Dockerfile` and `render.yaml` are included.

## Check it

    npm run check      # types, tests, build
    npm run test:e2e   # browser test; needs a build and Playwright with Chromium

`TEST_DATABASE_URL=postgres://… npm test` runs the API tests on a real server. **It empties the users table of that database.**

## Documentation

- [Architecture](docs/ARCHITECTURE.md): how the parts fit, database, progression, simulator, limits
- [Curriculum](docs/CURRICULUM.md): all modules and the delivery plan
- [Writing content](docs/CONTENT.md): file format for lessons, questions and labs

## Known limits

- The simulator is a teaching model. It does not run device software and leaves out timing, spanning tree, NAT, routing protocols, router sub-interfaces and IPv6.
- Packet analysis uses prepared captures. Importing pcap files is planned for Module 20.
- No emails are sent, so there is no address verification and no password reset. Add both before a public launch.
- No admin interface; content is edited as text files.
