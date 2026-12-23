import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const src = readFileSync(new URL("../public/totenglocke/intro.js", import.meta.url), "utf8");

function boot({ callbacks = true, portrait = false, fetch } = {}) {
  const film = {
    classList: new Set(),
    readyState: 0,
    currentTime: 0,
    paused: true,
    async play() {
      this.paused = false;
    },
    pause() {
      this.paused = true;
    },
    hasAttribute(name) {
      return name in this;
    },
    removeAttribute(name) {
      delete this[name];
    },
    load() {},
  };
  if (callbacks) film.requestVideoFrameCallback = (fn) => (film.frame = fn);
  const elements = {
    prologue: { remove() {} },
    tallFrame: {},
    trailer: film,
    introSound: { setAttribute() {} },
    introSkip: {},
  };
  let homes = 0;
  const intro = runInNewContext(src + "\n;intro", {
    view: "",
    byId: (id) => elements[id],
    innerWidth: 720,
    innerHeight: portrait ? 1280 : 405,
    location: { origin: fetch ? "https://appassets.androidplatform.net" : "https://localhost" },
    document: { body: { dataset: {} }, addEventListener() {}, removeEventListener() {} },
    prefs: { music: 72 },
    AbortController,
    fetch,
    URL,
    setTimeout() {},
    clearTimeout() {},
    home: () => homes++,
    requestAnimationFrame: (fn) => fn(),
    draw() {},
  });
  return { film, intro, elements, homes: () => homes };
}

test("Both crops wait for playback and a decoded frame, in either order", () => {
  for (const portrait of [true, false]) {
    const { film, elements } = boot({ portrait });
    assert.equal(film.src, portrait ? "hoch.mp4" : "intro.mp4");
    assert.equal(elements.tallFrame.media, portrait ? "all" : "not all");
    film.readyState = 2;
    const steps = [film.onplaying, film.frame];
    if (portrait) steps.reverse();
    steps[0]();
    assert(!film.classList.has("playing"));
    steps[1]();
    assert(film.classList.has("playing"));
  }
});

test("Absent or throttled frame callbacks require progress and current frame data", () => {
  for (const callbacks of [false, true]) {
    const { film } = boot({ callbacks });
    film.readyState = 4;
    film.onplaying();
    film.ontimeupdate();
    assert(!film.classList.has("playing"));
    film.currentTime = 0.03;
    film.readyState = 1;
    film.ontimeupdate();
    assert(!film.classList.has("playing"));
    film.readyState = 2;
    film.ontimeupdate();
    assert(film.classList.has("playing"));
  }
});

test("Skip, error and end release the menu once and ignore late frames", () => {
  for (const action of ["finish", "onerror", "onended"]) {
    const { film, intro, homes } = boot();
    film.onplaying();
    if (action === "finish") intro.finish();
    else film[action]();
    film.readyState = 4;
    film.frame();
    intro.finish();
    assert(!film.classList.has("playing"));
    assert.equal(homes(), 1);
  }
});

test("Android allows mute and skip during the local video fetch", async () => {
  let complete, signal;
  const { film, elements, homes } = boot({
    fetch: (_, options) => {
      signal = options.signal;
      return new Promise((resolve) => (complete = resolve));
    },
  });
  elements.introSound.onclick();
  assert(film.muted && film.paused);
  elements.introSkip.onclick();
  assert(signal.aborted);
  complete({ ok: true, blob: async () => new Blob(["unused"]) });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(homes(), 1);
  assert(!film.hasAttribute("src"));
});
