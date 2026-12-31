"use strict";

// Zuckerzauber's instruments and songs. The engine is ../taktwerk/klang.js.
const bakery = "backstube.wav";
fetchBanks([bakery]);

// Written by scripts/zuckerzauber-klang.py: base note, start, length and, for
// sustained voices, the two loop points in backstube.wav.
// <instrumente>
const instruments = {
  bumm: [[0, 0.0, 0.42]],
  topf: [[0, 0.44, 0.32]],
  klatsch: [[0, 0.78, 0.3]],
  holz: [[0, 1.1, 0.13]],
  schelle: [[0, 1.25, 0.22]],
  triangel: [[96, 1.49, 1.2]],
  bass: [[40, 2.71, 0.7]],
  ukulele: [[60, 3.43, 0.6], [69, 4.05, 0.6]],
  glockenspiel: [[79, 4.67, 1.0], [88, 5.69, 1.0]],
  marimba: [[67, 6.71, 0.8], [76, 7.53, 0.8]],
  xylofon: [[79, 8.35, 0.6], [88, 8.97, 0.6]],
  spieluhr: [[79, 9.59, 1.0], [88, 10.61, 1.0]],
  panfloete: [[70, 11.63, 0.9], [79, 12.55, 0.9]],
  drehorgel: [[70, 13.47, 0.8], [79, 14.29, 0.8]],
  kalimba: [[67, 15.11, 0.9], [76, 16.03, 0.9]],
  toypiano: [[74, 16.95, 0.9], [83, 17.87, 0.9]],
  steeldrum: [[70, 18.79, 0.9], [79, 19.71, 0.9]],
  banjo: [[67, 20.63, 0.7], [76, 21.35, 0.7]],
  melodika: [[70, 22.07, 0.8], [79, 22.89, 0.8]],
  pfeife: [[79, 23.71, 0.8], [88, 24.53, 0.8]],
  klingel: [[79, 25.35, 1.0], [88, 26.37, 1.0]],
  katze: [[67, 27.39, 0.8], [76, 28.21, 0.8]],
  akkordeon: [[57, 29.03, 1.66, 29.06, 30.66], [67, 30.71, 1.66, 30.74, 32.34]],
  miau: [[64, 32.39, 1.86, 32.42, 34.22], [74, 34.27, 1.86, 34.3, 36.1]],
  floete: [[70, 36.15, 1.66, 36.18, 37.78], [79, 37.83, 1.66, 37.86, 39.46]],
};
// </instrumente>

