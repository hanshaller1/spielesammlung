import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const source = readFileSync(new URL("../public/kranichflug/course.js", import.meta.url), "utf8");
const {
  acts,
  levelsPerAct,
  lastLevel,
  maxSeals,
  guidance,
  extendEndless,
  awardRing,
  endlessStage,
  ringGoal,
  difficulties,
  makeCourse,
  ringX,
  ringH,
  maskX,
  maskH,
  sealsFor,
  courses,
  insideRing,
  touchesMask,
  steeringSpeed,
} = runInNewContext(
  source +
    "\n({acts,levelsPerAct,lastLevel,maxSeals,extendEndless,awardRing,endlessStage,guidance,ringGoal,difficulties,makeCourse,ringX,ringH,maskX,maskH,sealsFor,courses,insideRing,touchesMask,steeringSpeed})",
);

test("All 36 routes allow simultaneous steering with time to react", () => {
  assert.equal(acts.length, 9);
  assert.equal(levelsPerAct, 4);
  assert.equal(courses.length, acts.length * levelsPerAct);
  assert.equal(lastLevel, 35);
  assert.equal(maxSeals, 108);
  assert.equal(new Set(courses.map((c) => c[0])).size, 36);
  assert.equal(new Set(courses.map((c) => c[1] + "/" + c[4])).size, 36);
  for (const [l, [name, path, goal, , heights]] of courses.entries()) {
    assert.equal(path.length, heights.length, name);
    assert.ok(goal <= path.length && goal > 0, name);
    let pos = 0,
      height = 0,
      t = 0;
    for (const e of makeCourse(l)) {
      const x = ringX(e, e.time),
        h = ringH(e, e.time);
      assert.ok(Math.max(Math.abs(x), Math.abs(h)) <= 1.06, name);
      const moveTime = Math.max(Math.abs(x - pos), Math.abs(h - height)) / steeringSpeed;
      assert.ok(moveTime + 0.42 < e.time - t, name);
      assert.ok(insideRing(e, x, h, l, false) && !touchesMask(e, x, h), name);
      for (const m of e.masks) {
        const mx = maskX(e, m, e.time),
          mh = maskH(e, m, e.time);
        assert.ok(touchesMask(e, mx, mh));
        assert.ok(!insideRing(e, mx, mh, l, false));
      }
      pos = x;
      height = h;
      t = e.time;
    }
  }
});

test("Even full-time wind protection cannot replace steering on either axis", () => {
  for (const [l, [name, , goal]] of courses.entries()) {
    const events = makeCourse(l);
    assert.ok(events.filter((e) => insideRing(e, ringX(e, e.time), 0, l, l > 0)).length < goal, name);
    assert.ok(events.filter((e) => insideRing(e, 0, ringH(e, e.time), l, l > 0)).length < goal, name);
  }
});

test("Masks and rings distinguish overflight, and wind only extends nearby reach", () => {
  const e = makeCourse(2).find((e) => e.masks.length);
  const m = e.masks[0];
  assert.ok(touchesMask(e, m.x, m.h));
  assert.ok(!touchesMask(e, m.x, m.h + 0.5));
  assert.ok(!insideRing(e, e.x, e.h + 0.36, 2, false));
  assert.ok(insideRing(e, e.x, e.h + 0.36, 2, true));
  assert.ok(!insideRing(e, e.x, e.h + 0.5, 2, true));
});

test("Difficulty changes spacing, precision, required scores and seal thresholds consistently", () => {
  for (const [level, [, path, normal]] of courses.entries()) {
    const settings = difficulties.map((_, d) => makeCourse(level, d));
    assert.deepEqual(settings[1], makeCourse(level));
    assert.ok(settings[0][1].time > settings[1][1].time && settings[1][1].time > settings[2][1].time);
    const radius = [0.245, 0.217, 0.195][Math.min(2, Math.floor(level / 4))];
    for (const [d, events] of settings.entries()) {
      const goal = ringGoal(level, d);
      assert.equal(goal, normal + (d - 1) * 2);
      assert.ok(goal > 0 && goal <= path.length);
      assert.equal(sealsFor({ level, difficulty: d, hp: 3, score: goal - 1 }), 0);
      assert.equal(sealsFor({ level, difficulty: d, hp: 3, score: goal }), 2);
      assert.equal(insideRing(events[0], radius * 1.1, 0, level, false), d === 0);
      assert.equal(insideRing(events[0], radius * 0.93, 0, level, false), d !== 2);
    }
  }
});

