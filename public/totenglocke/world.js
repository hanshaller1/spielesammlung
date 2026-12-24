"use strict";
const byId = (id) => document.getElementById(id);
const canvas = byId("scene"),
  ctx = canvas.getContext("2d", { alpha: true }),
  art = byId("art");
const TAU = Math.PI * 2;
let W,
  H,
  U,
  R,
  Y,
  portrait,
  oldTime = 0,
  kick = 0,
  flash = 0,
  flashColor,
  toast = "",
  toastTime = 0,
  toastHue;
const lanes = [0, 1, 2],
  sparks = [],
  slashes = [],
  landings = [],
  pulse = [0, 0, 0],
  colors = [],
  ambient = Array.from({ length: 138 }, () => ({
    x: Math.random(),
    y: Math.random(),
    s: Math.random(),
    seed: Math.random() * 91,
  }));
function resize() {
  let scale = Math.min(2, devicePixelRatio, Math.sqrt(2350000 / (innerWidth * innerHeight)));
  W = innerWidth;
  H = innerHeight;
  U = Math.min(W, H);
  portrait = W <= H;
  canvas.width = W * scale;
  canvas.height = H * scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  Y = H * (portrait ? 0.807 : 0.815);
  R = Math.min(W * 0.109, H * 0.095);
}
resize();
window.addEventListener("resize", resize);
function laneX(l) {
  return W * 0.5 + (l - 1) * Math.min(W / 3, H * 0.56);
}
function line(x, y, a, b, w, c) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(a, b);
  ctx.strokeStyle = c;
  ctx.lineWidth = w;
  ctx.stroke();
}
function poly(points, fill, stroke, width = 1) {
  ctx.beginPath();
  for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}
