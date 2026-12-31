"use strict";
const menu = byId("menu"),
  hud = byId("hud");
const roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];
const emblem = '<div class="ribbonTitle">♫　Milas fliegende Backstube　♫</div>',
  rule = "",
  frame = "";
const def = {
  music: 72,
  fx: 84,
  mode: 0,
  relaxed: false,
  reduced: matchMedia("(prefers-reduced-motion:reduce)").matches,
  offset: 0,
  guides: true,
  help: true,
};
function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem("zuckerzauber.1." + key)) || fallback;
  } catch (err) {
    return fallback;
  }
}
let stored = true;
function write(key, obj) {
  try {
    localStorage.setItem("zuckerzauber.1." + key, JSON.stringify(obj));
  } catch (err) {
    stored = false;
  }
}
const prefs = { chapter: 0, ...def, ...read("prefs", {}) };
const saves = read("saves", {}),
  records = read("records", {});
function save() {
  write("saves", saves);
  write("prefs", prefs);
  write("records", records);
}
const volumes = [
  {
    title: "Erdbeerwiesen",
    cover: "land0",
    backdrop: "land0",
    gate: "Zum Fest",
    judgment: "Vor der Bäckerei warten die Feldmäuse auf das erste Picknick.",
    question: "Was möchtest du machen?",
    choices: ["Auf die Wiese", "Über den Wolken"],
    ends: [
      [
        "Auf die Wiese",
        "Alle klettern auf ein rot kariertes Tuch. Momo schnurrt den Bass und die Grillen spielen dazu.",
      ],
      [
        "Über den Wolken",
        "Mila verteilt kleine Körbchen. An Erdbeerballons schaukeln die Mäuse bis zum Regenbogen.",
      ],
    ],
  },
  {
    title: "Schokofluss",
    cover: "land1",
    backdrop: "land1",
    gate: "Zum Fest",
    judgment: "Die Biber haben zwei Ausflüge für den Nachmittag geplant.",
    question: "Was möchtest du machen?",
    choices: ["Kakaofahrt", "Keksbrücke"],
    ends: [
      [
        "Kakaofahrt",
        "Mit eurem Boot fahrt ihr durch den Wasserfall. Die Becher füllen sich ganz von selbst!",
      ],
      [
        "Keksbrücke",
        "Ihr deckt einen langen Tisch quer über den Fluss. Sogar die Fische bekommen einen Platz.",
      ],
    ],
  },
  {
    title: "Keksstadt",
    cover: "land2",
    backdrop: "land2",
    gate: "Zum Fest",
    judgment: "Die Backuhr kann jetzt zwei Lieder spielen.",
    question: "Was möchtest du machen?",
    choices: ["Glockentanz", "Schlaflied"],
    ends: [
      ["Glockentanz", "Beim ersten Ton tanzt die ganze Stadt. Momo dreht sich, bis seine Mütze davonsegelt."],
      ["Schlaflied", "Die Mäuse kuscheln sich in die Servietten. Die Backuhr spielt ganz leise weiter."],
    ],
  },
  {
    title: "Eispalast",
    cover: "land3",
    backdrop: "land3",
    gate: "Zum Fest",
    judgment: "Vor dem Eispalast haben die Pinguine eine Eisbahn gefegt.",
    question: "Was möchtest du machen?",
    choices: ["Schlittschuhlauf", "Schlittenfahrt"],
    ends: [
      [
        "Schlittschuhlauf",
        "Mila zeichnet mit den Kufen ein Herz ins Eis. Momo setzt zwei Pfotenabdrücke daneben.",
      ],
      [
        "Schlittenfahrt",
        "Die Pinguine ziehen euch über den See. Hinter dem Schlitten glitzert eine Spur aus Zucker.",
      ],
    ],
  },
  {
    title: "Pistazienwald",
    cover: "land4",
    backdrop: "land4",
    gate: "Zum Fest",
    judgment: "Die Eichhörnchen möchten das Baumhaus schmücken.",
    question: "Was möchtest du machen?",
    choices: ["Blättergirlanden", "Glühwürmchen"],
    ends: [
      ["Blättergirlanden", "Ihr fädelt Minzblätter auf. Der Wind pustet den Duft bis zur nächsten Stadt."],
      ["Glühwürmchen", "Als die Sonne untergeht, blinken hundert kleine Lichter zum Takt deiner Musik."],
    ],
  },
  {
    title: "Bonbonfest",
    cover: "land5",
    backdrop: "land5",
    gate: "Zum Fest",
    judgment: "Das Karussell dreht eine letzte Runde für alle Freunde.",
    question: "Was möchtest du machen?",
    choices: ["Hoch im Ballon", "Im Musikwagen"],
    ends: [
      ["Hoch im Ballon", "Von oben sehen die Lichter wie bunte Streusel aus. Momo winkt mit dem Schwanz."],
      ["Im Musikwagen", "Ihr trommelt mit Löffeln auf Töpfen. Lulu hüpft im Takt bis zum Ende der Parade."],
    ],
  },
  {
    title: "Honigdünen",
    cover: "land6",
    backdrop: "land6",
    gate: "Zum Fest",
    judgment: "Die Bienen schenken euch ein Glas ihres besten Honigs.",
    question: "Was möchtest du machen?",
    choices: ["Honiglimonade", "Sonnenbonbons"],
    ends: [
      [
        "Honiglimonade",
        "Mila rührt Zitronensaft hinein. In jedem Glas steigt eine goldene Blase auf und singt einen Ton.",
      ],
      ["Sonnenbonbons", "Jede Biene bekommt ein winziges Bonbon. Wenn sie summt, leuchtet es wie die Sonne."],
    ],
  },
  {
    title: "Beerenbücherei",
    cover: "land7",
    backdrop: "land7",
    gate: "Zum Fest",
    judgment: "Das Zauberbuch hat noch eine freie Seite für dich.",
    question: "Was möchtest du machen?",
    choices: ["Ein Bild malen", "Ein Lied schreiben"],
    ends: [
      [
        "Ein Bild malen",
        "Du malst Momo mit einer Krone. Plötzlich sitzt eine echte kleine Krone auf seinem Kopf!",
      ],
      ["Ein Lied schreiben", "Die Noten fliegen aus dem Buch wie Vögel und begleiten euer Boot zum Schloss."],
    ],
  },
  {
    title: "Wolkenschloss",
    cover: "land8",
    backdrop: "land8",
    gate: "Zum Fest",
    judgment: "Die große Torte ist fertig. Wo sollen wir zusammen feiern?",
    question: "Was möchtest du machen?",
    choices: ["Auf der Wolke", "Im Schlossgarten"],
    ends: [
      [
        "Auf der Wolke",
        "Alle sitzen auf einem weichen Wolkensofa. Ihr teilt den Kuchen, während die Sterne aufgehen.",
      ],
      [
        "Im Schlossgarten",
        "Unter den Bäumen spielt das ganze Orchester. Momo verteilt das letzte Stück und leckt den Teller ab.",
      ],
    ],
  },
];
const chapterStart = () => prefs.chapter * 5;
function progress(chapter = prefs.chapter) {
  // Chapter I keeps the original difficulty keys so pending rewards and endings survive the update.
  const key = chapter ? prefs.mode + "." + chapter : prefs.mode;
  return saves[key] || (saves[key] = { opened: 0, items: [], step: 0, endings: 0 });
}
function chapters() {
  const cards = volumes
    .map((v, i) => {
      const p = progress(i);
      const played =
        p.step === 5
          ? "Fest wartet"
          : p.offering
            ? "Extra wartet"
            : p.step || p.started
              ? "Rezept " + (p.step + 1) + " / 5"
              : p.endings === 3
                ? "Beide Enden"
                : p.endings
                  ? "Ein Ende"
                  : "5 Rezepte";
      return (
        '<button class="volume" data-action="volume' +
        i +
        '" aria-pressed="' +
        (prefs.chapter === i) +
        '"><img alt="" src="' +
        assets[v.cover] +
        '"><em>' +
        roman[i] +
        "</em><span><b>" +
        v.title +
        "</b><small>" +
        played +
        "</small></span></button>"
      );
    })
    .join("");
  const won = volumes.filter((v, i) => progress(i).endings).length;
  show(
    "chapters",
    eyebrow(modes[prefs.mode] + " · " + keepers.length + " Rezepte") +
      '<h2>Welt wählen</h2><div class="shelf">' +
      cards +
      '</div><div class="foot">' +
      back() +
      btn("chronicle", "Festalbum · " + won + " / 9", "back") +
      "</div>",
  );
}
function chronicle() {
  const count = volumes.filter((v, i) => progress(i).endings).length;
  const rows = volumes
    .map(
      (v, i) =>
        "<div><b>" +
        roman[i] +
        " · " +
        v.title +
        "</b>" +
        [0, 1]
          .map(
            (n) =>
              '<button data-action="read' +
              i +
              n +
              '" ' +
              (progress(i).endings & (1 << n) ? "" : "disabled") +
              ' aria-label="Ende ' +
              (n + 1) +
              '">' +
              (progress(i).endings & (1 << n) ? "◆" : "◇") +
              "</button>",
          )
          .join("") +
        "</div>",
    )
    .join("");
  show(
    "chronicle",
    eyebrow(modes[prefs.mode] + " · Deine Feste") +
      '<h2>Festalbum</h2><div class="ledger">' +
      rows +
      "</div>" +
      (count === 9
        ? main("epilogue", "Zugabe")
        : "<p>Ein Ende pro Welt öffnet die Zugabe. " + count + " / 9</p>") +
      back("chapters"),
  );
}
function readEnding(i, n) {
  if (!(progress(i).endings & (1 << n))) return;
  const [name, text] = volumes[i].ends[n];
  show(
    "ending",
    eyebrow(volumes[i].title) + "<h2>" + name + "</h2><q>" + text + "</q>" + back("chronicle", "Festalbum"),
    volumes[i].backdrop || "glocke",
  );
}
function epilogue() {
  if (!volumes.every((v, i) => progress(i).endings)) return;
  music.effect("win");
  show(
    "ending",
    eyebrow("Neun Welten · Zugabe") +
      "<h2>Die fliegende Festtafel</h2><q>Im Briefkasten stecken neun Einladungen! Mila knöpft alle Picknickdecken zusammen. Auf der längsten fliegenden Festtafel der Welt ist noch ein Platz frei. Momo hat ihn für dich aufgehoben.</q>" +
      back("chronicle", "Festalbum"),
    "himmel",
  );
}
let view = "",
  music,
  duel,
  level = 0,
  byTouch = matchMedia("(pointer:coarse)").matches,
  waiting = 0,
  practice = false,
  bag = [];
