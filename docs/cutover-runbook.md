# Demo cutover

1. Freeze the fixture version with git rev-parse HEAD. Keep outbound jobs disabled. Run the README checks. Stop on failures.
2. From the repository root serve only demo/ with python3 -m http.server 3000 --directory demo --bind 127.0.0.1. Check that the index and cycle.mjs return 200.
3. Open Guided tour and run the rehearsal. Migration reloads the baseline and EC applies the June and July deltas. Check persona access, manager approval, private slips and both reconciliations. Security verifies exit removal.
4. Record the simulated decision in the session. Any missing check, incident or mismatch means HOLD. Select fallback and retain the synthetic incumbent register. Refresh to discard changes. Never enable outbound jobs.
5. Stop the server with Ctrl+C. For rollback serve a previously verified demo build and repeat checks. No tenant transports occur.
