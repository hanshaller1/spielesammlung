import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const src = readFileSync(new URL("../public/zuckerzauber/intro.js", import.meta.url), "utf8");

function intro(callbacks = true) {
  const menu = { setAttribute() {}, removeAttribute() {} };
  const video = {
    classList: new Set(),
    dataset: { src: "intro.mp4" },
    readyState: 0,
    currentTime: 0,
    paused: false,
    async play() {},
    pause() {
      this.paused = true;
    },
    removeAttribute() {},
    load() {},
  };
  if (callbacks) video.requestVideoFrameCallback = (fn) => (video.frame = fn);
  const elements = { intro: { querySelector: () => video, remove() {} }, audible: {}, skip: {} };
  runInNewContext(src, {
    byId: (id) => elements[id],
    menu,
    window: {},
    document: { addEventListener() {}, removeEventListener() {} },
    location: { hostname: "localhost" },
    prefs: { music: 80 },
    requestAnimationFrame: (fn) => fn(),
  });
  return { video, menu, skip: elements.skip.onclick };
}

test("The intro requires playback and a decoded frame in either order", () => {
  for (const first of ["onplaying", "frame"]) {
    const { video } = intro();
    video.readyState = 2;
    video[first]();
    assert(!video.classList.has("playing"));
    video[first === "onplaying" ? "frame" : "onplaying"]();
    assert(video.classList.has("playing"));
  }
});

test("Without frame callbacks the still remains until the video clock advances", () => {
  const { video } = intro(false);
  video.readyState = 4;
  video.onplaying();
  video.ontimeupdate();
  assert(!video.classList.has("playing"));
  video.currentTime = 0.016;
  video.ontimeupdate();
  assert(video.classList.has("playing"));
});

test("Skipping before the first frame releases the menu and ignores late callbacks", () => {
  const { video, menu, skip } = intro();
  video.onplaying();
  skip();
  video.readyState = 4;
  video.frame();
  assert.equal(menu.inert, false);
  assert(!video.classList.has("playing"));
});
