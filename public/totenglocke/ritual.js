"use strict";
// Gameplay rules shared by the new trials. All times use the same beat clock as the score.
const arms = [
  ["Totenklinge", "Ausgewogen. Jeder fünfte perfekte Treffer lädt die Glocke.", 0, "#ffcc7c", 1],
  ["Zwillingsdolche", "Kurze Doppelschläge verursachen zwei Extraschaden.", 2, "#8ff5fc", 1.5],
  ["Richtschwert", "Gold verursacht fünf Extraschaden. Trefferfenster 19 % kleiner.", 4, "#fff1c4", 0.67],
  ["Seelensichel", "Acht perfekte Treffer heilen ein Leben.", 6, "#82e9a1", 1.25],
  ["Glockenhammer", "Glockenschläge treffen doppelt. Das Gegenläuten lädt schneller.", 9, "#ffa63e", 0.5],
  ["Schattenklinge", "Doppelter Schaden bei höchstens zwei Leben.", 13, "#c297ff", 0.75],
  ["Dornenpeitsche", "Alle fünf Serientreffer wächst dein Schaden, bis zu vier Punkte.", 18, "#ff655b", 2],
];
const hexes = [
  ["Herz des Märtyrers", "Doppelter Schaden. Höchstens zwei Leben."],
  ["Schwarzes Pendel", "Längeres Trefferfenster. Der Puls verschiebt sich."],
  ["Auge des Blinden", "Dreifache Punkte. Normale Klingen verblassen."],
  ["Krone der Toten", "Einmal pro Reise dem Tod entkommen. Jede Heilung versiegt."],
  ["Blutdiamant", "Perfekte Schläge zählen doppelt. Andere kosten zwei Serientreffer."],
];
const chants = [
  ["012", "Donnerschlag", "18 Schaden"],
  ["001", "Blutopfer", "Zwei Leben heilen"],
  ["110", "Zeitbruch", "Acht Schläge im halben Tempo"],
  ["111", "Totenstille", "Eine Welle auslöschen"],
  ["210", "Spiegelbann", "Vier Angriffe zurückwerfen"],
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
    "Die Prozession",
    "marsch",
    "Wähle deine Wege durch neun Welten. Leben und Gaben reisen mit dir. Der Tod beendet die Reise. Seelensplitter bleiben.",
  ],
  [
    "night",
    "Die ewige Nacht",
    "ewig",
    "Endlose Duelle mit steigendem Tempo. Nach jedem fünften Sieg wählst du eine Gabe oder einen Fluch.",
  ],
  [
    "day",
    "Tägliches Urteil",
    "urteil",
    "Drei Leben für alle fünf Wächter zusammen. Keine Heilung. Jeder siebte Angriff verblasst. Alle spielen mit derselben Klinge im Rittertempo.",
  ],
  [
    "mass",
    "Die Totenmesse",
    "messe",
    "Sechs Sätze in zehn Minuten. Deine Treffer spielen die Oberstimme. Kein Ausscheiden, nur Musik und Wertung.",
  ],
  [
    "twins",
    "Die Verdammten",
    "zwist",
    "Zwei Wächter greifen abwechselnd an. Tippe auf ihren Namen oder drücke 1 oder 2, um dein Ziel zu wählen.",
  ],
  [
    "wax",
    "Die letzte Kerze",
    "kerze",
    "Richtige Treffer erstatten die verbrauchte Zeit. Perfekte Paraden schenken zusätzliches Wachs. Fehler zehren an der Flamme.",
  ],
  [
    "answer",
    "Die zweite Stimme",
    "stimme",
    "Merke dir drei bis sieben Töne. Warte einen Schlag und spiele sie ab „Jetzt du“ im selben Puls zurück.",
  ],
  [
    "plate",
    "Gebrochene Glocke",
    "panzer",
    "Jedes Siegel trifft ein anderes Panzerteil. Zerbrich beide Schultern und die Maske. Dann fällt der Schutz des Herzens.",
  ],
  [
    "shadow",
    "Dein Bruder",
    "bruder",
    "Ich kenne jeden deiner Schläge. Jetzt hör zu. Deine letzten Treffer, Fehler und Melodien formen dieses Duell. Alles bleibt auf diesem Gerät.",
  ],
];
const rites = Object.fromEntries(trials.map((t) => [t[0], t]));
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
  ["Händler", "Drei Münzen gegen eine Gabe."],
  ["Heilbrunnen", "Zwei Leben zurückgewinnen."],
  ["Reliquienschrein", "Wähle eine Gabe."],
  ["Fluchkammer", "Kraft gegen einen Preis."],
  ["Blutaltar", "Ein Leben gegen fünf Münzen."],
  ["Geheimraum", "Eine verborgene Gabe wartet."],
  ["Die Bettlerin", "Teile dein Gold oder nimm ihres."],
  ["Die Münze", "Wage einen Münzwurf um Leben oder Gold."],
  ["Das versiegelte Tor", "Ein letzter Handel vor dem Turm."],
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
  ["Kriegstrommeln", 36, 56, 28, "01--2-11--0-A-C-", "22--0-1-02--C-A-"],
  ["Chor der Toten", 56, 80, 40, "1-2-B---0-1-C-A-", "02--1--2-B--0-C-"],
  ["Atem", 80, 88, 0, "----------------", "----------------"],
  ["Dies irae", 88, 120, 45, "01-21-B-02-1-C-A", "2-11-02-A-C-1-B-"],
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
      this.notes = this.calls.flatMap((c, i) =>
        c.answer.map((l, j) => noteAt(l, c.play + j * this.beat, { round: i, slot: j })),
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
      // Count-in is free. An accurate run is sustainable even with long pauses.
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
          this.lastExpired = n;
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
        // Keep the announced phrase intact when one guardian falls.
        for (const n of this.notes) if (n.source === i && n.state !== 2) n.source = this.target;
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
      if (k === "answer") this.answerResult(n, true);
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
    if (k === "wax") this.recoverWax(perfect);
    this.deal(damage, n.lane);
    return damage;
  }
  recoverWax(perfect) {
    this.wax = Math.min(1, this.wax + this.waxCredit + (perfect ? 0.018 : 0));
    this.waxCredit = 0;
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
    if (this.kind === "answer") this.answerResult(n, false);
    super.miss(n, kind);
    if (this.kind === "answer" && !this.done && this.enemy === 0) this.finish(true);
  }
  answerResult(n, correct) {
    this.lastRound = n.round;
    this.enemy--;
    (this.calls[n.round].results ??= [])[n.slot] = correct;
  }
  // One timeline for both the audible call and the on-screen response.
  answerAt(t) {
    const index = this.calls.findIndex((c) => t < c.end - 1e-7);
    if (index < 0) return { phase: "rest", round: this.calls.length - 1, slot: -1 };
    const c = this.calls[index],
      pos = (t - c.start) / this.beat;
    const slot = Math.floor(pos + 1e-7),
      reply = Math.floor((t - c.play) / this.beat + 1e-7);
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
