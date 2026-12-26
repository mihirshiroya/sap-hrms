# Local interface contracts

Each interface uses a separate in-memory inbox. Keys include the business event or period. Receivers consume only accepted rows. A repeated key with different contents stops the batch. Reconcile unique received rows and INR amounts against the source after retry. Alert immediately on interruption. No claim is made about SAP content availability.

## Hiring → onboarding → EC
One cleared hire per candidate and date. Hold uncertain identities for HR. Only the cleared roster event is applied.

## EC and time → payroll
Send approved monthly hours with employee ID and period. Reject unknown group codes. Use zero monetary control total for hours.

## Payroll → employee
Publish the checked fixture by slip reference with net INR for reconciliation. Restrict display to the matching employee.

## EC → identity
Send exit ID and date. Security independently checks the identity register after IT removes access. An unresolved exit blocks cutover.
