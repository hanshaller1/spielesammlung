"use strict";

// Each loop is a recorded 24-second performance at 120 BPM. The menu and
// nine chapters share the same edit points, with silence at each cut.
const bellTracks = [
  "tower.mp3",
  "ember.mp3",
  "depths.mp3",
  "iron.mp3",
  "glass.mp3",
  "hunt.mp3",
  "bone.mp3",
  "clock.mp3",
  "veil.mp3",
  "judgement.mp3",
];
const bellKit = "schlag.wav";
// Index in the sample bank, followed by the audible length in milliseconds.
// Each recording occupies one 250 ms slot, including its trailing silence.
const strokes = {
  drum: [0, 145], tom: [1, 142], wood: [2, 98], knock: [3, 111],
  tick: [4, 58], steel: [5, 184], crack: [6, 195], coin: [7, 180],
  low: [8, 190], mid: [9, 186], high: [10, 173],
  latch: [11, 88], catch: [12, 92], click: [13, 93], switch: [14, 90],
  mute: [15, 135], glass: [16, 148],
};
const sealVoices = ["low", "mid", "high"];
const bellEffects = {
  tap: ["click", 0.26], cut: ["tick", 0.12], start: ["latch", 0.39],
  hit: ["wood", 0.24], perfect: ["steel", 0.21], bell: ["steel", 0.43],
  hold: ["mute", 0.36], ice: ["glass", 0.29], ink: ["switch", 0.24],
  tick: ["knock", 0.23], tock: ["wood", 0.25], mask: ["catch", 0.22],
  leaf: ["tick", 0.23], sun: ["knock", 0.24], riposte: ["steel", 0.23],
  dodge: ["switch", 0.21], guard: ["catch", 0.3],
  hurt: ["crack", 0.48], loss: ["crack", 0.64], win: ["steel", 0.44],
};

// Fetch the small bank during the film, before the first user gesture.
async function readSound(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Audio " + response.status);
  return response.arrayBuffer();
}
const firstBank = typeof window !== "undefined" && typeof fetch === "function" ? readSound(bellKit).catch(() => null) : null;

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
    this.load(bellKit, firstBank);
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
      const buffer = await this.c.decodeAudioData(bytes);
      this.buffers.set(file, buffer);
      // Retain the kit and at most three decoded tracks on small phones.
      if (this.buffers.size > 4) {
        const old = [...this.buffers.keys()].find((key) => key !== bellKit && key !== this.currentFile);
        this.buffers.delete(old);
      }
    })();
    this.pending.set(file, job);
    job.catch(() => console.warn("Totenglocke: Audio konnte nicht geladen werden."))
      .finally(() => this.pending.delete(file));
  }

  // A slow download may join on a future beat. Never replay a missed cue late.
  slice(file, bus, time, offset, length, volume, pan = 0, rate = 1) {
    const buffer = this.buffers.get(file);
    if (!buffer) {
      this.pending.get(file)?.then(() => {
        if (time >= this.c.currentTime && (bus === this.bus || bus === this.backing))
          this.slice(file, bus, time, offset, length, volume, pan, rate);
      }, () => {});
      return;
    }
    const source = this.c.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    const gain = this.gain(bus);
    gain.gain.value = volume;
    if (pan) {
      const stereo = this.c.createStereoPanner();
      stereo.pan.value = pan;
      stereo.connect(gain);
      source.connect(stereo);
    } else source.connect(gain);
    source.start(time, offset, length);
  }

  stroke(name, bus, time, volume, pan = 0) {
    const [slot, ms] = strokes[name];
    this.slice(bellKit, bus, time, slot / 4, ms / 1000, volume, pan);
  }

  effect(type, lane = 1) {
    const sound = bellEffects[type];
    if (sound) this.stroke(sound[0], this.fx, this.c.currentTime, sound[1], (lane - 1) * 0.42);
  }

  play(index, beat, chart = null) {
    const now = this.c.currentTime;
    for (const old of [this.bus, this.backing]) {
      if (!old) continue;
      old.gain.setTargetAtTime(0, now, 0.009);
      setTimeout(() => old.disconnect(), 200);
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
    this.load(bellKit);
    this.currentFile = bellTracks[this.track(0)];
    if (chart?.kind !== "answer") this.load(this.currentFile);
    if (chart?.foes) for (const id of chart.plan.pair) this.load(bellTracks[1 + Math.floor(id / 5)]);
    this.schedule();
  }

  track(step) {
    const d = this.chart;
    if (!d) return 0;
    if (d.kind === "mass") {
      const section = movements.findIndex((part) => step < part[2] * 16);
      return [2, 5, 3, 8, 4, 9][section] ?? 9;
    }
    const id = d.foes ? d.plan.pair[d.twinSide(step)] : d.level;
    return 1 + Math.floor(id / 5);
  }

  accompaniment(step, t) {
    const d = this.chart;
    const file = bellTracks[this.track(step)];
    if (this.currentFile !== file) {
      this.currentFile = file;
      this.load(file);
    }
    if (d?.kind === "mass" && step % 16 === 0) {
      const next = bellTracks[this.track(step + 16)];
      if (next !== file) this.load(next);
    }
    // Move the entry point by whole phrases for each guardian. Playback
    // remains in the recorded order, including across the loop boundary.
    const entry = d ? (d.level % 5) * 16 : 0;
    const offset = ((step + entry) % 96) / 4;
    const side = d?.foes && d.foes.every(Boolean) ? (d.twinSide(step) ? 0.35 : -0.35) : 0;
    const rate = Math.max(1, 0.5 / this.beat);
    const volume = !d ? 0.95 : d.kind === "mass" ? 0.78 : d.combo >= 30 ? 0.76 : 0.64;
    this.slice(file, this.backing, t, offset, 0.25, volume, side, rate);
  }

  answer(step, t) {
    if (step % 2) return;
    const frame = this.chart.answerAt(step * this.chart.beat / 2);
    if (frame.phase === "call") {
      this.stroke(sealVoices[frame.lane], this.bus, t, 0.9, (frame.lane - 1) * 0.55);
    } else if (frame.phase === "ready") {
      this.stroke("latch", this.bus, t, 0.46);
    } else {
      this.stroke(frame.phase === "reply" ? "wood" : "tick", this.bus, t, 0.36);
    }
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
      if (!d || (d.kind === "mass" && s >= 80 * 16 && s < 88 * 16)) continue;
      // The reference pulse is separate from the music. A small, bright
      // dry attack marks only playable inputs, including displaced beats.
      if (s % 2 === 0) {
        const accent = d.combo >= 20 ? 1.15 : 1;
        this.stroke(s % 8 ? "tom" : "drum", this.bus, t, (s % 8 ? 0.56 : 0.72) * accent);
        this.stroke("tick", this.bus, t, 0.25);
      }
      const n = d.notes.find((n) => !n.state && !n.phantom && Math.abs(n.time / d.beat - s / 2) < 0.2);
      if (!n) continue;
      const at = this.start + (n.time * b) / d.beat;
      const pan = (n.lane - 1) * 0.45;
      if (d.kind === "shadow") this.stroke(sealVoices[n.lane], this.backing, at, 0.54, pan);
      this.stroke(n.sun ? "coin" : "wood", this.bus, at, n.sun ? 0.19 : 0.43, pan);
    }
  }
}