const down = new Map();
// Measure once per song so an imprecise output timestamp cannot move the playhead backwards.
function outputDelay(m, now) {
  if (prefs.offset) return prefs.offset / 1000;
  if (m.measuredBus !== m.bus) {
    const c = m.c,
      out = c.getOutputTimestamp?.();
    const age = now - out?.performanceTime;
    const lag = c.currentTime - out?.contextTime - age / 1000;
    if (out?.contextTime > 0 && age >= -10 && age <= 100 && lag >= 0 && lag <= 0.4) {
      m.measuredBus = m.bus;
      m.lag = lag;
    } else return c.outputLatency > 0 && c.outputLatency <= 0.4 ? c.outputLatency : 0;
  }
  return m.lag || 0;
}
const inputQueueMs = 150;
function time(stamp) {
  if (casting) return casting.t;
  const now = performance.now();
  const queued = stamp > 0 ? Math.max(0, Math.min(inputQueueMs, now - stamp)) / 1000 : 0;
  return ((music.c.currentTime - outputDelay(music, now) - queued - music.start) * duel.beat) / music.beat;
}
const btn = (a, t, c = "") =>
  '<button data-action="' + a + '" class="' + c + '">' + (c === "primary" ? frame : "") + t + "</button>";
const main = (a, t) => btn(a, t, "primary"),
  back = (a = "home", t = "Zurück") => btn(a, t, "back");
