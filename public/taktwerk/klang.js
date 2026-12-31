"use strict";
// Taktwerk: the sound engine. Music is a score, not a recording: every note is
// placed on the beat of the current bout, so the pulse stays exact at each tempo
// and in slow motion. A game brings its instruments, its styles and three
// methods: accompaniment, effect and the small hooks marked below.
async function readSound(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Audio " + response.status);
  return response.arrayBuffer();
}
// Fetch the banks during the film, before the first user gesture.
const soundBytes = new Map();
function fetchBanks(files) {
  if (typeof window === "undefined" || typeof fetch !== "function") return;
  for (const file of files) soundBytes.set(file, readSound(file).catch(() => null));
}

// Eight chords make one round. Nine openings and nine answers combine to 81
// different roads: five for each of the nine worlds, four for each game mode.
function roadOf(songbook, row, column) {
  return songbook.openings[(row + column) % 9] + " " + songbook.answers[(2 * row + column) % 9];
}
// Writes a melody of 64 eighths over a road. Bars that share a letter in the
// form share rhythm and contour, which makes the tune easy to recognise.
function melody(seed, chords, rhythms) {
  const rng = randomSource(seed * 7919 + 13);
  rng();
  const parts = Array.from({ length: 4 }, () => ({
    rhythm: rhythms[Math.floor(rng() * rhythms.length)],
    contour: Array.from({ length: 8 }, () => Math.floor(rng() * 4)),
  }));
  const line = Array(64).fill(null);
  [0, 1, 0, 2, 0, 1, 3, 2].forEach((part, bar) => {
    const [, seals] = chords[bar],
      tones = [...seals, seals[0] + 12];
    let i = 0;
    for (let step = 0; step < 8; step++)
      if (parts[part].rhythm[step] === "x") line[bar * 8 + step] = tones[parts[part].contour[i++]];
  });
  line[0] = chords[0][1][0];
  return line;
}

