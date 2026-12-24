import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const src = (file) => readFileSync(new URL("../public/totenglocke/" + file + ".js", import.meta.url), "utf8");
const nights = src("nights");
const { Cathedral, Duel, RiteDuel, sealVoices, strokes, bellKit, bellTracks } = runInNewContext(
  [
    src("duel"),
    src("ritual"),
    src("score"),
    "({ Cathedral, Duel, RiteDuel, sealVoices, strokes, bellKit, bellTracks })",
  ].join("\n;"),
);

// Exercise the scheduler with a moving audio clock, independent of the frame rate.
function schedule(d, speed, end) {
  const tones = [];
  const m = Object.assign(Object.create(Cathedral.prototype), {
    c: { currentTime: 0, state: "running" },
    index: d.level + 1,
    chart: d,
    bus: "pulse",
    backing: "backing",
    beat: d.beat / speed,
    start: 0.09,
    step: 0,
    load() {},
    slice(file, bus, t, offset, length, gain, pan, rate = 1) {
      const sound = file === bellKit ? Object.keys(strokes).find((key) => strokes[key][0] === offset * 4) : file;
      assert(sound);
      assert(gain > 0 && length > 0 && length <= 0.25);
      tones.push({ beat: (t - this.start) / this.beat, bus, sound, offset, length, pan, rate });
    },
  });
  for (; m.c.currentTime < end * m.beat + m.start; m.c.currentTime += 0.053) m.schedule();
  return tones;
}

test("Every guardian has a dry pulse from beat one, independently of the backing", () => {
  for (let level = 0; level < 45; level++) {
    for (const mode of [0, 1, 2]) {
      const d = new Duel(level, mode, [], () => {});
      const tones = schedule(d, 1, 15);
      const drums = tones.filter((t) => ["tom", "drum"].includes(t.sound) && t.bus === "pulse");
      assert.equal(drums.length, 16, "level " + level);
      drums.forEach((t, i) => assert(Math.abs(t.beat - i) < 1e-7));
      const clips = tones.filter((t) => t.bus === "backing");
      assert(clips.length >= 30);
      for (const [step, t] of clips.entries()) {
        assert.equal(t.sound, bellTracks[1 + Math.floor(level / 5)]);
        assert.equal(t.offset, ((step + (level % 5) * 16) % 96) / 4);
        assert(t.length / t.rate <= d.beat / 2 + 1e-6);
      }
    }
  }
});

test("The mass changes recordings at each movement and respects the rest", () => {
  const d = new RiteDuel({ kind: "mass", level: 44, mode: 1 }, () => {});
  const events = schedule(d, 1, 960);
  const clips = events.filter((t) => t.bus === "backing");
  const dry = events.filter((t) => t.bus === "pulse");
  assert.deepEqual([0, 16, 36, 56, 80, 88].map((bar) => clips[bar * 16].sound),
    [2, 5, 3, 8, 4, 9].map((i) => bellTracks[i]));
  assert(dry.some((t) => t.beat === 0 && t.sound === "drum"));
  assert(!dry.some((t) => t.beat >= 640 && t.beat < 704));
  assert.equal(dry.filter((t) => t.sound === "wood").length, d.notes.length);
});

test("The sample bank contains seventeen separate short attacks and each chapter has a file", () => {
  const read = (file) => readFileSync(new URL("../public/totenglocke/" + file, import.meta.url));
  const wav = read(bellKit);
  assert.equal(wav.readUInt32LE(24), 24000);
  const start = wav.indexOf("data") + 8;
  const slots = Object.values(strokes);
  assert.equal(new Set(slots.map(([i]) => i)).size, 17);
  for (const [slot, ms] of slots) {
    assert(ms < 200);
    const pos = start + slot * 12000;
    const pcm = (n) => Math.abs(wav.readInt16LE(pos + n * 2));
    assert(Array.from({ length: 480 }, (_, i) => pcm(i)).some((v) => v > 700));
    for (let i = (ms + 3) * 24; i < 6000; i++) assert(pcm(i) < 10);
  }
  assert.equal(new Set(bellTracks).size, 10);
  for (const file of bellTracks) assert(read(file).length > 200000);
});