const eyebrow = (t) => '<div class="eyebrow">' + t + "</div>";
function audio() {
  if (!music) {
    music = new Orchestra();
    music.play(0, menuBeat);
  }
  music.volume(prefs.music / 100, prefs.fx / 100);
  if (music.c.state !== "running") music.c.resume();
}
function show(next, html = "", image = volumes[prefs.chapter].backdrop || "glocke") {
  clearTimeout(waiting);
  down.clear();
  clearWorld();
  view = next;
  document.body.dataset.view = view;
  document.body.dataset.volume = prefs.chapter;

  const recipe = image.startsWith("cake");
  const picture = recipe ? "land" + Math.floor(Number(image.slice(4)) / 5) : image;
  art.style.backgroundImage = 'url("' + assets[next === "home" ? "cover" : picture] + '")';
  hud.hidden = view !== "fight";
  const preview = recipe && ["story", "clear", "death", "etch"].includes(view);
  menu.innerHTML = html
    ? "<section>" +
      (preview ? '<img class="dessert" alt="" src="' + assets[image] + '">' : "") +
      html +
      "</section>"
    : "";
  menu.scrollTop = 0;
  document.body.classList.toggle("still", prefs.reduced);
}
const assets = {
  cover: "cover.webp",
  cake0: "cake0.webp",
  cake1: "cake1.webp",
  cake2: "cake2.webp",
  cake3: "cake3.webp",
  cake4: "cake4.webp",
  cake5: "cake5.webp",
  cake6: "cake6.webp",
  cake7: "cake7.webp",
  cake8: "cake8.webp",
  cake9: "cake9.webp",
  cake10: "cake10.webp",
  cake11: "cake11.webp",
  cake12: "cake12.webp",
  cake13: "cake13.webp",
  cake14: "cake14.webp",
  cake15: "cake15.webp",
  cake16: "cake16.webp",
  cake17: "cake17.webp",
  cake18: "cake18.webp",
  cake19: "cake19.webp",
  cake20: "cake20.webp",
  cake21: "cake21.webp",
  cake22: "cake22.webp",
  cake23: "cake23.webp",
  cake24: "cake24.webp",
  cake25: "cake25.webp",
  cake26: "cake26.webp",
  cake27: "cake27.webp",
  cake28: "cake28.webp",
  cake29: "cake29.webp",
  cake30: "cake30.webp",
  cake31: "cake31.webp",
  cake32: "cake32.webp",
  cake33: "cake33.webp",
  cake34: "cake34.webp",
  cake35: "cake35.webp",
  cake36: "cake36.webp",
  cake37: "cake37.webp",
  cake38: "cake38.webp",
  cake39: "cake39.webp",
  cake40: "cake40.webp",
  cake41: "cake41.webp",
  cake42: "cake42.webp",
  cake43: "cake43.webp",
  cake44: "cake44.webp",
  land0: "land0.webp",
  land1: "land1.webp",
  land2: "land2.webp",
  land3: "land3.webp",
  land4: "land4.webp",
  land5: "land5.webp",
  land6: "land6.webp",
  land7: "land7.webp",
  land8: "land8.webp",
  icon: "icon.webp",
};
for (const [key, value] of Object.entries({
  glocke: "cover",
  himmel: "land8",
  marsch: "land0",
  ewig: "land1",
  urteil: "land2",
  messe: "land8",
  zwist: "land4",
  kerze: "land6",
  stimme: "land3",
  panzer: "land5",
  bruder: "icon",
  rueste: "land2",
  hain: "land4",
  bann: "land6",
  saal: "land7",
  buch: "land7",
}))
  assets[key] = assets[value];
