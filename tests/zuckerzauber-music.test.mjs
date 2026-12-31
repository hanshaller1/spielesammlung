import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const src = (file) => readFileSync(new URL("../public/zuckerzauber/" + file + ".js", import.meta.url), "utf8");
const nights = src("nights");
const { Orchestra, Duel, RiteDuel, styles, harmony, instruments, bakery } = runInNewContext(
  [
    src("duel"),
    src("ritual"),
    src("score"),
    "({ Orchestra, Duel, RiteDuel, styles, harmony, instruments, bakery })",
  ].join("\n;"),
);

const leads = new Set(styles.map((s) => s.lead));
const cues = (tones) => tones.filter((t) => t.bus === "pulse" && leads.has(t.sound));

// Exercise the scheduler with a moving audio clock, independent of the frame rate.
function schedule(d, speed, end) {
  const tones = [];
  const m = Object.assign(Object.create(Orchestra.prototype), {
    c: { currentTime: 0, state: "running" },
    index: d.level + 1,
    chart: d,
    bus: "pulse",
    backing: "backing",
    beat: d.beat / speed,
    start: 0.09,
    step: 0,
    load() {},
    sung: new Set(),
    sample(file, bus, t, clip) {
      assert.equal(file, bakery);
      assert(instruments[clip.name], clip.name);
      assert(clip.volume > 0 && clip.length > 0 && clip.rate !== 0);
      tones.push({ beat: (t - this.start) / this.beat, bus, sound: clip.name, ...clip });
    },
  });
  for (; m.c.currentTime < end * m.beat + m.start; m.c.currentTime += 0.053) m.schedule();
  return tones;
}

test("Every recipe has the same countable pulse from beat one, independently of the backing", () => {
  for (let level = 0; level < 45; level++)
    for (const mode of [0, 1, 2]) {
      const d = new Duel(level, mode, [], () => {});
      const tones = schedule(d, 1, 15).filter((t) => t.beat < 16 - 1e-7);
      const drums = tones.filter((t) => t.bus === "pulse" && ["bumm", "klatsch"].includes(t.sound));
      assert.equal(drums.length, 16, "level " + level);
      drums.forEach((t, i) => {
        assert(Math.abs(t.beat - i) < 1e-7);
        assert.equal(t.sound, i % 2 ? "klatsch" : "bumm");
      });
      assert(drums[0].volume > drums[2].volume, "beat one is the heaviest");
      assert(tones.some((t) => t.bus === "backing"));
    }
});

test("The concert changes its lead at each movement and counts back in after the rest", () => {
  const d = new RiteDuel({ kind: "mass", level: 44, mode: 1 }, () => {});
  const events = schedule(d, 1, 959);
  const lead = cues(events);
  assert.equal(lead.length, d.notes.length);
  const names = [0, 16, 36, 56, 88].map((bar) => lead.find((t) => t.beat >= bar * 8 - 1e-7).sound);
  assert.deepEqual(names, [4, 5, 2, 8, 9].map((i) => styles[i].lead));
  const dry = events.filter((t) => t.bus === "pulse");
  assert(!dry.some((t) => t.beat >= 640 - 1e-7 && t.beat < 700 - 1e-7));
  assert.equal(dry.filter((t) => t.beat >= 700 - 1e-7 && t.beat < 704 - 1e-7 && ["bumm", "klatsch"].includes(t.sound)).length, 4);
});

test("Left always sounds lower than the middle and the middle lower than right", () => {
  for (const [name, [, seals]] of Object.entries(harmony)) assert(seals[1] - seals[0] >= 3 && seals[2] - seals[1] >= 3, name);
  const highest = (lane) => Math.max(...Object.values(harmony).map((h) => h[1][lane]));
  const lowest = (lane) => Math.min(...Object.values(harmony).map((h) => h[1][lane]));
  assert(highest(0) < lowest(1) && highest(1) < lowest(2));
  for (const s of styles)
    for (const road of s.roads) {
      const chords = road.split(" ");
      assert.equal(chords.length, 8);
      assert(chords.every((c) => harmony[c]));
    }
});

test("Holds sound for their exact length and frost marks its release", () => {
  for (const [level, ice] of [[1, false], [15, true]])
    for (const speed of [1, 0.5]) {
      const d = new Duel(level, 1, [], () => {});
      const tones = schedule(d, speed, 11);
      const n = d.notes.find((n) => n.hold && !!n.ice === ice);
      const at = n.time / d.beat, end = n.end / d.beat;
      const held = tones.find((t) => t.sound === "floete" && Math.abs(t.beat - at) < 1e-7);
      assert(Math.abs((held.length * speed) / d.beat - (end - at)) < 1e-7);
      assert.equal(tones.some((t) => t.sound === "triangel" && t.bus === "pulse" && Math.abs(t.beat - end) < 1e-7), ice);
    }
});

