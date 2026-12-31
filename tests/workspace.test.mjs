import test from "node:test";
import assert from "node:assert/strict";
import {
  today,
  last,
  interval,
  iso,
  people,
  agenda,
  requests,
} from "../demo/workspace.mjs";
import { rehearse } from "../demo/cycle.mjs";

test("calendar boundaries and effective roster agree with both payroll cycles", () => {
  assert.equal(iso(today), "2026-06-24");
  assert.equal(iso(last), "2026-07-31");
  assert.deepEqual(interval(19, "Week"), [15, 16, 17, 18, 19]);
  assert.deepEqual(interval(20, "Day"), [20]);
  assert.equal(people(today).length, 101);
  rehearse().forEach((cycle, i) =>
    assert.deepEqual(
      people(i ? 44 : 21).map((p) => p.id),
      cycle.slips.map((s) => s.id),
    ),
  );
});
test("approval updates calendar and cancellation restores only that request", () => {
  const flow = requests(),
    id = "E-001";
  flow.add(id, 20, 1);
  flow.decide(0, "Approved");
  flow.decide(3, "Approved");
  assert.equal(flow.balance(id), 9);
  assert.equal(agenda(19, flow.rows)[0].off[0].id, id);
  assert.throws(() => flow.decide(0, "Approved"));
  flow.decide(0, "Cancelled");
  assert.equal(flow.balance(id), 11);
  assert.equal(agenda(19, flow.rows)[0].hour, 9);
});
test("reject conflicts, inactive IDs, insufficient balances and invalid ranges", () => {
  const flow = requests();
  for (const args of [
    ["E-001", 19, 3],
    ["E-017", 21, 1],
    ["E-001", 20, 11],
    ["E-002", last, 2],
    ["E-002", today, 0],
  ])
    assert.throws(() => flow.add(...args));
  flow.decide(0, "Declined");
  flow.add("E-001", 18, 12);
  assert.equal(iso(flow.rows[3].end), "2026-07-10");
});

import { planner } from "../demo/workspace.mjs";
test("one-to-ones respect working hours, roster, conflicts and cancellation", () => {
  const flow = requests(),
    calendar = planner(flow),
    id = "E-001";
  assert.deepEqual(calendar.slots(id, today), [12, 14, 15, 16]);
  assert.deepEqual(calendar.slots("E-017", 21), []);
  calendar.book(id, 18, 11);
  assert.throws(() => calendar.book("E-002", 18, 11));
  flow.decide(0, "Approved");
  assert.deepEqual(calendar.slots(id, 18), []);
  assert.ok(calendar.events(18).find((e) => e.hour === 11).conflict);
  calendar.remove(18, 11);
  assert.ok(calendar.slots("E-002", 18).includes(11));
});
test("leave may not span an inactive day even when the employee returns", () => {
  assert.throws(() => requests().add("E-017", 20, 3));
});
