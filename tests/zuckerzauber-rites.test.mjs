import { test } from "node:test";
import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { quellen } from "./spielquellen.mjs";
const {
  noteAt,
  RiteDuel,
  dayStamp,
  dailyOrder,
  itinerary,
  arms,
  hexes,
  runGift,
  healRun,
  freshRun,
  chants,
  pairings,
  answers,
  shadowPhrases,
  keepers,
  massScore,
  offerList,
} = runInNewContext(
  ["duel", "ritual"]
    .map(quellen("zuckerzauber"))
    .join("\n;") +
    "\n;({noteAt,RiteDuel,dayStamp,dailyOrder,itinerary,arms,hexes,runGift,healRun,freshRun,chants,pairings,answers,shadowPhrases,keepers,massScore,offerList})",
);
const make = (kind, plan = {}) => new RiteDuel({ level: 0, seed: 77, mode: 1, kind, ...plan }, () => {});
function play(d) {
  for (let i = 0; i < 2000 && !d.done; i++) {
    const n = d.notes.find((n) => n.state === 0);
    if (!n) {
      if (d.kind === "mass") {
        d.update(600);
        break;
      }
      d.next();
      continue;
    }
    if (n.phantom) d.update(n.time + 0.121);
    else {
      d.press(n.lane, n.time);
      if (n.hold && !d.done) d.release(n.lane, n.end);
    }
  }
  assert.ok(d.done && d.win, d.kind + " " + d.level);
  assert.equal(d.failed, 0, d.kind + " " + d.level);
  return d;
}
test("Dated trials use five distinct worlds, a fixed order and no recovery", () => {
  const date = dayStamp(new Date(2026, 11, 22)),
    ids = dailyOrder(date);
  assert.equal(date, 20261222);
  assert.deepEqual(ids, dailyOrder(date));
  assert.notDeepEqual(ids, dailyOrder(date + 1));
  assert.equal(new Set(ids.map((i) => Math.floor(i / 5))).size, 5);
  for (const level of ids) {
    const d = make("day", { level, max: 3, hp: 1 });
    d.mend(2);
    play(d);
    assert.equal(d.hp, 1);
  }
});
test("27 forks lead to 18 duels, nine stations and the final guardian", () => {
  for (let seed = 1; seed < 95; seed++) {
    const r = itinerary(seed);
    assert.deepEqual(r, itinerary(seed));
    assert.equal(r.length, 27);
    assert.equal(r.filter((row) => row[0].enemy != null).length, 18);
    assert.equal(r.at(-1)[0].enemy, 44);
    assert.equal(new Set(r.filter((row) => row[0].stop != null).map((row) => row[0].stop)).size, 9);
  }
  const r = freshRun(10, 1, 1);
  runGift(r, 0);
  assert.equal(r.hp, 8);
  runGift(r, 0, true);
  assert.equal(r.hp, 2);
  r.hp = 1;
  runGift(r, 3, true);
  healRun(r, 3);
  assert.equal(r.hp, 1);
  assert(!offerList(r, true).some((i) => [0, 3].includes(i)));
});
test("All guardian patterns, mixtures and pairs are beatable with precise inputs", () => {
  for (const [level, b] of keepers.entries()) {
    const before = JSON.stringify(b);
    play(make("path", { level, life: b.life * 1.35 }));
    play(make("night", { level, wins: 16, bpm: 142, mode: 2, curses: [1, 2], life: 175 }));
    assert.equal(JSON.stringify(b), before);
  }
  for (const pair of pairings) {
    const d = play(make("twins", { pair }));
    assert.equal(d.foes[0] + d.foes[1], 0);
  }
});
test("Three armour parts block the heart independently", () => {
  const d = make("plate");
  d.deal(40, 0);
  d.deal(40, 0);
  assert.equal(d.enemy, 42);
  assert.equal(d.shell[0], 0);
  assert.equal(d.shell[1], 12);
  play(d);
  assert(!d.shell.some(Boolean));
});
test("Chants spend one full charge, refuse bad melodies, affect combat", () => {
  for (const [i, [sequence]] of chants.entries()) {
    const d = make("night", { hp: 2, max: 6 });
    assert(!d.cast(sequence, 0));
    d.energy = d.need;
    assert(!d.cast("222", 0));
    assert(d.cast(sequence, d.beat * 4));
    assert(!d.ready);
    assert.equal(d.energy, 0);
    if (i === 0) assert.equal(d.enemy, 46);
    if (i === 1) assert.equal(d.hp, 4);
    if (i === 2) assert(Math.abs(d.slowUntil / d.beat - 12) < 0.001);
    if (i === 3) assert.equal(d.notes[0].state, 2);
    if (i === 4) {
      d.update(d.beat * 4);
      assert.equal(d.ward, 3);
      assert.equal(d.enemy, 60);
    }
  }
});
test("Nine responses progress through imitation, mirroring and reversal", () => {
  const calls = answers(86, 0.65);
  assert.equal(calls.length, 9);
  assert.equal(calls[0].song.length, 3);
  assert.equal(calls[8].song.length, 7);
  for (const c of calls)
    assert.deepEqual(
      c.answer,
      c.rule === 1 ? c.song.map((l) => 2 - l) : c.rule === 2 ? c.song.slice().reverse() : c.song,
    );
  assert.equal(play(make("answer")).hits, 43);
});
test("Mass lasts exactly ten minutes even with no input, and supports a flawless score", () => {
  const d = make("mass");
  d.update(599.99);
  assert(!d.done);
  assert(d.failed > 400);
  d.update(600);
  assert(d.win);
  const played = play(make("mass"));
  assert.equal(played.hits, massScore(0.625).length);
  assert.equal(played.best, played.hits);
});
test("Wax falls with time, increases on a perfect strike and runs out", () => {
  const d = make("wax", { wax: 0.45 });
  d.update(2);
  assert(d.wax < 0.45);
  const n = d.notes[0],
    wax = d.wax;
  d.press(n.lane, n.time);
  assert(d.wax > wax);
  d.update(200);
  assert(d.done && !d.win);
});
test("All seven weapons can fight, five curses include a single resurrection", () => {
  assert.equal(arms.length, 7);
  assert.equal(hexes.length, 5);
  for (let weapon = 0; weapon < 7; weapon++)
    play(make("path", { weapon, curses: [0, 1, 2, 3, 4], hp: 2, max: 2 }));
  const d = make("night", { curses: [3], hp: 1 });
  d.miss(d.notes[0], "late");
  assert(d.plan.spent);
  assert.equal(d.hp, 3);
  d.hp = 1;
  d.miss(d.notes[1], "late");
  assert(d.done && !d.win);
});
test("Brother uses player intervals, vulnerable lane and recent spells", () => {
  const profile = {
    trace: [
      [2, 1],
      [0, 2],
      [1, 1],
    ],
    misses: [4, 8, 2],
    spells: ["012"],
  };
  const patterns = shadowPhrases(profile);
  assert(patterns.some((s) => s.startsWith("20-1") && s[14] === "B"));
  assert(patterns.some((s) => s.startsWith("0-1-2-")));
  play(make("shadow", { patterns, life: 128 }));
});
test("Only plain blades fade under the curse, daily attacks keep their original symbols", () => {
  for (let level = 0; level < keepers.length; level++) {
    const regular = make("path", { level }),
      cursed = make("path", { level, curses: [2] }),
      daily = make("day", { level });
    for (const d of [regular, cursed, daily]) for (let i = 1; i < keepers[level].bars.length; i++) d.next();
    let count = 0;
    for (const [i, n] of regular.notes.entries()) {
      if (!n.phantom) count++;
      const special = n.hold || n.gold || n.echo || n.mask || n.run || n.sun || n.phantom || n.ink;
      const { fading: underCurse, ...curseSymbol } = cursed.notes[i];
      const { fading: inDaily, ...dailySymbol } = daily.notes[i];
      assert.deepEqual(curseSymbol, { ...n });
      assert.deepEqual(dailySymbol, { ...n });
      assert.equal(!!underCurse, !special);
      assert.equal(!!inDaily, !n.ink && !n.phantom && count % 7 === 0);
    }
  }
});

