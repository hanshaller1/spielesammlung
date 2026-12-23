import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

// Capture projected positions at the canvas boundary without a browser dependency.
function setup() {
  const positions = [];
  const ctx = {
    globalAlpha: 1,
    setTransform() {},
    save() {},
    restore() {},
    translate(x, y) {
      positions.push([x, y]);
    },
    rotate() {},
    scale() {},
    createLinearGradient() {
      return { addColorStop() {} };
    },
    beginPath() {},
    lineTo() {},
    moveTo() {},
    quadraticCurveTo() {},
    arc() {},
    fillRect() {},
    createRadialGradient() {
      return { addColorStop() {} };
    },
    closePath() {},
    fill() {},
    stroke() {},
  };
  const box = {
    innerWidth: 640,
    innerHeight: 320,
    devicePixelRatio: 1,
    window: { addEventListener() {} },
    document: { getElementById: () => ({ style: {}, getContext: () => ctx }) },
  };
  const src = ["duel", "world"]
    .map((name) => readFileSync(new URL("../public/totenglocke/" + name + ".js", import.meta.url), "utf8"))
    .join("\n;");
  return {
    ...runInNewContext(
      src +
        "\n;let duel = new Duel(10,1,[],()=>{});({duel,blade,finishFlight,drawLandings,clearWorld,veilOpacity,laneX,Y})",
      box,
    ),
    positions,
  };
}
test("An early silver hit reaches its seal visually after scoring once", () => {
  const { duel, positions, finishFlight, drawLandings, clearWorld, laneX, Y } = setup();
  const n = duel.notes[0],
    start = n.time - 0.12;
  assert.equal(n.echo, 1);
  duel.press(n.lane, start);
  finishFlight(n, start);
  duel.update(start + 0.01);
  assert(!duel.notes.includes(n));
  drawLandings(start);
  drawLandings(start + 0.04);
  drawLandings(start + 0.08);
  drawLandings(n.time);
  assert(positions[0][1] < positions[1][1] && positions[1][1] < Y);
  assert(positions[1][1] < positions[2][1] && positions[2][1] < Y);
  assert.deepEqual(positions[3], [laneX(n.lane), Y]);
  drawLandings(start + 0.2);
  assert.equal(positions.length, 4);
  assert.equal(duel.hits, 1);
  const echo = duel.notes[0];
  duel.press(echo.lane, echo.time - 0.06);
  finishFlight(echo, echo.time - 0.06);
  clearWorld();
  drawLandings(echo.time);
  assert.equal(positions.length, 4);
});
test("Every visible symbol reaches its own seal, including crossed lanes and turning masks", () => {
  const { duel, positions, blade, laneX, Y } = setup();
  const types = [
    {}, { gold: true }, { phantom: true }, { hold: true }, { hold: true, ice: true },
    { sun: true }, { mask: true }, { echo: 1 }, { echo: 2 }, { run: 1 }, { run: 2 }, { run: 3 },
  ];
  for (const cross of [false, true]) {
    duel.boss = { ...duel.boss, cross };
    for (const lane of [0, 1, 2]) {
      for (const type of types) {
        const n = { lane, from: (lane + 1) % 3, time: 2, end: 2 + duel.beat, state: 0, ...type };
        positions.length = 0;
        blade(n, n.time - 0.02);
        blade(n, n.time);
        assert.equal(positions.length, 2);
        assert(positions[0][1] < Y);
        assert(Math.abs(positions[1][0] - laneX(lane)) < 1e-6);
        assert(Math.abs(positions[1][1] - Y) < 1e-6);
        if (n.hold) {
          n.state = 1;
          blade(n, n.end);
          assert.deepEqual(positions[2], positions[1]);
        }
      }
    }
  }
});

test("A fading hold stays visible through release and real ink still disappears", () => {
  const { duel, veilOpacity } = setup();
  for (duel.mode of [0, 1, 2]) {
    const n = { time: 2, hold: true, ice: true, fading: true, state: 0 };
    assert.equal(veilOpacity(n, 2), 0);
    assert.equal(veilOpacity({ ...n, state: 1 }, 2 + duel.beat), 1);
    assert.equal(veilOpacity({ time: 2, ink: true }, 2), 0);
    assert.equal(veilOpacity({ time: 2, echo: 2 }, 2), 1);
  }
});
