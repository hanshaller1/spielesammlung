"use strict";
// Taktwerk: the shared core of Totenglocke and Zuckerzauber. This file holds one
// duel: patterns, input windows, damage. The game supplies the "keepers".
class Duel {
  constructor(level, mode, items, callback, lesson = null) {
    this.level = level;
    this.mode = mode;
    this.items = items;
    this.emit = callback;
    this.lesson = lesson;
    const boss = lesson
      ? {
          ...keepers[level],
          name: lesson.title,
          life: 8,
          bpm: 84,
          bars: [lesson.bar],
          cross: false,
          tip: lesson.hint,
        }
      : keepers[level];
    this.boss = boss;
    this.beat = 60 / (boss.bpm * [0.84, 1, 1.12][mode]);
    this.max = [9, 6, 4][mode] + (items.includes(0) ? 2 : 0);
    this.hp = this.max;
    this.enemy = boss.life;
    this.notes = [];
    this.combo = this.best = this.hits = this.perfect = this.charge = this.score = this.failed = 0;
    this.guard = items.includes(5);
    this.suns = 0;
    this.phases = lesson || boss.bars.length === 4 ? 1 : boss.bars.length / 3;
    this.phase = 0;
    this.phaseBars = 0;
    this.cap = items.includes(3) ? 3 : 5;
    this.window = [0.245, 0.19, 0.143][mode] + (items.includes(1) ? 0.035 : 0);
    this.lead = Math.min(1.65, this.beat * 2.35);
    this.done = false;
    this.bars = 0;
    this.held = new Map();
    this.next();
  }
  next() {
    // Queue phase changes only between complete musical phrases.
    const phase = Math.min(this.phases - 1, Math.floor((1 - this.enemy / this.boss.life) * this.phases));
    if (phase !== this.phase) {
      this.phase = phase;
      this.phaseBars = 0;
      this.emit("phase");
    }
    const s = this.lesson
      ? this.lesson.bar
      : this.boss.bars[this.phases === 1 ? this.bars % 4 : 3 * phase + (this.phaseBars++ % 3)];
    for (let i = 0; i < s.length; i++) {
      let c = s[i];
      if (c === "-") continue;
      let lane = "012abcABCxyzLMRdefuvwijkpqrGHI".indexOf(c) % 3;
      if (this.bars % 8 >= 4) lane = 2 - lane;
      let time = (4 + this.bars * 8 + i * 0.5) * this.beat;
      const ice = /[def]/.test(c),
        run = /[uvw]/.test(c),
        mask = /[ijk]/.test(c),
        sun = /[pqr]/.test(c),
        ink = /[GHI]/.test(c);
      const hold = ice || /[abc]/.test(c),
        gold = /[ABC]/.test(c);
      const phantom = /[xyz]/.test(c),
        echo = /[LMR]/.test(c);
      const note = {
        lane,
        time,
        hold,
        gold,
        phantom,
        ice,
        run: run ? 1 : 0,
        sun,
        ink,
        mask,
        from: mask ? (lane + 1 + (this.bars % 2)) % 3 : lane,
        echo: echo ? 1 : 0,
        end: time + (ice ? this.beat : hold ? this.beat * 1.12 : 0),
        state: 0,
      };
      this.notes.push(note);
      if (run) {
        const direction = lane === 0 ? 1 : lane === 2 ? -1 : this.bars % 2 ? 1 : -1;
        for (let j = 1; j <= 2; j++) {
          const strike = time + (this.beat * j) / 2;
          this.notes.push({
            ...note,
            run: j + 1,
            lane: (lane + j * direction + 3) % 3,
            time: strike,
            end: strike,
          });
        }
      }
      if (echo) this.notes.push({ ...note, time: time + this.beat, end: time + this.beat, echo: 2 });
    }
    this.bars++;
  }
  mend(amount) {
    const before = this.hp;
    this.hp = Math.min(this.max, before + amount);
    return this.hp > before;
  }
  hit(n, perfect) {
    n.state = 2;
    this.hits++;
    this.combo++;
    this.best = Math.max(this.combo, this.best);
    if (perfect) {
      this.perfect++;
      this.charge++;
    }
    const bell = !this.lesson && this.charge >= this.cap;
    if (bell) {
      this.charge = 0;
      if (this.items.includes(4)) this.mend(1);
    }
    if (n.sun && ++this.suns === 3) {
      this.suns = 0;
      if (this.mend(1)) this.emit("heal", n);
    }
    let damage =
      (this.items.includes(6) && this.combo % 10 === 0 ? 6 : 0) +
      (n.ice ? 1 : 0) +
      (n.gold ? (this.items.includes(2) ? 5 : 3) : n.hold || n.echo === 2 ? 2 : 1) +
      (bell ? (this.items.includes(7) ? 9 : 5) : 0);
    if (this.strike) damage = this.strike(n, perfect, damage, bell);
    else this.enemy = Math.max(0, this.enemy - (this.lesson ? 1 : damage));
    this.score += (perfect ? 150 : 80) * damage + 10 * Math.min(30, this.combo);
    this.emit(bell ? "bell" : perfect ? "perfect" : "hit", n);
    if (this.enemy <= 0) this.finish(true);
  }
  miss(n, kind) {
    n.state = 2;
    this.failed++;
    if (this.guard) {
      this.guard = false;
      kind = "guard";
    } else if (!this.lesson && !this.relaxed) this.hp--;
    this.combo = 0;
    this.emit(kind, n);
    if (this.hp <= 0) this.finish(false);
  }
  finish(win) {
    this.done = true;
    this.win = win;
    this.emit(win ? "win" : "loss");
  }
  // Frost may be released slightly later than an ordinary tap.
  get frostWindow() {
    return this.window + 0.04;
  }
  visibleAt(n, t) {
    if (n.state === 2 || n.time - t > this.lead) return false;
    if (n.state === 1) return !n.ice || t <= n.end + this.frostWindow;
    return t <= n.time + this.window;
  }
  update(t, pendingInput = 0) {
    if (this.done) return;
    // Only rendering waits for queued events. Inputs settle deadlines immediately
    // against their original timestamp, even when dispatched after a frame.
    const deadline = t - pendingInput;
    if (t > this.bars * 8 * this.beat) this.next();
    for (let n of this.notes) {
      if (n.state === 0 && n.phantom && t >= n.time + 0.12) {
        n.state = 2;
        this.score += 75;
        this.emit("dodge", n);
      } else if (n.state === 0 && n.sun && deadline > n.time + this.window) n.state = 2;
      else if (n.state === 0 && !n.phantom && deadline > n.time + this.window) {
        this.lastExpired = n;
        this.miss(n, "late");
      } else if (n.state === 1 && n.ice) {
        if (deadline > n.end + this.frostWindow) {
          this.held.delete(n.lane);
          this.miss(n, "frozen");
        }
      } else if (n.state === 1 && t >= n.end) {
        this.held.delete(n.lane);
        this.hit(n, n.perfect);
      }
      if (this.done) return;
    }
    while (this.notes.length && this.notes[0].state === 2) this.notes.shift();
  }
  press(lane, t) {
    this.update(t);
    if (this.done) return;
    if (this.held.has(lane)) {
      if (this.held.get(lane).rebind) {
        this.held.get(lane).rebind = false;
        if (t >= this.held.get(lane).end - this.frostWindow) this.release(lane, t);
      }
      return;
    }
    // Never consume an attack before its input window. A previous optional
    // sun or rest may still be visible when the next valid hit is due.
    const first = this.notes.find((n) => n.state === 0);
    if (!first || first.time - t > this.window + 1e-8) return;
    let n = first;
    for (const next of this.notes) {
      if (next.time - t > this.window + 1e-8) break;
      if (n.lane === lane && !n.sun && !n.phantom) break;
      if (next.state || next.lane !== lane || next.phantom) continue;
      if ((n.lane !== lane && (n.sun || n.phantom)) || Math.abs(next.time - t) < Math.abs(n.time - t))
        n = next;
    }
    // A tardy response on the previous lane has already been penalised.
    if (n.lane !== lane && this.lastExpired?.lane === lane && t - this.lastExpired.time - this.window < 0.095)
      return;
    if (n !== first) {
      for (const prev of this.notes) {
        if (prev === n) break;
        if (prev.state || prev.time > t) continue;
        if (prev.sun) prev.state = 2;
        else if (prev.phantom) {
          prev.state = 2;
          this.score += 75;
          this.emit("dodge", prev);
        } else this.miss(prev, "late");
        if (this.done) return;
      }
    }
    if (n.phantom) return this.miss(n, "trap");
    if (n.lane !== lane) {
      // Suns are optional, so a stray tap beside one costs nothing.
      if (n.sun) return;
      return this.miss(n, "wrong");
    }
    const delta = t - n.time;
    n.delta = delta;
    n.perfect = Math.abs(delta) < [0.115, 0.09, 0.07][this.mode];
    if (n.hold) {
      this.held.set(lane, n);
      n.state = 1;
      this.emit("hold", n);
    } else this.hit(n, n.perfect);
  }
  release(lane, t) {
    this.update(t);
    if (this.done) return;
    const n = this.held.get(lane);
    if (!n) return;
    this.held.delete(lane);
    if (n.ice && Math.abs(t - n.end) <= this.frostWindow)
      this.hit(n, n.perfect && Math.abs(t - n.end) < 0.138);
    else if (!n.ice && t >= n.end - 0.095) this.hit(n, n.perfect);
    else this.miss(n, "short");
  }
}
