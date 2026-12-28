// Zeichnet die Gärten für „Erst selbst programmieren“, dazu Mähwin und den Igel. Aufruf: npm run bilder.
// maehwin/schere.js und maehwin/zeichnen.js sind Kopien aus coxilab (public/maehwin/), hier nichts ändern.
import { readFileSync, writeFileSync } from "node:fs";
import { korn } from "./maehwin/schere.js";
import * as Z from "./maehwin/zeichnen.js";

const ZIEL = new URL("../../src/assets/schnitt/", import.meta.url);
const GAERTEN = JSON.parse(readFileSync(new URL("../../src/lib/rl/gaerten.json", import.meta.url), "utf8"));
const lege = (name, svg) => writeFileSync(new URL(`${name}.svg`, ZIEL), `${svg}\n`);
const huelle = (box, inhalt) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${inhalt}</svg>`;

for (const [name, karte] of Object.entries(GAERTEN)) {
  // Den Igel klebt die Seite selbst auf, damit er erschrecken kann. Unter ihm wächst Gras.
  // Blumen heißen beim Zeichnen B, beim Rover ist B schon das Bonbon.
  const w = { b: karte[0].length, h: karte.length, feld: [...karte.join("").replaceAll("I", ".").replaceAll("F", "B")] };
  // Das Papierkorn (ein eigenes Bild) lädt in einem <img> nicht mit, deshalb fällt es hier weg.
  const hoch = Z.garten(w, "", []).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/ role="img" aria-label="" focusable="false"/, "").replace(/<g id="maeher".*?<\/g><\/g>/s, "").replace('<g id="pfeile"></g>', "").replace(korn(w.b * 60, w.h * 60), "");
  lege(`garten-${name}`, hoch);
  // Gemäht wird nur, wo man fahren kann, der Rest bleibt leer.
  lege(`garten-${name}-kurz`, huelle(`0 0 ${w.b * 60} ${w.h * 60}`, w.feld.map((f, k) => (f === "." ? Z.gemaeht(w, k) : "")).join("")));
}
lege("maehwin", huelle("-30 -30 60 60", Z.maeher()));
lege("maehwin-igel", huelle("-30 -30 60 60", Z.igel(0)));
