"use strict";
const world = document.querySelector("#world"),
  paper = document.querySelector("#paper");
const TAU = Math.PI * 2,
  sin = Math.sin,
  cos = Math.cos;
const palettes = [
  [
    "#efce9b",
    "#fff1ce",
    "#e33719",
    "#ef9160",
    "#b37758",
    "#766359",
    "#3c5350",
    "#122f36",
    "#071f27",
    "#e6ac75",
    "#376162",
  ],
  [
    "#183452",
    "#b9d1c9",
    "#fff1b7",
    "#97b1b5",
    "#7f95a9",
    "#526783",
    "#314660",
    "#192d4a",
    "#0d1730",
    "#8cabc1",
    "#182e50",
  ],
  [
    "#d77b6c",
    "#fff0b8",
    "#ffedac",
    "#fcab70",
    "#ca7062",
    "#93495a",
    "#512f47",
    "#351f39",
    "#20162e",
    "#fdaf67",
    "#733349",
  ],
  [
    "#498b83",
    "#f0f3bf",
    "#ffdd67",
    "#ed913a",
    "#9dbd82",
    "#78a684",
    "#407c67",
    "#18504c",
    "#08373b",
    "#9ed8a6",
    "#257877",
  ],
  [
    "#334f92",
    "#e2faff",
    "#fffce2",
    "#9edfff",
    "#aecbe7",
    "#819ecd",
    "#5573a8",
    "#284876",
    "#112d55",
    "#a0e3ff",
    "#3669a9",
  ],
  [
    "#431d38",
    "#ff964e",
    "#ffeb7d",
    "#ea450f",
    "#d15630",
    "#922b25",
    "#632333",
    "#39202e",
    "#1c1725",
    "#d84e1d",
    "#702531",
  ],
  [
    "#080e31",
    "#5c629c",
    "#fffbd3",
    "#ffdf98",
    "#525a91",
    "#463c7a",
    "#382c62",
    "#262051",
    "#100e32",
    "#665892",
    "#292058",
  ],
  [
    "#25203e",
    "#b9accc",
    "#e2deff",
    "#9a8dae",
    "#81738f",
    "#615d78",
    "#3f425d",
    "#272d48",
    "#16172b",
    "#77839b",
    "#394466",
  ],
  [
    "#e79962",
    "#fff2bc",
    "#fffac8",
    "#ffe597",
    "#ecaa56",
    "#b57857",
    "#83504a",
    "#533645",
    "#291e30",
    "#edbd5c",
    "#b45c37",
  ],
];
let W, H, D, Y, U, X, C, sky, islands, mask, arch, haze, cover, P, act, seed;
function rng() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
function surface(w, h, draw) {
  const old = C,
    el = document.createElement("canvas");
  el.width = Math.ceil(w);
  el.height = Math.ceil(h);
  C = el.getContext("2d");
  draw();
  C = old;
  return el;
}
function poly(color, ...p) {
  C.beginPath();
  C.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) C.lineTo(p[i], p[i + 1]);
  C.closePath();
  C.fillStyle = color;
  C.fill();
}
function oval(color, x, y, a, b = a, angle = 0) {
  C.fillStyle = color;
  C.beginPath();
  C.ellipse(x, y, a, b, angle, 0, TAU);
  C.fill();
}
function line(color, width, ...p) {
  C.beginPath();
  C.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) C.lineTo(p[i], p[i + 1]);
  C.strokeStyle = color;
  C.lineWidth = width;
  C.stroke();
}
function grad(y, end, ...cols) {
  const g = C.createLinearGradient(0, y, 0, end);
  cols.forEach((v, i) => g.addColorStop(i / (cols.length - 1), v));
  return g;
}
function rect(col, x, y, w, h) {
  C.fillStyle = col;
  C.fillRect(x, y, w, h);
}
function glow(x, y, r, color) {
  const g = C.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + "00");
  rect(g, x - r, y - r, 2 * r, 2 * r);
}
function at(x, y, s, fn) {
  C.save();
  C.translate(x, y);
  C.scale(s, s);
  fn();
  C.restore();
}
function texture() {
  const n = (paper.width = 640);
  paper.height = n;
  const c = paper.getContext("2d"),
    img = c.createImageData(n, n);
  for (let i = 0; i < img.data.length; i += 4) {
    const l = 185 + 70 * rng();
    img.data.set([l, l * 0.985, l * 0.965, 200], i);
  }
  c.putImageData(img, 0, 0);
  paper.style.background = "url(" + paper.toDataURL("image/jpeg", 0.76) + ")";
  c.clearRect(0, 0, n, n);
}
// Broken, tapering brush strokes along a recursively split branch.
function bough(x, y, a, len, r, depth, col) {
  const x1 = x + cos(a + 0.23) * len * 0.46,
    y1 = y + sin(a + 0.23) * len * 0.46;
  const x2 = x1 + cos(a - 0.19) * len * 0.54,
    y2 = y1 + sin(a - 0.19) * len * 0.54;
  const dx = sin(a) * r,
    dy = -cos(a) * r;
  poly(
    col,
    x - dx,
    y - dy,
    x1 - dx * 0.8,
    y1 - dy * 0.8,
    x2 - dx * 0.38,
    y2 - dy * 0.38,
    x2 + dx * 0.38,
    y2 + dy * 0.38,
    x1 + dx * 0.75,
    y1 + dy * 0.75,
    x + dx,
    y + dy,
  );
  if (depth > 0) {
    bough(x2, y2, a + rng() * 0.78 - 0.32, len * 0.74, r * 0.68, depth - 1, col);
    bough(x1, y1, a - 0.42 - rng() * 0.78, len * 0.63, r * 0.48, depth - 1, col);
    if (depth > 1) bough(x2, y2, a + 0.55 + rng() * 0.6, len * 0.49, r * 0.48, depth - 1, col);
    if (r > 2) line("#db925650", r * 0.12, x + dx * 0.6, y + dy * 0.6, x1 + dx * 0.58, y1 + dy * 0.58, x2, y2);
  } else {
    for (let i = 0; i < 16; i++) {
      const xx = x2 + (rng() - 0.5) * 43,
        yy = y2 - rng() * 12;
      oval(col, xx, yy, 5 + rng() * 8, 1 + rng() * 3, rng() * 0.5 - 0.25);
      for (let j = 0; j < 7; j++) {
        const f = rng() * 3.14;
        line(col, 0.85, xx, yy, xx + cos(f) * 12, yy - sin(f) * 8);
      }
    }
  }
}
function pagoda(x, y, s, col, n) {
  at(x, y, s, () => {
    rect(col, -24, -26 * n, 48, 26 * n + 3);
    for (let j = 0; j < n; j++) {
      const l = 54 - 4 * j,
        v = -25 * j;
      rect(col, -l * 0.66, v - 23, 1.32 * l, 25);
      for (let a = -2; a <= 2; a++) rect("#ffc56f", a * 9 - 2, v - 10, 4, 6);
      for (const d of [-1, 1]) {
        poly(
          col,
          0,
          v - 14,
          l * d,
          v - 12,
          (l + 6) * d,
          v - 21,
          l * d * 0.78,
          v - 19,
          l * d * 0.39,
          v - 26,
          0,
          v - 40,
        );
        line("#f4ba6a", 1, 0, v - 14, l * d, v - 13, (l + 6) * d, v - 21);
        line(col, 1, l * d, v - 16, l * d, v - 6);
        oval(col, l * d, v - 6, 1.8);
      }
    }
    const t = -25 * n;
    line(col, 3, 0, t, 0, t - 52);
    for (let k = 0; k < 6; k++) oval(col, 0, t - 18 - 4 * k, 6 - k * 0.6, 1.8);
  });
}
function ridge(index, col) {
  const base = Y * (0.46 + index * 0.13);
  const pts = [];
  function divide(x, y, u, v, r) {
    if (u - x < 2) {
      pts.push(x, y);
      return;
    }
    const m = (x + u) / 2,
      h = (y + v) / 2 + (rng() - 0.5) * r;
    divide(x, y, m, h, r * 0.6);
    divide(m, h, u, v, r * 0.6);
  }
  function high(x) {
    const gap = Math.min(1, Math.abs(x / W - 0.52) * 2.1);
    return Y - (Y - base) * (0.26 + 0.9 * gap) * (0.23 + 0.78 * rng());
  }
  let y = high(0);
  for (let x = 0; x < W;) {
    const u = x + U * (0.05 + rng() * 0.17),
      v = high(u);
    divide(x, y, u, v, U * 0.1);
    x = u;
    y = v;
  }
  poly(grad(base, Y, col, col, P[1] + "55"), ...pts, W, Y + 1, 0, Y + 1);
  for (let j = 0; j < pts.length; j += 2) {
    let x = pts[j],
      h = pts[j + 1];
    if (index >= 2 && rng() < 0.6) {
      const size = rng() * U * 0.016;
      poly(col + "aa", x - size * 0.32, h + 3, x, h - size, x + size * 0.24, h + 2);
    }
    if (j > 2 && pts[j - 1] > h) {
      const l = rng() * (Y - h);
      poly("#ffe1a62a", x, h, x - l * 0.4, h + l, x + 3, h + 8);
    }
  }
  rect(grad(Y * 0.82, Y, P[1] + "00", P[1] + "88"), 0, Y * 0.82, W, Y * 0.18);
}
// Paint the distant scenery once, before the water takes its reflection.
function distantSky(sx, sy, r) {
  if (act === 4) {
    for (let i = 0; i < 220; i++) {
      const u = i / 220,
        x = W * u,
        y = Y * (0.22 + 0.073 * sin(11 * u) + 0.1 * sin(6 * u));
      rect(
        grad(y - 0.22 * Y, y + 0.15 * Y, "#60ffe000", "#6affda80", "#99cbff00"),
        x,
        y - 0.22 * Y,
        W / 219,
        Y * 0.37,
      );
    }
  } else if (act === 5) {
    glow(sx, sy, r * 1.35, "#ff5300ab");
    oval("#321928", sx - r * 0.055, sy - r * 0.052, r * 0.925);
    for (let j = 0; j < 90; j++) {
      const a = j * 2.39,
        d = r * (0.96 + rng() * 0.16);
      oval("#ffd865", sx + cos(a) * d, sy + sin(a) * d, r * 0.012, r * 0.003, a);
    }
  } else if (act === 6) {
    oval("#242450", sx - r * 0.32, sy - r * 0.23, r * 0.96);
    for (let i = 0; i < 10; i++) {
      const x = rng() * W,
        y = rng() * Y * 0.68;
      if (Math.hypot(x - sx, y - sy) < r * 1.35) continue;
      let px = x,
        py = y;
      for (let j = 0; j < 5; j++) {
        const nx = px + U * (0.012 + rng() * 0.052),
          ny = py + U * (rng() - 0.5) * 0.084;
        line("#f6edbb66", 1, px, py, nx, ny);
        glow(nx, ny, 6, "#ffde8a88");
        oval("#fff4d5", nx, ny, 1.9);
        px = nx;
        py = ny;
      }
    }
  } else if (act === 7) {
    for (let i = 0; i < 90; i++)
      oval("#2e2f5052", W * rng(), Y * rng() * 0.45, U * (0.08 + rng() * 0.21), Y * rng() * 0.06);
    for (const dir of [-1, 1]) {
      let px = W * (dir > 0 ? 0.77 : 0.19),
        py = 0.22 * Y;
      for (let j = 0; j < 13; j++) {
        const nx = px + U * (rng() - 0.42) * 0.084,
          ny = py + Y * 0.05;
        line("#e6bcff33", 7, px, py, nx, ny);
        line("#fff1ffde", 1.9, px, py, nx, ny);
        if (j % 4 === 0)
          line("#fff1ffad", 1, px, py, px + dir * U * 0.06, py + Y * 0.14, px + dir * U * 0.08, py + Y * 0.19);
        px = nx;
        py = ny;
      }
    }
  } else if (act === 8) {
    for (let j = 0; j < 48; j++) {
      const a = (j * TAU) / 48;
      poly("#fffbd93a", sx, sy, sx + W * cos(a), sy + W * sin(a), sx + W * cos(a + 0.045), sy + W * sin(a + 0.045));
    }
  }
}

