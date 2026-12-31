"use strict";

// Totenglocke's instruments and songs. The engine is ../taktwerk/klang.js.
const bellKit = "schlag.wav";
const crypt = "gruft.wav";
fetchBanks([bellKit, crypt]);
// Index in the effect bank, followed by the audible length in milliseconds.
// Each recording occupies one 250 ms slot, including its trailing silence.
const strokes = {
  wood: [0, 98], knock: [1, 111], tick: [2, 58], steel: [3, 184],
  crack: [4, 195], latch: [5, 88], catch: [6, 92], click: [7, 93],
  switch: [8, 90], mute: [9, 135], glass: [10, 148],
};
const bellEffects = {
  tap: ["click", 0.26], cut: ["tick", 0.12], start: ["latch", 0.39],
  hit: ["wood", 0.24], perfect: ["steel", 0.21], bell: ["steel", 0.43],
  hold: ["mute", 0.36], ice: ["glass", 0.29], ink: ["switch", 0.24],
  tick: ["knock", 0.23], tock: ["wood", 0.25], mask: ["catch", 0.22],
  leaf: ["tick", 0.23], sun: ["knock", 0.24], riposte: ["steel", 0.23],
  dodge: ["switch", 0.21], guard: ["catch", 0.3],
  hurt: ["crack", 0.48], loss: ["crack", 0.64], win: ["steel", 0.44],
};

// Written by scripts/totenglocke-klang.py: base note, start, length and, for
// sustained voices, the two loop points in gruft.wav.
// <instrumente>
const instruments = {
  pauke: [[0, 0.0, 0.85]],
  trommel: [[0, 0.87, 0.5]],
  kette: [[0, 1.39, 0.42]],
  knochen: [[0, 1.83, 0.09]],
  sand: [[0, 1.94, 0.1]],
  glocke: [[50, 2.06, 3.4]],
  gong: [[38, 5.48, 3.0]],
  bass: [[33, 8.5, 1.3]],
  cello: [[40, 9.82, 0.42], [50, 10.26, 0.42]],
  hackbrett: [[58, 10.7, 1.05], [67, 11.77, 1.05]],
  wasser: [[58, 12.84, 1.05], [67, 13.91, 1.05]],
  spieluhr: [[58, 14.98, 1.05], [67, 16.05, 1.05]],
  glas: [[58, 17.12, 1.05], [67, 18.19, 1.05]],
  harfe: [[58, 19.26, 1.05], [67, 20.33, 1.05]],
  cembalo: [[58, 21.4, 1.05], [67, 22.47, 1.05]],
  laute: [[58, 23.54, 1.05], [67, 24.61, 1.05]],
  klavier: [[58, 25.68, 1.05], [67, 26.75, 1.05]],
  turmspiel: [[58, 27.82, 1.05], [67, 28.89, 1.05]],
  drehleier: [[58, 29.96, 1.05], [67, 31.03, 1.05]],
  krypta: [[58, 32.1, 1.05], [67, 33.17, 1.05]],
  amboss: [[58, 34.24, 0.9], [67, 35.16, 0.9]],
  totenchor: [[58, 36.08, 1.05], [67, 37.15, 1.05]],
  streicher: [[41, 38.22, 2.46, 38.25, 40.65], [53, 40.7, 2.46, 40.73, 43.13], [65, 43.18, 2.46, 43.21, 45.61]],
  chor: [[53, 45.66, 2.46, 45.69, 48.09], [65, 48.14, 2.46, 48.17, 50.57]],
  orgel: [[45, 50.62, 2.06, 50.65, 52.65], [57, 52.7, 2.06, 52.73, 54.73]],
  bogen: [[58, 54.78, 2.06, 54.81, 56.81], [67, 56.86, 2.06, 56.89, 58.89]],
};
// </instrumente>

