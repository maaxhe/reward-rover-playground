// Der Garten von oben, aus Papier geschnitten. Ein Feld ist 60 mal 60.
// Jedes Feld bleibt samt Schatten in seinen Grenzen, damit man es einzeln neu zeichnen kann.
import { A, F, INK, K, P, R, T, korn, roh, saeen, zeichne, zf } from "./schere.js";
const Z = 60;
const WEISS = "#fdfcf7";
const mitte = (w, k) => [(k % w.b) * Z + 30, Math.floor(k / w.b) * Z + 30];
const grund = (x, y, farbe) => roh(`<path d="${R(x, y, Z, Z)}" fill="${farbe}"/>`); // ohne schiefen Schnitt, sonst klaffen Lücken
/** Ein Blatt, mit zwei Schnitten aus der Schere: Spitze, Bauch, Stiel. */
const blatt = (x, y, w, l, b, farbe) => {
  const c = Math.cos(w); const s = Math.sin(w);
  const q = (a, o) => [(x + c * a - s * o).toFixed(1), (y + s * a + c * o).toFixed(1)];
  F(P(q(0, 0), q(l * 0.3, b * 0.85), q(l * 0.62, b * 0.8), q(l, 0), q(l * 0.55, -b), q(l * 0.22, -b * 0.7)), farbe);
};
const halme = (x, y, g = 1, farbe = "#3f7a45") => F(`M${x - 5 * g} ${y}L${x - 7 * g} ${y - 8 * g}L${x - 2 * g} ${y - 2 * g}L${x} ${y - 13 * g}L${x + 2 * g} ${y - 2 * g}L${x + 8 * g} ${y - 9 * g}L${x + 5 * g} ${y}Z`, farbe);
const klee = (x, y) => { for (let i = 0; i < 3; i += 1) blatt(x, y, i * 2.1 - 1.2, 7, 3.2, "#86bb6c"); };