function landmark(i) {
  if (act === 3) {
    for (let j = 0; j < 15; j++) {
      const base = rng() * 340 - 170,
        height = 235 + rng() * 286;
      const bend = (rng() - 0.5) * 143,
        w = 6 + rng() * 11;
      const color = j % 3 ? P[8] : P[7];
      for (let k = 0; k < 8; k++) {
        const x = base + (bend * k) / 8,
          y = (-height * k) / 8;
        line(color, w, x, y, x + bend / 8, y - height / 8);
        line("#c5db8c99", 2, x - w * 0.6, y, x + w * 0.6, y);
        if (k < 3) continue;
        const sign = k % 2 ? 1 : -1;
        for (let l = 0; l < 7; l++) {
          const dx = sign * (26 + rng() * 65),
            dy = rng() * 70 - 45;
          poly(color, x, y, x + dx * 0.53, y + dy * 0.31 - 6, x + dx, y + dy, x + dx * 0.36, y + dy * 0.54 + 4);
        }
      }
    }
  } else if (act === 4) {
    for (let j = 0; j < 10; j++) {
      const x = -185 + rng() * 370,
        y = -200 - rng() * 311,
        w = 22 + rng() * 52;
      poly(P[6], x - w, -24, x - w * 0.6, y + 49, x + w * 0.53, y, x + w, y + 105, x + w, -25);
      poly("#e2faff", x - w * 0.6, y + 49, x + w * 0.53, y, x + w, y + 105, x, y + 89);
      poly("#7cd3f9", x - w, -24, x - w * 0.6, y + 49, x, y + 89, x + w * 0.3, -24);
      line("#fffdfa", 2, x - w * 0.6, y + 49, x + w * 0.53, y, x + w, y + 105);
    }
  } else if (act === 5) {
    const y = -260 - i * 37;
    poly(P[8], -271, -15, -108, y * 0.66, -59, y, 65, y, 161, y * 0.55, 282, -15);
    glow(0, y, 137, "#ff7116ac");
    oval("#ffbd42", 0, y, 64, 9);
    for (let j = 0; j < 6; j++) {
      const x = -57 + rng() * 114;
      line("#ec4719", 5, x, y, x * 1.25, y + 40, x * 1.42 - 11, y + 77, x * 2, y + 124, x * 2.6, -53);
      line("#ffd668", 1.6, x, y, x * 1.25, y + 40, x * 1.42 - 11, y + 77);
    }
  } else if (act === 6 || act === 8) {
    if (act === 6 && i % 2 === 0) {
      if (i === 2) pagoda(18, -76, 1.53, P[8], 5);
      else bough(-32, -61, -1.23, 107, 10, 4, P[8]);
    } else if (act === 8 && i % 2 === 0) {
      bough(-47, -54, -1.23, 118, 12, 4, P[8]);
      for (let j = 0; j < 115; j++) {
        const a = rng() * 6.28,
          dist = Math.sqrt(rng());
        const x = 54 + dist * 178 * cos(a),
          y = -314 + dist * 106 * sin(a);
        for (let k = 0; k < 8; k++)
          oval(k % 3 ? "#d95140" : "#ffb68f", x + rng() * 41, y + rng() * 26, 3 + rng() * 9, 3 + rng() * 6);
      }
    } else {
      // Offset the hull to the waterline used by reflected().
      C.translate(0, 72);
      const size = 0.73 + (i % 3) * 0.116;
      C.translate(0, -72 * (1 - size));
      C.scale(i % 3 === 0 ? -size : size, size);
      const pale = act === 8 ? "#fff0bb" : i % 3 === 0 ? "#ffd49f" : "#fec879";
      poly(P[8], -234, -180, 0, -141, 241, -181, 163, -72, -147, -75);
      for (const d of [-1, 1]) {
        const x = d * 76,
          y = d > 0 ? -490 : -396;
        line(P[8], 7, x, -110, x, y);
        poly(pale, x + d * 5, y + 18, x + d * 101, y + 113, x + d * 119, -191, x + d * 6, -168);
        for (let j = 1; j <= 6; j++) {
          const v = j / 7;
          line("#944037", 2, x, y + 18 + v * (-186 - y), x + d * (101 + v * 18), y + 113 + v * (-304 - y));
        }
        poly("#c93120", x, y, x + 69, y + 16, x, y + 28);
      }
    }
  } else if (act === 7) {
    pagoda(0, -95, 1.52, P[8], i % 2 ? 6 : 4);
    for (const d of [-1, 1]) {
      line(P[8], 5, d * 131, -66, d * 131, -336);
      poly("#912339", d * 131, -336, d * 226, -307, d * 173, -301, d * 220, -273, d * 131, -289);
    }
  }
}

