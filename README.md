# Forma · India employee lifecycle demo

See [demo milestones](docs/DEMO.md), [intake](docs/intake.md) and [requirements](docs/PRD.pdf). All identities, actions, policy examples and pay amounts are fictional. No SAP or external writes.

Run `node --test tests/*.test.mjs` (Node 22+) and `python3 -m unittest discover -s tests` from the repository root.

## Run the interactive demo

From the repository root run `python3 -m http.server 3000 --directory demo --bind 127.0.0.1` and open the server root in a browser. No build or tenant credentials are needed. Use the guided exercise for an individual hire and switch months for the independently generated 100-person snapshots. Run both periods, simulate an incident, resolve it and try fallback. Refresh clears the session.

For the UI checks run `python3 tests/browser_smoke.py` with Python Playwright and Chromium installed. The tests launch an ephemeral local server. See [handover](docs/handover.md) for limitations and [cutover](docs/cutover-runbook.md) for recovery.

## Explore the workspace

The landing page contains a working calendar. Choose **Explore demo** to open the full workspace. Use Ctrl+K or ⌘K to find people and pages. Dates are fixed to the June and July 2026 rehearsal. The team directory follows the selected calendar date. The payroll and analytics pages show month-end snapshots instead.

- **Calendar and Requests** — Review leave, switch day or week, and schedule a one-to-one. A new absence can flag a previously booked slot. Open the conflict to remove the meeting.
- **People and Time & leave** — Filter by team, open a synthetic profile, submit a request, then approve or cancel it. The balance and calendar update in this session.
- **Hiring, Payroll, Performance and Analytics** — Inspect the completed case, compare periods and open sample statements. These read-only scenarios stay independent of the practice requests.
- **Guided tour** — Practise all roles for one employee and rehearse payroll cutover. Reset clears session actions across all pages.

See [design and feature references](docs/design.md). The simulation includes broad demo access and has no authentication. Keep real employee information out of the demo.
