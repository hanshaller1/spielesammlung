"use strict";
// Taktwerk: the menus of the game modes. Every word comes from the
// game's "say" table in worte.js.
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
function awards() {
  const earned = [
    legacy.achieved.flawless,
    legacy.achieved.fifty,
    volumes.every((_, i) => progress(i).endings),
    legacy.achieved.plate,
    legacy.achieved.mass,
    legacy.achieved.path,
    legacy.achieved.shadow,
    unlocks() >= 45,
  ];
  panel(
    "codex",
    eyebrow("Titel · " + earned.filter(Boolean).length + " / 8") +
      "<h2>Ehrenzeichen</h2><div class='honours'>" +
      say.titles
        .map(
          ([title, hint], i) =>
            '<div class="' +
            (earned[i] ? "earned" : "") +
            '">' +
            (earned[i] ? "◆ " : "◇ ") +
            title +
            "<small>" +
            hint +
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
  music.enter("modi");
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
          legacy.journey ? "Reise fortsetzen" : say.tiles[0],
          ...say.tiles.slice(1, 8),
          qualified() ? "Dein Rhythmus" : Math.min(3, unlocks()) + " / 3 " + say.done,
        ][i] +
        "</small></span></button>",
    )
    .join("");
  panel(
    "chapters",
    eyebrow(modes[prefs.mode] + " · " + legacy.shards + " " + say.shards) +
      "<h2>" + say.modesTitle + "</h2><div class='shelf'>" +
      tiles +
      "</div><div class='foot trialsbar'>" +
      back("home", "Zurück") +
      btn("arsenal", say.arsenal, "back") +
      btn("chants", say.spells, "back") +
      btn("folio0", say.book, "back") +
      "</div>",
    "marsch",
    "home",
  );
}
function arsenal() {
  panel(
    "codex",
    eyebrow(legacy.shards + " " + say.shards + " · " + say.arsenalHead) +
      say.arsenalIntro + "<div class='relics'>" +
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
            (price > legacy.shards ? price + say.shard : legacy.weapon === i ? "Aktiv" : "Anlegen") +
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
    eyebrow(say.bookHead + " · " + unlocks() + " / 45") +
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
      (s && s.wins ? s.wins + say.beaten : "Lesen ›") +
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
      " " + say.rounds + " · " +
      Math.max(s.top || 0, r ? r.score : 0) +
      " Punkte · " +
      (s.best || 0) +
      " Serie</small><p>" +
      modes.map((m, j) => ((s.modes || 0) & (1 << j) ? "◆ " : "◇ ") + m).join("　") +
      "</p>" +
      back("folio" + folio, "Zum Buch") +
      (s.perfect ? btn("engraving" + i, say.engraving, "back") : ""),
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
    eyebrow(say.spells) +
      say.spellsIntro + "<div class='spells'>" +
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
      "</div>" + say.rushHint +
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
"<p>" + say.shadowLocked + " " + unlocks() + " " + say.shadowProgress + "</p>";
      go = "";
    } else extra = say.shadowQuote;
  }
  if (kind === "path" && legacy.journey) {
    go = main("journey", "Fortsetzen") + btn("discard", "Neue Reise", "back");
    extra = "<p>" + legacy.journey.wins + say.ofRoute + arms[legacy.journey.weapon][0] + "</p>";
  }
  if (kind === "answer")
    extra =
      say.answerHint;
  if (kind === "plate") extra = say.plateHint;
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
            "<p>" + (i + 1) + ".　" + s.score + " Punkte · " + s.wins + " " + say.rounds + " · " + s.best + " Serie</p>",
        )
        .join("") +
      "</div>" +
      back("trial-" + kind),
    rites[kind][2],
    "trial-" + kind,
  );
}
function roadNode(n) {
  if (n.stop != null)
    return [
      stops[n.stop][0],
      stops[n.stop][1],
      ["rueste", "hain", "glocke", "bann", "urteil", "saal", "kerze", "ewig", "panzer"][n.stop],
    ];
  const b = keepers[n.enemy];
  return [b.name, n.elite ? say.elite : say.usual, b.art];
}
function satchel() {
  return (
    '<p class="satchel">' +
    run.hp +
    " / " +
    run.max +
    " " + say.lives + "　·　" +
    run.coins +
    " Münzen　·　" +
    run.wins +
    " " + say.rounds + "</p>"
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
    eyebrow(rites.path[1] + " · " + modes[run.mode]) +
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
function routeEvent(n) {
  if (n.enemy != null) {
    const b = keepers[n.enemy];
    return panel(
      "story",
      eyebrow(n.elite ? say.eliteHint : rites.path[1]) +
        "<h2>" +
        b.name +
        "</h2>" +
        satchel() +
        "<p>" +
        b.tip +
        "</p>" +
        main("bout", say.fight) +
        back("trials", "Später"),
      b.art,
    );
  }
  const [name, hint, bg] = roadNode(n);
  let actions = "";
  if (n.stop === 0 || n.stop === 2 || n.stop === 5) actions = prizes(false, n.stop === 0 ? 3 : 0);
  if (n.stop === 3) actions = prizes(true);
  if (n.stop === 1) actions = main("rest", "Trinken");
  if (n.stop === 4 && run.hp > 1) actions = main("blood", say.sacrifice);
  if (n.stop === 6)
    actions =
      (run.coins >= 2 && run.hp < run.max && !run.curses.includes(3)
        ? btn("give", say.give)
        : "") + btn("rob", say.take);
  if (n.stop === 7) actions = main("coin", "Münze werfen");
  if (n.stop === 8) actions = prizes(false, 2) + btn("lastCurse", say.pickCurse);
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
function darkOffer(curse) {
  panel(
    "codex",
    eyebrow("Die Wahl") +
      "<h2>" +
      (curse ? say.curse : say.gift) +
      "</h2>" +
      prizes(curse) +
      btn(curse ? "light" : "dark", curse ? say.toGift : say.toCurse, "back") +
      back("pass", "Verzichten"),
    "bann",
    // The system back button must not discard a running endless trial.
    curse ? "dark" : "light",
  );
}

