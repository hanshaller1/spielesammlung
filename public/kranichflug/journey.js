"use strict";

const finales = [
  "Die große Welle",
  "Der Drache der Nacht",
  "Das Nebeltor",
  "Der grüne Tunnel",
  "Der Gletscher bricht",
  "Der Berg erwacht",
  "Die Sternenbrücke",
  "Das Auge des Sturms",
  "Der Flug ins Licht",
];
const robes = [
  ["Reispapier", 0, "#fff9dc", "#ffedbf", "#fdf4d7", "#c7ad8a", "#d93816", "#b41b0c", "#f34519"],
  ["Jadewind", 3, "#a4f6ce", "#3eb5a5", "#e2ffdd", "#246164", "#13675d", "#108778", "#44d6aa"],
  ["Kirschblüte", 12, "#ffd7dc", "#ff9f9e", "#fff1de", "#ad5977", "#ba1846", "#9d224c", "#f06485"],
  ["Eisvogel", 27, "#bcfaff", "#60b6da", "#f2ffff", "#347596", "#144481", "#146ea6", "#38c7ef"],
  ["Nachtfalter", 54, "#514779", "#33284d", "#9775ad", "#191630", "#ffcc6d", "#312446", "#c79157"],
  ["Sonnenkranich", 81, "#ffe495", "#ef9622", "#fff6bf", "#a54923", "#be2b0d", "#ca4a13", "#ffb035"],
  ["Sternentinte", 108, "#223a50", "#10243b", "#386385", "#091625", "#9cfff2", "#1d537d", "#7dfce6"],
];
const honors = [
  ["Erste Feder", "Sammle eine Feder.", "M8 32 Q4 7 31 5 Q35 27 8 32 M6 35 L26 11 M16 23 L16 14 M16 23 L25 22"],
  [
    "Ruhige Hand",
    "Triff fünf Ringmitten in Folge.",
    "M20 5 A15 15 0 1 1 19.9 5 M20 12 A8 8 0 1 1 19.9 12 M20 18 v4",
  ],
  [
    "Windgefährte",
    "Lade Energie im Windschatten.",
    "M5 18 H27 C37 18 34 5 26 10 M8 24 H22 C32 24 30 35 23 32 M8 12 H17",
  ],
  [
    "Hinter dem Schleier",
    "Entdecke einen verborgenen Pfad.",
    "M5 8 Q20 13 35 8 M8 16 H32 M13 11 L10 34 M27 11 L30 34 M20 18 V26",
  ],
  ["Falkensturz", "Triff einen Ring im Sturzflug.", "M6 6 L20 33 L34 6 L20 17 Z M20 17 V33"],
  [
    "Morgenrot",
    "Bestehe eine Tagesstrecke.",
    "M6 29 H34 M10 24 A10 10 0 0 1 30 24 M20 5 V10 M6 11 L10 15 M34 11 L30 15 M12 34 H28",
  ],
  [
    "Drachenflug",
    "Meistere das Finale der blauen Stunde.",
    "M7 32 Q34 21 16 19 Q4 19 9 11 L20 7 L18 14 L33 12 L26 17 Q39 26 15 34 M10 11 L7 6",
  ],
  [
    "Heimkehr",
    "Vollende die neun Akte.",
    "M5 13 L14 16 L20 25 L26 16 L35 13 L28 25 L20 32 L12 25 Z M20 23 V6 L24 10",
  ],
  ["Federschatz", "Finde alle 108 Federn.", "M6 32 L13 10 L20 28 L27 10 L34 32 Z M20 5 L23 10 L20 15 L17 10 Z"],
];
function loadLocal(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || {};
  } catch {
    return {};
  }
}
function putLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
const bookKey = "kranichflug.book.v1";
function loadBook() {
  const data = loadLocal(bookKey);
  const feathers = courses.map((_, i) => (data.feathers?.[i] | 0) & 7);
  const robe = data.robe | 0;
  return {
    feathers,
    robe: robes[robe]?.[1] <= totalFeathers(feathers) ? robe : 0,
    honors: honors.map((_, i) => data.honors?.[i] === true),
    ghost: data.ghost === true,
  };
}
function featherCount(bits) {
  return (bits & 1) + ((bits >> 1) & 1) + ((bits >> 2) & 1);
}
function totalFeathers(list) {
  return list.reduce((sum, bits) => sum + featherCount(bits), 0);
}
const book = loadBook();
const featherTotal = () => totalFeathers(book.feathers);
function earn(i) {
  if (book.honors[i] || s?.zen) return;
  book.honors[i] = true;
  if (s) s.newHonors.push(honors[i][0]);
  putLocal(bookKey, book);
}
function dayNumber(date = new Date()) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}
function dailyCourse(day) {
  let seed = day;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const events = [];
  for (let i = 0; i < 24; i++) {
    const prev = events[i - 1];
    const e = endlessGate(prev, 1, rand);
    e.chapter = day % 9;
    e.wave = i < 2 ? 0 : 0.14;
    e.lift = i < 2 ? 0 : 0.13;
    e.time = prev ? prev.time + 1.08 + 0.18 * rand() : 3.2;
    e.pace = 1;
    events.push(e);
  }
  return events;
}
function decorate(e, i, level, daily = false) {
  const finale = !daily && level % 4 === 3;
  const region = e.chapter === 8 ? Math.floor(i / 5) % 8 : e.chapter;
  e.region = region;
  e.gold = i % 9 === 6;
  const types = ["flock", "flock", "mask", "bamboo", "ice", "ember", "star", "bolt"];
  e.masks.forEach((m, j) => {
    m.kind = j === 0 || region >= 3 ? types[region] : "mask";
  });
  // The drift window ends before contact. It can always be countered by steering.
  if (i >= 2 && (i % 5 === 3 || (region === 7 && i % 2) || (region === 5 && i % 3 === 0))) {
    const axis = region === 5 ? 1 : region === 7 ? 0 : i % 2;
    e.wind = [0, 0];
    e.wind[axis] = (region === 5 ? 1 : Math.sin(e.phase) > 0 ? 1 : -1) * (region === 7 ? 0.57 : 0.32);
  }
  e.wall =
    i > 2 &&
    (region === 3 || (region === 7 && i % 2 === 0) || (finale && i % 4 === 1) || (region === 2 && i % 5 === 1));
  return e;
}
function stageCourse(state) {
  const list = state.events;
  list.forEach((e, i) => decorate(e, i, state.level, state.day !== null));
  if (state.day === null)
    [0.2, 0.54, 0.86].forEach((ratio, i) => (list[Math.floor(ratio * list.length)].feather = 1 << i));
  // An optional narrow gate bends the next three rings into a tunnel.
  for (const fraction of [0.31, 0.69]) {
    const i = Math.floor(list.length * fraction),
      e = list[i];
    const from = ringX(list[i - 1], list[i - 1].time),
      center = ringX(e, e.time);
    const side = Math.sign(from - center) || Math.sign(-center) || 1;
    let x = center + side * 0.62;
    if (Math.abs(x) > 1) x = center - side * 0.62;
    // Keep a sun gate on the main path even if its slot became a fork.
    if (e.gold) list[i - 1].gold = true;
    e.gold = false;
    e.fork = {
      ...e,
      x,
      h: ringH(e, e.time),
      wave: 0,
      lift: 0,
      size: 0.67,
      gold: false,
      masks: [],
      wall: false,
      feather: 0,
    };
    e.tunnel = fraction < 0.5 ? "Wasserfall" : "Kristallhöhle";
    e.masks = [];
    e.wall = false;
    e.wind = null;
  }
}
function enterTunnel(state, e) {
  const i = state.next,
    list = state.events;
  state.tunnel = { start: e.time, end: list[i + 3].time, water: e.tunnel === "Wasserfall" };
  // Approach the original exit gradually. Bound each turn including the last one.
  let prev = e.fork.x;
  for (let j = 1; j <= 3; j++) {
    const g = list[i + j];
    const x = e.fork.x + ((ringX(list[i + 4], list[i + 4].time) - e.fork.x) * j) / 4;
    g.x = clamp(x + (j % 2 ? 0.17 : -0.17), -0.91, 0.91);
    g.x = clamp(g.x, prev - 0.76, prev + 0.76);
    prev = g.x;
    g.wave = 0.09;
    g.size = 0.72;
    g.wind = null;
    g.gold = j === 3;
    g.masks = [{ x: g.x + (g.x > 0 ? -0.68 : 0.68), h: g.h, dx: 0, dh: 0, kind: "star" }];
  }
}
function routeFocus(e, state) {
  if (!e.fork) return e;
  return Math.abs(state.pos - e.fork.x) < Math.abs(state.pos - ringX(e, e.time)) ? e.fork : e;
}
function gateLimit(e, t) {
  return (e.region === 7 ? 0.39 : 0.46) + 0.76 * clamp((e.time - t) * 1.1, 0, 1);
}
function hitWall(e, x) {
  return e.wall && Math.abs(x - ringX(e, e.time)) > gateLimit(e, e.time);
}
function perfectGate(e, x, h, l) {
  return Math.hypot(x - ringX(e, e.time), (h - ringH(e, e.time)) * 0.777) < ringRadius(e, l, false) * 0.4;
}
function guideBird(state) {
  if (state.zen || state.run || state.reunited) return null;
  const n = state.next,
    e = state.events[n];
  if (!e || n % 10 < 2 || n % 10 > 5 || state.tunnel?.end > state.t) return null;
  const prev = state.events[n - 1];
  const f = clamp((state.t - prev.time) / (e.time - prev.time) + 0.18, 0, 1);
  return [
    ringX(prev, prev.time) * (1 - f) + ringX(e, e.time) * f,
    ringH(prev, prev.time) * (1 - f) + ringH(e, e.time) * f,
  ];
}
function windForce(state) {
  const e = state.events[state.next];
  if (!e?.wind || state.boost) return null;
  const a = (e.time - state.t - 0.11) / 0.62;
  if (a <= 0 || a >= 1) return null;
  return e.wind.map((v) => v * Math.sin(Math.PI * a));
}
const traceHz = 12;
function replayKey(l, d) {
  return "kranichflug.trace.v1." + d + "." + l;
}
function readTrace(l, d) {
  const data = loadLocal(replayKey(l, d));
  if (
    !Number.isSafeInteger(data.points) ||
    data.points < 0 ||
    !Array.isArray(data.path) ||
    data.path.length < 4 ||
    data.path.length > 3000 ||
    data.path.length % 2 ||
    !data.path.every((x) => Number.isFinite(x) && Math.abs(x) <= 107)
  )
    return null;
  return data;
}
function ghostAt(path, time) {
  const f = time * traceHz,
    i = Math.floor(f) * 2;
  if (i + 3 >= path.length) return null;
  const sample = (j) => (path[j] + (path[j + 2] - path[j]) * (f % 1)) / 100;
  return [sample(i), sample(i + 1), (path[i + 2] - path[i]) * 0.017];
}
function startJourney(state, options) {
  state.day = options.day ?? null;
  state.zen = !!options.zen;
  state.campaign = !state.run && !state.zen && state.day === null;
  state.options = options;
  state.newHonors = [];
  state.wavePressure = 0;
  state.skyTime = 0;
  state.points = 0;
  state.perfect = state.chain = state.draftTime = state.dive = state.elapsed = state.found = 0;
  state.path = [];
  if (state.zen) {
    state.speed = 0.65;
    state.events = makeCourse(state.level, 0);
    state.events.forEach((e) => {
      e.masks = [];
      e.time *= 1.32;
    });
    state.altitudeHelp = state.diamondHelp = state.dottedHelp = false;
    state.goal = null;
  } else if (!state.run) {
    if (!state.campaign) {
      state.events = dailyCourse(state.day);
      state.goal = 18;
    } else state.record = readTrace(state.level, state.difficulty);
    stageCourse(state);
  }
}
function stepJourney(state, dt) {
  state.skyTime += dt;
  if (state.zen) return;
  const wind = windForce(state);
  if (wind) {
    state.target = clamp(state.target + dt * wind[0], -1.06, 1.06);
    state.targetHeight = clamp(state.targetHeight + dt * wind[1], -1.06, 1.06);
  }
  if ((state.pitch < -0.72 || state.targetHeight - state.height < -0.47) && state.height > -0.97 && !state.reunited)
    state.dive = 0.49;
  else state.dive = Math.max(0, state.dive - dt);
  state.elapsed += dt / (state.dive ? 1.19 : 1);
  if (state.campaign && state.path.length / 2 <= state.elapsed * traceHz)
    state.path.push(Math.round(state.pos * 100), Math.round(state.height * 100));
  const bird = guideBird(state);
  state.drafting = bird && Math.hypot(state.pos - bird[0], state.height - bird[1]) < 0.33;
  state.draftTime = state.drafting ? state.draftTime + dt : 0;
  if (state.draftTime >= 0.5 && !state.boost && state.charge < 3) {
    state.charge++;
    state.draftTime = 0;
    earn(2);
    hint("Windschatten · +1 Energie", 0.7);
    hud();
  }
}
function ringPrize(e, alternate) {
  const gate = alternate ? e.fork : e;
  const center = perfectGate(gate, s.pos, s.height, s.level);
  s.chain = center ? s.chain + 1 : 0;
  if (center) s.perfect++;
  if (s.chain === 5) earn(1);
  if (s.dive) earn(4);
  let bonus = center ? 50 : 0;
  let message = center ? "Perfekt · +50" : "";
  if (gate.gold) {
    s.charge = 3;
    bonus += 150;
    message = "Gold · +" + bonus + " · Windstoß bereit";
  }
  if (alternate) {
    enterTunnel(s, e);
    earn(3);
    bonus += 250;
    message = e.tunnel + " · +" + bonus;
  }
  if (s.campaign && e.feather && !(book.feathers[s.level] & e.feather)) {
    book.feathers[s.level] |= e.feather;
    s.found++;
    earn(0);
    if (featherTotal() === 108) earn(8);
    putLocal(bookKey, book);
    message = "Feder " + featherCount(book.feathers[s.level]) + "/3 · " + featherTotal() + " insgesamt";
    tone(93, 1, 0.14, 0.12);
  }
  if (message) hint(message, 0.74);
  s.points += 100 + bonus;
  return bonus;
}
function dailyBest(day) {
  const result = loadLocal("kranichflug.daily.v1");
  return result.day === day && Number.isSafeInteger(result.points) ? result.points : 0;
}
function endDaily() {
  const won = s.hp > 0 && s.score >= s.goal;
  const record = dailyBest(s.day);
  if (won) {
    earn(5);
    if (s.points > record) putLocal("kranichflug.daily.v1", { day: s.day, points: s.points });
  }
  sheet(
    "Tagesflug · " + acts[act],
    won ? (s.points > record ? "Tagesrekord!" : "Geschafft") : "Gegenwind",
    '<div class="run-score">' +
      formatPoints(s.points) +
      " Punkte</div><p>" +
      s.score +
      " / 24 Ringe · " +
      s.perfect +
      " perfekt</p><small>" +
      (won
        ? "Tagesbestwert " + formatPoints(Math.max(record, s.points))
        : "Erreiche 18 Ringe und überlebe bis zum Ziel.") +
      "</small>" +
      earnedText() +
      action("go", "Noch einmal", true) +
      "<div>" +
      action("homeBtn", "Hauptmenü") +
      "</div>",
  );
  $("homeBtn").onclick = showHome;
  $("go").onclick = () => begin(s.level, false, s.options);
}
function earnedText() {
  return s.newHonors.length ? '<small class="inkAward">Neue Erfolge · ' + s.newHonors.join(" · ") + "</small>" : "";
}
function keepFlight(earned) {
  let note = "";
  if (earned) {
    if (s.level === 7) earn(6);
    if (s.level === lastLevel) earn(7);
    if (!s.record || s.points > s.record.points || (s.points === s.record.points && s.elapsed < s.record.time)) {
      if (putLocal(replayKey(s.level, s.difficulty), { points: s.points, path: s.path, time: s.elapsed }))
        note = " · Bestflug gespeichert";
    }
  }
  const unlockedRobes = robes.filter((r) => r[1] > featherTotal() - s.found && r[1] <= featherTotal());
  return (
    "<small>" +
    formatPoints(s.points) +
    " Punkte · " +
    s.perfect +
    " perfekt · " +
    featherCount(book.feathers[s.level]) +
    "/3 Federn" +
    note +
    "</small>" +
    (s.record && book.ghost ? "<small>Geist · " + formatPoints(s.record.points) + " Punkte</small>" : "") +
    (unlockedRobes.length
      ? '<small class="inkAward">Neues Gefieder · ' + unlockedRobes.map((r) => r[0]).join(" · ") + "</small>"
      : "") +
    earnedText()
  );
}
function showBook() {
  mode = "book";
  sheet(
    "Winde und Wunder · " + featherTotal() + " / 108 Federn",
    "Flugbuch",
    action("today", "Tagesflug", true) +
      '<div class="folio">' +
      action("zen", "Zen-Flug") +
      action("colors", "Gefieder") +
      action("awards", "Erfolge") +
      action("help", "Spielregeln") +
      "</div>" +
      '<button role="switch" aria-checked="' +
      book.ghost +
      '" id="ghost">Geisterflug · ' +
      (book.ghost ? "An" : "Aus") +
      "</button>" +
      "<small>Dein bester Zielflug pro Strecke und Schwierigkeit fliegt als Geist mit. Bei gleicher Punktzahl zählt die schnellere Zeit.</small>" +
      action("homeBtn", "Zurück"),
  );
  $("homeBtn").onclick = showHome;
  $("help").onclick = help;
  $("today").onclick = dailyMenu;
  $("zen").onclick = zenMenu;
  $("colors").onclick = wardrobe;
  $("awards").onclick = awards;
  $("ghost").onclick = () => {
    book.ghost = !book.ghost;
    putLocal(bookKey, book);
    showBook();
    $("ghost").focus();
  };
}
function bookPage(label, title, body) {
  mode = "bookPage";
  sheet(label, title, body + "<div>" + action("toBook", "← Flugbuch") + "</div>");
  $("toBook").onclick = showBook;
}
function dailyMenu() {
  const day = dayNumber(),
    date = new Date(day * 86400000).toLocaleDateString("de-DE", { timeZone: "UTC", day: "numeric", month: "long" });
  bookPage(
    "Tagesflug · " + date,
    acts[day % 9],
    "<p>Ein Kurs bis Mitternacht. Durchfliege mindestens 18 von 24 Ringen auf Normal und erreiche das Ziel.</p><small>Heute · " +
      formatPoints(dailyBest(day)) +
      " Punkte</small>" +
      action("launch", "Abheben", true),
  );
  $("launch").onclick = () => (day === dayNumber() ? begin((day % 9) * 4, false, { day }) : dailyMenu());
}
function zenMenu() {
  bookPage(
    "Freier Flug",
    "Zen",
    "<small>Wähle deine Landschaft. Fliege so lange du magst, ohne Treffer, Punkte oder Zeitdruck.</small><div class='folio'>" +
      acts.map((name, i) => action("zone" + i, name)).join("") +
      "</div>",
  );
  acts.forEach((_, i) => ($("zone" + i).onclick = () => begin(i * 4, false, { zen: true })));
}
function wardrobe() {
  bookPage(
    featherTotal() + " / 108 Federn",
    "Gefieder",
    '<div class="robes">' +
      robes
        .map(
          ([name, need, a, b, c, d, tip], i) =>
            '<button id="robe' +
            i +
            '" aria-pressed="' +
            (book.robe === i) +
            '" ' +
            (need > featherTotal() ? "disabled" : "") +
            '><svg viewBox="0 0 84 46" aria-hidden="true"><path fill="' +
            b +
            '" d="M1 3L35 11L42 25L50 12L83 3L61 29L42 38L24 29Z"/><path fill="' +
            a +
            '" d="M1 3L34 16L42 35L51 14L83 3L42 27Z"/><path fill="' +
            tip +
            '" d="M1 3L28 16L19 24ZM83 3L57 16L66 24ZM42 0L45 18L42 45L39 18Z"/></svg>' +
            name +
            "<span>" +
            (need > featherTotal() ? need + " Federn" : i === book.robe ? "Aktiv" : "Wählen") +
            "</span></button>",
        )
        .join("") +
      "</div>",
  );
  robes.forEach(
    (_, i) =>
      ($("robe" + i).onclick = () => {
        book.robe = i;
        putLocal(bookKey, book);
        wardrobe();
        $("robe" + i).focus();
      }),
  );
}
function awards() {
  bookPage(
    "Gesammelt · " + book.honors.filter(Boolean).length + " / " + honors.length,
    "Erfolge",
    '<div class="stamps">' +
      honors
        .map(
          ([name, desc, path], i) =>
            '<div class="' +
            (book.honors[i] ? "won" : "") +
            '"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M3 2L37 3L38 37L2 38Z"/><path d="' +
            path +
            '"/></svg><div>' +
            name +
            "<small>" +
            desc +
            "</small></div><b>" +
            (book.honors[i] ? "✓" : "–") +
            "</b></div>",
        )
        .join("") +
      "</div>",
  );
}