// Bass, the three seals from low to high, then the sustained chord. Seal notes
// stay in separate registers, so left never sounds higher than the middle.
const harmony = {
  i: [0, [0, 3, 7], [0, 7, 15]],
  VI: [-4, [0, 3, 8], [-4, 8, 15]],
  iv: [5, [0, 5, 8], [5, 8, 12]],
  VII: [-2, [-2, 2, 10], [-2, 10, 14]],
  III: [3, [-2, 3, 7], [3, 10, 15]],
  V: [-5, [-1, 2, 7], [-5, 11, 14]],
  v: [-5, [-2, 2, 7], [-5, 10, 14]],
  II: [1, [1, 5, 8], [1, 8, 13]],
  dim: [-1, [-1, 2, 8], [-1, 8, 14]],
};
const songbook = {
  openings: ["i i VI VI", "i VI iv V", "i VII VI V", "i V i dim", "i II i VII", "i iv VII III", "i dim VI iv", "i III VII iv", "i v VI III"],
  answers: ["iv iv V V", "i VII VI V", "III VII i V", "VI II V i", "iv II dim V", "VI iv i V", "iv i II V", "VII VI dim V", "i II VII i"],
};
// One line per world. "arp" lists chord steps for eight eighths, "fill" adds low
// drums between the beats. The five guardians take turns through both lists.
const worlds = [
  { lead: "hackbrett", key: 50, pad: "streicher", counterVoice: "chor", arp: ["0.002.0.", "0.0.0.12", "00.000.2"], fill: [".....1.1", "...1...1", ".1...1.1"] },
  { lead: "wasser", key: 52, pad: "chor", counterVoice: "streicher", arp: ["0..0..0.", "0..2..1.", "0...0.2."], fill: ["...1....", ".......1", "...1.1.."] },
  { lead: "spieluhr", key: 55, up: 12, pad: "streicher", counterVoice: "orgel", arp: ["0.2.1.2.", "0.1.2.1.", "0.2.0.2."], fill: ["........", ".....1..", "...1...1"], clock: true },
  { lead: "glas", key: 47, up: 12, pad: "chor", counterVoice: "streicher", arp: ["0.......", "0...2...", "0.....0."], fill: [".......1", "........", "...1...."] },
  { lead: "harfe", key: 48, pad: "streicher", counterVoice: "chor", arp: ["0..0..0.", "0..0.02.", "0.00.00."], fill: ["...1..1.", ".1.1..1.", "...1.11."] },
  { lead: "cembalo", key: 49, pad: "streicher", counterVoice: "orgel", arp: ["0.2.2.2.", "0.1.2.2.", "0.212.1."], fill: [".....1..", "...1....", ".....1.1"] },
  { lead: "laute", key: 52, pad: "orgel", counterVoice: "streicher", arp: ["0.00..0.", "0..00.0.", "0.0.00.1"], fill: ["...1.1..", ".1.1.1..", "...11..1"] },
  { lead: "klavier", key: 53, up: 12, pad: "chor", counterVoice: "streicher", arp: ["0...1...", "0...2.1.", "0.0...0."], fill: ["........", ".......1", "...1...."], clock: true },
  { lead: "turmspiel", key: 48, up: 12, pad: "orgel", counterVoice: "chor", arp: ["0.000.00", "0.0.0202", "00.00.02"], fill: [".1...1.1", ".1.1.1.1", ".1.1...1"] },
];
// Each mode has its own instrument and song. Where the guardian changes from
// bout to bout, so do key and harmony, while the sound of the mode remains.
const modeSongs = {
  path: { row: 0, lead: "drehleier", key: 45, pad: "orgel", counterVoice: "chor", arp: ["0...0.0.", "0...0.00"], fill: ["...1.111", ".1.1.111"] },
  night: { row: 1, lead: "krypta", key: 46, pad: "chor", counterVoice: "streicher", arp: ["0.0.0.0.", "0.0.0.02"], fill: [".....1.1", ".1...1.1"] },
  day: { row: 2, lead: "amboss", key: 51, pad: "orgel", counterVoice: "streicher", arp: ["0..00..0", "0..00.12"], fill: [".1..1..1", "...1.1.1"] },
  twins: { row: 3, key: 47, pad: "streicher", counterVoice: "chor", arp: ["0.20.20.", "0.10.20."], fill: ["...1.1.1"] },
  wax: { row: 4, lead: "glas", key: 50, up: 12, pad: "chor", counterVoice: "orgel", arp: ["0.....2.", "0...1..."], fill: ["........", ".......1"], clock: true },
  answer: { row: 5, lead: "turmspiel", key: 45, fixed: true, quiet: 0.55, road: "i i iv iv VI VI i i", pad: "chor", counterVoice: "streicher", arp: ["0......."], fill: ["........"] },
  plate: { row: 6, lead: "amboss", key: 43, up: 12, fixed: true, pad: "streicher", counterVoice: "orgel", arp: ["00.000.0"], fill: [".1.1..11"] },
  shadow: { row: 7, lead: "totenchor", key: 49, fixed: true, pad: "chor", counterVoice: "streicher", arp: ["0..0.0.."], fill: ["...1..1."], clock: true },
};
const scenes = {
  // The title continues the song of the film: B minor, a sinking half-step.
  titel: { row: 8, column: 7, lead: "krypta", key: 47, beat: 0.62, road: "i i II II i dim II i", pad: "chor", counterVoice: "streicher", hearts: true },
  modi: { row: 8, column: 6, lead: "drehleier", key: 45, beat: 0.56, pad: "orgel", counterVoice: "chor" },
};
const titleTune = [
  12, null, null, null, 7, null, 8, null, 7, null, null, null, null, null, null, null,
  13, null, null, null, 8, null, 7, null, 5, null, null, null, 1, null, null, null,
  12, null, null, null, 7, null, 3, null, 11, null, null, null, 8, null, 5, null,
  13, null, null, 12, 8, null, 5, null, 0, null, null, null, null, null, null, null,
];