// Bass, the three lanes from low to high, then the strummed chord. Lane notes
// stay in separate registers, so left never sounds higher than the middle.
const harmony = {
  C: [0, [0, 4, 7], [0, 4, 7]],
  F: [5, [0, 5, 9], [0, 5, 9]],
  G: [-5, [-1, 2, 7], [-1, 2, 7]],
  A: [-3, [0, 4, 9], [-3, 0, 4]],
  D: [2, [-3, 5, 9], [-3, 2, 5]],
  E: [4, [-1, 4, 7], [-1, 4, 7]],
};
// All roads are in major and lead back home.
const songbook = {
  openings: ["C C F C", "C A F G", "C G A F", "C E F G", "C D G C", "C F C G", "C F G C", "C A D G", "C G F C"],
  answers: ["C F G C", "A F C G", "F G C C", "D G E A", "C F D G", "F C G G", "A D G C", "E F D G", "F D G C"],
};
// One line per world. "strum" lists the ukulele's eighths (x for a chord, digits
// for single strings), "pots" adds small drums between the beats.
const worlds = [
  { lead: "glockenspiel", key: 60, up: 12, counterVoice: "akkordeon", strum: ["..x...x.", ".xx..xx.", "0.x.2.x."], pots: ["......1.", "...1....", ".....1.1"] },
  { lead: "marimba", key: 65, counterVoice: "miau", strum: ["0.2.1.2.", "0.21.21.", "..x..xx."], pots: ["...1..1.", ".......1", "...1.1.."] },
  { lead: "xylofon", key: 58, up: 12, counterVoice: "akkordeon", strum: ["..x...x.", "0.x.1.x.", "..xx..x."], pots: [".....1.1", "...1...1", ".1...1.."] },
  { lead: "spieluhr", key: 62, up: 12, counterVoice: "miau", strum: ["0.1.2.1.", "0.2.1.2.", "0.12.12."], pots: ["........", ".......1", "...1...."] },
  { lead: "panfloete", key: 67, counterVoice: "akkordeon", strum: ["..xx..x.", "0.x..xx.", "..x..x.x"], pots: ["...1...1", ".1.1....", "...1.1.1"] },
  { lead: "drehorgel", key: 65, counterVoice: "miau", strum: ["..x...x.", "..x..xx.", ".xx...x."], pots: ["......11", "...1..1.", ".1....11"] },
  { lead: "kalimba", key: 64, counterVoice: "akkordeon", strum: ["0.12.1.2", "0..1.2.1", "0.2..12."], pots: ["...1.1..", ".1.1...1", "...11..."] },
  { lead: "toypiano", key: 60, up: 12, counterVoice: "miau", strum: ["..x...x.", "0.1.2.x.", "0.x.2.1."], pots: [".......1", "...1....", "........"] },
  { lead: "steeldrum", key: 67, counterVoice: "akkordeon", strum: ["..xx.xx.", ".x.x.xx.", "..x.xxx."], pots: ["...1..11", ".1.1.1.1", "...11.1."] },
];
// Each mode has its own instrument and song. Where the recipe changes from round
// to round, so do key and harmony, while the sound of the mode remains.
const modeSongs = {
  path: { row: 0, lead: "banjo", key: 67, counterVoice: "akkordeon", strum: ["..x...x.", "..x..xx."], pots: ["...1.1.1", ".1...1.1"] },
  night: { row: 1, lead: "melodika", key: 65, counterVoice: "miau", strum: [".x.x.x.x", ".xx..xx."], pots: ["...1..1.", ".1.1..1."] },
  day: { row: 2, lead: "pfeife", key: 60, up: 12, counterVoice: "akkordeon", strum: ["0.x.2.x.", "0.x.1.xx"], pots: [".......1", ".....1.1"] },
  twins: { row: 3, key: 64, counterVoice: "miau", strum: ["0.x.2.xx"], pots: ["...1.1.."] },
  wax: { row: 4, lead: "klingel", key: 62, up: 12, counterVoice: "akkordeon", strum: ["0.1.2.1.", "0.12.12."], pots: ["........", ".......1"] },
  answer: { row: 5, lead: "marimba", key: 67, fixed: true, quiet: 0.55, road: "C C F F G G C C", counterVoice: "akkordeon", strum: ["....x..."], pots: ["........"] },
  plate: { row: 6, lead: "drehorgel", key: 66, fixed: true, counterVoice: "miau", strum: ["..xx..xx"], pots: ["11....11"] },
  shadow: { row: 7, lead: "katze", key: 65, fixed: true, counterVoice: "akkordeon", strum: ["0.2.1.x."], pots: ["...1..1."] },
};
const scenes = {
  titel: { row: 8, column: 7, lead: "spieluhr", key: 60, up: 12, road: "C A F G C A F G", counterVoice: "akkordeon", strum: ["0.x.2.x."], own: true },
  modi: { row: 8, column: 6, lead: "banjo", key: 65, beat: 0.54, counterVoice: "akkordeon", strum: ["..x..xx."] },
};
// One eighth-note per entry, in semitones above the key.
const menuTune = [
  "0 . 4 . 7 . 4 .", "9 . 7 . 4 . . .", "5 . 9 . 12 . 9 .", "7 . . . 2 4 5 .",
  "4 . 7 . 12 . 7 .", "9 . 12 . 9 . 4 .", "5 4 5 . 9 . 5 .", "7 . 5 . 2 . . .",
].join(" ").split(" ").map((n) => (n === "." ? null : Number(n)));

const repertoire = {
  banks: [bakery], bank: bakery, instruments,
  harmony, songbook, worlds, modes: modeSongs, scenes, menuBeat: 0.6,
  // The five recipes of a world differ in key as well as in harmony.
  keyShift: [0, 2, -1, 3, 1],
  concert: [3, 4, 1, 7, 6, 8],
  leadShift: 0,
  caller: ["marimba", 67],
  held: "floete",
  drums: { low: ["bumm", 0.85, 0.66], clap: ["klatsch", 0.46], click: ["holz", 0.4, 0.26, 0.6], air: ["schelle", 0.12] },
};

class Orchestra extends Klangwerk {
  constructor() {
    super(repertoire);
  }

  // One key for the whole concert, in each instrument's own register.
  concertKey(style) {
    return style.up ? 60 : 72;
  }
  // Both recipes share the key of the song.
  sharedKey(key) {
    return key;
  }
  sunCue(lane, at, beat) {
    this.lead(lane, this.bus, at, 0.3, beat);
    this.note("triangel", this.bus, at, 96, 0.12, (lane - 1) * 0.35);
  }
  shadowCue(s, lane, at, tone) {
    this.note("miau", this.backing, at, tone, 0.34, (lane - 1) * 0.5, this.beat * 0.8, 0.02, 0.1);
  }
  thawCue(lane, at) {
    this.note("triangel", this.bus, at, 96, 0.34, (lane - 1) * 0.35);
  }

  // Short synthetic sounds for buttons and small mishaps.
  tone(bus, t, hz, vol, len, kind = "sine", to = 0) {
    const source = this.c.createOscillator(),
      gain = this.gain(bus);
    source.type = kind;
    source.frequency.setValueAtTime(hz, t);
    if (to) source.frequency.exponentialRampToValueAtTime(to, t + len * 0.7);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
    source.connect(gain);
    source.start(t);
    source.stop(t + len + 0.01);
    source.onended = () => gain.disconnect();
  }

