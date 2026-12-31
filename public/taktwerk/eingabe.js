"use strict";
// Taktwerk: from a touch or key to the exact moment in the song. "down" remembers
// which finger started which hold.
const down = new Map();
// Manual calibration replaces device latency. Subtract both the chosen
// latency and input queue time in real seconds, before the tempo conversion.
function outputDelay(m, now) {
  if (prefs.offset) return prefs.offset / 1000;
  if (m.measuredBus !== m.bus) {
    const c = m.c,
      out = c.getOutputTimestamp?.(),
      age = now - out?.performanceTime;
    const lag = c.currentTime - out?.contextTime - age / 1000;
    if (out?.contextTime > 0 && age >= -10 && age <= 100 && lag >= 0 && lag <= 0.4) {
      m.measuredBus = m.bus;
      m.lag = lag;
    } else return c.outputLatency > 0 && c.outputLatency <= 0.4 ? c.outputLatency : 0;
  }
  return m.lag || 0;
}
const inputQueueMs = 150;
function time(stamp) {
  if (casting) return casting.t;
  const now = performance.now(),
    queued = stamp > 0 ? Math.max(0, Math.min(inputQueueMs, now - stamp)) * 0.001 : 0;
  return ((music.c.currentTime - outputDelay(music, now) - queued - music.start) * duel.beat) / music.beat;
}
function press(l, id, stamp) {
  if (view !== "fight" || duel.done || down.has(id)) return;
  if (casting) return chantTap(l);
  // A second finger on the same seal must not release the first finger’s hold.
  const at = time(stamp),
    held = duel.held.get(l);
  if (held && !held.rebind && (held.ice ? at <= held.end + duel.frostWindow : at < held.end)) return;
  if (duel.kind !== "answer" && duel.kind !== "mass") music.effect("cut", l);
  duel.press(l, at);
  // Only the pointer that started this particular hold can finish it.
  down.set(id, duel.held.get(l));
}
// A cancelled touch, such as a system gesture, pauses instead of punishing.
function release(id, stamp, cancelled = false) {
  const held = down.get(id);
  down.delete(id);
  if (!held || view !== "fight" || duel.done || duel.held.get(held.lane) !== held) return;
  if (cancelled) pause();
  else duel.release(held.lane, time(stamp));
}
