"use strict";
// Gameplay rules shared by the new trials. All times use the same beat clock as the score.
const arms = [
  ["Schneebesen", "Ausgewogen. Jeder fünfte perfekte Treffer löst einen Zauber aus.", 0, "#ffcc7c", 1],
  ["Doppellöffel", "Kurze Doppelschläge zählen zwei Schritte extra.", 2, "#8ff5fc", 1.5],
  ["Goldspatel", "Gold zählt fünf Schritte extra. Trefferfenster 19 % kleiner.", 4, "#fff1c4", 0.67],
  ["Herzform", "Acht perfekte Treffer schenken ein Herz.", 6, "#82e9a1", 1.25],
  ["Zaubermixer", "Zauber zählen doppelt. Die Melodie lädt schneller.", 9, "#ffa63e", 0.5],
  ["Glücksschürze", "Doppelte Backkraft bei höchstens zwei Herzen.", 13, "#c297ff", 0.75],
  ["Streuselmühle", "Alle fünf Serientreffer steigt deine Backkraft, bis zu vier Punkte.", 18, "#ff655b", 2],
];
const hexes = [
  ["Extra Zimt", "Doppelte Backkraft. Höchstens zwei Herzen."],
  ["Wackelpudding", "Längeres Trefferfenster. Der Puls verschiebt sich."],
  ["Puderzucker", "Dreifache Punkte. Erdbeeren verblassen."],
  ["Glücksstern", "Eine zweite Chance pro Reise. Keine neuen Herzen."],
  ["Zuckerperle", "Perfekte Schläge zählen doppelt. Andere kosten zwei Serientreffer."],
];
const chants = [
  ["012", "Sahnewolke", "18 Schritte voran"],
  ["001", "Kuschelpause", "Zwei Herzen dazu"],
  ["110", "Zeitlupe", "Acht Schläge im halben Tempo"],
  ["111", "Teezeit", "Eine Runde ausruhen"],
  ["210", "Zaubermühle", "Vier Zutaten automatisch sammeln"],
];
const pairings = [
  [6, 10],
  [2, 31],
  [15, 26],
  [4, 24],
  [7, 37],
  [16, 21],
  [14, 44],
  [28, 33],
  [0, 9],
];
const trials = [
  [
    "path",
    "Die Backreise",
    "marsch",
    "Wähle deinen Weg durch neun Welten. Herzen und Extras reisen mit. Sind die Herzen leer, endet die Reise. Zuckerperlen bleiben.",
  ],
  [
    "night",
    "Endlos backen",
    "ewig",
    "Immer schneller backen! Nach jedem fünften Rezept wählst du ein Extra oder ein Gewürz mit einer kniffligen Regel.",
  ],
  [
    "day",
    "Tagesrezept",
    "urteil",
    "Fünf Rezepte, drei Herzen, kein Nachschub. Jede siebte Zutat verblasst. Alle spielen mit dem Schneebesen im flotten Tempo.",
  ],
  [
    "mass",
    "Das Backkonzert",
    "messe",
    "Sechs Sätze in zehn Minuten. Deine Treffer spielen die Oberstimme. Kein Ausscheiden, nur Musik und Wertung.",
  ],
  [
    "twins",
    "Doppelbacken",
    "zwist",
    "Zwei Rezepte geben abwechselnd den Takt vor. Tippe auf einen Namen oder drücke 1 oder 2, um das Rezept zu wählen, das du füllen möchtest.",
  ],
  [
    "wax",
    "Lichterfest",
    "kerze",
    "Jeder richtige Ton gibt dir die Zeit seit der letzten Zutat zurück. Perfekte Töne schenken extra Wachs. Fehler kosten Wachs.",
  ],
  [
    "answer",
    "Sing mit Momo",
    "stimme",
    "Höre die Tonfolge und spiele sie im gleichen Puls zurück. Runde 1–3 genau so. Runde 4–6 links und rechts tauschen. Runde 7–9 vom letzten Ton zum ersten.",
  ],
  [
    "plate",
    "Drei Schüsseln",
    "panzer",
    "Jede Spur mischt eine andere Creme. Bring alle drei Zahlen auf null, dann kannst du die Torte fertig backen.",
  ],
  [
    "shadow",
    "Momos Lied",
    "bruder",
    "Momo macht aus deinen letzten Tönen, Pausen und Melodien ein eigenes Lied. Alles bleibt auf diesem Gerät.",
  ],
];
const rites = trials.reduce((all, t) => {
  all[t[0]] = t;
  return all;
}, {});
function randomSource(seed) {
  let x = seed >>> 0;
  return () => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    return x / 4294967296;
  };
}
function dayStamp(date = new Date()) {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}
function drawBag(seed, length) {
  const rng = randomSource(seed),
    bag = Array.from({ length }, (_, i) => i);
  for (let i = length - 1; i > 0; i--) {
    let j = Math.floor(rng() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}
function dailyOrder(day) {
  const rng = randomSource(day),
    worlds = drawBag(day * 17, 9);
  return worlds.slice(0, 5).map((w, i) => w * 5 + Math.min(4, Math.max(0, i + (rng() < 0.35 ? -1 : 0))));
}
const stops = [
  ["Händler", "Drei Münzen gegen ein Extra."],
  ["Saftbar", "Zwei Herzen zurückgewinnen."],
  ["Vorratskammer", "Wähle ein Extra."],
  ["Gewürzregal", "Mehr Backkraft mit einer neuen Regel."],
  ["Marktstand", "Ein Herz gegen fünf Münzen."],
  ["Geheimraum", "Ein kleines Extra wartet."],
  ["Die Marktfrau", "Tausche Münzen gegen Herzen oder hole dein Wechselgeld ab."],
  ["Die Münze", "Wage einen Münzwurf um Herzen oder Gold."],
  ["Die Schlossküche", "Ein letzter Handel vor dem Turm."],
];
function itinerary(seed) {
  const rng = randomSource(seed),
    worlds = drawBag(seed + 19, 8).concat(8),
    route = [];
  const events = drawBag(seed + 7, 8).concat(8);
  for (let w = 0; w < 9; w++) {
    const base = worlds[w] * 5,
      ids = drawBag(seed + 517 * w, 4).map((i) => base + i);
    route.push([{ enemy: ids[0] }, { enemy: ids[1], elite: true }]);
    route.push([
      { stop: events[w], roll: rng() },
      { stop: w % 2 ? 1 : 2, roll: rng() },
    ]);
    route.push(
      w === 8 ? [{ enemy: 44, elite: true }] : [{ enemy: ids[2] }, { enemy: base + 4, elite: true }],
    );
  }
  for (let row of route)
    if (row.length === 2 && row[0].stop != null && row[0].stop === row[1].stop) row[1].stop = 0;
  return route;
}
function freshRun(seed, mode, weapon) {
  const hp = [9, 6, 4][mode];
  return {
    seed,
    mode,
    weapon,
    step: 0,
    hp,
    max: hp,
    coins: 2,
    score: 0,
    wins: 0,
    combo: 0,
    items: [],
    curses: [],
    history: [],
    spent: false,
  };
}
function healRun(r, n) {
  if (!r.curses.includes(3)) r.hp = Math.min(r.max, r.hp + n);
}
function runGift(r, gift, curse = false) {
  const list = curse ? r.curses : r.items;
  if (list.includes(gift)) return;
  list.push(gift);
  if (curse && gift === 0) {
    r.max = Math.min(r.max, 2);
    r.hp = Math.min(r.hp, r.max);
  }
  if (!curse && gift === 0 && !r.curses.includes(0)) {
    r.max += 2;
    healRun(r, 2);
  }
}
function offerList(r, curse) {
  const all = curse ? hexes : boons,
    own = curse ? r.curses : r.items;
  return drawBag(r.seed + 7919 * r.step + (curse ? 83 : 0), all.length)
    .filter((i) => !own.includes(i))
    .slice(0, 3);
}
function counterLane(sequence) {
  return chants.findIndex((c) => c[0] === sequence);
}
function reverseSong(notes, rule) {
  if (rule === 1) return notes.map((l) => 2 - l);
  if (rule === 2) return notes.slice().reverse();
  return notes.slice();
}
function answers(seed, b) {
  const rng = randomSource(seed),
    calls = [];
  let beat = 4;
  for (let i = 0; i < 9; i++) {
    const count = 3 + Math.floor(i / 2),
      rule = Math.floor(i / 3),
      song = Array.from({ length: count }, () => Math.floor(rng() * 3));
    calls.push({
      start: beat * b,
      play: (beat + count + 1) * b,
      end: (beat + count * 2 + 2) * b,
      song,
      rule,
      answer: reverseSong(song, rule),
    });
    beat += count * 2 + 3;
  }
  return calls;
}
function shadowPhrases(profile) {
  // Recorded hits contain only seal indices and quantised time between strikes.
  const history = profile.trace.slice(-96),
    weak = profile.misses.indexOf(Math.max(...profile.misses));
  const rows = [];
  for (let i = 0; i < history.length;) {
    const row = Array(16).fill("-");
    let j = 0;
    while (i < history.length && j < 14) {
      const [lane, gap] = history[i++];
      row[j] = String(lane);
      j += Math.max(1, Math.min(4, gap));
    }
    row[14] = "ABC"[weak];
    rows.push(row.join(""));
  }
  let position = 1;
  for (const seq of profile.spells.slice(-3).reverse()) {
    rows.splice(
      position,
      0,
      seq
        .split("")
        .map((n) => n + "-")
        .join("") +
        "--" +
        seq
          .split("")
          .reverse()
          .map((n) => "ABC"[+n] + "-")
          .join("") +
        "--",
    );
    position += 3;
  }
  return rows.length ? rows : ["0-1-2---1-2-0---"];
}
const movements = [
  ["Eingang", 0, 16, 16, "0---1---2---B---", "2---1---0---A---"],
  ["Die Streicher", 16, 36, 23, "0-1-2---1-0-C---", "2-0-1-A---2-0-B-"],
  ["Topftrommeln", 36, 56, 28, "01--2-11--0-A-C-", "22--0-1-02--C-A-"],
  ["Kätzchenchor", 56, 80, 40, "1-2-B---0-1-C-A-", "02--1--2-B--0-C-"],
  ["Atem", 80, 88, 0, "----------------", "----------------"],
  ["Festparade", 88, 120, 45, "01-21-B-02-1-C-A", "2-11-02-A-C-1-B-"],
];
function massScore(b) {
  const notes = [];
  for (const [, start, end, , a, c] of movements)
    for (let bar = start; bar < end; bar++) {
      const phrase = bar % 2 ? c : a;
      for (let i = 0; i < 16; i++) {
        let mark = phrase[i],
          beat = bar * 8 + i * 0.5;
        if (mark === "-" || beat < 4) continue;
        const lane = "012ABC".indexOf(mark) % 3;
        notes.push(noteAt(bar % 4 >= 2 ? 2 - lane : lane, beat * b, { gold: "ABC".includes(mark), bar }));
      }
    }
  return notes;
}
function noteAt(lane, time, extra = {}) {
  return { lane, time, end: time, state: 0, ...extra };
}

class RiteDuel extends Duel {
  constructor(plan, emit) {
    super(plan.level, plan.mode, plan.items || [], emit);
    this.plan = plan;
    this.kind = plan.kind;
    this.weapon = plan.weapon || 0;
    this.curses = plan.curses || [];
    const p = plan,
      k = p.kind,
      base = keepers[p.level];
    this.boss = { ...base, ...p.boss };
    this.phases = 1;
    this.max = p.max || this.max;
    this.hp = p.hp || this.max;
    this.window *= this.weapon === 2 ? 0.81 : 1;
    if (this.cursed(1)) this.window += 0.044;
    this.energy = 0;
    this.need = this.weapon === 4 ? 4 : this.weapon === 0 ? 5 : 6;
    this.ward = 0;
    this.last = null;
    this.beat = 60 / ((p.bpm || base.bpm) * [0.84, 1, 1.12][p.mode]);
    this.bars = 0;
    this.enemy = this.boss.life = p.life || base.life;
    this.timing = 0;
    this.wax = 1;
    this.elapsed = 0;
    this.waxCredit = 0;
    this.index = 0;
    if (k === "mass") {
      this.beat = 0.625;
      this.notes = massScore(this.beat);
      this.count = this.notes.length;
      this.enemy = this.boss.life = 600;
    } else if (k === "answer") {
      this.calls = answers(p.seed, this.beat);
      this.notes = [].concat(
        ...this.calls.map((c, i) =>
          c.answer.map((l, j) => noteAt(l, c.play + j * this.beat, { round: i, slot: j })),
        ),
      );
      this.count = this.enemy = this.boss.life = this.notes.length;
    } else {
      if (k === "plate") {
        this.shell = [9, 12, 9];
        this.enemy = this.boss.life = 42;
      }
      if (k === "twins") {
        this.foes = [62, 62];
        this.target = 0;
        this.enemy = this.boss.life = 124;
      }
      if (k === "wax") this.wax = p.wax || 1;
      this.next();
    }
    this.lead = Math.min(1.65, this.beat * 2.35);
  }
  cursed(i) {
    return this.curses.includes(i);
  }
  twinSide(step) {
    // The first eight eighth-notes are a count-in.
    const i = Math.max(0, Math.floor((step - 8) / 16)) % 2;
    return this.foes[i] > 0 ? i : 1 - i;
  }
  next() {
    if (!this.plan || this.kind === "mass" || this.kind === "answer") return;
    const p = this.plan,
      k = this.kind,
      i = this.bars,
      b = this.beat;
    let source = p.level,
      side = 0;
    if (this.foes) {
      side = this.twinSide(8 + i * 16);
      source = p.pair[side];
    }
    let pool = keepers[source].bars;
    if (k === "shadow") pool = p.patterns;
    if (k === "plate") {
      // Each intact segment contributes its own attack.
      pool = [
        (this.shell[0] ? "00--" : "0---") +
          (this.shell[1] ? "1-y-" : "1---") +
          (this.shell[2] ? "22--" : "2---") +
          "A-B-",
        "2-1-0-1-C-B-A---",
      ];
    }
    // Substitute phrases advance by their own turn. Indexing them by bar
    // would always select the same entries.
    let turn = this.foes ? Math.floor(i / 2) : i;
    if (k === "night" && p.wins >= 5 && i % 3 === 2) {
      turn = Math.floor(i / 3);
      pool = keepers[(source + 7 + p.wins) % keepers.length].bars;
    }
    if (k === "night" && p.wins >= 10 && i % 4 === 3) {
      turn = Math.floor(i / 4);
      pool = ["0-12--A0-2-1--C-", "0--1-2-A-10-12-B"];
    }
    const phrase = pool[turn % pool.length];
    const before = this.notes.length;
    this.boss.bars = [phrase, phrase, phrase, phrase];
    super.next();
    for (let n of this.notes.slice(before)) {
      n.source = side;
      if ((k === "shadow" || k === "plate") && i % 8 >= 4) n.lane = 2 - n.lane;
      if (!n.phantom) this.index++;
      // Only a plain red blade qualifies for the curse. The daily rule
      // affects every seventh real attack, without converting it into a feather.
      const plain = !(n.hold || n.gold || n.echo || n.mask || n.run || n.sun);
      if (!n.phantom && !n.ink && ((k === "day" && this.index % 7 === 0) || (this.cursed(2) && plain)))
        n.fading = true;
      if (this.cursed(1) && !n.hold && !n.run && !n.echo) {
        const dt = 0.075 * b * (this.index % 2 ? 1 : -1);
        n.time += dt;
        n.end += dt;
      }
      if (this.silence && n.time < this.silence) n.state = 2;
    }
  }
  update(t, pendingInput = 0) {
    if (this.done) return;
    if (this.kind === "wax") {
      // The first two count-in beats are free. Clean play must be sustainable
      // even when a recipe has long rests or the player skips optional suns.
      const cost = Math.max(0, t - Math.max(this.elapsed, 2 * this.beat)) * 0.0085;
      this.waxCredit += cost;
      this.wax = Math.max(0, this.wax - cost);
      this.elapsed = Math.max(this.elapsed, t);
      if (this.wax <= 0) {
        this.finish(false);
        return;
      }
    }
    if (this.kind === "mass") {
      this.enemy = Math.max(0, 600 - t);
      if (t >= 600) {
        this.finish(true);
        return;
      }
    }
    if (this.ward > 0) {
      for (const n of this.notes)
        // Rests and optional suns are no attacks and must not use up the ward.
        if (!n.state && !n.phantom && !n.sun && n.time <= t && this.ward > 0) {
          n.state = 2;
          // A tap for this reflected note must not count against the next one.
          this.lastMissLane = n.lane;
          this.lastMissTime = n.time + this.window;
          this.ward--;
          this.deal(4, n.lane);
          this.emit("reflected", n);
          if (this.enemy <= 0) {
            this.finish(true);
            return;
          }
        }
    }
    super.update(t, pendingInput);
  }
  deal(dmg, lane) {
    if (this.foes) {
      let i = this.target;
      this.foes[i] = Math.max(0, this.foes[i] - dmg);
      if (!this.foes[i]) {
        this.target = 1 - i;
        // Keep the entire announced phrase playable. Future phrases are
        // selected by next() from the remaining recipe.
        for (const n of this.notes) if (n.source === i && !n.state) n.source = this.target;
      }
      this.enemy = this.foes[0] + this.foes[1];
    } else if (this.shell && this.shell.some(Boolean)) {
      const old = this.shell[lane];
      this.shell[lane] = Math.max(0, old - dmg);
      if (old && !this.shell[lane]) this.emit("shatter", { lane });
    } else this.enemy = Math.max(0, this.enemy - dmg);
  }
  strike(n, perfect, damage, bell) {
    const k = this.kind,
      arm = this.weapon;
    if (k === "mass" || k === "answer") {
      if (k === "answer") {
        this.lastRound = n.round;
        this.enemy--;
        (this.calls[n.round].results ??= [])[n.slot] = true;
      }
      return damage;
    }
    if (perfect) this.energy = Math.min(this.need, this.energy + 1);
    if (arm === 1 && this.last !== null && n.time - this.last <= this.beat * 0.61) damage += 2;
    if (arm === 2 && n.gold) damage += 5;
    if (arm === 3 && perfect && this.perfect % 8 === 0) this.mend(1);
    if (arm === 4 && bell) damage += this.items.includes(7) ? 9 : 5;
    if (arm === 5 && this.hp <= 2) damage *= 2;
    if (arm === 6) damage += Math.min(4, Math.floor(this.combo / 5));
    if (this.cursed(0)) damage *= 2;
    if (this.cursed(4)) {
      if (perfect) damage *= 2;
      else this.combo = Math.max(0, this.combo - 3);
    }
    if (this.combo >= 50) damage += 3;
    if (k === "wax") {
      this.wax = Math.min(1, this.wax + this.waxCredit + (perfect ? 0.018 : 0));
      this.waxCredit = 0;
    }
    this.deal(damage, n.lane);
    return damage;
  }
  mend(amount) {
    return this.kind !== "day" && !this.cursed(3) && super.mend(amount);
  }
  hit(n, perfect) {
    const score = this.score;
    this.timing += Math.abs(n.delta || 0);

    super.hit(n, perfect);
    this.last = n.time;
    if (this.cursed(2)) this.score += 2 * (this.score - score);
  }
  miss(n, kind) {
    if (this.kind === "mass" || this.kind === "wax") {
      this.combo = 0;
      this.failed++;
      n.state = 2;
      if (this.kind === "wax") {
        this.waxCredit = 0;
        this.wax = Math.max(0, this.wax - 0.107);
      }
      this.emit(kind, n);
      if (this.wax <= 0) this.finish(false);
      return;
    }
    if (this.cursed(3) && !this.plan.spent && this.hp === 1 && !this.guard) {
      this.hp = Math.min(3, this.max) + 1;
      this.plan.spent = true;
      this.emit("reborn", n);
    }
    if (this.kind === "answer") {
      this.lastRound = n.round;
      this.enemy--;
      (this.calls[n.round].results ??= [])[n.slot] = false;
    }
    super.miss(n, kind);
    if (this.kind === "answer" && !this.done && this.enemy === 0) this.finish(true);
  }
  // Use one timeline for the score, the screen and input. "Ready" is
  // a full beat of rest, not the first response note.
  answerAt(t) {
    const index = this.calls.findIndex((c) => t < c.end - 1e-7);
    if (index < 0) return { phase: "rest", round: this.calls.length - 1, slot: -1 };
    const c = this.calls[index];
    const pos = (t - c.start) / this.beat;
    const slot = Math.floor(pos + 1e-7);
    const reply = Math.floor((t - c.play) / this.beat + 1e-7);
    const phase =
      slot < 0
        ? "listen"
        : slot < c.song.length
          ? "call"
          : reply < 0
            ? "ready"
            : reply < c.answer.length
              ? "reply"
              : "rest";
    return {
      phase,
      round: index,
      slot: phase === "reply" ? reply : slot,
      lane: phase === "call" ? c.song[slot] : undefined,
      pulse: Math.max(0, pos - slot),
    };
  }
  get ready() {
    return (
      this.kind !== "mass" &&
      this.kind !== "answer" &&
      !this.done &&
      this.energy >= this.need &&
      !this.held.size &&
      !this.ward
    );
  }
  cast(sequence, t) {
    const spell = counterLane(sequence);
    if (!this.ready || spell < 0 || (spell === 1 && (this.kind === "day" || this.cursed(3)))) return false;
    this.energy = 0;
    if (spell === 0) for (let l = 0; l < 3; l++) this.deal(6, l);
    if (spell === 1) {
      this.mend(2);
      if (this.kind === "wax") this.wax = Math.min(1, this.wax + 0.3);
    }
    if (spell === 2) this.slowUntil = t + 8 * this.beat;
    if (spell === 3) {
      for (let n of this.notes) if (!n.state && n.time < t + 4 * this.beat) n.state = 2;
      this.silence = t + 4 * this.beat;
    }
    if (spell === 4) this.ward = 4;
    if (this.enemy <= 0) this.finish(true);
    return true;
  }
}
