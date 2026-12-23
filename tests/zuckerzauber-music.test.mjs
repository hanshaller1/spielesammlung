import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const src = (file) =>
  readFileSync(new URL("../public/zuckerzauber/" + file + ".js", import.meta.url), "utf8");
test("Each recipe has its own eight-bar melody with contrasting sections", () => {
  const sheets = runInNewContext(src("score") + "\n;phrases.slice(1)");
  assert.equal(new Set(sheets.map((s) => s.join(""))).size, 45);
  for (const sheet of sheets) {
    assert.equal(sheet.length, 8);
    assert(new Set(sheet).size >= 5);
    for (const motif of sheet) assert.match(motif, /^[.123]{16}$/);
  }
});
