"use strict";
// Four voices per chord, ordered from bass to the top of the music box.
const chords = {
  C: [0, 7, 12, 16],
  F: [-7, 5, 9, 12],
  G: [-5, 7, 11, 14],
  A: [-3, 4, 9, 12],
  D: [2, 5, 9, 14],
  E: [4, 7, 11, 16],
};
const themes = [
  // key in MIDI, harmonic route, lead motif, accompaniment, drums
  [48, "CFCGFAGC", "1.2.3..22.1.2...", "0..1.2.10..1.2.1", "X...o...X...o..."],
  [50, "CFCGAFGC", "2.3.2.1..12.3...", "0.1.2.1.0.1.2..1", "X.x.o...X..xo..."],
  [45, "CAFDGFGC", "1..23.2.1..23.1.", "0..1.21.0..1.21.", "X..xo..xX..xo..x"],
  [53, "CFGCDEGC", "1.1.2.2.32.12...", "0.1.0.2.0.1.0.2.", "X.o.X.o.X.o.X.o."],
  [51, "CFAGDFGC", "3...2.1.2..13...", "0.1..2..0.1..2..", "X...o.x.X...o..."],
  [48, "CAEFDFGC", "123.2...321.2...", "0.12..1.0.21..2.", "X..xo.x.X..xo.x."],
  [55, "CFCGCFGC", "2.3.21..2.1.23..", "0..2..2.0..1..1.", "X..o..o.X..o..o."],
  [46, "FCGCAFGC", "1.2..31.2..31...", "0.1..12.0.2..21.", "X.x.o..xX.x.o..."],
  [52, "CAFCDGGC", "3..21...2.3.2...", "0..12..10..21..2", "X...o...X..xo..."],
  [48, "CEFACGFC", "1.23..2.3.21.2..", "0.12.12.0.21.21.", "X.xo..o.X..xo.o."],
];
const roots = [],
  harmony = [],
  ostinati = [],
  tunes = [],
  drums = [];
