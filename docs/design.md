# Forma · India demo

The design adapts the supplied scheduling reference to HR operations. The four-part mark and Forma name are demo branding. Inter variable and Lucide outline icons are bundled locally under the licences in demo/assets. Faint dotted edges, near-black display text, light hairlines, lavender activity states, green confirmation and warm warnings carry across the landing page, calendar and operational pages.

## Feature research

- [SAP OpenUI5 PlanningCalendar](https://github.com/SAP/openui5/blob/master/src/sap.m/src/sap/m/PlanningCalendar.js) documents switching intervals and navigating with previous and next controls. This demo uses an India working week with day drill-down, a fixed demo date and linked employee absences. It does not import an SAP calendar.
- [Frappe HR feature overview](https://github.com/frappe/hrms/blob/develop/README.md) describes leave balances, mobile requests and approvals, employee lifecycle changes and salary breakdowns. The demo joins those ideas in a request inbox, employee profiles, effective-dated team views and period comparisons.
- Local reference points include T1.1 for leave reporting, EC1 for transfers and exits, and P1.1 for payslip review. The inbox is a separate practice scenario. Leave decisions never modify the frozen pay runs. The simulated workweek skips weekends only. Names, appointments and leave requests are fictional.

For a tenant-backed version, first validate regional holiday calendars, manager delegation and role-specific access with HR. Subsequent options include calendar sync with conflict notices and employee-specific approval reminders. Neither external delivery nor a real tenant is enabled here.
