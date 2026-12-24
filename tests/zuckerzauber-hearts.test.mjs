import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const src = (file) =>
  readFileSync(new URL("../public/zuckerzauber/" + file + ".js", import.meta.url), "utf8");
const { RiteDuel, dailyOrder, noteAt } = runInNewContext(
  src("duel") + "\n" + src("ritual") + "\n;({RiteDuel,dailyOrder,noteAt})",
);
test("Sonnenring never displays or announces a heal when recovery is disabled", () => {
  for (const kind of ["day", "night", "normal"]) {
    const events = [];
    const d = new RiteDuel(
      {
        kind: kind === "normal" ? "night" : kind,
        level: dailyOrder(20261224)[1],
        mode: 1,
        hp: 1,
        max: 3,
        curses: kind === "night" ? [3] : [],
      },
      (type) => events.push([type, d.hp]),
    );
    for (let i = 0; i < 3; i++) d.hit(noteAt(0, i, { sun: true }), true);
    const healed = kind === "normal";
    assert.equal(d.hp, healed ? 2 : 1);
    assert.equal(events.filter(([type]) => type === "heal").length, Number(healed));
    assert.equal(events.at(-1)[1], d.hp);
    if (!healed) assert(events.every(([, hp]) => hp === 1));
    assert.equal(d.suns, 0);
  }
});
test("A charged bonus cannot bypass a healing restriction", () => {
  const events = [];
  const d = new RiteDuel({ kind: "night", level: 31, mode: 1, hp: 1, max: 3, items: [4], curses: [3] }, () =>
    events.push(d.hp),
  );
  d.charge = d.cap - 1;
  d.hit(noteAt(0, 0), true);
  assert.equal(d.hp, 1);
  assert.deepEqual(events, [1]);
});
