// Schneidet alle Bilder des Reward Rover aus Papier und legt sie als SVG nach src/assets/schnitt/.
// Aufruf: npm run bilder. feder.mjs ist die gemeinsame Schere der Unterrichtsseiten (coxilab: public/maehwin/feder.js).
import { writeFileSync } from "node:fs";
import { A, F, T, X, K, R, P, INK, gruppe, innen, zeichne, zf } from "./feder.mjs";

const ZIEL = new URL("../../src/assets/schnitt/", import.meta.url);
const WEISS = "#fdfcf7", ROT = "#c9473f", ORANGE = "#e8633f", GELB = "#f2bd2c", HOLZ = "#8a5a34";
const bild = (name, b, h, fn, saat = 11, mehr = "") =>
  writeFileSync(new URL(`${name}.svg`, ZIEL), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${b} ${h}"${mehr}>${zeichne(fn, saat)}</svg>\n`);
const bei = (x, y, s, fn, dreh = 0) => gruppe({ transform: `translate(${x} ${y})${dreh ? ` rotate(${dreh})` : ""} scale(${s})` }, fn);

// ─── Der Rover: gelber Kasten, zwei Augen, eine geknickte Antenne. Steht auf (50, 94), 100 hoch. ───
function rover({ blick = 1, froh = true } = {}) {
  T("M60 30C60 20 66 17 64 9", 3.4, "#5d717b");
  A(K(64, 8, 5.4), ROT);
  for (const [x, r] of [[21, 13], [51, 12], [80, 13.6]]) {
    A(K(x, 80, r), "#2b3a42");
    F(K(x, 80, r * 0.42), "#a9b9bd");
  }
  A("M12 36L30 27L84 29L92 40L90 76L10 74Z", GELB);
  F("M10 62L90.500 64L90 76L10 74Z", "#d79a1c");
  F("M66 66L82 66.500L82 71L66 70.500Z", "#8d6410");
  for (const x of [35, 63]) {
    F(K(x, 47, 10.6, 11.4), WEISS);
    F(K(x + blick * 3, 48, 4.9, 5.6), INK);
    F(K(x + blick * 3 + 1.5, 45.6, 1.5), WEISS);
  }
  if (froh) T("M43 62Q50 67 57 61.500", 2.6, INK);
}
bild("rover", 100, 100, () => rover());

// ─── Was auf dem Feld liegt ───
const fahne = (tuch = ROT) => {
  F("M24 86L40 80L66 82L78 88L58 93L34 92Z", "#23573f");
  T("M39 88L36 11", 5.4, WEISS);
  A("M38 13L83 23L72 34L85 48L39 46Z", tuch);
  F("M38 13L52 16L52 46.500L39 46Z", "#a5352f");
  A(K(36, 10, 5), GELB);
};
bild("ziel", 100, 100, () => fahne());
const bonbon = () => {
  A("M32 50L9 31L13 46L6 53L14 60L11 71Z", "#f08a5b");
  A("M68 50L90 29L87 44L95 50L87 58L91 70Z", "#f08a5b");
  A(K(50, 50, 24, 21), ORANGE);
  innen(K(50, 50, 23, 20), () => { F("M33 24L44 24L38 76L26 76Z", WEISS); F("M58 24L68 24L62 76L51 76Z", WEISS); });
};
bild("bonbon", 100, 100, () => bei(50, 50, 1, () => gruppe({ transform: "translate(-50 -50)" }, bonbon), -18));
// Falle: ein Loch, das jemand ins Papier gerissen hat
bild("falle", 100, 100, () => {
  F("M5 50L17 34L12 20L36 22L46 9L63 21L86 12L84 33L96 41L86 60L93 80L68 79L49 91L38 80L13 85L19 63Z", WEISS);
  F("M14 50L26 40L22 28L40 31L48 19L61 30L78 22L75 38L87 44L76 57L82 71L64 68L50 81L41 69L23 75L29 59Z", "#26121a");
  F("M26 40L22 28L40 31L48 19L61 30L78 22L75 38L60 44L41 42Z", "#4b2430");
});
bild("portal", 100, 100, () => {
  A("M50 5L76 12L93 32L95 58L81 83L55 95L29 89L9 69L6 42L21 17Z", "#a996e6");
  A("M51 17L72 23L83 42L82 62L68 78L47 83L27 74L17 55L20 34L34 20Z", "#7a63c4");
  A("M50 29L66 35L72 49L68 63L55 71L39 68L29 55L31 40Z", "#4d3a92");
  F("M50 41L58 45L60 53L54 60L45 58L40 50L43 43Z", "#fbe7a4");
});
// Mauer: drei Fassungen, damit nicht jeder Stein dem nächsten gleicht
const stein = ["#73828c", "#8695a0", "#5f6e7b", "#97a3a8", "#6b7a72"];
[[[0, 38, 72], [0, 24, 64], [0, 46, 80]], [[0, 52, 78], [0, 30, 66], [0, 20, 58]], [[0, 28, 60], [0, 48, 82], [0, 34, 70]]].forEach((reihen, n) =>
  bild(`mauer-${n + 1}`, 100, 100, () => {
    F("M1 2L98 0L100 98L2 100Z", "#33414d");
    const hoch = [[4, 31], [34, 64], [67, 96]];
    reihen.forEach((anf, r) => anf.forEach((a, i) => {
      const e = (anf[i + 1] ?? 98) - 2;
      const [o, u] = hoch[r];
      F(P([a + 3, o + zf() * 4], [e - zf() * 3, o + zf() * 3], [e, u - zf() * 4], [a + 2 + zf() * 3, u]), stein[(i * 2 + r + n) % 5]);
    }));
    if (n === 1) { T("M22 6Q18 1 14 3M22 6Q25 0 30 2", 2.6, "#5e9a5a"); }
  }, 31 + n * 7));
// Oberstufe: kleiner und großer Schatz
bild("schatz-klein", 100, 100, () => {
  A(K(38, 66, 20, 19), "#d79a1c"); F(K(38, 65, 13, 12), GELB);
  A(K(63, 58, 20, 19), "#d79a1c"); F(K(63, 57, 13, 12), "#ffd95c");
});
bild("schatz-gross", 100, 100, () => {
  A("M13 50L20 23L80 20L89 49Z", "#6f4425");
  F("M22 47L27 29L74 27L80 46Z", "#3d2413");
  for (const [x, y, r] of [[30, 47, 9], [46, 42, 11], [63, 45, 10], [74, 49, 7], [38, 51, 8]]) A(K(x, y, r), "#ffcf3f");
  A("M56 38L62 27L70 35L64 45Z", "#e5534b");
  A("M10 50L91 49L87 88L15 90Z", "#a86a37");
  F("M11 62L90 61L89 67L12 68Z", "#6f4425");
  A("M43 54L58 54L57 73L44 73Z", GELB); F(K(50.5, 62, 3), INK);
});
// Ein Pfeil, freihändig geschnitten; als Maske eingefärbt
bild("pfeil", 100, 100, () => roh("M8 41L52 43L49 19L93 51L51 82L53 59L9 61Z"));
function roh(d) { F(d, "#000"); }

// ─── Kopfbild: der Rover auf der Suche. Seine Spur erzählt, was er alles probiert hat. ───
const TAG = { hinten: "#a8d5bb", mitte: "#79b894", vorn: "#4f8a6d", boden: "#3b7257", spur: "#d9edd9", wasser: "#5fa9b5", baum: ["#2f6b50", "#3f7f5c", "#6fa05a"], stamm: HOLZ, sonne: "#f7d774", wolke: WEISS };
const NACHT = { hinten: "#24564a", mitte: "#1c473d", vorn: "#153a31", boden: "#0c241d", spur: "#4f8a75", wasser: "#2c5f73", baum: ["#0f3027", "#17443a", "#27594a"], stamm: "#3d2c20", sonne: "#f3dfa8", wolke: "#2b5d51" };
const baum = (f, x, y, s, art) => bei(x, y, s, () => {
  T("M0 2L1 -34", 7, f.stamm);
  if (art === 0) A("M1 -118L26 -66L17 -68L33 -26L-32 -24L-18 -66L-26 -64Z", f.baum[0]);
  else if (art === 1) A("M-6 -96L18 -94L36 -74L38 -48L22 -28L-14 -26L-34 -42L-36 -68L-24 -88Z", f.baum[1]);
  else A("M2 -104L16 -84L20 -54L12 -28L-10 -27L-19 -52L-14 -86Z", f.baum[2]);
});
function kopf(f, nacht) {
  if (nacht) {
    A("M1296 40L1322 50L1334 74L1326 100L1302 112L1276 104L1300 92L1308 72L1296 54Z", f.sonne);
    for (const [x, y] of [[90, 60], [260, 28], [420, 84], [700, 30], [880, 66], [1040, 26], [1180, 92], [1470, 50], [1540, 110]]) F(K(x, y, 2.6), f.sonne);
  } else {
    A(K(1310, 84, 46), f.sonne);
    A("M150 74L182 54L214 58L236 40L276 50L298 70L330 76L318 92L168 94Z", f.wolke);
    A("M980 52L1004 38L1034 42L1056 30L1086 48L1110 54L1100 66L990 68Z", f.wolke);
  }
  A("M-10 210L120 158L250 176L390 122L540 168L700 134L860 180L1010 118L1180 158L1330 112L1470 150L1610 122V420H-10Z", f.hinten);
  baum(f, 402, 152, 0.62, 0); baum(f, 452, 168, 0.5, 0); baum(f, 1196, 180, 0.6, 1); baum(f, 1012, 146, 0.55, 2);
  A("M-10 254L160 232L330 252L520 208L720 232L930 196L1130 236L1320 206L1480 232L1610 214V420H-10Z", f.mitte);
  F("M1130 268L1216 254L1320 262L1356 280L1290 296L1176 294Z", f.wasser);
  F("M1180 272L1236 268L1240 271L1184 276Z", f.spur, 0.7);
  bei(934, 206, 1.12, () => gruppe({ transform: "translate(-39 -88)" }, () => fahne()));
  baum(f, 118, 262, 0.95, 1); baum(f, 196, 256, 0.75, 2); baum(f, 1440, 240, 1, 0); baum(f, 1512, 248, 0.8, 0);
  // Umwege: in den Teich, im Kreis, zurück
  for (const d of ["M640 330C560 268 420 292 440 318C462 344 540 300 470 268C400 244 300 262 262 300", "M640 330C800 300 1000 322 1120 288", "M640 330C720 286 800 262 846 246C880 236 906 226 924 212"])
    gruppe({ "stroke-dasharray": "13 11" }, () => T(d, 5, d.startsWith("M640 330C720") ? GELB : f.spur));
  A("M-10 330L190 312L420 336L640 318L880 340L1120 316L1380 338L1610 314V420H-10Z", f.vorn);
  A("M-10 392L260 380L700 396L1180 378L1610 394V420H-10Z", f.boden);
  if (nacht) F("M716 262L1010 214L1034 322L716 292Z", "#ffe08a", 0.24);
  bei(536, 160, 1.95, () => rover());
}
bild("kopf-tag", 1600, 400, () => kopf(TAG, false), 5);
bild("kopf-nacht", 1600, 400, () => kopf(NACHT, true), 5);

// ─── Die drei Einstiege ───
const zahl = (x, y, z, f = INK) => gruppe({ transform: `translate(${x} ${y})` }, () => ({ 1: () => F("M-6 -16L4 -20L5 13L-4 13L-4 -10Z", f), 2: () => T("M-9 -12Q-1 -22 8 -13Q10 -5 -9 11L11 10", 6, f), 3: () => T("M-9 -16L8 -17L-1 -5Q12 -2 6 8Q-1 15 -10 8", 6, f) })[z]());
bild("weg-level", 420, 260, () => {
  A("M8 260L12 196L132 192L136 260Z", "#5fa39a"); A("M128 260L131 140L262 137L264 260Z", "#4f8a6d"); A("M256 260L260 84L412 80L414 260Z", "#3f6c96");
  zahl(72, 226, 1, WEISS); zahl(196, 200, 2, WEISS); zahl(336, 172, 3, WEISS);
  bei(330, -6, 0.98, () => fahne());
  bei(134, 21, 1.25, () => rover(), 0);
}, 7);
bild("weg-frei", 420, 260, () => {
  A("M10 30L300 22L306 250L16 254Z", "#8cc3a4");
  const farbe = [WEISS, "#f6efd9", WEISS, "#fff8e4"];
  for (let r = 0; r < 3; r += 1) for (let s = 0; s < 4; s += 1) if (!(r === 1 && s === 2)) F(R(24 + s * 69, 36 + r * 71, 63, 65), r === 0 && s === 3 ? "#3b8a66" : r === 2 && s === 1 ? "#e88080" : farbe[(r + s) % 4]);
  bei(236, 40, 0.56, () => fahne());
  bei(28, 178, 0.56, () => rover());
  bei(98, 184, 0.5, () => F("M14 50L26 40L22 28L40 31L48 19L61 30L78 22L75 38L87 44L76 57L82 71L64 68L50 81L41 69L23 75L29 59Z", "#26121a"));
  // Eine Hand legt gerade eine Kachel hin
  gruppe({ transform: "rotate(9 210 140)" }, () => { A(R(170, 98, 68, 68), "#f3c08e"); bei(178, 104, 0.54, bonbon); });
  A("M430 118L352 112L330 100L262 104L240 112L238 124L262 127L306 126L300 136L250 146L234 156L238 168L256 168L310 160L330 172L352 178L430 190Z", "#b97a52");
  T("M250 146L300 137", 2, "#8a5434"); F("M239 113L252 109L252 120L240 122Z", "#e3b18f"); F("M235 157L247 152L250 163L240 166Z", "#e3b18f");
  A("M362 104L430 100V206L358 192Z", "#c9473f"); F("M362 104L376 103L372 195L358 192Z", "#a5352f");
}, 9);
// Fuchs, Igel und Eule schauen über den Rand
bild("tiere", 420, 130, () => {
  bei(76, 132, 1, () => { // Fuchs
    A("M-50 -66L-46 -122L-14 -88Z", "#d9652f"); A("M50 -66L49 -120L14 -88Z", "#d9652f"); F("M-42 -78L-40 -106L-24 -88Z", "#3a2a33"); F("M42 -78L43 -104L25 -88Z", "#3a2a33");
    A("M-52 -58L-34 -90L32 -91L54 -58L30 -16L6 8H-6L-28 -16Z", "#e8743a"); F("M-52 -57L-22 -48L-3 -18L-6 8L-28 -16Z", WEISS); F("M54 -57L24 -48L4 -18L6 8L30 -16Z", WEISS);
    F(K(-19, -54, 4.6, 5.6), INK); F(K(22, -54, 4.6, 5.6), INK); F("M-9 -16L10 -17L1 -5Z", INK);
  });
  bei(212, 136, 1, () => { // Igel
    A("M-64 0L-70 -22L-58 -30L-66 -48L-49 -52L-50 -72L-32 -70L-26 -90L-10 -80L2 -98L14 -80L30 -88L34 -70L52 -70L50 -52L67 -46L58 -29L70 -20L62 0Z", "#6a4a35");
    F("M-52 0L-55 -20L-44 -42L-24 -60L2 -68L28 -60L46 -42L55 -20L50 0Z", "#8a6547");
    A("M-40 4L-42 -24L-22 -46L2 -38L24 -46L42 -24L40 4Z", "#ecc99c"); F(K(-17, -23, 4.4, 5.2), INK); F(K(18, -23, 4.4, 5.2), INK); A(K(1, -9, 7, 6), INK);
  });
  bei(346, 134, 1, () => { // Eule
    A("M-48 4L-52 -58L-56 -106L-26 -92H26L55 -108L52 -58L48 4Z", "#59708c"); F("M-22 4L-26 -20L0 -34L26 -20L22 4Z", "#c4d0da");
    for (const x of [-23, 23]) { A(K(x, -56, 23), WEISS); F(K(x, -55, 13), GELB); F(K(x * 0.92, -55, 7), INK); }
    A("M-8 -46L8 -46L1 -27Z", ORANGE);
  });
}, 13);

// ─── Kleine Bilder an den Haltestellen der Level (4, 5, 6 und 8 nehmen die Teile vom Feld) ───
bild("level-1", 100, 100, () => { T("M62 62L88 90", 11, HOLZ); A(K(42, 42, 34), "#3a4a52"); F(K(42, 42, 26), "#d6ecf2"); bei(20, 20, 0.44, () => rover()); });
bild("level-2", 100, 100, () => { A("M8 24L48 30L48 88L6 80Z", WEISS); A("M92 22L49 30L49 88L95 79Z", "#efe6cf"); for (const y of [42, 52, 62]) T(`M16 ${y - 3}L40 ${y + 1}`, 2.6, "#3f6c96"); T("M57 72L64 60L71 64L84 40", 3, ROT); A("M58 26L82 4L90 12L66 35L55 38Z", GELB); F("M58 26L66 35L55 38Z", "#f0cfa4"); });
bild("level-3", 100, 100, () => { T("M48 56L28 94M50 56L52 95M52 56L76 92", 5, HOLZ); A("M10 58L16 40L66 22L74 46L24 64Z", "#3f6c96"); A("M64 18L88 9L97 40L74 50Z", "#1d2f4d"); F("M30 36L38 33L46 56L38 59Z", GELB); A(K(50, 60, 8), "#a9b9bd"); });
bild("level-7", 100, 100, () => { A("M6 8L92 5L95 92L8 95Z", "#4f8a6d"); for (let r = 0; r < 5; r += 1) for (let s = 0; s < 5; s += 1) F(R(12 + s * 16, 12 + r * 16, 13.5, 13.5), (r * 3 + s) % 7 === 4 ? "#5f6e7b" : r === 0 && s === 4 ? GELB : "#eef4e4"); });
bild("level-9", 100, 100, () => { T("M36 32V18H64V31", 6, "#5a3820"); A("M8 34L92 30L95 86L6 89Z", "#a86a37"); F("M24 33L34 33L33 88L23 88Z", "#6f4425"); F("M68 31.500L78 31L80 87L70 87Z", "#6f4425"); A("M42 48L60 45L62 62L44 65Z", ROT); bei(38, 62, 0.24, bonbon); });
bild("level-10", 100, 100, () => { T("M24 24C4 22 8 52 34 52M76 23C97 20 93 52 66 52", 6, "#d79a1c"); A("M22 12L79 10L72 50L58 64H43L29 51Z", GELB); F("M22 12L38 11.500L43 64L29 51Z", "#d79a1c"); A("M44 62H57L59 80H41Z", "#d79a1c"); A("M26 78L75 77L78 93L23 94Z", "#6f4425"); });
