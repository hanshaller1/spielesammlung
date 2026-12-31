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

test("Sternenfall keeps a valid queued touch or frost release after the next frame", () => {
  const lag = 0.15;
  for (const point of ["down", "up", "next"]) {
    const d = new RiteDuel({ kind: "day", level: 42, mode: 1, hp: 1, max: 3 }, noop);
    const [first, echo, mask, frost, counter] = d.notes;
    assert.equal([first, echo, mask, frost, counter].map((n) => n.lane).join(""), "11201");
    assert(frost.ice);
    for (const n of [first, echo, mask]) d.press(n.lane, n.time);
    const touch = (n, action) => {
      const t = (action === "up" ? n.end + 0.04 : n.time) + d.window - 0.05;
      if (point === action) d.update(t + 0.11, lag);
      if (action === "up") d.release(n.lane, t);
      else d.press(n.lane, t);
    };
    touch(frost, "down");
    touch(frost, "up");
    touch(counter, "next");
    assert.equal(d.hp, 1, point);
    assert.equal(d.hits, 5);
    assert.equal(d.failed, 0);
  }
});

test("The display queue does not widen the hit window or forgive missing inputs", () => {
  for (const genuineMiss of [true, false]) {
    const d = new RiteDuel({ kind: "day", level: 42, mode: 1, hp: 1, max: 3 }, noop);
    const deadline = d.notes[0].time + d.window;
    d.update(deadline + 0.05, 0.15);
    assert(!d.done);
    if (genuineMiss) d.update(deadline + 0.16, 0.15);
    else d.press(1, deadline + 0.01);
    assert(d.done && !d.win);
    assert.equal(d.failed, 1);
  }
});

test("The Goldkäfer never announces or displays a temporary heal in the daily challenge", () => {
  const events = [];
  const d = new RiteDuel({ kind: "day", level: 31, mode: 1, hp: 1, max: 3 }, (type) => {
    events.push(type);
    assert.equal(d.hp, 1, type);
  });
  for (let i = 0; i < 3; i++) d.hit({ ...noteAt(0, i), sun: true }, true);
  assert(!events.includes("heal"));
});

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
      down, window, duel: d, view: "fight", casting: null,
      time: (stamp) => stamp, music: { effect: noop },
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

test("Lifting the finger of an earlier tap cannot break a hold started by another finger", () => {
  const g = src("game");
  const input = g.slice(g.indexOf("function press(l,"), g.indexOf('byId("pause").onclick'));
  const d = new Duel(0, 1, [], noop);
  d.notes = [noteAt(0, 3), { ...noteAt(0, 3.7, { hold: true }), end: 4.5 }];
  const { press, release } = runInNewContext(input + "\n({press,release})", {
    down: new Map(), duel: d, view: "fight", casting: null, time: (stamp) => stamp, music: { effect: noop },
  });
  press(0, 1, 3);
  press(0, 2, 3.7);
  release(1, 3.8);
  assert.equal(d.failed, 0);
  release(2, 4.5);
  assert.equal(d.hits, 2);
  assert.equal(d.failed, 0);
});
