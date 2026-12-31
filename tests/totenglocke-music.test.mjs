import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { quellen } from "./spielquellen.mjs";

const src = quellen("totenglocke");
const nights = src("nights");
const { RiteDuel, strokes, bellEffects, bellKit } = runInNewContext(
  [src("duel"), src("ritual"), src("score"), "({ RiteDuel, strokes, bellEffects, bellKit })"].join("\n;"),
);

test("The effect bank contains only short attacks that are in use", () => {
  const read = (file) => readFileSync(new URL("../public/totenglocke/" + file, import.meta.url));
  const wav = read(bellKit);
  assert.equal(wav.readUInt32LE(24), 24000);
  const start = wav.indexOf("data") + 8;
  const slots = Object.values(strokes);
  assert.equal(new Set(slots.map(([i]) => i)).size, slots.length);
  assert.equal(wav.length - start, slots.length * 12000);
  const used = new Set(["glass", ...Object.values(bellEffects).map(([name]) => name)]);
  assert.deepEqual(Object.keys(strokes).filter((name) => !used.has(name)), []);
  for (const [slot, ms] of slots) {
    assert(ms < 200);
    const pos = start + slot * 12000;
    const pcm = (n) => Math.abs(wav.readInt16LE(pos + n * 2));
    assert(Array.from({ length: 480 }, (_, i) => pcm(i)).some((v) => v > 700));
    for (let i = (ms + 3) * 24; i < 6000; i++) assert(pcm(i) < 10);
  }
});

test("Correct replies play only the matching note, with no extra weapon tone", () => {
  const g = src("game"),
    d = new RiteDuel({ kind: "answer", level: 1, mode: 1, seed: 313, bpm: 85 }, () => {});
  const tones = [], effects = [];
  const noop = () => {};
  const emit = runInNewContext(
    [
      nights.slice(nights.indexOf("function specialEvent("), nights.indexOf("function trialFrame(")),
      g.slice(g.indexOf("function event("), g.indexOf("function rank(")),
      "event",
    ].join("\n;"),
    {
      duel: d,
      run: d.plan,
      lesson: null,
      music: {
        c: { currentTime: 5 },
        voice: (lane) => tones.push("voice" + lane),
        lead: (lane) => tones.push("lead" + lane),
        effect: (name) => effects.push(name),
      },
      recordRhythm: noop,
      finishFlight: noop,
      time: noop,
      impact: noop,
      refresh: noop,
    },
  );
  for (const [lane, type] of ["hit", "perfect", "bell"].entries()) {
    emit(type, { lane });
    assert.deepEqual(tones.splice(0), ["voice" + lane]);
  }
  assert.deepEqual(effects, []);
  emit("wrong", { lane: 0 });
  assert.deepEqual(effects, ["hurt"]);
});
