// Schneidet alle Bilder des Reward Rover aus Papier und legt sie als SVG nach src/assets/schnitt/.
// Aufruf: npm run bilder. feder.mjs ist die gemeinsame Schere der Unterrichtsseiten (coxilab: public/maehwin/feder.js).
import { writeFileSync } from "node:fs";
import { A, F, T, X, K, R, P, INK, gruppe, innen, muster, zeichne, zf } from "./feder.mjs";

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
  A("M12 40C12 32 20 27 31 27L82 29C89 29 92 35 92 42L90 76L10 74Z", GELB);
  F("M10 62L90.500 64L90 76L10 74Z", "#d79a1c");
  // Ein Pflaster: Er ist schon gegen ein paar Mauern gefahren
  F("M70 33L75 29.500L89 45L84 49Z", "#f3d3ae");
  F("M77 37.500L80.500 35L84 39L80 41.500Z", "#dcae80");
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
["M8 41L52 43L49 19L93 51L51 82L53 59L9 61Z", "M10 44Q32 38 50 41L46 22L91 47L55 80L53 60Q30 58 12 64Z", "M7 39L47 42L52 16L90 54L48 79L49 61L11 58Z"].forEach((d, i) => bild(`pfeil-${i + 1}`, 100, 100, () => roh(d)));
function roh(d) { F(d, "#000"); }

// ─── Kopfbild: der Rover auf der Suche. Seine Spur erzählt, was er alles probiert hat. ───
const TAG = { hinten: "#a8d5bb", karo: "#8fc4a8", mitte: "#79b894", vorn: "#4f8a6d", boden: "#3b7257", spur: "#d9edd9", wasser: "#5fa9b5", baum: ["#2f6b50", "#3f7f5c", "#6fa05a"], stamm: HOLZ, sonne: "#f7d774", wolke: WEISS };
const NACHT = { hinten: "#24564a", karo: "#2f6858", mitte: "#1c473d", vorn: "#153a31", boden: "#0c241d", spur: "#4f8a75", wasser: "#2c5f73", baum: ["#0f3027", "#17443a", "#27594a"], stamm: "#3d2c20", sonne: "#f3dfa8", wolke: "#2b5d51" };
const baum = (f, x, y, s, art) => bei(x, y, s, () => {
  T("M0 2L1 -34", 7, f.stamm);
  if (art === 0) A("M1 -118L26 -66L17 -68L33 -26L-32 -24L-18 -66L-26 -64Z", f.baum[0]);
  else if (art === 1) A("M-6 -97C14 -102 36 -88 38 -62C40 -38 22 -25 -2 -26C-28 -26 -38 -44 -36 -64C-34 -82 -22 -94 -6 -97Z", f.baum[1]);
  else A("M3 -106C17 -90 24 -50 11 -28C4 -24 -6 -24 -11 -28C-24 -52 -14 -90 3 -106Z", f.baum[2]);
});
function kopf(f, nacht) {
  if (nacht) {
    A("M1296 36C1330 40 1350 74 1332 100C1318 118 1290 118 1272 104C1302 104 1318 66 1296 36Z", f.sonne);
    for (const [x, y] of [[90, 60], [260, 28], [420, 84], [700, 30], [880, 66], [1040, 26], [1180, 92], [1470, 50], [1540, 110]]) F(K(x, y, 2.6), f.sonne);
  } else {
    A(K(1310, 84, 46), f.sonne);
    A("M150 86C146 66 172 54 194 62C202 38 240 34 254 54C274 44 298 56 298 72C320 68 334 82 322 93L166 95Z", f.wolke);
    A("M984 66C978 48 1002 38 1018 46C1026 26 1058 26 1066 44C1084 38 1106 48 1102 66Z", f.wolke);
  }
  // Der hinterste Berg ist aus einem Rechenheft geschnitten
  muster("M-10 210C40 176 90 154 140 160C210 170 300 122 390 122C470 122 500 170 560 168C620 164 650 132 710 134C780 138 800 180 860 180C920 178 950 118 1020 118C1100 122 1130 160 1190 158C1250 152 1280 112 1340 112C1410 114 1430 152 1480 150C1530 146 1560 126 1610 122V420H-10Z", f.hinten, "karo", { tinte: f.karo, weite: 15, dreh: -7 });
  baum(f, 402, 152, 0.62, 0); baum(f, 452, 168, 0.5, 0); baum(f, 1196, 180, 0.6, 1); baum(f, 1012, 146, 0.55, 2);
  A("M-10 254C70 226 130 226 200 240C290 258 340 252 400 232C470 206 540 200 610 218C690 240 760 228 830 208C900 188 980 196 1050 220C1110 240 1170 236 1240 216C1330 194 1400 214 1470 230C1530 238 1570 222 1610 214V420H-10Z", f.mitte);
  F("M1130 274C1144 254 1210 250 1262 254C1320 256 1366 270 1350 284C1330 300 1230 300 1180 296C1146 292 1124 286 1130 274Z", f.wasser);
  for (const [x, y, w] of [[1112, 262, 4], [1124, 248, 5], [1142, 240, 3.4], [1104, 244, 2.8]]) F(K(x, y, w, w * 1.3), f.wasser); // platsch
  F("M1180 272L1236 268L1240 271L1184 276Z", f.spur, 0.7);
  bei(934, 206, 1.12, () => gruppe({ transform: "translate(-39 -88)" }, () => fahne()));
  baum(f, 118, 262, 0.95, 1); baum(f, 196, 256, 0.75, 2); baum(f, 1440, 240, 1, 0); baum(f, 1512, 248, 0.8, 0);
  // Umwege: in den Teich, im Kreis, zurück
  for (const d of ["M640 330C560 268 420 292 440 318C462 344 540 300 470 268C400 244 300 262 262 300", "M640 330C800 300 1000 322 1120 288", "M640 330C720 286 800 262 846 246C880 236 906 226 924 212"])
    gruppe({ "stroke-dasharray": "13 11" }, () => T(d, 5, d.startsWith("M640 330C720") ? GELB : f.spur));
  A("M-10 330C90 308 200 306 300 322C420 342 520 326 640 318C760 312 850 344 960 336C1060 328 1150 306 1260 322C1380 342 1500 330 1610 314V420H-10Z", f.vorn);
  A("M-10 392L260 380L700 396L1180 378L1610 394V420H-10Z", f.boden);
  if (nacht) F("M716 262L1010 214L1034 322L716 292Z", "#ffe08a", 0.24);
  bei(536, 160, 1.95, () => rover());
}
bild("kopf-tag", 1600, 400, () => kopf(TAG, false), 5);
bild("kopf-nacht", 1600, 400, () => kopf(NACHT, true), 5);

