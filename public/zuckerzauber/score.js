"use strict";

// The music is a score. Every note sits on the beat of the current recipe, so
// the pulse stays exact at each tempo and in slow motion. Drums and claps carry
// the beat, one bright voice plays exactly the notes children have to hit:
// left is low, the middle is higher, right is highest.
const bakery = "backstube.wav";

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
  akkordeon: [[57, 20.63, 1.66, 20.66, 22.26], [67, 22.31, 1.66, 22.34, 23.94]],
  miau: [[64, 23.99, 1.86, 24.02, 25.82], [74, 25.87, 1.86, 25.9, 27.7]],
  floete: [[70, 27.75, 1.66, 27.78, 29.38], [79, 29.43, 1.66, 29.46, 31.06]],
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
// Eight chords of four beats match one round of four patterns. "strum" lists
// the ukulele's eighths (x for a chord, digits for single strings), "pots" adds
// small drums between the beats. All roads are in major and lead back home.
const styles = [
  { lead: "spieluhr", key: 60, up: 12, roads: ["C A F G C A F G"], strum: ["0.x.2.x."], pots: "........" },
  { lead: "glockenspiel", key: 60, up: 12, roads: ["C C F C F C G C", "C G C F C A G C"], strum: ["..x...x.", ".xx..xx.", "0.x.2.x."], pots: "......1." },
  { lead: "marimba", key: 65, up: 0, roads: ["C F C G C F G C", "C A D G C F G C"], strum: ["0.2.1.2.", "0.21.21.", "..x..xx."], pots: "...1..1." },
  { lead: "xylofon", key: 58, up: 12, roads: ["C G A E F C D G", "C C D G E A D G"], strum: ["..x...x.", "0.x.1.x.", "..xx..x."], pots: ".....1.1" },
  { lead: "spieluhr", key: 62, up: 12, roads: ["C E F G A E F G", "C A E F C A D G"], strum: ["0.1.2.1.", "0.2.1.2.", "0.12.12."], pots: "........" },
  { lead: "panfloete", key: 67, up: 0, roads: ["C F G C A F G C", "C D F C A D G C"], strum: ["..xx..x.", "0.x..xx.", "..x..x.x"], pots: "...1...1" },
  { lead: "drehorgel", key: 65, up: 0, roads: ["C C G G G G C C", "C F C G A D G C"], strum: ["..x...x.", "..x..xx.", ".xx...x."], pots: "......11" },
  { lead: "kalimba", key: 64, up: 0, roads: ["C D F C C D G C", "C F A G C F G G"], strum: ["0.12.1.2", "0..1.2.1", "0.2..12."], pots: "...1.1.." },
  { lead: "toypiano", key: 60, up: 12, roads: ["C E A F C E D G", "C F D G E A D G"], strum: ["..x...x.", "0.1.2.x.", "0.x.2.1."], pots: ".......1" },
  { lead: "steeldrum", key: 67, up: 0, roads: ["C G A F C G F G", "C A F G E F D G"], strum: ["..xx.xx.", ".x.x.xx.", "..x.xxx."], pots: "...1..11" },
];
// The five recipes of a world differ in key, road and strumming.
const keyShift = [0, 2, -1, 3, 1];
const concertStyles = [4, 5, 2, 8, 7, 9];
const menuBeat = 0.6;
// One eighth-note per entry, in semitones above the key.
const menuTune = [
  "0 . 4 . 7 . 4 .", "9 . 7 . 4 . . .", "5 . 9 . 12 . 9 .", "7 . . . 2 4 5 .",
  "4 . 7 . 12 . 7 .", "9 . 12 . 9 . 4 .", "5 4 5 . 9 . 5 .", "7 . 5 . 2 . . .",
].join(" ").split(" ");

