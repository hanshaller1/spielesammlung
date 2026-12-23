import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const src = (file) =>
  readFileSync(new URL("../public/zuckerzauber/" + file + ".js", import.meta.url), "utf8");
test("Each recipe has its own eight-bar melody with contrasting sections", () => {
  const sheets = runInNewContext(src("score") + "\n;phrases.slice(1)");
  assert.equal(new Set(sheets.map((s) => s.join(""))).size, 45);
  for (const sheet of sheets) {
    assert.equal(sheet.length, 8);
    assert(new Set(sheet).size >= 5);
    for (const motif of sheet) assert.match(motif, /^[.123]{16}$/);
  }
});

// Run the game's actual look-ahead scheduler with a controllable audio clock.
function transport() {
  const env = {
    read: () => ({}),
    home() {},
    draw() {},
    requestAnimationFrame() {},
    outputDelay: () => 0,
    performance: { now: () => 0 },
  };
  const code = ["duel", "ritual", "score", "nights"].map(src).join("\n;\n");
  const api = runInNewContext(
    code + "\n;({RiteDuel, Orchestra, pairings, roots, harmony, shadowPhrases, tempo, trialFrame})",
    env,
  );
  function start(plan) {
    const d = (env.duel = new api.RiteDuel(plan, () => {}));
    const m = (env.music = Object.assign(Object.create(api.Orchestra.prototype), {
      index: plan.level + 1,
      c: { currentTime: 0, state: "running" },
      beat: d.beat,
      start: 0,
      step: 0,
      bus: {},
      rite: d,
      chart: d,
      heat: 0,
      fury: 0,
    }));
    function tick(s) {
      const tones = [];
      m.tone = (bus, time, hz, gain, len, voice, a, pan) => tones.push({ time, hz, gain, len, voice, pan });
      const time = m.start + (s * m.beat) / 2;
      m.c.currentTime = time - 0.08;
      m.schedule();
      assert.equal(m.step, s + 1);
      return { tones, time };
    }
    return { d, m, tick };
  }
  return { ...api, start };
}

test("Both voices in all nine pairs switch after the count-in and pan the accompaniment toward the other recipe", () => {
  const { start, pairings, roots, harmony } = transport();
  assert.equal(pairings.length, 9);
  for (const pair of pairings) {
    const { d, tick } = start({ kind: "twins", level: pair[0], pair, mode: 1, bpm: 100 });
    for (let s = 0; s < 80; s++) {
      if (s === 56) d.deal(100, 0);
      const { tones } = tick(s);
      if (s % 4) continue;
      const line = tones.filter((n) => n.gain === 0.11 && n.voice === "bow");
      const lead = s < 24 ? 0 : s < 40 ? 1 : s < 56 ? 0 : 1;
      const k = 1 + pair[lead];
      const chord = harmony[k][Math.floor(s / 16)];
      const bass = roots[k] * 2 ** (chord[0] / 12) * (s % 8 ? 1.5 : 1);
      assert(tones.some((n) => n.gain === 0.19 && Math.abs(n.hz - bass) < 0.0001));
      if (s >= 56) {
        assert.equal(line.length, 0);
        continue;
      }
      assert.equal(line.length, 1);
      const partner = 1 - lead;
      assert.equal(line[0].hz, roots[1 + pair[partner]] * 3, "pitch at step " + s);
      assert.equal(Math.sign(line[0].pan), partner === 1 ? 1 : -1, "pan at step " + s);
    }
  }
});

test("Momo follows the played notes and rests before, during and after eight slow beats", () => {
  const { start, shadowPhrases, tempo, trialFrame } = transport();
  for (const mode of [0, 1, 2])
    for (const dense of [false, true]) {
      const trace = dense ? Array.from({ length: 48 }, (_, i) => [i % 3, 1]) : [];
      const patterns = shadowPhrases({ trace, misses: [1, 0, 0], spells: [] });
      const { d, m, tick } = start({ kind: "shadow", level: 44, life: 500, bpm: 110, mode, patterns });
      const trigger = dense ? 13 : 19;
      for (let s = 0; s < 52; s++) {
        const t = (s / 2 - 0.16) * d.beat;
        m.c.currentTime = m.start + (s / 2 - 0.16) * m.beat;
        d.update(t);
        if (s === trigger) {
          assert(d.cast("110", t));
          tempo(d.beat * 2);
        }
        trialFrame(t);
        const slow = s >= trigger && s < trigger + 16;
        assert.equal(m.beat, slow ? 2 * d.beat : d.beat);
        const note = d.notes.find((n) => !n.state && Math.abs(n.time / d.beat - s / 2) < 0.001);
        const { tones, time } = tick(s);
        const voice = tones.filter((n) => n.voice === "voice" && n.gain === 0.19);
        assert.equal(voice.length, note ? 1 : 0, "Momo at step " + s);
        if (note) {
          assert.equal(voice[0].hz, [130.81, 164.81, 196][note.lane]);
          assert.equal(voice[0].time, time);
          assert.equal(voice[0].len, m.beat * 1.5);
          d.press(note.lane, note.time);
        }
      }
      assert.equal(d.failed, 0);
    }
});
