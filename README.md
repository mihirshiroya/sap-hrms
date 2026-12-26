# India employee lifecycle demo

See [demo milestones](docs/DEMO.md), [intake](docs/intake.md) and [requirements](docs/PRD.pdf). All identities, actions, policy examples and pay amounts are fictional. No SAP or external writes.

Run `node --test tests/demo.test.mjs` (Node 22+) and `python3 -m unittest discover -s tests` from the repository root.

## Run the interactive demo

From the repository root run `python3 -m http.server 8080 --directory demo --bind 127.0.0.1` and open the server root in a browser. No build or tenant credentials are needed. Use the guided exercise for an individual hire and switch months for the independently generated 100-person snapshots. Run both periods, simulate an incident, resolve it and try fallback. Refresh clears the session.

For the UI checks run `python3 tests/browser_smoke.py` with Python Playwright and Chromium installed. The tests launch an ephemeral local server. See [handover](docs/handover.md) for limitations and [cutover](docs/cutover-runbook.md) for recovery.
