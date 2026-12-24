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
function label(text, x, y, size, color, face = "Baloo") {
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.font = "800 " + size + "px " + face;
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
  flash = force * 0.042;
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
  if (force >= 1 && force !== 1.35) slashes.push({ x, y: Y, t: 0, hue, side: l === 0 ? 1 : -1 });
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
  const hue = active ? bladeColor(n) : "#ffce74",
    intense = active && d <= duel.window;
  const stroke = pulse[l] > 0.15 ? colors[l] : hue;
  ctx.save();
  ctx.translate(x, Y);
  ctx.scale(R, R);
  if (active || pulse[l] > 0.02) glow(0, 0, 1.98, stroke, 0.27 + pulse[l] * 0.55 + (intense ? 0.32 : 0));
  ctx.beginPath();
  ctx.arc(0, 0, 0.91, 0, TAU);
  ctx.fillStyle = "#763852";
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

  for (let j = 0; j < 12; j++) {
    dot(0, 0.91, 0.032, "#fffde0");
    ctx.rotate(TAU / 12);
  }
  ctx.restore();
  if (active && n.ice && n.state === 1 && n.end - t <= duel.frostWindow) ring(1.25, "#fff", 0.09);
  if (pulse[l]) ring(1.9 - pulse[l], "#ffecb6", 0.055 * pulse[l]);
  if (active && n.phantom) {
    for (const s of [-1, 1]) line(-0.35, s * 0.35, 0.35, -s * 0.35, 0.14, stroke);
  } else {
    dot(0, 0, 0.61, "#fff2dc");
    dot(0, 0, 0.53, intense ? "#fff8eb" : "#ffdcc5");
    dot(0, 0, 0.37, "#fff8eb");
  }
  ctx.restore();
  const key = byTouch ? ["LINKS", "MITTE", "RECHTS"][l] : ["A", "S", "D"][l];
  label(key, x, Y + R * 1.52, Math.min(H * 0.041, Math.max(14, U * 0.035)), "#f9dca4");
}
function cue(n, t) {
  if (n.ice) return !n.state ? "FROST" : n.end - t <= duel.frostWindow ? "LOSLASSEN" : "HALTEN";
  if (n.run) return "BLATT  " + n.run + " / 3";
  if (n.mask) return n.time - t > duel.lead * 0.56 ? "BONBON" : "HIER!";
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
            ? "STERN"
            : "TIPPEN";
}
// A daily or cursed attack retains its own shape. An accepted hold always
// shows its release cue, even if the approaching attack was hidden.
function veilOpacity(n, t) {
  if (!(n.ink || n.fading) || n.state === 1) return 1;
  const left = n.time - t - duel.beat * [0.32, 0.56, 0.73][duel.mode];
  return Math.max(0, Math.min(1, left / (duel.beat * 0.18)));
}
function ingredientOpacity(n, t) {
  const guide = typeof prefs !== "undefined" && prefs.guides;
  return Math.max(guide ? 0.52 : 0, veilOpacity(n, t));
}
function veiled(n, t) {
  return ingredientOpacity(n, t) === 0;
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

    for (const k of [-1, 1]) poly([k * 0.31, 0, k * 0.83, -0.39, k * 0.83, 0.39], hue, "#fff", 0.038);
    dot(0, 0, 0.49, "#e42575", "#fff");
    for (let j = -1; j < 2; j++) line(j * 0.22 - 0.08, -0.32, j * 0.22 + 0.08, 0.32, 0.11, "#ffbfed");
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
  return n.phantom ? "#cf78ff" : n.echo ? "#edf4ff" : n.gold ? "#ffca46" : n.hold ? "#66e9ff" : "#ff90a4";
}
function mixMask(n, x, z, p) {
  const turn = Math.max(0, Math.min(1, (p - 0.27) / 0.19));
  const origin = laneX(n.from);
  const target = origin + (x - origin) * turn;
  return W / 2 + (target - W / 2) * (0.54 + 0.46 * z);
}
const ingredients = typeof Image === "undefined" ? null : new Image();
if (ingredients) ingredients.src = "ingredients.webp";
function drawIngredient(n, t, p, size, hue, dx, dy) {
  const tile = n.ice
    ? 5
    : n.run
      ? 6
      : n.mask
        ? 7
        : n.sun
          ? 8
          : n.ink
            ? 9
            : n.phantom
              ? 4
              : n.echo
                ? 3
                : n.hold
                  ? 2
                  : n.gold
                    ? 1
                    : 0;
  const moving = !prefs.reduced;
  const phase = p * 7 + n.time * 4;
  const r = size * (n.mask ? 1.06 : n.run ? 0.81 : n.ice ? 0.95 : 0.87);
  glow(0, 0, r * 1.6, hue, n.state === 1 ? 0.7 : 0.38);
  if (n.hold) {
    const left = Math.max(0, Math.min(1, (n.end - t) / (n.end - n.time)));
    if (!n.ice) {
      ctx.save();
      ctx.rotate(-Math.atan2(dx, dy));
      const tail = Math.hypot(dx, dy) * 0.56 * left;
      ctx.lineCap = "round";
      line(0, 0, 0, -tail, r * 0.47, "#fff9e6");
      line(0, 0, 0, -tail, r * 0.37, "#1099d5");
      line(-r * 0.06, 0, -r * 0.06, -tail, r * 0.14, "#85faff");
      ctx.restore();
    }
    if (n.state === 1) {
      ring(size * 1.03, "#194b78", size * 0.14);
      ring(size * 1.03, "#d4ffff", size * 0.1, -TAU / 4, TAU * (left - 0.25));
    }
  } else if (moving && !n.phantom) {
    for (let j = 0; j < 3; j++) {
      const age = (p * 3 + j / 3) % 1;
      const x = -dx * age * 0.17 + size * Math.sin(phase + j * 7) * 0.43;
      const y = -dy * age * 0.17 - size * 0.57;
      star(x, y, size * 0.14 * (1 - age), j === 1 ? hue : "#fff6bf");
    }
  }
  ctx.save();
  if (moving && !n.phantom && !n.echo && !n.hold)
    ctx.rotate(n.sun ? 1.2 * p : Math.sin(phase) * (n.mask ? 0.39 : 0.18));
  ctx.shadowColor = "#4a1236b3";
  ctx.shadowOffsetY = size * 0.085;
  ctx.shadowBlur = size * 0.13;
  ctx.drawImage(ingredients, (tile % 4) * 256, Math.floor(tile / 4) * 256, 256, 256, -r, -r, r * 2, r * 2);
  ctx.restore();
  if (n.echo || tile === 2) {
    ctx.scale(size, size);
    if (n.echo) {
      for (let j = 0; j < 3 - n.echo; j++) {
        const y = n.echo === 2 ? 0 : (j - 0.5) * 0.34;
        poly(
          [-0.32, y - 0.17, 0, y, 0.32, y - 0.17, 0.32, y + 0.035, 0, y + 0.23, -0.32, y + 0.035],
          "#403261",
        );
      }
    } else
      for (const j of [-1, 1]) {
        line(0.14 * j, -0.23, 0.14 * j, 0.23, 0.18, "#0685ae");
        line(0.14 * j, -0.23, 0.14 * j, 0.23, 0.115, "#fff");
      }
  } else if (moving && !n.phantom) {
    const glint = Math.max(0, Math.sin(phase * 1.6));
    star(-r * 0.49, -r * 0.51, r * 0.18 * glint, "#fffdec");
  }
}
function blade(n, t) {
  const l = n.lane,
    p = Math.min(1, (t - n.time) / duel.lead + 1);
  const visibility = ingredientOpacity(n, t);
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
  if (ingredients?.naturalWidth) {
    drawIngredient(n, t, p, size, hue, x - sx, Y - sy);
    ctx.restore();
    return;
  }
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
  if (n.hold) {
    ctx.rotate(-Math.atan2(x - sx, Y - sy));
    const len = d * 0.63 * Math.max(0, Math.min(1, (n.end - t) / (n.end - n.time)));
    ctx.lineCap = "round";
    line(0, 0, 0, -len, size * 0.52, "#18a5cd");
    line(-size * 0.06, 0, -size * 0.06, -len, size * 0.22, "#c0faff");
    if (n.state === 1) ring(size * 1.12, "#fff", size * 0.09, -TAU / 4, TAU * (len / (d * 0.63) - 0.25));
  }
  ctx.scale(size, size);
  ctx.shadowColor = "#662443";
  ctx.shadowBlur = size * 0.22;
  if (n.gold) {
    star(0, 0, 0.85, "#ffba16");
    star(-0.025, -0.03, 0.54, "#ffea70");
  } else if (n.hold || n.echo) {
    dot(0, 0, 0.64, n.hold ? "#13bce8" : "#b3c6e8", "#fff");
    if (n.echo)
      for (let j = 0; j < 3 - n.echo; j++) {
        const y = n.echo === 2 ? 0 : (j - 0.5) * 0.37;
        poly(
          [-0.33, y - 0.19, 0, y, 0.33, y - 0.19, 0.33, y + 0.02, 0, y + 0.23, -0.33, y + 0.02],
          "#363563",
        );
      }
    else for (let j of [-1, 1]) line(0.17 * j, -0.24, 0.17 * j, 0.24, 0.14, "white");
  } else {
    ctx.rotate(-0.16);
    berry(0, 0, 1.08);
  }
  ctx.restore();
}
function dot(x, y, r, fill, border) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
  if (border) {
    ctx.lineWidth = r * 0.11;
    ctx.strokeStyle = border;
    ctx.stroke();
  }
}
function star(x, y, r, c) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    let a = (TAU * i) / 10,
      l = i % 2 ? r * 0.51 : r;
    pts.push(x + Math.sin(a) * l, y - Math.cos(a) * l);
  }
  poly(pts, c, "#fff7ce", r * 0.065);
}
function berry(x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(r, r);
  ctx.beginPath();
  ctx.moveTo(0, 0.68);
  ctx.bezierCurveTo(-0.53, 0.47, -1.02, -0.58, 0, -0.48);
  ctx.bezierCurveTo(1.02, -0.58, 0.53, 0.47, 0, 0.68);
  ctx.fillStyle = "#fb2446";
  ctx.fill();
  ctx.strokeStyle = "#fff3ca";
  ctx.lineWidth = 0.055;
  ctx.stroke();
  poly(
    [
      -0.48, -0.64, -0.13, -0.54, 0, -0.82, 0.13, -0.54, 0.5, -0.62, 0.21, -0.37, 0.34, -0.24, 0, -0.31,
      -0.27, -0.18, -0.21, -0.37,
    ],
    "#62c840",
    "#fff5bc",
    0.037,
  );
  for (const [a, b] of [
    [-0.27, -0.06],
    [0.24, -0.08],
    [0, 0.06],
    [-0.13, 0.25],
    [0.13, 0.25],
  ])
    dot(a, b, 0.055, "#ffe896");
  ctx.restore();
}
// Judgement stays immediate. Only the artwork travels the last few pixels
// after an early input, so it cannot consume a second tap or obscure the next beat.
function finishFlight(n, t) {
  if (duel.kind === "answer" || n.state !== 2 || n.time < t - 0.035 || veiled(n, t)) return;
  landings.push({ note: n, start: t, arrival: Math.max(t, n.time) });
}
function drawLandings(t) {
  for (let i = landings.length - 1; i >= 0; i--) {
    const { note, start, arrival } = landings[i];
    const fade = Math.max(0, t - arrival) / 0.07;
    if (fade >= 1) {
      landings.splice(i, 1);
      continue;
    }
    const progress = t >= arrival ? 1 : Math.max(0, (t - start) / (arrival - start));
    ctx.save();
    ctx.globalAlpha = 1 - fade;
    blade(note, start + (note.time - start) * progress);
    ctx.restore();
  }
}
function arena(t, now) {
  const notes = duel.done ? [] : duel.notes.filter((n) => duel.visibleAt(n, t)),
    first = notes[0];
  for (const l of lanes) {
    const x = laneX(l),
      sx = W / 2 + (x - W / 2) * (duel.boss.cross ? -0.48 : 0.24),
      sy = H * (portrait ? 0.39 : 0.44);
    let rail = ctx.createLinearGradient(0, sy, 0, Y);
    rail.addColorStop(0, "#00000000");
    rail.addColorStop(1, "#592149ae");
    poly([sx - R * 0.17, sy, sx + R * 0.17, sy, x + R, Y, x - R, Y], rail);
    for (const s of [-1, 1]) line(sx + s * R * 0.17, sy, x + s * R, Y, 1, "#ffe6c479");
    sigil(l, t, first);
  }
  for (let i = notes.length - 1; i >= 0; i--) blade(notes[i], t);
  let b = t / duel.beat;
  if (b < 2.1 && !duel.done) {
    label("BEREIT", W / 2, H * 0.56, U * 0.053, "#ffdea4", "Baloo");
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
      "Baloo",
    );
    ctx.restore();
  }
}

