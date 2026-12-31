"use strict";
const menu = byId("menu"),
  hud = byId("hud");
const roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];
const emblem = `<svg class="sigil" viewBox="0 0 220 110" fill="none" stroke="currentColor">
<g transform="translate(110 54)">
<circle r="33" stroke-width=".6"/><circle r="28" stroke-dasharray="2 3"/>
${Array.from({ length: 32 }, (_, i) => '<path d="M0 -34l1 -3 -1 -' + (i % 4 ? 4 : 14) + " -1 " + (i % 4 ? 4 : 14) + 'Z" fill="currentColor" transform="rotate(' + i * 11.25 + ')"/>').join("")}
<path d="M0 -47L4 -14 0 5 -4 -14Z M0 50L4 25 0 17 -4 25Z" fill="#e1a863"/>
<path d="M-19 0Q-10 -2 -12 -15L-3 -5H3L12 -15Q10 -2 19 0Q6 0 0 22Q-6 0 -19 0Z" fill="#190500" stroke-width="1.5"/>
<path d="M0 -6L4 0 0 11 -4 0Z" fill="#ff5325"/>
<path id="wing" d="M-41 0H-103L-76 2 -64 0 -50 -3 -42 0M-48 5Q-71 6 -88 14Q-58 6 -35 15M-48 -5Q-71 -6 -88 -14Q-58 -6 -35 -15"/>
<use href="#wing" transform="scale(-1 1)"/></g></svg>`;
const rule = `<svg class="rule" viewBox="0 0 440 20" fill="#c29258"><path d="M0 10L145 9 166 7 211 10 166 13 145 11ZM440 10L295 9 274 7 229 10 274 13 295 11ZM220 2L225 10 220 18 215 10Z"/></svg>`;
const frame = `<svg viewBox="0 0 360 64" preserveAspectRatio="none" fill="none" stroke="#e1b076">
<defs><linearGradient id="red" x2="0" y2="1"><stop stop-color="#6c130e"/><stop offset=".54" stop-color="#a42116"/><stop offset="1" stop-color="#400803"/></linearGradient></defs>
<path d="M3 32L30 5H330L357 32 330 59H30Z" fill="url(#red)"/>
<path d="M12 32L33 9H327L348 32 327 55H33Z" stroke="#f7ad6855"/>
<path d="M50 1L12 32 50 63M310 1L348 32 310 63" fill="none"/><path d="M6 32L24 28 31 32 24 36ZM354 32L336 28 329 32 336 36Z" fill="#eab16d" stroke-width=".8"/></svg>`;
const def = {
  music: 72,
  backing: 60,
  fx: 84,
  mode: 1,
  reduced: matchMedia("(prefers-reduced-motion:reduce)").matches,
  offset: 0,
  help: true,
};
function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem("totenglocke.1." + key)) || fallback;
  } catch (err) {
    return fallback;
  }
}
let stored = true;
function write(key, obj) {
  try {
    localStorage.setItem("totenglocke.1." + key, JSON.stringify(obj));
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
    title: "Die Brandnacht",
    cover: "eisen",
    tag: "Die brennende Stadt",
    gate: "Zum Glockenturm",
    ends: [
      [
        "Der neue Läuter",
        "Dein Bruder läuft die Treppe hinunter. Du willst ihm folgen, doch deine Finger sind aus Bronze. Unten schließt der Nagelvogt die Tore.",
      ],
      [
        "Morgenrot",
        "Die Glocke zerspringt. Tausend Stimmen atmen aus. Dein Bruder ist fort. Auf den Stufen des Turms liegt sein Milchzahn. Dahinter geht die Sonne auf.",
      ],
    ],
  },
  {
    title: "Die Unterstadt",
    cover: "faehrmann",
    tag: "Trugbilder & Strömung",
    gate: "Zur Schleuse",
    judgment:
      "Die Königin reicht dir den Schlüssel. Hinter dem Schott klopft dein Bruder. Über der Schleuse schlafen tausend Menschen.",
    question: "Öffne das Schott für deinen Bruder oder wirf den Schlüssel in die Tiefe.",
    choices: ["Öffnen", "Den Schlüssel versenken"],
    ends: [
      [
        "Ebbe",
        "Du drehst den Schlüssel. Das Meer stürzt die Treppen hinauf. Im trockenen Schleusenbett steht dein Bruder, die Arme voller zappelnder Silberfische.",
      ],
      [
        "Der Grund",
        "Der Schlüssel sinkt. Das Klopfen verstummt. Am Morgen hängt am Kai ein neuer Fährmantel. Er passt dir genau.",
      ],
    ],
  },
  {
    title: "Das Uhrwerk",
    cover: "uhrmacher",
    tag: "Echos & Spiegelklingen",
    gate: "Zum Pendel",
    judgment:
      "Im Herzen der Uhr sitzt dein Bruder am Küchentisch. Eure Mutter stellt drei Teller hin. Die Suppe dampft. Nur eine Minute ist euch geblieben.",
    question: "Halte das Pendel an oder lass die Minute verstreichen.",
    choices: ["Zeit anhalten", "Die Minute leben"],
    ends: [
      [
        "Stillleben",
        "Du greifst nach dem Pendel. Ewig bleibt der Löffel einen Fingerbreit über der Suppe. Ewig setzt dein Bruder an, etwas zu sagen.",
      ],
      [
        "Die letzte Minute",
        "Ihr esst zu schnell und verbrennt euch die Zunge. Als ihr beide lacht, schlägt es dreizehn. Jahre später erinnerst du dich endlich wieder an sein Lachen.",
      ],
    ],
  },
  {
    title: "Die Eisgruft",
    tag: "Frost & Befreiung",
    gate: "Zum Eisgrab",
    judgment:
      "Im Eis schwimmt eine Luftblase. Du hörst die Stimme deines Bruders, noch bevor du das Ohr auf den Gletscher legst.",
    question: "Wärme das Eis mit deinem Atem oder trag es unversehrt ins Tal.",
    choices: ["Auftauen", "Das Eis bewahren"],
    ends: [
      [
        "Der Hauch",
        "Die Blase platzt. „Fang mich“, ruft er. Am Ende des zugefrorenen Sees rennt eine kleine Gestalt über das knisternde Eis.",
      ],
      [
        "Sommergast",
        "Im Juli taut der Stein unter deinem Bett. Du wachst auf, weil jemand im Nebenzimmer deine alten Stiefel anzieht.",
      ],
    ],
    cover: "reif",
    backdrop: "krypta",
  },
  {
    title: "Der Dornenwald",
    tag: "Blattfolgen",
    gate: "Zur Hecke",
    judgment:
      "Die letzte Stufe wächst bis an sein Fenster. Du weißt noch, dass du jemanden suchst. Seinen Namen hast du vergessen.",
    question: "Steig hinauf oder schneide die Treppe ab, damit deine Erinnerungen zurückkehren.",
    choices: ["Hinaufsteigen", "Die Ranken kappen"],
    ends: [
      [
        "Ein Gast",
        "Ein Fremder öffnet. Er hat deine Augen. „Bleib doch zum Essen“, sagt er. An diesem Abend beginnt eure zweite Kindheit.",
      ],
      [
        "Jahresringe",
        "Die Hecke fällt. Du weißt wieder, wie er hieß. Du ritzt den Namen in die nächste Buche und wartest, bis sie sich auf den Weg macht.",
      ],
    ],
    cover: "dorn",
    backdrop: "hain",
  },
  {
    title: "Der Maskenball",
    tag: "Spurwechsel",
    gate: "Zum letzten Tanz",
    judgment:
      "Der Herzog öffnet die Hand. Zwei Masken liegen darin. Die eine trägt dein Gesicht, die andere das deines Bruders.",
    question: "Setze eine auf. Um Mitternacht bleibt sie für immer.",
    choices: ["Mein Gesicht", "Sein Gesicht"],
    ends: [
      [
        "Tanzkarte",
        "Am Ausgang hält dich ein Greis auf. „Endlich“, flüstert er. Es ist dein Bruder. Unter seinem Handschuh steckt die Einladung, die ihr als Kinder gefälscht habt.",
      ],
      [
        "Der Platztausch",
        "Du nimmst seine Maske. Neben dir geht jemand mit deinem alten Gesicht zur Tür. Zum ersten Mal bist du es, der am Seil zurückbleibt.",
      ],
    ],
    cover: "diener",
    backdrop: "ball",
  },
  {
    title: "Das Sandmeer",
    tag: "Sonnen & Heilung",
    gate: "Zum Glas",
    judgment:
      "Das Fenster zeigt den Morgen vor dem Brand. Dein Bruder steht im Hof und probiert, ob der Stein in seiner Schleuder sitzt.",
    question: "Warnst du ihn oder öffnest du das Fenster weit genug für einen Sprung?",
    choices: ["Rufen", "Durch das Glas steigen"],
    ends: [
      [
        "Der Ruf",
        "Er hört dich, dreht sich um und lässt die Schleuder fallen. Im Turm bleibt das Fenster heil. Die erste Glocke der Stadt hat nie geläutet.",
      ],
      [
        "Zwei Schatten",
        "Die Sonne über dem Hof wirft zwei Schatten. Dein Bruder zieht dich am Ärmel. „Schnell“, sagt er. „Wir müssen die Leute wecken.“",
      ],
    ],
    cover: "salz",
    backdrop: "wueste",
  },
  {
    title: "Das Archiv",
    tag: "Verblassende Federn",
    gate: "Zum Urteil",
    judgment:
      "Die letzte Seite ist leer bis auf eine Frage. Wer hat die Glocke geschlagen, bevor der Rat es erlaubte?",
    question: "Unterschreibe mit deinem Namen oder gib der Stadt ihr Blatt zurück.",
    choices: ["Unterschreiben", "Die Seite herausreißen"],
    ends: [
      [
        "Die Unterschrift",
        "Du ziehst den letzten Strich. Die Fesseln fallen von den Händen deines Bruders. Er nimmt deine Hand, noch bevor die Wachen dich greifen.",
      ],
      [
        "Flugpost",
        "Du faltest das Blatt zu einem Vogel. Er landet im Schulhof, wo ein Mädchen auf die Rückseite schreibt, was es in der Brandnacht gesehen hat.",
      ],
    ],
    cover: "tinte",
    backdrop: "saal",
  },
  {
    title: "Der letzte Himmel",
    tag: "Die letzte Prüfung",
    gate: "Zum Urklang",
    judgment:
      "Hinter der letzten Glocke endet die Treppe. Dein Bruder sitzt auf der obersten Stufe. Die Stadt unter euch ist kaum größer als eine Hand.",
    question: "Willst du die Stadt noch einmal hören oder mit ihm im Stillen heimgehen?",
    choices: ["Noch ein Klang", "Gemeinsam heimgehen"],
    ends: [
      [
        "Das Geläut",
        "Ihr zieht zu zweit. Aus jeder geretteten Straße antwortet eine andere Glocke. Ganz zuletzt klappert eine kleine Tasse auf einem gedeckten Tisch.",
      ],
      [
        "Der Heimweg",
        "Ihr zählt die Stufen rückwärts. Auf der letzten nimmt er deine Hand. Vor eurer Tür stehen zwei Paar Stiefel, beide viel zu groß.",
      ],
    ],
    cover: "sturm",
    backdrop: "himmel",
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
          ? "Urteil offen"
          : p.offering
            ? "Gabe offen"
            : p.step || p.started
              ? "Kampf " + (p.step + 1) + " / 5"
              : p.endings === 3
                ? "Beide Enden"
                : p.endings
                  ? "Ein Ende"
                  : "5 Kämpfe";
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
    eyebrow(modes[prefs.mode] + " · " + keepers.length + " Kämpfe") +
      '<h2>Kapitel wählen</h2><div class="shelf">' +
      cards +
      '</div><div class="foot">' +
      back() +
      btn("chronicle", "Chronik · " + won + " / 9", "back") +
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
    eyebrow(modes[prefs.mode] + " · Die Urteile") +
      '<h2>Chronik</h2><div class="ledger">' +
      rows +
      "</div>" +
      (count === 9
        ? main("epilogue", "Nachhall")
        : "<p>Ein Ende pro Kapitel öffnet den Nachhall. " + count + " / 9</p>") +
      back("chapters"),
  );
}
function readEnding(i, n) {
  if (!(progress(i).endings & (1 << n))) return;
  const [name, text] = volumes[i].ends[n];
  show(
    "ending",
    eyebrow(volumes[i].title) + "<h2>" + name + "</h2><q>" + text + "</q>" + back("chronicle", "Chronik"),
    volumes[i].backdrop || "glocke",
  );
}
function epilogue() {
  if (!volumes.every((v, i) => progress(i).endings)) return;
  music.effect("win");
  show(
    "ending",
    eyebrow("Neun Nächte · Nachhall") +
      "<h2>Der zehnte Morgen</h2><q>Auf dem Dachboden findest du neun Briefe. Jeder endet anders. Auf allen steht dieselbe Adresse. Du gehst die Treppe hinunter. Dein Bruder sitzt vor der Tür und schnitzt aus einem Stück Holz zwei kleine Glocken. Er reicht dir die leisere.</q>" +
      back("chronicle", "Chronik"),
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
// Manual calibration replaces device latency. Subtract both the chosen
// latency and input queue time in real seconds, before the tempo conversion.
function outputDelay(m, now) {
  if (prefs.offset) return prefs.offset / 1000;
  if (m.measuredBus !== m.bus) {
    const c = m.c,
      out = c.getOutputTimestamp?.(),
      age = now - out?.performanceTime;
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
  const now = performance.now(),
    queued = stamp > 0 ? Math.max(0, Math.min(inputQueueMs, now - stamp)) * 0.001 : 0;
  return ((music.c.currentTime - outputDelay(music, now) - queued - music.start) * duel.beat) / music.beat;
}
const btn = (a, t, c = "") =>
  '<button data-action="' + a + '" class="' + c + '">' + (c === "primary" ? frame : "") + t + "</button>";
const main = (a, t) => btn(a, t, "primary"),
  back = (a = "home", t = "Zurück") => btn(a, t, "back");
const eyebrow = (t) => '<div class="eyebrow">' + t + "</div>";
function audio() {
  if (!music) {
    music = new Cathedral();
    music.play(0, 0.5);
  }
  music.volume(prefs.music / 100, prefs.fx / 100, prefs.backing / 100);
  if (music.c.state !== "running") music.c.resume();
}
function show(next, html = "", image = volumes[prefs.chapter].backdrop || "glocke") {
  clearTimeout(waiting);
  down.clear();
  clearWorld();
  view = next;
  document.body.dataset.view = view;
  document.body.dataset.volume = prefs.chapter;
  art.style.backgroundImage = 'url("' + assets[image] + '")';
  hud.hidden = view !== "fight";
  menu.innerHTML = html ? "<section>" + html + "</section>" : "";
}
const assets = {
  glocke: "glocke.webp",
  eisen: "eisen.webp",
  klage: "klage.webp",
  wild: "wild.webp",
  papst: "papst.webp",
  engel: "engel.webp",
  faehrmann: "faehrmann.webp",
  braut: "braut.webp",
  aal: "aal.webp",
  lotse: "lotse.webp",
  koenigin: "koenigin.webp",
  uhrmacher: "uhrmacher.webp",
  spinne: "spinne.webp",
  spiegel: "spiegel.webp",
  sonne: "sonne.webp",
  zeit: "zeit.webp",
  reif: "reif.webp",
  bar: "bar.webp",
  schnee: "schnee.webp",
  mammut: "mammut.webp",
  gletscher: "gletscher.webp",
  dorn: "dorn.webp",
  motte: "motte.webp",
  jaeger: "jaeger.webp",
  wurzel: "wurzel.webp",
  rose: "rose.webp",
  diener: "diener.webp",
  violine: "violine.webp",
  pfau: "pfau.webp",
  marionette: "marionette.webp",
  herzog: "herzog.webp",
  salz: "salz.webp",
  skarabaeus: "skarabaeus.webp",
  schlange: "schlange.webp",
  glas: "glas.webp",
  duene: "duene.webp",
  tinte: "tinte.webp",
  wachs: "wachs.webp",
  buch: "buch.webp",
  richter: "richter.webp",
  leere: "leere.webp",
  sturm: "sturm.webp",
  greif: "greif.webp",
  komet: "komet.webp",
  mond: "mond.webp",
  ursprung: "ursprung.webp",
  krypta: "krypta.webp",
  hain: "hain.webp",
  ball: "ball.webp",
  wueste: "wueste.webp",
  saal: "saal.webp",
  himmel: "himmel.webp",
};
function home() {
  resetTrial();
  lesson = null;
  if (music && music.index !== 0) music.play(0, 0.5);
  const p = progress();
  level = chapterStart() + Math.min(p.step, 4);
  practice = false;
  show(
    "home",
    emblem +
      "<h1>Totenglocke</h1>" +
      rule +
      btn(
        "chapters",
        "Kapitel " + roman[prefs.chapter] + " · " + volumes[prefs.chapter].title + "  ›",
        "pick",
      ) +
      main(
        "continue",
        p.step === 5
          ? "Das Urteil"
          : p.offering
            ? "Gabe wählen"
            : p.step || p.started
              ? "Fortsetzen"
              : "Spiel beginnen",
      ) +
      btn("trials", "◆　Spielmodi　◆", "gate") +
      '<div class="links">' +
      btn("book", "Wächter") +
      "<i></i>" +
      btn("help", "Spielweise") +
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
    hint: "Drei Blätter, drei kurze Töne. Tippe jedes Blatt auf dem passenden Siegel.",
  },
  {
    title: "Masken",
    level: 25,
    bar: "i---k---j---k---",
    hint: "Die rosa Maske springt auf eine andere Spur. Tippe erst, wenn sie das Ziel erreicht.",
  },
  {
    title: "Sonnen",
    level: 30,
    bar: "q---p---r---q---",
    hint: "Fange drei Sonnen für ein Leben. Eine verpasste Sonne zählt nicht als Fehler.",
  },
  {
    title: "Tinte",
    level: 35,
    bar: "G---I---H---I---",
    hint: "Merke dir die Spur, bevor die Feder verschwindet. Tippe dort, wenn sich die Ringe schließen.",
  },
  {
    title: "Doppelton & Echo",
    level: 10,
    bar: "L---M---R---M---",
    hint: "Zwei Pfeile (»): einmal tippen und loslassen. Ein Pfeil (›): einen Schlag später dasselbe Siegel noch einmal antippen.",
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
      "<p>Ohne Lebensverlust · Freies Wiederholen</p>" +
      back("help"),
  );
}
function help() {
  lesson = null;
  show(
    "help",
    eyebrow("Spielweise") +
      "<h2>Klingentanz</h2>" +
      "<p>Tippe auf das passende Siegel, wenn die Klingenspitze seine Mitte erreicht. Am PC gehen auch <b>A S D</b> oder <b>← ↓ →</b>.</p>" +
      '<p><b style="color:#ff8266">Rot</b> pariert. <b style="color:#ffcf65">Gold</b> kontert für dreifachen Schaden. Bei <b style="color:#81dffa">Blau</b> gedrückt halten, bis die Spur erlischt.</p>' +
      "<p>Violette Kreuze auslassen. Silber zweimal im Abstand eines Schlags tippen. Fünf perfekte Treffer lösen die Glocke aus. Esc pausiert.</p>" +
      btn("mode", "‹<b>" + modes[prefs.mode] + "</b>›", "sub") +
      "<p>" +
      ["Langsameres Tempo, neun Leben.", "Normales Tempo, sechs Leben.", "Höheres Tempo, vier Leben."][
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
        ["backing", "Begleitung"],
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
      '<label>Weniger Bewegung<input id="reduced" type="checkbox" ' +
      (prefs.reduced ? "checked" : "") +
      "></label>" +
      "<p>Bei 0 % Begleitung bleiben Takt und Spielsignale hörbar. 0 ms Bildversatz nutzt die automatische Tonkorrektur.</p>" +
      back(),
  );
}
function book() {
  const p = progress();
  show(
    "book",
    eyebrow(modes[prefs.mode] + " · Einzelkampf") +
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
            (open ? b.name : "Versiegelt") +
            "</b><small>" +
            (r ? r.score + " · " + r.rank : roman[i]) +
            "</small></button>"
          );
        })
        .join("") +
      "<p>Ohne Gaben · Eigene Bestwerte</p>" +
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
      main("fight", "Kampf beginnen") +
      back(practice ? "book" : "home"),
    b.art,
  );
}
function fight() {
  duel = new Duel(level, prefs.mode, lesson ? [] : bag, event, lesson);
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
  if (lesson) {
    byId("blood").textContent = "ÜBUNG";
    byId("charge").textContent = "";
    byId("points").firstElementChild.textContent = d.hits + " / 8";
    byId("points").lastElementChild.textContent = d.failed + " FEHLER";
  } else byId("points").firstElementChild.textContent = String(d.score).padStart(6, "0");
  if (!lesson) byId("points").lastElementChild.textContent = d.combo > 1 ? d.combo + " × SERIE" : "";
  for (let b of byId("health").children) b.style.transform = "scaleX(" + d.enemy / d.boss.life + ")";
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
    frozen: "Frost zu spät gelöst",
    trap: "Trugbild",
    early: "Zu früh",
    late: "Verpasst",
    wrong: duel.kind === "answer" ? "Gesucht war " + ["links", "Mitte", "rechts"][n.lane] : "Falsche Seite",
    short: n.ice ? "Frost zu früh gelöst" : "Zu kurz",
    perfect: "Perfekt",
    hit: n.sun ? "Sonne" : n.gold ? "Konter" : "Pariert",
    hold: n.ice ? "Frost" : "Halten",
    bell: "Glockenschlag",
  }[type];
  // Keep the mallet reply clear of additional impact samples.
  if (bad || (duel.kind !== "answer" && duel.kind !== "mass"))
    music.effect(bad ? "hurt" : type, n.lane);
  if (!bad && (n.run || n.sun || n.ice || n.mask || n.ink))
    music.effect(n.run ? "leaf" : n.sun ? "sun" : n.ice ? "ice" : n.mask ? "mask" : "ink", n.lane);
  if (n.echo && !bad) music.effect(n.echo === 1 ? "tick" : "tock", n.lane);
  if (n.gold && !bad && duel.kind !== "mass") music.effect("riposte", n.lane);
  impact(
    n.lane,
    bad ? "#ff210e" : type === "hold" ? "#6efbff" : "#ffce77",
    bad ? 1.35 : type === "bell" ? 2.15 : type === "hold" ? 0.3 : n.gold ? 1.4 : 1,
    title,
  );
  if (run && ["bell", "perfect", "hit"].includes(type)) {
    if (duel.weapon && slashes.length) slashes[slashes.length - 1].arm = duel.weapon;
    if ([10, 20, 30, 50].includes(duel.combo) && !["answer", "mass"].includes(duel.kind))
      toast = { 10: "Blutrausch", 20: "Klopfendes Herz", 30: "Fieber", 50: "Blutsturm" }[duel.combo];
  }
  refresh();
}
function rank() {
  let d = duel;
  return !d.failed && d.perfect >= d.hits * 0.8 ? "S" : d.failed <= 1 ? "A" : d.failed <= 3 ? "B" : "C";
}
function result() {
  music.play(0, 0.5);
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
    eyebrow(d.win ? "Sieg · Rang " + rank() : "Die Nacht beginnt erneut") +
      "<h2>" +
      (d.win ? "Bann gebrochen" : "Gefallen") +
      "</h2>" +
      "<p>" +
      d.score +
      " Punkte &nbsp; · &nbsp; " +
      d.perfect +
      " perfekt &nbsp; · &nbsp; " +
      d.best +
      " in Folge</p>" +
      (!d.win
        ? "<p>Treffe die Siegel im Takt. Wechsle im Hauptmenü auf „Pilger“ für mehr Zeit und Leben.</p>"
        : "") +
      (d.win && !practice
        ? main("continue", level % 5 === 4 ? volumes[prefs.chapter].gate : "Gabe wählen")
        : main("fight", "Erneut kämpfen")) +
      back(practice ? "book" : "home", practice ? "Wächter" : "Hauptmenü"),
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
    eyebrow("Nach dem " + ["ersten", "zweiten", "dritten", "vierten"][level % 5] + " Schlag") +
      "<h2>Wähle eine Gabe</h2><p>Bleibt bis zum Ende dieser Nacht.</p>" +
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
  if (prefs.chapter)
    return show(
      "end",
      eyebrow(v.title) +
        "<h2>Das Urteil</h2><q>" +
        v.judgment +
        "</q><p>" +
        v.question +
        "</p>" +
        main("ring", v.choices[0]) +
        btn("break", v.choices[1]),
    );
  show(
    "end",
    eyebrow("Der sechste Schlag") +
      "<h2>Das Urteil</h2><q>Dein Bruder legt dir das Seil in die Hand. Unter euch brennt die Stadt. Zum ersten Mal hörst du die Menschen singen.</q><p>Läute und gib ihnen die Nacht zurück. Oder zerbrich die Glocke und lass den Morgen kommen.</p>" +
      main("ring", "Läuten") +
      btn("break", "Die Glocke zerbrechen"),
  );
}
function ending(ring) {
  const p = progress();
  p.endings |= ring ? 1 : 2;
  p.step = 0;
  p.items = [];
  p.started = false;
  save();
  music.effect(ring ? "bell" : "loss");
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
      main("chapters", "Kapitel wählen") +
      back("home", "Hauptmenü"),
  );
}
function pauseHint() {
  const frost = Array.from(duel.held.values()).find((n) => n.ice);
  if (!frost) return duel.boss.tip;
  const lane = ["links", "in der Mitte", "rechts"][frost.lane];
  return "Frost unterbrochen. Nach „Weiter“ bei „Loslassen“ einmal " + lane + " tippen.";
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
  // A second finger on the same seal must not release the first finger’s hold.
  const at = time(stamp),
    held = duel.held.get(l);
  if (held && !held.rebind && (held.ice || at < held.end)) return;
  if (duel.kind !== "answer" && duel.kind !== "mass") music.effect("cut", l);
  duel.press(l, at);
  // Only the pointer that started this particular hold can finish it.
  down.set(id, duel.held.get(l));
}
function release(id, stamp) {
  const held = down.get(id);
  down.delete(id);
  if (!held || view !== "fight" || duel.done || duel.held.get(held.lane) !== held) return;
  duel.release(held.lane, time(stamp));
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
window.onpointercancel = (e) => {
  // A cancelled gesture carries no intentional release time. Pause a hold
  // so the player can finish it using the regular resume controls.
  const held = down.get(e.pointerId);
  down.delete(e.pointerId);
  if (view === "fight" && held && duel.held.get(held.lane) === held) pause();
};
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
    window.glockeBack();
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
window.glockePause = () => {
  if (view === "intro") return intro.pause();
  pause();
  if (music) music.c.suspend();
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) window.glockePause();
  else if (view !== "paused") if (music) music.c.resume();
});
window.onblur = pause;
window.glockeResume = () => {
  if (view === "intro") intro.resume();
};
window.glockeBack = () => {
  if (view === "intro") {
    intro.finish();
    return true;
  }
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
