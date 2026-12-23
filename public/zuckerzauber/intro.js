"use strict";
(() => {
  const overlay = byId("intro"),
    video = overlay.querySelector("video"),
    sound = byId("audible");
  let blobURL,
    closed = false;
  const originalBack = window.bakeryBack;
  function close() {
    if (closed) return;
    closed = true;
    video.pause();
    video.removeAttribute("src");
    video.load();
    if (blobURL) URL.revokeObjectURL(blobURL);
    overlay.remove();
    window.bakeryBack = originalBack;
    document.removeEventListener("keydown", key, true);
    menu.inert = false;
    menu.removeAttribute("aria-hidden");
  }
  function key(e) {
    if (["Space", "Enter", "Escape"].includes(e.code)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (document.activeElement === sound && e.code !== "Escape") sound.click();
      else close();
    }
  }
  window.bakeryBack = () => {
    close();
    return true;
  };
  menu.inert = true;
  menu.setAttribute("aria-hidden", "true");
  document.addEventListener("keydown", key, true);
  byId("skip").onclick = close;
  video.onended = video.onerror = close;
  video.onvolumechange = () => (sound.textContent = video.muted ? "♫ Ton an" : "♫ Ton aus");
  sound.onclick = () => {
    video.muted = !video.muted;
    if (!video.muted && !video.volume) video.volume = 0.9;
    video.play().catch(close);
  };
  document.addEventListener("visibilitychange", () => {
    if (closed) return;
    if (document.hidden) video.pause();
    else video.play().catch(close);
  });
  async function start() {
    try {
      let src = video.dataset.src;
      if (location.hostname === "appassets.androidplatform.net") {
        // Chromium media playback needs seekable data. Android's asset response is a stream.
        const res = await fetch(src);
        if (!res.ok) throw Error("Film");
        const blob = await res.blob();
        if (closed) return;
        src = blobURL = URL.createObjectURL(blob);
      }
      if (closed) return;
      video.volume = Math.min(1, prefs.music / 80);
      video.muted = !prefs.music;
      sound.textContent = video.muted ? "♫ Ton an" : "♫ Ton aus";
      video.src = src;
      try {
        await video.play();
      } catch (err) {
        if (closed || document.hidden) return;
        video.muted = true;
        await video.play();
      }
    } catch (err) {
      if (!document.hidden) close();
    }
  }
  start();
})();
