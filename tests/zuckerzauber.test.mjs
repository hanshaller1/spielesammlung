import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const { Duel, keepers } = runInNewContext(
  readFileSync(new URL("../public/zuckerzauber/duel.js", import.meta.url), "utf8") + "\n;({Duel,keepers})",
);
test("Every recipe has unique art and its own cheerful piece in a major key", () => {
  const { Orchestra, harmony, menuTune } = runInNewContext(
    readFileSync(new URL("../public/zuckerzauber/score.js", import.meta.url), "utf8") +
      "\n;({Orchestra,harmony,menuTune})",
  );
  assert.equal(new Set(keepers.map((b) => b.art)).size, 45);
  assert.equal(menuTune.length, 64);
  const major = [0, 2, 4, 5, 7, 9, 11];
  for (const [bass, ...sets] of Object.values(harmony))
    for (const n of [bass, ...sets.flat()]) assert(major.includes((n + 24) % 12));
  const pieces = new Set();
  for (let [level, boss] of keepers.entries()) {
    const art = readFileSync(new URL("../public/zuckerzauber/" + boss.art + ".webp", import.meta.url));
    assert.equal(art.toString("ascii", 8, 12), "WEBP");
    const style = (beat) => Orchestra.prototype.style.call({ chart: { level } }, beat);
    const s = style(4);
    pieces.add([s.lead, s.key, s.strum[s.variant % s.strum.length]].join());
    for (let beat = 4; beat < 36; beat += 4) assert.deepEqual(style(beat).chord, style(beat + 32).chord);
  }
  assert.equal(pieces.size, 45);
});
test("Attack phrases fit the music and never require holding two seals", () => {
  for (let [level, boss] of keepers.entries()) {
    for (const s of boss.bars) assert.match(s, /^[-012abcABCxyzLMRdefuvwijkpqrGHI]{16}$/, boss.name);
    const d = new Duel(level, 2, [], () => {});
    for (let i = 0; i < 8; i++) d.next();
    for (let i = 1; i < d.notes.length; i++) assert(d.notes[i].time - d.notes[i - 1].end > 0.15);
  }
});
test("Every fight can be won on every difficulty without gifts", () => {
  for (let mode = 0; mode < 3; mode++)
    for (let level = 0; level < keepers.length; level++) {
      const d = new Duel(level, mode, [], () => {});
      for (let i = 0; i < 200 && !d.done; i++) {
        let n = d.notes.find((n) => !n.state);
        assert(n);
        if (n.phantom) {
          d.update(n.time + 0.125);
          continue;
        }
        d.press(n.lane, n.time);
        d.release(n.lane, n.end);
        d.update(n.end + 0.01);
      }
      assert.equal(d.win, true, d.boss.name);
      assert.equal(d.phase, d.phases - 1, d.boss.name);
      assert.equal(d.hp, d.max);
      assert.equal(d.perfect, d.hits);
    }
});
test("Phantoms can be avoided, but a tap triggers a trap", () => {
  const events = [];
  const d = new Duel(5, 1, [], (type) => events.push(type));
  d.press(0, d.notes[0].time);
  const phantom = d.notes.find((n) => n.phantom);
  d.update(phantom.time + 0.13);
  assert.equal(d.hp, 6);
  assert.equal(d.combo, 1);
  assert.equal(events.at(-1), "dodge");
  const trap = new Duel(5, 1, [], (type) => events.push(type));
  trap.press(0, trap.notes[0].time);
  trap.press(1, trap.notes[1].time);
  assert.equal(trap.hp, 5);
  assert.equal(events.at(-1), "trap");
});
test("Silver echoes return one beat later on the same seal, including mirrored bars", () => {
  assert.equal(keepers.length, 45);
  for (let i = 10; i < 15; i++) {
    const d = new Duel(i, 2, [], () => {});
    for (let b = 1; b < 8; b++) d.next();
    for (const [j, n] of d.notes.entries())
      if (n.echo === 1) {
        const repeat = d.notes[j + 1];
        assert.equal(repeat.echo, 2);
        assert.equal(repeat.lane, n.lane);
        assert(Math.abs(repeat.time - n.time - d.beat) < 1e-8);
      }
  }
});
test("Wrong seal, early release and missed notes cost one life each", () => {
  const d = new Duel(1, 1, [], () => {});
  d.press(1, d.notes[0].time);
  assert.equal(d.hp, 5);
  const n = d.notes.find((n) => n.hold);
  d.press(n.lane, n.time);
  assert.equal(d.hp, 3);
  d.release(n.lane, n.time + 0.13);
  assert.equal(d.hp, 2);
  d.update(50);
  assert.equal(d.win, false);
  assert.equal(d.hp, 0);
});
test("Bloodstone, Hourglass, Crown, Shard and Relic have distinct benefits", () => {
  const d = new Duel(0, 1, [0, 1, 2, 3, 4], () => {});
  assert.equal(d.max, 8);
  assert(d.window > 0.19);
  d.hp = 7;
  for (const n of d.notes.slice(0, 4)) d.press(n.lane, n.time);
  assert.equal(d.hp, 8);
  assert.equal(d.enemy, d.boss.life - 13);
  assert.equal(d.charge, 1);
});
test("Frost has a release window and differs from ordinary sustained notes", () => {
  const start = () => {
    const d = new Duel(15, 1, [], () => {}),
      n = d.notes[0];
    assert(n.ice);
    d.press(n.lane, n.time);
    return [d, n];
  };
  for (const [offset, hp] of [
    [-0.35, 5],
    [0, 6],
    [0.21, 6],
    [0.35, 5],
  ]) {
    const [d, n] = start();
    d.release(n.lane, n.end + offset);
    assert.equal(d.hp, hp);
    assert.equal(d.held.size, 0);
  }
  const [d, n] = start();
  d.update(n.end + 0.34);
  assert.equal(d.hp, 5);
});
test("Leaves visit all lanes, masks turn and optional suns heal in threes", () => {
  const forest = new Duel(20, 1, [], () => {});
  assert.deepEqual(
    Array.from(forest.notes.slice(0, 3), (n) => n.lane),
    [0, 1, 2],
  );
  const mask = new Duel(25, 1, [], () => {}),
    m = mask.notes[0];
  assert(m.mask && m.from !== m.lane);
  mask.press(m.from, m.time);
  assert.equal(mask.hp, 5);
  const d = new Duel(30, 1, [], () => {});
  d.hp = 4;
  d.update(d.notes[0].time + 0.3);
  assert.equal(d.hp, 4);
  for (let i = 0; i < 30 && d.hp === 4; i++) {
    const n = d.notes.find((n) => n.state === 0);
    d.press(n.lane, n.time + 0.1);
    d.update(n.end + 0.11);
  }
  assert.equal(d.hp, 5);
  assert.equal(d.suns, 0);
});
test("Shield absorbs one mistake, chain and bell relics grant additional damage", () => {
  const d = new Duel(0, 1, [5, 6, 7], () => {});
  d.press(1, d.notes[0].time);
  assert(!d.guard);
  assert.equal(d.hp, 6);
  const other = new Duel(0, 1, [], () => {});
  other.press(1, other.notes[0].time);
  for (let i = 0; i < 10; i++)
    for (const game of [d, other]) {
      let n = game.notes.find((n) => !n.state);
      game.press(n.lane, n.time);
      game.update(n.time + 0.01);
    }
  assert.equal(other.enemy - d.enemy, 14);
});
test("All phases leave enough time to play, including mirrored repetitions", () => {
  for (let level = 15; level < keepers.length; level++)
    for (let mode = 0; mode < 3; mode++) {
      const d = new Duel(level, mode, [], () => {});
      for (let phase = 0; phase < d.phases; phase++) {
        d.enemy = Math.ceil(d.boss.life * (1 - (phase + 0.25) / d.phases));
        for (let b = 0; b < 6; b++) d.next();
        assert.equal(d.phase, phase);
      }
      for (let i = 1; i < d.notes.length; i++)
        assert(d.notes[i].time - d.notes[i - 1].end > 0.15, d.boss.name + " " + i);
    }
});

test("Relaxed baking preserves the heart count while still registering misses", () => {
  const d = new Duel(0, 0, [], () => {});
  d.relaxed = true;
  for (let i = 0; i < 60; i++) d.update(i * d.beat);
  assert(d.failed > 10);
  assert.equal(d.hp, d.max);
  assert.equal(d.done, false);
});
