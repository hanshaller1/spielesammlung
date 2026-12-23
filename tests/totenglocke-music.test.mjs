import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const src = (file) => readFileSync(new URL("../public/totenglocke/" + file + ".js", import.meta.url), "utf8");
const nights = src("nights");
const { Cathedral, RiteDuel, roots } = runInNewContext(
  [
    src("duel"),
    src("ritual"),
    src("score"),
    nights.slice(nights.indexOf("function heart("), nights.indexOf("function trialFrame(")),
    "({ Cathedral, RiteDuel, roots })",
  ].join("\n;"),
);

// Exercise the scheduler with a moving audio clock, independent of the frame rate.
function schedule(d, speed, end) {
  const tones = [];
  const m = Object.assign(Object.create(Cathedral.prototype), {
    c: { currentTime: 0, state: "running" },
    index: d.level + 1,
    chart: d,
    rite: d,
    beat: d.beat / speed,
    start: 0.09,
    step: 0,
    toll() {},
    tone(bus, t, hz, gain, duration, type) {
      tones.push({ beat: (t - this.start) / this.beat, hz, gain, type });
    },
  });
  for (; m.c.currentTime < end * m.beat + m.start; m.c.currentTime += 0.053) m.schedule();
  return tones;
}

test("Audible markers match displaced attacks, including slow motion, and skip traps", () => {
  for (const speed of [1, 0.5]) {
    const d = new RiteDuel({ kind: "night", level: 0, mode: 1, curses: [1] }, () => {});
    d.notes[1].phantom = true;
    const marks = schedule(d, speed, 12).filter((t) => t.hz === 1180);
    const expected = d.notes.filter((n) => !n.phantom);
    assert.equal(marks.length, expected.length);
    assert(expected.some((n) => Math.abs(n.time / d.beat - Math.round(n.time / d.beat)) > 0.01));
    marks.forEach((t, i) => assert(Math.abs(t.beat - expected[i].time / d.beat) < 1e-7));
  }
});

test("Twin music changes sides only after the count-in and eight full beats", () => {
  const d = new RiteDuel({ kind: "twins", level: 0, mode: 1, pair: [0, 9] }, () => {});
  assert.deepEqual([8, 23, 24, 39, 40].map((s) => d.twinSide(s)), [0, 0, 1, 1, 0]);
  const echoes = schedule(d, 1, 21).filter((t) => t.type === "bow" && t.gain === 0.11);
  assert.equal(echoes.length, 11);
  for (const t of echoes) {
    const beat = Math.round(t.beat);
    assert.equal(t.hz, roots[beat >= 12 && beat < 20 ? 1 : 10] * 3);
  }
});

test("Nine audible calls each include one waiting beat and the matching reply pulses", () => {
  const d = new RiteDuel({ kind: "answer", level: 1, mode: 1, seed: 313, bpm: 85 }, () => {});
  const tones = schedule(d, 1, d.calls.at(-1).end / d.beat);
  const voices = tones.filter((t) => t.type === "voice");
  const waits = tones.filter((t) => t.hz === 430);
  const pulses = tones.filter((t) => t.hz === 1120);
  assert.equal(voices.length, 43);
  assert.equal(waits.length, 9);
  assert.equal(pulses.length, 43);
  assert(!tones.some((t) => t.hz === 1180));
  let offset = 0;
  for (const [i, c] of d.calls.entries()) {
    const heard = voices.slice(offset, offset + c.song.length);
    const lanes = heard.map((t) => [293.66, 349.23, 440].indexOf(t.hz));
    const reply = i < 3 ? lanes : i < 6 ? lanes.map((lane) => 2 - lane) : lanes.reverse();
    assert(Math.abs(waits[i].beat - heard.at(-1).beat - 1) < 1e-7);
    for (const [j, lane] of reply.entries()) {
      const n = d.notes[offset + j];
      assert.equal(n.lane, lane);
      assert(Math.abs(pulses[offset + j].beat - waits[i].beat - 1 - j) < 1e-7);
      assert(Math.abs(pulses[offset + j].beat - n.time / d.beat) < 1e-7);
    }
    offset += reply.length;
  }
});

test("Correct replies play only the sung pitch and its octave, with no extra weapon tone", () => {
  const g = src("game"),
    d = new RiteDuel({ kind: "answer", level: 1, mode: 1, seed: 313, bpm: 85 }, () => {});
  const tones = [], effects = [];
  const noop = () => {};
  const emit = runInNewContext(
    [
      nights.slice(nights.indexOf("function specialEvent("), nights.indexOf("function scoreRite(")),
      g.slice(g.indexOf("function event("), g.indexOf("function rank(")),
      "event",
    ].join("\n;"),
    {
      duel: d,
      run: d.plan,
      lesson: null,
      music: {
        c: { currentTime: 5 },
        tone: (bus, t, hz) => tones.push(hz),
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
    const hz = [293.66, 349.23, 440][lane];
    emit(type, { lane });
    assert.deepEqual(tones.splice(0), [hz, hz * 2]);
  }
  assert.deepEqual(effects, []);
  emit("wrong", { lane: 0 });
  assert.deepEqual(effects, ["hurt"]);
});
