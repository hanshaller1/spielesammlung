"use strict";
// Pictures and drawings that only Totenglocke uses in its game modes.
Object.assign(assets, {
  bruder: "bruder.webp",
  marsch: "marsch.webp",
  kerze: "kerze.webp",
  messe: "messe.webp",
  rueste: "rueste.webp",
  stimme: "stimme.webp",
  urteil: "urteil.webp",
  ewig: "ewig.webp",
  panzer: "panzer.webp",
  zwist: "zwist.webp",
  bann: "bann.webp",
});
function drawAnswer(t) {
  const d = duel,
    { phase: beat, open, round, slot: heard, pulse, lane } = d.answerAt(t),
    c = d.calls[round];
  // It is the player's turn for as long as a tone is missing.
  const phase = beat === "rest" && open >= 0 ? "reply" : beat === "reply" && open < 0 ? "rest" : beat,
    slot = phase === "reply" ? open : heard;
  const cue = {
    listen: "Gleich geht’s los",
    call: "Höre",
    ready: ["Gleich du", "Gleich du: Seiten tauschen", "Gleich du: rückwärts"][c.rule],
    reply: ["Jetzt du", "Jetzt du: Seiten tauschen", "Jetzt du: rückwärts"][c.rule],
    rest: "Nachklang",
  }[phase];
  const rule = ["Wie gehört", "Links und rechts tauschen", "Rückwärts spielen"][c.rule];
  label("Runde " + (round + 1) + " / 9  ·  " + rule, W / 2, H * 0.313, Math.max(14, U * 0.043), "#fff0ce");
  const long = c.rule && (phase === "ready" || phase === "reply");
  label(cue, W / 2, H * 0.425, U * (long ? 0.05 : 0.062), phase === "reply" ? "#adffe4" : "#ffe6a5", "Requiem");
  for (let j = 0; j < c.song.length; j++) {
    const result = c.results?.[j],
      current = (phase === "call" || phase === "reply") && j === slot;
    const color = result === false ? "#ff876d" : result ? "#9efbd8" : current ? "#fff" : "#c29964";
    label(
      result === false ? chantCode(String(c.answer[j])) : result ? "◆" : current ? "●" : "◇",
      W / 2 + (j - (c.song.length - 1) / 2) * R * 0.77,
      H * 0.53,
      R * (current ? 0.56 : 0.4),
      color,
    );
  }
  for (const a of lanes) {
    sigil(a, t, null);
    ctx.save();
    ctx.translate(laneX(a), Y);
    if (phase === "call" && a === lane && pulse < 0.82) {
      glow(0, 0, R * 2.7, "#ffab40", 1 - pulse);
      ring(R * (1.02 + 0.27 * pulse), "#fff4bf", 4);
      label(chantCode(String(a)), 0, -1.52 * R, R * 0.64, "#fff7dd");
    } else if (phase === "ready" || phase === "reply") {
      const wait = phase === "ready" ? 1 - pulse : Math.min(pulse, 1 - pulse);
      ring(
        R * (1.07 + wait * 0.63),
        phase === "reply" && wait * d.beat <= d.window ? "#a5ffe9" : "#ffe6a5",
        3,
      );
    }
    ctx.restore();
  }
  if (toastTime > 0 && phase !== "call") label(toast, W / 2, H * 0.61, U * 0.044, toastHue);
}
// Silhouette, reach and sound are tied to the equipped weapon.
function weaponTrail(a, x, y, ex, ey) {
  const arm = a.arm,
    col = arms[arm][3],
    width = R * (1 - a.t * 0.55);
  ctx.shadowColor = col;
  ctx.fillStyle = col;
  ctx.strokeStyle = "#fff6d5";
  ctx.lineWidth = 1.2;
  if (arm === 4) {
    const r = R * (0.2 + 2.6 * a.t);
    ctx.translate(ex, ey);
    for (let i = 1; i <= 3; i++) ring((r * i) / 3, col, width * 0.055);
    for (let i = 0; i < 8; i++) {
      ctx.rotate(TAU / 8);
      poly([0, -r, -width * 0.04, -r * 0.45, 0, -r * 0.24, width * 0.04, -r * 0.45], col);
    }
    return;
  }
  if (arm === 6) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let i = 1; i <= 48; i++) {
      const p = i / 48,
        px = x + (ex - x) * p + Math.sin(p * 15 - a.t * 7) * width * 0.61 * Math.sin(Math.PI * p),
        py = y + (ey - y) * p;
      ctx.lineTo(px, py);
      if (i % 6 === 0) {
        ctx.lineTo(px + width * 0.24, py - width * 0.15);
        ctx.lineTo(px, py);
      }
    }
    ctx.lineWidth = width * 0.045;
    ctx.strokeStyle = col;
    ctx.stroke();
    return;
  }
  const bend = [0, 0.14, 0.08, 0.54, 0, -0.32, 0][arm],
    size = [1, 0.085, 0.38, 0.27, 0, 0.2, 0][arm];
  for (const side of arm === 1 || arm === 5 ? [-1, 1] : [1]) {
    const cx = W * 0.5 + U * bend * side * a.side,
      cy = H * (arm === 3 ? 0.16 : 0.53),
      sx = x + (side < 0 ? -width * 0.54 : 0);
    ctx.beginPath();
    ctx.moveTo(sx, y);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.quadraticCurveTo(cx + width * size * side, cy + width * size, sx, y);
    ctx.fill();
    ctx.stroke();
  }
}