test("Cues use both axes and predict moving targets at their actual crossing", () => {
  for (let level = 0; level < courses.length; level++) {
    for (let d = 0; d < 3; d++) {
      for (const e of makeCourse(level, d)) {
        const pos = ringX(e, e.time),
          height = ringH(e, e.time);
        const state = { level, pos, height, t: e.time - 0.45, boost: 0 };
        assert.equal(guidance(e, state), "hit");
        assert.ok(!touchesMask(e, pos, height));
        for (const [dx, dy, signal] of [
          [0, 0.5, "down"],
          [0, -0.5, "up"],
          [0.45, 0, "left"],
          [-0.45, 0, "right"],
        ]) {
          assert.equal(guidance(e, { ...state, pos: pos + dx, height: height + dy }), signal);
        }
        const offset = [0.245, 0.217, 0.195][Math.min(2, Math.floor(level / 4))] * difficulties[d].radius * 1.15;
        assert.equal(guidance(e, { ...state, pos: pos + offset, boost: 0.6 }), "hit");
        assert.equal(guidance(e, { ...state, pos: pos + offset, boost: 0.4 }), "left");
      }
    }
  }
});

test("Ring goal, no damage and perfect collection each earn one seal", () => {
  for (const [level, [, path, goal]] of courses.entries()) {
    const score = (n, hp) => sealsFor({ level, score: n, hp });
    assert.equal(score(goal - 1, 3), 0);
    assert.equal(score(goal, 1), 1);
    assert.equal(score(goal, 3), 2);
    assert.equal(score(path.length, 2), 2);
    assert.equal(score(path.length, 3), 3);
    assert.equal(score(path.length, 0), 0);
  }
});
test("Endless gates stay reachable, keep clear of masks and use a bounded queue", () => {
  for (let d = 0; d < 3; d++) {
    let seed = 903 + d;
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const queue = extendEndless([], d, random);
    let last = null;
    for (let i = 0; i < 5000; i++) {
      assert.equal(queue.length, 9);
      const e = queue.shift(),
        x = ringX(e, e.time),
        h = ringH(e, e.time);
      assert.equal(e.index, i);
      assert.equal(e.stage, Math.floor(i / 10) + 1);
      assert.equal(e.chapter, Math.floor(i / 20) % 9);
      assert.ok(Math.max(Math.abs(x), Math.abs(h)) <= 1.06);
      assert.ok(!touchesMask(e, x, h));
      assert.ok(insideRing(e, x, h, 0, false));
      if (last) {
        const move = Math.max(Math.abs(x - ringX(last, last.time)), Math.abs(h - ringH(last, last.time)));
        assert.ok(e.time - last.time > move / steeringSpeed + 0.36);
        if (i % 10 === 0) {
          assert.ok(e.pace > last.pace);
          assert.ok(e.size < last.size);
        }
      }
      last = e;
      extendEndless(queue, d, random);
    }
  }
});
test("Endless streaks are capped at 200 points per ring", () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 10000].map(awardRing), [100, 125, 150, 175, 200, 200, 200]);
  assert.equal(endlessStage(0), 1);
  assert.equal(endlessStage(10), 2);
  assert.equal(endlessStage(10000), 1001);
});

const boardSource = readFileSync(new URL("../public/kranichflug/leaderboard.js", import.meta.url), "utf8");
function scoreboard(storage = new Map()) {
  const localStorage = { getItem: (key) => storage.get(key), setItem: (key, value) => storage.set(key, value) };
  return runInNewContext(boardSource + "\ncreateLeaderboard", { localStorage });
}

test("Endless top ten keeps distinct names per difficulty and persists only improvements", () => {
  const storage = new Map();
  const open = scoreboard(storage);
  const normal = open(1);
  assert.ok(normal.submit("   ", 99).error);
  assert.ok(normal.submit("Name", 0).error);
  assert.ok(normal.submit("x".repeat(19), 225).error);
  assert.equal(normal.submit("  Zoë   Zwei ", 500).entry.name, "Zoë Zwei");
  assert.ok(normal.submit("ZOE\u0308 ZWEI", 400).error);
  assert.ok(normal.submit("zoë zwei", 500).error);
  assert.equal(normal.submit("Zoë Zwei", 750).entry.points, 750);
  open(0).submit("Zoë Zwei", 100);
  const reopened = scoreboard(storage);
  assert.equal(reopened(0).read()[0].points, 100);
  assert.equal(reopened(1).read().length, 1);
  assert.equal(reopened(1).read()[0].points, 750);
  assert.equal(reopened(2).read().length, 0);
});

