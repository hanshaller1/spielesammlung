import { test } from "node:test";
import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { quellen } from "./spielquellen.mjs";

const src = quellen("zuckerzauber");
const nights = src("nights");
const { Orchestra, RiteDuel, repertoire } = runInNewContext(
  [src("duel"), src("ritual"), src("score"), "({ Orchestra, RiteDuel, repertoire })"].join("\n;"),
);

test("Correct replies sing only the matching note, and effects stay silent in concerts", () => {
  const tones = [];
  const special = nights.slice(nights.indexOf("function specialEvent("), nights.indexOf("function trialFrame("));
  const d = new RiteDuel({ kind: "answer", level: 1, mode: 1, seed: 313, bpm: 85 }, () => {});
  const emit = runInNewContext(special + "\nspecialEvent", {
    duel: d, run: d.plan, prefs: {}, impact() {},
    music: { c: { currentTime: 5 }, voice: (lane) => tones.push("voice" + lane), lead: (lane) => tones.push("lead" + lane) },
  });
  for (const [lane, type] of ["hit", "perfect", "bell"].entries()) {
    emit(type, { lane });
    assert.deepEqual(tones.splice(0), ["voice" + lane]);
  }
  const m = Object.assign(Object.create(Orchestra.prototype), repertoire, {
    c: { currentTime: 5 }, start: 0, beat: 0.6, chart: d, note: () => tones.push("note"), tone() {},
  });
  for (const type of ["hit", "perfect", "bell", "hold", "riposte", "sun", "cut"]) m.effect(type, 1);
  assert.deepEqual(tones, []);
  m.chart = { level: 4 };
  m.effect("perfect", 1);
  assert(tones.length > 0);
});
