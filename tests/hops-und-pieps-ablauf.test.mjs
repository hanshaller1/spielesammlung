import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createContext, runInContext } from "node:vm";

const folder = new URL("../public/hops-und-pieps/", import.meta.url);

// Lädt Regeln, Level und Ablauf ohne Browser. Nur Bildschirmmaße, Speicher und Ton sind nachgebildet.
function game(saved) {
  const handlers = {};
  const listen = (type, action) => (handlers[type] ??= []).push(action);
  const audio = { contexts: 0, resumed: 0 };
  class AudioContext {
    constructor() { audio.contexts += 1; this.currentTime = 0; this.destination = {}; }
    resume() { audio.resumed += 1; }
    suspend() {}
    createGain() { return { gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }; }
    createOscillator() { return { frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {}, start() {}, stop() {} }; }
  }
  const context = createContext({
    localStorage: saved ? { hp: JSON.stringify(saved) } : {},
    document: { hidden: false, addEventListener: listen },
    addEventListener: listen,
    fetch: () => new Promise(() => {}),
    AudioContext, innerWidth: 400, innerHeight: 830,
  });
  context.window = context;
  for (const file of ["levels.js", "rules.js", "play.js"]) runInContext(readFileSync(new URL(file, folder), "utf8"), context);
  const run = (code) => runInContext(code, context);
  run("var scale=1,H=830,sz=70,boardY=406;function where(a){return [200+(a%n-(n-1)/2)*sz,boardY+(Math.floor(a/n)-(n-1)/2)*sz*.777]};ready=true");
  const fire = (type, event = {}) => handlers[type].forEach((action) => action({ isPrimary: true, button: 0, pointerId: 1, clientX: 200, clientY: 700, preventDefault() {}, ...event }));
  const swipe = (direction, id = 1) => {
    const [x, y] = run(`dirs[${direction}]`);
    fire("pointerdown", { pointerId: id });
    fire("pointerup", { pointerId: id, clientX: 200 + 90 * x, clientY: 700 + 90 * y });
  };
  return { run, fire, swipe, audio, finish: () => run("while(travel)update(travelTime()+.001)") };
}

const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"];

test("Hops & Pieps – eine verlorene Berührung blockiert die Eingabe nicht", () => {
  const { run, fire, swipe } = game();
  run("begin(0)");
  fire("pointerdown", { button: 2 });
  fire("pointerdown", { pointerId: 4 });
  swipe(run("solve(p,mask)[0]"), 5);
  assert.ok(run("!!travel"));
});

test("Hops & Pieps – ein zweiter Finger bricht die Wischgeste nicht ab", () => {
  const { run, fire } = game();
  run("begin(0)");
  const [x, y] = run("dirs[solve(p,mask)[0]]");
  fire("pointerdown");
  fire("pointerdown", { pointerId: 2, isPrimary: false });
  fire("pointercancel", { pointerId: 2, isPrimary: false });
  fire("pointerup", { clientX: 200 + 90 * x, clientY: 700 + 90 * y });
  assert.ok(run("!!travel"));
});

test("Hops & Pieps – Knopf und Pfeiltaste zugleich frieren das Spiel nicht ein", () => {
  const { run, fire, finish } = game();
  run("begin(0);buttons=[{x:42,y:45,w:50,h:52,action:toMap}]");
  fire("pointerdown", { clientX: 42, clientY: 45 });
  fire("keydown", { key: keys[run("solve(p,mask)[0]")] });
  fire("pointerup", { clientX: 42, clientY: 45 });
  assert.equal(run("mode"), "game");
  finish();
  assert.equal(run("historyMoves.length"), 1);
});

test("Hops & Pieps – eine gehaltene Pfeiltaste zählt nur als ein Zug", () => {
  const { run, fire, finish } = game();
  run("begin(0)");
  const key = keys[run("solve(p,mask)[0]")];
  fire("keydown", { key });
  finish();
  for (const other of keys) fire("keydown", { key: other, repeat: true });
  assert.equal(run("historyMoves.length"), 1);
});

test("Hops & Pieps – der Ton startet schon mit der ersten Berührung oder Taste", () => {
  const touch = game();
  touch.run("begin(0)");
  touch.fire("pointerdown");
  const before = touch.audio.resumed;
  touch.fire("pointerup");
  assert.ok(touch.audio.resumed > before, "Browser erlauben Ton bei Berührungen erst beim Loslassen");
  const keyboard = game();
  keyboard.run("begin(0)");
  keyboard.fire("keydown", { key: "ArrowUp" });
  assert.equal(keyboard.audio.contexts, 1);
});

test("Hops & Pieps – alle Inseln lassen sich mit den Tipps auf drei Sterne spielen", () => {
  const { run, swipe, finish } = game();
  for (let i = 0; i < 192; i += 1) {
    assert.ok(run(`available(${i})`), `Insel ${i + 1} ist gesperrt`);
    run(`begin(${i})`);
    for (let k = 0; k < 30 && run("mode") === "game"; k += 1) { swipe(run("solve(p,mask)[0]")); finish(); }
    assert.equal(run("mode+got"), "won3", `Insel ${i + 1}`);
  }
  assert.equal(run("stars()"), 576);
  assert.equal(run("data.focus"), -1);
});
