// Loads the scripts of Totenglocke and Zuckerzauber the way index.html does. Each
// part combines a game's own file with the shared core it builds on.
import { readFileSync } from "node:fs";
const parts = {
  duel: ["daten", "../taktwerk/duell"],
  ritual: ["worte", "../taktwerk/modi"],
  score: ["../taktwerk/klang", "score"],
  input: ["../taktwerk/eingabe"],
  nights: ["../taktwerk/lauf", "../taktwerk/menues", "../taktwerk/buehne", "nights"],
};
export const quellen = (game) => (part) =>
  (parts[part] || [part])
    .map((file) => readFileSync(new URL("../public/" + game + "/" + file + ".js", import.meta.url), "utf8"))
    .join("\n");
