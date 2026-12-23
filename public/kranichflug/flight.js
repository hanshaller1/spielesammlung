"use strict";
const $ = (id) => document.getElementById(id);
let mode = "home",
  s,
  clock = 0,
  previous = performance.now(),
  keys = new Set(),
  drag = null;
const storageKey = "kranichflug.v1";
const boards = difficulties.map((_, i) => createLeaderboard(i));
const highscores = difficulties.map(() => 0);
const formatPoints = (points) => points.toLocaleString("de-DE");
const records = difficulties.map(() => Array(courses.length).fill(0));
const aids = { altitudeHelp: true, diamondHelp: true, dottedHelp: true };
let difficulty = 1,
  sound = true;
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved) {
    if (Number.isInteger(saved.difficulty) && difficulties[saved.difficulty]) difficulty = saved.difficulty;
    records.forEach((list, d) => {
      // Scores from 1.0 and 1.1 used the rules now called Normal.
      const source = Array.isArray(saved.records) ? saved.records[d] : d === 1 ? saved.best : null;
      if (Array.isArray(source)) records[d] = list.map((_, i) => clamp(source[i] | 0, 0, 3));
    });
    if (Array.isArray(saved.highscores))
      highscores.forEach((_, i) => {
        const value = saved.highscores[i];
        if (Number.isSafeInteger(value) && value >= 0) highscores[i] = value;
      });
    sound = saved.sound !== false;
    for (const key of Object.keys(aids)) aids[key] = saved[key] !== false;
  }
} catch {
  /* Local play also works without storage. */
}
let best = records[difficulty];
function save() {
  try {
    localStorage.setItem(
      storageKey,
      JSON.stringify({ best: records[1], records, highscores, difficulty, sound, ...aids }),
    );
  } catch {}
}
function unlocked(list = best) {
  const next = list.findIndex((n) => !n);
  return next < 0 ? courses.length - 1 : next;
}
let audio, master, echo;
function unlockAudio() {
  if (!sound) return;
  try {
    if (!audio) {
      audio = new AudioContext();
      master = audio.createGain();
      master.gain.value = 0.45;
      master.connect(audio.destination);
      echo = audio.createDelay();
      echo.delayTime.value = 0.315;
      const feedback = audio.createGain();
      feedback.gain.value = 0.24;
      echo.connect(feedback);
      feedback.connect(echo);
      feedback.connect(master);
    }
    if (audio.state === "suspended") audio.resume().catch(() => {});
  } catch {
    audio = null;
  }
}
function tone(note, len, level, lag = 0, type = "sine") {
  if (!sound || !audio) return;
  const start = audio.currentTime + lag,
    osc = audio.createOscillator(),
    env = audio.createGain();
  osc.type = type;
  osc.frequency.value = 440 * 2 ** ((note - 69) / 12);
  env.gain.setValueAtTime(0.0001, start);
  env.gain.exponentialRampToValueAtTime(level, start + Math.min(0.035, len * 0.12));
  env.gain.exponentialRampToValueAtTime(0.0001, start + len);
  osc.connect(env);
  env.connect(master);
  env.connect(echo);
  osc.start(start);
  osc.stop(start + len + 0.01);
}
function chime(n) {
  tone(n, 1.9, 0.215);
  tone(n + 12, 0.77, 0.08);
  tone(n + 19, 0.31, 0.036, 0, "triangle");
}
function music() {
  const beat = s.beat++,
    root = [50, 45, 53, 55, 47, 43, 52, 46, 57][act];
  const notes = [0, 7, 12, 14, 19, 17, 14, 12, 5, 12, 17, 19, 24, 19, 17, 12];
  if (beat % 4 === 0) tone(root - 12 + [0, -2, -5, -7][(beat / 4) % 4], 4.7, 0.135);
  const melodyIndex = act < 3 ? beat % 16 : (beat * (act % 2 ? 3 : 1) + act * 2) % 16;
  tone(root + notes[melodyIndex], 1.7, 0.066, 0, "triangle");
  s.musicAt += s.run ? s.events[s.next].gap * 0.5 : (courses[s.level][3] * 0.5) / s.speed;
}
function soundUI() {
  $("sound").classList.toggle("off", !sound);
  $("sound").setAttribute("aria-pressed", String(sound));
}
function changeSound() {
  sound = !sound;
  unlockAudio();
  if (master) master.gain.value = sound ? 0.45 : 0;
  if (sound) chime(74);
  soundUI();
  save();
}
$("sound").onclick = changeSound;
for (const key of Object.keys(aids)) {
  const button = $(key);
  function refresh() {
    button.setAttribute("aria-checked", String(aids[key]));
    button.querySelector("span").textContent = aids[key] ? "An" : "Aus";
  }
  button.onclick = () => {
    aids[key] = !aids[key];
    refresh();
    save();
  };
  refresh();
}
function fit() {
  resize(!s, s ? actFor(s.level) : 0);
  if (s) s.trail.fill(W * 0.5 + s.pos * X * 0.82);
  paint(clock, s);
}
function showHome() {
  mode = "home";
  s = null;
  keys.clear();
  drag = null;
  $("overlay").hidden = $("hud").hidden = true;
  $("home").hidden = $("sound").hidden = false;
  $("start").textContent = "Flug beginnen";
  fit();
}
const action = (id, label, primary = false) =>
  '<button id="' + id + '" class="' + (primary ? "brush" : "") + '">' + label + "</button>";
