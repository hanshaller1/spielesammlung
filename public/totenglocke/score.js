"use strict";

// The music is a score, not a recording. Every note is placed on the beat of
// the current duel, so the pulse stays exact at each tempo and in slow motion.
// Drums carry the beat and one bright voice plays exactly the notes you have
// to hit: left is low, the middle is higher, right is highest.
const bellKit = "schlag.wav";
const crypt = "gruft.wav";
// Index in the effect bank, followed by the audible length in milliseconds.
// Each recording occupies one 250 ms slot, including its trailing silence.
const strokes = {
  drum: [0, 145], tom: [1, 142], wood: [2, 98], knock: [3, 111],
  tick: [4, 58], steel: [5, 184], crack: [6, 195], coin: [7, 180],
  low: [8, 190], mid: [9, 186], high: [10, 173],
  latch: [11, 88], catch: [12, 92], click: [13, 93], switch: [14, 90],
  mute: [15, 135], glass: [16, 148],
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
  streicher: [[41, 29.96, 2.46, 29.99, 32.39], [53, 32.44, 2.46, 32.47, 34.87], [65, 34.92, 2.46, 34.95, 37.35]],
  chor: [[53, 37.4, 2.46, 37.43, 39.83], [65, 39.88, 2.46, 39.91, 42.31]],
  orgel: [[45, 42.36, 2.06, 42.39, 44.39], [57, 44.44, 2.06, 44.47, 46.47]],
  bogen: [[58, 46.52, 2.06, 46.55, 48.55], [67, 48.6, 2.06, 48.63, 50.63]],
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
// Eight chords of four beats match one round of four attack patterns.
// "arp" lists chord steps for eight eighths, "fill" adds low drums between beats.
const styles = [
  { lead: "klavier", key: 50, pad: "chor", roads: ["i i VI VI iv iv V V"], arp: ["0.......", "0..2...."], fill: "........" },
  { lead: "hackbrett", key: 50, pad: "streicher", roads: ["i i VI V i VII VI V", "i VI iv V i III II V"], arp: ["0.002.0.", "0.0.0.12", "00.000.2"], fill: ".....1.1" },
  { lead: "wasser", key: 52, pad: "chor", roads: ["i i II II i VII II i", "i iv II i VI II VII i"], arp: ["0..0..0.", "0..2..1.", "0...0.2."], fill: "...1...." },
  { lead: "spieluhr", key: 55, up: 12, pad: "streicher", roads: ["i V i dim VI iv dim V", "i VI III VII iv i dim V"], arp: ["0.2.1.2.", "0.1.2.1.", "0.2.0.2."], fill: "........", clock: true },
  { lead: "glas", key: 47, up: 12, pad: "chor", roads: ["i i VI VI III VII i V", "i dim VI iv i dim II V"], arp: ["0.......", "0...2...", "0.....0."], fill: ".......1" },
  { lead: "harfe", key: 48, pad: "streicher", roads: ["i VII i VII VI VII i i", "i III VII iv i III VI V"], arp: ["0..0..0.", "0..0.02.", "0.00.00."], fill: "...1..1." },
  { lead: "cembalo", key: 49, pad: "streicher", roads: ["i V VI III iv i II V", "i iv VII III VI II V V"], arp: ["0.2.2.2.", "0.1.2.2.", "0.212.1."], fill: ".....1.." },
  { lead: "laute", key: 52, pad: "orgel", roads: ["i II i II VII II i i", "i i II VII i iv II i"], arp: ["0.00..0.", "0..00.0.", "0.0.00.1"], fill: "...1.1.." },
  { lead: "klavier", key: 53, up: 12, pad: "chor", roads: ["i i dim dim iv iv V V", "i VI dim V i III II V"], arp: ["0...1...", "0...2.1.", "0.0...0."], fill: "........", clock: true },
  { lead: "turmspiel", key: 48, up: 12, pad: "orgel", roads: ["i VI iv V i VI II V", "i VII VI V iv III II V"], arp: ["0.000.00", "0.0.0202", "00.00.02"], fill: ".1...1.1" },
];
// Each chapter's five guardians have their own key and their own figure.
const keyShift = [0, 2, -1, 3, 1];
const massStyles = [2, 6, 1, 8, 4, 9];
const titleTune = [0, null, null, 1, 2, null, 1, null, 0, null, null, null, 1, null, null, null];

// Fetch both banks during the film, before the first user gesture.
async function readSound(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Audio " + response.status);
  return response.arrayBuffer();
}
const canFetch = typeof window !== "undefined" && typeof fetch === "function";
const firstBanks = canFetch ? [bellKit, crypt].map((file) => readSound(file).catch(() => null)) : [];

class Cathedral {
  constructor() {
    const c = (this.c = new AudioContext({ latencyHint: "interactive" }));
    const limiter = c.createDynamicsCompressor();
    limiter.threshold.value = -6;
    limiter.knee.value = 4;
    limiter.ratio.value = 8;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.06;
    limiter.connect(c.destination);
    this.direct = this.gain(limiter);
    this.music = this.gain(limiter);
    this.fx = this.gain(limiter);
    this.shade = c.createBiquadFilter();
    this.shade.connect(this.music);
    this.buffers = new Map();
    this.pending = new Map();
    this.index = -1;
    this.load(bellKit, firstBanks[0]);
    this.load(crypt, firstBanks[1]);
    this.timer = setInterval(() => this.schedule(), 24);
  }

  gain(to) {
    const g = this.c.createGain();
    g.connect(to);
    return g;
  }

  volume(m, f, backing = 0.6) {
    this.direct.gain.setTargetAtTime(m, this.c.currentTime, 0.025);
    this.music.gain.setTargetAtTime(m * backing, this.c.currentTime, 0.025);
    this.fx.gain.setTargetAtTime(f, this.c.currentTime, 0.025);
  }

  load(file, preload) {
    if (this.buffers.has(file) || this.pending.has(file)) return;
    const job = (async () => {
      const bytes = (await preload) || (await readSound(file));
      this.buffers.set(file, await this.c.decodeAudioData(bytes));
    })();
    this.pending.set(file, job);
    job.catch(() => console.warn("Totenglocke: Audio konnte nicht geladen werden."))
      .finally(() => this.pending.delete(file));
  }

  // A slow download may join on a future beat. Never replay a missed cue late.
  sample(file, bus, time, clip) {
    const buffer = this.buffers.get(file);
    if (!buffer) {
      this.pending.get(file)?.then(() => {
        if (time >= this.c.currentTime && (bus === this.bus || bus === this.backing))
          this.sample(file, bus, time, clip);
      }, () => {});
      return;
    }
    const { offset, length, volume, pan = 0, rate = 1, loop, attack = 0, release = 0 } = clip;
    const source = this.c.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    const gain = this.gain(bus);
    if (attack) {
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(volume, time + attack);
    } else gain.gain.setValueAtTime(volume, time);
    if (pan) {
      const stereo = this.c.createStereoPanner();
      stereo.pan.value = pan;
      stereo.connect(gain);
      source.connect(stereo);
    } else source.connect(gain);
    if (release) gain.gain.setTargetAtTime(0, time + length, release / 4);
    if (loop) {
      source.loop = true;
      [source.loopStart, source.loopEnd] = loop;
      source.start(time, offset);
      source.stop(time + length + release * 1.5);
    } else {
      source.start(time, offset, clip.span);
      if (release) source.stop(time + length + release * 1.5);
    }
    source.onended = () => gain.disconnect();
  }

  // Length in real seconds. Without one, a struck voice rings out by itself.
  note(name, bus, time, midi, volume, pan = 0, length = 0, attack = 0, release = 0) {
    const zones = instruments[name];
    const zone = zones.reduce((a, b) => (Math.abs(b[0] - midi) < Math.abs(a[0] - midi) ? b : a));
    const rate = midi ? 2 ** ((midi - zone[0]) / 12) : 1;
    const loop = zone.length > 3 ? [zone[3], zone[4]] : null;
    this.sample(crypt, bus, time, {
      name, midi, volume, pan, rate, loop, attack,
      offset: loop ? loop[0] : zone[1],
      span: zone[2],
      length: length || zone[2] / rate,
      release: length ? release || 0.08 : 0,
    });
  }

  stroke(name, bus, time, volume, pan = 0) {
    const [slot, ms] = strokes[name];
    this.sample(bellKit, bus, time, { name, volume, pan, offset: slot / 4, span: ms / 1000, length: ms / 1000 });
  }

  effect(type, lane = 1) {
    const sound = bellEffects[type];
    if (sound) this.stroke(sound[0], this.fx, this.c.currentTime, sound[1], (lane - 1) * 0.42);
  }

  // Fixed call-and-response pitches: root, fifth and octave cannot be confused.
  voice(lane, bus, time, volume) {
    this.note("turmspiel", bus, time, 57 + [0, 7, 12][lane], volume, (lane - 1) * 0.55);
  }

  // The seal's note in the current chord.
  lead(lane, bus, time, volume, beat, extra = 0) {
    const s = this.style(beat);
    this.note(s.lead, bus, time, s.root + 12 + (s.up || 0) + s.chord[1][lane] + extra, volume, (lane - 1) * 0.4);
  }

  play(index, beat, chart = null) {
    const now = this.c.currentTime;
    for (const old of [this.bus, this.backing]) {
      if (!old) continue;
      old.gain.setTargetAtTime(0, now, 0.03);
      setTimeout(() => old.disconnect(), 300);
    }
    this.bus = this.gain(this.direct);
    this.backing = this.gain(this.shade);
    this.shade.frequency.cancelScheduledValues(now);
    this.shade.frequency.setValueAtTime(Math.min(18000, this.c.sampleRate / 2), now);
    this.chart = chart;
    this.index = index;
    this.start = now + 0.09;
    this.beat = beat;
    this.step = 0;
    this.sung = new Set();
    this.load(bellKit);
    this.load(crypt);
    this.schedule();
  }

  // Style, key and chord at a beat. The first four beats are the count-in.
  style(beat) {
    const d = this.chart;
    let id = d ? 1 + Math.floor(d.level / 5) : 0,
      variant = d ? d.level % 5 : 0,
      root = null;
    if (d?.kind === "mass") {
      const part = movements.findIndex((m) => beat < m[2] * 8);
      id = massStyles[part] ?? 9;
      variant = Math.max(0, part) % 3;
      root = 50;
    } else if (d?.foes) {
      const guardian = d.plan.pair[d.twinSide(Math.floor(beat * 2 + 1e-6))];
      id = 1 + Math.floor(guardian / 5);
      variant = guardian % 5;
      // Both guardians fight in the same key.
      root = styles[1 + Math.floor(d.plan.pair[0] / 5)].key;
    }
    const s = styles[id],
      road = s.roads[variant % s.roads.length].split(" ");
    const bar = Math.floor((beat - 4 + 1e-6) / 4);
    return {
      ...s,
      variant,
      root: root ?? s.key + (d ? keyShift[variant] : 0),
      chord: harmony[bar < 0 ? "i" : road[bar % road.length]],
    };
  }

  // Low strings, bass, chords and the great bell. All of it may be turned down.
  accompaniment(step, t) {
    const d = this.chart,
      b = this.beat,
      beat = step / 2,
      s = this.style(beat),
      [bass, , chord] = s.chord,
      out = this.backing;
    const side = d?.foes?.every(Boolean) ? (d.twinSide(step) ? 0.35 : -0.35) : 0;
    const i = step % 8;
    if (i === 0) {
      const long = b * 4 * 0.97;
      const low = d ? 0 : -12;
      chord.forEach((n, j) =>
        this.note(s.pad, out, t, s.root + n + (j ? 0 : low), (d ? 0.27 : 0.46) - j * 0.035, side || (j - 1) * 0.4, long, 0.16, 0.7),
      );
      // The death bell tolls over every second bar.
      if (step % 16 === 8 || (!d && step % 16 === 0)) this.note("glocke", out, t, s.root + (bass > 0 ? bass - 12 : bass), d ? 0.52 : 0.8, side);
      if (d && step % 64 === 8) this.note("gong", out, t, s.root - 12, 0.5);
    }
    if (!d) {
      const n = titleTune[step % 16];
      if (n != null) this.note("klavier", out, t, s.root + 12 + s.chord[1][n], 0.6, (n - 1) * 0.3);
      if (i === 0 || i === 1) this.note("pauke", out, t, 0, i ? 0.32 : 0.5);
      return;
    }
    if (i === 0 || i === 6 || (i === 4 && s.variant > 1)) this.note("bass", out, t, s.root - 12 + bass, i ? 0.55 : 0.72, 0, b * 0.9);
    const figure = s.arp[s.variant % s.arp.length][i];
    if (figure !== ".") {
      const tones = [bass, bass + 12, bass + 7];
      this.note("cello", out, t, s.root - 12 + tones[+figure], i ? 0.5 : 0.62, side || -0.2);
    }
    if (s.fill[i] !== "." && beat >= 4) this.note("trommel", out, t, 0, 0.27 + 0.03 * s.variant, 0.25);
    if (s.clock && i % 2) this.note("knochen", out, t, 0, 0.2, i % 4 === 1 ? -0.5 : 0.5);
    // Fever: from thirty hits on, a choir joins above the orchestra.
    if (d.combo >= 30 && i === 0)
      for (const n of [chord[1], chord[2]]) this.note("chor", out, t, s.root + 12 + n, 0.16, n % 2 ? 0.5 : -0.5, b * 3.8, 0.12, 0.6);
  }

  // Heavy one, chain on two and four, a lighter drum on three. This pattern is
  // identical in every fight and never drops out, so it can be counted blind.
  pulse(step, t) {
    const accent = this.chart.combo >= 20 ? 1.15 : 1,
      i = step % 8;
    if (step % 2) return this.note("sand", this.bus, t, 0, 0.13);
    if (i === 0) this.note("pauke", this.bus, t, 0, 0.8 * accent);
    else if (i === 4) this.note("pauke", this.bus, t, 0, 0.56 * accent);
    else this.note("kette", this.bus, t, 0, 0.36 * accent);
    this.note("knochen", this.bus, t, 0, i === 0 ? 0.42 : 0.27);
  }

  // One playable note: its pitch names the seal, its length the hold.
  cue(n, at, beat) {
    const d = this.chart,
      ratio = this.beat / d.beat;
    if (d.kind === "mass") return this.lead(n.lane, this.bus, at, 0.52, beat);
    if (n.sun) return this.lead(n.lane, this.bus, at, 0.24, beat, 12);
    this.lead(n.lane, this.bus, at, n.gold ? 0.78 : 0.66, beat);
    if (n.gold) this.lead(n.lane, this.bus, at, 0.26, beat, 12);
    if (d.kind === "shadow") this.lead(n.lane, this.backing, at, 0.4, beat, -12);
    if (n.hold) {
      const s = this.style(beat),
        length = (n.end - n.time) * ratio;
      this.note("bogen", this.bus, at, s.root + 12 + s.chord[1][n.lane], 0.3, (n.lane - 1) * 0.4, length, 0.02, 0.05);
      // Frost has to be released on the beat, so its end is audible too.
      if (n.ice) this.stroke("glass", this.bus, at + length, 0.34, (n.lane - 1) * 0.4);
    }
  }

  answer(step, t) {
    if (step % 2) return;
    const frame = this.chart.answerAt(step * this.chart.beat / 2);
    this.note("knochen", this.bus, t, 0, 0.4);
    if (frame.phase === "call") this.voice(frame.lane, this.bus, t, 0.85);
    else if (frame.phase === "ready") this.note("kette", this.bus, t, 0, 0.5);
    else if (frame.phase === "reply") this.note("pauke", this.bus, t, 0, 0.6);
  }

  schedule() {
    if (this.locked || this.index < 0 || this.c.state === "suspended" || this.chart?.done) return;
    const now = this.c.currentTime, b = this.beat, d = this.chart;
    this.step = Math.max(this.step, Math.ceil(((now - this.start - 0.04) * 2) / b));
    while (this.start + this.step * b * 0.5 < now + 0.17) {
      const s = this.step++, t = this.start + s * b * 0.5;
      if (d?.kind === "answer") {
        this.answer(s, t);
        continue;
      }
      this.accompaniment(s, t);
      // The mass holds its breath for eight bars. Four beats count you back in.
      if (!d || (d.kind === "mass" && s >= 80 * 16 && s < 88 * 16 - 8)) continue;
      this.pulse(s, t);
      for (const n of d.notes) {
        if (n.time / d.beat > s / 2 + 0.2) break;
        if (n.state || n.phantom || this.sung.has(n) || n.time / d.beat < s / 2 - 0.2) continue;
        this.sung.add(n);
        this.cue(n, this.start + (n.time * b) / d.beat, s / 2);
      }
    }
  }
}