function paintSky() {
  const portrait = W <= H,
    sx = W * (cover ? (portrait ? 0.73 : 0.697) : 0.5),
    sy = Y * (cover ? (portrait ? 0.68 : 0.53) : 0.6);
  const R = Math.min(W * 0.225, U * (cover ? 0.218 : 0.178));
  rect(grad(0, Y, P[0], P[1], P[1]), 0, 0, W, Y);
  if (act === 1 || act === 6) for (let i = 0; i < 260; i++) oval("#fff8d0aa", rng() * W, rng() * Y, 1.3 * rng());
  glow(sx, sy, R * 1.6, "#ffe1a477");
  oval(grad(sy - R, sy + R, P[2], act === 1 ? "#fffddb" : P[3]), sx, sy, R);
  for (let i = 0; i < 120; i++) {
    const z = rng(),
      x = sx + R * (rng() * 2 - 1),
      y = sy + R * (1.9 * z - 0.9);
    if ((x - sx) ** 2 + (y - sy) ** 2 < R * R * 0.94) rect("#fff4ca44", x, y, rng() * R * 0.12, 1);
  }
  distantSky(sx, sy, R);
  for (let i = 0; i < (act === 6 ? 5 : 38); i++) {
    const x = rng() * W,
      y = Y * (0.11 + rng() * 0.82),
      l = U * (0.05 + rng() * 0.31);
    for (let j = 0; j < 7; j++) {
      oval(
        P[1] + (j === 0 ? "aa" : "69"),
        x + (rng() - 0.5) * l,
        y + U * rng() * 0.014,
        l * rng() * 0.57,
        U * (0.0007 + rng() * 0.002),
      );
    }
  }
  for (let j = 0; j < 4; j++) ridge(j, P[4 + j]);
  rect(grad(Y, H, P[1], P[9], P[10], P[8]), 0, Y, W, H - Y);
  C.save();
  C.translate(0, Y * 2);
  C.scale(1, -1);
  C.globalAlpha = 0.34;
  C.drawImage(C.canvas, 0, 0, C.canvas.width, Math.floor(Y * D), 0, 0, W, Y);
  C.restore();
  for (let j = 0; j < 2500; j++) {
    const f = rng(),
      x = rng() * W,
      y = Y + f * (H - Y);
    const lit = Math.abs(x - sx) < (rng() + 0.06) * R * (1.16 - f * 0.65);
    oval(
      lit ? (rng() > 0.45 ? "#ffeab288" : P[3] + "b0") : rng() > 0.5 ? P[1] + "4a" : P[8] + "33",
      x,
      y,
      U * (0.001 + rng() * 0.07) * (f + 0.13),
      U * (0.00035 + f * 0.0015 * rng()),
    );
  }
  if (cover) {
    const g = C.createLinearGradient(0, 0, portrait ? 0 : W * 0.67, portrait ? H * 0.365 : 0);
    g.addColorStop(0, "#ffefcc");
    g.addColorStop(0.47, "#ffefccf0");
    g.addColorStop(0.73, "#ffefcc99");
    g.addColorStop(1, "#ffefcc00");
    rect(g, 0, 0, W, H);
    if (portrait) rect(grad(H * 0.66, H, "#0d252c00", "#091f29"), 0, H * 0.66, W, H * 0.34);
    const k = U / 900;
    at(W + 10, portrait ? H * 0.24 : 0, k, () => {
      if (portrait) C.scale(0.51, 0.51);
      C.scale(-1, 1);
      bough(-38, 32, 0.42, 157, 18, 4, P[8]);
    });
  }
}
function rock(size, col, side) {
  const w = size,
    h = size * (0.35 + 0.44 * rng());
  const edge = [];
  for (let i = -25; i <= 25; i++) {
    const q = i / 25,
      f = (1 - Math.abs(q)) ** 0.45;
    edge.push(w * q, -h * f * (0.65 + rng() * 0.23 + 0.14 * sin(q * 9 + side)));
  }
  poly(col, ...edge, w, 3, -w, 3);
  for (let j = 0; j < edge.length; j += 2) {
    let x = edge[j],
      y = edge[j + 1];
    poly(rng() < 0.5 ? "#f8cb8822" : "#010e1755", x, y, x + rng() * w * 0.18, y * 0.88, x - w * 0.13, 0);
    if (j % 4 === 0) {
      const k = rng() * w * 0.21;
      for (let d = 0; d < 4; d++)
        poly(
          col,
          x,
          y - k + d * k * 0.19,
          x - k * 0.17,
          y - k * 0.51 + d * k * 0.19,
          x + k * 0.17,
          y - k * 0.51 + d * k * 0.19,
        );
    }
  }
  for (let j = 0; j < 36; j++)
    oval(col, rng() * size * 2.35 - size * 1.175, 0, rng() * size * 0.19, rng() * size * 0.04);
}
function gate() {
  for (const d of [-1, 1]) {
    poly("#9c2619", d * 169, 0, d * 150, 0, d * 131, -248, d * 147, -248);
    poly("#f77736", d * 157, 0, d * 150, 0, d * 131, -248, d * 137, -248);
    poly(P[8], d * 172, 1, d * 147, 1, d * 145, -39, d * 169, -39);
    rect(P[8], d * 142 - 13, -229, 26, 10);
    poly("#ae2919", 0, -237, 0, -253, d * 199, -260, d * 197, -244);
    poly(P[8], 0, -248, 0, -266, d * 186, -270, d * 222, -284, d * 209, -261, d * 178, -254);
    line("#eea646", 2, 0, -266, d * 186, -270, d * 222, -284);
    line("#e0b367", 3, 0, -166, 70 * d, -174, 146 * d, -193);
    for (let i = 1; i <= 3; i++) {
      const x = d * i * 32,
        y = -165 - i * i * 1.45;
      poly("#fff1cd", x - 4, y, x + 5, y, x + 1, y + 9, x + 6, y + 8, x - 3, y + 22, x - 2, y + 13, x - 8, y + 13);
    }
  }
  rect("#c23118", -180, -208, 360, 13);
  rect(P[8], -15, -243, 30, 46);
  rect("#ecb656", -8, -233, 16, 24);
}
function oni() {
  for (const d of [1, -1]) {
    C.save();
    C.scale(d, 1);
    poly("#281c29", 0, -55, 62, -104, 55, -59, 78, -68, 65, -33, 90, -19, 66, -8, 51, 48, 0, 85);
    poly("#b8301e", 0, -49, 36, -50, 64, -100, 55, -39, 77, -52, 55, 0, 38, 53, 0, 80);
    poly("#201c26", 0, -37, 28, -27, 62, -39, 50, -13, 70, -19, 45, 21, 34, 52, 0, 71);
    poly("#501e2c", 0, -36, 12, -7, 42, -7, 16, 11, 0, 3);
    poly("#fc451a", 7, 1, 55, -18, 36, 9, 13, 12);
    poly("#ffdda3", 10, 3, 44, -9, 32, 5, 14, 9);
    poly("#ffcd8b", 30, 29, 18, 38, 20, 55);
    line("#f44123", 3, 0, 19, 10, 26, 41, 17);
    C.restore();
  }
}
function resize(title, chapter) {
  cover = title;
  act = chapter;
  P = palettes[act];
  seed = 569781 + chapter * 151;
  W = innerWidth;
  H = innerHeight;
  D = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2350000 / (W * H)));
  U = Math.min(W * 1.52, H);
  X = Math.min(W * 0.35, H * 0.7);
  Y = H * (title ? (W <= H ? 0.586 : 0.609) : 0.408);
  world.width = Math.round(W * D);
  world.height = Math.round(H * D);
  C = world.getContext("2d", { alpha: false });
  C.scale(D, D);
  sky = surface(world.width, world.height, () => {
    C.scale(D, D);
    paintSky();
  });
  islands = Array.from({ length: 6 }, (_, i) =>
    surface(640, 600, () => {
      C.translate(320, 572);
      if (act >= 3) landmark(i);
      else if (i === 1 || i === 4) pagoda(21, -74, 1.3, P[8], i === 1 ? 5 : 3);
      if (act < 3 && (i === 2 || i === 3)) bough(-8, -54, -1.23, 118, 12, 4, P[8]);
      if ((act === 6 || act === 8) && i % 2 === 1) return;
      rock(i === 1 ? 220 : 260, P[8], i);
      for (let j = 0; j < 6; j++) {
        C.save();
        C.translate(rng() * 380 - 190, 0);
        rock(32 + rng() * 68, P[7], i + j);
        C.restore();
      }
    }),
  );
  mask = surface(210, 220, () => {
    C.translate(105, 115);
    oni();
  });
  arch = surface(480, 320, () => {
    C.translate(240, 305);
    gate();
  });
  haze = surface(256, 256, () => glow(128, 128, 127, "#ffb32ead"));
}
function reflected(img, x, y, w, a) {
  const k = w / img.width,
    h = img.height * k;
  if (x + w * 0.5 < 0 || x - w * 0.5 > W || y - h > H) return;
  C.save();
  C.globalAlpha = a;
  C.translate(x, y);
  C.drawImage(img, -w * 0.5, -h * 0.95, w, h);
  C.scale(1, -0.82);
  C.globalAlpha = a * 0.47;
  C.drawImage(img, -w * 0.5, -h * 0.95, w, h);
  C.restore();
}
function landscape(t, s) {
  C.drawImage(sky, 0, 0, W, H);
  if (cover) {
    const tall = W <= H;
    reflected(islands[1], W * 0.938, Y + H * 0.056, U * (tall ? 0.29 : 0.47), 1);
    reflected(islands[2], W * 0.995, Y + H * 0.161, U * 0.36, 1);
    reflected(arch, W * (tall ? 0.142 : 0.516), Y + 0.057 * H, U * (tall ? 0.26 : 0.219), 0.87);
    if (tall) reflected(islands[4], W * 0.025, Y + H * 0.048, U * 0.29, 0.9);
  } else {
    for (let j = 14; j >= 0; j--) {
      const v = (s.run ? s.run.distance : s.skyTime * s.speed) * 0.57,
        k = 1 / (0.37 + (j + 1 - (v % 1)) * 0.84),
        idx = Math.floor(v) + j;
      const dir = idx % 2 ? 1 : -1;
      const x = W * 0.5 + ((W * 0.54 + X * (0.5 + 0.32 * sin(idx * 4))) * dir - s.pos * X * 0.18) * k;
      reflected(islands[(idx + s.level) % 6], x, Y + k * H * 0.5, k * U * 0.83, Math.min(1, k * 3));
      if ((act < 3 || act === 8 || s.level % 4 === 3) && idx % (s.level % 4 === 3 ? 3 : 6) === 2)
        reflected(arch, W * 0.5 - s.pos * 0.18 * X * k, Y + k * H * 0.5, X * 4.52 * k, Math.min(1, k * 4));
    }
  }
  for (let i = 0; i < 94; i++) {
    const f =
      (i * 0.382 +
        t * (cover ? 0.02 : 0.025) +
        (cover ? 0 : (s.run ? s.run.distance : s.skyTime * s.speed) * 0.24)) %
      1;
    const x = W * (0.5 + sin(i * 740.31) * (0.14 + f * f * 1.15));
    const y = Y + (H - Y) * f * f;
    oval(
      i % 3 ? "#fff5d077" : "#f3923a9c",
      x,
      y,
      (0.007 + 0.03 * (1 + sin(t * 3 + i * 1.33))) * U * f,
      U * 0.0018 * f + 0.25,
    );
  }
  if (!cover && (act === 1 || act === 6)) {
    for (let i = 0; i < 34; i++) {
      const d = (s.t * 0.035 + i * 0.618) % 1,
        a = i % 2 ? 1 : -1;
      const x = W * (0.5 + a * (0.115 + 0.41 * d + 0.075 * sin(i * 84))),
        y = Y + U * (0.05 - 0.45 * d + 0.12 * sin(i * 74));
      const size = U * (0.0007 + 0.012 * d * d);
      C.drawImage(haze, x - 5 * size, y - 5 * size, 10 * size, 10 * size);
      rect("#f7762c", x - size * 0.7, y - size, 1.4 * size, 2 * size);
      rect("#fff2a1", x - size * 0.44, y - size * 0.63, 0.88 * size, 1.4 * size);
    }
  }
  // Travelling skein of cranes
  for (let i = 0; i < 11; i++) {
    const x = (((cover ? 0.56 : 0.37) + i * 0.019 + t * 0.016) % 1.21) * W - U * 0.074;
    const y =
      Y * (cover ? (W <= H ? 0.52 : 0.32) : 0.44) + U * (0.036 * sin(i * 7) + 0.02 * sin(t + i) + i * 0.003);
    const l = U * (0.009 + 0.006 * sin(4 * i)),
      flap = l * (0.3 + 0.64 * sin(t * 4 + i));
    poly(
      P[8],
      x - l,
      y - flap,
      x - l * 0.44,
      y - flap * 0.7,
      x,
      y,
      x + l * 0.4,
      y - flap * 0.84,
      x + l,
      y - flap,
      x + l * 0.33,
      y,
      x,
      y + l * 0.31,
      x - l * 0.46,
      y,
    );
  }
}
// Pleated wings articulate independently around the spine. The tail streamers
// use the bird's recent positions, so they follow the actual turn.
function crane(t, x, y, size, roll, history, boost, pitch = 0, robe = robes[book.robe]) {
  C.save();
  C.translate(x, y);
  C.scale(size / 320, size / 320);
  if (history || cover)
    for (const d of [-1, 1]) {
      let a = [],
        b = [];
      for (let j = 0; j <= 42; j++) {
        const f = j / 42,
          drift = history ? ((history[j] - x) * 320) / size : 0;
        const u = cover ? -430 * f + 53 * sin(6 * f + t) * f : drift + 35 * f * sin(9 * f + t * 4);
        const v = cover
          ? f * 180 + 30 * f * sin(9 * f + t * 2 + d * 0.62)
          : f * Math.max(550, ((H - y) * 322) / size);
        const wide = (1 - f * 0.67) * (6 + 3 * sin(f * 19 + t * 3));
        const q = u + d * (14 + f * 35 + 15 * f * cos(f * 8 + t));
        a.push(q - wide, v + 25);
        b.unshift(q + wide, v + 25);
      }
      poly(boost ? "#ffc039" : d > 0 ? robe[7] : robe[8], ...a, ...b);
      line("#ffbf6866", 1.25, ...a);
    }
  C.rotate(roll);
  C.scale(1 - 0.09 * Math.abs(pitch), 1 + 0.16 * pitch);
  const beat = sin(3.2 * t) * 0.5 + 0.5;
  // Folded, long-necked white crane with a lacquer-red crown.
  const head = cover ? 91 : 0;
  poly("#d7b688", -17, 6, head - 12, -105, head + 11, -105, 13, 4);
  poly("#fff7d9", -17, 6, head - 12, -105, head + 2, -107, 2, -17);
  poly("#fffae5", head - 12, -104, head + 7, -119, head + 23, -108, head + 11, -94);
  poly("#ec3618", head - 12, -104, head + 3, -121, head + 16, -115, head + 23, -108);
  poly("#20262a", head + 11, -94, head + 23, -108, head + (cover ? 59 : 25), -87);
  oval("#211d1a", head + 10, -105, 2);
  for (const d of [1, -1]) {
    C.save();
    C.scale(d, 1);
    let u = cover ? (d > 0 ? 142 : 186) : 147 + 23 * beat;
    let v = cover ? (d > 0 ? -46 - 32 * beat : -116 - 19 * beat) : -70 + 85 * beat + 31 * pitch;
    const m = cover && d < 0 ? -53 : -14 + beat * 34;
    poly("#b3906b", 5, -20, 90, m - 13, u, v, 97, m + 49, 5, 38);
    poly(robe[2], 5, -23, 86, m - 14, u, v, 39, 12);
    poly(robe[3], 39, 12, u, v, 97, m + 29);
    poly(robe[4], 14, 25, 97, m + 29, u, v, 97, m + 43);
    poly(robe[5], 5, 33, 39, 12, 97, m + 29);
    poly("#f2dfb6", 5, -23, 39, 12, 5, 35);
    poly(robe[6], u, v, u * 0.82, v * 0.8 + m * 0.2, 97, m + 29);
    line("#fffefa", 1.6, 6, -23, 86, m - 14, u, v, 97, m + 42);
    C.restore();
  }
  poly("#fffceb", 0, -39, -25, 19, -7, 58, 0, 104, 23, 22);
  poly("#ae8b68", 0, -39, 23, 22, 0, 104);
  poly("#efce99", 0, -39, 11, 17, 0, 104);
  poly("#e33317", -21, 26, 1, 31, 21, 26, 18, 36, 0, 40, -18, 35);
  line("#ffe69f", 2, -19, 30, 0, 35, 19, 30);
  C.restore();
}
function ring(x, y, r, t, active, secret = false) {
  C.save();
  C.translate(x, y);
  C.scale(r, r);
  C.globalAlpha *= active ? 1 : 0.76;
  C.drawImage(haze, -1.7, -1.7, 3.4, 3.4);
  function circle(rad, c, w, start = 0, end = TAU) {
    C.beginPath();
    C.arc(0, 0, rad, start, end);
    C.lineWidth = w;
    C.strokeStyle = c;
    C.stroke();
  }
  circle(1, secret ? "#103746" : "#812f0f", 0.164);
  circle(1, secret ? "#01b9ae" : "#f8a523", 0.108);
  circle(0.98, secret ? "#99fff5" : "#fff5ae", 0.052);
  if (secret) circle(1.24, "#35ffef", 0.068);
  for (let j = 0; j < 4; j++) {
    const a = t * 0.95 + (j * TAU) / 4;
    circle(1.12, "#fff2ad", 0.026, a, a + 1.12);
    C.rotate(TAU / 4);
    poly("#ab411e", 0, 0.82, 0.133, 1, 0, 1.26, -0.133, 1);
    poly("#ffec87", 0, 0.91, 0.085, 1, 0, 1.18, -0.085, 1);
  }
  if (active) {
    C.rotate(t * 1.25);
    poly("#fff6a6", 0, -0.24, 0.09, -0.055, 0.23, 0, 0.09, 0.055, 0, 0.24, -0.09, 0.055, -0.23, 0, -0.09, -0.055);
  }
  C.restore();
}

