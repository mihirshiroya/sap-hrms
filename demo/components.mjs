import { paths } from "./assets/icons.mjs";
import { person, label } from "./workspace.mjs";

export const $ = (id) => document.getElementById(id);
export const icon = (name, size = 17) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
export const money = (n) =>
  n.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });
export const avatar = (id) => {
  const p = person(id);
  return `<span class="avatar c${p.color}" aria-hidden="true">${p.initials}</span>`;
};
export const act = (action, text, cls = "btn", a11y = "") =>
  `<button class="${cls}" data-act="${action}" ${a11y ? 'aria-label="' + a11y + '"' : ""}>${text}</button>`;
export const link = (page, text, cls = "btn") =>
  `<a class="${cls}" href="#${page}">${text}</a>`;
export const heading = (title, sub, actions = "") =>
  `<div class="row heading"><div><h2>${title}</h2><small>${sub}</small></div><div class="flex">${actions}</div></div>`;
export const range = (r) =>
  label(r.start) + (r.end === r.start ? "" : " – " + label(r.end));
export const tag = (text, tone = "") =>
  `<span class="tag ${tone}">${text}</span>`;
export const pageList = [
  ["calendar", "Calendar", "calendar-days"],
  ["requests", "Requests", "inbox"],
  ["people", "People", "users"],
  ["hiring", "Hiring", "briefcase-business"],
  ["time", "Time & leave", "clock-3"],
  ["payroll", "Payroll", "wallet"],
  ["reviews", "Performance", "target"],
  ["analytics", "Analytics", "chart-no-axes-column"],
  ["tour", "Guided tour", "circle-play"],
];
export function stack() {
  return (
    '<span class="stack">' +
    [1, 2, 3, 4, 5].map((i) => avatar("E-00" + i)).join("") +
    "</span>"
  );
}
export function segments(action, items, selected) {
  return (
    '<div class="segments">' +
    items
      .map(
        (item) =>
          `<button data-act="${action}:${item}" aria-pressed="${selected === item}">${item}</button>`,
      )
      .join("") +
    "</div>"
  );
}
export function stats(items) {
  return (
    '<div class="stats">' +
    items
      .map(
        ([name, value, hint, visual]) =>
          `<div><small>${name}</small><div class="flex"><strong>${value}</strong>${hint || ""}${visual || ""}</div></div>`,
      )
      .join("") +
    "</div>"
  );
}
export const listRow = (a, b) =>
  `<div class="row line"><span>${a}</span><b>${b}</b></div>`;
