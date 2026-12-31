import { test as run } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { quellen } from "./spielquellen.mjs";

// Both games share one sound engine, so both have to pass the same checks.
for (const [game, engine] of [["totenglocke", "Cathedral"], ["zuckerzauber", "Orchestra"]]) {
const test = (name, body) => run(game + ": " + name, body);
const src = quellen(game);
const { Music, Duel, RiteDuel, repertoire, menuNotes } = runInNewContext(
  [src("duel"), src("ritual"), src("score"),
    "({ Music: " + engine + ", Duel, RiteDuel, repertoire, menuNotes: " + (game === "totenglocke" ? "titleTune" : "menuTune") + " })"].join("\n;"),
);
const { worlds, modes, scenes, harmony, songbook, instruments, bank, caller, held } = repertoire;
const low = repertoire.drums.low[0], clap = repertoire.drums.clap[0], thaw = game === "totenglocke" ? "glass" : "triangel";
const leads = new Set([...worlds, ...Object.values(modes)].map((s) => s.lead).filter(Boolean));
const cues = (tones) => tones.filter((t) => t.bus === "pulse" && leads.has(t.sound));

// Exercise the scheduler with a moving audio clock, independent of the frame rate.
function schedule(d, speed, end, extra = {}) {
  const tones = [];
  const m = Object.assign(Object.create(Music.prototype), repertoire, {
    c: { currentTime: 0, state: "running" },
    index: d ? d.level + 1 : 0,
    chart: d,
    bus: "pulse",
    backing: "backing",
    beat: d ? d.beat / speed : 0.6,
    start: 0.09,
    step: 0,
    load() {},
    sung: new Set(),
    sample(file, bus, t, clip) {
      if (file === bank) assert(instruments[clip.name] && clip.rate > 0 && Number.isFinite(clip.rate), clip.name);
      assert(clip.volume > 0 && clip.length > 0);
      tones.push({ beat: (t - this.start) / this.beat, bus, sound: clip.name, ...clip });
    },
    ...extra,
  });
  for (; m.c.currentTime < end * m.beat + m.start; m.c.currentTime += 0.053) m.schedule();
  return tones;
}
const songOf = (chart, scene) => {
  const m = Object.assign(Object.create(Music.prototype), repertoire, { chart, scene });
  const s = m.style(4);
  return { lead: s.lead, key: s.key, chords: s.chords.map((c) => c[0]).join(), counter: s.counter.join(), tune: s.tune.join() };
};

test("Every level has the same countable pulse from beat one, independently of the backing", () => {
  for (let level = 0; level < 45; level++)
    for (const mode of [0, 1, 2]) {
      const d = new Duel(level, mode, [], () => {});
      const tones = schedule(d, 1, 15).filter((t) => t.beat < 16 - 1e-7);
      const drums = tones.filter((t) => t.bus === "pulse" && [low, clap].includes(t.sound));
      assert.equal(drums.length, 16, "level " + level);
      drums.forEach((t, i) => {
        assert(Math.abs(t.beat - i) < 1e-7);
        assert.equal(t.sound, i % 2 ? clap : low);
      });
      assert(drums[0].volume > drums[2].volume, "beat one is the heaviest");
      assert(tones.some((t) => t.bus === "backing"));
    }
});

test("Every level has its own song: instrument, key, harmony and counter-melody", () => {
  const songs = Array.from({ length: 45 }, (_, level) => songOf({ level }));
  for (const part of ["chords", "counter", "tune"]) assert.equal(new Set(songs.map((s) => s[part])).size, 45, part);
  for (let w = 0; w < 9; w++) {
    const world = songs.slice(w * 5, w * 5 + 5);
    assert.equal(new Set(world.map((s) => s.key)).size, 5);
    assert.equal(new Set(world.map((s) => s.lead)).size, 1);
  }
  assert.equal(new Set(worlds.map((s) => s.lead)).size, 9);
});

test("Every mode sounds different from the campaign, also against the same opponent", () => {
  for (const level of [0, 7, 22, 44]) {
    const campaign = songOf({ level }), seen = new Set([campaign.counter]);
    for (const kind of ["path", "night", "day", "wax", "answer", "plate", "shadow", "mass"]) {
      const song = songOf({ level, kind });
      assert(!seen.has(song.counter), kind);
      seen.add(song.counter);
    }
    const twins = songOf({ level, kind: "twins", foes: [1, 1], plan: { pair: [level, 9] }, twinSide: () => 0 });
    assert(!seen.has(twins.counter));
  }
  // Consecutive opponents of an endless run change the song within the mode.
  const night = [0, 1, 2, 3].map((level) => songOf({ level, kind: "night" }));
  assert.equal(new Set(night.map((s) => s.counter)).size, 4);
  assert.equal(new Set(night.map((s) => s.lead)).size, 1);
});

test("The title, the modes and all nine worlds have their own menu song", () => {
  const names = ["titel", "modi", ...worlds.map((_, i) => "welt" + i)];
  assert.equal(new Set(names.map((n) => songOf(null, n).tune)).size, 11);
  assert.equal(menuNotes.length, 64);
  for (const scene of names) {
    const tones = schedule(null, 1, 32, { scene });
    const lead = (scenes[scene] || worlds[+scene[4]]).lead;
    assert(tones.filter((t) => t.sound === lead).length > 12, scene);
    assert(tones.every((t) => t.bus === "backing"));
  }
});

test("The mass changes its lead at each movement and only softens the beat for its breather", () => {
  const d = new RiteDuel({ kind: "mass", level: 44, mode: 1 }, () => {});
  const events = schedule(d, 1, 959);
  const lead = cues(events);
  assert.equal(lead.length, d.notes.length);
  const names = [0, 16, 36, 56, 80, 88].map((bar) => lead.find((t) => t.beat >= bar * 8 - 1e-7).sound);
  assert.deepEqual(names, [0, 1, 2, 3, 4, 5].map((i) => worlds[repertoire.concert[i]].lead));
  const drums = events.filter((t) => t.bus === "pulse" && [low, clap].includes(t.sound) && t.beat < 958);
  // One stroke on every beat of the ten minutes, softer in the breather.
  assert.equal(drums.length, 958);
  assert(drums[660].volume < drums[600].volume && drums[704].volume > drums[660].volume);
});

test("Left always sounds lower than the middle and the middle lower than right", () => {
  for (const [name, [, seals]] of Object.entries(harmony)) assert(seals[1] - seals[0] >= 3 && seals[2] - seals[1] >= 3, name);
  const highest = (lane) => Math.max(...Object.values(harmony).map((h) => h[1][lane]));
  const lowest = (lane) => Math.min(...Object.values(harmony).map((h) => h[1][lane]));
  assert(highest(0) < lowest(1) && highest(1) < lowest(2));
  const roads = [...songbook.openings, ...songbook.answers];
  for (const half of [songbook.openings, songbook.answers]) assert.equal(new Set(half).size, 9);
  for (const road of roads) {
    const chords = road.split(" ");
    assert.equal(chords.length, 4);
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
      const tone = tones.find((t) => t.sound === held && Math.abs(t.beat - at) < 1e-7);
      assert(Math.abs((tone.length * speed) / d.beat - (end - at)) < 1e-7);
      assert.equal(tones.some((t) => t.bus === "pulse" && t.sound === thaw && Math.abs(t.beat - end) < 1e-7), ice);
    }
});

test("The instrument table matches the generated file and every note starts at once", () => {
  const wav = readFileSync(new URL("../public/" + game + "/" + bank, import.meta.url));
  const rate = wav.readUInt32LE(24), start = wav.indexOf("data") + 8;
  const level = (s) => Math.abs(wav.readInt16LE(start + Math.round(s * rate) * 2));
  const seconds = (wav.length - start) / 2 / rate;
  assert(wav.length < 3000000);
  for (const [name, zones] of Object.entries(instruments))
    for (const [, at, length, from, to] of zones) {
      assert(at + length <= seconds, name);
      if (from) assert(from > at && to < at + length, name);
      else assert(Array.from({ length: 240 }, (_, i) => level(at + i / rate)).some((v) => v > 2500), name);
    }
  for (const s of [...worlds, ...Object.values(modes), ...Object.values(scenes)])
    for (const name of [s.lead, s.pad, s.counterVoice]) assert(!name || instruments[name], name);
});

test("The music control mutes both paths while the backing slider leaves the pulse intact", () => {
  const levels = {};
  const channel = (name) => ({ gain: { setTargetAtTime: (v) => (levels[name] = v) } });
  const mix = Object.assign(Object.create(Music.prototype), {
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

test("Twin music changes sides only after the count-in and eight full beats", () => {
  const d = new RiteDuel({ kind: "twins", level: 0, mode: 1, pair: [0, 9] }, () => {});
  assert.deepEqual([8, 23, 24, 39, 40].map((s) => d.twinSide(s)), [0, 0, 1, 1, 0]);
  const clips = schedule(d, 1, 21).filter((t) => t.bus === "backing");
  const strings = clips.filter((t) => t.sound === (game === "totenglocke" ? "cello" : "ukulele"));
  assert(strings.some((t) => t.pan > 0) && strings.some((t) => t.pan < 0));
  for (const t of strings) assert.equal(t.pan, t.beat >= 12 - 1e-7 && t.beat < 20 - 1e-7 ? 0.35 : -0.35);
  const lead = cues(schedule(new RiteDuel(d.plan, () => {}), 1, 19));
  for (const t of lead) assert.equal(t.sound, worlds[t.beat >= 12 - 1e-7 ? 1 : 0].lead);
});

test("Nine audible calls each include one waiting beat and the matching reply pulses", () => {
  const d = new RiteDuel({ kind: "answer", level: 1, mode: 1, seed: 313, bpm: 85 }, () => {});
  const all = schedule(d, 1, d.calls.at(-1).end / d.beat);
  const tones = all.filter((t) => t.bus === "pulse");
  const voices = tones.filter((t) => t.sound === caller[0]);
  const waits = tones.filter((t) => t.sound === clap);
  const pulses = tones.filter((t) => t.sound === low);
  assert.equal(voices.length, 43);
  assert([...voices, ...waits, ...pulses].every((t) => t.bus === "pulse"));
  assert.equal(waits.length, 9);
  assert.equal(pulses.length, 43);
  // The song below the calls stays quiet and never uses the voice of the calls.
  const song = all.filter((t) => t.bus === "backing");
  assert(song.length > 40 && !song.some((t) => t.sound === caller[0]));
  let offset = 0;
  for (const [i, c] of d.calls.entries()) {
    const heard = voices.slice(offset, offset + c.song.length);
    const lanes = heard.map((t) => [0, 7, 12].map((n) => caller[1] + n).indexOf(t.midi));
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
}
