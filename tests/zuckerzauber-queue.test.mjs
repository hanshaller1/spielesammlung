import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const src = (file) =>
  readFileSync(new URL("../public/zuckerzauber/" + file + ".js", import.meta.url), "utf8");
const { RiteDuel, dailyOrder } = runInNewContext(
  src("duel") + "\n" + src("ritual") + "\n;({RiteDuel,dailyOrder})",
);
const noop = () => {};
test("Wolkenspirale keeps a valid queued touch or frost release after the next frame", () => {
  const lag = 0.15;
  assert.deepEqual(Array.from(dailyOrder(20261224)), [5, 31, 42, 23, 29]);
  for (const point of ["down", "up", "next"]) {
    const d = new RiteDuel({ kind: "day", level: 42, mode: 1, hp: 1, max: 3 }, noop);
    const [first, echo, mask, frost, counter] = d.notes;
    assert.equal([first, echo, mask, frost, counter].map((n) => n.lane).join(""), "11201");
    assert(frost.ice);
    for (const n of [first, echo, mask]) d.press(n.lane, n.time);
    const touch = (n, action) => {
      const t = (action === "up" ? n.end + 0.04 : n.time) + d.window - 0.05;
      if (point === action) d.update(t + 0.11, lag);
      if (action === "up") d.release(n.lane, t);
      else d.press(n.lane, t);
    };
    touch(frost, "down");
    touch(frost, "up");
    touch(counter, "next");
    assert.equal(d.hp, 1, point);
    assert.equal(d.hits, 5);
    assert.equal(d.failed, 0);
  }
});

test("The display queue does not widen the hit window or forgive missing inputs", () => {
  for (const genuineMiss of [true, false]) {
    const d = new RiteDuel({ kind: "day", level: 42, mode: 1, hp: 1, max: 3 }, noop);
    const deadline = d.notes[0].time + d.window;
    d.update(deadline + 0.05, 0.15);
    assert(!d.done);
    if (genuineMiss) d.update(deadline + 0.16, 0.15);
    else d.press(1, deadline + 0.01);
    assert(d.done && !d.win);
    assert.equal(d.failed, 1);
  }
});

test("The rendering buffer never keeps an expired ingredient on screen", () => {
  const d = new RiteDuel({ kind: "day", level: 42, mode: 1 }, noop);
  const n = d.notes[0],
    t = n.time + d.window + 0.03;
  d.update(t, 0.15);
  assert.equal(n.state, 0);
  assert.equal(d.visibleAt(n, t), false);
  d.press(n.lane, t - 0.11);
  assert.equal(d.hits, 1);
});

test("Frost still expires at the original deadline for late or missing releases", () => {
  for (const missing of [true, false]) {
    const d = new RiteDuel({ kind: "day", level: 42, mode: 1, hp: 1, max: 3 }, noop);
    const first = d.notes.slice(0, 4);
    for (const n of first) d.press(n.lane, n.time);
    const n = first[3];
    const end = n.end + d.window + 0.04;
    d.update(end + 0.06, 0.15);
    assert(!d.done && d.held.has(n.lane));
    assert(!d.visibleAt(n, end + 0.06));
    if (missing) d.update(end + 0.16, 0.15);
    else d.release(n.lane, end + 0.01);
    assert(d.done && !d.win);
    assert.equal(d.failed, 1);
  }
});
