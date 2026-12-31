import { runs } from "./app.mjs";
import {
  requests,
  person,
  people,
  days,
  planner,
  today,
  last,
  label,
} from "./workspace.mjs";
import {
  $,
  icon,
  avatar,
  act,
  link,
  range,
  tag,
  listRow,
  pageList,
} from "./components.mjs";
import { calendar, requestCard } from "./calendar.mjs";
import { modulePage, profile, slip } from "./pages.mjs";

const compact = matchMedia("(max-width: 700px)");
const state = {
  flow: requests(),
  index: today,
  mode: compact.matches ? "Day" : "Week",
  page: "home",
  team: "All",
  period: "June",
  filter: "Pending",
  runs,
};
state.plan = planner(state.flow);
const modal = $("modal");
const navItems = () =>
  pageList
    .map(([key, name, symbol]) => link(key, icon(symbol) + name, "navitem"))
    .join("");
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => (el.outerHTML = icon(el.dataset.icon)));
function sidebar() {
  const count = state.flow.rows.filter((r) => r.status === "Pending").length;
  const mark = document.querySelector(".brand svg").outerHTML;
  $("sidebar").innerHTML =
    `<div class="identity"><span class="boxicon">${mark}</span><div><b>India HQ</b><small>Bengaluru · IST</small></div></div>
 ${act("search", icon("search") + " Search <kbd>⌘ K</kbd>", "btn search", "Search workspace")}
 <nav>${pageList
   .map(([key, name, symbol], i) => {
     const active =
       key === state.page || (key === "calendar" && state.page === "home");
     return (
       (i === 0
         ? "<small>Workspace</small>"
         : i === 5
           ? "<small>Operations</small>"
           : i === 8
             ? "<small>Resources</small>"
             : "") +
       `<a class="navitem" href="#${key}" ${active ? 'aria-current="page"' : ""}>${icon(symbol)}${name}${key === "requests" && count ? tag(count) : ""}</a>`
     );
   })
   .join("")}</nav>`;
}
function draw() {
  const { page } = state;
  const home = page === "home";
  document.body.classList.toggle("inside", !home);
  $("intro").hidden = !home;
  $("tour").hidden = page !== "tour";
  $("screen").hidden = page === "tour";
  document.querySelector(".launch").hidden = !home;
  sidebar();
  $("screen").innerHTML =
    home || page === "calendar"
      ? calendar(state)
      : page === "tour"
        ? ""
        : modulePage(state);
  const current = $("sidebar").querySelector("[aria-current]");
  if (
    current &&
    $("sidebar").querySelector("nav").scrollWidth >
      $("sidebar").clientWidth - 64
  )
    current.parentElement.scrollLeft = current.offsetLeft - 6;
}
function route() {
  const hash = location.hash.slice(1);
  state.page = pageList.some(([k]) => k === hash) ? hash : "home";
  if (modal.open) modal.close();
  draw();
  document.title =
    (pageList.find(([k]) => k === state.page)?.[1] || "People operations") +
    " · Forma";
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);
compact.addEventListener("change", (event) => {
  state.mode = event.matches ? "Day" : "Week";
  draw();
});
route();
function pop(title, body) {
  modal.innerHTML = `<div class="row"><h2 id="modal-title">${title}</h2>${act("close", icon("x"), "close", "Close")}</div>${body}`;
  if (!modal.open) modal.showModal();
}
modal.addEventListener("click", (e) => {
  if (e.target === modal) {
    const r = modal.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      modal.close();
  }
});
let timer;
function notify(text) {
  $("toast").textContent = text;
  clearTimeout(timer);
  timer = setTimeout(() => ($("toast").textContent = ""), 3000);
}
function search() {
  pop(
    "Search workspace",
    '<input id="query" placeholder="Page, employee or ID" aria-label="Search workspace"><div id="matches"></div>',
  );
  const query = $("query");
  const directory = people(state.index);
  query.oninput = () => {
    const q = query.value.trim().toLowerCase();
    const pages = pageList
      .filter(([, name]) => name.toLowerCase().includes(q))
      .map(([k, n, s]) => link(k, icon(s) + n, "navitem"));
    const users = directory
      .filter((r) => (r.id + " " + r.name).toLowerCase().includes(q))
      .slice(0, 8)
      .map((p) =>
        act("profile:" + p.id, avatar(p.id) + p.name + " · " + p.id, "navitem"),
      );
    $("matches").innerHTML =
      [...pages, ...users].join("") || "<p>No results found.</p>";
  };
  query.oninput();
  query.focus();
}
window.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    search();
  }
});
function newRequest(id) {
  pop(
    "Request annual leave",
    `<form id="request"><label>Employee<select name="employee">${people(today)
      .map(
        (p) =>
          `<option value="${p.id}" ${id === p.id ? "selected" : ""}>${p.name} · ${p.id}</option>`,
      )
      .join("")}</select></label>
 <label>First day<select name="start">${days
   .slice(today)
   .map((d) => `<option value="${d}">${label(d)} 2026</option>`)
   .join("")}</select></label>
 <label>Working days<input type="number" min="1" max="12" value="1" required name="length"></label>
 <p id="balance"></p><p id="error" role="alert"></p><button class="btn primary">Submit request</button></form>`,
  );
  const form = $("request");
  form.onchange = () => {
    $("balance").textContent =
      state.flow.balance(form.elements.employee.value) +
      " days available. Weekends are excluded.";
  };
  form.onchange();
  form.onsubmit = (e) => {
    e.preventDefault();
    const values = new FormData(form);
    try {
      state.flow.add(
        values.get("employee"),
        Number(values.get("start")),
        Number(values.get("length")),
      );
      modal.close();
      state.filter = "Pending";
      location.hash = "requests";
      draw();
      notify("Sent to the HR inbox");
    } catch (err) {
      $("error").textContent = err.message;
    }
  };
}
function schedule(id) {
  const start = Math.max(today, state.index);
  pop(
    "Schedule a one-to-one",
    `<form id="meeting">
 <label>Employee<select name="employee">${people(today)
   .map(
     (p) =>
       `<option value="${p.id}" ${id === p.id ? "selected" : ""}>${p.name} · ${p.id}</option>`,
   )
   .join("")}</select></label>
 <label>Date<select name="day">${days
   .slice(today)
   .map(
     (d) =>
       `<option value="${d}" ${d === start ? "selected" : ""}>${label(d)} 2026</option>`,
   )
   .join("")}</select></label>
 <div id="slots" aria-live="polite"></div></form>`,
  );
  const form = $("meeting");
  form.onchange = () => {
    const id = form.elements.employee.value,
      day = Number(form.elements.day.value);
    const choices = state.plan.slots(id, day);
    $("slots").innerHTML = choices.length
      ? '<p>Available for one hour · IST</p><div class="actions">' +
        choices.map((h) => act("book:" + day + ":" + h, h + ":00")).join("") +
        "</div><p>Choose a time to add it to this demo. No invitations will be sent.</p>"
      : "<p>No openings. Check approved leave or choose another workday.</p>";
  };
  form.onsubmit = (e) => e.preventDefault();
  form.onchange();
}
function eventInfo(day, hour) {
  const event = state.plan.events(day).find((e) => e.hour === hour);
  if (event.id)
    return pop(
      "One-to-one · " + person(event.id).name,
      `<p>${label(day)} 2026 · ${hour}:00–${hour + 1}:00 IST</p>` +
        (event.conflict
          ? "<p>Scheduling conflict. This employee is now on leave.</p>"
          : "") +
        act("remove:" + day + ":" + hour, "Remove meeting"),
    );
  pop(
    event.title,
    `<p>${label(day)} 2026 · ${event.off ? "All day" : hour + ":00 IST"} · Bengaluru</p>` +
      (event.off
        ? event.off.map((r) => listRow(person(r.id).name, range(r))).join("")
        : "<p>Team calendar · India HQ</p>" +
          link(
            hour === 16 || event.title === "Payday"
              ? "payroll"
              : event.title.includes("Interview")
                ? "hiring"
                : "people",
            "Open related page " + icon("arrow-right"),
            "btn primary",
          )),
  );
}
document.addEventListener("click", (event) => {
  const anchor = event.target.closest("a");
  if (anchor) {
    if (anchor.classList.contains("announce")) state.period = "June";
    if (anchor.classList.contains("quiet") && anchor.hash === "#requests")
      state.filter = "Pending";
    modal.close();
    if (anchor.hash === location.hash) {
      event.preventDefault();
      route();
    }
    return;
  }
  const trigger = event.target.closest("[data-act]");
  if (!trigger) return;
  const [cmd, val, arg] = trigger.dataset.act.split(":");
  const { flow, index, mode } = state;
  switch (cmd) {
    case "modules":
      return pop(
        "Explore Forma",
        navItems() + act("faq", icon("circle-help") + "FAQ", "navitem"),
      );
    case "faq":
      return pop(
        "Demo FAQ",
        `<h3>Is this live company data?</h3><p>No. All people and amounts are fictional. No requests leave your browser.</p>
  <h3>Why is today 24 June?</h3><p>Forma uses a fixed workday in Bengaluru so you can compare the June and July 2026 simulations.</p>
  <h3>What changes are saved?</h3><p>Approvals update this session’s calendar and balances. Historical payroll examples stay fixed. Refresh to start over.</p>`,
      );
    case "how":
      return pop(
        "How it works",
        `<p>Try three short exercises using synthetic India demo data.</p>
  ${[
    [
      "requests",
      "Review a leave request",
      "Approve a request and check the dates on the team calendar.",
    ],
    [
      "people",
      "Find an employee",
      "Search the directory and inspect a leave balance.",
    ],
    [
      "tour",
      "Follow a new hire",
      "Approve a vacancy, fix a missed punch and check a payslip.",
    ],
  ]
    .map(([key, n, t], i) =>
      link(
        key,
        `<strong>0${i + 1}</strong><div><b>${n}</b><small>${t}</small></div>${icon("arrow-right")}`,
        "next",
      ),
    )
    .join("")}`,
      );
    case "close":
      return modal.close();
    case "search":
      return search();
    case "move":
      state.index = Math.max(
        0,
        Math.min(last, index + Number(val) * (mode === "Day" ? 1 : 5)),
      );
      break;
    case "today":
      state.index = today;
      break;
    case "pick":
      state.index = Number(val);
      state.mode = "Day";
      break;
    case "mode":
    case "team":
    case "period":
    case "filter":
      state[cmd] = val;
      break;
    case "plan":
      return schedule(val);
    case "book":
      event.preventDefault();
      state.plan.book($("meeting").elements.employee.value, +val, +arg);
      state.index = +val;
      state.mode = "Day";
      modal.close();
      location.hash = "calendar";
      notify("One-to-one added to calendar");
      break;
    case "remove":
      state.plan.remove(+val, +arg);
      modal.close();
      notify("Meeting removed");
      break;
    case "event":
      return eventInfo(+val, +arg);
    case "profile":
      return pop(person(val).name, profile(state, val));
    case "slip":
      return pop("Payslip preview", slip(state, val));
    case "new":
      return newRequest(val);
    case "review":
      return pop("Leave request", requestCard(flow.rows[val], flow));
    case "Approved":
    case "Declined":
    case "Cancelled":
      flow.decide(+val, cmd);
      modal.close();
      notify(
        "Leave " + cmd.toLowerCase() + " · " + person(flow.rows[val].id).name,
      );
      break;
    case "showday":
      state.index = +val;
      state.mode = "Day";
      location.hash = "calendar";
      break;
  }
  draw();
});