// Fetch the bank during the film, before the first user gesture.
async function readSound(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Audio " + response.status);
  return response.arrayBuffer();
}
const canFetch = typeof window !== "undefined" && typeof fetch === "function";
const firstBank = canFetch ? readSound(bakery).catch(() => null) : null;

class Orchestra {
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
    this.load(bakery, firstBank);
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
    job.catch(() => console.warn("Zuckerzauber: Audio konnte nicht geladen werden."))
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
    this.sample(bakery, bus, time, {
      name, midi, volume, pan, rate, loop, attack,
      offset: loop ? loop[0] : zone[1],
      span: zone[2],
      length: length || zone[2] / rate,
      release: length ? release || 0.08 : 0,
    });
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
        this.note("glockenspiel", this.fx, t + delay, s.key + 24 + s.chord[1][l] + extra, volume, (l - 1) * 0.4);
      };
    const run = (count, volume) => {
      const s = this.style(0);
      [0, 4, 7, 12, 16, 19].slice(0, count).forEach((n, i) =>
        this.note("glockenspiel", this.fx, t + i * 0.085, s.key + 12 + n, volume));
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

  // Fixed call-and-response pitches: root, fifth and octave cannot be confused.
  voice(lane, bus, time, volume) {
    this.note("marimba", bus, time, 67 + [0, 7, 12][lane], volume, (lane - 1) * 0.5);
  }

  // The lane's note in the current chord.
  lead(lane, bus, time, volume, beat, extra = 0) {
    const s = this.style(beat);
    this.note(s.lead, bus, time, s.key + s.up + s.chord[1][lane] + extra, volume, (lane - 1) * 0.35);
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
    this.load(bakery);
    this.schedule();
  }

  // Style, key and chord at a beat. The first four beats are the count-in.
  style(beat) {
    const d = this.chart;
    let id = d ? 1 + Math.floor(d.level / 5) : 0,
      variant = d ? d.level % 5 : 0,
      key = null;
    if (d?.kind === "mass") {
      const part = movements.findIndex((m) => beat < m[2] * 8);
      id = concertStyles[part] ?? 9;
      variant = Math.max(0, part) % 3;
      // One key for the whole concert, in each instrument's own register.
      key = styles[id].up ? 60 : 72;
    } else if (d?.foes) {
      const recipe = d.plan.pair[d.twinSide(Math.floor(beat * 2 + 1e-6))];
      id = 1 + Math.floor(recipe / 5);
      variant = recipe % 5;
      // Both recipes share one key, each in its instrument's own register.
      const shift = (styles[1 + Math.floor(d.plan.pair[0] / 5)].key - styles[id].key + 120) % 12;
      key = styles[id].key + (shift > 6 ? shift - 12 : shift);
    }
    const s = styles[id],
      road = s.roads[variant % s.roads.length].split(" ");
    const bar = Math.floor((beat - (d ? 4 : 0) + 1e-6) / 4);
    return {
      ...s,
      variant,
      key: key ?? s.key + (d ? keyShift[variant] : 0),
      chord: harmony[bar < 0 ? "C" : road[bar % road.length]],
    };
  }

  // Hopping bass, ukulele, accordion and small drums.
  accompaniment(step, t) {
    const d = this.chart,
      b = this.beat,
      beat = step / 2,
      s = this.style(beat),
      [bass, , chord] = s.chord,
      out = this.backing,
      i = step % 8;
    // Bass and strings share one register in every key.
    const home = 60 + ((s.key % 12) + 12) % 12 - (s.key % 12 > 7 ? 12 : 0);
    const side = d?.foes?.every(Boolean) ? (d.twinSide(step) ? 0.35 : -0.35) : 0;
    if (i % 4 === 0) this.note("bass", out, t, home - 24 + bass + (i ? (bass > 0 ? -5 : 7) : 0), i ? 0.62 : 0.8);
    const strum = s.strum[s.variant % s.strum.length][i];
    if (strum === "x")
      chord.forEach((n, j) => this.note("ukulele", out, t + j * 0.006, home + n, 0.32, side || 0.3));
    else if (strum !== ".") this.note("ukulele", out, t, home + chord[+strum], 0.5, side || 0.3);
    if (i === 0)
      chord.forEach((n, j) => this.note("akkordeon", out, t, home + n, 0.13, side || (j - 1) * 0.4, b * 3.7, 0.04, 0.3));
    if (!d) {
      const n = menuTune[step % 64];
      if (n !== ".") this.note(s.lead, out, t, s.key + s.up + Number(n), 0.62);
      if (i % 2 === 0) this.note(i % 4 ? "klatsch" : "bumm", out, t, 0, i % 4 ? 0.16 : 0.45);
      else this.note("schelle", out, t, 0, 0.09);
      return;
    }
    if (beat < 4) return;
    if (s.pots[i] !== ".") this.note("topf", out, t, 0, 0.3, -0.3);
    if (step % 32 === 8) this.note("triangel", out, t, 96, 0.22, 0.4);
    // Sugar rush: pots from twenty hits on, a cat choir from thirty.
    if (d.combo >= 20 && [3, 6, 7].includes(i)) this.note("topf", out, t, 0, 0.34, 0.35);
    if (d.combo >= 30 && i === 0)
      for (const n of [chord[1], chord[2]]) this.note("miau", out, t, home + 12 + n, 0.16, n % 2 ? 0.5 : -0.5, b * 3.6, 0.08, 0.4);
  }

  // Boom on one and three, clap on two and four, a wood block on every beat.
  // This pattern is identical in every recipe and never drops out.
  pulse(step, t) {
    const i = step % 8;
    if (step % 2) return this.note("schelle", this.bus, t, 0, 0.12);
    if (i % 4 === 0) this.note("bumm", this.bus, t, 0, i ? 0.66 : 0.85);
    else this.note("klatsch", this.bus, t, 0, 0.46);
    this.note("holz", this.bus, t, 0, step < 8 ? 0.6 : i ? 0.26 : 0.4);
  }

  // One playable note: its pitch names the lane, its length the hold.
  cue(n, at, beat) {
    const d = this.chart;
    if (d.kind === "mass") return this.lead(n.lane, this.bus, at, 0.5, beat);
    if (n.sun) {
      this.lead(n.lane, this.bus, at, 0.3, beat);
      return this.note("triangel", this.bus, at, 96, 0.12, (n.lane - 1) * 0.35);
    }
    this.lead(n.lane, this.bus, at, n.gold ? 0.78 : 0.68, beat);
    if (n.gold) this.lead(n.lane, this.bus, at, 0.24, beat, 12);
    const s = this.style(beat),
      tone = s.key + s.up + s.chord[1][n.lane];
    if (d.kind === "shadow") this.note("miau", this.backing, at, tone, 0.34, (n.lane - 1) * 0.5, this.beat * 0.8, 0.02, 0.1);
    if (n.hold) {
      const length = ((n.end - n.time) * this.beat) / d.beat;
      this.note("floete", this.bus, at, tone, 0.3, (n.lane - 1) * 0.35, length, 0.02, 0.05);
      // A crystal has to be released on the beat, so its end is audible too.
      if (n.ice) this.note("triangel", this.bus, at + length, 96, 0.34, (n.lane - 1) * 0.35);
    }
  }

  answer(step, t) {
    if (step % 2) return;
    const frame = this.chart.answerAt(step * this.chart.beat / 2);
    this.note("holz", this.bus, t, 0, 0.4);
    if (frame.phase === "call") this.voice(frame.lane, this.bus, t, 0.85);
    else if (frame.phase === "ready") this.note("klatsch", this.bus, t, 0, 0.6);
    else if (frame.phase === "reply") this.note("bumm", this.bus, t, 0, 0.6);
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
      // The concert pauses for eight bars. Four beats count you back in.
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
