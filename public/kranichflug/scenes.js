"use strict";
// Foreground ink layers use the same perspective and crossing times as the course.
function drawnBird(x, y, r, t, color) {
  const f = sin(t * 5) * 0.51;
  at(x, y, r, () => {
    for (const d of [-1, 1]) {
      poly(color, 0, 0.13, d * 0.58, f * 0.51, d * 1.1, f - 0.23, d * 0.55, f * 0.51 - 0.19, d * 0.21, -0.13, 0, 0);
    }
    poly(color, -0.09, 0.24, 0, -0.35, 0.09, 0.24);
  });
}
function hazard(kind, x, y, r, t) {
  if (!kind || kind === "mask") {
    C.drawImage(mask, x - 1.11 * r, y - 1.17 * r, 2.22 * r, 2.32 * r);
    return;
  }
  at(x, y, r, () => {
    if (kind === "flock") {
      for (let i = 0; i < 5; i++) {
        const n = i - 2;
        drawnBird(n * 0.39, Math.abs(n) * 0.32 - 0.33, 0.48, t + i, "#211f2c");
      }
    } else if (kind === "bamboo") {
      C.rotate(0.11 * sin(t * 3));
      for (let j = -1; j < 2; j++) {
        rect("#16372e", -0.25, j * 0.68 - 0.38, 0.51, 0.66);
        rect("#649044", -0.18, j * 0.68 - 0.36, 0.19, 0.61);
        rect("#a9b45c", -0.29, j * 0.68 - 0.42, 0.56, 0.05);
        for (const d of [-1, 1])
          poly(
            "#253f29",
            0,
            j * 0.57,
            d * 0.56,
            j * 0.57 - 0.34,
            d * 1.08,
            j * 0.57 - 0.42,
            d * 0.64,
            j * 0.57 - 0.16,
          );
      }
    } else if (kind === "ice") {
      poly("#184663", -0.79, -0.56, -0.23, -1, 0.73, -0.78, 0.44, 0.06, -0.07, 1.24);
      poly("#84e0ff", -0.67, -0.51, -0.22, -0.92, 0.1, -0.38, -0.07, 1.09);
      poly("#efffff", 0.1, -0.38, 0.67, -0.73, -0.07, 1.09);
      poly("#2a6a87", -0.6, -0.54, -0.22, -0.2, -0.08, 0.64);
    } else if (kind === "bolt") {
      glow(0, 0, 1.35, "#93b7ffbe");
      line("#43286a", 0.32, 0.42, -1.16, -0.51, 0.19, 0.32, -0.1, -0.4, 1.04);
      line("#fffdd1", 0.15, 0.42, -1.16, -0.51, 0.19, 0.32, -0.1, -0.4, 1.04);
    } else {
      C.rotate(kind === "star" ? -0.58 : 0.13);
      const flame = kind === "star" ? "#ead2ff" : "#ff8b18";
      poly(flame, -0.56, 0.04, -0.48, -1.12, -0.14, -0.6, 0.12, -2.16, 0.5, -0.87, 0.63, 0.1);
      glow(0, 0, 1.5, flame + "bb");
      poly("#371933", -0.7, -0.14, -0.26, -0.64, 0.52, -0.43, 0.68, 0.19, 0.24, 0.8, -0.52, 0.41);
      poly(flame, -0.61, -0.11, -0.23, -0.52, 0.4, -0.37, -0.29, -0.15, 0.01, 0.62);
      oval("#fff6a4", -0.3, -0.24, 0.15);
    }
    line("#db321e", 0.075, -0.28, 0.86, 0, 1.07, 0.28, 0.86);
  });
}
function wall(e, x, k, t) {
  const gap = gateLimit(e, t) * X * k,
    y = Y + (flightY(ringH(e, t)) - Y) * k;
  const h = H * k * 0.52,
    wood = e.region === 3 ? "#224836" : "#711f23";
  for (const d of [-1, 1]) {
    const edge = x + d * gap;
    const width = X * k * 0.18;
    poly(P[8], edge, y - h, edge + d * width, y - h, edge + d * width * 1.18, y + h, edge, y + h);
    rect(wood, edge, y - h, d * width * 0.75, h * 2);
    rect("#fdd083", edge, y - h, d * width * 0.065, h * 2);
    for (let j = -3; j <= 3; j++) {
      rect("#181e29", edge, y + (h * j) / 4, d * width * 1.1, h * 0.028);
      rect("#cca466", edge, y + (h * j) / 4, d * width * 0.83, h * 0.009);
    }
    for (let j = 0; j < 3; j++) {
      const a = clamp(1.3 - e.time + t, 0, 1);
      oval(
        wood,
        edge + d * width * (0.3 + j * 0.23),
        y - h + h * a * (0.7 + 0.3 * j),
        width * 0.1,
        width * 0.23,
        j + t * 4,
      );
    }
  }
}
function prizeMark(e, x, y, r, t) {
  if (e.gold) {
    at(x, y, r, () => {
      C.rotate(t * 0.7);
      for (let j = 0; j < 16; j++) {
        C.rotate(TAU / 16);
        poly("#a34c0c", -0.145, 1.06, 0, j % 2 ? 1.42 : 1.67, 0.145, 1.06);
        poly("#fff286", -0.1, 1, 0, j % 2 ? 1.38 : 1.58, 0.1, 1);
      }
    });
  }
  if (e.feather && !(book.feathers[s.level] & e.feather)) {
    at(x, y - r * 1.34, clamp(r * 0.6, 7, 26), () => {
      C.rotate(0.3 + sin(t * 4) * 0.26);
      glow(0, 0, 1.6, "#fff4aaed");
      poly("#2c5146", -0.26, 0.69, -0.55, 0.18, -0.46, -0.57, 0.37, -1.27, 0.53, -0.42, 0.19, 0.25);
      poly(
        "#fffdea",
        -0.26,
        0.56,
        -0.46,
        0.17,
        -0.37,
        -0.52,
        0.34,
        -1.15,
        0.4,
        -0.49,
        0.18,
        -0.08,
        0.31,
        -0.1,
        0.09,
        0.24,
      );
      line("#b72a18", 0.1, -0.48, 1, 0.25, -0.9);
    });
  }
}
function windLines(s) {
  const wind = windForce(s);
  if (!wind) return;
  const [x, y] = wind;
  at(W * 0.5, H * 0.29, Math.min(U * 0.047, 31), () => {
    C.rotate(Math.atan2(-y, x));
    C.lineCap = "round";
    for (let i = -1; i <= 1; i++) {
      const n = (s.t * 3 + i * 0.3) % 1;
      const shift = -1.85 + 1.35 * n;
      for (const [color, width] of [
        ["#213445aa", 0.22],
        ["#fff6bb", 0.105],
      ]) {
        line(color, width, shift, i * 0.53, shift + 1.99, i * 0.53);
        line(color, width, shift + 1.62, i * 0.53 - 0.25, shift + 1.99, i * 0.53, shift + 1.62, i * 0.53 + 0.25);
      }
    }
  });
  for (let i = 0; i < 19; i++) {
    const f = ((i * 0.397 + s.t * 2) % 1) - 0.5;
    const u = W * (0.5 + 0.47 * sin(i * 38)) + W * x * f,
      v = H * (0.51 + 0.3 * cos(i * 68)) - H * y * f;
    line("#fffbe1ad", 1.3, u, v, u + U * x * 0.28, v - U * y * 0.28);
  }
}
function companions(state, t, size) {
  const bird = guideBird(state);
  if (bird) {
    const x = W * 0.5 + (bird[0] - 0.18 * state.pos) * X,
      y = flightY(bird[1]) - size * 0.6;
    if (state.drafting) C.drawImage(haze, x - size * 0.72, y - size * 0.72, size * 1.44, size * 1.44);
    for (const d of [-1, 1])
      line(
        state.drafting ? "#c2ffdb" : "#fff7ddae",
        2,
        x + d * size * 0.14,
        y,
        x + d * size * 0.45,
        y + size * 0.92,
      );
    drawnBird(x, y, size * 0.31, t, "#18222f");
    drawnBird(x, y - 1.5, size * 0.29, t, "#ffffed");
  }
  if (book.ghost && state.record) {
    const point = ghostAt(state.record.path, state.elapsed);
    if (point) {
      const x = W * 0.5 + (point[0] - 0.18 * state.pos) * X,
        y = flightY(point[1]);
      C.save();
      C.globalAlpha = 0.64;
      glow(x, y, size * 0.76, "#87fffba6");
      crane(t, x, y, size, clamp(point[2], -0.48, 0.48), null, false, 0, robes[3]);
      C.restore();
    }
  }
}
function secretPass(state) {
  const path = state.tunnel;
  if (!path || state.t > path.end + 0.65) return;
  const a = clamp(Math.min((state.t - path.start) * 2, (path.end + 0.65 - state.t) * 1.6), 0, 1);
  const t = state.t;
  C.save();
  C.globalAlpha = a;
  rect(path.water ? "#2d7f927a" : "#0b102b9e", 0, 0, W, H);
  for (let i = 0; i < 65; i++) {
    const h = H * (0.06 + 0.23 * (1 + sin(i * 13.9)) * 0.5);
    const x = (W * i) / 64,
      w = W * 0.045;
    if (path.water) {
      const y = H * ((t * 1.34 + i * 0.74) % 1);
      rect("#ddffff75", x, 0, w * 0.5, h);
      rect("#f5ffff9a", x, y - H * 0.24, w * 0.08, H * 0.23);
      oval("#f3ffff4e", x, H * 0.95, w, H * 0.08);
    } else {
      poly("#192039", x - w, 0, x + w, 0, x, h);
      poly("#493870", x - w, 0, x, h, x - w * 0.1, h * 0.51);
    }
  }
  for (const side of [-1, 1])
    for (let i = 0; i < 14; i++) {
      const z = (t * 0.44 + i * 0.27) % 1,
        x = W * (0.5 + side * (0.29 + z * 0.32)),
        y = H * (0.5 + 0.48 * sin(i * 14));
      if (path.water) oval("#eaffff99", x, y, z * U * 0.018, z * U * 0.06, 0.1);
      else
        at(x, y, U * (0.012 + z * 0.059), () => {
          C.rotate(side * 0.53);
          poly("#835db1", -0.67, 0.82, 0, -1.5, 0.57, 0.3, 0.2, 1.3);
          poly("#7be6fc", -0.67, 0.82, 0, -1.5, 0.02, 0.56);
          line("#fff1ff", 0.05, 0, -1.5, 0.02, 0.56);
        });
    }
  C.restore();
}
// The spine follows a delayed travelling wave. Each scale and the head
// turn into its tangent, even as the leading whiskers follow a new gate.
function inkDragon(t, state) {
  const upcoming = state.events[state.next];
  const previous = state.events[state.next - 1];
  const fraction =
    upcoming && previous ? clamp((state.t - previous.time) / (upcoming.time - previous.time), 0, 1) : 1;
  const f = fraction * fraction * (3 - 2 * fraction);
  const follow = upcoming
    ? ringX(upcoming, upcoming.time) * f + (previous ? ringX(previous, previous.time) * (1 - f) : 0)
    : 0;
  const x = W * (0.53 + 0.13 * sin(t * 0.71) + 0.25 * follow);
  const y = H * (0.245 + 0.068 * sin(t * 1.72) - 0.048 * (upcoming ? ringH(upcoming, state.t) : 0));
  const scale = Math.min(U * 0.069, W * 0.058);
  function spine(i) {
    const f = i / 65,
      a = t * 1.72 - i * 0.124;
    return [
      x - W * f * 0.81 + scale * sin(f * 9) * 0.95,
      y + scale * ((sin(a) - sin(t * 1.72)) * 1.28 + f * 0.4 + sin(i * 0.28) * f * 0.28),
    ];
  }
  for (let i = 65; i >= 1; i--) {
    const [u, v] = spine(i),
      [a, b] = spine(i - 1);
    const r = scale * (0.48 - 0.39 * (i / 65) ** 2);
    line("#171e30", r * 1.75, u, v, a, b);
    at(u, v, r, () => {
      C.rotate(Math.atan2(b - v, a - u));
      poly("#101929", 0.54, -0.54, -1.03, -1.71 - 0.31 * sin(i + t * 5), -0.7, -0.64);
      line("#d1944c", 0.06, 0.53, -0.51, -0.98, -1.64);
      oval("#142233", 0, 0, 1.18, 0.98);
      oval("#315057", 0, 0.14, 1.03, 0.67);
      poly("#dec180", -0.71, 0.54, 0.73, 0.61, 0.8, 0.82, 0, 0.98, -0.73, 0.78);
      line("#c5ad75", 0.067, -0.47, -0.76, 0.04, -0.37, -0.43, 0.05);
    });
  }
  at(x, y, scale, () => {
    C.rotate(0.31 * cos(t * 1.72));
    for (const d of [-1, 1]) {
      C.save();
      C.scale(1, d);
      line("#241831", 0.15, -0.05, -0.36, -0.62, -0.99, -1.48, -1.42, -1.81, -2.14);
      line("#ffcc69", 0.085, -0.05, -0.36, -0.62, -0.99, -1.48, -1.42, -1.81, -2.14);
      line("#ffcc69", 0.07, -1.24, -1.29, -1.07, -1.77, -1.3, -1.96);
      for (let q = 0; q < 7; q++) {
        const off = q / 7;
        poly(
          q % 2 ? "#a73926" : "#121a2b",
          0.45,
          -0.2,
          -1.55 + off,
          -0.27,
          -1.38 - off - 0.4 * sin(t * 5 + q),
          -0.04 - off * 1.22,
          0.13,
          -0.86 + off * 0.35,
        );
      }
      poly("#192433", -1, -0.38, -0.16, -0.95, 0.68, -0.54, 1.26, -0.48, 1.46, -0.23, 1.32, 0.08, -0.63, 0.18);
      poly("#3c615b", -0.41, -0.81, 0.42, -0.49, 1.3, -0.4, 0.74, -0.27, 0.1, -0.33);
      poly("#fff0a1", -0.29, -0.66, 0.47, -0.44, 0.14, -0.38);
      oval("#fa4219", 0.1, -0.5, 0.068);
      line("#eac477", 0.046, -0.42, -0.88, 0.5, -0.58, 1.31, -0.45);
      C.restore();
    }
    poly("#7d2223", 0.39, 0.17, 1.67, 0.08, 1.18, 0.41);
    poly("#fff5d5", 0.89, 0.16, 1.1, 0.14, 1, 0.37);
    oval("#141a27", 1.33, -0.16, 0.22, 0.18);
    for (const d of [-1, 1]) {
      C.beginPath();
      C.moveTo(1.13, d * 0.13);
      C.bezierCurveTo(2.72, d * 1.15, -0.62, d * (1.9 + 0.3 * sin(t * 2)), -2.75, d * (1.16 + 0.44 * sin(3 * t)));
      C.strokeStyle = "#ffe596";
      C.lineWidth = 0.043;
      C.stroke();
    }
  });
}
function surge(t, state, progress) {
  const x = W * (0.09 + 0.22 * progress + 0.21 * state.wavePressure),
    y = H * (0.42 + 0.035 * sin(t * 1.7) + (0.09 * state.score) / state.events.length - 0.13 * state.wavePressure);
  at(x, y, Math.min(W * 0.48, U * 0.73), () => {
    for (let n = 0; n < 6; n++) {
      const h = n * 0.036;
      C.beginPath();
      C.moveTo(-2, 1.5);
      C.bezierCurveTo(-0.5, 0.8, -0.52, -0.72 + h, 0.18, -0.34 + h);
      C.quadraticCurveTo(0.36, -0.24 + h, 0.35, -0.04 + h);
      C.bezierCurveTo(0.12, -0.35 + h, -0.36, 0.06 + h, 0.49, 0.35 + h);
      C.lineTo(2, 1.5);
      C.closePath();
      C.fillStyle = ["#f7f3e0", "#6da9aa", "#214967", "#aad1c0", "#396778", "#152944"][n];
      C.fill();
    }
    for (let i = 0; i < 55; i++) {
      const a = i / 54,
        f = (t * 1.42 + i * 0.13) % 1;
      const px = -0.3 + 0.64 * a + 0.17 * f,
        py = -0.44 + 0.94 * (a - 0.41) ** 2 - 0.22 * f + 0.3 * f * f;
      oval("#fff6d8", px, py, 0.008 + 0.021 * (1 - f), 0.013, -0.6);
    }
  });
}
function eruption(t, progress) {
  const x = W * 0.71,
    y = H * (0.35 - 0.13 * progress);
  glow(x, y, U * (0.28 + 0.09 * sin(t * 4)), "#ff6319ba");
  poly("#321b2b", x - U * 0.42, Y, x - U * 0.07, y, x + U * 0.05, y, x + U * 0.43, Y);
  for (let i = 0; i < 7; i++) {
    const dx = U * (i - 3) * 0.06;
    line("#d83213", U * 0.012, x, y, x + dx * 0.42, y * 0.56 + Y * 0.44, x + dx * 0.77, Y - 0.016 * U, x + dx, Y);
    line("#ffbb4b", U * 0.002, x, y, x + dx * 0.42, y * 0.56 + Y * 0.44, x + dx * 0.77, Y - 0.016 * U, x + dx, Y);
  }
  for (let i = 0; i < 58; i++) {
    const f = (t * 0.79 + i * 0.348) % 1;
    const u = x + U * sin(19 * i) * 0.42 * f,
      v = y - U * (0.54 + 0.45 * sin(i * 31)) * f + U * f * f * 0.91;
    oval(i % 3 ? "#ff8b23" : "#ffe9ac", u, v, U * 0.004, U * 0.011, -f * sin(19 * i));
  }
}
function weather(state) {
  const t = state.skyTime,
    last = state.events[state.events.length - 1].time;
  const p = state.run || state.zen ? (1 - cos(t * 0.11)) * 0.5 : clamp(t / last, 0, 1);
  const finale = state.campaign && state.level % 4 === 3;
  const region = state.events[state.next]?.region ?? act;
  const air = 0.5 + 0.5 * sin(t * 0.47 + act * 5);
  C.save();
  C.globalAlpha = 0.16 + 0.62 * (1 - p);
  rect(grad(0, H, "#152952a1", "#53326438", "#261d475e"), 0, 0, W, H);
  C.globalAlpha = p * 0.48;
  rect(grad(0, H, "#ff973678", "#ffd98111", "#ec613a3a"), 0, 0, W, H);
  C.globalAlpha = 1;
  if (finale && act === 0) surge(t, state, p);
  if (finale && act === 1) inkDragon(t, state);
  if (finale && act === 5) eruption(t, p);
  if (finale && act === 8) {
    const y = H * (0.48 - 0.28 * p);
    glow(W * 0.5, y, U * 0.52, "#ffdb7dbb");
    oval("#fff7ce", W * 0.5, y, U * 0.094);
    for (let i = 0; i < 49; i++)
      drawnBird(
        W * (0.5 + 0.47 * sin(i * 4.12)),
        H * (0.3 + 0.19 * sin(i * 7 + t * 0.61)),
        U * (0.009 + 0.009 * p),
        t + i,
        "#542d36",
      );
  }
  if (region === 0) {
    for (let i = 0; i < 5; i++) {
      const a = (i * 0.382 + t * 0.37) % 1,
        x = W * ((i * 0.689 + 0.13 * a) % 1),
        y = H * (0.76 + 0.15 * sin(i * 9) - 0.62 * a * (1 - a));
      at(x, y, U * 0.019, () => {
        C.rotate((a - 0.5) * 2.8);
        oval("#2c2735", 0, 0, 1, 0.37);
        poly("#c04521", -1, 0, -1.62, -0.51, -1.43, 0.51);
        line("#fff1c4", 0.1, 0.08, -0.22, 0.62, -0.17);
      });
    }
  }
  if (region === 1) {
    const e = state.events[state.next];
    if (e)
      for (let i = 0; i < 38; i++) {
        const f = i / 38,
          x = W * 0.5 + X * (ringX(e, e.time) - state.pos * 0.18) * f + U * 0.04 * sin(i * 3 + t * 2),
          y = Y + (flightY(ringH(e, e.time)) - Y) * f + U * 0.037 * cos(i * 12 + t);
        C.drawImage(haze, x - 12, y - 12, 24, 24);
        oval("#fdff97", x, y, 1.6 + 0.7 * sin(i + t * 3));
      }
  }
  if (region === 2 || (finale && act === 2)) {
    const a = finale ? 0.35 + 0.56 * air : 0.12 + 0.54 * air;
    for (let i = 0; i < 10; i++) {
      const y = H * (0.32 + 0.045 * i + 0.04 * sin(t + i));
      C.globalAlpha = a * 0.65;
      rect(grad(y - H * 0.13, y + H * 0.13, "#fbf2df00", "#fbf2dfbb", "#fbf2df00"), 0, y - H * 0.13, W, H * 0.26);
    }
    C.globalAlpha = 1;
    if (finale) reflected(arch, W * 0.5, Y + U * 0.26, U * (0.64 + 0.48 * p), 0.87);
  }
  if (finale && act === 3) {
    for (const d of [-1, 1])
      for (let i = 0; i < 14; i++) {
        const f = (t * 0.31 + i * 0.387) % 1,
          x = W * (0.5 + d * (0.18 + f * 0.45));
        at(x, Y, U * f, () => {
          C.rotate(-d * (0.43 + 0.22 * sin(t * 2 + i)));
          rect("#122e26", -0.022, -1, 0.044, 1.6);
          rect("#709651", -0.012, -1, 0.012, 1.6);
          for (let j = -4; j <= 2; j++) {
            rect("#9eac74", -0.024, j * 0.16, 0.048, 0.009);
            poly("#1d513b", 0, j * 0.16, -d * 0.13, j * 0.16 - 0.045, -d * 0.25, j * 0.16 + 0.04);
          }
        });
      }
  }
  if (region === 4) {
    for (let i = 0; i < (finale ? 38 : 9); i++) {
      const f = (i * 0.652 + t * (finale ? 0.38 : 0.18)) % 1;
      const x = W * (0.5 + 0.49 * sin(i * 7.9)),
        y = H * (0.29 + f * f * 0.85);
      at(x, y, U * (0.016 + 0.088 * f), () => {
        C.rotate(f * 2 + i);
        poly("#92c6e7", -1, 0, -0.63, -1, 0.58, -0.59, 0.77, 0.71, -0.68, 1);
        poly("#e0ffff", -1, 0, -0.63, -1, 0.58, -0.59, 0, 0.16);
        poly("#316495", 0, 0.16, 0.58, -0.59, 0.77, 0.71, -0.68, 1);
      });
    }
  }
  if (region === 6) {
    for (let n = 0; n < 5; n++) {
      const f = (t * 0.065 + n * 0.413) % 1;
      const x = W * (0.5 + (n % 2 ? 1 : -1) * (0.18 + 0.45 * f));
      const y = H * (0.17 + 0.12 * sin(12 * n) + 0.027 * sin(n + t * 0.8));
      const r = U * (0.05 + 0.123 * f);
      at(x, y, r, () => {
        poly("#151c40", -1, 0, -0.7, 0.26, -0.32, 0.37, -0.15, 0.88, 0.13, 0.48, 0.53, 0.27, 1, 0);
        poly("#7865a1", -1, 0, -0.65, 0.17, -0.37, 0.11, -0.16, 0.71, -0.1, 0.07, 0.63, 0.1, 0.79, 0);
        for (let i = 0; i < 6; i++) oval("#413674", 0.7 * sin(i * 3.8), 0.54 + 0.33 * sin(t + i), 0.038, 0.052);
        C.drawImage(islands[(n % 3) * 2], -1, -1.82, 2, 1.88);
        line("#f6dcb1", 0.016, -0.88, 0, 0.92, 0);
      });
    }

    for (let i = 0; i < (finale ? 32 : 8); i++) {
      const f = (i * 0.482 + t * 0.37) % 1,
        u = W * ((i * 0.671 + 0.2 * f) % 1),
        v = H * (f * 0.66 - 0.13);
      line("#fff1b980", 1.6, u - 0.12 * U, v - 0.13 * U, u, v);
      oval("#fff7c0", u, v, 2.4);
    }
    if (finale)
      for (let i = 0; i < 22; i++) {
        const f = (t * 0.29 + i / 22) % 1;
        const x = W * 0.5 + X * sin(f * 6 + state.t * 0.28) * f,
          y = Y + H * f * f * 0.58;
        line("#ffde77aa", U * 0.003, x - X * f, y, x + X * f, y);
        for (const d of [-1, 1]) C.drawImage(haze, x + d * X * f - 25, y - 25, 50, 50);
      }
  }
  if (region === 7) {
    if (t % 4.6 < 0.42) {
      const x = W * (0.5 + 0.34 * sin(Math.floor(t / 4.6) * 9));
      C.globalAlpha = 1 - (t % 4.6) / 0.42;
      for (const [w, col] of [
        [12, "#e3ceff46"],
        [2, "#fff8ff"],
      ])
        line(col, w, x, 0, x - U * 0.12, H * 0.18, x - U * 0.035, H * 0.16, x - U * 0.17, Y);
      C.globalAlpha = 1;
    }
    if (finale)
      for (let i = 0; i < 56; i++) {
        const a = t * 0.72 + i * 3.47,
          rad = U * (0.2 + 0.22 * air + i * 0.004);
        oval(
          i % 2 ? "#d9e8ed61" : "#17193176",
          W * 0.5 + cos(a) * rad * 1.2,
          Y + sin(a) * rad,
          U * 0.19,
          U * 0.038,
          a + 1.6,
        );
      }
  }
  C.restore();
  secretPass(state);
}