test("The music control mutes both paths while the backing slider leaves the pulse intact", () => {
  const levels = {};
  const channel = (name) => ({ gain: { setTargetAtTime: (v) => (levels[name] = v) } });
  const mix = Object.assign(Object.create(Cathedral.prototype), {
    c: { currentTime: 2 },
    direct: channel("pulse"),
    music: channel("backing"),
    fx: channel("fx"),
  });
  mix.volume(0.7, 0.8);
  const { pulse, fx } = levels;
  assert(pulse > 0 && levels.backing > 0 && levels.backing < pulse);
  mix.volume(0.7, 0.8, 0);
  assert.deepEqual(levels, { pulse, backing: 0, fx });
  mix.volume(0, 0.8, 1);
  assert.deepEqual(levels, { pulse: 0, backing: 0, fx });
});

test("Audible markers match displaced attacks, including slow motion, and skip traps", () => {
  for (const speed of [1, 0.5]) {
    const d = new RiteDuel({ kind: "night", level: 0, mode: 1, curses: [1] }, () => {});
    d.notes[1].phantom = true;
    const marks = schedule(d, speed, 12).filter((t) => t.sound === "wood");
    const expected = d.notes.filter((n) => !n.phantom);
    assert.equal(marks.length, expected.length);
    assert(marks.every((mark) => mark.bus === "pulse"));
    assert(expected.some((n) => Math.abs(n.time / d.beat - Math.round(n.time / d.beat)) > 0.01));
    marks.forEach((t, i) => assert(Math.abs(t.beat - expected[i].time / d.beat) < 1e-7));
  }
});

test("Twin music changes sides only after the count-in and eight full beats", () => {
  const d = new RiteDuel({ kind: "twins", level: 0, mode: 1, pair: [0, 9] }, () => {});
  assert.deepEqual([8, 23, 24, 39, 40].map((s) => d.twinSide(s)), [0, 0, 1, 1, 0]);
  const clips = schedule(d, 1, 21).filter((t) => t.bus === "backing");
  for (const [step, t] of clips.entries()) {
    const right = step >= 24 && step < 40;
    assert.equal(t.sound, bellTracks[right ? 2 : 1]);
    assert.equal(t.pan, right ? 0.35 : -0.35);
  }
});

test("Nine audible calls each include one waiting beat and the matching reply pulses", () => {
  const d = new RiteDuel({ kind: "answer", level: 1, mode: 1, seed: 313, bpm: 85 }, () => {});
  const tones = schedule(d, 1, d.calls.at(-1).end / d.beat);
  const voices = tones.filter((t) => sealVoices.includes(t.sound));
  const waits = tones.filter((t) => t.sound === "latch");
  const pulses = tones.filter((t) => t.sound === "wood");
  assert.equal(voices.length, 43);
  assert([...voices, ...waits, ...pulses].every((t) => t.bus === "pulse"));
  assert.equal(waits.length, 9);
  assert.equal(pulses.length, 43);
  assert(!tones.some((t) => t.bus === "backing"));
  let offset = 0;
  for (const [i, c] of d.calls.entries()) {
    const heard = voices.slice(offset, offset + c.song.length);
    const lanes = heard.map((t) => sealVoices.indexOf(t.sound));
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

test("Correct replies play only the matching recorded attack, with no extra weapon tone", () => {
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
      sealVoices,
      duel: d,
      run: d.plan,
      lesson: null,
      music: {
        c: { currentTime: 5 },
        stroke: (sound) => tones.push(sound),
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
    assert.deepEqual(tones.splice(0), [sealVoices[lane]]);
  }
  assert.deepEqual(effects, []);
  emit("wrong", { lane: 0 });
  assert.deepEqual(effects, ["hurt"]);
});