test("The mirror ward ignores rests and suns, and a tap for a reflected note is free", () => {
  const plan = { kind: "night", level: 0, mode: 1, wins: 0, life: 500, bpm: 120 };
  for (const extra of [{ phantom: true }, { sun: true }]) {
    const d = new RiteDuel(plan, () => {});
    d.notes = [noteAt(0, 3, extra), noteAt(1, 4)];
    d.ward = 4;
    d.update(3.01);
    assert.equal(d.ward, 4);
    d.update(4.01);
    assert.equal(d.ward, 3);
  }
  const d = new RiteDuel(plan, () => {});
  d.notes = [noteAt(0, 3), noteAt(1, 3.25)];
  d.ward = 1;
  d.update(3.02);
  d.press(0, 3.1);
  assert.equal(d.failed, 0);
  d.press(1, 3.25);
  assert.equal(d.hits, 1);
});

test("A stray tap beside an optional sun costs nothing", () => {
  const d = new RiteDuel({ kind: "night", level: 0, mode: 1, wins: 0, life: 500 }, () => {});
  d.notes = [noteAt(0, 3, { sun: true }), noteAt(1, 5)];
  const hp = d.hp;
  d.press(2, 3);
  assert.equal(d.hp, hp);
  assert.equal(d.failed, 0);
  d.press(0, 3.02);
  assert.equal(d.hits, 1);
});

test("The endless night uses both of its late phrases", () => {
  const d = new RiteDuel({ kind: "night", level: 0, mode: 1, wins: 10, bpm: 100 }, () => {});
  const seen = new Set();
  for (let i = 0; i < 40; i++) {
    d.next();
    seen.add(d.boss.bars[0]);
  }
  assert(seen.has("0-12--A0-2-1--C-") && seen.has("0--1-2-A-10-12-B"));
});