function ring(r, c, w, start = 0, end = TAU) {
  ctx.beginPath();
  ctx.arc(0, 0, r, start, end);
  ctx.lineWidth = w;
  ctx.strokeStyle = c;
  ctx.stroke();
}
function glow(x, y, r, c, a = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, c);
  g.addColorStop(1, c + "00");
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  ctx.restore();
}
function label(text, x, y, size, color, face = "Chor") {
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.font = size + "px " + face;
  ctx.shadowColor = "#080201";
  ctx.shadowBlur = 6;
  ctx.strokeStyle = "#0c0604b0";
  ctx.lineWidth = 3;
  ctx.strokeText(text, x, y);
  ctx.fillText(text, x, y);
  ctx.restore();
}
function impact(l, hue, force, word) {
  pulse[l] = 1;
  colors[l] = hue;
  flashColor = hue;
  flash = force * 0.12;
  kick = force;
  toast = word;
  toastTime = 0.52;
  toastHue = hue;
  const x = laneX(l);
  for (let i = 0; i < 26 * force; i++) {
    let a = Math.random() * TAU,
      s = (Math.random() * 0.95 + 0.15) * U;
    sparks.push({
      x,
      y: Y,
      vx: s * Math.cos(a),
      vy: s * Math.sin(a) - 0.3 * U,
      t: 0.17 + Math.random() * 0.5,
      c: i % 3 === 0 ? "#fff5cd" : hue,
    });
  }
  if (force >= 1) slashes.push({ x, y: Y, t: 0, hue, side: l === 0 ? 1 : -1 });
}
function clearWorld() {
  sparks.length = slashes.length = landings.length = 0;
  flash = kick = toastTime = 0;
  pulse.fill(0);
  art.style.transform = "";
}
function sigil(l, t, n) {
  const x = laneX(l),
    active = n && (veiled(n, t) || (n.lane === l && (!n.mask || n.time - t <= duel.lead * 0.56))),
    d = active ? n.time - t : 0;
  const hue = active ? bladeColor(n) : "#d5ac71",
    intense = active && d <= duel.window;
  const stroke = pulse[l] > 0.15 ? colors[l] : hue;
  ctx.save();
  ctx.translate(x, Y);
  ctx.scale(R, R);
  if (active || pulse[l] > 0.02) glow(0, 0, 1.98, stroke, 0.27 + pulse[l] * 0.55 + (intense ? 0.32 : 0));
  ctx.beginPath();
  ctx.arc(0, 0, 0.91, 0, TAU);
  ctx.fillStyle = "#100706df";
  ctx.fill();
  ring(0.97, stroke, 0.018);
  ring(0.85, stroke, active ? 0.052 : 0.025);
  ring(0.76, "#ad885a77", 0.016);
  if (active) {
    let progress = Math.max(0, Math.min(1, 1 - d / duel.lead));
    ring(1.09, "#241307", 0.065);
    ring(1.09, stroke, 0.06, -TAU * 0.25, TAU * (progress - 0.25));
    if (intense) {
      ring(1.17, "#fff6dd", 0.04);
      glow(0, 0, 1, stroke, 0.65);
    }
  }
  ctx.save();
  for (let i = 0; i < 32; i++) {
    if (i % 8 === 0) poly([-0.083, 0.98, 0, 1.26, 0.083, 0.98, 0, 0.82], stroke, "#432415", 0.018);
    else line(0, 0.88, 0, 0.94, 0.018, stroke);
    ctx.rotate(TAU / 32);
  }
  ctx.restore();
  if (active && n.ice && n.state === 1 && n.end - t <= duel.window + 0.04) ring(1.25, "#fff", 0.09);
  if (pulse[l]) ring(1.9 - pulse[l], "#ffecb6", 0.055 * pulse[l]);
  if (active && n.phantom) {
    for (const s of [-1, 1]) line(-0.35, s * 0.35, 0.35, -s * 0.35, 0.14, stroke);
  } else {
    // Engraved directional marks
    ctx.rotate((l - 1) * Math.PI * 0.5);
    poly([0, -0.55, 0.4, 0.05, 0, -0.21, -0.4, 0.05], intense ? "#fff" : stroke);
    poly([0, -0.13, 0.14, 0.12, 0, 0.5, -0.14, 0.12], stroke);
  }
  ctx.restore();
  const key = byTouch ? ["LINKS", "MITTE", "RECHTS"][l] : ["A", "S", "D"][l];
  label(key, x, Y + R * 1.52, Math.min(H * 0.041, Math.max(14, U * 0.035)), "#f9dca4");
}
function cue(n, t) {
  if (n.ice) return !n.state ? "FROST · HALTEN" : n.end - t <= duel.window + 0.04 ? "LOSLASSEN" : "HALTEN";
  if (n.run) return "BLATT  " + n.run + " / 3";
  if (n.mask) return n.time - t > duel.lead * 0.56 ? "MASKE" : "JETZT ZIELEN";
  if (n.sun) return "SONNE";
  if (n.ink) return veiled(n, t) ? "ERINNERN" : "MERKEN";
  return n.phantom
    ? "AUSLASSEN"
    : n.echo === 1
      ? "DOPPELTON"
      : n.echo === 2
        ? "ECHO"
        : n.hold
          ? "HALTEN"
          : n.gold
            ? "KONTER"
            : "PARADE";
}
// A daily or cursed attack retains its own shape. An accepted hold always
// shows its release cue, even if the approaching attack was hidden.
function veilOpacity(n, t) {
  if (!(n.ink || n.fading) || n.state === 1) return 1;
  const left = n.time - t - duel.beat * [0.32, 0.56, 0.73][duel.mode];
  return Math.max(0, Math.min(1, left / (duel.beat * 0.18)));
}
function veiled(n, t) {
  return veilOpacity(n, t) === 0;
}
function emblemNote(n, size, hue, t) {
  ctx.scale(size, size);
  ctx.shadowColor = hue;
  ctx.shadowBlur = size * 0.31;
  if (n.sun) {
    glow(0, 0, 0.98, hue, 0.7);
    ring(0.32, hue, 0.08);
    ring(0.23, "#fff4a8", 0.07);
    for (let i = 0; i < 10; i++) {
      ctx.rotate(TAU / 10);
      poly([0, -0.8, 0.07, -0.4, -0.07, -0.4], hue);
    }
  } else if (n.mask) {
    ctx.scale(1 - 0.8 * Math.exp(-(((n.time - t) / duel.lead - 0.65) ** 2) * 140), 1);
    poly([-0.66, -0.44, 0, -0.25, 0.66, -0.44, 0.47, 0.21, 0, 0.61, -0.47, 0.21], "#551334", hue, 0.085);
    for (let k of [-1, 1]) poly([k * 0.46, -0.2, k * 0.09, -0.05, k * 0.29, 0.09], "#fff4da");
  } else if (n.ice) {
    if (n.state === 1) {
      const p = Math.max(0, Math.min(1, (n.end - t) / duel.beat));
      ring(0.23 + p * 0.89, "#eeffff", 0.1);
      glow(0, 0, 1.3, hue, 0.45);
    }
    for (let i = 0; i < 6; i++) {
      ctx.rotate(TAU / 6);
      line(0, 0, 0, -0.64, 0.077, hue);
      line(-0.15, -0.52, 0, -0.35, 0.055, hue);
      line(0.15, -0.52, 0, -0.35, 0.055, hue);
    }
    ring(0.22, "#fff", 0.035);
  } else if (n.run) {
    ctx.rotate(-0.52);
    ctx.beginPath();
    ctx.moveTo(0, -0.69);
    ctx.quadraticCurveTo(0.8, 0.06, 0, 0.59);
    ctx.quadraticCurveTo(-0.8, 0.06, 0, -0.69);
    ctx.fillStyle = "#17411e";
    ctx.fill();
    ctx.strokeStyle = hue;
    ctx.lineWidth = 0.065;
    ctx.stroke();
    line(0, -0.44, 0, 0.77, 0.044, hue);
    for (let i = 0; i < 3; i++) line(0, 0.35 - i * 0.2, 0.25, 0.12 - i * 0.2, 0.04, hue);
  } else {
    ctx.rotate(0.55);
    poly([0, 0.66, -0.23, -0.04, 0, -0.77, 0.23, -0.04], "#120d17", hue, 0.06);
    for (let i = 0; i < 5; i++) line(0, 0.38 - i * 0.17, 0.19, 0.15 - i * 0.17, 0.04, hue);
    line(0, 0.85, 0, -0.64, 0.04, hue);
  }
}
function bladeColor(n) {
  if (n.ice) return "#97baff";
  if (n.mask) return "#ff69bc";
  if (n.run) return "#82fc69";
  if (n.sun) return "#ff9921";
  if (n.ink) return "#fff4d8";
  return n.phantom ? "#cf78ff" : n.echo ? "#edf4ff" : n.gold ? "#ffca46" : n.hold ? "#66e9ff" : "#ff4226";
}
function mixMask(n, x, z, p) {
  const turn = Math.max(0, Math.min(1, (p - 0.27) / 0.19));
  const origin = laneX(n.from);
  const target = origin + (x - origin) * turn;
  return W / 2 + (target - W / 2) * (0.54 + 0.46 * z);
}
function blade(n, t) {
  const l = n.lane,
    p = Math.min(1, (t - n.time) / duel.lead + 1);
  const visibility = veilOpacity(n, t);
  if (p < 0 || !visibility) return;
  const x = laneX(l),
    sy = H * (portrait ? 0.39 : 0.44),
    sx = W / 2 + (x - W / 2) * (duel.boss.cross ? -0.48 : 0.24);
  const z = 0.46 * p + 0.54 * p * p,
    px = n.mask ? mixMask(n, x, z, p) : sx + (x - sx) * z,
    py = sy + (Y - sy) * z;
  const d = Math.hypot(x - sx, Y - sy),
    hue = bladeColor(n),
    size = R * (0.35 + 0.65 * z);
  ctx.save();
  ctx.globalAlpha *= Math.min(1, p * 6) * visibility;
  ctx.translate(px, py);
  if (n.ice || n.run || n.sun || n.mask || n.ink) {
    emblemNote(n, size, hue, t);
    ctx.restore();
    return;
  }
  if (n.phantom) {
    ctx.scale(size, size);
    glow(0, 0, 1.08, hue, 0.65);
    ring(0.54, hue, 0.057);
    for (const side of [-1, 1]) {
      line(-0.39, 0.39 * side, 0.39, -0.39 * side, 0.16, "#5a117b");
      line(-0.39, 0.39 * side, 0.39, -0.39 * side, 0.08, "#fff0ff");
    }
    ctx.restore();
    return;
  }
  ctx.rotate(-Math.atan2(x - sx, Y - sy));
  const len = n.hold ? d * 0.63 * Math.min(1, (n.end - t) / (n.end - n.time)) : 1.95 * size;
  const trail = ctx.createLinearGradient(0, -len, 0, 0);
  trail.addColorStop(0, hue + "00");
  trail.addColorStop(1, hue + "ed");
  poly(
    [-0.05 * size, -len, 0.05 * size, -len, 0.36 * size, -size * 0.2, 0, 0, -0.36 * size, -size * 0.2],
    trail,
  );
  if (n.hold) {
    for (let i = 0; i < 2; i++)
      line((i - 0.5) * size * 0.38, 0, (i - 0.5) * size * 0.38, -len, size * 0.07, hue);
    if (n.state === 1 && t >= n.time) {
      glow(0, 0, size * 1.7, hue, 0.7);
      ring(size * 1.1, "#cffcff", 0.09 * size, -TAU / 4, TAU * ((n.end - t) / (n.end - n.time) - 0.25));
      ctx.restore();
      return;
    }
  }
  ctx.scale(size, size);
  ctx.shadowColor = hue;
  ctx.shadowBlur = size * 0.42;
  poly([0, 0, -0.19, -0.49, -0.13, -1.23, 0.13, -1.23, 0.19, -0.49], "#fff4cf", hue, 0.064);
  poly([0, 0, 0, -1.26, 0.15, -1.17, 0.14, -0.47], hue);
  poly(
    [-0.52, -1.05, -0.36, -1.33, -0.1, -1.25, 0, -1.83, 0.1, -1.25, 0.36, -1.33, 0.52, -1.05, 0, -1.18],
    hue,
    "#fff7cf",
    0.037,
  );
  if (n.echo) {
    for (let j = 0; j < 3 - n.echo; j++) {
      const y = -0.52 - j * 0.24;
      poly([-0.32, y - 0.22, 0, y, 0.32, y - 0.22, 0, y + 0.14], "#dee9ff", "#526488", 0.035);
    }
  }
  if (n.gold) poly([0, -1.03, -0.21, -1.31, 0, -1.58, 0.21, -1.31], "#fff7bf", "#ff9708", 0.06);
  ctx.restore();
}
// Input is final, but its artwork keeps the original trajectory and beat.
function finishFlight(n, t) {
  if (duel.kind === "answer" || n.state !== 2 || n.time < t - 0.035 || veiled(n, t)) return;
  landings.push({ note: n, arrival: Math.max(t, n.time) });
}
function drawLandings(t) {
  for (let i = landings.length - 1; i >= 0; i--) {
    const { note, arrival } = landings[i];
    const fade = Math.max(0, t - arrival) / 0.07;
    if (fade >= 1) {
      landings.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.globalAlpha = 1 - fade;
    blade(note, t);
    ctx.restore();
  }
}
function arena(t, now) {
  // The input queue must not leave expired notes on top of the next one.
  const notes = duel.done ? [] : duel.notes.filter((n) => {
    if (n.state === 2 || n.time - t > duel.lead) return false;
    if (n.state === 1) return !n.ice || t <= n.end + duel.window + 0.04;
    return t <= n.time + duel.window;
  });
  const first = notes[0];
  for (const l of lanes) {
    const x = laneX(l),
      sx = W / 2 + (x - W / 2) * (duel.boss.cross ? -0.48 : 0.24),
      sy = H * (portrait ? 0.39 : 0.44);
    let rail = ctx.createLinearGradient(0, sy, 0, Y);
    rail.addColorStop(0, "#00000000");
    rail.addColorStop(1, "#080404bd");
    poly([sx - R * 0.17, sy, sx + R * 0.17, sy, x + R, Y, x - R, Y], rail);
    for (const s of [-1, 1]) line(sx + s * R * 0.17, sy, x + s * R, Y, 1, "#f2b06348");
    sigil(l, t, first);
  }
  for (let i = notes.length - 1; i >= 0; i--) blade(notes[i], t);
  let b = t / duel.beat;
  if (b < 2.1 && !duel.done) {
    label("BEREIT", W / 2, H * 0.56, U * 0.053, "#ffdea4", "Requiem");
    for (let i = 0; i < 4; i++) {
      const x = W / 2 + (i - 1.5) * R * 0.58,
        y = H * 0.62;
      ctx.fillStyle = i <= b * 2 ? "#ffca75" : "#8c664a";
      ctx.fillRect(x - 3, y - 3, 6, 6);
    }
  } else if (first && !duel.done) {
    const word =
      first.fading && !first.state
        ? veiled(first, t)
          ? "ERINNERN"
          : cue(first, t) + " · MERKEN"
        : cue(first, t);
    label(word, W / 2, H * 0.42, Math.max(14, U * 0.034), bladeColor(first));
  }
  if (toastTime > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, toastTime * 5);
    label(
      toast,
      W * 0.5,
      H * (portrait ? 0.332 : 0.365) - (0.52 - toastTime) * R,
      Math.max(21, U * 0.05),
      toastHue,
      "Requiem",
    );
    ctx.restore();
  }
}
// Coordinates are in the uncropped painting. Match the CSS cover and its focal point.
function aura(now, t, hue) {
  const eyes = [
    [0.471, 0.294, 0.531, 0.294],
    [0.478, 0.226, 0.522, 0.226],
    [0.458, 0.302, 0.546, 0.302],
    [0.473, 0.296, 0.526, 0.296],
    [0.499, 0.313, 0.499, 0.257],
    [0.459, 0.218, 0.547, 0.217],
    [0.46, 0.267, 0.541, 0.267],
    [0.432, 0.287, 0.569, 0.287],
    [0.498, 0.287, 0.498, 0.318],
    [0.471, 0.268, 0.53, 0.268],
    [0.445, 0.313, 0.558, 0.313],
    [0.458, 0.427, 0.544, 0.427],
    [0.46, 0.314, 0.542, 0.314],
    [0.443, 0.208, 0.557, 0.208],
    [0.479, 0.225, 0.522, 0.225],
    [0.4659, 0.2295, 0.5365, 0.2295],
    [0.4607, 0.2089, 0.5393, 0.2089],
    [0.4714, 0.2342, 0.5286, 0.2342],
    [0.4393, 0.2405, 0.5607, 0.2405],
    [0.4643, 0.3228, 0.5357, 0.3228],
    [0.4786, 0.2342, 0.5214, 0.2342],
    [0.4786, 0.2975, 0.5214, 0.2975],
    [0.4679, 0.3101, 0.5321, 0.3101],
    [0.4607, 0.2405, 0.5393, 0.2405],
    [0.4714, 0.2025, 0.5286, 0.2025],
    [0.4714, 0.2152, 0.5286, 0.2152],
    [0.4786, 0.2722, 0.5214, 0.2722],
    [0.4714, 0.2722, 0.5286, 0.2722],
    [0.4679, 0.2785, 0.5321, 0.2785],
    [0.475, 0.3165, 0.525, 0.3165],
    [0.4714, 0.2152, 0.5286, 0.2152],
    [0.4464, 0.4051, 0.5536, 0.4051],
    [0.4321, 0.1835, 0.5679, 0.1835],
    [0.4571, 0.3544, 0.5429, 0.3544],
    [0.4714, 0.2532, 0.5286, 0.2532],
    [0.45, 0.2342, 0.55, 0.2342],
    [0.4714, 0.2025, 0.5286, 0.2025],
    [0.4464, 0.2722, 0.5536, 0.2722],
    [0.475, 0.1962, 0.525, 0.1962],
    [0.5, 0.2658, 0.5, 0.2658],
    [0.4714, 0.2532, 0.5286, 0.2532],
    [0.4714, 0.2785, 0.5286, 0.2785],
    [0.4714, 0.2278, 0.5286, 0.2278],
    [0.4679, 0.2532, 0.5321, 0.2532],
    [0.4679, 0.4114, 0.5321, 0.4114],
  ][level];
  const h = portrait ? 0.78 * H : Math.max(H, (W * 941) / 1672),
    w = (h * 1672) / 941;
  const rage = 1 - duel.enemy / duel.boss.life;
  const strength = 0.42 + 0.17 * Math.sin(now * 0.003) + 0.31 * rage + 0.35 * kick;
  const tint = ["#ff590f", "#c6ffff", "#e8f124", "#cd7aff", "#ff310c"][level] || hue;
  const scale = prefs.reduced ? 1 : 1.035 + 0.012 * Math.sin(now * 0.0018) + kick * 0.017;
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(scale, scale);
  for (let i = 0; i < 4; i += 2) {
    let x = (eyes[i] - 0.5) * w,
      y = (portrait ? 0 : (H - h) * 0.3) + eyes[i + 1] * h - H / 2;
    glow(x, y, w * 0.031, tint, Math.min(0.88, strength));
    if (strength > 0.56) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1, 0.054);
      glow(0, 0, w * 0.097, tint, Math.min(0.62, strength - 0.54));
      ctx.restore();
    }
  }
  ctx.restore();
}
function fracture(a) {
  const x = W / 2,
    y = H * (portrait ? 0.37 : 0.43);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = Math.min(1, a * 8) * (1 - a * 0.68);
  glow(x, y, U * (0.24 + a * 0.86), "#ffb537", 0.8);
  for (let j = 0; j < 21; j++) {
    const angle = j * 2.399,
      dx = Math.cos(angle),
      dy = Math.sin(angle);
    let u = x,
      v = y;
    for (let i = 1; i < Math.min(25, 1 + Math.pow(a, 0.61) * 37); i++) {
      const step = U * (0.036 + 0.018 * Math.sin(j * 25)),
        offset = Math.sin(i * 53 + j * 78) * U * 0.023;
      let nx = x + step * i * dx + dy * offset,
        ny = y + step * i * dy - dx * offset;
      line(u, v, nx, ny, U * 0.006 * (1 - i / 27), "#f63b1555");
      line(u, v, nx, ny, U * 0.002 * (1 - i / 29), "#ffecaf");
      u = nx;
      v = ny;
    }
  }
  ctx.restore();
}
function draw(now) {
  const dt = Math.max(0, Math.min(0.045, (now - oldTime) * 0.001));
  oldTime = now;
  ctx.clearRect(0, 0, W, H);
  const fight = view === "fight",
    t = fight ? time() : 0,
    still = prefs.reduced;
  let home = view === "home",
    hue = home && prefs.chapter < 3 ? "#ff6a20" : keepers[level].hue;
  if (fight) {
    if (!casting) duel.update(t, (inputQueueMs / 1000) * duel.beat / music.beat);
    if (run) trialFrame(t);
    music.heat = 1 - duel.enemy / duel.boss.life;
    if (!still) {
      let mag = kick * U * 0.006;
      art.style.transform =
        "translate(" +
        Math.sin(now * 0.12) * mag +
        "px," +
        Math.cos(now * 0.097) * mag +
        "px) scale(" +
        (1.035 + 0.012 * Math.sin(now * 0.0018) + kick * 0.017) +
        ")";
    }
    ctx.globalCompositeOperation = "lighter";
    let beat = Math.pow(1 - Math.abs(Math.sin((t / duel.beat) * Math.PI)), 3);
    glow(W / 2, H * (portrait ? 0.37 : 0.43), U * 0.41, hue, 0.09 + 0.17 * beat);
    if (!still && (!run || duel.boss.art === keepers[level].art)) aura(now, t, hue);
    ctx.globalCompositeOperation = "source-over";
  }
  if (home) {
    ctx.globalCompositeOperation = "lighter";
    glow(
      W * (portrait ? 0.6 : 0.755),
      H * (portrait ? 0.44 : 0.594),
      U * 0.33,
      ["#ff3e08", "#00cbe6", "#ffb33f", "#4ebfeb", "#9dbf45", "#ff391e", "#ffc259", "#aaa092", "#ffeeaa"][
        prefs.chapter
      ],
      0.095 + 0.052 * Math.sin(now * 0.0026),
    );
    ctx.globalCompositeOperation = "source-over";
  }
  if (!still) {
    for (const a of ambient) {
      a.y -= dt * (0.009 + 0.046 * a.s);
      if (a.y < -0.01) {
        a.y = 1.02;
        a.x = Math.random();
      }
      let x = W * a.x + Math.sin(a.seed + now * 0.00054) * U * 0.046,
        y = H * a.y;
      let r = (0.5 + a.s ** 4 * 2.35) * Math.min(1.45, U / 620);
      ctx.globalAlpha = (0.46 + 0.33 * Math.sin(a.seed + now * 0.003)) * (fight || a.x > 0.45 ? 1 : 0.48);
      if (a.s > 0.87) glow(x, y, r * 5, hue, 0.42);
      if (prefs.chapter >= 3) {
        ctx.save();
        const ch = prefs.chapter;
        ctx.translate(ch === 6 ? (x + now * 0.07 * a.s) % W : x, [3, 4, 5, 7].includes(ch) ? H - y : y);
        ctx.rotate(a.seed + now * 0.0015 * a.s);
        ctx.fillStyle = ["#dffbff", "#b5de5e", "#ff6274", "#ffcb70", "#ffeace", "#ffecc4"][ch - 3];
        if (ch === 4 || ch === 5) {
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 2.7, r, 0, 0, TAU);
          ctx.fill();
        } else if (ch === 3 || ch === 8) {
          ctx.fillRect(-r * 1.6, -0.4, r * 3.2, 0.9);
          ctx.fillRect(-0.44, -r * 1.6, 0.9, r * 3.2);
        } else if (ch === 7) ctx.fillRect(-r, -r * 1.6, 2 * r, 3.2 * r);
        else ctx.fillRect(-r, 0, r * 1.5, r);
        ctx.restore();
      } else if (prefs.chapter === 1) {
        ctx.beginPath();
        ctx.arc(x, y, r * 1.35, 0, TAU);
        ctx.strokeStyle = "#a5eaff";
        ctx.lineWidth = 0.85;
        ctx.stroke();
      } else if (prefs.chapter === 2) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(now * 0.002 + a.seed);
        ctx.fillStyle = "#ffcc83";
        ctx.fillRect(-r, -r, r * 2, r * 2);
        ctx.restore();
      } else line(x, y, x + r * 0.6, y - r * 1.72, r, a.s > 0.92 ? "#ffdf9a" : hue);
    }
    ctx.globalAlpha = 1;
  }
  // Bright counterattacks pass behind incoming notes.
  for (let j = slashes.length - 1; j >= 0; j--) {
    let a = slashes[j];
    a.t += dt * 3.6;
    if (a.t >= 1) {
      slashes.splice(j, 1);
      continue;
    }
    const x = a.x,
      y = a.y,
      ex = W * 0.5 + U * 0.16 * a.side,
      ey = H * 0.22;
    ctx.save();
    ctx.globalAlpha = (1 - a.t) ** 2;
    ctx.shadowColor = a.hue;
    ctx.shadowBlur = 21;
    if (a.arm) {
      weaponTrail(a, x, y, ex, ey);
      ctx.restore();
      continue;
    }
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(W * 0.42, H * 0.51, ex, ey);
    ctx.quadraticCurveTo(W * 0.45, H * 0.57, x, y);
    ctx.fillStyle = "#fffbcf";
    ctx.fill();
    ctx.restore();
  }
  if (fight) {
    if (duel.win && !still) fracture(Math.min(1, (now - duel.finishedAt) / 780));
    else if (run) trialArena(t, now);
    else arena(t, now);
  }
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    s.t -= dt;
    if (s.t <= 0) {
      sparks.splice(i, 1);
      continue;
    }
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vy += U * 1.52 * dt;
    if (!still) line(s.x, s.y, s.x + s.vx * 0.028, s.y + s.vy * 0.028, Math.min(2, s.t * 11), s.c);
  }
  if (fight && !casting) drawLandings(t);
  if (flash > 0.001 && !still) {
    ctx.globalAlpha = flash;
    ctx.fillStyle = flashColor;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }
  kick *= Math.exp(-dt * 12);
  flash *= Math.exp(-dt * 14);
  toastTime -= dt;
  for (let i of lanes) pulse[i] = Math.max(0, pulse[i] - dt * 3.65);
  requestAnimationFrame(draw);
}