function sheet(label, title, body) {
  $("overlay").hidden = false;
  $("home").hidden = true;
  $("sound").hidden = true;
  $("sheet").innerHTML = '<div class="eyebrow">' + label + '</div><h2 id="heading">' + title + "</h2>" + body;
  $("sheet").scrollTop = 0;
  $("sheet").querySelector("button:not(:disabled)").focus({ preventScroll: true });
}
function chooseDifficulty(toMap = false, endless = false) {
  mode = "difficulty";
  const choices = difficulties
    .map((d, i) => {
      const progress = records[i],
        level = progress[lastLevel] ? 0 : unlocked(progress);
      const detail = endless
        ? "Highscore · " + formatPoints(highscores[i]) + " Punkte"
        : toMap
          ? progress.reduce((a, b) => a + b, 0) + " / " + maxSeals + " Siegel"
          : "Strecke " + (level + 1) + " · " + ringGoal(level, i) + " Ringe";
      const wind = [0, 1, 2]
        .slice(0, i + 1)
        .map((_, j) => '<path d="M' + (3 + 4 * j) + " " + (10 + j * 10) + "h" + (24 - 5 * j) + 'q7 0 5-5t-7 0" />')
        .join("");
      return (
        '<button class="choice" data-d="' +
        i +
        '"' +
        (i === difficulty ? ' aria-current="true"' : "") +
        '><svg viewBox="0 0 40 36" aria-hidden="true">' +
        wind +
        "</svg><span><strong>" +
        d.name +
        "</strong><small>" +
        d.description +
        "</small><em>" +
        detail +
        '</em></span><b aria-hidden="true">→</b></button>'
      );
    })
    .join("");
  const rules = endless
    ? "<small>100 bis 200 Punkte pro Ring. Mitte +50, Gold +150. Alle zehn Ringe wird es schwerer. Drei Fehler beenden den Flug.</small>"
    : "";
  sheet(
    endless ? "Dein Rekord je Schwierigkeit" : toMap ? "Strecken wählen" : "Vor dem Start",
    endless ? "Endlosflug" : "Schwierigkeit",
    rules +
      choices +
      (endless
        ? '<div class="actions">' + action("openTop", "Top 10") + action("cancel", "Zurück") + "</div>"
        : action("cancel", "Zurück")),
  );
  if (endless) $("openTop").onclick = () => showRanking(difficulty);
  $("cancel").onclick = showHome;
  document.querySelectorAll(".choice").forEach((button) => {
    button.onclick = () => {
      difficulty = +button.dataset.d;
      best = records[difficulty];
      save();
      if (endless) begin(0, true);
      else if (toMap) map(actFor(unlocked()));
      else begin(best[lastLevel] ? 0 : unlocked());
    };
  });
  document.querySelector('.choice[aria-current="true"]').focus({ preventScroll: true });
}
function map(n) {
  if (s) showHome();
  mode = "map";
  const rows = courses
    .slice(n * levelsPerAct, (n + 1) * levelsPerAct)
    .map(([name], j) => {
      const l = n * levelsPerAct + j;
      return (
        '<button class="track" data-l="' +
        l +
        '" ' +
        (l > unlocked() ? "disabled" : "") +
        ">" +
        String(l + 1).padStart(2, "0") +
        "　" +
        name +
        "<span>" +
        (l <= unlocked() ? "<em>" + featherCount(book.feathers[l]) + "/3</em> " : "") +
        (l > unlocked() ? "–" : seals(best[l])) +
        "</span></button>"
      );
    })
    .join("");
  sheet(
    difficulties[difficulty].name +
      " · Akt " +
      actNumbers[n] +
      " · " +
      best.reduce((a, b) => a + b, 0) +
      " / " +
      maxSeals +
      " Siegel",
    acts[n],
    "<small>Federn · Siegel" +
      (book.ghost ? " · Geist aktiv" : "") +
      "</small>" +
      rows +
      '<div class="actions">' +
      action("prev", "← Akt") +
      action("homeBtn", "Zurück") +
      action("next", "Akt →") +
      "</div>",
  );
  $("prev").disabled = n === 0;
  $("next").disabled = n === acts.length - 1;
  $("prev").onclick = () => map(n - 1);
  $("next").onclick = () => map(n + 1);
  $("homeBtn").onclick = showHome;
  document.querySelectorAll(".track").forEach((el) => (el.onclick = () => begin(+el.dataset.l)));
}
function help() {
  mode = "help";
  sheet(
    "Spielregeln",
    "Mit dem Wind",
    "<p>Ziehe in alle Richtungen oder nutze Pfeiltasten oder WASD. " +
      (aids.diamondHelp
        ? "Die Raute zeigt den nächsten Durchflug."
        : aids.dottedHelp
          ? "Folge der Punktlinie zum nächsten Durchflug."
          : "Fliege durch die Mitte der Ringe.") +
      "</p>" +
      (aids.altitudeHelp
        ? "<p>Goldene Pfeile zeigen, ob du steigen oder sinken musst. Bei Grün passt die Höhe. Beim Haken bist du auf Kurs.</p>"
        : "<p>Die Flughilfen kannst du im Hauptmenü einzeln ein- und ausschalten.</p>") +
      "<p>Weiche Masken, Schwärmen und Naturgewalten aus. Drei Ringe laden den Windstoß. Tippen oder Leertaste schützt kurz und zieht nahe Ringe an.</p><p>Ein Ring zählt 100 Punkte, die Mitte bringt 50 extra. Goldene Sonnenringe geben 150 extra und füllen den Windstoß. Türkis führt auf einen schmaleren Pfad und bringt 250 extra.</p><p>Steuere gegen Windpfeile. Folge dem weißen Kranich im Windschatten für Energie. Schnelles Sinken beschleunigt dich. Sammle die drei Federn jeder Strecke für neues Gefieder.</p>" +
      "<small>Ein Siegel fürs Ringziel, je ein weiteres für einen Flug ohne Treffer und für alle Ringe.</small>" +
      action("ok", "Verstanden", true),
  );
  $("ok").onclick = showBook;
}
function seals(n) {
  return "◆".repeat(n) + "◇".repeat(3 - n);
}
function hint(msg, duration = 2) {
  $("hint").textContent = msg;
  s.hintUntil = s.t + duration;
}
function begin(l, endless = false, options = {}) {
  unlockAudio();
  keys.clear();
  drag = null;
  mode = "play";
  $("home").hidden = $("overlay").hidden = $("sound").hidden = true;
  $("hud").hidden = false;
  s = {
    run: endless
      ? { points: 0, streak: 0, longest: 0, passed: 0, previousBest: highscores[difficulty], distance: 0 }
      : null,
    level: l,
    difficulty: options.day !== undefined ? 1 : difficulty,
    speed: options.zen ? 0.65 : options.day !== undefined ? 1 : difficulties[difficulty].speed,
    goal: endless ? null : ringGoal(l, difficulty),
    ...aids,
    events: endless ? extendEndless([], difficulty) : makeCourse(l, difficulty),
    t: 0,
    pos: 0,
    target: 0,
    height: 0,
    targetHeight: 0,
    pitch: 0,
    roll: 0,
    trail: Array(43).fill(0),
    dust: [],
    next: 0,
    hp: 3,
    score: 0,
    charge: 0,
    boost: 0,
    flash: 0,
    beat: 0,
    musicAt: 0,
    trailAt: 0,
  };
  startJourney(s, options);
  $("level").textContent = s.zen ? "Zen" : s.day !== null ? "Tagesflug" : l + 1 + " · " + courses[l][0];
  $("hud").classList.toggle("zen", s.zen);
  $("hud").classList.toggle("endless", endless);
  $("record").hidden = s.zen;
  $("gust").hidden = s.zen;
  const tips = [
    s.altitudeHelp
      ? "Ziehen oder Pfeiltasten · Bei Grün Höhe halten"
      : "Ziehen oder Pfeiltasten · " +
        (s.diamondHelp ? "Ziele auf die Raute" : s.dottedHelp ? "Folge der Punktlinie" : "Ziele auf die Ringmitte"),
    "Drei Ringe laden deinen Windstoß auf.",
    "Weiche den roten Masken aus!",
    "Lass die Welle hinter dir.",
    "Im Mondlicht wandern die Ringe.",
    "Steige und sinke mit den Ringen.",
    "Zwischen zwei Masken bleibt eine Lücke.",
    "Der Schwarm ist ganz nah.",
    "Jetzt bewegen sich auch die Masken.",
    "Der Windstoß zieht nur nahe Ringe an.",
    "Halte den Kurs zwischen den Klippen.",
    "Ein letzter Flug bis zum Schwarm.",
    "Führe den Schwarm zwischen die Bambusinseln.",
    "Folge dem Wechsel zwischen links und rechts.",
    "Halte die Höhe in den langen Kurven.",
    "Die Wächter stehen paarweise am Pass.",
    "Im Schnee wechseln die Ringe die Höhe.",
    "Zwischen den Eisnadeln geht es steil auf und ab.",
    "Die nächste Lücke liegt hinter dem Grat.",
    "Halte den Windstoß für den letzten Aufstieg bereit.",
    "Die Ringe steigen mit der heißen Luft.",
    "Beobachte den Rhythmus der Aufwinde.",
    "Folge dem Lavastrom durch die Inseln.",
    "Hinter der dunklen Sonne beginnt die Nacht.",
    "Die Lichter der Fähren weisen nach Norden.",
    "Die Ringe kreisen wie die Sterne.",
    "Fliege im Bogen um die Wächter.",
    "Die letzte Fähre verschwindet im Nebel.",
    "Im Sturm wechseln die Abstände der Ringe.",
    "Kurze Böen folgen auf weite Kurven.",
    "Spare den Windstoß für enge Wechsel.",
    "Durch das Auge geht es zurück ins Licht.",
    "Der Schwarm folgt dir zur Küste.",
    "Zwischen den Blüten kreisen die letzten Wächter.",
    "Der Hafen liegt hinter dem goldenen Tor.",
    "Führe den Schwarm nach Hause.",
  ];
  hint(
    s.zen
      ? "Zen · " + acts[actFor(l)]
      : s.run
        ? "Drei Fehler beenden den Flug."
        : s.day !== null
          ? "Tagesflug · 18 von 24 Ringen"
          : l === 3
            ? "Zwei Fehlflüge in Folge und die Welle trifft dich"
            : l % 4 === 3
              ? finales[actFor(l)]
              : s.record && book.ghost
                ? "Geisterflug · " + formatPoints(s.record.points) + " Punkte"
                : tips[l],
    3.05,
  );
  $("bar").style.width = "0%";
  fit();
  hud();
  previous = performance.now();
  chime(62);
}
function hud() {
  if (s.run) {
    $("score").textContent = formatPoints(s.run.points);
    $("record").textContent = "Rekord " + formatPoints(highscores[s.difficulty]);
    $("level").textContent = "Stufe " + endlessStage(s.run.passed) + " · Serie " + s.run.streak;
  } else {
    $("score").textContent = s.score + " / " + s.goal;
    $("record").textContent =
      formatPoints(s.points) +
      " Pkt." +
      (s.campaign ? " · " + featherCount(book.feathers[s.level]) + "/3 Federn" : "");
  }
  $("life").innerHTML = [0, 1, 2].map((n) => '<i style="opacity:' + (n < s.hp ? 1 : 0.22) + '"></i>').join("");
  $("life").setAttribute("aria-label", s.hp + " Leben");
  $("charge").textContent = seals(s.charge);
  $("gust").classList.toggle("ready", s.charge === 3);
  $("gust").disabled = s.charge < 3;
}
function gust() {
  if (mode !== "play" || s.zen || s.charge !== 3) return;
  s.boost = gustDuration;
  s.charge = 0;
  hud();
  hint("Windstoß", 0.85);
  for (let i = 0; i < 5; i++) tone(50 + 7 * i, 1.3, 0.12, i * 0.058, "triangle");
}
function pause() {
  if (mode !== "play") return;
  mode = "paused";
  keys.clear();
  drag = null;
  if (audio) audio.suspend().catch(() => {});
  sheet(
    s.zen
      ? "Zen · " + acts[act]
      : s.day !== null
        ? "Tagesflug"
        : difficulties[s.difficulty].name + (s.run ? " · Endlosflug" : " · Strecke " + (s.level + 1)),
    "Pause",
    (s.zen
      ? "<p>Mit dem Wind treiben</p>"
      : s.run
        ? "<p>Stufe " +
          endlessStage(s.run.passed) +
          " · " +
          formatPoints(s.run.points) +
          " Punkte<br>Rekord " +
          formatPoints(highscores[s.difficulty]) +
          "</p>"
        : "<p>" + courses[s.level][0] + "　·　" + s.score + " von " + s.goal + " Ringen</p>") +
      action("resume", "Weiter", true) +
      '<div class="actions">' +
      action("retry", "Neustart") +
      action("toggle", sound ? "Ton aus" : "Ton an") +
      action("homeBtn", "Hauptmenü") +
      "</div>",
  );
  $("resume").onclick = resume;
  $("homeBtn").onclick = showHome;
  $("retry").onclick = () => (s.run ? begin(0, true) : begin(s.level, false, s.options));
  $("toggle").onclick = () => {
    changeSound();
    $("toggle").textContent = sound ? "Ton aus" : "Ton an";
  };
}
function resume() {
  mode = "play";
  unlockAudio();
  $("overlay").hidden = true;
  previous = performance.now();
  s.target = s.pos;
  s.targetHeight = s.height;
}
function showRanking(selected) {
  mode = "ranking";
  const board = boards[selected],
    rows = board.read();
  const tabs = difficulties
    .map((d, i) => '<button data-board="' + i + '" aria-pressed="' + (selected === i) + '">' + d.name + "</button>")
    .join("");
  sheet(
    "Endlosflug · " + (board.temporary ? "Nur für diese Sitzung" : "Lokal"),
    "Top 10",
    '<div class="board-tabs" role="group" aria-label="Schwierigkeit">' +
      tabs +
      "</div>" +
      (rows.length
        ? '<ol id="standings" aria-label="Platz, Name und Punkte"></ol>'
        : "<p>Noch kein Eintrag auf „" + difficulties[selected].name + "“.<br>Wer fliegt als Erstes?</p>") +
      "<small>Pro Name zählt der beste Flug. Bei Gleichstand liegt der frühere Eintrag vorn.</small>" +
      action("rankingBack", "Zurück"),
  );
  for (const button of $("sheet").querySelectorAll("[data-board]")) {
    button.onclick = () => showRanking(Number(button.dataset.board));
    if (button.getAttribute("aria-pressed") === "true") button.focus({ preventScroll: true });
  }
  rows.forEach((row, i) => {
    const li = document.createElement("li");
    li.innerHTML = "<b>" + (i + 1) + "</b><bdi></bdi><span>" + formatPoints(row.points) + "</span>";
    li.querySelector("bdi").textContent = row.name;
    if (selected === s?.difficulty && row.name === s.run.entry?.name && row.points === s.run.entry.points) {
      li.setAttribute("aria-current", "true");
    }
    $("standings").append(li);
  });
  $("rankingBack").onclick = back;
}