for (let k = 0; k <= 45; k++) {
  const [key, route, melody, arp, drum] = themes[Math.ceil(k / 5)];
  const stage = k ? (k - 1) % 5 : 0;
  roots.push(440 * 2 ** ((key + [0, 2, -2, 5, 0][stage] - 69) / 12));
  harmony.push([...route].map((c) => chords[c]));
  const turn = (pattern, n) => pattern.slice(n) + pattern.slice(0, n);
  tunes.push(
    turn(melody, [0, 8, 4, 12, 0][stage]).replace(/[123]/g, (n) => (stage === 4 ? 4 - Number(n) : n)),
  );
  ostinati.push(stage === 3 ? arp.replace(/[12]/g, (n) => 3 - Number(n)) : arp);
  drums.push(drum);
}
// A second melody for each landscape and a different turnaround for each recipe.
const responses = [
  "3..21.2.1.23.2..",
  "3.21..2...1.2.3.",
  "21..2..1.32.1...",
  "3.3.2.1..12..32.",
  "1...32..1.2..1..",
  "3..12..3.2.1.2..",
  "1.2..3..1.32.1..",
  "32..1..2..3.12..",
  "1...2.32..1.3...",
  "3.21.2..12.3..1.",
];
const cadences = [
  "2.1.3...21..1...",
  "3..2.1..2..31...",
  "12.32...1.2.1...",
  "3...1..2.3..2.1.",
  "1.23.21.3..21...",
];
const phrases = tunes.map((a, k) => {
  const stage = k ? (k - 1) % 5 : 0;
  const b = responses[Math.ceil(k / 5)],
    c = cadences[stage];
  const invert = (line) => line.replace(/[123]/g, (n) => 4 - Number(n));
  const bridge = stage % 2 ? invert(b) : invert(a);
  return [
    a,
    b,
    a.slice(0, 8) + c.slice(8),
    c,
    bridge,
    b.slice(0, 8) + a.slice(8),
    invert(c),
    b.slice(0, 8) + "3.2.1...",
  ];
});
const voices = [
  ["sine", 0.009, 2.1, 4.001],
  ["triangle", 0.006, 1.18, 3.01],
  ["voice", 0.036, 2.5, 2.997],
  ["sine", 0.004, 0.92, 4.03],
  ["bow", 0.024, 2, 2.005],
];
class Orchestra {
  constructor() {
    const c = (this.c = new AudioContext({ latencyHint: "interactive" }));
    const gain = (to, v) => {
      let g = c.createGain();
      g.gain.value = v;
      g.connect(to);
      return g;
    };
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 12;
    comp.ratio.value = 5;
    comp.attack.value = 0.004;
    comp.release.value = 0.24;
    comp.connect(c.destination);
    this.main = gain(comp, 0.83);
    this.music = gain(this.main, 0);
    this.fx = gain(this.main, 0.8);
    const ir = c.createBuffer(2, Math.floor(c.sampleRate * 1.65), c.sampleRate);
    let seed = 131,
      rand = () => (seed = Math.imul(seed, 16807) >>> 0) / 2147483648 - 1;
    for (let k = 0; k < 2; k++) {
      let a = ir.getChannelData(k),
        v = 0;
      for (let i = 0; i < a.length; i++) {
        v = 0.58 * v + 0.42 * rand();
        a[i] = v * Math.exp((-i / a.length) * 5) * Math.min(1, i / 1800);
      }
    }
    let hall = c.createConvolver();
    hall.buffer = ir;
    hall.connect(gain(this.main, 0.19));
    this.music.connect(hall);
    this.fx.connect(hall);
    let echo = c.createDelay(1);
    echo.delayTime.value = 0.386;
    echo.connect(gain(echo, 0.19));
    echo.connect(gain(this.main, 0.055));
    this.music.connect(echo);
    this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    let a = this.noise.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = rand();
    this.waves = new Map();
    this.index = -1;
    this.timer = setInterval(() => this.schedule(), 24);
  }
  volume(m, f) {
    this.music.gain.setTargetAtTime(m * 0.78, this.c.currentTime, 0.03);
    this.fx.gain.setTargetAtTime(f * 0.86, this.c.currentTime, 0.03);
  }
  wave(kind, hz) {
    let key = kind + Math.round(hz / 14);
    if (this.waves.has(key)) return this.waves.get(key);
    let a = new Float32Array(65),
      b = new Float32Array(65);
    for (let i = 1; i <= 64; i++) {
      let gauss = (center, w) => Math.exp(-(((i * hz - center) / w) ** 2));
      b[i] =
        kind === "voice"
          ? (0.24 / i + gauss(590, 125) + 0.46 * gauss(1080, 110) + 0.18 * gauss(2600, 260)) /
            Math.pow(i, 0.35)
          : (1.3 * gauss(420, 240) + 0.68 * gauss(1350, 570) + 0.41) *
            Math.pow(i, -0.93) *
            (i % 2 ? 0.94 : 0.73);
    }
    let wave = this.c.createPeriodicWave(a, b);
    this.waves.set(key, wave);
    return wave;
  }
  tone(bus, t, hz, vol, len, kind = "sine", attack = 0.006, pan = 0, to = 0) {
    const c = this.c,
      g = c.createGain(),
      p = c.createStereoPanner(),
      noise = kind === "noise";
    let src = noise ? c.createBufferSource() : c.createOscillator(),
      sink = g;
    if (noise) {
      src.buffer = this.noise;
      let f = c.createBiquadFilter();
      f.type = "bandpass";
      f.Q.value = 0.74;
      f.frequency.setValueAtTime(hz, t);
      if (to) f.frequency.exponentialRampToValueAtTime(to, t + len);
      f.connect(g);
      sink = f;
    } else {
      if (kind === "voice" || kind === "bow") src.setPeriodicWave(this.wave(kind, hz));
      else src.type = kind;
      src.frequency.setValueAtTime(hz, t);
      if (to) src.frequency.exponentialRampToValueAtTime(to, t + Math.min(0.125, len * 0.72));
      if (kind === "voice" || kind === "bow") {
        for (let i = 0; i < len * 10; i++)
          src.detune.linearRampToValueAtTime(Math.sin(t + pan * 3 + i * 2.85) * 5, t + i * 0.1);
      }
    }
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    if (attack > 0.13) g.gain.linearRampToValueAtTime(vol * 0.78, t + len * 0.61);
    g.gain.exponentialRampToValueAtTime(0.00001, t + len);
    p.pan.value = pan;
    src.connect(sink);
    g.connect(p);
    p.connect(bus);
    src.start(t);
    src.stop(t + len + 0.01);
  }

