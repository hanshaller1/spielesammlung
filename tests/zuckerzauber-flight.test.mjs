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
    arc() {},
    lineTo() {},
    closePath() {},
    fill() {},
    stroke() {},
  };
  const box = {
    prefs: { guides: true },
    innerWidth: 640,
    innerHeight: 320,
    devicePixelRatio: 1,
    window: { addEventListener() {} },
    document: { getElementById: () => ({ style: {}, getContext: () => ctx }) },
  };
  const src = ["duel", "world"]
    .map((name) => readFileSync(new URL("../public/zuckerzauber/" + name + ".js", import.meta.url), "utf8"))
    .join("\n;");
  return {
    ...runInNewContext(
      src +
        "\n;let duel = new Duel(10,1,[],()=>{});({duel,finishFlight,drawLandings,clearWorld,veilOpacity,ingredientOpacity,prefs,laneX,Y})",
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
  drawLandings(start + 0.1);
  assert(positions[2][1] < Y);
  drawLandings(n.time);
  assert(positions[0][1] < positions[1][1] && positions[1][1] < Y);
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

test("The memory guide keeps fading notes on screen until their beat and can be turned off", () => {
  const { prefs, ingredientOpacity } = setup();
  for (const n of [
    { time: 2, ink: true },
    { time: 2, fading: true, gold: true },
  ]) {
    prefs.guides = true;
    assert(ingredientOpacity(n, 2) >= 0.5);
    prefs.guides = false;
    assert.equal(ingredientOpacity(n, 2), 0);
  }
});