class Klangwerk {
  constructor(game) {
    Object.assign(this, game);
    const c = (this.c = new AudioContext({ latencyHint: "interactive" }));
    const limiter = c.createDynamicsCompressor();
    limiter.threshold.value = -6;
    limiter.knee.value = 4;
    limiter.ratio.value = 8;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.06;
    limiter.connect(c.destination);
    // The pulse and the notes to play stay audible when the backing is off.
    this.direct = this.gain(limiter);
    this.music = this.gain(limiter);
    this.fx = this.gain(limiter);
    this.shade = c.createBiquadFilter();
    this.shade.connect(this.music);
    this.buffers = new Map();
    this.pending = new Map();
    this.index = -1;
    this.loadAll();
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

  loadAll() {
    for (const file of this.banks) this.load(file);
  }

  load(file) {
    if (this.buffers.has(file) || this.pending.has(file)) return;
    const job = (async () => {
      const early = await soundBytes.get(file);
      soundBytes.delete(file);
      this.buffers.set(file, await this.c.decodeAudioData(early || (await readSound(file))));
    })();
    this.pending.set(file, job);
    job
      .catch(() => console.warn("Audio konnte nicht geladen werden."))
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
    const zones = this.instruments[name];
    const zone = zones.reduce((a, b) => (Math.abs(b[0] - midi) < Math.abs(a[0] - midi) ? b : a));
    const rate = midi ? 2 ** ((midi - zone[0]) / 12) : 1;
    const loop = zone.length > 3 ? [zone[3], zone[4]] : null;
    this.sample(this.bank, bus, time, {
      name, midi, volume, pan, rate, loop, attack,
      offset: loop ? loop[0] : zone[1],
      span: zone[2],
      length: length || zone[2] / rate,
      release: length ? release || 0.08 : 0,
    });
  }

  // Menus have their own songs: the title, the modes and one for each world.
  enter(scene) {
    if (this.index === 0 && this.scene === scene) return;
    this.scene = scene;
    this.play(0, this.scenes[scene]?.beat || this.menuBeat);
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
    this.loadAll();
    this.schedule();
  }

  // Which song plays at a beat: worlds and modes differ in instrument, key,
  // harmony and counter-melody. The first four beats are the count-in.
  style(beat) {
    const d = this.chart;
    let style, row, variant = 0, key = null;
    if (!d) {
      const world = /^welt(\d)$/.exec(this.scene || "");
      row = world ? +world[1] : 0;
      style = world ? this.worlds[row] : this.scenes[this.scene] || this.scenes.titel;
      variant = world ? 0 : style.column ?? 5;
      row = style.row ?? row;
    } else if (d.kind === "mass") {
      row = Math.max(0, movements.findIndex((m) => beat < m[2] * 8));
      style = this.worlds[this.concert[row]];
      variant = 6;
      key = this.concertKey(style);
    } else if (d.foes) {
      const side = d.twinSide(Math.floor(beat * 2 + 1e-6)),
        voice = this.worlds[Math.floor(d.plan.pair[side] / 5)];
      // Each guardian keeps its instrument, both share the song of the pair.
      row = Math.floor(d.plan.pair[0] / 5);
      style = { ...this.modes.twins, lead: voice.lead, up: voice.up };
      variant = 7;
      key = this.sharedKey(style.key, voice);
    } else if (this.modes[d.kind]) {
      style = this.modes[d.kind];
      row = style.row;
      variant = 5 + (d.level % 4);
      key = style.fixed ? style.key : style.key + this.keyShift[d.level % 5];
    } else {
      row = Math.floor(d.level / 5);
      style = this.worlds[row];
      variant = d.level % 5;
      key = style.key + this.keyShift[variant];
    }
    // The mode is part of the seed: two modes may share a road, never a melody.
    const mode = d?.kind || (d ? "" : this.scene || "titel"),
      number = row * 9 + variant + 81 * [...mode].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) % 9973, 0),
      id = mode + number;
    this.songs ??= new Map();
    if (!this.songs.has(id)) {
      const chords = (style.road || roadOf(this.songbook, row, variant)).split(" ").map((c) => this.harmony[c]);
      this.songs.set(id, {
        chords,
        counter: melody(number + 1, chords, ["x...x...", "x.......", "x.....x.", "x...x.x."]),
        tune: melody(number + 101, chords, ["x.x.x...", "x...x.x.", "x.xxx...", "x...x...", "x.x...x."]),
      });
    }
    const song = this.songs.get(id),
      bar = Math.floor((beat - (d ? 4 : 0) + 1e-6) / 4);
    return {
      ...style,
      ...song,
      id,
      variant,
      key: key ?? style.key,
      chord: bar < 0 ? song.chords[0] : song.chords[bar % 8],
    };
  }

  // A second, long-breathed melody below the notes to play. It identifies the
  // song without ever being mistaken for a cue.
  counterMelody(s, step, t, name, base, volume, pan = 0) {
    const at = (step - 8 + 64) % 64,
      tone = s.counter[at];
    if (step < 8 || tone == null) return;
    let length = 1;
    while (length < 8 && s.counter[(at + length) % 64] == null) length++;
    this.note(name, this.backing, t, base + tone, volume, pan, length * this.beat * 0.48, 0.09, 0.3);
  }

  // Fixed call-and-response pitches: root, fifth and octave cannot be confused.
  voice(lane, bus, time, volume) {
    const [name, midi] = this.caller;
    this.note(name, bus, time, midi + [0, 7, 12][lane], volume, (lane - 1) * 0.55);
  }

  leadPitch(s, lane) {
    return s.key + this.leadShift + (s.up || 0) + s.chord[1][lane];
  }

  // The lane's note in the current chord.
  lead(lane, bus, time, volume, beat, extra = 0) {
    const s = this.style(beat);
    this.note(s.lead, bus, time, this.leadPitch(s, lane) + extra, volume, (lane - 1) * 0.4);
  }

  // Heavy one, clap on two and four, a lighter drum on three. This pattern is
  // identical in every bout and never drops out, so it can be counted blind.
  pulse(step, t) {
    const { low, clap, click, air, accent = 1 } = this.drums,
      // The breather of the concert keeps the beat, only much softer.
      calm = this.chart.kind === "mass" && step >= 80 * 16 && step < 88 * 16 - 8,
      push = calm ? 0.45 : this.chart.combo >= 20 ? accent : 1,
      i = step % 8;
    if (step % 2) return this.note(air[0], this.bus, t, 0, air[1]);
    if (i % 4 === 0) this.note(low[0], this.bus, t, 0, low[i ? 2 : 1] * push);
    else this.note(clap[0], this.bus, t, 0, clap[1] * push);
    this.note(click[0], this.bus, t, 0, step < 8 ? click[3] : click[i ? 2 : 1]);
  }

  // One playable note: its pitch names the lane, its length the hold.
  cue(n, at, beat) {
    const d = this.chart;
    if (d.kind === "mass") return this.lead(n.lane, this.bus, at, 0.52, beat);
    if (n.sun) return this.sunCue(n.lane, at, beat);
    this.lead(n.lane, this.bus, at, n.gold ? 0.78 : 0.67, beat);
    if (n.gold) this.lead(n.lane, this.bus, at, 0.25, beat, 12);
    const s = this.style(beat),
      tone = this.leadPitch(s, n.lane);
    if (d.kind === "shadow") this.shadowCue(s, n.lane, at, tone);
    if (n.hold) {
      const length = ((n.end - n.time) * this.beat) / d.beat;
      this.note(this.held, this.bus, at, tone, 0.3, (n.lane - 1) * 0.4, length, 0.02, 0.05);
      // Frost has to be released on the beat, so its end is audible too.
      if (n.ice) this.thawCue(n.lane, at + length);
    }
  }

  answer(step, t) {
    this.accompaniment(step, t);
    if (step % 2) return;
    const frame = this.chart.answerAt((step * this.chart.beat) / 2),
      { low, clap, click } = this.drums;
    this.note(click[0], this.bus, t, 0, 0.4);
    if (frame.phase === "call") this.voice(frame.lane, this.bus, t, 0.85);
    else if (frame.phase === "ready") this.note(clap[0], this.bus, t, 0, 0.55);
    else if (frame.phase === "reply") this.note(low[0], this.bus, t, 0, 0.6);
  }

  schedule() {
    if (this.locked || this.index < 0 || this.c.state === "suspended" || this.chart?.done) return;
    const now = this.c.currentTime,
      b = this.beat,
      d = this.chart;
    this.step = Math.max(this.step, Math.ceil(((now - this.start - 0.04) * 2) / b));
    while (this.start + this.step * b * 0.5 < now + 0.17) {
      const s = this.step++,
        t = this.start + s * b * 0.5;
      if (d?.kind === "answer") {
        this.answer(s, t);
        continue;
      }
      this.accompaniment(s, t);
      if (!d) continue;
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
