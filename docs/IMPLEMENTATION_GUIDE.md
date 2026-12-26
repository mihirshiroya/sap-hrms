# Implementation guide

## Step 1: Repository setup and intake
When: Week 1 · Needs: none
Goal: Make the repo ready and find out what access really exists.
Tasks
    1.1 [AGENT] Create the folder layout in AGENTS.md, a .gitignore for secrets and data files, and copy the
    PRD to docs/PRD.pdf
    1.2 [AGENT] Write docs/intake.md with questions: country, pay cycle, pay dates, employee count,
    legacy systems, budget, licensed modules, tenants
    1.3 [HUMAN] Answer the intake questions
    1.4 [HUMAN] Confirm test tenant access, request production access, name the SAP implementation
    partner
    Exit check: Intake is answered. Licensed modules and available tenants are written down.
Do not go wrong: No tenant means you may write specs and mocks only. Do not claim anything is
configured.

## Step 2: Project charter and ownership
When: Weeks 1–2 · Needs: step 1
Goal: Fix scope, owners, targets and the fallback for payroll.
Tasks
    2.1 [AGENT] Draft docs/charter.md: scope, out of scope, success targets, risks, timeline
    2.2 [HUMAN] Name owners: project manager, HR, IT, security, payroll and each module lead
    2.3 [HUMAN] Record current baselines and approve targets (joining ≥95%, timesheets approved ≥98%,
    zero duplicate records)
    2.4 [HUMAN] Choose EC Payroll or a local provider; record fallback payroll system and last safe decision
    time per pay run
    2.5 [HUMAN] Sponsor signs the charter
    Exit check: Signed charter. Payroll has confirmed country coverage and the payroll engine.
Do not go wrong: Targets in the PRD are proposals. Do not treat them as approved.

## Step 3: Process discovery and decisions
When: Weeks 3–4 · Needs: step 2
Goal: Agree how each process works before configuring it.
Tasks
    3.1 [AGENT] Draft process maps for hire, time, leave, payroll, review, transfer, rehire and exit, including
    delegates and exceptions
    3.2 [HUMAN] Demonstrate the standard SuccessFactors processes and correct the maps
    3.3 [HUMAN] Supply local rules: overtime, breaks, holidays, tax/statutory, notices, retention, deletion
    3.4 [HUMAN] Decide rating scale, rounding, small-group suppression threshold, employee identifier,
    required history
    3.5 [AGENT] Write gap list: each gap marked standard config, process change or custom build
    3.6 [HUMAN] HR approves process maps and gap list
    Exit check: Process maps and gap list approved. Open items have an owner and due date in
    DECISIONS.md.
Do not go wrong: Never fill a missing local rule with a typical value.

## Step 4: Data model, permissions and traceability
When: Weeks 3–4 · Needs: step 3
Goal: Turn the decisions into mappings and testable requirements.
Tasks
    4.1 [AGENT] Write mappings/field-mapping.csv: source, target, type, required, rule, owner
    4.2 [AGENT] Write config-specs/permissions.md: role, permission, target population, segregation of
    duties
    4.3 [AGENT] Complete docs/TRACEABILITY.md: each requirement to config spec and test ID
    4.4 [HUMAN] Assign a test owner to every requirement ID
    4.5 [HUMAN] HR approves field mapping and permissions matrix
    Exit check: Mapping and permissions approved. Every requirement has a test and an owner.
Do not go wrong: Field names stay marked UNVERIFIED until checked against tenant metadata.

## Step 5: Identity, security and API access
When: Weeks 4–5 · Needs: step 4
Goal: Set up secure access before any integration work.
Tasks
    5.1 [BOTH] Set up single sign-on in test
    5.2 [BOTH] Create scoped technical users and OAuth or X.509 clients, separate for each tenant
    5.3 [AGENT] Write a connection test that authenticates and reads $metadata, with secrets from
    environment or a vault
    5.4 [AGENT] Write the logging standard: correlation ID, no bank details or documents
    5.5 [HUMAN] Security approves the access design
    Exit check: Connection test passes in test tenant. No Basic Authentication anywhere.