function finishEndless(first = true) {
  mode = "result";
  const board = boards[s.difficulty];
  const rows = board.read();
  const canEnter = !s.run.entry && board.qualifies(s.run.points, rows);
  const form = canEnter
    ? '<form id="scoreEntry"><label for="pilot">Dein Name für die lokale Top 10</label>' +
      '<div><input id="pilot" name="pilot" maxlength="18" placeholder="Name" autocomplete="off" spellcheck="false" enterkeyhint="done">' +
      '<button type="submit">Eintragen</button></div><small id="scoreError" role="status"></small></form>'
    : '<small class="entry-status">' +
      (s.run.entry
        ? board.temporary
          ? "Nur für diese Sitzung eingetragen"
          : "In die Top 10 eingetragen"
        : s.run.points
          ? "Für Platz 10 brauchst du mehr als " + formatPoints(rows[9].points) + " Punkte."
          : "Fliege durch einen Ring für deinen ersten Eintrag.") +
      "</small>";
  const { points, previousBest, passed, longest } = s.run;
  const improved = points > previousBest;
  sheet(
    "Endlosflug · " + difficulties[s.difficulty].name,
    improved ? "Neuer Rekord!" : "Flug beendet",
    '<div class="run-score">' +
      formatPoints(points) +
      " Punkte</div>" +
      "<p>Highscore " +
      formatPoints(highscores[s.difficulty]) +
      " · Stufe " +
      endlessStage(passed - 1) +
      "</p>" +
      "<small>" +
      s.score +
      " Ringe · Längste Serie " +
      longest +
      "</small>" +
      earnedText() +
      form +
      action("go", "Noch einmal", true) +
      '<div class="actions">' +
      action("openTop", "Top 10") +
      action("another", "Schwierigkeit") +
      action("homeBtn", "Hauptmenü") +
      "</div>",
  );
  if (canEnter) {
    const input = $("pilot");
    input.value = s.run.draft || "";
    input.oninput = () => {
      s.run.draft = input.value;
      $("scoreError").textContent = "";
    };
    $("scoreEntry").onsubmit = (event) => {
      event.preventDefault();
      if (mode !== "result" || s.run.entry) return;
      const result = board.submit(input.value, points);
      if (result.error) {
        $("scoreError").textContent = result.error;
        input.focus();
        return;
      }
      s.run.entry = result.entry;
      showRanking(s.difficulty);
    };
  }
  $("openTop").onclick = () => showRanking(s.difficulty);
  $("go").focus({ preventScroll: true });
  $("go").onclick = () => begin(0, true);
  $("another").onclick = () => {
    showHome();
    chooseDifficulty(false, true);
  };
  $("homeBtn").onclick = showHome;
  if (first) (improved ? [62, 69, 74, 78, 81] : [60, 55, 50]).forEach((note, i) => tone(note, 2, 0.19, i * 0.146));
}
function finish() {
  mode = "result";
  drag = null;
  keys.clear();
  if (s.run) return finishEndless();
  if (s.day !== null) return endDaily();
  const l = s.level,
    earned = sealsFor(s),
    final = l === lastLevel && earned > 0;
  best[l] = Math.max(best[l], earned);
  save();
  const txt = final
    ? "Im ersten Licht landet ihr zwischen den Blüten der Goldküste. Der ganze Schwarm ist zu Hause."
    : earned
      ? l === reunionLevel
        ? "Du hast den Schwarm gefunden. Jetzt folgst du den grünen Inseln und führst ihn zur Goldküste."
        : l % levelsPerAct === levelsPerAct - 1
          ? "Du hast „" + acts[actFor(l)] + "“ durchquert. Weiter geht es mit „" + acts[actFor(l + 1)] + "“."
          : "Du hast das Ringziel erreicht."
      : s.hp
        ? "Dir fehlen noch " + (s.goal - s.score) + " bis zum Ringziel."
        : "Drei Treffer haben dein Papier zerrissen.";
  sheet(
    difficulties[s.difficulty].name + " · " + (l + 1) + " · " + courses[l][0],
    final ? "Zu Hause" : earned ? "Ziel erreicht" : "Gegenwind",
    '<div class="seals">' +
      seals(earned) +
      "</div><p>" +
      txt +
      "</p><small>" +
      s.score +
      " von " +
      s.events.length +
      " Ringen　·　" +
      (3 - s.hp) +
      " Treffer</small>" +
      keepFlight(earned) +
      action("go", final ? "Alle Strecken" : earned ? "Weiterfliegen" : "Erneut versuchen", true) +
      '<div class="actions">' +
      (earned ? action("retry", "Wiederholen") : action("tracks", "Strecken")) +
      action("homeBtn", "Hauptmenü") +
      "</div>",
  );
  $("go").onclick = () => (final ? map(acts.length - 1) : begin(earned ? l + 1 : l));
  $("homeBtn").onclick = showHome;
  if (earned) $("retry").onclick = () => begin(l);
  else $("tracks").onclick = () => map(act);
  (earned ? [62, 69, 74, 78, 81] : [60, 55, 50]).forEach((n, i) => tone(n, 2, 0.19, i * 0.146));
}

