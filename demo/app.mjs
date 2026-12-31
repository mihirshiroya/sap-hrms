import { rehearse } from "./cycle.mjs";
import { operations } from "./operations.mjs";
import { hiring } from "./hiring.mjs";
import { timesheet } from "./time.mjs";
import { preview } from "./pay.mjs";
import { review } from "./reports.mjs";
import { roster } from "./ec.mjs";

const $ = (id) => document.getElementById(id);
const money = (value) =>
  value.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });
export const runs = rehearse(),
  ops = operations();
function show(i) {
  const cycle = runs[i];
  for (const [j, id] of ["june", "july"].entries())
    $(id).setAttribute("aria-pressed", String(i === j));
  $("count").textContent = cycle.report.headcount;
  $("net").textContent = money(cycle.totals.net);
  $("approved").textContent =
    cycle.metrics.approved + " / " + cycle.metrics.due;
  $("attrition").textContent = cycle.report.attrition + "%";
  $("figures").replaceChildren();
  for (const [key, label] of Object.entries({
    gross: "Gross",
    deductions: "Deductions",
    tax: "Tax fixture",
    net: "Net",
    posting: "Posting",
  })) {
    const line = document.createElement("div");
    line.className = "row line";
    line.textContent = label;
    const amount = document.createElement("b");
    amount.textContent = money(cycle.totals[key]);
    line.append(amount);
    $("figures").append(line);
  }
  $("movement").textContent = i
    ? "E-017 rejoined and E-018 exited. E-101 has a ₹100 retro credit and ₹150 unpaid absence adjustment."
    : "E-101 joined, E-042 transferred and E-017 exited. The ₹200 bonus was counted once.";
  $("checks").textContent =
    "E-101 rating " +
    cycle.score +
    "/5 · Acknowledged " +
    (cycle.acknowledged ? "yes" : "no") +
    " · Exit access revoked " +
    (cycle.revoked ? "yes" : "no") +
    " · Refreshed " +
    cycle.report.refreshed;
}
$("june").onclick = () => show(0);
$("july").onclick = () => show(1);
$("reset").onclick = () => location.reload();
show(0);

const job = hiring(),
  time = timesheet(),
  ec = roster();
const employee = { id: "E-101", role: "Employee" };
let stage = 0;
function practice(message = "") {
  const area = $("practice");
  area.replaceChildren();
  document.querySelector("progress").value = stage;
  const title = document.createElement("b");
  title.textContent = [
    "Recruiter · Associate vacancy",
    "Interviewer · C-101",
    "HR · Offer accepted",
    "HR · Onboarding",
    "Employee · Missing clock-out",
    "Manager · Approve 7.5 hours",
    "Finance · Check June preview",
    "Employee · Review goals",
    "Exercise complete",
  ][stage];
  const feedback = document.createElement("p");
  feedback.textContent = message;
  const controls = document.createElement("div");
  controls.className = "actions";
  area.append(title, feedback, controls);
  function button(label, fn, secondary = false) {
    const btn = document.createElement("button");
    btn.textContent = label;
    btn.className = secondary ? "btn" : "btn primary";
    btn.onclick = () => {
      try {
        fn();
      } catch (error) {
        feedback.textContent = error.message;
      }
    };
    controls.append(btn);
  }
  function next(text) {
    stage++;
    practice(text);
  }
  const data = {
    id: employee.id,
    period: "2026-06",
    bonuses: [
      ["award", 200],
      ["award", 200],
    ],
  };
  const prepare = () => preview({ id: "P", role: "Payroll" }, time, data);
  switch (stage) {
    case 0:
      button("Approve & post", () => {
        job.advance("approved");
        job.advance("posted");
        next("Vacancy posted.");
      });
      button("Skip approval", () => job.advance("posted"), true);
      break;
    case 1:
      button("Interview & accept", () => {
        job.advance("applied");
        job.schedule("28 May");
        job.advance("offered");
        job.advance("accepted");
        next("One checklist created.");
      });
      break;
    case 2:
      button("Resolve identity", () =>
        next("HR confirmed a new hire. Check documents and equipment."),
      );
      button("Possible match", () => practice(job.clear({})), true);
      break;
    case 3:
      button("Clear & hire", () => {
        job.clear({ match: "resolved", documents: true, equipment: true });
        ec.change(employee.id, "hire", "2026-06-02", "Support");
        time.submit([[540, null]]);
        next("Joined 2 June. Correct the incomplete 24 June punch.");
      });
      button(
        "Missing document",
        () => practice(job.clear({ match: "resolved" })),
        true,
      );
      break;
    case 4:
      button("Correct to 17:00", () => {
        time.submit([[540, 1020]]);
        next("09:00–17:00 with a 30-minute break.");
      });
      button("Try payroll", prepare, true);
      break;
    case 5:
      button("Approve hours", () => {
        time.approve("Manager");
        next("₹3,000 base + ₹200 award − ₹450 deductions.");
      });
      break;
    case 6:
      button("Check & view slip", () => {
        const run = prepare();
        run.approve({ id: "F", role: "Finance" });
        const slip = run.read(employee);
        next(
          slip.ref +
            " · " +
            money(slip.net) +
            " net. Service 60% × 4, quality 40% × 5.",
        );
      });
      break;
    case 7:
      button("Acknowledge", () => {
        const form = review(
          { id: "S", role: "Manager" },
          ec.at(employee.id, "2026-06-30"),
          [
            [60, 4],
            [40, 5],
          ],
        );
        if (form.acknowledge(employee))
          next("Rating " + form.score + "/5 acknowledged. No payment issued.");
      });
  }
}
practice("Request approval before publishing the vacancy.");

function record(action) {
  const result = ops.record(action, runs);
  $("status").textContent = result.status;
  $("status").dataset.hold = String(!result.handover);
  $("fault").textContent = result.incident
    ? "Resolve & recheck"
    : "Simulate incident";
  $("fault").onclick = () => record(result.incident ? "resolve" : "incident");
  $("summary").textContent = result.handover
    ? "Both periods reconciled. Joining and time approval reached 100% with zero duplicates. Demo handover ready."
    : result.register +
      " register retained. " +
      (result.incident
        ? "IT must resolve the simulated interface incident."
        : "Run checks to evaluate the demo.");
  const item = document.createElement("li");
  item.textContent = action + " · " + result.status + " · " + result.register;
  $("log").prepend(item);
}
$("run").onclick = () => record("run");
$("rollback").onclick = () => record("fallback");
record("start");