Do not go wrong: Do not reuse an administrator account as a technical user.

## Step 6: Employee Central foundation
When: Weeks 5–7 · Needs: step 5
Goal: EC is the single employment record. Everything else depends on it.
Tasks
    6.1 [AGENT] Write config-specs/ec.md: legal entity, business units, departments, locations, job
    classifications, pay components, event reasons, rules, workflows
    6.2 [HUMAN] Consultant applies the configuration and role-based permissions in test
    6.3 [AGENT] Create a small synthetic roster and its load order
    6.4 [BOTH] Load it, then demonstrate hire, future-dated transfer, rehire and exit
    6.5 [BOTH] Verify access before and after each change (EC1)
    Exit check: All four lifecycle events work with correct effective dates and manager access.
Do not go wrong: Do not start module configuration on an unstable EC structure.

## Step 7: Recruiting and Onboarding (R1, O1)
When: Weeks 7–11 · Needs: step 6
Goal: Take a candidate from requisition to completed hire.
Tasks
    7.1 [AGENT] Write config-specs/recruiting.md and onboarding.md: templates, statuses, interview steps,
    tasks by location and job
    7.2 [HUMAN] Configure requisition, approval, posting, application, offer and onboarding programs
    7.3 [BOTH] Test: unapproved job cannot publish; reschedule updates invite; withdrawn application
    cannot onboard
    7.4 [BOTH] Test: accepted offer starts onboarding exactly once; missing document blocks clearance
    7.5 [BOTH] Test: rehire check, returned submission, rescinded offer cancels tasks and blocks account
    activation
    7.6 [BOTH] Test: interviewers see only assigned candidates
    Exit check: All R1 and O1 tests pass with evidence.
Do not go wrong: Do not build a custom career site or applicant tracker.

## Step 8: Time and Attendance (T1)
When: Weeks 7–11 · Needs: step 6
Goal: Produce approved, correct payable time.
Tasks
    8.1 [AGENT] Write config-specs/time.md: calendars, schedules, time profiles, accruals, valuation,
    overtime
    8.2 [HUMAN] Configure time and leave, and confirm clock-event licence
    8.3 [BOTH] Test: 09:00–17:00 with 30-minute unpaid break gives 7.5 paid hours
    8.4 [BOTH] Test: missing punch stays an exception; overlaps flagged; overnight shift follows local policy
    8.5 [BOTH] Test: leave entitlement, approval, cancellation restores balance; only approved time is
    payable
    8.6 [BOTH] Build team report of hours, absences and unresolved exceptions
    Exit check: All T1 tests pass.
Do not go wrong: If clock events are not licensed, raise a decision. Do not build a time clock without
approval.

## Step 9: Payroll (P1)
When: Weeks 7–11 · Needs: step 6, 8
Goal: Calculate pay in the chosen engine with separate approval.
Tasks
    9.1 [AGENT] Write mappings/pay-components.csv and config-specs/payroll.md
    9.2 [HUMAN] Configure the engine, local statutory rules and preparer/approver separation
    9.3 [BOTH] Test: 3,000 base + 200 bonus − 450 deductions = 2,750 net
    9.4 [BOTH] Test: replaying the bonus does not double it
    9.5 [BOTH] Test: another employee cannot open the payslip; run reference is kept
    Exit check: Simulation is error-free and P1 tests pass.
Do not go wrong: Never write tax or statutory calculations yourself. The engine owns them.

## Step 10: Performance and Analytics (F1, A1)
When: Weeks 7–11 · Needs: step 6
Goal: Set up reviews and secured reporting.
Tasks
    10.1 [AGENT] Write config-specs/performance.md and analytics.md with metric definitions
    10.2 [HUMAN] Configure goal plans, forms, route maps, rating scale
    10.3 [BOTH] Test: weights totalling 90% rejected; rounding example correct; unrelated manager
    blocked; reopening traceable
    10.4 [BOTH] Build headcount, attrition and salary distribution reports with refresh time and filters
    10.5 [BOTH] Test: headcount matches EC roster; zero attrition denominator shows N/A; small groups
    suppressed, including in exports
    Exit check: All F1 and A1 tests pass.
