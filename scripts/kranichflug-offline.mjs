import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
const source = new URL("../public/kranichflug/", import.meta.url);
const out = new URL("../outputs/kranichflug/", import.meta.url);
const read = (name) => readFileSync(new URL(name, source), "utf8");
const uri = (file, type) => "data:" + type + ";base64," + readFileSync(new URL(file, source)).toString("base64");
let html = read("index.html");
const css = read("style.css").replace(/url\((\w+\.woff2)\)/g, (_, name) => "url(" + uri(name, "font/woff2") + ")");
html = html
  .replace(/<link rel="stylesheet"[^>]+>/, () => "<style>" + css + "</style>")
  .replaceAll("siegel.svg", uri("siegel.svg", "image/svg+xml"));
const code = [];
html = html.replace(/<script defer src="(\w+\.js)"><\/script>/g, (_, name) => {
  code.push(read(name));
  return "";
});
const licenses = ["barlow", "bodoni"].map((font) => read(font + "-LICENSE.txt")).join("\n");
html = html.replace(
  "</body>",
  () =>
    "<script>" +
    code.join("\n") +
    '</script><template id="font-licenses">' +
    licenses.replaceAll("&", "&amp;").replaceAll("<", "&lt;") +
    "</template></body>",
);
mkdirSync(out, { recursive: true });
writeFileSync(new URL("Kranichflug.html", out), html);