test("The instrument table matches the generated file and every note starts at once", () => {
  const wav = readFileSync(new URL("../public/zuckerzauber/" + bakery, import.meta.url));
  const rate = wav.readUInt32LE(24), start = wav.indexOf("data") + 8;
  const level = (s) => Math.abs(wav.readInt16LE(start + Math.round(s * rate) * 2));
  const seconds = (wav.length - start) / 2 / rate;
  assert(wav.length < 2000000);
  for (const [name, zones] of Object.entries(instruments))
    for (const [, at, length, from, to] of zones) {
      assert(at + length <= seconds, name);
      if (from) assert(from > at && to < at + length, name);
      else assert(Array.from({ length: 240 }, (_, i) => level(at + i / rate)).some((v) => v > 2500), name);
    }
  for (const s of styles) assert(instruments[s.lead]);
});

test("The music control mutes both paths while the backing slider leaves the pulse intact", () => {
  const levels = {};
  const channel = (name) => ({ gain: { setTargetAtTime: (v) => (levels[name] = v) } });
  const mix = Object.assign(Object.create(Orchestra.prototype), {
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
    // A counter adds its octave at the same moment, so count moments.
    const marks = cues(schedule(d, speed, 12)).filter((t, i, all) => !i || t.beat - all[i - 1].beat > 1e-7);
    const expected = d.notes.filter((n) => !n.phantom);
    assert.equal(marks.length, expected.length);
    assert(marks.every((mark) => mark.bus === "pulse"));
    assert(expected.some((n) => Math.abs(n.time / d.beat - Math.round(n.time / d.beat)) > 0.01));
    marks.forEach((t, i) => assert(Math.abs(t.beat - expected[i].time / d.beat) < 1e-7));
  }
});

test("Double baking changes sides only after the count-in and eight full beats", () => {
  const d = new RiteDuel({ kind: "twins", level: 0, mode: 1, pair: [0, 9] }, () => {});
  assert.deepEqual([8, 23, 24, 39, 40].map((s) => d.twinSide(s)), [0, 0, 1, 1, 0]);
  const clips = schedule(d, 1, 21).filter((t) => t.bus === "backing");
  const strings = clips.filter((t) => t.sound === "ukulele");
  assert(strings.some((t) => t.pan > 0) && strings.some((t) => t.pan < 0));
  for (const t of strings) assert.equal(t.pan, t.beat >= 12 - 1e-7 && t.beat < 20 - 1e-7 ? 0.35 : -0.35);
  const lead = cues(schedule(new RiteDuel(d.plan, () => {}), 1, 19));
  for (const t of lead) assert.equal(t.sound, styles[t.beat >= 12 - 1e-7 ? 2 : 1].lead);
});

test("Nine audible calls each include one waiting beat and the matching reply pulses", () => {
  const d = new RiteDuel({ kind: "answer", level: 1, mode: 1, seed: 313, bpm: 85 }, () => {});
  const tones = schedule(d, 1, d.calls.at(-1).end / d.beat);
  const voices = tones.filter((t) => t.sound === "marimba");
  const waits = tones.filter((t) => t.sound === "klatsch");
  const pulses = tones.filter((t) => t.sound === "bumm");
  assert.equal(voices.length, 43);
  assert([...voices, ...waits, ...pulses].every((t) => t.bus === "pulse"));
  assert.equal(waits.length, 9);
  assert.equal(pulses.length, 43);
  assert(!tones.some((t) => t.bus === "backing"));
  let offset = 0;
  for (const [i, c] of d.calls.entries()) {
    const heard = voices.slice(offset, offset + c.song.length);
    const lanes = heard.map((t) => [67, 74, 79].indexOf(t.midi));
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
  const m = Object.assign(Object.create(Orchestra.prototype), {
    c: { currentTime: 5 }, start: 0, beat: 0.6, chart: d, note: () => tones.push("note"), tone() {},
  });
  for (const type of ["hit", "perfect", "bell", "hold", "riposte", "sun", "cut"]) m.effect(type, 1);
  assert.deepEqual(tones, []);
  m.chart = { level: 4 };
  m.effect("perfect", 1);
  assert(tones.length > 0);
});
