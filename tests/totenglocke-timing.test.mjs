import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const src = (file) => readFileSync(new URL("../public/totenglocke/" + file + ".js", import.meta.url), "utf8");
const { Duel, RiteDuel, drawBag, noteAt } = runInNewContext(
  src("duel") + "\n" + src("ritual") + "\n;({Duel,RiteDuel,drawBag,noteAt})",
);
const noop = () => {};
test("Taps before the window cannot consume an approaching blade or a phantom", () => {
  for (const mode of [0, 1, 2])
    for (const phantom of [false, true]) {
      const d = new Duel(0, mode, [], noop),
        n = d.notes[0];
      n.phantom = phantom;
      d.press(n.lane, n.time - d.window - 0.02);
      assert.equal(n.state, 0);
      assert.equal(d.failed, 0);
      if (!phantom) {
        d.press(n.lane, n.time);
        assert.equal(d.hits, 1);
      }
    }
});
test("A single late tap cannot cost a second heart by consuming the next beat", () => {
  const d = new Duel(0, 1, [], noop);
  d.notes = [noteAt(1, 2), noteAt(0, 2.4)];
  d.press(1, 2.21);
  assert.equal(d.failed, 1);
  d.press(0, 2.4);
  assert.equal(d.hits, 1);
});
test("A closer note on the tapped lane wins over a lingering sun or a previous beat", () => {
  for (const opt of [{ sun: true }, { phantom: true }, {}]) {
    const d = new Duel(0, 0, [1], noop);
    const first = noteAt(1, 2, opt),
      next = noteAt(2, 2.23);
    d.notes = [first, next];
    d.press(2, 2.21);
    d.update(2.6);
    assert.equal(d.hits, 1);
    assert.equal(d.failed, opt.sun || opt.phantom ? 0 : 1);
    assert.equal(next.state, 2);
  }
});
test("Completing one twin preserves incoming notes and routes later phrases to the other guardian", () => {
  const d = new RiteDuel({ kind: "twins", mode: 1, level: 0, pair: [0, 9] }, noop);
  d.foes[0] = 1;
  const [first, next] = d.notes;
  d.press(first.lane, first.time);
  assert.equal(d.foes[0], 0);
  assert.equal(next.state, 0);
  d.press(next.lane, next.time);
  assert.equal(d.hits, 2);
  assert.equal(d.foes[1], 61);
  d.next();
  d.next();
  assert.equal(d.notes.at(-1).source, 1);
});
test("Candle survives successive clean rounds of good, non-perfect taps even when bonus suns are skipped", () => {
  let wax = 1,
    combo = 0;
  for (let wins = 0; wins < 46; wins++) {
    const d = new RiteDuel(
      {
        kind: "wax",
        level: drawBag(313 + Math.floor(wins / 45), 45)[wins % 45],
        mode: 0,
        seed: 313,
        wins,
        life: Math.min(90, 34 + wins * 3),
        bpm: Math.min(152, 92 + 2.6 * wins),
        wax,
      },
      noop,
    );
    d.combo = combo;
    for (let i = 0; i < 800 && !d.done; i++) {
      const n = d.notes.find((n) => !n.state && !n.phantom && !n.sun);
      if (!n) {
        d.next();
        continue;
      }
      d.press(n.lane, n.time + 0.135);
      if (n.hold && !d.done) d.release(n.lane, n.end + 0.135);
    }
    assert.equal(d.failed, 0);
    assert.equal(d.perfect, 0);
    assert.equal(d.win, true, "round " + (wins + 1));
    wax = d.wax;
    combo = d.combo;
  }
});
test("Answer display, scheduled call and response notes share each beat and rule", () => {
  for (let mode = 0; mode < 3; mode++)
    for (const seed of [0, 7, 111, 2057]) {
      const d = new RiteDuel({ kind: "answer", level: 1, seed, mode, bpm: 85 }, noop);
      for (const [i, c] of d.calls.entries()) {
        const b = d.beat;
        assert.equal(d.answerAt(c.play - b).phase, "ready");
        assert.equal(d.answerAt(c.play).phase, "reply");
        const heard = Array.from(c.song, (_, j) => d.answerAt(c.start + b * j).lane);
        const expected = i < 3 ? heard : i < 6 ? heard.map((l) => 2 - l) : heard.reverse();
        for (let j = 0; j < expected.length; j++) {
          const t = c.play + j * b;
          assert.equal(d.answerAt(t).slot, j);
          d.press(expected[j], t + (j % 2 ? 0.054 : -0.06));
        }
      }
      assert.equal(d.hits, 43);
      assert.equal(d.failed, 0);
      assert(d.win);
    }
});

test("Audio position uses event time, output delay and the slow spell exactly once", () => {
  const g = src("game"),
    c = { currentTime: 10, getOutputTimestamp: () => ({ contextTime: 9.9, performanceTime: 980 }) };
  const scope = {
    prefs: { offset: 0 },
    music: { c, start: 8, bus: {}, beat: 1 },
    duel: { beat: 0.5 },
    performance: { now: () => 1000 },
    casting: null,
  };
  const read = runInNewContext(
    g.slice(g.indexOf("function outputDelay"), g.indexOf("function audio()")) + "\n;time",
    scope,
  );
  assert(Math.abs(read(960) - 0.94) < 1e-6);
  assert(Math.abs(read() - 0.96) < 1e-6);
  scope.prefs.offset = 120;
  assert(Math.abs(read(960) - 0.92) < 1e-6);
  scope.prefs.offset = 0;
  scope.music.bus = {};
  delete c.getOutputTimestamp;
  c.outputLatency = 0.05;
  assert(Math.abs(read(960) - 0.955) < 1e-6);
  scope.casting = { t: 4 };
  assert.equal(read(960), 4);
});

test("All guardians tolerate early and late taps across three speeds, including high-tempo trials", () => {
  for (let level = 0; level < 45; level++)
    for (let mode = 0; mode < 3; mode++)
      for (const type of ["story", "wax", "night", "day"])
        for (const delay of [-0.09, 0, 0.09]) {
          const d =
            type === "story"
              ? new Duel(level, mode, [], noop)
              : new RiteDuel({ kind: type, level, mode, wins: 24, life: 90, bpm: 152 }, noop);
          for (let i = 0; !d.done && i < 500; i++) {
            const n = d.notes.find((n) => !n.state && !n.phantom && !n.sun);
            if (!n) {
              d.next();
              continue;
            }
            const t = n.time + delay;
            d.update(t - 0.016);
            d.press(n.lane, t);
            if (n.hold && !d.done) d.release(n.lane, n.end + delay);
          }
          const id = [level, mode, type, delay].join("/");
          assert.equal(d.failed, 0, id);
          assert.equal(d.win, true, id);
        }
});