// The pilot and the gold sight lie on the same near plane. The guide joins
// the moving ring to its future crossing point, including altitude.
function flightY(height) {
  return H * (0.57 - height * 0.208);
}
function altitudeCue(bx, by, size) {
  const radius = clamp(U * 0.023, 13, 22);
  return { x: Math.max(radius + 6, bx - size * 0.54 - radius - 6), y: by, radius };
}
function drawCue(cue, signal) {
  at(cue.x, cue.y, cue.radius, () => {
    const hit = signal === "hit";
    const color = signal === "up" || signal === "down" ? "#ffd05a" : "#80ffbd";
    oval("#10242bf5", 0, 0, 1.08);
    C.lineCap = "round";
    C.lineJoin = "round";
    C.strokeStyle = color;
    C.lineWidth = 0.09;
    C.beginPath();
    C.arc(0, 0, 0.94, 0, TAU);
    C.stroke();
    if (hit) {
      line(color, 0.2, -0.48, 0.01, -0.14, 0.36, 0.48, -0.36);
    } else {
      C.rotate({ up: 0, down: Math.PI, left: -Math.PI / 2, right: Math.PI / 2 }[signal]);
      line(color, 0.18, 0, 0.49, 0, -0.5);
      line(color, 0.18, -0.42, -0.07, 0, -0.5, 0.42, -0.07);
    }
  });
}
function guide(e, s, t, cue, signal) {
  const k = 1 / (1 + (e.time - s.t) * (e.pace || s.speed) * 1.87);
  const x0 = W * 0.5 + (ringX(e, s.t) - s.pos * 0.18) * X * k;
  const y0 = Y + (flightY(ringH(e, s.t)) - Y) * k;
  const x1 = W * 0.5 + (ringX(e, e.time) - s.pos * 0.18) * X;
  const y1 = flightY(ringH(e, e.time));
  const size = clamp(U * 0.023, 10, 26);
  const aligned = signal === "hit";
  const heightOK = signal === "left" || signal === "right" || aligned;
  const tint = heightOK ? "#80ffbd" : "#ffdc62";
  if (signal) {
    // Join the sight and the gauge on the screen plane. Leave the ring itself unobscured.
    const tip = Math.max(cue.radius * 0.85, 10);
    const left = Math.max(7, Math.min(cue.x, x1) - tip);
    const right = Math.min(W - 7, Math.max(cue.x + tip * 3, x1 + tip * 2));
    C.save();
    C.lineCap = "round";
    if (!heightOK && s.dottedHelp) {
      C.setLineDash([3, 5]);
      line("#12272dbb", 3.5, cue.x, cue.y, cue.x, y1);
      line("#ffe2a1", 1.65, cue.x, cue.y, cue.x, y1);
      C.setLineDash([]);
    }
    line("#132730ae", 4, left, y1, right, y1);
    line(tint, 1.8, left, y1, right, y1);
    line("#142930", 5, cue.x - tip * 0.7, y1, cue.x + tip * 0.7, y1);
    line(tint, 3, cue.x - tip * 0.7, y1, cue.x + tip * 0.7, y1);
    C.restore();
  }
  if (s.dottedHelp) {
    const count = Math.floor(Math.hypot(x0 - x1, y0 - y1) / (size * 0.89));
    for (let j = 1; j < count; j++) {
      const f = (j + ((s.t * 4) % 1)) / count;
      const x = x0 + (x1 - x0) * f,
        y = y0 + (y1 - y0) * f;
      oval("#813411ae", x, y, size * 0.17);
      oval("#ffed94", x, y, size * 0.12);
    }
  }
  if (!s.diamondHelp) return;
  const r = size * (1 + 0.085 * sin(t * 5));
  C.drawImage(haze, x1 - r * 2, y1 - r * 2, r * 4, r * 4);
  const outline = [x1, y1 - r, x1 + r * 0.78, y1, x1, y1 + r, x1 - r * 0.78, y1, x1, y1 - r];
  line("#67310c", size * 0.32, ...outline);
  line(aligned ? "#fffce2" : tint, size * 0.19, ...outline);
  oval("#fff6be", x1, y1, r * 0.19);
}
function paint(t, s) {
  landscape(t, s);
  const tall = W <= H,
    z = H * 0.31;
  if (cover) {
    const size = U * (tall ? 0.425 : 0.53);
    crane(
      t,
      W * (tall ? 0.54 : 0.699) + U * 0.011 * sin(t),
      H * (tall ? 0.578 : 0.567) + U * 0.014 * sin(t * 1.83),
      size,
      -0.16 + 0.065 * sin(t),
      null,
      false,
    );
  } else {
    weather(s);
    const bx = W * 0.5 + s.pos * X * 0.82,
      by = flightY(s.height),
      waterline = H * 0.897;
    const r0 = Math.min(U * 0.099, X * 0.249) * difficulties[s.difficulty].radius;
    const target = s.events[s.next];
    const next = target && routeFocus(target, s);
    for (let i = s.events.length - 1; i >= 0; i--) {
      const e = s.events[i],
        diff = (e.time - s.t) * (e.pace || s.speed);
      if (diff > 4.5 || diff < -0.47 || e.hit) continue;
      const k = 1 / (1 + diff * 1.87),
        r = r0 * k * (e.size || 1),
        py = (h) => Y + (flightY(h) - Y) * k,
        y = py(ringH(e, s.t)),
        surfaceY = Y + (waterline - Y) * k;
      const px = (v) => W * 0.5 + (v - s.pos * 0.18) * X * k;
      C.globalAlpha = clamp(3.35 - diff, 0, 1) * clamp(1 + diff * 3.65, 0, 1) * (i > s.next ? 0.48 : 1);
      const x = px(ringX(e, s.t));
      if (e.wall && diff >= 0) wall(e, x, k, s.t);
      oval("#ffbc4c88", x, surfaceY, r * 0.86, r * 0.09);
      for (const m of e.masks) {
        const mx = px(maskX(e, m, s.t)),
          my = py(maskH(e, m, s.t));
        oval("#2c131e99", mx, surfaceY, r * 0.85, r * 0.105);
        const mr = Math.min((r0 * k) / difficulties[s.difficulty].radius, H * 0.078 * k);
        hazard(m.kind, mx, my, mr, t);
      }
      if (e.fork) ring(px(e.fork.x), py(e.fork.h), r0 * k * e.fork.size, t, next === e.fork, true);
      ring(x, y, r, t, next === e);
      prizeMark(e, x, y, r, t);
      C.globalAlpha = 1;
    }
    const size = Math.min(U * 0.188, X * 0.43);
    windLines(s);
    companions(s, t, size);
    const cue = altitudeCue(bx, by, size);
    const signal = next && s.altitudeHelp ? guidance(next, s) : null;
    if (next && (signal || s.diamondHelp || s.dottedHelp)) guide(next, s, t, cue, signal);
    const nearWater = clamp((1 - s.height) * 0.5, 0, 1);
    C.globalAlpha = 0.25 + 0.75 * nearWater;
    oval("#07283788", bx, waterline, size * (0.225 + 0.19 * nearWater), size * 0.034);
    for (let i = 0; i < 2; i++) {
      const d = i * 2 - 1;
      poly(
        "#ffefd87a",
        bx + d * size * 0.05,
        waterline,
        bx + d * size * 0.67,
        waterline + z * 0.47,
        bx + d * size * 0.33,
        waterline + z * 0.29,
      );
    }
    C.globalAlpha = 1;
    if (s.boost > 0 || s.dive) {
      if (s.boost) C.drawImage(haze, bx - size, by - size, size * 2, size * 2);
      for (let i = 0; i < 26; i++) {
        const a = i * 2.39,
          f = (s.t * 1.7 + i * 0.37) % 1;
        line(
          "#fff5bdaa",
          2,
          W * 0.5 + W * cos(a) * f,
          Y + H * sin(a) * f,
          W * 0.5 + W * cos(a) * f * 1.24,
          Y + H * sin(a) * f * 1.24,
        );
      }
    }
    const reunion = clamp((s.t - s.events[s.events.length - 1].time) / 3.7, 0, 1);
    if (s.campaign && (s.level === reunionLevel || s.level === lastLevel) && reunion > 0 && sealsFor(s)) {
      for (let n = 4; n > 0; n--) {
        const f = clamp(reunion * 2 - 0.19 * n, 0, 1);
        for (const d of [-1, 1]) {
          const x = W * 0.5 + d * (W * (1 - f) * 0.85 + X * (0.23 * n + 0.18));
          const y = H * ((s.level === lastLevel ? 0.48 + 0.067 * n : 0.74 - 0.066 * n) + 0.021 * sin(t * 2 + n));
          crane(t + n * 1.5, x, y, size * (0.58 - n * 0.055), d * 0.09, Array(43).fill(x), false);
        }
      }
    }
    if (signal === "hit") {
      C.drawImage(haze, bx - size * 0.57, by - size * 0.57, size * 1.14, size * 1.14);
    }
    crane(t, bx, by + U * 0.006 * sin(t * 3.2), size, s.roll, s.trail, s.boost > 0, s.pitch);
    if (s.flash > 0) rect("rgba(194,28,12," + s.flash * 0.53 + ")", 0, 0, W, H);
    for (const p of s.dust) {
      const f = s.t - p.born;
      if (f >= 0.82) continue;
      const cx = p.x + U * p.dx * f,
        cy = p.y + U * (p.dy * f + 0.51 * f * f);
      C.globalAlpha = 1 - f / 0.82;
      oval(p.col, cx, cy, U * 0.012, U * 0.004, 8 * f + p.dx * 4);
    }
    C.globalAlpha = 1;
    if (signal) drawCue(cue, signal);
  }
  for (let i = 0; i < 47; i++) {
    const f = (i * 0.382) % 1,
      v = (t * (0.09 + f * 0.08) + i * 0.185) % 1;
    const x = W * (1 - v) + U * 0.034 * sin(i + t),
      y = H * ((0.71 * i + t * 0.049) % 1) + 0.04 * U * sin(v * 12 + i);
    if (!cover && ((act === 1 && s.level !== 4) || act === 7)) {
      line("#e9fcff80", 1, x, y, x - (act === 7 ? 0.042 : 0.009) * U, y + 0.057 * U);
    } else if (act === 3) {
      oval(i % 2 ? "#b5cb54b8" : "#234834a8", x, y, U * (0.003 + 0.012 * f), U * 0.0027, i + t * 2);
    } else if (act === 4) {
      oval("#f8ffffd9", x, y, U * (0.001 + 0.0035 * f));
    } else if (act === 5) {
      const emberY = H - y;
      oval("#ff6418ac", x, emberY, U * 0.003, U * 0.009, 0.35);
      oval("#fff695", x, emberY, U * 0.0018, U * 0.003);
    } else if (act === 6) {
      oval("#fff4becf", x, y, U * (0.0015 + 0.001 * sin(i + t * 2)));
    } else {
      oval(
        i % 3 === 0 ? "#fff5cdcc" : act === 2 || act === 8 ? "#ffbbb1ce" : "#c92d12b8",
        x,
        y,
        (0.002 + f * f * 0.009) * U,
        (0.0005 + f * 0.003) * U,
        i + t * 2.2,
      );
    }
  }
}
texture();
