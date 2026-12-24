import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const src = (file) =>
  readFileSync(new URL("../public/zuckerzauber/" + file + ".js", import.meta.url), "utf8");
const { RiteDuel } = runInNewContext(src("duel") + "\n" + src("ritual") + "\n;({RiteDuel})");
const noop = () => {};
test("A cancelled touch pauses a hold, a second finger cannot break it, and an actual short tap still costs a life", () => {
  const g = src("game");
  const input = g.slice(g.indexOf("function press(l,"), g.indexOf('byId("pause").onclick'));
  const listeners = g.slice(g.indexOf("window.onpointerup ="), g.indexOf("const keys ="));
  for (const cancel of [true, false]) {
    const d = new RiteDuel({ kind: "day", level: 42, mode: 1, max: 3, hp: 1 }, noop);
    const [first, echo, mask, frost] = d.notes;
    for (const n of [first, echo, mask]) d.press(n.lane, n.time);
    let pauses = 0;
    const window = {};
    const down = new Map();
    const press = runInNewContext(input + listeners + "\npress", {
      down,
      window,
      duel: d,
      view: "fight",
      casting: null,
      time: (stamp) => stamp,
      music: { effect: noop },
      pause() {
        pauses++;
        frost.rebind = true;
        down.clear();
      },
    });
    press(0, 3, frost.time);
    press(0, 4, frost.time + 0.02);
    window.onpointerup({ pointerId: 4, timeStamp: frost.time + 0.04 });
    assert.equal(d.held.get(0), frost);
    assert.equal(d.failed, 0);
    assert.equal(pauses, 0);
    if (cancel) {
      window.onpointercancel({ pointerId: 3, timeStamp: frost.time + 0.06 });
      assert.equal(pauses, 1);
      assert.equal(d.hp, 1);
      press(0, 5, frost.end - d.window - 0.02);
      assert.equal(d.hits, 4);
      assert.equal(d.failed, 0);
    } else {
      window.onpointerup({ pointerId: 3, timeStamp: frost.time + 0.06 });
      assert.equal(pauses, 0);
      assert.equal(d.hp, 0);
      assert.equal(d.failed, 1);
    }
  }
});
