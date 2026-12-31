import {
  person,
  today,
  last,
  interval,
  dateAt,
  label,
  people,
} from "./workspace.mjs";
import {
  icon,
  avatar,
  act,
  link,
  heading,
  range,
  tag,
  stack,
  segments,
  stats,
} from "./components.mjs";

export function requestCard(r, flow) {
  const name = person(r.id).name;
  return `<div class="request">
 <div class="flex">${avatar(r.id)}<div><b>${name}</b><small>Annual leave · ${r.length} day${r.length > 1 ? "s" : ""}</small></div></div>
 <div class="dates">${icon("calendar-days", 16)} ${range(r)} 2026</div>
 <div class="available">${icon("circle-check", 15)} ${flow.balance(r.id)} days available</div>
 <div class="flex">${act("Approved:" + r.key, icon("check", 16) + " Approve", "btn primary")}${act("Declined:" + r.key, "Decline")}</div>
 </div>`;
}

export function inbox(flow) {
  const pending = flow.rows.filter((r) => r.status === "Pending");
  return `<aside class="inbox">
 <div class="row"><h3 class="flex"><span class="boxicon">${icon("inbox", 16)}</span> HR inbox</h3>${link("requests", "View all " + icon("chevron-right", 14), "quiet")}</div>
 ${pending.length ? requestCard(pending[0], flow) : "<p>All caught up. No pending requests.</p>" + act("new", "Request leave")}
 ${pending.length > 1 ? "<small>Up next</small>" : ""}
 ${pending
   .slice(1, 4)
   .map((r) =>
     act(
       "review:" + r.key,
       `${avatar(r.id)}<div><b>${person(r.id).name}</b><small>Annual leave · ${range(r)}</small></div>${icon("chevron-right")}`,
       "next",
     ),
   )
   .join("")}
 <div class="schedule"><h3>Find a time</h3><p>Plan a one-to-one around meetings and approved leave.</p>${act("plan", icon("calendar-plus") + " Schedule 1:1")}</div>
 </aside>`;
}

const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri"];
function planner(ds, plan) {
  const start = ds.some((i) => plan.events(i)[0].hour === 8) ? 8 : 9;
  const columns = ds
    .map((index) => {
      const blocks = plan
        .events(index)
        .map(
          ({ title, hour, color }) =>
            `<button class="event tone${color}" data-act="event:${index}:${hour}" style="--slot:${hour - start}">${title}<time>${hour === 8 ? "All day" : String(hour).padStart(2, "0") + ":00"}</time></button>`,
        )
        .join("");
      return `<div class="day">${blocks}${index === today ? '<span class="now" style="--slot:' + (10 - start) + '"></span>' : ""}</div>`;
    })
    .join("");
  return `<div class="planner ${ds.length === 1 ? "single" : ""}" style="--columns:${ds.length};--hours:${17 - start}">
 <div class="days"><span></span>${ds.map((i) => act("pick:" + i, weekDays[i % 5] + " <b>" + dateAt(i).getUTCDate() + "</b>", i === today ? "current" : "")).join("")}</div>
 <div class="timetable"><div class="hours">${Array.from({ length: 17 - start }, (_, i) => "<small>" + String(start + i).padStart(2, "0") + ":00</small>").join("")}</div>${columns}</div>
 </div>`;
}
export function calendar({ index, mode, flow, plan }) {
  const ds = interval(index, mode),
    rangeText =
      mode === "Day" ? label(index) : label(ds[0]) + " – " + label(ds[4]);
  const shift = mode === "Day" ? 1 : 5;
  const controls = `${link("people", stack() + "<span>Team</span>", "btn team")}
 <div class="stepper"><button data-act="move:-1" aria-label="Previous ${mode}" ${index < shift ? "disabled" : ""}>${icon("chevron-left")}</button>
 ${act("today", "Today", "")}<button data-act="move:1" aria-label="Next ${mode}" ${index + shift > last ? "disabled" : ""}>${icon("chevron-right")}</button></div>
 ${segments("mode", ["Day", "Week"], mode)}`;
  const title =
    mode === "Week"
      ? ds.includes(today)
        ? "This week"
        : "Team calendar"
      : index === today
        ? "Today"
        : weekDays[index % 5] + " schedule";
  const rows = flow.rows,
    pending = rows.filter((r) => r.status === "Pending").length;
  const totals = ds.map((i) => plan.events(i).length);
  const off = rows.filter(
    (r) =>
      r.status === "Approved" && ds.some((i) => r.start <= i && r.end >= i),
  ).length;
  const indicators = stats([
    [
      "Employees",
      people(index).length,
      tag("India", "green"),
      `<span class="mini">${[10, 17, 22, 13, 24, 16].map((h) => '<i style="height:' + h + 'px"></i>').join("")}</span>`,
    ],
    [
      "Events",
      totals.reduce((a, b) => a + b),
      tag(mode === "Week" ? "5 days" : "1 day", "green"),
      '<svg class="mini" width="55" height="24" viewBox="0 0 55 24" fill="none" stroke="#9070dc" stroke-width="1.6"><path d="M1 20 11 17 19 18 27 12 36 13 51 4"/><circle cx="51" cy="4" r="2.5" fill="white"/></svg>',
    ],
    [
      "Requests",
      pending,
      tag("pending"),
      `<span class="mini dots">${"<i></i>".repeat(Math.min(6, pending))}</span>`,
    ],
  ]);
  return `<div class="calendar"><div class="agenda">${heading(title, rangeText + " · Bengaluru", controls)}
 ${indicators}${planner(ds, plan)}
 <div class="row footnote"><small>IST · Demo today, 24 Jun 2026</small>${link("time", off + " approved absences " + icon("arrow-right", 14), "quiet")}</div>
 </div>${inbox(flow)}</div>`;
}
