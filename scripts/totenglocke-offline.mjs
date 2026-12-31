import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
const path = (name) => new URL("../public/totenglocke/" + name, import.meta.url);
const read = (name) => readFileSync(path(name), "utf8");
const data = (name, mime) => "data:" + mime + ";base64," + readFileSync(path(name)).toString("base64");
const css = read("style.css").replace(
  /url\((\w+\.woff2)\)/g,
  (_, name) => "url(" + data(name, "font/woff2") + ")",
);
const types = { mp3: "audio/mpeg", wav: "audio/wav", webp: "image/webp", mp4: "video/mp4" };
const code = [];
const html = read("index.html")
  .replace("zeichen.svg", data("zeichen.svg", "image/svg+xml"))
  .replace(/(src|srcset)="(\w+\.webp)"/g, (_, attr, name) => attr + '="' + data(name, "image/webp") + '"')
  .replace(/<link rel="stylesheet"[^>]+>/, () => "<style>" + css + "</style>")
  .replace(/<script defer src="((?:\.\.\/taktwerk\/)?\w+\.js)"><\/script>/g, (_, name) => {
    code.push(
      read(name).replace(
        /['"](\w+\.(webp|mp4|mp3|wav))['"]/g,
        (_, file, type) => "'" + data(file, types[type]) + "'",
      ),
    );
    return "";
  });
const licenses = ["cinzel", "barlow"]
  .map((font) => read(font + "-LICENSE.txt"))
  .join("\n")
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;");
const out = new URL("../outputs/totenglocke/", import.meta.url);
mkdirSync(out, { recursive: true });
writeFileSync(
  new URL("Totenglocke.html", out),
  html.replace(
    "</body>",
    () => "<script>" + code.join("\n;\n") + "</script><template>" + licenses + "</template></body>",
  ),
);
