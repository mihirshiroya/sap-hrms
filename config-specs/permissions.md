# Simulated permissions and traceability

Role selection is a test fixture. The mock checks the resource on every read. Payroll prepares and Finance approves. Employees see only their own slips. Interviewers see assigned applications. A manager loses access on transfer or exit.

| Requirement | Owner | Spec | Test number |
|---|---|---|---|
| EC1 | HR | ec.md | 06 |
| R1, R1.1 | Recruiting | recruiting.md | 07 |
| O1, O1.1 | HR | onboarding.md | 07 |
| T1, T1.1 | Manager | time.md | 08 |
| P1, P1.1 | Finance | payroll.md | 09 |
| F1 | Manager | performance.md | 10 |
| A1 | Analytics | analytics.md | 10 |