function burst(hit) {
  for (let i = 0; i < 34; i++) {
    const a = (TAU * i) / 34,
      r = 0.12 + Math.random() * 0.37;
    s.dust.push({
      x: W * 0.5 + s.pos * X * 0.82,
      y: flightY(s.height),
      dx: cos(a) * r,
      dy: sin(a) * r - 0.14,
      born: s.t,
      col: hit ? (i % 2 ? "#e93317" : "#251932") : i % 2 ? "#ffcf49" : "#fff6bb",
    });
  }
}
function cross(e) {
  if (s.zen) {
    if (insideRing(e, s.pos, s.height, s.level, false)) {
      e.hit = true;
      burst(false);
      chime(69 + (s.next % 5));
    }
    s.next++;
    return;
  }
  let damage = touchesMask(e, s.pos, s.height) || hitWall(e, s.pos);
  const alternate = !!e.fork && insideRing(e.fork, s.pos, s.height, s.level, s.boost);
  const collected = (alternate || insideRing(e, s.pos, s.height, s.level, s.boost)) && (!damage || s.boost);
  if (s.campaign && s.level === 3) {
    s.wavePressure = collected || s.boost ? Math.max(0, s.wavePressure - 0.5) : s.wavePressure + 0.5;
    if (s.wavePressure >= 1) {
      damage = true;
      s.wavePressure = 0;
    } else if (s.wavePressure && !damage) hint("Die Welle naht · Triff den nächsten Ring!", 1.05);
  }
  if (!collected) s.chain = 0;
  if (s.run && !collected) s.run.streak = 0;
  if ((damage || (s.run && !collected)) && !s.boost) {
    s.hp--;
    s.flash = 0.58;
    burst(true);
    e.hit = true;
    tone(33, 0.63, 0.36, 0, "triangle");
    tone(38, 0.38, 0.28, 0.08, "triangle");
    hint(damage ? "Treffer" : "Ring verpasst", 0.72);
  } else if (collected) {
    e.hit = true;
    s.score++;
    burst(false);
    const extra = ringPrize(e, alternate);
    if (s.run) {
      const run = s.run;
      run.streak++;
      run.longest = Math.max(run.streak, run.longest);
      const bonus = awardRing(run.streak) + extra;
      run.points += bonus;
      if (run.points > highscores[s.difficulty]) {
        highscores[s.difficulty] = run.points;
        save();
      }
      if (run.previousBest > 0 && run.points > run.previousBest && run.points - bonus <= run.previousBest)
        hint("Neuer Rekord!", 1);
      else if (run.streak === 5) hint("Serie · 200 Punkte pro Ring", 0.92);
    }
    if (!s.boost && s.charge < 3) {
      s.charge++;
      if (s.charge === 3 && s.level === 1 && s.score === 3) hint("Windstoß bereit · Tippen oder Leertaste", 2.55);
    }
    chime([69, 72, 74, 76, 79, 81, 84, 86][(s.score - 1) % 8]);
    if (s.score === s.goal) hint("Ringziel erreicht", 1);
  } else {
    if (!s.run && s.level === 0 && s.score < 4)
      hint(s.diamondHelp ? "Richte den Körper auf die Raute aus" : "Fliege durch die Ringmitte", 1.25);
    tone(48, 0.62, 0.1);
  }
  s.next++;
  if (s.run) {
    const run = s.run;
    run.passed++;
    // Keep only the most recent crossing for its fly-by animation.
    if (s.next > 1) {
      s.events.shift();
      s.next--;
    }
    extendEndless(s.events, s.difficulty);
    const next = s.events[s.next];
    if (s.hp && run.passed % gatesPerStage === 0) {
      if (actFor(s.level) !== next.chapter) {
        s.level = next.chapter * levelsPerAct;
        resize(false, next.chapter);
      }
      hint("Stufe " + next.stage + " · " + acts[next.chapter], 0.95);
    }
  }
  hud();
}
function update(dt) {
  s.t += dt;
  stepJourney(s, dt);
  const dir =
    Number(keys.has("ArrowRight") || keys.has("KeyD")) - Number(keys.has("ArrowLeft") || keys.has("KeyA"));
  const vertical =
    Number(keys.has("ArrowUp") || keys.has("KeyW")) - Number(keys.has("ArrowDown") || keys.has("KeyS"));
  if (!s.reunited) {
    s.target = clamp(s.target + dir * dt * steeringSpeed, -1.06, 1.06);
    s.targetHeight = clamp(s.targetHeight + vertical * dt * steeringSpeed, -1.06, 1.06);
  }
  const lastHeight = s.height;
  s.height += (s.targetHeight - s.height) * (1 - Math.exp(-16 * dt));
  const pitch = clamp(((s.height - lastHeight) / Math.max(0.0001, dt)) * 0.38, -1, 1);
  s.pitch += (pitch - s.pitch) * (1 - Math.exp(-10 * dt));
  const old = s.pos;
  s.pos += (s.target - s.pos) * (1 - Math.exp(-16 * dt));
  const roll = clamp(((s.pos - old) * 0.18) / Math.max(0.0001, dt), -0.52, 0.52);
  s.roll += (roll - s.roll) * (1 - Math.exp(-9 * dt));
  if (s.t >= s.trailAt) {
    s.trail.unshift(W * 0.5 + s.pos * X * 0.82);
    s.trail.pop();
    s.trailAt = s.t + 0.012;
  }
  s.flash = Math.max(0, s.flash - dt);
  s.boost = Math.max(0, s.boost - dt);
  if (s.t > s.hintUntil && $("hint").textContent) $("hint").textContent = "";
  if (s.t >= s.musicAt) music();
  if (s.dust.length && s.t - s.dust[0].born > 0.83) s.dust.length = 0;
  const e = s.events[s.next];
  if (s.run) s.run.distance += dt * e.pace;
  if (e && s.t >= e.time) cross(e);
  if (s.run) {
    if (!s.hp) {
      finish();
      return;
    }
    const next = s.events[s.next];
    const fraction = clamp(1 - (next.time - s.t) / (next.index ? next.gap : next.time), 0, 1);
    $("bar").style.width = (((s.run.passed % gatesPerStage) + fraction) * 100) / gatesPerStage + "%";
    return;
  }
  const last = s.events[s.events.length - 1].time;
  if (s.zen) {
    if (s.t >= last + 1.5) {
      const duration = last + 1.5;
      s.t -= duration;
      s.trailAt = 0;
      s.next = 0;
      s.musicAt = 0;
      s.dust = [];
      s.hintUntil = 0;
      s.events.forEach((e) => (e.hit = false));
    }
    return;
  }
  const finale = s.campaign && (s.level === reunionLevel || s.level === lastLevel) && s.t >= last && sealsFor(s);
  const end = last + (finale ? 5.4 : 0.85);
  if (finale) {
    s.target = 0;
    s.targetHeight = -0.32;
    if (!s.reunited) {
      s.reunited = true;
      hint(s.level === lastLevel ? "Gemeinsam an der Goldküste" : "Du hast den Schwarm gefunden", 4.75);
      [62, 69, 74, 78, 81, 86].forEach((n, i) => tone(n, 3, 0.18, i * 0.46));
    }
  }
  $("bar").style.width = Math.min(1, s.t / last) * 100 + "%";
  if (!s.hp || s.t >= end) finish();
}
function frame(now) {
  const dt = clamp((now - previous) / 1000, 0, 0.075);
  previous = now;
  if (mode === "play" || mode === "home") {
    clock += dt;
    // Split slow frames exactly at the next ring, before processing remaining input.
    let remaining = dt * (s?.dive ? 1.19 : 1);
    while (mode === "play" && remaining > 0) {
      const e = s.events[s.next];
      const step = Math.min(remaining, 1 / 60, e ? Math.max(0.000001, e.time - s.t) : Infinity);
      update(step);
      remaining -= step;
    }
    paint(clock, s);
  }
  requestAnimationFrame(frame);
}
function back() {
  if (mode === "home") return false;
  if (mode === "play") pause();
  else if (mode === "paused") resume();
  else if (mode === "bookPage" || mode === "help") showBook();
  else if (mode === "ranking") {
    if (s?.run) finishEndless(false);
    else chooseDifficulty(false, true);
  } else showHome();
  return true;
}
window.kranichBack = back;
window.kranichPause = pause;
$("start").onclick = () => chooseDifficulty();
$("endless").onclick = () => chooseDifficulty(false, true);
$("map").onclick = () => chooseDifficulty(true);
$("book").onclick = showBook;
// Touch browsers can suppress the click following a drag. Act on contact
// for the two in-flight controls, keeping click for keyboard activation.
for (const [id, run] of [
  ["pause", pause],
  ["gust", gust],
]) {
  $(id).addEventListener("pointerdown", (e) => {
    if (e.button === 0) {
      e.preventDefault();
      run();
    }
  });
  $(id).addEventListener("click", (e) => {
    if (e.detail === 0) run();
  });
}
world.addEventListener("pointerdown", (e) => {
  if (mode !== "play" || drag || e.button !== 0) return;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  world.setPointerCapture(e.pointerId);
});
world.addEventListener("pointermove", (e) => {
  if (!drag || drag.id !== e.pointerId || mode !== "play" || s.reunited) return;
  s.target = clamp(s.target + (e.clientX - drag.x) / (X * 0.79), -1.06, 1.06);
  s.targetHeight = clamp(s.targetHeight + (drag.y - e.clientY) / (H * 0.192), -1.06, 1.06);
  drag.x = e.clientX;
  drag.y = e.clientY;
});
world.addEventListener("lostpointercapture", (e) => {
  if (drag && drag.id === e.pointerId) drag = null;
});
window.addEventListener("keydown", (e) => {
  if (e.code === "Escape" || (e.code === "KeyP" && (mode === "play" || mode === "paused"))) {
    if (!e.repeat) back();
    return;
  }
  if (mode === "home" && e.code === "Enter" && document.activeElement === document.body) {
    e.preventDefault();
    $("start").click();
    return;
  }
  if (mode !== "play") return;
  if (
    ["Space", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "KeyA", "KeyD", "KeyW", "KeyS"].includes(e.code)
  ) {
    e.preventDefault();
    keys.add(e.code);
    if (e.code === "Space" && !e.repeat) gust();
  }
});
window.addEventListener("keyup", (e) => keys.delete(e.code));
window.addEventListener("blur", pause);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
window.addEventListener("resize", fit);
soundUI();
showHome();
requestAnimationFrame(frame);