  // Everything a hit triggers is taken from the current chord and stays in tune.
  effect(type, lane = 1) {
    const t = this.c.currentTime,
      beat = Math.max(0, (t - this.start) / this.beat),
      concert = ["mass", "answer"].includes(this.chart?.kind),
      sparkle = (extra, volume, delay = 0, l = lane) => {
        const s = this.style(beat);
        this.note("glockenspiel", this.fx, t + delay, s.key + (s.up ? 24 : 12) + s.chord[1][l] + extra, volume, (l - 1) * 0.4);
      };
    const run = (count, volume) => {
      const s = this.style(0);
      [0, 4, 7, 12, 16, 19].slice(0, count).forEach((n, i) =>
        this.note("glockenspiel", this.fx, t + i * 0.085, s.key + (s.up ? 12 : 0) + n, volume));
    };
    // In a concert or a singing round the player's own notes are the melody.
    if (concert && !["start", "win", "loss", "hurt", "tap"].includes(type)) return;
    if (type === "start") run(3, 0.4);
    else if (type === "bell") run(4, 0.42);
    else if (type === "win") run(6, 0.5);
    else if (type === "tap") this.tone(this.fx, t, 580, 0.13, 0.14, "sine", 880);
    else if (type === "cut") this.note("holz", this.fx, t, 0, 0.14);
    else if (type === "dodge") this.note("schelle", this.fx, t, 0, 0.16);
    else if (type === "hurt" || type === "loss") {
      this.tone(this.fx, t, 330, 0.2, 0.26, "triangle", 196);
      if (type === "loss") this.tone(this.fx, t + 0.2, 262, 0.2, 0.45, "triangle", 165);
    } else if (type === "perfect") {
      this.note("klatsch", this.fx, t, 0, 0.16);
      sparkle(0, 0.3);
    } else if (type === "hit" || type === "hold") sparkle(0, 0.2);
    else if (type === "riposte") sparkle(0, 0.2, 0.07, 2);
    else this.note("schelle", this.fx, t, 0, 0.22);
  }

  // Hopping bass, ukulele, accordion and small drums.
  accompaniment(step, t) {
    const d = this.chart,
      b = this.beat,
      s = this.style(step / 2),
      [bass, , chord] = s.chord,
      out = this.backing,
      soft = s.quiet || 1,
      i = step % 8;
    // Bass and strings share one register in every key.
    const home = 58 + ((s.key + 2) % 12);
    const side = d?.foes?.every(Boolean) ? (d.twinSide(step) ? 0.35 : -0.35) : 0;
    if (i % 4 === 0)
      this.note("bass", out, t, home - 24 + bass + (i ? (bass > 0 ? -5 : 7) : 0), (i ? 0.62 : 0.8) * soft);
    const strum = s.strum ? s.strum[s.variant % s.strum.length][i] : ".";
    if (strum === "x")
      chord.forEach((n, j) => this.note("ukulele", out, t + j * 0.006, home + n, 0.32 * soft, side || 0.3));
    else if (strum !== ".") this.note("ukulele", out, t, home + chord[+strum], 0.5 * soft, side || 0.3);
    if (i === 0)
      chord.forEach((n, j) => this.note("akkordeon", out, t, home + n, 0.11 * soft, side || (j - 1) * 0.4, b * 3.7, 0.04, 0.3));
    this.counterMelody(s, d ? step : step + 8, t, s.counterVoice, home, 0.26 * soft, -side || -0.3);
    if (!d) return this.menuSong(s, step, t);
    if (step < 8 || s.quiet) return;
    if (s.pots[s.variant % s.pots.length][i] !== ".") this.note("topf", out, t, 0, 0.3, -0.3);
    if (step % 32 === 8) this.note("triangel", out, t, 96, 0.22, 0.4);
    // Sugar rush: pots from twenty hits on, a cat choir from thirty.
    if (d.combo >= 20 && [3, 6, 7].includes(i)) this.note("topf", out, t, 0, 0.34, 0.35);
    if (d.combo >= 30 && i === 0)
      for (const n of [chord[1], chord[2]]) this.note("miau", out, t, home + 12 + n, 0.16, n % 2 ? 0.5 : -0.5, b * 3.6, 0.08, 0.4);
  }

  menuSong(s, step, t) {
    const out = this.backing,
      i = step % 8,
      tone = (s.own ? menuTune : s.tune)[step % 64];
    if (tone != null) this.note(s.lead, out, t, s.key + (s.up || 0) + tone, 0.6);
    if (i % 2 === 0) this.note(i % 4 ? "klatsch" : "bumm", out, t, 0, i % 4 ? 0.16 : 0.45);
    else this.note("schelle", out, t, 0, 0.09);
  }
}
