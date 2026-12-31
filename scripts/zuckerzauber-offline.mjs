import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
const path = (name) => new URL("../public/zuckerzauber/" + name, import.meta.url);
const read = (name) => readFileSync(path(name), "utf8");
const data = (name, mime) => "data:" + mime + ";base64," + readFileSync(path(name)).toString("base64");
const css = read("style.css").replace(
  /url\((\w+\.woff2)\)/g,
  (_, name) => "url(" + data(name, "font/woff2") + ")",
);
const code = [];
const html = read("index.html")
  .replace("icon.webp", data("icon.webp", "image/webp"))
  .replace("morgen.webp", data("morgen.webp", "image/webp"))
  .replace("intro.mp4", data("intro.mp4", "video/mp4"))
  .replace(/<link rel="stylesheet"[^>]+>/, () => "<style>" + css + "</style>")
  .replace(/<script defer src="((?:\.\.\/taktwerk\/)?\w+\.js)"><\/script>/g, (_, name) => {
    code.push(read(name)
        .replace(/['"](\w+\.webp)['"]/g, (_, name) => "'" + data(name, "image/webp") + "'")
        .replace(/['"](\w+\.wav)['"]/g, (_, name) => "'" + data(name, "audio/wav") + "'"));
    return "";
  });
const licenses = ["baloo"]
  .map((font) => read(font + "-LICENSE.txt"))
  .join("\n")
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;");
const out = new URL("../outputs/zuckerzauber/", import.meta.url);
mkdirSync(out, { recursive: true });
writeFileSync(
  new URL("Zuckerzauber.html", out),
  html.replace(
    "</body>",
    () => "<script>" + code.join("\n;\n") + "</script><template>" + licenses + "</template></body>",
  ),
);
