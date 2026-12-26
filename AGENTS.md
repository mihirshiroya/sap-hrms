SAP SuccessFactors employee
lifecycle pilot
Read this file at the start of EVERY session, then docs/PROGRESS.md, then the current step in
docs/IMPLEMENTATION_GUIDE.md.

What this project is
Configuring and integrating SAP SuccessFactors for a pilot: one legal entity, one country, one payroll
group.
Capabilities (all required): Recruiting, Onboarding, Time/Attendance, Payroll, Performance, Analytics, plus
transfers and exits (EC1).

What this project is NOT
- NOT a custom HR application. Do not build your own employee database, login, payroll engine, tax
    calculator, ATS or review tool.
- Standard SuccessFactors features come first. Custom code needs an approved gap in
    docs/DECISIONS.md.
- No AI/ML predictions and no automated employment decisions.

Who does what
Tag                                                      Meaning

[AGENT]                                                  You produce it in this repository: specs, workbooks, code,
                                                         mocks, tests, checklists.

[HUMAN]                                                  Needs a person: tenant configuration, licences, approvals,
                                                         sign-offs, payment release.

[BOTH]                                                   You prepare it; a person performs or approves it.

You may tick a [HUMAN] or [BOTH] task only when a person has confirmed it AND the evidence is recorded.
Never infer approval from silence.

Hard rules
1. Work on one step at a time. Start a step only when the steps in its "Needs" line are COMPLETE.
2. Never invent country rules, tax rules, field names, API entities, endpoints, licences or approval results.
    Check the tenant's OData $metadata or official SAP Help. If unknown, add it to docs/DECISIONS.md and
    stop that task.
3. API authentication: OAuth 2.0 (SAML bearer assertion) or X.509 mutual TLS. Never Basic
    Authentication (SAP scheduled its removal for November 2026). Do not use legacy SFAPI/SOAP without
    confirming in SAP Help that it is still supported.
4. No real personal, salary or bank data in the repo, prompts, logs or tests. Use synthetic data. No secrets in
    git.
5. Never write to a production tenant, release payroll or send a payment file.
6. Every write in an integration must be safe to repeat (no duplicate hire, bonus or payment).
7. If the guide and the PRD disagree, or a requirement seems wrong, stop and ask. The PRD (docs/PRD.pdf)
    is the source of truth.
8. Never weaken or delete a test to make it pass.

Marking progress
When a task is done: change - [ ] to - [x] in docs/PROGRESS.md and add Evidence: (file path, test run or
approver and date).
When every task and the exit check of a step are done: set the step's Status to COMPLETE.
If blocked: set BLOCKED and write why. Then run python3 scripts/check_progress.py.

End of each session
Report: what was done, what is blocked, which human actions are needed, and the next task.

Repository layout
docs/           PRD, guide, progress, decisions, traceability
config-specs/   one file per module: exact settings for the consultant to apply
mappings/       field and pay-component mappings
integrations/   interface specs, code, mocks
migration/      load templates, validation and reconciliation scripts
tests/          test cases and automated tests (synthetic data only)
evidence/       non-sensitive proof; pay and personal reconciliations stay OUTSIDE git
scripts/        repo tooling
