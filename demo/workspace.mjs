import { timesheet } from "./time.mjs";
import { roster } from "./ec.mjs";

// The demo clock never depends on the browser's timezone.
export const today = 17,
  last = 44;
export function dateAt(index) {
  return new Date(Date.UTC(2026, 5, 1 + index + 2 * Math.floor(index / 5)));
}
export function label(index) {
  return dateAt(index).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
  });
}
export const iso = (index) => dateAt(index).toISOString().slice(0, 10);
export const days = Array.from({ length: last + 1 }, (_, i) => i);
export function interval(index, mode) {
  return mode === "Day"
    ? [index]
    : days.slice(index - (index % 5), index - (index % 5) + 5);
}

const first =
  "Anaya Rohan Mira Dev Tara Arjun Neha Ishaan Diya Kabir Aditi".split(" ");
const family =
  "Shah Kapoor Rao Iyer Joshi Kumar Patel Sharma Mehta Nair Das".split(" ");
export function person(id) {
  const n = Number(id.slice(2)) - 1;
  const name = first[n % 11] + " " + family[(n + Math.floor(n / 11)) % 11];
  return {
    id,
    name,
    initials: name
      .split(" ")
      .map((word) => word[0])
      .join(""),
    color: n % 6,
  };
}
const ec = roster();
ec.change("E-101", "hire", "2026-06-02", "Support");
ec.change("E-042", "transfer", "2026-06-26", "Operations");
ec.change("E-017", "exit", "2026-06-30");
ec.change("E-017", "rehire", "2026-07-01");
ec.change("E-018", "exit", "2026-07-31");
export function people(day) {
  return ec.active(iso(day)).map((row) => ({ ...row, ...person(row.id) }));
}

export function requests() {
  const rows = [],
    balances = new Map();
  function balance(id) {
    return balances.get(id)?.report.balance ?? timesheet().report.balance;
  }
  function add(id, start, length) {
    const end = start + length - 1;
    if (
      !Number.isInteger(start) ||
      !Number.isInteger(length) ||
      start < today ||
      end > last ||
      length < 1
    )
      throw Error("Choose working days from 24 Jun through 31 Jul.");
    if (days.slice(start, end + 1).some((day) => !ec.at(id, iso(day))?.active))
      throw Error("This employee is inactive for the requested dates.");
    const open = rows.filter(
      (r) => r.id === id && ["Pending", "Approved"].includes(r.status),
    );
    if (open.some((r) => r.start <= end && r.end >= start))
      throw Error("This overlaps an existing request.");
    if (
      open
        .filter((r) => r.status === "Pending")
        .reduce((sum, r) => sum + r.length, 0) +
        length >
      balance(id)
    )
      throw Error("Insufficient leave after pending requests.");
    rows.push({ id, start, end, length, status: "Pending", key: rows.length });
  }
  function decide(key, status) {
    const row = rows[key];
    if (
      !row ||
      !(
        row.status === "Pending"
          ? ["Approved", "Declined"]
          : row.status === "Approved"
            ? ["Cancelled"]
            : []
      ).includes(status)
    )
      throw Error("Request already processed");
    const sheet = timesheet();
    const used = rows
      .filter((r) => r !== row && r.id === row.id && r.status === "Approved")
      .reduce((n, r) => n + r.length, 0);
    const total = used + (status === "Approved" ? row.length : 0);
    if (total) sheet.approveLeave(total, "Manager");
    balances.set(row.id, sheet);
    row.status = status;
  }
  add("E-001", 18, 2);
  add("E-002", 20, 1);
  add("E-003", 23, 3);
  return { rows, balance, add, decide };
}

export function agenda(index, rows) {
  const plan = [
    [
      ["Team sync", 9, 0],
      ["Interviews", 11, 1],
      ["HR planning", 14, 2],
    ],
    [
      ["Onboarding", 9, 0],
      ["1:1 check-in", 10, 2],
      ["Team review", 15, 1],
    ],
    [
      ["Team sync", 9, 0],
      ["Interviews", 11, 1],
      ["Goal review", 13, 0],
    ],
    [
      ["HR standup", 9, 0],
      ["Time review", 10, 0],
      ["Hiring sync", 14, 1],
    ],
    [
      ["Team sync", 9, 0],
      ["Check-in", 11, 2],
      ["Weekly recap", 15, 0],
    ],
  ][index % 5].map(([title, hour, color]) => ({ title, hour, color }));
  if ([18, 39].includes(index))
    plan.push({ title: "Pay cutoff", color: 2, hour: 16 });
  if ([21, 44].includes(index))
    plan.push({ title: "Payday", color: 1, hour: 12 });
  const off = rows.filter(
    (r) => r.status === "Approved" && r.start <= index && r.end >= index,
  );
  if (off.length)
    plan.push({ title: off.length + " on leave", hour: 8, color: 1, off });
  return plan.sort((a, b) => a.hour - b.hour);
}

// Meetings belong to the current rehearsal, never an external calendar.
export function planner(flow) {
  const meetings = [];
  function away(id, index) {
    return flow.rows.some(
      (r) =>
        r.id === id &&
        r.status === "Approved" &&
        r.start <= index &&
        index <= r.end,
    );
  }
  function events(index) {
    const extra = meetings
      .filter((m) => m.index === index)
      .map((m) => {
        const conflict = away(m.id, index);
        return {
          ...m,
          title: conflict ? "Conflict" : "1:1 · " + person(m.id).initials,
          color: conflict ? 2 : 1,
          conflict,
        };
      });
    return [...agenda(index, flow.rows), ...extra].sort(
      (a, b) => a.hour - b.hour,
    );
  }
  function slots(id, index) {
    if (
      !days.includes(index) ||
      index < today ||
      away(id, index) ||
      !ec.at(id, iso(index))?.active
    )
      return [];
    const busy = events(index);
    return [9, 10, 11, 12, 13, 14, 15, 16].filter(
      (hour) =>
        (index > today || hour > 10) && !busy.some((e) => e.hour === hour),
    );
  }
  function book(id, index, hour) {
    if (!slots(id, index).includes(hour)) throw Error("Slot unavailable");
    meetings.push({ id, index, hour });
  }
  function remove(index, hour) {
    const n = meetings.findIndex((m) => m.index === index && m.hour === hour);
    if (n >= 0) meetings.splice(n, 1);
  }
  return { events, slots, book, remove };
}