// ─── Die drei Einstiege ───
const zahl = (x, y, z, f = INK) => gruppe({ transform: `translate(${x} ${y})` }, () => ({ 1: () => F("M-6 -16L4 -20L5 13L-4 13L-4 -10Z", f), 2: () => T("M-9 -12Q-1 -22 8 -13Q10 -5 -9 11L11 10", 6, f), 3: () => T("M-9 -16L8 -17L-1 -5Q12 -2 6 8Q-1 15 -10 8", 6, f) })[z]());
bild("weg-level", 420, 260, () => {
  A("M8 260L12 196L132 192L136 260Z", "#5fa39a"); muster("M128 260L131 140L262 137L264 260Z", "#4f8a6d", "punkte", { tinte: "#6aa386", weite: 17, dreh: 11 }); A("M256 260L260 84L412 80L414 260Z", "#3f6c96");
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
  A("M430 118L356 112C340 102 326 98 300 101C276 103 250 106 241 112C234 118 238 126 250 127C270 128 290 125 306 126C304 134 296 138 280 140C262 143 240 148 235 156C232 165 240 170 252 168C272 166 296 160 310 161C326 170 340 177 356 178L430 190Z", "#b97a52");
  T("M250 146L300 137", 2, "#8a5434"); T("M322 176L334 104", 3.6, "#2b3a42"); // Armband
   F("M239 113L252 109L252 120L240 122Z", "#e3b18f"); F("M235 157L247 152L250 163L240 166Z", "#e3b18f");
  muster("M362 104L430 100V206L358 192Z", "#c9473f", "streifen", { tinte: "#e9d9c4", weite: 15, dreh: 86 }); F("M362 104L377 103L373 195L358 192Z", "#a5352f");
}, 9);
// Fuchs, Igel und Eule schauen über den Rand
bild("tiere", 420, 130, () => {
  bei(74, 138, 1.04, () => { // Fuchs, legt den Kopf schief
    A("M-50 -62C-52 -86 -50 -108 -45 -122C-32 -114 -20 -102 -14 -88Z", "#d9652f"); A("M50 -62C54 -82 53 -104 50 -119C36 -112 22 -102 14 -88Z", "#d9652f");
    F("M-43 -78L-40 -107L-24 -88Z", "#3a2a33"); F("M42 -78L44 -104L25 -88Z", "#3a2a33");
    A("M-52 -58C-48 -80 -28 -92 0 -92C28 -92 50 -80 54 -58C46 -34 28 -10 8 7Q0 12 -7 7C-28 -10 -46 -34 -52 -58Z", "#e8743a");
    F("M-52 -57C-36 -56 -14 -46 -3 -18L-5 8C-28 -10 -44 -34 -52 -57Z", WEISS); F("M54 -57C36 -56 16 -46 4 -18L6 8C28 -10 46 -34 54 -57Z", WEISS);
    F(K(-19, -52, 4.6, 5.8), INK); F(K(23, -54, 4.6, 5.8), INK); F("M-9 -17Q0 -21 10 -18Q6 -7 1 -5Q-6 -8 -9 -17Z", INK);
  }, -8);
  bei(204, 140, 0.9, () => { // Igel mit einem Blatt in den Stacheln
    A("M-64 0L-72 -20L-57 -29L-67 -47L-48 -50L-52 -73L-31 -69L-29 -91L-10 -79L1 -100L13 -80L33 -90L33 -69L54 -71L49 -51L69 -44L57 -28L70 -17L62 0Z", "#6a4a35");
    F("M-52 0C-60 -30 -36 -68 2 -68C38 -68 60 -32 50 0Z", "#8a6547");
    A("M-40 4C-46 -20 -36 -44 -20 -46Q-8 -46 2 -38Q12 -47 24 -46C40 -42 46 -20 40 4Z", "#ecc99c");
    F(K(-16, -23, 4.4, 5.2), INK); F(K(19, -24, 4.4, 5.2), INK); A(K(2, -9, 7.4, 6.2), INK);
    gruppe({ transform: "translate(34 -74) rotate(24)" }, () => { A("M-15 3C-10 -12 8 -15 20 -5C12 9 -4 13 -15 3Z", "#d79a1c"); T("M-20 6L12 -4", 1.4, HOLZ); });
  }, 4);
  bei(346, 134, 1.02, () => { // Eule zwinkert, der Bauch ist aus Zeitung
    A("M-48 4C-54 -30 -54 -70 -57 -106Q-42 -92 -26 -90H26Q44 -94 56 -109C54 -70 56 -30 48 4Z", "#59708c");
    muster("M-24 5C-30 -20 -14 -35 0 -35C16 -35 30 -20 24 5Z", "#ece6d6", "zeitung", { tinte: "#7b8592", weite: 4.4, dreh: -5 });
    A(K(-23, -56, 23), WEISS); F(K(-22, -55, 13), GELB); F(K(-20, -55, 7), INK);
    A(K(24, -56, 22), "#8194ab"); T("M8 -54Q24 -42 40 -55", 3, INK);
    A("M-8 -46Q0 -51 8 -46Q6 -34 1 -27Q-6 -35 -8 -46Z", ORANGE);
  }, 3);
}, 13);

