"use strict";
// Drawings that only Zuckerzauber uses in its game modes, then the start.
function drawAnswer(t) {
  const d = duel,
    frame = d.answerAt(t),
    c = d.calls[frame.round];
  const { open, pulse, lane } = frame;
  // It is the player's turn for as long as a tone is missing.
  const phase =
      frame.phase === "rest" && open >= 0 ? "reply" : frame.phase === "reply" && open < 0 ? "rest" : frame.phase,
    slot = phase === "reply" ? open : frame.slot;
  const cue = {
    listen: "Gleich geht’s los",
    call: "Hör zu",
    ready: ["Gleich du!", "Gleich du: Seiten tauschen", "Gleich du: rückwärts"][c.rule],
    reply: ["Jetzt du!", "Jetzt du: Seiten tauschen", "Jetzt du: rückwärts"][c.rule],
    rest: "Kleine Pause",
  }[phase];
  const rule = ["Genau so", "Links und rechts tauschen", "Von hinten nach vorn"][c.rule];
  label("Runde " + (frame.round + 1) + "/9 · " + rule, W / 2, H * 0.325, U * 0.041, "#fff5cd");
  label(cue, W / 2, H * 0.425, U * 0.065, phase === "reply" ? "#adffe4" : "#ffe6a5");
  for (let j = 0; j < c.song.length; j++) {
    const result = c.results?.[j];
    const current = (phase === "call" || phase === "reply") && j === slot;
    const color = result === false ? "#ffc3cc" : result ? "#93ffe5" : current ? "#fff" : "#e7bd94";
    label(
      result === false ? chantCode(String(c.answer[j])) : result ? "✓" : current ? "●" : "○",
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
      label(chantCode(String(a)), 0, -1.5 * R, R * 0.64, "#fff7dd");
    } else if (phase === "reply" || phase === "ready") {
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
home();
requestAnimationFrame(draw);