  toll(bus, t, hz, v) {
    for (const [j, h] of [1, 2.003, 3.994].entries())
      this.tone(bus, t, hz * h, v / [1, 4, 9][j], 1.6 - j * 0.35, "sine", 0.005, j * 0.23 - 0.23);
  }
  play(index, beat) {
    if (this.bus) {
      let a = this.bus.gain,
        t = this.c.currentTime;
      a.setTargetAtTime(0, t, 0.065);
      let old = this.bus;
      setTimeout(() => old.disconnect(), 1300);
    }
    this.bus = this.c.createGain();
    if (!this.shade) {
      this.shade = this.c.createBiquadFilter();
      this.shade.connect(this.music);
    }
    this.shade.frequency.cancelScheduledValues(this.c.currentTime);
    this.shade.frequency.setValueAtTime(20000, this.c.currentTime);
    this.bus.connect(this.shade);
    this.chart = index && typeof duel !== "undefined" ? duel : null;
    this.index = index;
    this.beat = beat;
    this.start = this.c.currentTime + 0.09;
    this.step = 0;
    this.heat = 0;
    this.schedule();
  }
  schedule() {
    if (this.locked || this.index < 0 || this.c.state === "suspended") return;
    const now = this.c.currentTime,
      b = this.beat;
    this.step = Math.max(this.step, Math.ceil(((now - this.start - 0.04) * 2) / b));
    while (this.start + this.step * b * 0.5 < now + 0.17) {
      const s = this.step++,
        i = s % 16,
        side = Math.max(0, Math.floor((s - 8) / 16)) % 2,
        k =
          this.rite && this.rite.foes
            ? 1 + this.rite.plan.pair[this.rite.foes[side] ? side : this.rite.target]
            : this.index,
        t = this.start + s * b * 0.5,
        bar = Math.floor(s / 16) % 8;
      const ch = harmony[k][bar],
        root = roots[k],
        f = (n) => root * 2 ** (n / 12),
        bus = this.bus;
      const tone = (...args) => this.tone(bus, t, ...args);
      if (this.rite && scoreRite(this, this.rite, s, t, b, tone, side)) continue;

      // Mark the actual playing time, including displaced beats and half-speed playback.
      if (this.chart) {
        const chart = this.chart;
        const n = chart.notes.find(
          (n) => !n.phantom && !n.state && Math.abs(n.time / chart.beat - s / 2) < 0.24,
        );
        if (n)
          this.tone(
            bus,
            this.start + (n.time * b) / chart.beat,
            1180,
            0.125,
            0.09,
            "triangle",
            0.003,
            (n.lane - 1) * 0.35,
            520,
          );
      }
      const act = Math.ceil(k / 5),
        theme = act % 3;
      // Each accented quarter is on the input clock. Only the backing instruments swing.
      const swing = i % 2 && [2, 5, 7].includes(act) ? b * 0.095 : 0;
      const note = phrases[k][bar][i],
        pluck = ostinati[k][i],
        drum = drums[k][i];
      if (i % 4 === 0) {
        const bass = f(ch[0]) * (i % 8 ? 1.5 : 1);
        tone(bass, 0.19, b * 1.95, "sine", 0.012, 0, bass * 0.999);
        tone(bass * 2, 0.044, b * 0.8, "triangle", 0.008);
      }
      if (i % 4 === 2) {
        for (let j = 1; j <= 3; j++)
          this.tone(bus, t + 0.009 * j, f(ch[j]), 0.043, b * 0.95, "triangle", 0.008, -0.36);
      }
      if (pluck !== "." && (bar !== 3 || i % 4 === 0)) {
        const hz = f(ch[pluck]) * (theme === 1 ? 2 : 1);
        this.tone(bus, t + swing, hz, 0.087, b * 1.4, "triangle", 0.007, -0.44);
        this.tone(bus, t + swing, hz * 2.002, 0.035, b * 0.74, "sine", 0.005, 0.38);
      }
      if (note !== ".") {
        const hz = f(ch[note]) * 2,
          pan = bar % 2 ? 0.24 : -0.24;
        const [instrument, attack, length, partial] = voices[(k + act + (bar >= 4 ? 2 : 0)) % voices.length];
        tone(hz, 0.145, b * length, instrument, attack, pan);
        tone(hz * 2.001, 0.038, b * 1.4, "sine", 0.007, -pan);
        tone(hz * partial, 0.022, b * 0.52, "sine", 0.003, pan);
        if (this.heat > 0.55 || act === 9) tone(hz / 2, 0.055, b * 1.3, "bow", 0.038, -pan);
      }
      if ((this.heat > 0.28 || act === 8 || act === 4) && i % 8 === 0) {
        for (const j of [1, 2, 3]) tone(f(ch[j]), 0.046, b * 5, "voice", b * 0.55, (j - 2) * 0.48);
      }
      if (i % 2 === 0) tone(1700, 0.048, 0.095, "noise", 0.003, 0.1, 840);
      if (drum === "X") tone(148, 0.26, 0.24, "sine", 0.005, 0, 65);
      if (drum === "o") {
        tone(490, 0.085, 0.12, "triangle", 0.002, 0.3, 320);
        tone(3400, 0.1, 0.135, "noise", 0.006, 0.26, 1150);
      }
      if (drum === "x" || (i % 2 && this.heat > 0.45))
        this.tone(bus, t + swing, 5400, 0.057, 0.12, "noise", 0.009, -0.32, 3650);
      if ((act === 4 || act === 8 || this.heat > 0.78) && i === 14) this.toll(bus, t, f(ch[3]) * 4, 0.046);
    }
  }
  effect(type, lane = 1) {
    const t = this.c.currentTime,
      pan = (lane - 1) * 0.52;
    const bar = Math.max(0, Math.floor((t - this.start) / (this.beat * 8))) % 8;
    const chord = harmony[this.index][bar];
    let hz = roots[this.index] * 2 ** (chord[lane + 1] / 12) * 2;
    const play = (freq, v, len, delay = 0, kind = "sine", to = 0) =>
      this.tone(this.fx, t + delay, freq, v, len, kind, 0.005, pan, to);
    if (
      [
        "hit",
        "perfect",
        "bell",
        "riposte",
        "hold",
        "leaf",
        "mask",
        "ice",
        "ink",
        "sun",
        "tick",
        "tock",
      ].includes(type)
    ) {
      if (this.rite && ["mass", "answer"].includes(this.rite.kind)) return;
      if (type === "hit" || type === "perfect" || type === "hold") {
        play(hz, 0.158, type === "hold" ? 0.75 : 0.34, 0, "triangle");
        play(hz * 2, 0.06, 0.27);
        if (type === "perfect") play(hz * 3, 0.033, 0.24, 0.035);
      } else if (type !== "bell") this.toll(this.fx, t, hz * (type === "ice" ? 2 : 1), 0.072);
    }
    if (["start", "bell", "win"].includes(type)) {
      const motif = type === "win" ? [0, 4, 7, 12, 16, 19, 24] : type === "bell" ? [0, 7, 12, 16] : [0, 4, 7];
      motif.forEach((v, j) =>
        this.toll(this.fx, t + j * 0.086, roots[this.index] * 2 * 2 ** (v / 12), 0.132),
      );
    } else if (type === "tap") play(580, 0.11, 0.14, 0, "sine", 880);
    else if (type === "cut") play(820, 0.045, 0.068, 0, "triangle", 510);
    else if (type === "hurt" || type === "loss") {
      play(365, 0.105, 0.27, 0, "sine", 261.63);
      if (type === "loss") play(392, 0.11, 0.52, 0.19);
    } else if (type === "dodge") play(3200, 0.049, 0.18, 0, "noise", 1200);
  }
}