Do not go wrong: Attrition excludes internal transfers. Headcount includes paid leave.

## Step 11: Integrations
When: Weeks 9–13 · Needs: step 7, 8, 9
Goal: Connect the systems safely.
Tasks
    11.1 [AGENT] Write one spec per interface: recruiting→onboarding→EC, EC+time→payroll,
    payroll→employees, EC→identity
    11.2 [AGENT] Check which standard SAP integration content exists before designing custom flows
    11.3 [BOTH] Build them (SAP Integration Suite where mapping or orchestration is needed)
    11.4 [AGENT] Test duplicate delivery, failed batch, replay, uncertain person match held for HR, invalid
    codes quarantined
    11.5 [BOTH] Alert within 15 minutes of a failed critical batch; exits confirm access revocation
    independently
    Exit check: Each interface reconciles counts and amounts, and replay creates no duplicates.
Do not go wrong: Mock results are not tenant results. Label them clearly.

## Step 12: Data migration
When: Weeks 9–13 · Needs: step 6, 11
Goal: Load clean, reconciled data.
Tasks
    12.1 [AGENT] Write load templates and validation scripts (duplicates, legacy codes, manager links)
    12.2 [HUMAN] Data owners extract and correct data at source
    12.3 [BOTH] Trial load 1: foundation, people, employment, manager links, pay, leave balances, payroll
    history
    12.4 [BOTH] Trial load 2 after corrections
    12.5 [HUMAN] Sign reconciliation of counts, pay by currency and leave by type; store in restricted
    location
    Exit check: Second trial load reconciles with no unexplained differences.
Do not go wrong: Real data never enters the repo or an agent prompt.

## Step 13: End-to-end testing, UAT and parallel payroll
When: Weeks 12–17 (extend if needed) · Needs: step 7, 8, 9, 10, 11, 12
Goal: Prove the whole lifecycle works.
Tasks
    13.1 [BOTH] Run candidate → onboarding → hire → time → pay → review → report
    13.2 [BOTH] Repeat with rehire, unpaid leave, retroactive salary change and exit
    13.3 [HUMAN] Role-based user acceptance testing
    13.4 [HUMAN] Run two representative parallel payroll cycles; compare gross, deductions, tax, net and
    postings per employee and in total
    13.5 [HUMAN] Train users; rehearse cutover and fallback
    13.6 [HUMAN] HR, payroll, security and IT sign release approval
    Exit check: All critical scenarios pass, zero open critical or high defects, no unexplained pay
    differences, four sign-offs.
Do not go wrong: If two cycles do not fit the calendar, move the date. Do not cut a cycle.

## Step 14: Cutover and deployment
When: Week 18 · Needs: step 13
Goal: Go live with a clear stop rule.
Tasks
    14.1 [AGENT] Write docs/cutover-runbook.md: freeze, extracts, transports, manual steps, delta load,
    smoke tests, rollback
    14.2 [HUMAN] Freeze legacy changes, capture extracts, move approved configuration
    14.3 [HUMAN] Load deltas, reconcile, test sign-in, approvals and payslip access
    14.4 [HUMAN] Record go or hold decision
    Exit check: Go decision recorded. On hold: outbound jobs paused, incumbent payroll stays active.
Do not go wrong: Confirm no payment file was sent before any rerun. After payment, use approved
corrections only.

## Step 15: Stabilize and hand over
When: Weeks 19–20, first live pay and beyond · Needs: step 14
Goal: Confirm it works in real use and transfer ownership.
Tasks
    15.1 [BOTH] Daily review of incidents and interface failures
    15.2 [HUMAN] Verify first live payslips and finance totals
    15.3 [BOTH] Compare results with targets after two pay periods
    15.4 [AGENT] Write handover: configuration record, support contacts, monitoring, training guides,
    backlog, release-testing routine
    15.5 [HUMAN] Operations accepts ownership
    Exit check: Critical issues closed and ownership accepted.
Do not go wrong: Do not close the project before two pay periods are measured.