/* Sechs Stücke Wiese. Manche sind fast leer, damit das Auge zwischendurch Ruhe hat. */
const WIESE = [
  (x, y) => { halme(x + 17, y + 24); halme(x + 43, y + 47, 0.8); },
  (x, y) => halme(x + 41, y + 27, 1.1),
  (x, y) => { klee(x + 15, y + 42); klee(x + 25, y + 48); halme(x + 45, y + 20, 0.7); },
  (x, y) => { halme(x + 24, y + 48, 1.2); },
  (x, y) => { A(`M${x + 38} ${y + 42}L${x + 42} ${y + 37}L${x + 49} ${y + 38}L${x + 52} ${y + 44}L${x + 46} ${y + 48}L${x + 39} ${y + 47}Z`, "#a9b3a6"); halme(x + 17, y + 22, 0.9); },
  (x, y) => { halme(x + 14, y + 47, 0.7); klee(x + 43, y + 16); },
];
function gras(x, y, kurz) {
  const s = Math.round(x / Z); const r = Math.round(y / Z);
  if (kurz) {
    // Gemähte Bahn: helles Papier mit zwei Streifen, ein paar abgeschnittene Halme bleiben liegen.
    grund(x, y, "#b3d37f");
    F(P([x, y + 7], [x + Z, y + 8], [x + Z, y + 22], [x, y + 21]), "#c4df94");
    F(P([x, y + 37], [x + Z, y + 36], [x + Z, y + 51], [x, y + 52]), "#c4df94");
    for (let i = 0; i < 3; i += 1) blatt(x + 10 + zf() * 38, y + 10 + zf() * 38, zf() * 6, 6, 1, "#6c9c4c");
    return;
  }
  grund(x, y, (s + r) % 2 ? "#5b9a57" : "#64a45f");
  WIESE[[0, 3, 5, 1, 2, 3, 1, 4, 0, 5, 1, 2, 3][(s * 5 + r * 3 + s * r) % 13]](x, y);
}
function hecke(w, x, y) {
  const s = Math.round((x - 30) / Z); const r = Math.round((y - 30) / Z);
  const einzeln = w.b === 1;
  // Neben einer anderen Hecke und am Gartenrand läuft die Hecke durch, sonst bekommt sie eine geschnittene Blätterkante.
  const zu = (a, b) => (a < 0 || b < 0 || a >= w.b || b >= w.h ? !einzeln : w.feld[b * w.b + a] === "#");
  const seiten = [zu(s, r - 1), zu(s + 1, r), zu(s, r + 1), zu(s - 1, r)];
  grund(x - 30, y - 30, "#4d8a4e");
  const i = seiten.map((v) => (v ? 30.4 : 25));
  const ecke = [[-i[3], -i[0]], [i[1], -i[0]], [i[1], i[2]], [-i[3], i[2]]];
  const p = [];
  for (let n = 0; n < 4; n += 1) {
    const [ax, ay] = ecke[n]; const [bx, by] = ecke[(n + 1) % 4];
    const rund = !seiten[n] && !seiten[(n + 3) % 4] ? 7 : 0; // freie Ecken abschneiden
    const ende = !seiten[n] && !seiten[(n + 1) % 4] ? 7 : 0;
    const l = Math.hypot(bx - ax, by - ay); const ex = (bx - ax) / l; const ey = (by - ay) / l;
    p.push([ax + ex * rund, ay + ey * rund]);
    if (seiten[n]) continue;
    // Drei oder vier ungleich breite Laubbüschel je Seite, dazwischen eine Kerbe
    const breit = Array.from({ length: zf() < 0.5 ? 3 : 4 }, () => 0.7 + zf() * 0.7);
    const summe = breit.reduce((a, b) => a + b, 0);
    let t = rund;
    breit.forEach((b, j) => {
      const g = ((l - rund - ende) * b) / summe; const hoch = 2 + zf() * 2;
      for (const [o, h] of [[0.16, hoch * 0.6], [0.45, hoch], [0.8, hoch * 0.7], [1, -2.4]]) if (o < 1 || j < breit.length - 1) p.push([ax + ex * (t + g * o) + ey * h, ay + ey * (t + g * o) - ex * h]);
      t += g;
    });
    p.push([bx - ex * ende, by - ey * ende]);
  }
  const d = P(...p.map(([a, b]) => [(x + a).toFixed(1), (y + b).toFixed(1)]));
  roh(`<path d="${d}" fill="${INK}" opacity=".22" transform="translate(1.4 2)"/><path d="${d}" fill="#2c5f49"/>`);
  // Zweige: je drei Blätter an einer Stelle, statt gleichmäßig gestreut
  const zweig = [[-14, -12], [12, -15], [15, 9], [-11, 14], [1, 0]];
  const luecke = (s * 3 + r * 5) % 5;
  zweig.forEach(([a, b], n) => {
    if (n === luecke || n === (luecke + 2) % 5) return;
    const wi = zf() * 6.28; const f = n % 2 ? "#3f7f5c" : "#377253";
    const bx = x + a + zf() * 5 - 2.5; const by = y + b + zf() * 5 - 2.5;
    blatt(bx, by, wi, 12, 3.4, f); blatt(bx, by, wi + 0.95, 10, 3, f); blatt(bx, by, wi - 1, 9, 2.8, n === 1 ? "#5c9a6c" : f);
  });
  // Hier und da wohnt jemand in der Hecke
  const [zx, zy] = [x + zweig[luecke][0], y + zweig[luecke][1]];
  const fund = einzeln ? 9 : (s * 4 + r * 9 + w.b + w.feld.indexOf("S")) % 23;
  if (fund === 0) { A(K(zx, zy, 9, 8), "#8a5a34"); F(K(zx, zy, 6, 5), "#5e3b22"); F(K(zx - 2, zy, 2.4, 3), "#cfe3ea"); F(K(zx + 2.6, zy + 0.6, 2.4, 3), "#cfe3ea"); }
  if (fund === 4 || fund === 8 || fund === 15) [[0, 0], [5, 3], [-3, 5], [3, -5]].slice(fund === 4 ? 0 : 1).forEach(([a, b]) => F(K(zx + a, zy + b, 2.4), "#c9473f"));
  if (fund === 6) { // eine Amsel
    A(`M${zx - 11} ${zy + 3}L${zx - 3} ${zy - 5}L${zx + 5} ${zy - 5}L${zx + 7} ${zy + 1}L${zx + 1} ${zy + 6}Z`, "#1d2f4d");
    F(K(zx + 6, zy - 5, 4), "#1d2f4d"); F(P([zx + 9, zy - 7], [zx + 15, zy - 4.6], [zx + 9, zy - 3]), "#e8a02f"); F(K(zx + 7, zy - 6, 0.9), WEISS);
  }
}
const PLATTEN = [
  [[[4, 5], [27, 4], [29, 24], [5, 27]], [[33, 4], [55, 6], [56, 33], [34, 31]], [[5, 32], [29, 29], [31, 55], [6, 56]], [[35, 36], [56, 38], [54, 56], [36, 55]]],
  [[[4, 4], [38, 5], [35, 26], [5, 23]], [[43, 5], [56, 5], [56, 27], [40, 26]], [[5, 29], [22, 30], [24, 55], [4, 56]], [[28, 31], [56, 32], [55, 55], [29, 56]]],
  [[[5, 5], [24, 4], [22, 33], [4, 31]], [[29, 5], [55, 4], [56, 22], [28, 21]], [[27, 27], [56, 28], [55, 56], [28, 54]], [[4, 37], [22, 38], [23, 56], [5, 55]]],
];
function platten(x, y) {
  const s = Math.round(x / Z); const r = Math.round(y / Z);
  grund(x, y, "#c9b183");
  PLATTEN[(s + r * 2) % 3].forEach((q, i) => A(P(...q.map(([a, b]) => [x + a, y + b])), ["#eadfc0", "#e0d2ae", "#efe6cd", "#e5d8b8"][(i + s) % 4]));
}
/** Ein Zackenkranz, die Zacken sind nach hinten gekämmt. */
const zacken = (cx, cy, rx, ry, n, tief) => {
  const p = [];
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * 6.283 + (zf() - 0.5) * 0.08; const m = a + 3.14 / n;
    p.push([(cx + Math.cos(a) * rx - tief * 0.7).toFixed(1), (cy + Math.sin(a) * (ry + tief * 0.3)).toFixed(1)]);
    p.push([(cx + Math.cos(m) * (rx - tief)).toFixed(1), (cy + Math.sin(m) * (ry - tief)).toFixed(1)]);
  }
  return P(...p);
};
/* Vier Igel, jeder mit eigener Blickrichtung, Größe und eigenem Mitbringsel. Außen liegt eine leere Gruppe, die das Erschrecken bewegt. */
const IGEL = [
  { lage: "", farben: ["#4a3226", "#7a5236", "#a87a4e"], ding: () => { blatt(-15, -9, 0.5, 13, 4, "#d9763a"); T("M-15 -9L-5 -3.6", 0.8, "#9c4a1f"); } },
  { lage: "scale(-1 1) rotate(8)", farben: ["#3b2c28", "#634a3e", "#8d6f59"], ding: () => {} },
  { lage: "rotate(-24) scale(.86)", farben: ["#5a3a22", "#8d5f38", "#c0935c"], ding: () => { F(K(-7, -5, 3.4), "#c9473f"); F(K(-6.4, -6, 1), "#fdfcf7"); T("M-7.6 -8l-1.4 -3", 1.1, "#3f7a45"); } },
  { lage: "scale(-1 1) rotate(-20) scale(.94)", farben: ["#4a3226", "#80573a", "#b3875a"], ding: () => { blatt(-2, 6, 2.6, 11, 3.6, "#86bb6c"); } },
];
export const igel = (nr = 0) => `<g><g transform="${IGEL[nr % 4].lage}">${zeichne(() => {
  const { farben, ding } = IGEL[nr % 4];
  F(K(-1, 3, 22, 16), INK, 0.2);
  [[9, -12], [10, 12], [-11, -13], [-10, 13]].forEach(([a, b]) => F(K(a, b, 3.6, 2.8), "#c99a6d"));
  A("M6 -11L15 -9L22 -3.4L26 -1.4L26 1.8L21 4L15 9L6 11Z", "#e2bd8f");
  F(K(9.5, -9, 3.2), "#c99a6d"); F(K(9.5, 9, 3.2), "#c99a6d");
  A(zacken(-2, 0, 20, 16, 19, 5), farben[0]);
  F(zacken(-3.5, 0, 14.5, 11.5, 14, 4.6), farben[1]);
  F(zacken(-5, 0, 9, 7, 9, 3.6), farben[2]);
  F(K(25.4, 0.2, 2.5), INK); F(K(17.4, -4.2, 1.6, 1.8), INK); F(K(17.4, 4.6, 1.6, 1.8), INK);
  ding(); // bleibt in den Stacheln hängen
}, 9 + nr)}</g></g>`;
export const maeher = (blau = false) => zeichne(() => {
  const [gelb, hell, tief] = blau ? ["#5aaed6", "#8fcde9", "#3a83ab"] : ["#e3b23c", "#f3cd68", "#bf8a24"];
  F(R(-24, -15, 50, 34, 8), INK, 0.24);
  for (const y of [-23, 11]) { // Räder mit Profil
    F(R(-18, y, 17, 12, 3), "#26364a");
    for (const x of [-15, -10, -5]) F(R(x, y, 2, 12), "#4a5d75");
  }
  F(R(12, -19, 9, 7, 2), "#26364a"); F(R(12, 12, 9, 7, 2), "#26364a");
  F("M22 -11L28 -7L28 7L22 11Z", "#33475e"); // Stoßstange
  A("M-24 -16H7C19 -16 25 -8 25 0C25 8 19 16 7 16H-24Z", gelb);
  F("M-24 -16H-16V16H-24Z", tief);
  F("M-12 -11H7C14 -11 19 -6 19.4 -1H-12Z", hell);
  A(K(-3, 0, 9.4), INK);
  F("M-4.4 -5.4H-1.6V-1.4H2.4V1.4H-1.6V5.4H-4.4V1.4H-8.4V-1.4H-4.4Z", gelb);
  for (const y of [-8, 8]) { F(K(18.4, y, 4), WEISS); F(K(19.2, y, 2.3), "#f7dd7a"); }
  T("M-21.5 -9V9", 1.3, hell);
  halme(-20, 22, 0.5, "#6c9c4c");
}, 4);
function station(x, y) {
  A(P([x - 24, y - 23], [x + 23, y - 24], [x + 24, y + 22], [x - 23, y + 24]), "#33475e");
  A(P([x - 18, y - 18], [x + 18, y - 17], [x + 17, y + 18], [x - 17, y + 17]), "#dbe5ea");
  F(R(x - 23, y - 10, 4, 7), "#e2b53f"); F(R(x - 23, y + 4, 4, 7), "#e2b53f"); // die beiden Kontakte
  A(P([x + 5, y - 15], [x - 11, y + 3], [x - 1, y + 3], [x - 5, y + 15], [x + 11, y - 4], [x + 1, y - 4]), "#e8633f");
}
function schatten(x, y) {
  grund(x - 30, y - 30, "#5b9a57");
  A(P([x + 2, y + 6], [x + 27, y + 1], [x + 28, y + 26], [x + 6, y + 28]), "#3f6c96"); // Handtuch unter dem Schirm
  F(P([x + 5, y + 21], [x + 28, y + 17], [x + 28, y + 21], [x + 5.6, y + 25]), "#dbe5ea");
  const e = (a, r) => [(x - 3 + Math.cos(a) * r).toFixed(1), (y - 3 + Math.sin(a) * r).toFixed(1)];
  const ring = [];
  for (let i = 0; i < 8; i += 1) { ring.push(e(i * 0.785 + 0.2, 24.5)); ring.push(e(i * 0.785 + 0.59, 21.5)); }
  A(P(...ring), WEISS);
  for (let i = 0; i < 8; i += 2) F(P([x - 3, y - 3], ring[i * 2], ring[i * 2 + 1], ring[(i * 2 + 2) % 16]), "#e8633f");
  A(K(x - 3, y - 3, 3.6), "#e2b53f");
}
/* Fünf Blumen, jede anders geschnitten */
const BLUME = {
  mohn: (x, y) => { [[-4, -3, 6.4, 5.4], [4, -3.4, 6, 5.6], [-3, 4, 6, 5.4], [4, 3.6, 6.4, 5.6]].forEach((q, i) => F(K(x + q[0], y + q[1], q[2], q[3]), i % 2 ? "#d9574d" : "#c9473f")); F(K(x, y, 3), INK); },
  margerite: (x, y) => { for (let i = 0; i < 9; i += 1) blatt(x, y, i * 0.698 + 0.2, 10.5, 2.1, WEISS); F(K(x, y, 3.6), "#e2b53f"); },
  kornblume: (x, y) => { for (let i = 0; i < 7; i += 1) { const a = i * 0.898; const q = (r, o) => [x + Math.cos(a + o) * r, y + Math.sin(a + o) * r]; F(P(q(1, 0), q(8.6, -0.36), q(6.4, -0.1), q(9.6, 0.02), q(6.4, 0.14), q(8.6, 0.38)), i % 2 ? "#5a7fd0" : "#4467b8"); } F(K(x, y, 2.2), "#2b2f6b"); },
  tulpe: (x, y) => { A(K(x, y, 7, 6.4), "#e39ac0"); F(P([x - 6, y - 3], [x, y - 1], [x + 6, y - 3], [x + 2, y + 5], [x - 2, y + 5]), "#cf6fa3"); F(K(x, y, 1.6), "#f3d667"); },
  ringel: (x, y) => { F(zacken(x, y, 8, 8, 11, 2.4), "#e8833f"); F(zacken(x, y, 4.8, 4.8, 8, 1.6), "#f2b04a"); },
};
const BEET = [
  [["mohn", -13, -12], ["margerite", 13, -15], ["kornblume", 2, 3], ["ringel", -16, 15], ["margerite", 16, 16]],
  [["tulpe", -15, -15], ["ringel", 6, -16], ["margerite", -12, 8], ["mohn", 14, 5], ["kornblume", 1, 20]],
  [["kornblume", -16, -8], ["mohn", 4, -13], ["tulpe", 18, -14], ["margerite", 12, 12], ["ringel", -10, 16]],
];
function blumen(x, y) {
  grund(x - 30, y - 30, "#4d8a4e");
  const beet = BEET[(Math.floor(x / Z / 2) + Math.floor(y / Z) + Math.floor(y / Z / 2)) % 3];
  for (const [, a, b] of beet) { const wi = zf() * 6; for (const o of [0, 2.2, 4]) blatt(x + a, y + b, wi + o, 13, 3.4, o ? "#3a7444" : "#7fb565"); }
  for (const [art, a, b] of beet) BLUME[art](x + a, y + b);
}
function kanne(x, y) {
  gras(x - 30, y - 30, false);
  F(K(x + 1, y + 18, 20, 5), INK, 0.2);
  T(`M${x - 6} ${y - 9}C${x - 25} ${y - 15} ${x - 25} ${y + 12} ${x - 8} ${y + 12}`, 4.2, "#2f6f78");
  A(P([x + 8, y + 5], [x + 19, y - 11], [x + 23, y - 9], [x + 10, y + 14]), "#3f8b8a");
  A(P([x + 16, y - 15], [x + 27, y - 9], [x + 24, y - 5], [x + 15, y - 11]), "#2f6f78");
  A(P([x - 11, y - 11], [x + 9, y - 12], [x + 12, y + 18], [x - 13, y + 18]), "#5fa39a");
  F(P([x - 11.6, y - 2], [x + 10, y - 3], [x + 10.6, y + 3], [x - 12, y + 4]), "#e2b53f");
  F(K(x - 1, y - 11.4, 10, 3), "#245861");
}
function pfuetze(x, y) {
  gras(x - 30, y - 30, false);
  A(`M${x - 24} ${y + 4}C${x - 26} ${y - 14} ${x - 6} ${y - 21} ${x + 8} ${y - 17}C${x + 27} ${y - 13} ${x + 26} ${y + 8} ${x + 14} ${y + 16}C${x} ${y + 23} ${x - 21} ${y + 19} ${x - 24} ${y + 4}Z`, "#4f93bd");
  F(`M${x - 18} ${y + 3}C${x - 18} ${y - 9} ${x - 4} ${y - 15} ${x + 7} ${y - 12}C${x + 20} ${y - 9} ${x + 19} ${y + 6} ${x + 10} ${y + 11}C${x} ${y + 16} ${x - 16} ${y + 13} ${x - 18} ${y + 3}Z`, "#7fb8d6");
  A(P([x - 12, y + 1], [x + 12, y - 1], [x + 7, y + 8], [x - 6, y + 9]), WEISS); // ein gefaltetes Schiffchen
  A(P([x, y - 13], [x + 6, y], [x - 6, y + 1]), "#e8e4d6");
}
const feld = (w, k, kurz) => {
  const [x, y] = mitte(w, k);
  const f = w.feld[k];
  saeen(101 + k * 37);
  if (f === "#") hecke(w, x, y);
  else if (f === "S" || f === "_") platten(x - 30, y - 30);
  else if (f === "P") schatten(x, y);
  else if (f === "B") blumen(x, y);
  else if (f === "K") kanne(x, y);
  else if (f === "N") pfuetze(x, y);
  else { gras(x - 30, y - 30, kurz); if (f === "Z") station(x, y); }
  if (f !== "#") roh(`<path d="M${x - 30} ${y + 30}V${y - 30}H${x + 30}" fill="none" stroke="${WEISS}" stroke-width="1.2" opacity=".32"/>`); // Falz, damit man Felder zählen kann
};
/** Der ganze Garten als SVG-Text. w braucht b, h, feld. */
export const garten = (w, titel, mitIgel) => {
  const [B, H] = [w.b * Z, w.h * Z];
  return `<svg viewBox="-3 -3 ${B + 6} ${H + 6}" role="img" aria-label="${titel}" focusable="false">${w.feld.map((_, k) => `<g id="f${k}">${zeichne(() => feld(w, k, false), 101 + k * 37)}</g>`).join("")}<g id="pfeile"></g>${mitIgel.map((k) => `<g class="igel" data-k="${k}" transform="translate(${mitte(w, k).join(" ")})">${igel(igelNr(w, k))}</g>`).join("")}<g id="maeher" class="maeher"><g class="dreh">${maeher()}</g></g>${zeichne(() => { // vier Latten als Einfassung, an den Ecken übereinandergelegt
    F(P([-3, -3], [B + 3, -2.6], [B + 3, 2], [-3, 2.6]), "#8a5a34");
    F(P([-3, H - 2.4], [B + 3, H - 2], [B + 3, H + 3], [-3, H + 2.6]), "#7a4d2b");
    F(P([-3, -3], [2, -3], [2.6, H + 3], [-2.8, H + 3]), "#9a683f");
    F(P([B - 2.4, -3], [B + 3, -3], [B + 2.8, H + 3], [B - 2, H + 3]), "#8a5a34");
  }, 2)}${korn(B, H)}</svg>`;
};
export const gemaeht = (w, k) => zeichne(() => feld(w, k, true), 101 + k * 37);
/** Ein einzelnes Feld, ungemäht. Für den Gartenbaukasten, der nur die geänderten Felder neu zeichnet. */
export const frisch = (w, k) => zeichne(() => feld(w, k, false), 101 + k * 37);
/** Das Feld und seine Nachbarn: Hecken wachsen zusammen, also ändern sich benachbarte mit. */
export const nachbarn = (w, k) => [k, k - w.b, k + w.b, k % w.b ? k - 1 : -1, (k + 1) % w.b ? k + 1 : -1].filter((n) => n >= 0 && n < w.feld.length);
/** Welcher Igel hier wohnt: hängt am Feld, damit in einem Garten selten zweimal derselbe sitzt. */
export const igelNr = (w, k) => ((k % w.b) + Math.floor(k / w.b) * 3) % 4;
export const ort = (w, k) => mitte(w, k);
export const pfeil = (w, k, a, kraft) => { const [x, y] = mitte(w, k); return `<path transform="translate(${x} ${y}) rotate(${a * 90})" opacity="${kraft.toFixed(2)}" d="M-17 -3.4L1 -4L.4 -12L18 .4L0 12L1 4L-17 3Z" fill="#132940" stroke="#fdfcf7" stroke-width="4" stroke-linejoin="round" paint-order="stroke"/>`; };