// ─── Kleine Bilder an den Haltestellen der Level (4, 5, 6 und 8 nehmen die Teile vom Feld) ───
bild("level-1", 100, 100, () => { T("M62 62L88 90", 11, HOLZ); A(K(42, 42, 34), "#3a4a52"); F(K(42, 42, 26), "#d6ecf2"); bei(20, 20, 0.44, () => rover()); });
bild("level-2", 100, 100, () => { muster("M8 24L48 30L48 88L6 80Z", WEISS, "karo", { tinte: "#a9c3d3", weite: 6, dreh: 8 }); A("M92 22L49 30L49 88L95 79Z", "#efe6cf"); for (const y of [42, 52, 62]) T(`M16 ${y - 3}L40 ${y + 1}`, 2.6, "#3f6c96"); T("M57 72L64 60L71 64L84 40", 3, ROT); A("M58 26L82 4L90 12L66 35L55 38Z", GELB); F("M58 26L66 35L55 38Z", "#f0cfa4"); });
bild("level-3", 100, 100, () => { T("M48 56L28 94M50 56L52 95M52 56L76 92", 5, HOLZ); A("M10 58L16 40L66 22L74 46L24 64Z", "#3f6c96"); A("M64 18L88 9L97 40L74 50Z", "#1d2f4d"); F("M30 36L38 33L46 56L38 59Z", GELB); A(K(50, 60, 8), "#a9b9bd"); });
bild("level-7", 100, 100, () => { A("M6 8L92 5L95 92L8 95Z", "#4f8a6d"); for (let r = 0; r < 5; r += 1) for (let s = 0; s < 5; s += 1) F(R(12 + s * 16, 12 + r * 16, 13.5, 13.5), (r * 3 + s) % 7 === 4 ? "#5f6e7b" : r === 0 && s === 4 ? GELB : "#eef4e4"); });
bild("level-9", 100, 100, () => { T("M36 32V18H64V31", 6, "#5a3820"); A("M8 34L92 30L95 86L6 89Z", "#a86a37"); F("M24 33L34 33L33 88L23 88Z", "#6f4425"); F("M68 31.500L78 31L80 87L70 87Z", "#6f4425"); muster("M40 47L62 44L64 63L43 66Z", ROT, "punkte", { tinte: "#f4dcc8", weite: 7, dreh: 5 }); });
bild("level-10", 100, 100, () => { T("M24 24C4 22 8 52 34 52M76 23C97 20 93 52 66 52", 6, "#d79a1c"); A("M22 12L79 10C80 34 74 56 51 65C28 58 21 36 22 12Z", GELB); F("M22 12L36 11.500C35 34 38 52 46 63C28 56 21 36 22 12Z", "#d79a1c"); A("M44 62H57L59 80H41Z", "#d79a1c"); A("M26 78L75 77L78 93L23 94Z", "#6f4425"); });