test("An answer run remembers the round in which it ended", () => {
  const d = new RiteDuel({ kind: "answer", level: 1, mode: 1, seed: 5, bpm: 85, hp: 1 }, () => {});
  for (const n of d.notes.slice(0, 6)) d.press(n.lane, n.time);
  const n = d.notes.find((n) => !n.state);
  d.press((n.lane + 1) % 3, n.time);
  assert(d.done && !d.win);
  assert.equal(d.lastRound, 2);
});

test("The scythe feeds the candle and the shadow blade strikes twice in a low light", () => {
  const bout = (weapon) => new RiteDuel({ kind: "wax", level: 0, mode: 1, life: 500, bpm: 100, weapon, wax: 0.3 }, () => {});
  const feed = (weapon) => {
    const d = bout(weapon);
    d.perfect = 8;
    d.strike(noteAt(0, 0), true, 1, false);
    return d.wax;
  };
  assert(Math.abs(feed(3) - feed(0) - 0.12) < 1e-9);
  const damage = (weapon, wax) => {
    const d = bout(weapon);
    d.wax = wax;
    return d.strike(noteAt(0, 0), false, 2, false);
  };
  assert.equal(damage(5, 0.3), 4);
  assert.equal(damage(5, 0.6), 2);
  assert.equal(damage(0, 0.3), 2);
});

test("The second voice judges the order of a reply, not its tempo", () => {
  const tempos = {
    "at once": (c, j, b) => c.play + (j - 1) * b,
    "a beat late": (c, j, b) => c.play + (j + 1) * b,
    faster: (c, j, b) => c.play + j * b * 0.6,
    slower: (c, j, b) => c.play + j * b * 1.15,
  };
  for (const [name, when] of Object.entries(tempos))
    for (const mode of [0, 1, 2]) {
      const d = new RiteDuel({ kind: "answer", level: 1, mode, seed: 77, bpm: 85 }, () => {});
      for (const c of d.calls) c.answer.forEach((lane, j) => d.press(lane, when(c, j, d.beat)));
      assert(d.win, name);
      assert.equal(d.failed, 0, name);
      assert.equal(d.hits, 43, name);
      assert(d.perfect < 43, name);
    }
});

test("Tapping along with a call is ignored, wrong tones and unfinished replies cost one life", () => {
  const make = () => new RiteDuel({ kind: "answer", level: 1, mode: 1, seed: 77, bpm: 85 }, () => {});
  const d = make(), [c] = d.calls, hp = d.hp;
  c.song.forEach((lane, j) => d.press(lane, c.start + j * d.beat));
  assert.equal(d.hits + d.failed, 0);
  assert.equal(d.answerAt(c.play).open, 0);
  d.press((c.answer[0] + 1) % 3, c.play);
  assert.equal(d.hp, hp - 1);
  assert.equal(d.answerAt(c.play).open, 1);
  d.press(c.answer[1], c.play + d.beat);
  d.press(c.answer[2], c.play + 2 * d.beat);
  assert.equal(d.hits, 2);
  assert.equal(d.answerAt(c.play + 2 * d.beat).open, -1);
  const silent = make();
  silent.update(silent.calls[0].end + 0.01);
  assert.equal(silent.hp, hp - 1);
  assert.equal(silent.failed, 3);
  silent.update(999);
  assert(silent.done && !silent.win);
});

test("A rest never counts as missed, however narrow the window is", () => {
  // The executioner’s sword on the hardest level has a window shorter than a rest is shown.
  const seen = [];
  const d = new RiteDuel({ kind: "wax", level: 9, mode: 2, weapon: 2, bpm: 110, life: 80 }, (e) => seen.push(e));
  assert(d.window < 0.12);
  const rest = d.notes.find((n) => n.phantom);
  for (const n of d.notes) if (n.time < rest.time) n.state = 2;
  for (let dt = 0; dt < 0.2; dt += 0.001) d.update(rest.time + dt);
  assert.deepEqual(seen, ["dodge"]);
  assert.equal(d.failed, 0);
});

test("A tap for a reflected note does not use up the next note of its lane", () => {
  const d = new RiteDuel({ kind: "night", level: 0, mode: 0, wins: 0, life: 500, bpm: 126, items: [1] }, () => {});
  d.notes = [noteAt(0, 3), noteAt(0, 3.27)];
  d.ward = 1;
  d.press(0, 3.02);
  assert.equal(d.ward, 0);
  assert.equal(d.notes.find((n) => n.time === 3.27).state, 0);
  d.press(0, 3.25);
  assert.equal(d.hits, 1);
  assert.equal(d.failed, 0);
});

test("No song leaves the player without anything to play for long", () => {
  const longest = (notes) => {
    const times = notes.filter((n) => !n.phantom).map((n) => n.time);
    return Math.max(...times.slice(1).map((t, i) => t - times[i]));
  };
  assert(longest(massScore(0.625)) < 3);
  for (let level = 0; level < 45; level++) {
    const d = new RiteDuel({ kind: "night", level, mode: 0, wins: 0, life: 500 }, () => {});
    for (let i = 0; i < 16; i++) d.next();
    assert(longest(d.notes) < 6, "level " + level + ": " + longest(d.notes));
  }
});
