"use strict";
Object.assign(assets, {
  bruder: "bruder.webp",
  marsch: "marsch.webp",
  kerze: "kerze.webp",
  messe: "messe.webp",
  rueste: "rueste.webp",
  stimme: "stimme.webp",
  urteil: "urteil.webp",
  ewig: "ewig.webp",
  panzer: "panzer.webp",
  zwist: "zwist.webp",
  bann: "bann.webp",
});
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

const pages = (prefix, pos, len) =>
  '<div class="turn">' +
  btn(prefix + ((pos + len - 1) % len), "‹") +
  "<small>" +
  (pos + 1) +
  " / " +
  len +
  "</small>" +
  btn(prefix + ((pos + 1) % len), "›") +
  "</div>";
function panel(viewName, html, background, go = "trials") {
  ritualBack = go;
  show(viewName, html, background);
}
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
function awards() {
  const titles = [
    [legacy.achieved.flawless, "Der Unberührte"],
    [legacy.achieved.fifty, "Blutrausch"],
    [volumes.every((_, i) => progress(i).endings), "Herr der neun Nächte"],
    [legacy.achieved.plate, "Glockenbrecher"],
    [legacy.achieved.mass, "Meister der Stille"],
    [legacy.achieved.path, "Der letzte Läuter"],
    [legacy.achieved.shadow, "Zwei Stimmen"],
    [unlocks() >= 45, "Hüter des Buches"],
  ];
  panel(
    "codex",
    eyebrow("Titel · " + titles.filter((t) => t[0]).length + " / 8") +
      "<h2>Ehrenzeichen</h2><div class='honours'>" +
      titles
        .map(
          ([v, t], i) =>
            '<div class="' +
            (v ? "earned" : "") +
            '">' +
            (v ? "◆ " : "◇ ") +
            t +
            "<small>" +
            [
              "Makelloser Sieg",
              "50 Treffer in Folge",
              "Alle Kapitel abschließen",
              "Panzer brechen",
              "Totenmesse beenden",
              "Prozession bestehen",
              "Bruder besiegen",
              "45 Wächter besiegen",
            ][i] +
            "</small></div>",
        )
        .join("") +
      "</div>" +
      back("folio" + folio),
    "saal",
    "folio" + folio,
  );
}
function trialsMenu() {
  resetTrial();
  if (music.index !== 0) music.play(0, 0.82);
  const tiles = trials
    .map(
      ([key, title, art], i) =>
        '<button class="volume" data-action="trial-' +
        key +
        '"><img alt="" src="' +
        assets[art] +
        '"><em>' +
        roman[i] +
        "</em><span><b>" +
        title +
        "</b><small>" +
        [
          legacy.journey ? "Reise fortsetzen" : "18 Duelle",
          "Endlos",
          "Heute",
          "10 Minuten",
          "Doppelduell",
          "Überleben",
          "Gedächtnis",
          "Rüstung",
          qualified() ? "Dein Rhythmus" : Math.min(3, unlocks()) + " / 3 Siege",
        ][i] +
        "</small></span></button>",
    )
    .join("");
  panel(
    "chapters",
    eyebrow(modes[prefs.mode] + " · " + legacy.shards + " Seelensplitter") +
      "<h2>Das verbotene Geläut</h2><div class='shelf'>" +
      tiles +
      "</div><div class='foot trialsbar'>" +
      back("home", "Zurück") +
      btn("arsenal", "Waffen", "back") +
      btn("chants", "Gegenläuten", "back") +
      btn("folio0", "Bestiarium", "back") +
      "</div>",
    "marsch",
    "home",
  );
}
function arsenal() {
  panel(
    "codex",
    eyebrow(legacy.shards + " Seelensplitter · Siege sammeln") +
      "<h2>Waffenkammer</h2><p>Für neue Reisen und Kämpfe unter Spielmodi. Urteil, Messe und Zweite Stimme haben feste Regeln.</p><div class='relics'>" +
      arms
        .map(
          ([title, desc, price, color], i) =>
            '<button data-action="equip' +
            i +
            '" ' +
            (price > legacy.shards ? "disabled" : "") +
            ' class="' +
            (legacy.weapon === i ? "worn" : "") +
            '"><b style="color:' +
            color +
            '">' +
            title +
            "</b><span>" +
            desc +
            "</span><small>" +
            (price > legacy.shards ? price + " Splitter" : legacy.weapon === i ? "Aktiv" : "Anlegen") +
            "</small></button>",
        )
        .join("") +
      "</div>" +
      back("trials", "Spielmodi"),
    "rueste",
  );
}
function bestiary(i) {
  folio = i;
  const v = volumes[i];
  let html =
    eyebrow("Buch der Verdammten · " + unlocks() + " / 45") +
    "<h2>" +
    v.title +
    "</h2>" +
    pages("folio", i, 9);
  for (let j = 0; j < 5; j++) {
    const id = i * 5 + j,
      b = keepers[id],
      s = legacy.stats[id];
    html +=
      '<button class="chapter" data-action="entry' +
      id +
      '"><img alt="" src="' +
      assets[b.art] +
      '"><b>' +
      b.name +
      "</b><small>" +
      (s && s.wins ? s.wins + " Siege" : "Lesen ›") +
      "</small></button>";
  }
  panel("codex", html + back("trials", "Spielmodi") + btn("titles", "Titel", "back"), "saal");
}
function entry(i) {
  const b = keepers[i],
    s = legacy.stats[i] || {},
    r = records[prefs.mode + "-" + i];
  panel(
    "story",
    eyebrow(b.place) +
      "<h2>" +
      b.name +
      "</h2><q>" +
      b.words +
      "</q><p>" +
      b.tip +
      "</p><small>" +
      (s.wins || 0) +
      " Siege · " +
      Math.max(s.top || 0, r ? r.score : 0) +
      " Punkte · " +
      (s.best || 0) +
      " Serie</small><p>" +
      modes.map((m, j) => ((s.modes || 0) & (1 << j) ? "◆ " : "◇ ") + m).join("　") +
      "</p>" +
      back("folio" + folio, "Zum Buch") +
      (s.perfect ? btn("engraving" + i, "Kupferstich", "back") : ""),
    b.art,
    "folio" + folio,
  );
}
function chantCode(code) {
  return code
    .split("")
    .map((n) => ["◀", "▲", "▶"][+n])
    .join(" ");
}
function hymnBook() {
  panel(
    "codex",
    eyebrow("Gegenläuten") +
      "<h2>Fünf Melodien</h2><p>Perfekte Treffer laden das Geläut. Tippe auf die volle Glocke oder drücke Q. Spiele drei Siegel mit A, S, D oder per Touch.</p><div class='spells'>" +
      chants
        .map(
          ([code, name, desc]) =>
            '<button data-action="listen' +
            code +
            '"><strong>' +
            chantCode(code) +
            "</strong><b>" +
            name +
            "</b><span>" +
            desc +
            "</span></button>",
        )
        .join("") +
      "</div><p>Tippe zum Vorhören. Im Blutrausch glühen ab 10 Treffern die Ränder. Ab 20 kommen Trommeln hinzu, ab 30 der Chor und ab 50 drei Extraschaden.</p>" +
      back("trials", "Spielmodi"),
    "bann",
  );
}
function explore(kind) {
  selectedKind = kind;
  const [, title, bg, tip] = rites[kind],
    day = dayStamp(),
    fixed = ["day", "mass", "answer"].includes(kind);
  let extra = "",
    go = main("begin", "Beginnen");
  if (kind === "twins") {
    const [a, b] = pairings[pairIndex];
    extra =
      pages("pair", pairIndex, pairings.length) +
      "<p>" +
      keepers[a].name +
      " &amp; " +
      keepers[b].name +
      "</p>";
  }
  if (kind === "day")
    extra =
      "<p>" +
      dailyOrder(day)
        .map((i) => keepers[i].name)
        .join(" · ") +
      "</p>";
  if (kind === "shadow") {
    if (!qualified()) {
      extra =
        "<p>Besiege drei verschiedene Wächter und sammle zwölf Treffer. Seit dem Update hast du " +
        unlocks() +
        " Wächter besiegt.</p>";
      go = "";
    } else extra = "<q>„Du hast mir alles beigebracht. Jeden Schlag. Jeden Ton. Jetzt hör zu.“</q>";
  }
  if (kind === "path" && legacy.journey) {
    go = main("journey", "Fortsetzen") + btn("discard", "Neue Reise", "back");
    extra = "<p>" + legacy.journey.wins + " von 18 besiegt · " + arms[legacy.journey.weapon][0] + "</p>";
  }
  if (kind === "answer")
    extra =
      "<p>Runde 1–3 unverändert · 4–6 links und rechts tauschen · 7–9 von hinten nach vorn spielen.</p>";
  if (kind === "plate") extra = "<p>Links Doppelschlag · Mitte Trugbild · Rechts Doppelschlag</p>";
  const scoreKey = boardKey(kind, day);
  const table = legacy.scores[scoreKey] || [];
  const label =
    kind === "day"
      ? new Date().toLocaleDateString("de-DE")
      : modes[kind === "path" && legacy.journey ? legacy.journey.mode : prefs.mode];
  panel(
    "story",
    eyebrow(label + (fixed || (kind === "path" && legacy.journey) ? "" : " · " + arms[legacy.weapon][0])) +
      "<h2>" +
      title +
      "</h2><p>" +
      tip +
      "</p>" +
      extra +
      go +
      back("trials", "Spielmodi") +
      (table.length ? btn("ranks", "Bestenliste", "back") : ""),
    bg,
  );
}
let lastBoard = "";
function boardKey(kind, day) {
  return kind === "day"
    ? "day" + day
    : kind + "." + (run?.mode ?? prefs.mode) + (kind === "twins" ? "." + pairIndex : "");
}
function ranks() {
  const kind = selectedKind,
    board =
      legacy.scores[view === "clear" || view === "death" ? lastBoard : boardKey(kind, dayStamp())] || [];
  panel(
    "codex",
    eyebrow("Lokale Bestenliste") +
      "<h2>" +
      rites[kind][1] +
      "</h2><div class='ranking'>" +
      board
        .slice(0, 8)
        .map(
          (s, i) =>
            "<p>" + (i + 1) + ".　" + s.score + " Punkte · " + s.wins + " Siege · " + s.best + " Serie</p>",
        )
        .join("") +
      "</div>" +
      back("trial-" + kind),
    rites[kind][2],
    "trial-" + kind,
  );
}
function resetTrial() {
  run = null;
  casting = null;
  lesson = null;
  ritualBack = "";
  if (music) {
    music.rite = null;
    music.locked = false;
    music.fury = 0;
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
function roadNode(n) {
  if (n.stop != null)
    return [
      stops[n.stop][0],
      stops[n.stop][1],
      ["rueste", "hain", "glocke", "bann", "urteil", "saal", "kerze", "ewig", "panzer"][n.stop],
    ];
  const b = keepers[n.enemy];
  return [b.name, n.elite ? "Elite · +4 Münzen" : "Wächter · +2 Münzen", b.art];
}
function satchel() {
  return (
    '<p class="satchel">' +
    run.hp +
    " / " +
    run.max +
    " Leben　·　" +
    run.coins +
    " Münzen　·　" +
    run.wins +
    " Siege</p>"
  );
}
function roadmap() {
  const route = itinerary(run.seed),
    row = route[run.step];
  if (!row) return endTrial(true);
  const branch = row
    .map((n, i) => {
      const [name, desc, art] = roadNode(n);
      return (
        '<button class="fork" data-action="fork' +
        i +
        '"><img src="' +
        assets[art] +
        '" alt=""><b>' +
        name +
        "</b><span>" +
        desc +
        "</span></button>"
      );
    })
    .join("");
  const district = Math.floor(run.step / 3);
  const ribbon = Array.from(
    { length: 9 },
    (_, i) =>
      '<i class="' +
      (i === district ? "active" : i < district ? "past" : "future") +
      '">' +
      roman[i] +
      "</i>",
  ).join("");
  const next = route[run.step + 1];
  panel(
    "road",
    eyebrow("Die Prozession · " + modes[run.mode]) +
      "<h2>" +
      volumes[Math.floor(route[district * 3][0].enemy / 5)].title +
      "</h2>" +
      satchel() +
      '<div class="ribbon">' +
      ribbon +
      '</div><div class="forks">' +
      branch +
      "</div><small>" +
      (next ? "Danach · " + next.map((n) => roadNode(n)[0]).join(" / ") : "Das letzte Tor") +
      "</small><div>" +
      back("trials", "Reise ruhen lassen") +
      btn("pack", "Inventar", "back") +
      "</div>",
    "marsch",
  );
}
function pack() {
  panel(
    "codex",
    eyebrow("Deine Reise") +
      "<h2>" +
      arms[run.weapon][0] +
      "</h2><p>" +
      arms[run.weapon][1] +
      "</p>" +
      satchel() +
      run.items.map((i) => "<p>" + boons[i][0] + " · " + boons[i][1] + "</p>").join("") +
      run.curses.map((i) => "<p>" + hexes[i].join(" · ") + "</p>").join("") +
      back("journey"),
    "rueste",
    "journey",
  );
}
function fork(i) {
  const n = itinerary(run.seed)[run.step][i];
  run.awaiting = n;
  storeRites();
  routeEvent(n);
}
function routeEvent(n) {
  if (n.enemy != null) {
    const b = keepers[n.enemy];
    return panel(
      "story",
      eyebrow(n.elite ? "Elite · Stärkere Rüstung" : "Die Prozession") +
        "<h2>" +
        b.name +
        "</h2>" +
        satchel() +
        "<p>" +
        b.tip +
        "</p>" +
        main("bout", "Kämpfen") +
        back("trials", "Später"),
      b.art,
    );
  }
  const [name, hint, bg] = roadNode(n);
  let actions = "";
  if (n.stop === 0 || n.stop === 2 || n.stop === 5) actions = prizes(false, n.stop === 0 ? 3 : 0);
  if (n.stop === 3) actions = prizes(true);
  if (n.stop === 1) actions = main("rest", "Trinken");
  if (n.stop === 4 && run.hp > 1) actions = main("blood", "Opfern");
  if (n.stop === 6)
    actions = (run.coins >= 2 ? btn("give", "2 Münzen für 2 Leben") : "") + btn("rob", "Drei Münzen nehmen");
  if (n.stop === 7) actions = main("coin", "Münze werfen");
  if (n.stop === 8) actions = prizes(false, 2) + btn("lastCurse", "Fluch wählen");
  panel(
    "codex",
    eyebrow("Wegstation") +
      "<h2>" +
      name +
      "</h2>" +
      satchel() +
      "<p>" +
      hint +
      "</p>" +
      actions +
      back("pass", "Weiterziehen"),
    bg,
  );
}
function prizes(curse, cost = 0) {
  const picks = offerList(run, curse),
    list = curse ? hexes : boons;
  return (
    picks
      .map(
        (i) =>
          '<button class="option" data-action="prize-' +
          Number(curse) +
          "-" +
          i +
          "-" +
          cost +
          '" ' +
          (cost > run.coins ? "disabled" : "") +
          "><span><b>" +
          list[i][0] +
          (cost ? " · " + cost + " Münzen" : "") +
          "</b>" +
          list[i][1] +
          "</span></button>",
      )
      .join("") || "<p>Bereits alles gefunden.</p>"
  );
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
function darkOffer(curse) {
  panel(
    "codex",
    eyebrow("Die Wahl") +
      "<h2>" +
      (curse ? "Verfluchte Gabe" : "Segen") +
      "</h2>" +
      prizes(curse) +
      btn(curse ? "light" : "dark", curse ? "Zum Segen" : "Zum Fluch", "back") +
      back("pass", "Verzichten"),
    "bann",
  );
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
  music.rite = duel;
  music.fury = duel.combo;
  music.play(level + 1, duel.beat, duel);
  music.effect("start");
  trialHud();
  refresh();
}
function resolveBout() {
  const r = run,
    d = duel,
    k = r.kind;
  music.rite = null;
  music.fury = 0;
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
    music.play(0, 0.82);
    return advance();
  }
  if (k === "night" && r.wins % 5 === 0) {
    music.play(0, 0.82);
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
  music.play(0, 0.82);
  const name = win
    ? {
        path: "Das Tor steht offen",
        mass: "Der letzte Akkord",
        shadow: "Zwei Stimmen",
        answer: "Das Echo verstummt",
      }[k] || "Bann gebrochen"
    : k === "wax"
      ? "Erloschen"
      : "Gefallen";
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
        ? "<q>Zum ersten Mal seit dem Brand schlägt er einen Ton, den du ihm nie gezeigt hast.</q>"
        : k === "answer"
          ? "<p>" + d.hits + " von " + d.count + " Tönen · " + d.failed + " Fehler</p>"
          : "<p>" + r.wins + " Siege · " + legacy.shards + " Seelensplitter</p>";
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
          (k === "wax" ? "Die Kerze ist erloschen." : "Keine Leben mehr.") +
          " Runde " +
          (k === "answer" ? d.lastRound + 1 : r.wins + 1) +
          " · " +
          d.failed +
          " Fehler im Duell</p>"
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
          eyebrow("Prozession") +
            "<h2>Reise aufgeben?</h2><p>Die laufende Reise endet. Deine Waffen und Seelensplitter bleiben.</p>" +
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
          eyebrow("Am letzten Tor") + "<h2>Fluch wählen</h2>" + prizes(true) + back("journey", "Zum Handel"),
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
function pauseTrial() {
  show(
    "paused",
    eyebrow(rites[run.kind][1]) +
      "<h2>Unterbrochen</h2><p>" +
      pauseHint() +
      "</p>" +
      (run.kind === "path" ? "<p>Abbrechen beendet deine Reise.</p>" : "") +
      main("resume", "Weiter") +
      back("leave", "Abbrechen"),
    duel.boss.art,
  );
}
function clearTrialHud() {
  byId("extra").innerHTML = "";
  art.style.filter = "";
  art.replaceChildren();
  delete hud.dataset.kind;
}
function trialHud() {
  clearTrialHud();
  const d = duel;
  hud.dataset.kind = d.kind;
  if (d.foes)
    for (const id of run.pair) {
      const layer = document.createElement("div");
      layer.className = "twin";
      layer.style.backgroundImage = 'url("' + assets[keepers[id].art] + '")';
      art.append(layer);
    }
  byId("extra").innerHTML =
    (["mass", "answer"].includes(d.kind) ? "" : '<button id="invoke" aria-label="Gegenläuten"></button>') +
    (d.foes ? '<div id="targets"><button></button><button></button></div>' : "") +
    '<div id="chant"></div>';
  if (byId("invoke")) byId("invoke").onclick = toggleCast;
  if (d.foes) Array.from(byId("targets").children).forEach((el, i) => (el.onclick = () => aim(i)));
}
function aim(i) {
  if (!duel.foes || !duel.foes[i] || casting || duel.done) return;
  duel.target = i;
  music.effect("tick", i * 2);
  riteRefresh();
}
function riteRefresh() {
  const d = duel,
    k = d.kind,
    button = byId("invoke");
  if (button) {
    button.disabled = !d.ready && !casting;
    button.textContent = casting
      ? "Abbrechen"
      : d.ready
        ? "◆ Läuten · Q"
        : d.ward
          ? "◆ Bann " + d.ward
          : "◇ " + d.energy + " / " + d.need;
  }
  if (d.foes)
    Array.from(byId("targets").children).forEach((el, i) => {
      el.disabled = !d.foes[i];
      el.classList.toggle("aim", d.target === i);
      el.textContent = (d.target === i ? "◆ " : "") + keepers[run.pair[i]].name + " · " + d.foes[i];
      art.children[i].style.opacity = d.foes[i] ? 1 : 0;
    });
  if (["night", "wax", "day", "path"].includes(k))
    byId("name").textContent = run.wins + 1 + " · " + d.boss.name;
  if (k === "mass")
    byId("blood").textContent = clockLabel(Math.max(0, Math.min(600, Math.ceil(600 - time()))));
  if (k === "wax") byId("blood").textContent = "Wachs " + Math.ceil(d.wax * 100) + " %";
  if (k === "day" || d.cursed(3)) byId("boon").textContent = "";
  if (d.combo >= 10) byId("points").lastElementChild.textContent = "✦ " + d.combo + " ×";
}
function toggleCast() {
  if (casting) return closeCast();
  if (!duel.ready || duel.done) return;
  casting = { at: music.c.currentTime, t: time(), song: "" };
  music.locked = true;
  music.bus.gain.setTargetAtTime(0.17, casting.at, 0.05);
  byId("chant").innerHTML =
    '<b id="sequence"></b>' +
    chants.map(([seq, name]) => "<span>" + chantCode(seq) + "　" + name + "</span>").join("");
  chantPrompt();
  riteRefresh();
}
function chantPrompt() {
  byId("sequence").textContent = chantCode(casting.song) + " ◇".repeat(3 - casting.song.length);
}
function closeCast() {
  music.start += music.c.currentTime - casting.at;
  music.locked = false;
  casting = null;
  music.bus.gain.setTargetAtTime(1, music.c.currentTime, 0.05);
  byId("chant").innerHTML = "";
  riteRefresh();
}
function tempo(b) {
  const now = music.c.currentTime - outputDelay(music, performance.now());
  music.start = now - ((now - music.start) * b) / music.beat;
  music.beat = b;
}
function chantTap(l) {
  sing(l, music.c.currentTime);
  casting.song += l;
  if (casting.song.length < 3) return chantPrompt();
  const { song, t } = casting;
  closeCast();
  const id = counterLane(song);
  if (id < 0) {
    impact(l, "#ffc5a1", 0.5, "Verklungen");
    return;
  }
  if (id === 1 && (duel.kind === "day" || duel.cursed(3))) {
    impact(l, "#ff8065", 0.4, "Heilung versiegelt");
    return;
  }
  if (!duel.cast(song, t)) return;
  if (id === 2) tempo(duel.beat * 2);
  legacy.spells.push(song);
  legacy.spells = legacy.spells.slice(-3);
  impact(l, "#ffcc7c", 2, chants[id][1]);
  music.effect("bell");
  refresh();
}
function specialEvent(type, n) {
  const d = duel;
  if (d.kind === "day" && n && run.lostLives.length < d.max - d.hp) {
    const cause = {
      trap: "Trugbild getroffen",
      wrong: "Falsche Seite",
      late: "Einsatz verpasst",
      short: n.ice ? "Frost zu früh gelöst" : "Zu kurz gehalten",
      frozen: "Frost zu spät gelöst",
    }[type];
    if (cause) {
      const lane = ["links", "Mitte", "rechts"][n.lane];
      run.lostLives.push("Runde " + (run.wins + 1) + " · " + cause + " (" + lane + ")");
    }
  }
  if (type === "win" || type === "loss") {
    if (type === "loss" && run.kind === "path") {
      legacy.journey = null;
      storeRites();
    }
    d.finishedAt = performance.now();
    music.effect(type);
    refresh();
    waiting = setTimeout(resolveBout, 650);
    return true;
  }
  if (["shatter", "reflected", "reborn"].includes(type)) {
    if (type === "shatter") d.broken = { at: performance.now(), lane: n.lane };
    music.effect("bell");
    impact(
      n.lane,
      "#9cf8ff",
      1.6,
      { shatter: "Zerbrochen", reflected: "Gespiegelt", reborn: "Wiederkehr" }[type],
    );
    refresh();
    return true;
  }
  if (["hit", "perfect", "bell"].includes(type)) {
    const l = n.lane;
    if (d.kind === "mass" || d.kind === "answer")
      sing(l, music.c.currentTime, d.kind === "mass" ? n.bar : undefined);
    else {
      const [, , , color, ratio] = arms[d.weapon];
      music.tone(
        music.fx,
        music.c.currentTime,
        (340 + l * 90) * ratio,
        0.135,
        0.32,
        d.weapon % 2 ? "bow" : "triangle",
        0.005,
        (l - 1) * 0.52,
        110 * ratio,
      );
      if (d.weapon && !prefs.reduced) impact(l, color, 0.45, "");
    }
  } else if (d.combo === 0 && music.fury >= 10) heart(music, music.fx, music.c.currentTime);
  return false;
}
// The score and combat share one transport, including the half-speed spell.
function heart(m, bus, t) {
  m.tone(bus, t, 91, 0.38, 0.26, "sine", 0.009, 0, 38);
  m.tone(bus, t + 0.17, 70, 0.24, 0.21, "sine", 0.012, 0, 28);
}
function massRoot(bar) {
  const cycle = [0, -2, -5, -4, 0, 3, -2, -5];
  return 73.416 * 2 ** (cycle[bar % 8] / 12);
}
const answerHz = [293.66, 349.23, 440];
function sing(l, t, bar) {
  const hz = bar == null ? answerHz[l] : massRoot(bar) * [4, 4.757, 6][l];
  music.tone(music.fx, t, hz, 0.22, 1.3, "voice", 0.04, (l - 1) * 0.52);
  music.tone(music.fx, t, hz * 2, 0.105, 1.1, "sine", 0.004, (1 - l) * 0.46);
}
function scoreRite(m, d, s, t, b, tone) {
  const i = s % 16,
    bar = Math.floor(s / 16);
  if (d.kind === "mass") {
    if (bar >= 120) return true;
    const j = movements.findIndex((x) => bar < x[2]),
      root = massRoot(bar);
    if (i === 0) {
      tone(root, 0.27, 5.3, "bow", 0.45, -0.22);
      tone(root * 1.5, 0.165, 5.7, "voice", 0.58, 0.22);
      if (bar % 4 === 0) m.toll(m.bus, t, root * 2, 0.16);
    }
    if (j === 4) {
      if (i === 8) tone(root * 4, 0.08, 4.5, "voice", 1.3, 0.34);
      return true;
    }
    if (i % 4 === 0)
      tone(root * [2, 3, 2.38, 1.5][i / 4], 0.14, b * 3, "triangle", 0.014, i % 8 ? 0.5 : -0.5);
    if (j >= 1 && i % 2 === 0)
      tone(root * [2, 3, 4, 3][(i / 2) % 4], 0.097, b * 1.38, "bow", 0.07, i % 4 ? 0.32 : -0.32);
    if (j === 2 || j === 5) {
      if ([0, 4, 6, 10, 12, 15].includes(i)) {
        tone(125, 0.4, 0.32, "sine", 0.003, 0, 37);
        tone(570, 0.15, 0.23, "noise", 0.003, 0.1, 80);
      }
      if (i % 2) tone(3610, 0.062, 0.1, "noise", 0.003, -0.3, 990);
    }
    if (j >= 3 && i % 8 === 0)
      for (let v of [2, 3, 4.757]) tone(root * v, 0.095, 3.8, "voice", 0.6, v - 3 > 0 ? 0.6 : -0.6);
    return true;
  }
  if (d.kind === "answer") {
    if (i === 0) tone(73.416, 0.13, 8 * b, "bow", 0.47);
    if (s % 2 === 0) {
      const frame = d.answerAt(s * d.beat * 0.5);
      if (frame.phase === "ready") tone(430, 0.21, 0.17, "triangle", 0.003, 0, 180);
      else
        tone(
          frame.phase === "reply" ? 1120 : 800,
          frame.phase === "reply" ? 0.19 : 0.09,
          0.095,
          "triangle",
          0.003,
          0,
          350,
        );
      if (frame.phase === "call") {
        const l = frame.lane,
          hz = answerHz[l];
        tone(hz, 0.29, 0.88, "voice", 0.017, (l - 1) * 0.55);
        tone(hz * 2, 0.12, 0.8, "sine", 0.004, (1 - l) * 0.4);
      }
    }
    return true;
  }
  if (d.kind === "shadow") {
    const n = d.notes.find((n) => Math.abs(n.time - s * d.beat * 0.5) < 0.004);
    if (n) tone([146.83, 174.61, 220][n.lane], 0.19, b * 1.5, "voice", 0.028, (n.lane - 1) * 0.65);
  }
  if (d.foes && i % 4 === 0 && d.foes.every(Boolean)) {
    const side = d.twinSide(s);
    tone(roots[1 + d.plan.pair[1 - side]] * 3, 0.11, 1.5, "bow", 0.1, side ? 0.63 : -0.63);
  }
  if (m.fury >= 20 && [0, 3, 6, 8, 11, 14].includes(i)) tone(160, 0.22, 0.21, "sine", 0.004, 0, 41);
  if (m.fury >= 30 && i % 8 === 0) tone(roots[m.index] * (i ? 3 : 2), 0.21, b * 5, "voice", 0.31);
  if (m.fury >= 50 && i % 2 === 1) tone(4900, 0.085, 0.12, "noise", 0.005, 0.3, 1100);
  if (d.kind === "wax" && d.wax < 0.35 && i % 4 === 0) heart(m, m.bus, t);
  return false;
}
function trialFrame(t) {
  const d = duel;
  music.fury = d.combo;
  if (!casting && d.slowUntil && t >= d.slowUntil) {
    tempo(d.beat);
    d.slowUntil = 0;
  }
  if (d.kind === "wax") {
    const v = Math.ceil(d.wax * 100);
    if (v !== d.shine) {
      d.shine = v;
      art.style.filter = "brightness(" + (0.14 + 0.0086 * v) + ")";
      byId("blood").textContent = "Wachs " + v + " %";
      music.shade.frequency.setTargetAtTime(240 + 19760 * d.wax * d.wax, music.c.currentTime, 0.12);
    }
  }
  if (d.kind === "mass") {
    const bar = Math.max(0, Math.floor(t / 5)),
      i = movements.findIndex((m) => bar < m[2]);
    if (i >= 0) byId("name").textContent = roman[i] + " · " + movements[i][0];
    byId("blood").textContent = clockLabel(Math.max(0, Math.min(600, Math.ceil(600 - t))));
    for (const el of byId("health").children) el.style.transform = "scaleX(" + d.enemy / 600 + ")";
  }
  if (d.foes) {
    const n = d.notes.find((n) => !n.state);
    if (n)
      for (let j = 0; j < 2; j++) byId("targets").children[j].classList.toggle("attacks", j === n.source);
  }
}
function drawAnswer(t) {
  const d = duel,
    { phase, round, slot, pulse, lane } = d.answerAt(t),
    c = d.calls[round];
  const cue = {
    listen: "Gleich geht’s los",
    call: "Höre",
    ready: "Ein Schlag Pause",
    reply: "Jetzt du",
    rest: "Nachklang",
  }[phase];
  const rule = ["Wie gehört", "Links und rechts tauschen", "Rückwärts spielen"][c.rule];
  label("Runde " + (round + 1) + " / 9  ·  " + rule, W / 2, H * 0.313, Math.max(14, U * 0.043), "#fff0ce");
  label(cue, W / 2, H * 0.425, U * 0.062, phase === "reply" ? "#adffe4" : "#ffe6a5", "Requiem");
  for (let j = 0; j < c.song.length; j++) {
    const result = c.results?.[j],
      current = (phase === "call" || phase === "reply") && j === slot;
    const color = result === false ? "#ff876d" : result ? "#9efbd8" : current ? "#fff" : "#c29964";
    label(
      result === false ? chantCode(String(c.answer[j])) : result ? "◆" : current ? "●" : "◇",
      W / 2 + (j - (c.song.length - 1) / 2) * R * 0.77,
      H * 0.53,
      R * (current ? 0.56 : 0.4),
      color,
    );
  }
  for (const a of lanes) {
    sigil(a, t, null);
    ctx.save();
    ctx.translate(laneX(a), Y);
    if (phase === "call" && a === lane && pulse < 0.82) {
      glow(0, 0, R * 2.7, "#ffab40", 1 - pulse);
      ring(R * (1.02 + 0.27 * pulse), "#fff4bf", 4);
      label(chantCode(String(a)), 0, -1.52 * R, R * 0.64, "#fff7dd");
    } else if (phase === "ready" || phase === "reply") {
      const wait = phase === "ready" ? 1 - pulse : Math.min(pulse, 1 - pulse);
      ring(
        R * (1.07 + wait * 0.63),
        phase === "reply" && wait * d.beat <= d.window ? "#a5ffe9" : "#ffe6a5",
        3,
      );
    }
    ctx.restore();
  }
  if (toastTime > 0 && phase !== "call") label(toast, W / 2, H * 0.61, U * 0.044, toastHue);
}
function trialArena(t, now) {
  const d = duel;
  if (d.kind === "answer") return drawAnswer(t);
  if (d.combo >= 10) {
    const intensity = Math.min(0.52, d.combo * 0.01);
    for (const x of [0, W]) {
      glow(x, H * 0.54, U * 0.68, "#ef290c", intensity);
      if (d.combo >= 50)
        for (let j = 0; j < 6; j++) {
          const y = H * (0.12 + j * 0.157),
            dir = x ? -1 : 1;
          let sx = x,
            sy = y;
          for (let i = 1; i <= 7; i++) {
            const nx = sx + dir * U * 0.024,
              ny = sy + Math.sin(j * 13 + i * 4) * R * 0.51;
            line(sx, sy, nx, ny, 2, "#fdb273bb");
            sx = nx;
            sy = ny;
          }
        }
    }
  }
  if (d.broken && !prefs.reduced) {
    const q = (now - d.broken.at) / 800,
      l = d.broken.lane;
    if (q >= 0 && q < 1) {
      const x = W / 2 + (l - 1) * U * 0.194,
        y = H * (l === 1 ? 0.186 : 0.254);
      ctx.save();
      ctx.globalAlpha = 1 - q;
      for (let i = 0; i < 20; i++) {
        const a = (i * TAU) / 20,
          r = R * (0.5 + q * ((i % 4) + 1));
        const sx = x + Math.sin(a) * r,
          sy = y + Math.cos(a) * r + q * q * R * 2;
        poly(
          [sx, sy, sx + R * 0.24 * Math.cos(a), sy + R * 0.2, sx + R * 0.16, sy - R * 0.23],
          "#ffdc84",
          "#8a4610",
        );
      }
      ctx.restore();
    }
  }
  if (d.shell)
    for (const l of lanes) {
      const hp = d.shell[l];
      if (!hp) continue;
      const x = W / 2 + (l - 1) * U * 0.194,
        y = H * (l === 1 ? 0.186 : 0.254),
        size = Math.min(R * 0.68, H * 0.058);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(size, size);
      glow(0, 0, 2, "#ffc778", 0.28);
      poly([-1, -0.8, 0, -1.16, 1, -0.8, 0.82, 0.59, 0, 1.14, -0.82, 0.59], "#191317ed", "#e3bb79", 0.06);
      ring(0.75, "#a58259", 0.045);
      ring(0.85, "#fff3b1", 0.086, -TAU / 4, TAU * (hp / [9, 12, 9][l] - 0.25));
      ctx.restore();
      label(String(hp), x, y, size * 0.93, "#fff3ce");
    }
  if (d.kind === "wax") {
    const x = W * 0.5,
      y = H * 0.25;
    glow(x, y, U * 0.27, "#ff8b21", d.wax * 0.49);
    line(x - U * 0.13, y, x + U * 0.13, y, 4, "#5b3325");
    line(x - U * 0.13, y, x + U * (d.wax * 0.26 - 0.13), y, 4, "#ffe8ae");
  }
  if (d.slowUntil) label("Zeitbruch", W * 0.5, H * 0.29, U * 0.035, "#91eeff");
  if (casting) {
    for (let l of lanes) sigil(l, t, null);
    return;
  }
  arena(t, now);
}
// Silhouette, reach and sound are tied to the equipped weapon.
function weaponTrail(a, x, y, ex, ey) {
  const arm = a.arm,
    col = arms[arm][3],
    width = R * (1 - a.t * 0.55);
  ctx.shadowColor = col;
  ctx.fillStyle = col;
  ctx.strokeStyle = "#fff6d5";
  ctx.lineWidth = 1.2;
  if (arm === 4) {
    const r = R * (0.2 + 2.6 * a.t);
    ctx.translate(ex, ey);
    for (let i = 1; i <= 3; i++) ring((r * i) / 3, col, width * 0.055);
    for (let i = 0; i < 8; i++) {
      ctx.rotate(TAU / 8);
      poly([0, -r, -width * 0.04, -r * 0.45, 0, -r * 0.24, width * 0.04, -r * 0.45], col);
    }
    return;
  }
  if (arm === 6) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let i = 1; i <= 48; i++) {
      const p = i / 48,
        px = x + (ex - x) * p + Math.sin(p * 15 - a.t * 7) * width * 0.61 * Math.sin(Math.PI * p),
        py = y + (ey - y) * p;
      ctx.lineTo(px, py);
      if (i % 6 === 0) {
        ctx.lineTo(px + width * 0.24, py - width * 0.15);
        ctx.lineTo(px, py);
      }
    }
    ctx.lineWidth = width * 0.045;
    ctx.strokeStyle = col;
    ctx.stroke();
    return;
  }
  const bend = [0, 0.14, 0.08, 0.54, 0, -0.32, 0][arm],
    size = [1, 0.085, 0.38, 0.27, 0, 0.2, 0][arm];
  for (const side of arm === 1 || arm === 5 ? [-1, 1] : [1]) {
    const cx = W * 0.5 + U * bend * side * a.side,
      cy = H * (arm === 3 ? 0.16 : 0.53),
      sx = x + (side < 0 ? -width * 0.54 : 0);
    ctx.beginPath();
    ctx.moveTo(sx, y);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.quadraticCurveTo(cx + width * size * side, cy + width * size, sx, y);
    ctx.fill();
    ctx.stroke();
  }
}
