"use strict";
// Title and forty-five duels. Pitches are relative to each movement's tonic.
// 16 eighth notes per phrase. Each row gives the bass, fifth, third and upper voice.
const harmony = [
  [
    [0, 7, 3, 14],
    [-4, 3, 0, 12],
    [-2, 5, 2, 10],
    [-5, 2, -1, 8],
    [0, 7, 3, 15],
    [1, 8, 5, 13],
    [-4, 3, 0, 12],
    [-5, 2, -1, 11],
  ],
  [
    [0, 7, 3, 12],
    [-2, 5, 2, 10],
    [-4, 3, 0, 8],
    [-5, 2, -1, 7],
    [0, 7, 3, 12],
    [0, 7, 5, 14],
    [1, 8, 5, 13],
    [0, 7, 3, 12],
  ],
  [
    [0, 7, 3, 19],
    [-5, 2, -2, 17],
    [-4, 3, 0, 15],
    [-2, 5, 2, 14],
    [0, 7, 3, 12],
    [-4, 3, 0, 15],
    [-7, 0, -4, 12],
    [-5, 2, -1, 11],
  ],
  [
    [0, 7, 3, 12],
    [1, 8, 5, 13],
    [0, 7, 3, 15],
    [-2, 5, 1, 13],
    [0, 7, 3, 12],
    [-4, 3, 0, 8],
    [-6, 1, -2, 10],
    [-5, 2, -1, 11],
  ],
  [
    [0, 7, 3, 15],
    [-3, 4, 0, 16],
    [-4, 3, 0, 15],
    [-5, 2, -1, 14],
    [0, 7, 3, 12],
    [1, 8, 5, 13],
    [-2, 5, 2, 14],
    [-5, 2, -1, 11],
  ],
  [
    [0, 7, 3, 12],
    [-4, 3, 0, 15],
    [1, 8, 5, 13],
    [-5, 2, -1, 11],
    [0, 7, 3, 19],
    [-2, 5, 2, 17],
    [-4, 3, 0, 15],
    [-5, 2, -1, 14],
  ],
];
const ostinati = [
  "0...1...2...1...",
  "0.001.0.2.001.0.",
  "0.1.231.0.1.321.",
  "00.10.2200.10.21",
  "01.2013.210.1.21",
  "0010210100102312",
];
const tunes = [
  "3.....1.2...1...",
  "3...1..2....1...",
  "3..1..2.1.3..1..",
  "3.....2...1.2...",
  "3.1..2..3..1..2.",
  "3..21..23.1.2.1.",
];
const drums = [
  "X.......o.......",
  "X..o..x.X...T.o.",
  "X.....o.x..oT...",
  "X.oX..T.X.oX..T.",
  "X..oT.x.X..oT.oo",
  "X.x.T.xoXox.Toxo",
];
// Eight chord paths for the submerged city and the clock tower.
const voicings = {
  a: [0, 7, 3, 14],
  b: [1, 8, 5, 13],
  c: [-4, 3, 0, 15],
  d: [-7, 0, -4, 12],
  e: [-2, 5, 2, 17],
  f: [3, 10, 7, 19],
  g: [-5, 2, -1, 11],
  h: [-6, 1, -2, 13],
  i: [-5, 2, 0, 14],
  j: [-2, 5, 0, 12],
  k: [1, 8, 4, 16],
};
const roots = [110, 98, 130.81, 92.5, 103.83, 110];
for (const [root, path, strings, melody, groove] of [
  [87.31, "adfbaecg", "0..1..2.0..1..3.", "3.....2..1..2...", "X.....o.X..o..T."],
  [116.54, "afcdbeag", "0.12..1.0.21..3.", "3.2...1..2.3....", "X..o..T.x..o..T."],
  [98, "abaecgad", "001.02.1002.01.2", "2...3..1..2...1.", "X.x.o.T.Xx..o.T."],
  [82.41, "aghacgfe", "0...00.10.2.10.1", "1..2...3..1..2..", "X...x.o.X.T...o."],
  [123.47, "adbfceag", "021.021.031.021.", "3.1..2.31..3.2..", "X.x.T.o.X.xoT.xo"],
  [110, "acehdbag", "0.1.0.2.0.1.0.3.", "1...2...3...2...", "X.o.x.o.X.o.T.o."],
  [92.5, "ahbgefac", "012.10.3012.30.1", "3..1.2..1.3..1.2", "X..oT..oX.x.T.xx"],
  [130.81, "adbghcfe", "0123210.3210123.", "1.2.3.1.1.3.2.1.", "X..xT.x.X.x.T..x"],
  [103.83, "afhebcag", "00.120.100.130.2", "3.1.2..31..1.2..", "X.xoT.o.Xx.oT.xo"],
  [98, "adhbfcge", "0120301202103210", "3..21.321..2.3.1", "X.oxT.xoXox.T.xo"],
  [98, "adicabeg", "0...2...1...2...", "3.......1...2...", "X.......o...T..."],
  [82.41, "aecihbag", "0.001...2.001...", "2...1.3.....1...", "X..o..x.X...T..o"],
  [130.81, "ajfdicdg", "0.2.1.3.2.1.0...", "3.2...3.1..2..1.", "X...o...x...o..o"],
  [87.31, "aidheacg", "00..1.0.00..2.1.", "1...3...2..1.2..", "X.x...T.X.oo..T."],
  [116.54, "iacgebad", "0.210.310.120.21", "3..2.1..3.2..1.3", "X..oT.xoX.x.T.o."],
  [110, "aeidcfeg", "012.0...210.1...", "1..3..2.1..2..3.", "Xoo...T.Xoo...T."],
  [103.83, "afecjada", "0.120.210.230.32", "3...12..3..21...", "X.oX..T.Xo.X..To"],
  [123.47, "adijgeaf", "001.201.221.201.", "21..3.2.31..2.1.", "Xo.xT.o.Xo.xT.xo"],
  [92.5, "afhcdegc", "010.020.310.320.", "1.2.3...2.1.3...", "Xox.ooT.Xox.o.T."],
  [98, "fcdejahg", "0132012102310212", "3.21..3.1.23..1.", "Xoo.T.xoXoo.T.o."],
  [116.54, "ajcgebfg", "0..12.0..12.0.1.", "3..21.3..12.3...", "X..o..X..o..T.o."],
  [98, "afdjaehg", "0120120120120321", "1.32..1.23..2.1.", "X.o..oX.o..oT.x."],
  [110, "ceajfidg", "0.23.10.0.13.20.", "3.1.2..31.3.2..1", "X..xT.ooX..xT.oo"],
  [130.81, "ahdgacjg", "01.201.201.221.3", "32.1..21.3..2.1.", "Xo.oX.o.T..oX.To"],
  [92.5, "aegjbchg", "0210210310210312", "3.2..13.2.3..12.", "X.xoT.xoX.o.Tox."],
  [103.83, "abkaeabg", "01..020.10..203.", "3..2.1..1.2..3..", "X..o..x.X..o.T.o"],
  [110, "akbaghbg", "0.100.210.100.31", "1.32..1.3.21..3.", "X..x.ox.X..xTo.."],
  [87.31, "bkafcbag", "0012.1200013.210", "32..1..23.21.1..", "X.xxT.o.X.o.T.xo"],
  [123.47, "ahkabefg", "010.130.020.210.", "2...3.121...2.31", "X..oT.oox.o.T.x."],
  [98, "akhgbkag", "0210013202100132", "3.1.23.12.3.21.3", "X.o.Txo.X.x.Toxo"],
  [130.81, "acjfdiec", "0.......1...2...", "3...1.....2...1.", "X.......x....o.."],
  [110, "aeidjcfh", "0...2.3.1...2.1.", "1..2...3..1..2..", "X.....o.X...o..."],
  [116.54, "ajidcgfe", "0.120...1.230...", "32...1..21...3..", "X..x....o..xT..."],
  [98, "hceajdeg", "0...121.0...232.", "1..3.2..3..2.1..", "X...o..oX.o.T.o."],
  [103.83, "ajgdchia", "01..20..31..21..", "31..2.1.21..3.2.", "X.x..oT.X.x..oT."],
  [123.47, "adifceag", "0.121.0.1.231.0.", "3.1.23..1.2.31..", "X.o.T.xxX..oT.xo"],
  [110, "aicefdjg", "0123.1210213.021", "2.3..1.23.1..2.3", "X..xT.ooXox.T.x."],
  [92.5, "abhecdig", "0102103201021032", "3..12.313..21.23", "Xx.oTox.Xo.xToxo"],
  [130.81, "aejdcfig", "0.132.0.0.231.1.", "3.2.1.3.21..3.12", "X.ooT.x.X.ooT.ox"],
  [110, "aicfjebg", "0010213200102312", "3.21.3.12.31.2.1", "XoxxT.oxXox.Toxo"],
]) {
  roots.push(root);
  harmony.push(Array.from(path, (key) => voicings[key]));
  ostinati.push(strings);
  tunes.push(melody);
  drums.push(groove);
}
class Cathedral {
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
    const ir = c.createBuffer(2, Math.floor(c.sampleRate * 3.3), c.sampleRate);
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
    hall.connect(gain(this.main, 0.46));
    this.music.connect(hall);
    this.fx.connect(hall);
    let echo = c.createDelay(1);
    echo.delayTime.value = 0.386;
    echo.connect(gain(echo, 0.29));
    echo.connect(gain(this.main, 0.135));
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
    [0.5, 1, 1.187, 1.502, 2, 2.52, 2.99, 4.07, 5.43, 6.81].forEach((ratio, i) => {
      this.tone(
        bus,
        t,
        hz * ratio,
        v * [0.42, 0.94, 0.46, 0.24, 0.68, 0.26, 0.23, 0.22, 0.14, 0.12][i],
        7 - i * 0.59,
        "sine",
        0.003,
        ((i % 3) - 1) * 0.38,
      );
      if (!i) this.tone(bus, t, 2250, v * 0.76, 0.16, "noise", 0.002, 0.08, 550);
      if (i < 5) this.tone(bus, t, hz * ratio + 1.24, v * 0.17, 5 - i * 0.43, "sine", 0.02, 0.34);
    });
  }
  play(index, beat, chart = null) {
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
    this.chart = chart;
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
        k = this.rite?.foes ? 1 + this.rite.plan.pair[this.rite.twinSide(s)] : this.index,
        t = this.start + s * b * 0.5,
        bar = Math.floor(s / 16) % 8;
      const ch = harmony[k][bar],
        root = roots[k],
        f = (n) => root * 2 ** (n / 12),
        bus = this.bus;
      const tone = (...args) => this.tone(bus, t, ...args);
      // Strike marks follow the chart even when the pendulum displaces a beat.
      // The response game already has a distinct pulse and a separate waiting beat.
      if (this.chart && !this.chart.done && this.chart.kind !== "answer") {
        const chart = this.chart;
        const n = chart.notes.find(
          (n) => !n.state && !n.phantom && Math.abs(n.time / chart.beat - s * 0.5) < 0.2,
        );
        if (n)
          this.tone(
            bus,
            this.start + (n.time * b) / chart.beat,
            1180,
            0.107,
            0.087,
            "triangle",
            0.003,
            (n.lane - 1) * 0.34,
            520,
          );
      }
      if (this.rite && scoreRite(this, this.rite, s, t, b, tone)) continue;
      const act = Math.ceil(k / 5),
        side = i % 8 ? 0.56 : -0.56;
      const upper = f(ch[(((i / 2) | 0) % 3) + 1]) * 2;
      if (act === 4 && i % 4 === 0) {
        // Glass harmonics with a slow swell of wind.
        tone(upper * 2, 0.098, 2.4, "sine", 0.008, side);
        tone(upper * 4.014, 0.027, 1.3, "sine", 0.012, -side);
        if (i === 0) tone(1350, 0.095, 1.89, "noise", 0.78, side, 420);
      }
      if (act === 5 && i % 4 < 3) {
        tone([198, 263, 296][i % 4], 0.21, 0.22, "triangle", 0.002, ((i % 4) - 1) * 0.52, 98);
        tone(942, 0.128, 0.12, "noise", 0.005, side, 331);
      }
      if (act === 6 && i % 3 === 0) {
        tone(upper, 0.131, b * 1.77, "bow", 0.078, -side);
        tone(upper * 1.002, 0.058, b * 1.56, "bow", 0.11, side);
      }
      if (act === 7 && (i % 4 === 0 || i % 4 === 3)) {
        const note = f(ch[i % 4 === 0 ? 2 : 1]) * 2;
        tone(note, 0.171, b * 1.67, "triangle", 0.003, side, note * 0.982);
        tone(note * 2.013, 0.051, 0.34, "sine", 0.006, -side);
        tone(2430, 0.139, 0.12, "noise", 0.003, side, 1100);
      }
      if (act === 8 && i % 4 === 0) {
        tone(upper / 2, 0.132, 2.53, "voice", 0.43, side);
        tone(upper * 0.501, 0.091, 2.61, "voice", 0.37, -side);
        tone(2260, 0.056, 0.28, "noise", 0.08, -side, 400);
      }
      if (act === 9 && i % 2 === 0) {
        const pitch = f(ch[(i >> 1) % 4]);
        tone(pitch, 0.126, 0.57, "bow", 0.02, -side);
        if (i % 4 === 0) tone(pitch * 2, 0.098, b * 2.3, "voice", 0.24, side);
        if (this.heat > 0.5) tone(pitch * 4, 0.051, 0.86, "sine", 0.01, side);
      }
      if (k >= 11 && k <= 15 && i % 2 === 0) {
        const tick = i % 4 === 0;
        tone(tick ? 3120 : 2140, 0.155, 0.095, "noise", 0.002, tick ? -0.48 : 0.48, 970);
        tone(tick ? 1160 : 830, 0.049, 0.18, "sine", 0.002, tick ? -0.48 : 0.48);
      } else if (k >= 6 && k <= 10 && i % 4 === 0) {
        const top = f(ch[3]) * 2,
          pan = i % 8 ? 0.56 : -0.56;
        tone(top, 0.07, 1.88, "sine", 0.25, pan, top * 0.985);
        tone(top * 1.501, 0.038, 1.63, "sine", 0.29, -pan);
        if (i === 0) tone(315, 0.18, 1.98, "noise", 0.63, -0.2, 1150);
      }
      if (i === 0) {
        this.toll(bus, t, root * (bar % 4 ? 2 : 1), bar % 4 ? 0.053 : 0.122);
        if (bar % 2 === 0) tone(460, 0.084, 1.94, "noise", 0.52, -0.4, 2400);
      }
      if (i % 8 === 0) {
        tone(f(ch[0]) * 0.5, 0.205, b * 5.7, "sine", 0.17);
        for (let j = 0; j < 4; j++)
          for (let d of [-1, 1]) {
            let hz = f(ch[j]) * (j > 0 ? 2 : 1);
            tone(
              hz * (1 + 0.003 * d),
              (0.066 + (j === 3 ? 0.036 : 0)) *
                (act === 4 ? 0.65 : act === 5 ? 0.58 : act === 6 ? 0.75 : act === 7 ? 0.64 : 1),
              b * 6,
              j === 0 ? "bow" : "voice",
              b * (0.6 + j * 0.19),
              d * (0.36 + j * 0.15),
            );
          }
      }
      let o = ostinati[k][i],
        note = tunes[k][i],
        dr = drums[k][i];
      if (o !== ".") {
        let pitch = f(ch[o]) * (bar % 2 && i === 14 ? 2 : 1);
        tone(pitch, 0.126, b * 0.94, "bow", 0.034, -0.25);
        tone(pitch * 1.005, 0.071, b * 0.72, "bow", 0.061, 0.28);
      }
      if (note !== ".") {
        let hz = f(ch[note]) * (bar % 4 === 3 ? 4 : 2);
        tone(hz, 0.099, 2.65, "sine", 0.01, 0.36);
        tone(hz * 2.004, 0.047, 1.62, "sine", 0.005, -0.32);
        tone(hz * 3.015, 0.026, 0.55, "sine", 0.003, 0.1);
      }
      if (dr !== "." || (this.heat > 0.5 && i % 2 === 0)) {
        let big = dr === "X",
          v = big ? 0.51 : dr === "T" ? 0.34 : 0.22;
        tone(big ? 155 : 205, v, big ? 0.98 : 0.52, "sine", 0.003, 0, big ? 42 : 77);
        tone(1210, v * 0.65, 0.22, "noise", 0.002, 0.08, 132);
        if (dr === "T") tone(2900, 0.33, 0.57, "noise", 0.005, -0.1, 770);
      }
      if (k && ((s % 2 === 1 && this.heat > 0.32) || k === 5))
        tone(6500, 0.064, 0.148, "noise", 0.003, i % 4 === 1 ? 0.4 : -0.4);
    }
  }
  effect(type, lane = 1) {
    const t = this.c.currentTime,
      pan = (lane - 1) * 0.62;
    const play = (hz, v, d, w = "sine", to = 0, delay = 0) =>
      this.tone(this.fx, t + delay, hz, v, d, w, 0.004, pan, to);
    if (type === "bell" || type === "win" || type === "start") {
      this.toll(this.fx, t, type === "win" ? 220 : 146.83, 0.24);
      play(118, 0.5, 1.6, "sine", 37);
    }
    if (type === "dodge") {
      play(1560, 0.09, 0.43, "noise", 320);
      play(733, 0.06, 0.55, "sine", 367);
    }
    if (type === "tick" || type === "tock") {
      play(type === "tick" ? 1174 : 1760, 0.14, 0.56);
      play(2470, 0.17, 0.13, "noise", 850);
    }
    if (type === "sun") {
      play(880, 0.12, 0.43);
      play(1320, 0.09, 0.65, "sine", 0, 0.065);
    }
    if (type === "ice") {
      play(2093, 0.084, 1.54);
      play(3139, 0.048, 1.18);
      play(5100, 0.134, 0.18, "noise", 2110);
    }
    if (type === "ink") {
      play(380, 0.146, 0.55, "voice", 174);
      play(2200, 0.119, 0.23, "noise", 340);
    }
    if (type === "mask") play(470, 0.11, 0.44, "triangle", 940);
    if (type === "leaf") play([330, 392, 493.88][lane], 0.25, 0.25, "triangle");
    if (type === "riposte") {
      play(230, 0.28, 0.45, "bow", 53);
      play(2600, 0.32, 0.41, "noise", 120, 0.035);
      play(1760, 0.11, 0.78, "sine", 880, 0.045);
    }
    if (["perfect", "hit", "bell"].includes(type)) {
      play(4700, 0.46, 0.184, "noise", 730);
      play(281, 0.31, 0.25, "sine", 64);
      const p = [659.25, 880, 987.77][lane];
      [1, 1.49, 2.03, 3.8, 5.23].forEach((h, i) =>
        play(p * h, (type === "hit" ? 0.086 : 0.152) / (1 + i * 0.7), 1.31 - i * 0.21),
      );
    } else if (type === "hold") {
      play(165, 0.21, 0.65, "triangle", 440);
      play(330, 0.12, 0.77, "sine", 660);
    } else if (type === "cut") {
      play(680, 0.29, 0.26, "noise", 4750);
    } else if (type === "tap") {
      play(365, 0.116, 0.19, "triangle", 168);
      play(2800, 0.11, 0.08, "noise");
    } else if (type === "loss" || type === "hurt") {
      play(170, 0.57, 0.79, "sine", 38);
      play(670, 0.6, 0.46, "noise", 152);
      play(91, 0.22, 0.71, "bow", 46);
      if (type === "loss") this.toll(this.fx, t + 0.21, 73.42, 0.164);
    }
  }
}