function showCake(t, now, still) {
  if (["plate", "twins", "wax", "answer"].includes(duel.kind)) return;
  const progress = Math.max(0, 1 - duel.enemy / duel.boss.life),
    unit = H * (portrait ? 0.001 : 0.00114);
  const frosting = [
    "#ff779d",
    "#87432e",
    "#ffac63",
    "#80d7ff",
    "#8cd792",
    "#ff76a7",
    "#ffb33a",
    "#a596f4",
    "#ff72b1",
  ][Math.floor(level / 5)];
  ctx.save();
  ctx.translate(W / 2, H * (portrait ? 0.268 : 0.3));
  const wobble = still ? 0 : 0.022 * Math.cos((t / duel.beat) * TAU);
  ctx.scale(unit * (1 + wobble), unit * (1 - wobble));
  function oval(x, y, w, h, fill) {
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, 0, TAU);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  oval(0, 4, 103, 23, "#92404c");
  oval(0, 0, 103, 22, "#ffce60");
  oval(0, -2, 99, 21, "#fff8e4");
  oval(0, -3, 90, 18, "#ffcbb2");
  for (let j = 0; j < 3; j++) {
    const amt = Math.min(1, Math.max(0, progress * 3.5 - j + (j === 0 ? 0.12 : 0)));
    if (!amt) continue;
    const r = 80 - j * 14,
      y = -5 - 29 * j,
      h = amt * 29;
    const grad = ctx.createLinearGradient(-r, 0, r, 0);
    grad.addColorStop(0, "#ce6a31");
    grad.addColorStop(0.33, "#ffdd87");
    grad.addColorStop(1, "#e77637");
    oval(0, y, r, r * 0.18, grad);
    ctx.fillStyle = grad;
    ctx.fillRect(-r, y - h, r * 2, h);
    oval(0, y - h + 5, r, r * 0.19, frosting);
    for (let a = 0; a < 11; a++) {
      const dx = (r * (a - 5)) / 5.5;
      oval(dx, y - h + Math.sqrt(r * r - dx * dx) * 0.18, r * 0.1, 9 + (a % 3) * 3, frosting);
    }
    oval(0, y - h, r + 1, r * 0.19, "#fff7df");
    for (let a = 0; a < 8; a++) {
      const ang = (a * TAU) / 8 + (still ? 0 : t * 0.42);
      const x = Math.cos(ang) * r * 0.85,
        yy = y - h + Math.sin(ang) * r * 0.145;
      oval(x, yy, 7, 5, "#ffdebe");
      oval(x, yy - 3, 6, 6, "white");
      if (progress * 3 > j + 0.45) berry(x, yy - 12, 9);
    }
  }
  if (progress > 0.89) star(0, -117, 21, "#ffb921");
  ctx.restore();
}
function celebrate(now) {
  const t = (now - duel.finishedAt) / 780;
  for (let j = 0; j < 64; j++) {
    const a = j * 2.4,
      r = U * t * (0.4 + (j % 8) * 0.09);
    star(
      W / 2 + Math.cos(a) * r,
      H * 0.28 + Math.sin(a) * r + H * 0.5 * t * t,
      R * (0.085 + (j % 5) * 0.026),
      ["#ffaf33", "#ff658e", "#7cffe1"][j % 3],
    );
  }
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
    if (!casting) duel.update(t, (inputQueueMs / 1000) * (duel.beat / music.beat));
    if (run) trialFrame(t);
    music.heat = 1 - duel.enemy / duel.boss.life;
    if (!still) {
      let mag = kick * U * 0.0015;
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

  if (fight) showCake(t, now, still);
  for (let j = slashes.length - 1; j >= 0; j--) {
    let a = slashes[j];
    a.t += dt * 3.6;
    if (a.t >= 1) {
      slashes.splice(j, 1);
      continue;
    }

    if (still) continue;
    for (let j = 0; j < 6; j++) {
      const z = Math.max(0, a.t - j * 0.037);
      const x = a.x + (W * 0.5 - a.x) * z + Math.sin(z * Math.PI) * a.side * U * 0.09;
      const y = a.y + (H * 0.24 - a.y) * z - U * 0.09 * Math.sin(z * Math.PI);
      star(x, y, R * (0.19 - j * 0.025), a.arm ? arms[a.arm][3] : a.hue);
    }
  }
  if (fight) {
    if (duel.win && !still) celebrate(now);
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
