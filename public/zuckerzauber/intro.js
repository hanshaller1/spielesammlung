"use strict";
(() => {
  const overlay = byId("intro"),
    video = overlay.querySelector("video"),
    sound = byId("audible");
  let blobURL,
    closed = false;
  // Keep the still visible while the browser fetches, buffers and decodes.
  // "playing" alone can fire before the compositor receives a video frame.
  const hasFrames = typeof video.requestVideoFrameCallback === "function";
  let frameReady = false,
    playing = false;
  function reveal() {
    if (closed || !playing || !frameReady || video.paused || video.readyState < 2) return;
    video.classList.add("playing");
    video.onplaying = video.ontimeupdate = null;
  }
  function firstFrame() {
    frameReady = true;
    reveal();
  }
  video.onplaying = () => {
    playing = true;
    if (!hasFrames) requestAnimationFrame(checkProgress);
    reveal();
  };
  function checkProgress() {
    if (closed || frameReady || video.paused) return;
    if (video.currentTime > 0 && video.readyState >= 2) firstFrame();
  }
  if (hasFrames) video.requestVideoFrameCallback(firstFrame);
  // Some WebViews expose frame callbacks but throttle them on transparent layers.
  video.ontimeupdate = checkProgress;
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
  video.volume = Math.min(1, prefs.music / 80);
  video.muted = !prefs.music;
  sound.textContent = video.muted ? "♫ Ton an" : "♫ Ton aus";
  sound.onclick = () => {
    video.muted = !video.muted;
    if (!video.muted && !video.volume) video.volume = 0.9;
    if (video.hasAttribute("src")) video.play().catch(close);
  };
  document.addEventListener("visibilitychange", () => {
    if (closed || !video.hasAttribute("src")) return;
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
