"use strict";
const acts = [
  "Das rote Meer",
  "Die blaue Stunde",
  "Der letzte Morgen",
  "Bambushain",
  "Eisfjord",
  "Glutinseln",
  "Sternenmeer",
  "Sturmfront",
  "Goldküste",
];
const actNumbers = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];
const levelsPerAct = 4;
// Name, horizontal lanes, ring goal, seconds per beat, altitude lanes (0 low to 4 high).
const courses = [
  ["Erster Wind", "22233211012332", 10, 1.52, "22332221112332"],
  ["Schilfufer", "2234321001233212", 12, 1.39, "2110112323432112"],
  ["Die Wächter", "2210123443211232", 12, 1.34, "2334321012321012"],
  ["Tempelpfad", "234321012343210122", 14, 1.27, "211234320123431012"],
  ["Irrlichter", "210123432121034212", 14, 1.24, "234321012343212332"],
  ["Silberregen", "22342101234320243212", 16, 1.2, "21012343210123234312"],
  ["Gezeiten", "23210123420123432212", 16, 1.16, "23432101012343210132"],
  ["Nachtwache", "2101234210202342123422", 18, 1.13, "2113243212013423101232"],
  ["Blütenwind", "2234320123421023421012", 18, 1.1, "2343201210134321013242"],
  ["Roter Faden", "210124321020243201232102", 20, 1.06, "211023432101234202134322"],
  ["Donnerklippe", "23210123420213432102123412", 22, 1.02, "21234320123210124321201232"],
  ["Heimkehr", "210124321020243202431012342102", 26, 0.98, "234321012342102343201234210122"],
  // Bambushain
  ["Bambustor", "23210123210123432343210123210242", 27, 1.04, "21123221234321122101233221012332"],
  ["Schilftanz", "21012342234321022432101220123432", 27, 1.01, "23211234321012312101232123421232"],
  ["Grüne Stille", "21123432201210122342134323201212", 28, 1, "21012343210121232432121012343212"],
  ["Jadepass", "24320232212343122024321223420132", 28, 0.97, "23212342210123122321012123432012"],
  // Eisfjord
  ["Schneefall", "21012123234321012343212321210122", 27, 1.06, "23432101210123432101234223210122"],
  ["Eisnadeln", "23213431212012343212012123432102", 28, 1.01, "20243212243202122342023220123312"],
  ["Gletscherspalt", "23421012202134322134321224320132", 28, 0.99, "23202101234234312102123221023432"],
  ["Weißer Grat", "21023421233120122432123432012312", 29, 0.96, "24320121213432012342023432123432"],
  // Glutinseln
  ["Ascheregen", "2123432120123312234210122321234321023312", 33, 1.01, "2101234321012343210123432101234210234322"],
  ["Feueratem", "2342101221023432243202322012431223432012", 34, 0.99, "2102432121234210123431212432101220243212"],
  ["Lavastrom", "2012343221024312212331212432102321023432", 34, 0.97, "2320243221210243212012322102331224321212"],
  ["Sonnenbrand", "2432013220124312234312022102432123420232", 35, 0.95, "2102331224321201232101232102343220243212"],
  // Sternenmeer
  ["Mondfähre", "2101234321232101232343212343210123210122", 34, 1.02, "2323432121012343232101212101234321210122"],
  ["Sternbild", "2342023221024321212343122342102321023312", 34, 0.99, "2120101223432102232021232432021223432122"],
  [
    "Wanderlichter",
    "2102431223210123243210122101234223312012",
    35,
    0.96,
    "2343210221023432212342101234321224320132",
  ],
  ["Milchstraße", "2320243220123421243201232123431223421012", 36, 0.94, "2432120123421232210233122012324321234202"],
  // Sturmfront
  ["Dunkle Wand", "2102343221201023243202343210232123432012", 35, 0.99, "2101234224321012234320232123420123421232"],
  ["Seitenwind", "2432021220243212243212022012431224320232", 35, 0.96, "2123212323210121234321022323432121234212"],
  ["Donnerhall", "2343201224321234321012322102320123421022", 36, 0.94, "2321024321234201210234322432023221023312"],
  ["Im Auge", "2102432123421012234320212432021221023432", 36, 0.92, "2343201220124321210234322123421224321012"],
  // Goldküste
  [
    "Morgenstern",
    "232101232432101220123432212343122342101221023432",
    41,
    0.97,
    "210234322101234323210123243202122102343221210122",
  ],
  [
    "Blütenmeer",
    "210123422342013220123421234210122432023221234212",
    42,
    0.95,
    "232101232102343221234210123432122101234223210122",
  ],
  [
    "Goldenes Tor",
    "243210212342013221012343210243122321012324320122",
    43,
    0.93,
    "201234322102331224321021210234322101234321234212",
  ],
  [
    "Heimathafen",
    "210123432123420123421012243201322102331223432122",
    44,
    0.91,
    "234320122101234321023312232101212432101221012322",
  ],
];
const lastLevel = courses.length - 1;
const maxSeals = courses.length * 3;
const reunionLevel = 11;
const actFor = (level) => Math.floor(level / levelsPerAct);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const steeringSpeed = 2.26;
const gustDuration = 1.65;
const difficulties = [
  { name: "Leicht", speed: 0.8, radius: 1.22, quota: -2, description: "Mehr Zeit, größere Ringe" },
  { name: "Normal", speed: 1, radius: 1, quota: 0, description: "Ausgewogenes Tempo" },
  { name: "Schwer", speed: 1.16, radius: 0.84, quota: 2, description: "Hohes Tempo, kleinere Ringe" },
];
function ringGoal(level, difficulty = 1) {
  return courses[level][2] + difficulties[difficulty].quota;
}
function makeCourse(level, difficulty = 1) {
  const [, path, , interval, heights] = courses[level];
  const events = [];
  const chapter = actFor(level);
  let time = 3.2;
  for (let i = 0; i < path.length; i++) {
    const x = (+path[i] - 2) * 0.416,
      h = (+heights[i] - 2) * 0.414;
    const phase = i * 1.9 + level * 0.93;
    // Keep the original three acts intact. In the storm and along the
    // coast, shorten only small turns so that wide ones remain reachable.
    if (chapter < 3) time = 3.2 + (i * interval) / difficulties[difficulty].speed;
    else if (i) {
      const step = Math.max(Math.abs(path[i] - path[i - 1]), Math.abs(heights[i] - heights[i - 1]));
      const cadence = chapter >= 7 && step < 2 ? [0.87, 1.08, 0.94, 1.04][i % 4] : 1;
      time += (interval * cadence) / difficulties[difficulty].speed;
    }
    const moving = level >= 4 && i > 1;
    let wave = moving && i % 3 !== 0 ? 0.112 : 0;
    let lift = moving && (i % 2 === 0 || level >= 7) ? 0.139 : 0;
    if (chapter >= 3 && moving) {
      wave = [0.16, 0.045, 0, 0.148, 0.176, 0.144][chapter - 3];
      lift = [0.04, 0.164, 0.174, 0.148, 0.079, 0.153][chapter - 3];
    }
    const masks = [];
    if (level >= 2 && i >= 2 && (level >= 5 || i % 2 === 0)) {
      const side = x > 0 ? -1 : x < 0 ? 1 : i % 2 ? 1 : -1;
      const vertical = h > 0 ? -1 : h < 0 ? 1 : i % 2 ? -1 : 1;
      // The first guardian alternates between intercepting turns and climbs.
      const offset = level >= 8 ? 0.135 : 0;
      const flank = { x: x + side * 0.69, h, dx: offset, dh: 0 };
      const dive = { x, h: clamp(h + vertical * 0.96, -0.91, 0.91), dx: 0, dh: offset };
      masks.push((i + level) % 3 === 0 ? flank : dive);
      if (level >= 5 && (level >= 7 || i % 3 !== 1)) masks.push(masks[0] === dive ? flank : dive);
      if (level >= 9 && i % 2 === 0) masks.push({ x: flank.x, h: dive.h, dx: 0, dh: offset });
    }
    if (chapter >= 3 && masks.length) {
      // A paired gate at the bamboo pass, vertical gaps in the ice,
      // then guardians that move together or orbit their own post.
      if (chapter === 3 && x === 0)
        masks.splice(0, masks.length, ...[-1, 1].map((side) => ({ x: side * 0.62, h, dx: 0, dh: 0.16 })));
      if (chapter === 4 && h === 0)
        masks.splice(0, masks.length, ...[-1, 1].map((side) => ({ x, h: side * 0.8, dx: 0.16, dh: 0 })));
      if (chapter === 5)
        for (const m of masks) {
          m.dx = 0;
          m.dh = 0.17;
        }
      if (chapter === 6 || chapter === 8)
        for (const m of masks) {
          m.dx = 0.125;
          m.dh = 0.125;
        }
    }
    events.push({ time, x, h, wave, lift, phase, masks, difficulty, chapter });
  }
  return events;
}
// Endless flights keep a moving window of gates. Indices count attempts,
// so even a missed ring advances the difficulty and cannot stall the run.
const gatesPerStage = 10;
const endlessStage = (index) => 1 + Math.floor(index / gatesPerStage);
function endlessGate(previous, difficulty, random = Math.random) {
  const index = previous ? previous.index + 1 : 0;
  const stage = endlessStage(index);
  const challenge = 1 - 1 / (1 + (stage - 1) * 0.19);
  const speed = difficulties[difficulty].speed;
  const chapter = Math.floor(index / (gatesPerStage * 2)) % acts.length;
  const step = stage > 2 && random() < 0.34 ? 2 : 1;
  let col = 0,
    row = 0;
  if (previous) {
    // Reflect turns back into the five lanes instead of clamping at the edge.
    const move = (lane, delta) => (Math.abs(lane + delta) <= 2 ? lane + delta : lane - delta);
    const direction = Math.floor(random() * 8);
    const dx = Math.round(Math.cos((direction * Math.PI) / 4)),
      dy = Math.round(Math.sin((direction * Math.PI) / 4));
    col = move(previous.col, dx * step);
    row = move(previous.row, dy * step);
  }
  const x = col * 0.411,
    h = row * 0.405;
  // Leave time to react, settle the steering and counter ring drift even
  // on the widest diagonal jumps at the highest speed.
  const span = previous ? Math.max(Math.abs(x - previous.x), Math.abs(h - previous.h)) : 0;
  const gap = Math.max((1.42 - 0.86 * challenge) / speed, 0.385 + (span + 0.078) / steeringSpeed);
  const time = previous ? previous.time + gap : 3.2;
  const pace = speed * (1 + 0.58 * challenge);
  const phase = random() * Math.PI * 2;
  const wave = challenge * 0.154,
    lift = challenge * 0.17;
  const masks = [];
  const side = Math.sign(-x) || (random() > 0.5 ? 1 : -1),
    vertical = Math.sign(-h) || (random() > 0.5 ? 1 : -1);
  const shift = 0.15 * challenge;
  const left = { x: x + side * 0.65, h, dx: shift, dh: shift };
  const below = { x, h: h + vertical * 0.84, dx: shift, dh: shift };
  if (index >= 4 && (stage >= 3 || index % 2 === 0)) {
    masks.push(random() < 0.5 ? left : below);
    if (stage >= 3 && random() < challenge + 0.18) masks.push(masks[0] === left ? below : left);
    if (stage >= 6 && random() < challenge * 0.72) masks.push({ x: left.x, h: below.h, dx: shift, dh: shift });
  }
  return {
    index,
    gold: index % 10 === 7,
    stage,
    chapter,
    difficulty,
    col,
    row,
    x,
    h,
    time,
    gap,
    pace,
    phase,
    wave,
    lift,
    masks,
    size: 1 - 0.37 * challenge,
  };
}
function extendEndless(events, difficulty, random = Math.random) {
  while (events.length < 9) events.push(endlessGate(events[events.length - 1], difficulty, random));
  return events;
}
function awardRing(streak) {
  return 100 + 25 * Math.min(4, streak - 1);
}

