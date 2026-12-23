"use strict";

// Keep the game clock stopped until the film has finished or been skipped.
const intro = (() => {
  const panel = byId("prologue");
  const film = byId("trailer");
  const sound = byId("introSound");
  const skip = byId("introSkip");
  const localApp = location.origin === "https://appassets.androidplatform.net";
  let active = true;
  let suspended = document.hidden;
  let timer, blobUrl;
  const controller = new AbortController();
  view = "intro";
  document.body.dataset.view = view;

  function finish() {
    if (!active) return;
    active = false;
    clearTimeout(timer);
    controller.abort();
    document.removeEventListener("visibilitychange", visibility);
    document.removeEventListener("keydown", key, true);
    film.onerror = film.onended = film.ontimeupdate = null;
    film.pause();
    film.removeAttribute("src");
    film.load();
    if (blobUrl) URL.revokeObjectURL(blobUrl);
    panel.remove();
    home();
    requestAnimationFrame(draw);
  }

  function key(e) {
    if (!active) return;
    if (e.key === "Tab") return;
    if (document.activeElement === sound && (e.key === "Enter" || e.code === "Space")) {
      e.stopPropagation();
      return;
    }
    e.stopPropagation();
    if (["Escape", "Enter", "Space"].includes(e.code)) {
      e.preventDefault();
      if (!e.repeat) finish();
    }
  }

  function updateSound() {
    sound.textContent = film.muted ? "Ton an" : "Ton aus";
    sound.setAttribute("aria-label", film.muted ? "Intro mit Ton abspielen" : "Intro stummschalten");
  }

  // A missing codec, interrupted transfer or stalled decoder must not block play.
  function watchdog() {
    clearTimeout(timer);
    if (active && !suspended) timer = setTimeout(finish, 5500);
  }

  async function play() {
    if (!active || suspended || !film.hasAttribute("src")) return;
    try {
      await film.play();
    } catch (error) {
      if (!active || suspended || !film.paused) return;
      if (error.name !== "NotAllowedError" || film.muted) return finish();
      film.muted = true;
      updateSound();
      try {
        await film.play();
      } catch {
        if (!suspended && film.paused) finish();
      }
    }
  }

  function pause() {
    if (!active) return;
    suspended = true;
    clearTimeout(timer);
    film.pause();
  }

  function resume() {
    if (!active || document.hidden || !suspended) return;
    suspended = false;
    watchdog();
    play();
  }

  function visibility() {
    if (document.hidden) pause();
    else resume();
  }

  async function start() {
    const source = innerHeight > innerWidth ? "hoch.mp4" : "intro.mp4";
    watchdog();
    try {
      if (localApp) {
        // WebView's local asset stream does not serve byte ranges.
        const response = await fetch(source, { signal: controller.signal });
        if (!response.ok) return finish();
        const file = await response.blob();
        if (!active) return;
        blobUrl = URL.createObjectURL(file);
      }
      film.src = blobUrl || source;
      await play();
    } catch {
      finish();
    }
  }

  film.onended = film.onerror = finish;
  film.ontimeupdate = watchdog;
  film.volume = Math.max(0, Math.min(1, (prefs.music || 72) / 100));
  film.muted = !prefs.music;
  updateSound();
  sound.onclick = () => {
    film.muted = !film.muted;
    updateSound();
    if (film.paused) play();
  };
  skip.onclick = finish;
  document.addEventListener("keydown", key, true);
  document.addEventListener("visibilitychange", visibility);
  start();
  return { finish, pause, resume };
})();
