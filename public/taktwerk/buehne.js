"use strict";
// Taktwerk: what a mode shows and triggers during a bout: targets, spells,
// slow motion and the feedback for special events.
function pauseTrial() {
  show(
    "paused",
    eyebrow(rites[run.kind][1]) +
      "<h2>Unterbrochen</h2><p>" +
      pauseHint() +
      "</p>" +
      (run.kind === "path" ? "<p>Abbrechen beendet deine Reise.</p>" : "") +
      main("resume", "Weiter") +
      back("leave", "Abbrechen"),
    duel.boss.art,
  );
}
function clearTrialHud() {
  byId("extra").innerHTML = "";
  art.style.filter = "";
  art.replaceChildren();
  delete hud.dataset.kind;
}
function trialHud() {
  clearTrialHud();
  const d = duel;
  hud.dataset.kind = d.kind;
  if (d.foes)
    for (const id of run.pair) {
      const layer = document.createElement("div");
      layer.className = "twin";
      layer.style.backgroundImage = 'url("' + assets[keepers[id].art] + '")';
      art.append(layer);
    }
  byId("extra").innerHTML =
    (["mass", "answer"].includes(d.kind) ? "" : '<button id="invoke" aria-label="' + say.spells + '"></button>') +
    (d.foes ? '<div id="targets"><button></button><button></button></div>' : "") +
    '<div id="chant"></div>';
  if (byId("invoke")) byId("invoke").onclick = toggleCast;
  if (d.foes) Array.from(byId("targets").children).forEach((el, i) => (el.onclick = () => aim(i)));
}
function aim(i) {
  if (!duel.foes || !duel.foes[i] || casting || duel.done) return;
  duel.target = i;
  music.effect("tick", i * 2);
  riteRefresh();
}
function riteRefresh() {
  const d = duel,
    k = d.kind,
    button = byId("invoke");
  if (button) {
    button.disabled = !d.ready && !casting;
    button.textContent = casting
      ? "Abbrechen"
      : d.ready
        ? say.invoke
        : d.ward
          ? say.ward + d.ward
          : "◇ " + d.energy + " / " + d.need;
  }
  if (d.foes)
    Array.from(byId("targets").children).forEach((el, i) => {
      el.disabled = !d.foes[i];
      el.classList.toggle("aim", d.target === i);
      el.textContent = (d.target === i ? "◆ " : "") + keepers[run.pair[i]].name + " · " + d.foes[i];
      art.children[i].style.opacity = d.foes[i] ? 1 : 0;
    });
  if (["night", "wax", "day", "path"].includes(k))
    byId("name").textContent = run.wins + 1 + " · " + d.boss.name;
  if (k === "mass")
    byId("blood").textContent = clockLabel(Math.max(0, Math.min(600, Math.ceil(600 - time()))));
  if (k === "wax") byId("blood").textContent = "Wachs " + Math.ceil(d.wax * 100) + " %";
  if (k === "day" || d.cursed(3)) byId("boon").textContent = "";
  if (d.combo >= 10) byId("points").lastElementChild.textContent = "✦ " + d.combo + " ×";
}
function toggleCast() {
  if (casting) return closeCast();
  if (!duel.ready || duel.done) return;
  casting = { at: music.c.currentTime, t: time(), song: "" };
  music.locked = true;
  for (const bus of [music.bus, music.backing]) bus.gain.setTargetAtTime(0.17, casting.at, 0.05);
  byId("chant").innerHTML =
    '<b id="sequence"></b>' +
    chants.map(([seq, name]) => "<span>" + chantCode(seq) + "　" + name + "</span>").join("");
  chantPrompt();
  riteRefresh();
}
function chantPrompt() {
  byId("sequence").textContent = chantCode(casting.song) + " ◇".repeat(3 - casting.song.length);
}
function closeCast() {
  music.start += music.c.currentTime - casting.at;
  music.locked = false;
  casting = null;
  for (const bus of [music.bus, music.backing]) bus.gain.setTargetAtTime(1, music.c.currentTime, 0.05);
  byId("chant").innerHTML = "";
  riteRefresh();
}
function tempo(b) {
  const now = music.c.currentTime - outputDelay(music, performance.now());
  music.start = now - ((now - music.start) * b) / music.beat;
  music.beat = b;
}
function chantTap(l) {
  sing(l, music.c.currentTime);
  casting.song += l;
  if (casting.song.length < 3) return chantPrompt();
  const { song, t } = casting;
  closeCast();
  const id = counterLane(song);
  if (id < 0) {
    impact(l, "#ffc5a1", 0.5, "Verklungen");
    return;
  }
  if (id === 1 && (duel.kind === "day" || duel.cursed(3))) {
    impact(l, "#ff8065", 0.4, say.sealed);
    return;
  }
  if (!duel.cast(song, t)) return;
  if (id === 2) tempo(duel.beat * 2);
  legacy.spells.push(song);
  legacy.spells = legacy.spells.slice(-3);
  impact(l, "#ffcc7c", 2, chants[id][1]);
  music.effect("bell");
  refresh();
}
function specialEvent(type, n) {
  const d = duel;
  if (d.kind === "day" && n && run.lostLives.length < d.max - d.hp) {
    const cause = type === "short" && n.ice ? say.causes.thaw : say.causes[type];
    if (cause) {
      const lane = ["links", "Mitte", "rechts"][n.lane];
      run.lostLives.push("Runde " + (run.wins + 1) + " · " + cause + " (" + lane + ")");
    }
  }
  if (type === "win" || type === "loss") {
    if (type === "loss" && run.kind === "path") {
      legacy.journey = null;
      storeRites();
    }
    d.finishedAt = performance.now();
    music.effect(type);
    refresh();
    waiting = setTimeout(resolveBout, 650);
    return true;
  }
  if (["shatter", "reflected", "reborn"].includes(type)) {
    if (type === "shatter") d.broken = { at: performance.now(), lane: n.lane };
    music.effect("bell");
    impact(
      n.lane,
      "#9cf8ff",
      1.6,
      say.special[type],
    );
    refresh();
    return true;
  }
  if (["hit", "perfect", "bell"].includes(type)) {
    if (d.kind === "answer") sing(n.lane, music.c.currentTime);
    else if (d.kind === "mass") music.lead(n.lane, music.fx, music.c.currentTime, 0.85, n.time / d.beat);
    else if (d.weapon && !prefs.reduced) impact(n.lane, arms[d.weapon][3], 0.45, "");
  }
  return false;
}
function sing(lane, time) {
  music.voice(lane, music.fx, time, 0.78);
}
function trialFrame(t) {
  const d = duel;
  if (!casting && d.slowUntil && t >= d.slowUntil) {
    tempo(d.beat);
    d.slowUntil = 0;
  }
  if (d.kind === "wax") {
    const v = Math.ceil(d.wax * 100);
    if (v !== d.shine) {
      d.shine = v;
      art.style.filter = "brightness(" + (0.14 + 0.0086 * v) + ")";
      byId("blood").textContent = "Wachs " + v + " %";
      music.shade.frequency.setTargetAtTime(240 + 19760 * d.wax * d.wax, music.c.currentTime, 0.12);
    }
  }
  if (d.kind === "mass") {
    const bar = Math.max(0, Math.floor(t / 5)),
      i = movements.findIndex((m) => bar < m[2]);
    if (i >= 0) byId("name").textContent = roman[i] + " · " + movements[i][0];
    byId("blood").textContent = clockLabel(Math.max(0, Math.min(600, Math.ceil(600 - t))));
    for (const el of byId("health").children) el.style.transform = "scaleX(" + (say.fills ? 1 - d.enemy / 600 : d.enemy / 600) + ")";
  }
  if (d.foes) {
    const n = d.notes.find((n) => !n.state && t <= n.time + d.window);
    for (let j = 0; j < 2; j++) byId("targets").children[j].classList.toggle("attacks", j === n?.source);
  }
}
function trialArena(t, now) {
  const d = duel;
  if (d.kind === "answer") return drawAnswer(t);
  if (d.combo >= 10) {
    const intensity = Math.min(0.52, d.combo * 0.01);
    for (const x of [0, W]) {
      glow(x, H * 0.54, U * 0.68, "#ef290c", intensity);
      if (d.combo >= 50)
        for (let j = 0; j < 6; j++) {
          const y = H * (0.12 + j * 0.157),
            dir = x ? -1 : 1;
          let sx = x,
            sy = y;
          for (let i = 1; i <= 7; i++) {
            const nx = sx + dir * U * 0.024,
              ny = sy + Math.sin(j * 13 + i * 4) * R * 0.51;
            line(sx, sy, nx, ny, 2, "#fdb273bb");
            sx = nx;
            sy = ny;
          }
        }
    }
  }
  if (d.broken && !prefs.reduced) {
    const q = (now - d.broken.at) / 800,
      l = d.broken.lane;
    if (q >= 0 && q < 1) {
      const x = W / 2 + (l - 1) * U * 0.194,
        y = H * (l === 1 ? 0.186 : 0.254);
      ctx.save();
      ctx.globalAlpha = 1 - q;
      for (let i = 0; i < 20; i++) {
        const a = (i * TAU) / 20,
          r = R * (0.5 + q * ((i % 4) + 1));
        const sx = x + Math.sin(a) * r,
          sy = y + Math.cos(a) * r + q * q * R * 2;
        poly(
          [sx, sy, sx + R * 0.24 * Math.cos(a), sy + R * 0.2, sx + R * 0.16, sy - R * 0.23],
          "#ffdc84",
          "#8a4610",
        );
      }
      ctx.restore();
    }
  }
  if (d.shell)
    for (const l of lanes) {
      const hp = d.shell[l];
      if (!hp) continue;
      const x = W / 2 + (l - 1) * U * 0.194,
        y = H * (l === 1 ? 0.186 : 0.254),
        size = Math.min(R * 0.68, H * 0.058);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(size, size);
      glow(0, 0, 2, "#ffc778", 0.28);
      poly([-1, -0.8, 0, -1.16, 1, -0.8, 0.82, 0.59, 0, 1.14, -0.82, 0.59], "#191317ed", "#e3bb79", 0.06);
      ring(0.75, "#a58259", 0.045);
      ring(0.85, "#fff3b1", 0.086, -TAU / 4, TAU * (hp / [9, 12, 9][l] - 0.25));
      ctx.restore();
      label(String(hp), x, y, size * 0.93, "#fff3ce");
    }
  if (d.kind === "wax") {
    const x = W * 0.5,
      y = H * 0.25;
    glow(x, y, U * 0.27, "#ff8b21", d.wax * 0.49);
    line(x - U * 0.13, y, x + U * 0.13, y, 4, "#5b3325");
    line(x - U * 0.13, y, x + U * (d.wax * 0.26 - 0.13), y, 4, "#ffe8ae");
  }
  if (d.slowUntil) label(say.slow, W * 0.5, H * 0.29, U * 0.035, "#91eeff");
  if (casting) {
    for (let l of lanes) sigil(l, t, null);
    return;
  }
  arena(t, now);
}