test("Endless cutoff favors the earlier entry and updates ranks after a better flight", () => {
  const board = scoreboard()(2);
  for (let i = 1; i <= 10; i++) board.submit("Test " + i, 100 * i);
  assert.equal(board.qualifies(100), false);
  assert.ok(board.submit("Spät", 100).error);
  assert.equal(board.qualifies(200), true);
  board.submit("Neu", 200);
  assert.equal(board.read().length, 10);
  assert.equal(board.read()[8].name, "Test 2");
  assert.equal(board.read()[9].name, "Neu");
  board.submit("neu", 2000);
  assert.equal(board.read()[0].name, "neu");
  assert.equal(board.read()[9].name, "Test 2");
  assert.equal(board.read().length, 10);
});

test("Invalid local data and unavailable storage do not break ranking", () => {
  const storage = new Map();
  const board = scoreboard(storage)(0);
  board.submit("A", 100);
  const key = [...storage.keys()][0];
  storage.set(key, "not json");
  assert.equal(board.read().length, 0);
  storage.set(
    key,
    JSON.stringify([null, {}, { name: "A", points: -1 }, { name: "A", points: 50 }, { name: "a", points: 100 }]),
  );
  assert.equal(board.read().length, 1);
  assert.equal(board.read()[0].points, 100);
  storage.set = () => {
    throw Error("quota");
  };
  board.submit("B", 225);
  assert.equal(board.temporary, true);
  assert.equal(board.read()[0].name, "B");
  assert.equal(board.read().length, 2);
});

const journey = readFileSync(new URL("../public/kranichflug/journey.js", import.meta.url), "utf8");
const adventure = runInNewContext(
  source +
    "\n" +
    journey +
    "\n({stageCourse,dailyCourse,ghostAt,enterTunnel,hitWall,windForce,touchesMask,ringX,ringH,clamp})",
);

test("All 108 campaign variants have three feathers, two forks and safe keyboard routes", () => {
  const { stageCourse, enterTunnel, hitWall, windForce, touchesMask, clamp } = adventure;
  for (let d = 0; d < 3; d++)
    for (let level = 0; level < 36; level++)
      for (const alternate of [true, false]) {
        const state = {
          events: makeCourse(level, d),
          level,
          day: null,
          pos: 0,
          height: 0,
          target: 0,
          targetHeight: 0,
          t: 0,
          next: 0,
        };
        stageCourse(state);
        assert.deepEqual(
          state.events
            .filter((e) => e.feather)
            .map((e) => e.feather)
            .join(","),
          "1,2,4",
        );
        assert.equal(state.events.filter((e) => e.fork).length, 2);
        assert.ok(state.events.some((e) => e.gold && !e.fork));
        while (state.events[state.next]) {
          const e = state.events[state.next],
            goal = (alternate && e.fork) || e;
          const tx = ringX(goal, e.time),
            th = ringH(goal, e.time);
          const start = state.t;
          while (state.t < e.time) {
            const dt = Math.min(e.time - state.t, 1 / 60);
            state.t += dt;
            const wind = windForce(state) || [0, 0];
            for (const [k, to, aim, axis] of [
              ["pos", "target", tx, 0],
              ["height", "targetHeight", th, 1],
            ]) {
              const dx = aim - state[to];
              const steer = state.t - start < 0.16 || Math.abs(dx) < 0.019 ? 0 : Math.sign(dx) * steeringSpeed;
              state[to] = clamp(state[to] + dt * (wind[axis] + steer), -1.06, 1.06);
              state[k] += (state[to] - state[k]) * (1 - Math.exp(-dt * 16));
            }
          }
          const label = [level, d, alternate, state.next].join("/");
          assert.ok(insideRing(goal, state.pos, state.height, level, false), label);
          assert.ok(!hitWall(e, state.pos) && !touchesMask(e, state.pos, state.height), label);
          if (goal === e.fork) enterTunnel(state, e);
          state.next++;
        }
      }
});
test("Daily course changes with the local day and remains repeatable", () => {
  const { dailyCourse, stageCourse, touchesMask } = adventure;
  assert.deepEqual(dailyCourse(21000), dailyCourse(21000));
  assert.notDeepEqual(dailyCourse(21000), dailyCourse(21001));
  for (let day = 21000; day < 21100; day++) {
    const events = dailyCourse(day);
    stageCourse({ events, level: (day % 9) * 4, day });
    assert.equal(events.length, 24);
    for (const e of events) {
      assert.equal(e.chapter, day % 9);
      assert.ok(!e.feather);
      assert.ok(!touchesMask(e, ringX(e, e.time), ringH(e, e.time)));
    }
  }
});
test("Ghost playback interpolates stored positions and stops after the trace", () => {
  const path = [0, 0, 50, -50, 100, 0];
  assert.equal(adventure.ghostAt(path, 1 / 24)[0], 0.25);
  assert.equal(adventure.ghostAt(path, 1 / 24)[1], -0.25);
  assert.equal(adventure.ghostAt(path, 2), null);
});