const repertoire = {
  banks: [bellKit, crypt], bank: crypt, instruments,
  harmony, songbook, worlds, modes: modeSongs, scenes, menuBeat: 0.58,
  // The guardians of a world differ in key as well as in harmony.
  keyShift: [0, 2, -1, 3, 1],
  concert: [1, 5, 0, 7, 3, 8],
  leadShift: 12,
  caller: ["turmspiel", 57],
  held: "bogen",
  drums: { low: ["pauke", 0.8, 0.56], clap: ["kette", 0.36], click: ["knochen", 0.42, 0.27, 0.42], air: ["sand", 0.13], accent: 1.15 },
};

class Cathedral extends Klangwerk {
  constructor() {
    super(repertoire);
  }

  concertKey() {
    return 50;
  }
  sharedKey(key) {
    return key;
  }

  stroke(name, bus, time, volume, pan = 0) {
    const [slot, ms] = strokes[name];
    this.sample(bellKit, bus, time, { name, volume, pan, offset: slot / 4, span: ms / 1000, length: ms / 1000 });
  }
  effect(type, lane = 1) {
    const sound = bellEffects[type];
    if (sound) this.stroke(sound[0], this.fx, this.c.currentTime, sound[1], (lane - 1) * 0.42);
  }
  sunCue(lane, at, beat) {
    this.lead(lane, this.bus, at, 0.24, beat, 12);
  }
  shadowCue(s, lane, at, tone) {
    this.note(s.lead, this.backing, at, tone - 12, 0.4, (lane - 1) * 0.4);
  }
  thawCue(lane, at) {
    this.stroke("glass", this.bus, at, 0.34, (lane - 1) * 0.4);
  }

  // Low strings, bass, chords and the great bell. All of it may be turned down.
  accompaniment(step, t) {
    const d = this.chart,
      b = this.beat,
      s = this.style(step / 2),
      [bass, , chord] = s.chord,
      out = this.backing,
      soft = s.quiet || 1,
      i = step % 8;
    const side = d?.foes?.every(Boolean) ? (d.twinSide(step) ? 0.35 : -0.35) : 0;
    if (i === 0) {
      chord.forEach((n, j) =>
        this.note(s.pad, out, t, s.key + n - (d || j ? 0 : 12), ((d ? 0.25 : 0.42) - j * 0.035) * soft, side || (j - 1) * 0.4, b * 3.88, 0.16, 0.7),
      );
      // The death bell tolls over every second bar.
      if (step % 16 === (d ? 8 : 0)) this.note("glocke", out, t, s.key + (bass > 0 ? bass - 12 : bass), (d ? 0.5 : 0.7) * soft, side);
      if (step % 64 === (d ? 8 : 0)) this.note("gong", out, t, s.key - 12, 0.5 * soft);
    }
    this.counterMelody(s, d ? step : step + 8, t, s.counterVoice, s.key, 0.3 * soft, -side || 0.25);
    if (!d) return this.menuSong(s, step, t);
    if (i === 0 || i === 6 || (i === 4 && s.variant % 5 > 1)) this.note("bass", out, t, s.key - 12 + bass, (i ? 0.55 : 0.72) * soft, 0, b * 0.9);
    const figure = s.arp[s.variant % s.arp.length][i];
    if (figure !== ".") {
      const tones = [bass, bass + 12, bass + 7];
      this.note("cello", out, t, s.key - 12 + tones[+figure], (i ? 0.5 : 0.62) * soft, side || -0.2);
    }
    if (s.fill[s.variant % s.fill.length][i] !== "." && step >= 8) this.note("trommel", out, t, 0, 0.3, 0.25);
    if (s.clock && i % 2) this.note("knochen", out, t, 0, 0.2, i % 4 === 1 ? -0.5 : 0.5);
    // Fever: from thirty hits on, a choir joins above the orchestra.
    if (d.combo >= 30 && i === 0)
      for (const n of [chord[1], chord[2]]) this.note("chor", out, t, s.key + 12 + n, 0.16, n % 2 ? 0.5 : -0.5, b * 3.8, 0.12, 0.6);
  }

  menuSong(s, step, t) {
    const i = step % 8,
      tone = (s.hearts ? titleTune : s.tune)[step % 64];
    if (tone != null) this.note(s.lead, this.backing, t, s.key + 12 + (s.up || 0) + tone, 0.5, 0.1);
    if (i === 0 || i === 1) this.note("pauke", this.backing, t, 0, i ? 0.3 : 0.48);
    if (!s.hearts && i === 4) this.note("bass", this.backing, t, s.key - 12 + s.chord[0], 0.5, 0, this.beat);
  }
}