// New routes settle into their marked lanes on approach. At contact the
// remaining offset is small enough to preserve reaction time on Hard.
function drift(e, t) {
  return e.index === undefined && e.chapter < 3 ? 1 : 0.2 + 0.8 * clamp(Math.abs(e.time - t) * 1.5, 0, 1);
}
function ringX(e, t) {
  return e.x + e.wave * drift(e, t) * Math.sin(t * (e.chapter === 7 ? 3.5 : 2) + e.phase);
}
function ringH(e, t) {
  if (e.chapter === 5) return e.h - e.lift * Math.sin(clamp(e.time - t, 0, 1) * 1.57);
  return e.h + e.lift * drift(e, t) * Math.cos(t * (e.chapter === 6 ? 2 : 2.35) + e.phase);
}
function approachOffset(e, m, t) {
  const a = clamp((e.time - t) * 1.25, 0, 1);
  if (m.kind === "flock") return [a * (m.x > 0 ? -1.35 : 1.35), -0.09 * Math.sin(a * 5)];
  if (m.kind === "ice" || m.kind === "ember" || m.kind === "star")
    return [m.kind === "star" ? a * 0.8 : 0, a * 1.35];
  if (m.kind === "bamboo") return [0.17 * Math.sin(a * 6), 0];
  return [0, 0];
}
function maskX(e, m, t) {
  return (m.kind ? approachOffset(e, m, t)[0] : 0) + m.x + m.dx * Math.sin(t * 2.7 + e.phase);
}
function maskH(e, m, t) {
  return (m.kind ? approachOffset(e, m, t)[1] : 0) + m.h + m.dh * Math.cos(t * 2.6 + e.phase);
}
// Contact is evaluated at the crossing plane, independent of resolution.
function ringRadius(e, level, boost) {
  const base = e.size === undefined ? [0.245, 0.217, 0.195][Math.min(2, actFor(level))] : 0.245 * e.size;
  return base * difficulties[e.difficulty].radius * (boost ? 1.3 : 1);
}
function insideRing(e, x, h, level, boost) {
  const radius = ringRadius(e, level, boost);
  return Math.hypot(x - ringX(e, e.time), (h - ringH(e, e.time)) * 0.777) < radius;
}
// Predict the same crossing used for scoring, including whether the gust
// will still be active. A horizontal arrow means the altitude is sufficient.
function guidance(e, state) {
  const boost = state.boost > e.time - state.t;
  const x = ringX(e, e.time),
    h = ringH(e, e.time);
  if (insideRing(e, state.pos, state.height, state.level, boost)) return "hit";
  if (Math.abs(h - state.height) * 0.777 >= ringRadius(e, state.level, boost))
    return h > state.height ? "up" : "down";
  return x > state.pos ? "right" : "left";
}
function touchesMask(e, x, h) {
  return e.masks.some((m) => Math.hypot((x - maskX(e, m, e.time)) / 0.224, (h - maskH(e, m, e.time)) / 0.31) < 1);
}
function sealsFor(state) {
  if (!state.hp || state.score < ringGoal(state.level, state.difficulty)) return 0;
  return 1 + Number(state.hp === 3) + Number(state.score === courses[state.level][1].length);
}
