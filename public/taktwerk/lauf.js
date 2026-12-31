"use strict";
// Taktwerk: one run through a game mode, from the first bout to the
// score board. "legacy" is what stays on the device, "run" is the current try.
const historyKey = "rites";
const legacy = {
  shards: 0,
  weapon: 0,
  stats: {},
  scores: {},
  trace: [],
  misses: [0, 0, 0],
  spells: [],
  journey: null,
  achieved: {},
  ...read(historyKey, {}),
};
const storeRites = () => write(historyKey, legacy);
const unlocks = () => Object.values(legacy.stats).filter((s) => s.wins).length;
const qualified = () => unlocks() >= 3 && legacy.trace.length >= 12;

let run = null,
  pairIndex = 0,
  folio = 0,
  ritualBack = "",
  selectedKind = "",
  casting = null;
const clockLabel = (t) => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");

function logDuel(d, id, won) {
  const entry = legacy.stats[id] || (legacy.stats[id] = { wins: 0, top: 0, best: 0, modes: 0, perfect: 0 });
  entry.top = Math.max(entry.top, d.score);
  entry.best = Math.max(entry.best, d.best);
  if (won) {
    entry.wins++;
    entry.modes |= 1 << d.mode;
    if (!d.failed) entry.perfect++;
  }
  if (won && d.failed === 0) legacy.achieved.flawless = true;
  if (d.best >= 50) legacy.achieved.fifty = true;
}
function recordRhythm(d, type, n) {
  if (lesson || d.kind === "shadow") return;
  if (["hit", "perfect", "bell"].includes(type)) {
    if (d.previousTap != null && legacy.trace.length)
      legacy.trace[legacy.trace.length - 1][1] = Math.min(
        4,
        Math.max(1, Math.round(((n.time - d.previousTap) * 2) / d.beat)),
      );
    d.previousTap = n.time;
    legacy.trace.push([n.lane, 2]);
    if (legacy.trace.length > 96) legacy.trace.shift();
  } else if (["trap", "early", "late", "wrong", "short", "frozen"].includes(type)) legacy.misses[n.lane]++;
}
let lastBoard = "";
function boardKey(kind, day) {
  return kind === "day"
    ? "day" + day
    : kind + "." + (run?.mode ?? prefs.mode) + (kind === "twins" ? "." + pairIndex : "");
}
function resetTrial() {
  run = null;
  casting = null;
  lesson = null;
  ritualBack = "";
  if (music) {
    music.locked = false;
  }
  clearTrialHud();
}
function startTrial(kind) {
  const seed = kind === "day" ? dayStamp() : Math.floor(Math.random() * 2147483647);
  const mode = kind === "day" ? 1 : prefs.mode;
  run = {
    ...freshRun(seed, mode, ["day", "mass", "answer"].includes(kind) ? 0 : legacy.weapon),
    kind,
    pair: pairings[pairIndex],
    best: 0,
  };
  if (kind === "day") {
    run.hp = run.max = 3;
    run.lostLives = [];
    run.order = dailyOrder(seed);
  }
  if (kind === "path") {
    legacy.journey = run;
    storeRites();
    return roadmap();
  }
  nextBout();
}
function takeJourney() {
  run = legacy.journey;
  run.kind = "path";
  if (run.awaiting) return routeEvent(run.awaiting);
  roadmap();
}
function fork(i) {
  const n = itinerary(run.seed)[run.step][i];
  run.awaiting = n;
  storeRites();
  routeEvent(n);
}
function advance() {
  if (run.kind === "night") {
    run.step++;
    return nextBout();
  }
  run.history.push(run.awaiting);
  run.awaiting = null;
  run.step++;
  storeRites();
  roadmap();
}
function nextBout() {
  const r = run,
    k = r.kind,
    w = r.wins;
  let id = { plate: 3, answer: 1, mass: 44, twins: r.pair[0], shadow: 44 }[k];
  if (k === "path") id = r.awaiting.enemy;
  if (k === "day") id = r.order[w];
  if (k === "night" || k === "wax") id = drawBag(r.seed + Math.floor(w / 45), 45)[w % 45];
  level = id;
  const base = keepers[id],
    config = { ...r, level: id };
  if (k === "path" && r.awaiting.elite) config.life = Math.ceil(base.life * 1.35);
  if (k === "night" || k === "wax") {
    config.bpm = Math.min(152, 92 + 2.6 * w);
    config.life = Math.min(90, 34 + w * 3);
  }
  if (["plate", "answer", "mass", "twins", "shadow"].includes(k)) {
    config.boss = { name: rites[k][1], art: rites[k][2], cross: false, tip: rites[k][3] };
    config.bpm = { plate: 96, answer: 85, mass: 96, twins: 100, shadow: 110 }[k];
  }
  if (k === "shadow") {
    config.patterns = shadowPhrases(legacy);
    config.life = 128;
  }
  duel = new RiteDuel(config, event);
  duel.best = duel.combo = r.combo;
  show("fight", "", duel.boss.art);
  music.play(level + 1, duel.beat, duel);
  music.effect("start");
  trialHud();
  refresh();
}
function resolveBout() {
  const r = run,
    d = duel,
    k = r.kind;
  r.hp = d.hp;
  r.spent = d.plan.spent;
  r.wax = d.wax;
  r.combo = d.combo;
  r.best = Math.max(d.best, r.best);
  r.score += d.score;
  if (d.win) {
    r.wins++;
    legacy.shards++;
  }
  if (d.best >= 50) legacy.achieved.fifty = true;
  if (["path", "day", "wax", "night"].includes(k)) logDuel(d, level, d.win);
  if (k === "twins") for (const id of r.pair) logDuel(d, id, d.win);
  if (k === "path") {
    if (d.win) r.coins += r.awaiting.elite ? 4 : 2;
    else legacy.journey = null;
  }
  storeRites();
  clearTrialHud();
  if (!d.win) return endTrial(false);
  if (k === "path") {
    music.enter("modi");
    return advance();
  }
  if (k === "night" && r.wins % 5 === 0) {
    music.enter("modi");
    return darkOffer(false);
  }
  if (k === "night" || k === "wax" || (k === "day" && r.wins < 5)) return nextBout();
  endTrial(true);
}
function endTrial(win) {
  const d = duel,
    r = run,
    k = r.kind;
  if (k === "path") legacy.journey = null;
  if (win) legacy.achieved[k] = true;
  const key = boardKey(k, r.seed),
    list = legacy.scores[key] || [];
  lastBoard = key;
  const lastOutcome = { score: r.score, wins: r.wins, best: r.best, win };
  legacy.scores[key] = list
    .concat(lastOutcome)
    .sort((a, b) => b.score - a.score || b.wins - a.wins)
    .slice(0, 8);
  storeRites();
  resetTrial();
  music.enter("modi");
  const name = win
    ? say.won[k] || say.won.other
    : k === "wax"
      ? say.lostCandle
      : say.lost;
  const detail =
    k === "mass"
      ? "<p>Treffer " +
        Math.round((d.hits / d.count) * 100) +
        " % · Präzision " +
        (d.hits ? Math.max(0, Math.round((1 - d.timing / d.hits / d.window) * 100)) : 0) +
        " % · Ausdruck " +
        Math.round((d.perfect / d.count) * 100) +
        " %</p>"
      : k === "shadow" && win
        ? say.shadowWon
        : k === "answer"
          ? "<p>" + d.hits + " von " + d.count + " Tönen · " + d.failed + " Fehler</p>"
          : "<p>" + r.wins + " " + say.rounds + " · " + legacy.shards + " " + say.shards + "</p>";
  panel(
    win ? "clear" : "death",
    eyebrow(rites[k][1]) +
      "<h2>" +
      name +
      "</h2><p>" +
      r.score +
      " Punkte · " +
      r.best +
      " in Folge</p>" +
      detail +
      (k === "day" && r.lostLives.length ? "<p>" + r.lostLives.join("<br>") + "</p>" : "") +
      (!win
        ? "<p>" +
          (k === "wax" ? "Die Kerze ist erloschen." : say.noLives) +
          " Runde " +
          (k === "answer" ? d.lastRound + 1 : r.wins + 1) +
          " · " +
          d.failed +
          say.inBout + "</p>"
        : "") +
      main("trial-" + k, "Noch einmal") +
      back("trials", "Spielmodi") +
      btn("ranks", "Bestenliste", "back"),
    rites[k][2],
  );
}
function routeTrial(a) {
  if (a.startsWith("trial-")) explore(a.slice(6));
  else if (a.startsWith("pair")) {
    pairIndex = +a.slice(4);
    explore("twins");
  } else if (a.startsWith("equip")) {
    legacy.weapon = +a.slice(5);
    storeRites();
    music.effect("bell");
    arsenal();
  } else if (a.startsWith("folio")) bestiary(+a.slice(5));
  else if (a.startsWith("entry")) entry(+a.slice(5));
  else if (a.startsWith("engraving")) {
    const i = +a.slice(9);
    panel(
      "etch",
      btn("entry" + i, "◆ " + keepers[i].name + " · Zurück", "back"),
      keepers[i].art,
      "entry" + i,
    );
  } else if (a.startsWith("listen"))
    a.slice(6)
      .split("")
      .forEach((l, i) => sing(+l, music.c.currentTime + i * 0.38));
  else if (a.startsWith("fork")) fork(+a.slice(4));
  else if (a.startsWith("prize-")) {
    const [, curse, id, cost] = a.split("-").map(Number);
    if (run.coins >= cost) {
      run.coins -= cost;
      runGift(run, id, !!curse);
      advance();
    }
  } else
    switch (a) {
      case "trials":
        trialsMenu();
        break;
      case "arsenal":
        arsenal();
        break;
      case "chants":
        hymnBook();
        break;
      case "titles":
        awards();
        break;
      case "ranks":
        ranks();
        break;
      case "begin":
        startTrial(selectedKind);
        break;
      case "discard":
        panel(
          "story",
          eyebrow(rites.path[1]) +
            "<h2>Reise aufgeben?</h2><p>" + say.discard + "</p>" +
            main("begin", "Neue Reise") +
            back("trial-path", "Abbrechen"),
          "marsch",
          "trial-path",
        );
        break;
      case "journey":
        takeJourney();
        break;
      case "pack":
        pack();
        break;
      case "bout":
        nextBout();
        break;
      case "pass":
        advance();
        break;
      case "rest":
        healRun(run, 2);
        advance();
        break;
      case "blood":
        run.hp--;
        run.coins += 5;
        advance();
        break;
      case "give":
        run.coins -= 2;
        healRun(run, 2);
        advance();
        break;
      case "rob":
        run.coins += 3;
        advance();
        break;
      case "coin":
        if (run.awaiting.roll < 0.5) run.coins += 5;
        else run.hp = Math.max(1, run.hp - 1);
        advance();
        break;
      case "lastCurse":
        panel(
          "codex",
          eyebrow("Am letzten Tor") + "<h2>" + say.pickCurse + "</h2>" + prizes(true) + back("journey", "Zum Handel"),
          "bann",
          "journey",
        );
        break;
      case "dark":
      case "light":
        darkOffer(a === "dark");
        break;
      case "leave":
        if (run.kind === "path") legacy.journey = null;
        storeRites();
        trialsMenu();
        break;
      default:
        return false;
    }
  return true;
}