function home() {
  resetTrial();
  lesson = null;
  if (music && music.index !== 0) music.play(0, menuBeat);
  const p = progress();
  level = chapterStart() + Math.min(p.step, 4);
  practice = false;
  show(
    "home",
    emblem +
      "<h1>Zuckerzauber</h1>" +
      rule +
      btn("chapters", "Welt " + roman[prefs.chapter] + " · " + volumes[prefs.chapter].title + "  ›", "pick") +
      main(
        "continue",
        p.step === 5
          ? "Das Fest"
          : p.offering
            ? "Extra wählen"
            : p.step || p.started
              ? "Weiterbacken"
              : "Los geht’s!",
      ) +
      btn("trials", "♫　Spielmodi　♫", "gate") +
      '<div class="links">' +
      btn("book", "Rezepte") +
      "<i></i>" +
      btn("help", "So geht’s") +
      "<i></i>" +
      btn("settings", "Optionen") +
      "</div>" +
      btn("mode", "‹<b>" + modes[prefs.mode] + "</b>›", "sub") +
      (!stored ? "<p>Speichern gesperrt · Fortschritt gilt für diese Sitzung</p>" : ""),
  );
  menu.insertAdjacentHTML(
    "beforeend",
    '<div class="tools" style="pointer-events:auto">' +
      '<button data-action="sound" aria-label="Ton umschalten"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 9h4l6-5v16l-6-5H3Z"/><path d="' +
      (prefs.fx || prefs.music ? "M16 8Q20 12 16 16M19 5Q26 12 19 19" : "M16 9l6 6m-6 0l6-6") +
      '"/></svg></button>' +
      (document.fullscreenEnabled
        ? '<button data-action="full" aria-label="Vollbild"><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" fill="none"><path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15"/></svg></button>'
        : "") +
      "</div>",
  );
}
let lesson = null;
const lessons = [
  {
    title: "Frost",
    level: 15,
    bar: "d---e---f---e---",
    hint: "Kristall beim Auftreffen halten. Einen Schlag später beim Ringschluss loslassen.",
  },
  {
    title: "Blätter",
    level: 20,
    bar: "u---w---v---u---",
    hint: "Drei Blätter, drei kurze Töne. Tippe jedes Blatt im passenden Kreis.",
  },
  {
    title: "Bonbons",
    level: 25,
    bar: "i---k---j---k---",
    hint: "Das rosa Bonbon springt auf eine andere Spur. Tippe erst, wenn es das Ziel erreicht.",
  },
  {
    title: "Sonnen",
    level: 30,
    bar: "q---p---r---q---",
    hint: "Fange drei Sonnen für ein Herz. Eine verpasste Sonne zählt nicht als Fehler.",
  },
  {
    title: "Tinte",
    level: 35,
    bar: "G---I---H---I---",
    hint: "Ohne Merkhilfe verschwindet die Feder. Merke dir die Spur. Tippe dort, wenn sich die Ringe schließen.",
  },
  {
    title: "Doppelton & Echo",
    level: 10,
    bar: "L---M---R---M---",
    hint: "Zwei Pfeile (»): einmal tippen und loslassen. Ein Pfeil (›): einen Schlag später denselben Kreis noch einmal antippen.",
  },
];
function training() {
  lesson = null;
  show(
    "training",
    eyebrow("Übungsraum · " + modes[prefs.mode]) +
      "<h2>Acht Treffer</h2>" +
      lessons
        .map(
          (l, i) =>
            '<button class="chapter" data-action="lesson' +
            i +
            '"><img alt="" src="' +
            assets[keepers[l.level].art] +
            '"><b>' +
            l.title +
            "</b><small>Üben ›</small></button>",
        )
        .join("") +
      "<p>Ohne Herzverlust · Freies Wiederholen</p>" +
      back("help"),
  );
}
function help() {
  lesson = null;
  show(
    "help",
    eyebrow("So geht’s") +
      "<h2>Backen im Takt</h2>" +
      "<p>Tippe auf die passende Spur, wenn die Zutat im Kreis landet. Am PC gehen auch <b>A S D</b> oder <b>← ↓ →</b>.</p>" +
      "<p><b>Erdbeeren</b> kurz antippen. <b>Goldsterne</b> zählen dreifach. Bei <b>Blau</b> gedrückt halten, bis die Spur erlischt.</p>" +
      "<p>Violette Kreuze auslassen. Silber zweimal im Abstand eines Schlags tippen. Fünf perfekte Treffer lösen den Zuckerzauber aus. Esc pausiert.</p>" +
      btn("mode", "‹<b>" + modes[prefs.mode] + "</b>›", "sub") +
      "<p>" +
      ["Langsameres Tempo, neun Herzen.", "Normales Tempo, sechs Herzen.", "Höheres Tempo, vier Herzen."][
        prefs.mode
      ] +
      "</p>" +
      btn("train", "Übungsraum ›", "back") +
      back(),
  );
}
function settings() {
  show(
    "settings",
    eyebrow("Optionen") +
      "<h2>Bild &amp; Klang</h2>" +
      [
        ["music", "Musik"],
        ["fx", "Effekte"],
        ["offset", "Bildversatz"],
      ]
        .map(
          ([k, t]) =>
            "<label>" +
            t +
            '<input type="range" id="' +
            k +
            '" min="' +
            (k === "offset" ? -200 : 0) +
            '" max="' +
            (k === "offset" ? 200 : 100) +
            '" step="1" value="' +
            prefs[k] +
            '"><output>' +
            prefs[k] +
            (k === "offset" ? " ms" : " %") +
            "</output></label>",
        )
        .join("") +
      '<label>Ohne Herzverlust in den 9 Welten<input id="relaxed" type="checkbox" ' +
      (prefs.relaxed ? "checked" : "") +
      "></label>" +
      '<label>Merkhilfe · verblassende Zutaten sichtbar lassen<input id="guides" type="checkbox" ' +
      (prefs.guides ? "checked" : "") +
      "></label>" +
      '<label>Weniger Bewegung<input id="reduced" type="checkbox" ' +
      (prefs.reduced ? "checked" : "") +
      "></label>" +
      "<p>Bei 0 ms gleicht das Spiel die Tonverzögerung automatisch aus, wenn dein Gerät sie meldet. Bei späterem Ton kannst du den Versatz selbst erhöhen.</p>" +
      back(),
  );
}
function book() {
  const p = progress();
  show(
    "book",
    eyebrow(modes[prefs.mode] + " · Einzelrezept") +
      btn("chapters", volumes[prefs.chapter].title + "  ›", "pick") +
      keepers
        .slice(chapterStart(), chapterStart() + 5)
        .map((b, i) => {
          const open = i <= p.opened,
            r = records[prefs.mode + "-" + (i + chapterStart())];
          return (
            '<button class="chapter" ' +
            (open ? 'data-action="replay' + i + '"' : "disabled") +
            ">" +
            (open
              ? '<img alt="" src="' + assets[b.art] + '">'
              : '<span style="width:3.47em;text-align:center">' + roman[i] + "</span>") +
            "<b>" +
            (open ? b.name : "Noch zu") +
            "</b><small>" +
            (r ? r.score + " · " + r.rank : roman[i]) +
            "</small></button>"
          );
        })
        .join("") +
      "<p>Ohne Extras · Eigene Bestwerte</p>" +
      back(),
  );
}
function story() {
  const b = keepers[level];
  if (lesson)
    return show(
      "story",
      eyebrow("Übung · Acht Treffer") +
        "<h2>" +
        lesson.title +
        "</h2><p>" +
        lesson.hint +
        "</p>" +
        main("fight", "Üben") +
        back("train"),
      b.art,
    );
  bag = practice ? [] : progress().items;
  show(
    "story",
    eyebrow(roman[level % 5] + " · " + b.place) +
      "<h2>" +
      b.name +
      "</h2><q>" +
      b.words +
      "</q><p>" +
      b.tip +
      "</p>" +
      main("fight", "Losbacken") +
      back(practice ? "book" : "home"),
    b.art,
  );
}
function fight() {
  duel = new Duel(level, prefs.mode, lesson ? [] : bag, event, lesson);
  duel.relaxed = prefs.relaxed && !practice;
  if (!practice) {
    progress().started = true;
    save();
  }
  show("fight", "", duel.boss.art);
  music.play(level + 1, duel.beat, duel);
  music.effect("start");
  byId("name").textContent = duel.boss.name;
  refresh();
}
function refresh() {
  let d = duel,
    make = (n, l) =>
      Array.from({ length: n }, (_, i) => '<i class="' + (i >= l ? "spent" : "") + '"></i>').join("");
  byId("name").textContent = d.boss.name + (d.phases > 1 ? " · " + roman[d.phase] : "");
  byId("blood").innerHTML = make(d.max, d.hp);
  byId("boon").textContent =
    (d.guard ? "◇ " : "") +
    (d.boss.bars.some((s) => /[pqr]/.test(s)) ? "☀ " + "●".repeat(d.suns) + "○".repeat(3 - d.suns) : "");
  byId("charge").innerHTML = make(d.cap, d.charge);
  if (duel.relaxed) byId("blood").textContent = "♥ ∞";
  if (lesson) {
    byId("blood").textContent = "ÜBUNG";
    byId("charge").textContent = "";
    byId("points").firstElementChild.textContent = d.hits + " / 8";
    byId("points").lastElementChild.textContent = d.failed + " FEHLER";
  } else byId("points").firstElementChild.textContent = String(d.score).padStart(6, "0");
  if (!lesson) byId("points").lastElementChild.textContent = d.combo > 1 ? d.combo + " × SERIE" : "";
  for (let b of byId("health").children) b.style.transform = "scaleX(" + (1 - d.enemy / d.boss.life) + ")";
  if (run) riteRefresh();
}
function event(type, n) {
  recordRhythm(duel, type, n);
  if (run && specialEvent(type, n)) return;
  if (!lesson && (type === "win" || type === "loss")) {
    logDuel(duel, level, duel.win);
    if (duel.win) legacy.shards++;
    storeRites();
  }
  if (type === "win" || type === "loss") {
    duel.finishedAt = performance.now();
    music.effect(type);
    refresh();
    if (duel.win && !lesson) {
      if (practice) {
        let k = prefs.mode + "-" + level;
        if (!records[k] || records[k].score < duel.score) records[k] = { score: duel.score, rank: rank() };
      } else {
        const p = progress();
        p.step = (level % 5) + 1;
        p.opened = Math.max(p.opened, Math.min(4, p.step));
        p.offering = p.step < 5;
      }
      save();
    }
    waiting = setTimeout(result, 780);
    return;
  }
  if (type === "dodge") {
    music.effect("dodge", n.lane);
    refresh();
    return;
  }
  if (type === "phase") {
    music.effect("bell");
    toast = "Phase " + roman[duel.phase];
    toastHue = "#ffe9a8";
    toastTime = 0.9;
    refresh();
    return;
  }
  if (type === "heal") {
    music.effect("win");
    return;
  }
  finishFlight(n, time());
  const bad = ["frozen", "trap", "early", "late", "wrong", "short"].includes(type);
  const title = {
    guard: "Geschützt",
    frozen: "Zu spät",
    trap: "Pause",
    early: "Zu früh",
    late: "Verpasst",
    wrong: duel.kind === "answer" ? "Gesucht war " + ["links", "Mitte", "rechts"][n.lane] : "Falsche Seite",
    short: "Zu kurz",
    perfect: "Perfekt",
    hit: n.sun ? "Sonne" : n.gold ? "Goldstern" : "Lecker!",
    hold: n.ice ? "Frost" : "Halten",
    bell: "Zuckerzauber!",
  }[type];
  music.effect(bad ? "hurt" : type, n.lane);
  if (!bad && (n.run || n.sun || n.ice || n.mask || n.ink))
    music.effect(n.run ? "leaf" : n.sun ? "sun" : n.ice ? "ice" : n.mask ? "mask" : "ink", n.lane);
  if (n.echo && !bad) music.effect(n.echo === 1 ? "tick" : "tock", n.lane);
  if (n.gold && !bad) music.effect("riposte", n.lane);
  impact(
    n.lane,
    bad ? "#ff210e" : type === "hold" ? "#6efbff" : "#ffce77",
    bad ? 1.35 : type === "bell" ? 2.15 : type === "hold" ? 0.3 : n.gold ? 1.4 : 1,
    title,
  );
  if (run && ["bell", "perfect", "hit"].includes(type)) {
    if (duel.weapon && slashes.length) slashes[slashes.length - 1].arm = duel.weapon;
    if ([10, 20, 30, 50].includes(duel.combo) && !["answer", "mass"].includes(duel.kind))
      toast = { 10: "Zuckerrausch", 20: "Topftrommeln", 30: "Miauchor", 50: "Streuselregen" }[duel.combo];
  }
  refresh();
}
function rank() {
  let d = duel;
  return !d.failed && d.perfect >= d.hits * 0.8 ? "S" : d.failed <= 1 ? "A" : d.failed <= 3 ? "B" : "C";
}
function result() {
  music.play(0, menuBeat);
  const d = duel;
  if (lesson)
    return show(
      "clear",
      eyebrow("Übung abgeschlossen") +
        "<h2>" +
        lesson.title +
        "</h2><p>" +
        d.perfect +
        " perfekt · " +
        d.failed +
        " Fehler</p>" +
        main("fight", "Wiederholen") +
        back("train", "Übungsraum"),
      d.boss.art,
    );
  show(
    d.win ? "clear" : "death",
    eyebrow(d.win ? "Geschafft · Rang " + rank() : "Das üben wir noch mal") +
      "<h2>" +
      (d.win ? "Frisch gebacken!" : "Kleine Backpause") +
      "</h2>" +
      "<p>" +
      d.score +
      " Punkte &nbsp; · &nbsp; " +
      d.perfect +
      " perfekt &nbsp; · &nbsp; " +
      d.best +
      " in Folge</p>" +
      (!d.win ? "<p>Versuch es in deinem Tempo. Unter Optionen kannst du ohne Herzverlust backen.</p>" : "") +
      (d.win && !practice
        ? main("continue", level % 5 === 4 ? volumes[prefs.chapter].gate : "Extra wählen")
        : main("fight", "Nochmal backen")) +
      back(practice ? "book" : "home", practice ? "Rezepte" : "Hauptmenü"),
    d.boss.art,
  );
}
function offer() {
  const p = progress();
  level = chapterStart() + p.step - 1;
  const pool = prefs.chapter < 3 ? [0, 1, 2, 3, 4] : [5, 0, 1, 6, 2, 7, 3, 4];
  const remaining = pool.filter((i) => !p.items.includes(i));
  const start = prefs.chapter < 3 ? 0 : ((p.step - 1) * 2) % remaining.length;
  const choices = remaining.slice(start).concat(remaining.slice(0, start));
  show(
    "choice",
    eyebrow("Nach dem " + ["ersten", "zweiten", "dritten", "vierten"][level % 5] + " Rezept") +
      "<h2>Wähle ein Extra</h2><p>Bleibt bis zum Ende dieser Welt.</p>" +
      choices
        .slice(0, 3)
        .map(
          (i) =>
            '<button class="option" data-action="gift' +
            i +
            '"><svg viewBox="-25 -25 50 50"><path d="' +
            boons[i][2] +
            '" stroke="currentColor" stroke-width="2" fill="none"/></svg><span><b>' +
            boons[i][0] +
            "</b>" +
            boons[i][1] +
            "</span></button>",
        )
        .join("") +
      back("home", "Hauptmenü"),
    keepers[level].art,
  );
}
function judgment() {
  const v = volumes[prefs.chapter];
  return show(
    "end",
    eyebrow(v.title) +
      "<h2>Das Fest</h2><q>" +
      v.judgment +
      "</q><p>" +
      v.question +
      "</p>" +
      main("ring", v.choices[0]) +
      btn("break", v.choices[1]),
  );
}
function ending(ring) {
  const p = progress();
  p.endings |= ring ? 1 : 2;
  p.step = 0;
  p.items = [];
  p.started = false;
  save();
  music.effect(ring ? "bell" : "win");
  const [name, text] = volumes[prefs.chapter].ends[ring ? 0 : 1];
  show(
    "ending",
    eyebrow(volumes[prefs.chapter].title + " · Ende " + (ring ? "I" : "II")) +
      "<h2>" +
      name +
      "</h2><q>" +
      text +
      "</q><p>" +
      (p.endings === 3 ? "Beide Enden gefunden." : "Ein zweites Ende wartet.") +
      "</p>" +
      main("chapters", "Welt wählen") +
      back("home", "Hauptmenü"),
  );
}
function pauseHint() {
  const frost = Array.from(duel.held.values()).find((n) => n.ice);
  if (!frost) return duel.boss.tip;
  const lane = ["links", "in der Mitte", "rechts"][frost.lane];
  return "Der Eiskristall wartet. Tippe nach „Weiter“ bei „Loslassen“ einmal " + lane + ".";
}
function pause() {
  if (view !== "fight" || duel.done) return;
  for (const n of duel.held.values()) if (n.ice) n.rebind = true;
  if (casting) closeCast();
  music.c.suspend();
  if (run) return pauseTrial();
  show(
    "paused",
    eyebrow(modes[prefs.mode] + " · " + roman[level % 5]) +
      "<h2>Unterbrochen</h2><p>" +
      pauseHint() +
      "</p>" +
      main("resume", "Weiter") +
      btn("fight", "Neustart") +
      back("home", "Hauptmenü"),
    duel.boss.art,
  );
}
function resume() {
  audio();
  show("fight", "", duel.boss.art);
  if (run) refresh();
}
function act(a) {
  audio();
  if (a !== "sound") music.effect("tap");
  if (routeTrial(a)) return;
  if (a.startsWith("volume")) {
    prefs.chapter = Number(a.slice(6));
    save();
    return home();
  }
  if (a === "train") return training();
  if (a.startsWith("lesson")) {
    lesson = lessons[Number(a.slice(6))];
    practice = true;
    level = lesson.level;
    return story();
  }
  if (a.startsWith("read")) return readEnding(+a[4], +a[5]);
  switch (a) {
    case "chronicle":
      return chronicle();
    case "epilogue":
      return epilogue();
    case "chapters":
      return chapters();
    case "continue": {
      practice = false;
      const p = progress();
      if (p.offering) return offer();
      if (p.step === 5) return judgment();
      level = chapterStart() + p.step;
      return story();
    }
    case "help":
      return help();
    case "settings":
      return settings();
    case "book":
      return book();
    case "home":
      return home();
    case "fight":
      return fight();
    case "resume":
      return resume();
    case "mode":
      prefs.mode = (prefs.mode + 1) % 3;
      save();
      return view === "help" ? help() : home();
    case "ring":
    case "break":
      return ending(a === "ring");
    case "sound":
      if (prefs.fx || prefs.music) {
        prefs.previous = [prefs.music, prefs.fx];
        prefs.fx = prefs.music = 0;
      } else [prefs.music, prefs.fx] = prefs.previous || [72, 84];
      save();
      audio();
      return home();
    case "full":
      return (
        document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
      ).catch(() => {});
  }
  if (a.startsWith("gift")) {
    let p = progress();
    if (!p.offering) return;
    p.items.push(+a.slice(-1));
    p.offering = false;
    level = chapterStart() + p.step;
    save();
    story();
  }
  if (a.startsWith("replay")) {
    practice = true;
    level = chapterStart() + Number(a.slice(6));
    story();
  }
}
menu.onpointerdown = (e) => {
  byTouch = e.pointerType === "touch";
};
menu.onclick = (e) => {
  const el = e.target.closest("button");
  if (el && !el.disabled) act(el.dataset.action);
};
menu.oninput = (e) => {
  const el = e.target;
  if (el.id === "reduced") document.body.classList.toggle("still", el.checked);
  prefs[el.id] = el.type === "checkbox" ? el.checked : Number(el.value);
  if (el.type === "range") el.nextElementSibling.textContent = el.value + (el.id === "offset" ? " ms" : " %");
  save();
  audio();
};
menu.onchange = (e) => {
  if (e.target.id === "fx") music.effect("perfect");
};
function press(l, id, stamp) {
  if (view !== "fight" || duel.done || down.has(id)) return;
  if (casting) return chantTap(l);
  const at = time(stamp);
  const held = duel.held.get(l);
  if (held && !held.rebind && (held.ice ? at <= held.end + duel.frostWindow : at < held.end)) return;
  if (duel.kind !== "answer") music.effect("cut", l);
  duel.press(l, at);
  // Only the pointer that started this particular hold can finish it.
  down.set(id, duel.held.get(l));
}
function release(id, stamp, cancelled = false) {
  const held = down.get(id);
  down.delete(id);
  if (!held || view !== "fight" || duel.done || duel.held.get(held.lane) !== held) return;
  if (cancelled) pause();
  else duel.release(held.lane, time(stamp));
}
byId("pause").onclick = pause;
byId("lanes").onpointerdown = (e) => {
  if (e.button !== 0) return;
  e.preventDefault();
  byTouch = e.pointerType === "touch";
  byId("lanes").setPointerCapture(e.pointerId);
  const l = lanes.reduce((a, b) => (Math.abs(e.clientX - laneX(a)) < Math.abs(e.clientX - laneX(b)) ? a : b));
  press(l, e.pointerId, e.timeStamp);
};
window.onpointerup = (e) => release(e.pointerId, e.timeStamp);
window.onpointercancel = (e) => release(e.pointerId, e.timeStamp, true);
const keys = { KeyA: 0, KeyS: 1, KeyD: 2, ArrowLeft: 0, ArrowDown: 1, ArrowUp: 1, ArrowRight: 2 };
window.onkeydown = (e) => {
  if (e.repeat) return;
  if (view === "fight" && run) {
    if (e.code === "KeyQ") return toggleCast();
    if (["Digit1", "Digit2"].includes(e.code)) return aim(+e.code.slice(-1) - 1);
  }
  if (e.code === "Enter" || e.code === "Space") byTouch = false;
  if (e.code === "Escape") {
    e.preventDefault();
    window.bakeryBack();
    return;
  }
  if (view === "fight" && e.code in keys) {
    e.preventDefault();
    byTouch = false;
    press(keys[e.code], e.code, e.timeStamp);
  }
  if ((e.code === "Enter" || e.code === "Space") && document.activeElement === document.body) {
    e.preventDefault();
    if (view === "fight") pause();
    else {
      const button = menu.querySelector(".primary");
      if (button) button.click();
    }
  }
};
window.onkeyup = (e) => release(e.code, e.timeStamp);
window.oncontextmenu = (e) => e.preventDefault();
window.bakeryPause = () => {
  pause();
  if (music) music.c.suspend();
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) window.bakeryPause();
  else if (view !== "paused") if (music) music.c.resume();
});
window.onblur = pause;
window.bakeryBack = () => {
  if (view === "home") return false;
  if (casting) {
    closeCast();
    return true;
  }
  if (ritualBack && view !== "fight" && view !== "paused") {
    act(ritualBack);
    return true;
  }
  if (view === "training") {
    help();
    return true;
  }
  if (lesson && view !== "fight" && view !== "paused") {
    training();
    return true;
  }
  if (view === "chronicle") {
    chapters();
    return true;
  }
  if (view === "fight") pause();
  else if (view === "paused") resume();
  else act("home");
  return true;
};
save();
