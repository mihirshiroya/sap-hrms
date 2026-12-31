import { people, person, label } from "./workspace.mjs";
import {
  icon,
  avatar,
  act,
  link,
  heading,
  range,
  tag,
  segments,
  stats,
  listRow,
  money,
} from "./components.mjs";

const table = (cols, rows) =>
  `<div class="table"><table><thead><tr>${cols.map((c) => "<th>" + c + "</th>").join("")}</tr></thead><tbody>${rows.map((cells) => "<tr>" + cells.map((c) => "<td>" + c + "</td>").join("") + "</tr>").join("")}</tbody></table></div>`;
const user = (id) => act("profile:" + id, avatar(id) + person(id).name, "user");
const months = (period) => segments("period", ["June", "July"], period);
const plus = () => act("new", icon("plus") + " Request leave", "btn primary");
const selected = (state) => state.runs[Number(state.period === "July")];
const tone = { Approved: "green", Declined: "amber", Cancelled: "gray" };
export function profile({ flow, index }, id) {
  const record = people(index).find((p) => p.id === id);
  return `<p>${id} · Bengaluru · ${label(index)} 2026</p>
 ${listRow("Team", record?.team || "Inactive on this date")}
 ${listRow("Manager", record ? "Lead " + record.manager : "—")}
 ${listRow("Annual leave", flow.balance(id) + " days available")}
 ${flow.rows
   .filter((r) => r.id === id)
   .map((r) => listRow(range(r), tag(r.status, tone[r.status])))
   .join("")}
 <div class="actions">${act("new:" + id, "Request leave", "btn primary")}${act("plan:" + id, "Schedule 1:1")}${link("requests", "View requests")}</div>`;
}
export function slip(state, id) {
  const row = selected(state).slips.find((s) => s.id === id);
  return `<p>${person(id).name} · ${row.ref}</p>
 ${["gross", "deductions", "tax", "net"].map((k) => listRow(k[0].toUpperCase() + k.slice(1), money(row[k]))).join("")}
 <p>Simulated INR statement. No funds are transferred.</p>`;
}
function directory({ index, team, flow }) {
  const records = people(index).filter(
    (r) => team === "All" || r.team === team,
  );
  return (
    heading(
      "People",
      records.length + " active · " + label(index) + " 2026",
      act("search", icon("search") + " Search") +
        segments("team", ["All", "Support", "Operations"], team),
    ) +
    table(
      ["Employee", "ID", "Team", "Annual leave left", "Status"],
      records.map((p) => [
        user(p.id),
        p.id,
        p.team,
        flow.balance(p.id) + " days",
        flow.rows.some(
          (r) =>
            r.id === p.id &&
            r.status === "Approved" &&
            r.start <= index &&
            r.end >= index,
        )
          ? tag("On leave")
          : tag("Active", "green"),
      ]),
    )
  );
}
function requestsPage({ filter, flow }) {
  const rows = flow.rows.filter((r) => filter === "All" || r.status === filter);
  return (
    heading("Requests", "Annual leave · India HQ", plus()) +
    segments("filter", ["Pending", "Approved", "All"], filter) +
    (rows.length
      ? rows
          .map(
            (
              r,
            ) => `<div class="row line"><div>${user(r.id)}<small>${range(r)} · ${r.length} working day${r.length === 1 ? "" : "s"}</small></div>
 <div class="flex">${tag(r.status, tone[r.status])}
 ${r.status === "Pending" ? act("review:" + r.key, "Review") : r.status === "Approved" ? act("Cancelled:" + r.key, "Cancel leave") + act("showday:" + r.start, icon("calendar-days"), "btn", "Open absence on calendar") : ""}</div></div>`,
          )
          .join("")
      : "<p>No matching requests. Select All to see the session history.</p>")
  );
}
function timePage({ flow, index }) {
  const off = flow.rows.filter((r) => r.status === "Approved");
  return (
    heading(
      "Time & leave",
      "India HQ · " + label(index) + " · IST",
      link("calendar", "Calendar") + plus(),
    ) +
    stats([
      ["Working hours", "09 – 17"],
      ["Paid shift", "7.5 h"],
      ["Annual entitlement", "12 days"],
    ]) +
    '<div class="grid"><section><h3>Approved absences</h3>' +
    (off.length
      ? off
          .map((r) =>
            listRow(user(r.id), act("showday:" + r.start, range(r), "btn")),
          )
          .join("")
      : "<p>Approve a leave request to see it on the calendar.</p>") +
    link("requests", "Review requests " + icon("arrow-right")) +
    "</section><section><h3>Time correction</h3><p>E-101 has a missing clock-out on 24 June. In the guided tour, complete the hire and correct the shift before trying payroll.</p>" +
    link("tour", "Open guided tour") +
    "</section></div>"
  );
}
function payroll(state) {
  const cycle = selected(state),
    { totals, slips } = cycle;
  return (
    heading(
      "Payroll",
      "IN-MONTHLY · Synthetic figures only",
      months(state.period),
    ) +
    stats([
      ["Gross", money(totals.gross)],
      ["Deductions & tax", money(totals.deductions + totals.tax)],
      ["Net preview", money(totals.net)],
    ]) +
    '<div class="row line"><h3>Employee statements</h3>' +
    tag("100 reconciled", "green") +
    "</div>" +
    table(
      ["Employee", "Reference", "Gross", "Net", ""],
      [...slips]
        .reverse()
        .map((r) => [
          person(r.id).name,
          r.ref,
          money(r.gross),
          money(r.net),
          act("slip:" + r.id, "View slip"),
        ]),
    )
  );
}
function analytics(state) {
  const cycle = selected(state),
    july = state.period === "July";
  const roster = people(july ? 44 : 21);
  const teams = ["Support", "Operations"].map((team) => [
    team,
    roster.filter((r) => r.team === team).length,
  ]);
  return (
    heading("Analytics", "Month-end · India HQ", months(state.period)) +
    stats([
      ["Headcount", cycle.report.headcount],
      ["Time approved", "100%", tag("100 / 100", "green")],
      ["Attrition", cycle.report.attrition + "%"],
    ]) +
    `<div class="grid"><section><h3>Team sizes</h3>${teams.map(([name, value]) => listRow(name, value) + '<progress max="100" value="' + value + '"></progress>').join("")}<p>Active employees at month close.</p></section>
 <section><h3>Net pay by month</h3>${state.runs.map((run, i) => listRow(i ? "July" : "June", money(run.totals.net)) + '<progress max="300000" value="' + run.totals.net + '"></progress>').join("")}<p>July decreased by ${money(state.runs[0].totals.net - state.runs[1].totals.net)}.</p></section></div>
 <section><h3>Employee movements</h3>${(july
   ? [
       ["1 Jul", "E-017 rejoined Operations"],
       ["31 Jul", "E-018 exited Support"],
     ]
   : [
       ["2 Jun", "E-101 joined Support"],
       ["26 Jun", "E-042 moved to Operations"],
       ["30 Jun", "E-017 exited Operations"],
     ]
 )
   .map(([key, value]) => listRow(key, value))
   .join("")}</section>`
  );
}
function reviews(state) {
  const cycle = selected(state);
  return (
    heading("Performance", "Service goals · E-101", months(state.period)) +
    stats([
      ["Overall score", cycle.score + " / 5"],
      ["Goals reviewed", "2 / 2"],
      ["Status", tag("Acknowledged", "green")],
    ]) +
    table(
      ["Goal", "Weight", "Rating", "Weighted points"],
      [
        ["Service", "60%", "4 / 5", "2.4"],
        ["Quality", "40%", "5 / 5", "2.0"],
      ],
    ) +
    "<section><h3>Employee acknowledgement</h3><p>In the practice workflow, review these results as E-101 after checking the first payslip.</p>" +
    link("tour", "Practise review " + icon("arrow-right")) +
    "</section>"
  );
}
function hiringPage() {
  return (
    heading(
      "Hiring",
      "Associate · Support · Bengaluru",
      link("tour", "Practise hiring " + icon("arrow-right"), "btn primary"),
    ) +
    `<section><div class="row"><h3>June intake · C-101</h3>${tag("Hired", "green")}</div>
 ${[
   ["Requisition", "Approved and posted"],
   ["Application", "Interview scheduled for 28 May"],
   ["Offer", "Accepted"],
   ["Identity", "HR match resolved"],
   ["Onboarding", "Documents and equipment verified"],
   ["Employee record", "E-101 joined on 2 June"],
 ]
   .map(([k, v]) => listRow(icon("circle-check") + " " + k, v))
   .join("")}</section>
 <p>This completed case comes from the June rehearsal. Practise hiring to try a blocked posting, duplicate identity check or missing document.</p>`
  );
}
export function modulePage(state) {
  const pages = {
    people: directory,
    requests: requestsPage,
    time: timePage,
    payroll,
    analytics,
    hiring: hiringPage,
    reviews,
  };
  return '<div class="module">' + pages[state.page](state) + "</div>";
}
