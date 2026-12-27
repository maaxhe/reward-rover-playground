// Die Schere: zeichnet Bilder aus geschnittenem Papier als SVG. (Früher war das eine Tintenfeder, daher der Dateiname.)
// Alles entsteht im Browser aus Pfaden, der Zufall ist fest gesät: Dasselbe Bild sieht immer gleich aus.
// `zeichne(fn, saat)` sammelt, was fn zeichnet, und gibt es als SVG-Text zurück. korn(b, h) legt Papierkorn darüber.
export const INK = "#132940";
const NS = "http://www.w3.org/2000/svg";
let probe = null;
let saat = 11;
let aus = [];
let clipNr = 0;

export const zf = () => {
  saat = (saat * 16807) % 2147483647;
  return saat / 2147483647;
};
export const saeen = (n) => (saat = n);

/** Fester Zufall aus einer Stelle im Bild. Verbraucht nichts von zf(), damit Szenen beim Umbau der Schere nicht verrutschen. */
const ort = (x, y, k = 0) => {
  const v = Math.sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453;
  return v - Math.floor(v);
};

const attr = (a) => Object.entries(a).map(([k, v]) => ` ${k}="${v}"`).join("");

/** Die Feder rechnet Pfade selbst in Ecken um. Das ist viel schneller, als den Browser nach jedem Punkt zu fragen. */
const frei = (x, y, k) => (ort(x, y, k) - 0.5) * 0.56; // niemand schneidet gleich lange Stücke
const ZAHL = { M: 2, L: 2, H: 1, V: 1, C: 6, Q: 4, T: 2, A: 7, Z: 0 };
function bogen(e, x0, y0, [rx, ry, , gross, dreh, x, y], grob) {
  // Kreisbogen ohne Drehung (SVG-Norm, Anhang B.2.4)
  const dx = (x0 - x) / 2;
  const dy = (y0 - y) / 2;
  const f = Math.sqrt(Math.max(1, (dx / rx) ** 2 + (dy / ry) ** 2));
  const a = rx * f;
  const b = ry * f;
  const nenner = (a * dy) ** 2 + (b * dx) ** 2;
  const w = (gross === dreh ? -1 : 1) * Math.sqrt(Math.max(0, ((a * b) ** 2 - nenner) / nenner));
  const cx = (w * a * dy) / b;
  const cy = (-w * b * dx) / a;
  const von = Math.atan2((dy - cy) / b, (dx - cx) / a);
  let um = Math.atan2((-dy - cy) / b, (-dx - cx) / a) - von;
  if (dreh && um < 0) um += 2 * Math.PI;
  if (!dreh && um > 0) um -= 2 * Math.PI;
  const n = grob ? Math.max(4, Math.min(16, Math.round((Math.abs(um) * (3 + Math.sqrt(Math.max(a, b)))) / 4))) : Math.max(6, Math.ceil((Math.abs(um) * Math.max(a, b)) / 4));
  for (let i = 1; i <= n; i += 1) {
    const w = von + (um * (grob && i < n ? i + frei(x0 + a, y0 + b, i) : i)) / n;
    e.push([cx + (x0 + x) / 2 + a * Math.cos(w), cy + (y0 + y) / 2 + b * Math.sin(w), grob]);
  }
}
function ecken(d, grob = false) {
  const e = [];
  let x = 0;
  let y = 0;
  let griff = null; // letzter Griff einer Q-Kurve, für T
  for (const [, b, z] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const B = b.toUpperCase();
    const n = ZAHL[B];
    if (n === undefined) return null;
    if (B === "Z") {
      e.push(([x, y] = e[0]));
      continue;
    }
    const q = (z.match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) || []).map(Number);
    if (b !== B) if (B === "A") return null;
    for (let i = 0; i + n <= q.length; i += n) {
      let v = q.slice(i, i + n);
      if (b !== B) for (let k = 0; k < n; k += 1) v[k] += B === "V" || (B !== "H" && k % 2) ? y : x;
      const [x0, y0] = [x, y];
      if (B === "T") v = [...(griff ? [2 * x0 - griff[0], 2 * y0 - griff[1]] : [x0, y0]), ...v];
      if (B === "H") x = v[0];
      else if (B === "V") y = v[0];
      else [x, y] = v.slice(-2);
      griff = B === "Q" || B === "T" ? v.slice(0, 2) : null;
      if (B === "C" || B === "Q" || B === "T") {
        const weit = Math.hypot(v[0] - x0, v[1] - y0) + Math.hypot(x - v[0], y - v[1]);
        const m = grob ? Math.min(9, Math.max(2, Math.round(Math.sqrt(weit) / 1.7))) : Math.min(40, Math.max(6, Math.ceil(weit / 5)));
        for (let k = 1; k <= m; k += 1) {
          const t = (grob && k < m ? k + frei(x0 + x, y0 + y, k) : k) / m;
          const u = 1 - t;
          const q = [0, 1].map((o) => (B !== "C" ? u * u * [x0, y0][o] + 2 * u * t * v[o] + t * t * v[2 + o] : u ** 3 * [x0, y0][o] + 3 * u * u * t * v[o] + 3 * u * t * t * v[2 + o] + t ** 3 * v[4 + o]));
          q.push(grob && k < m);
          e.push(q);
        }
      } else if (B === "A") {
        if (v[2]) return null;
        bogen(e, x0, y0, v, grob);
      } else e.push([x, y]);
    }
  }
  return e.length > 1 ? e : null;
}
function laufPunkte(e, s) {
  const l = [0];
  for (let i = 1; i < e.length; i += 1) l.push(l[i - 1] + Math.hypot(e[i][0] - e[i - 1][0], e[i][1] - e[i - 1][1]));
  const L = l[l.length - 1];
  const n = Math.max(4, Math.round(L / s));
  const r = [];
  let k = 1;
  for (let i = 0; i <= n; i += 1) {
    const w = (L * i) / n;
    while (k < e.length - 1 && l[k] < w) k += 1;
    const v = l[k] - l[k - 1] ? (w - l[k - 1]) / (l[k] - l[k - 1]) : 0;
    r.push([e[k - 1][0] + (e[k][0] - e[k - 1][0]) * v, e[k - 1][1] + (e[k][1] - e[k - 1][1]) * v]);
  }
  return r;
}

/** Punkte entlang eines Pfads, etwa alle `s` Einheiten. */
function punkte(d, s = 4) {
  const e = ecken(d);
  if (e) return laufPunkte(e, s);
  // Seltene Befehle (gedrehte Bögen, S) misst weiterhin der Browser.
  if (!probe) {
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("width", "0");
    svg.setAttribute("height", "0");
    svg.setAttribute("class", "feder-probe");
    probe = document.createElementNS(NS, "path");
    svg.append(probe);
    document.body.append(svg);
  }
  probe.setAttribute("d", d);
  const L = probe.getTotalLength();
  const n = Math.max(4, Math.round(L / s));
  const r = [];
  for (let i = 0; i <= n; i += 1) {
    const q = probe.getPointAtLength((L * i) / n);
    r.push([q.x, q.y]);
  }
  return r;
}

// ─── Papierschnitt ────────────────────────────────────────────────────────────
// Alles Flächige ist aus Papier geschnitten: Die Schere gleitet durch Bögen und setzt nur ab und zu neu an, dort bleibt
// eine Ecke. Kein Rechteck wird ganz rechtwinklig. Jedes Stück klebt anders auf, also ist jeder Schatten ein wenig anders.
// Dünne Linien sind Buntstift.
const z1 = (v) => v.toFixed(1);
function schnitt(d) {
  const teile = [];
  for (const t of d.match(/M[^M]+/g) || []) {
    const e = ecken(t, true);
    if (!e) return null;
    const p = e.filter((q, i) => !i || Math.hypot(q[0] - e[i - 1][0], q[1] - e[i - 1][1]) > 0.05);
    if (p.length > 2 && Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]) < 0.05) p[0] = [p[0][0], p[0][1], p.pop()[2]];
    teile.push(p);
  }
  return teile;
}
/** Punkte zum Umriss. Punkte aus Bögen werden meist rund durchgeschnitten, echte Ecken bleiben Ecken. */
function umriss(p) {
  const n = p.length;
  const rund = p.map((q) => q[2] && ort(q[0], q[1], 5) > 0.22);
  const zu = (a, b, t) => `${z1(a[0] + (b[0] - a[0]) * t)} ${z1(a[1] + (b[1] - a[1]) * t)}`;
  let d = "";
  p.forEach((q, i) => {
    const b = i ? "L" : "M";
    if (!rund[i]) d += `${b}${z1(q[0])} ${z1(q[1])}`;
    else d += `${b}${zu(q, p[(i + n - 1) % n], 0.42)}Q${z1(q[0])} ${z1(q[1])} ${zu(q, p[(i + 1) % n], 0.42)}`;
  });
  return `${d}Z`;
}
function mass(teile) {
  const alle = teile.flat();
  const x = alle.map((q) => q[0]);
  const y = alle.map((q) => q[1]);
  return Math.min(Math.max(...x) - Math.min(...x), Math.max(...y) - Math.min(...y));
}
function stueck(d, farbe, op, schatten) {
  const teile = schnitt(d);
  if (!teile) {
    aus.push(`<path d="${d}" fill="${farbe}"${op < 1 ? ` opacity="${op}"` : ""}/>`);
    return d;
  }
  const m = mass(teile);
  const schief = Math.min(1.5, m * 0.022); // je größer das Stück, desto freier der Schnitt
  const f = teile.map((p) => umriss(p.map(([x, y, weich]) => [x + (zf() - 0.5) * 2 * schief, y + (zf() - 0.5) * 2 * schief, weich]))).join("");
  if (schatten && op === 1 && m > 3) {
    const v = Math.min(3, 0.5 + m * 0.03) * (0.6 + 0.9 * ort(teile[0][0][0], teile[0][0][1]));
    aus.push(`<path d="${f}" fill="#132940" opacity=".17" transform="translate(${z1(v * 0.7)} ${z1(v)})"/>`);
  }
  aus.push(`<path d="${f}" fill="${farbe}"${op < 1 ? ` opacity="${op}"` : ""}/>`);
  return f;
}
/** Dünn: ein Strich mit dem Buntstift. Dick: ein Streifen Papier. Der vierte Wert steuerte früher das Wackeln und bleibt für alte Aufrufe. */
export function T(d, w = 1.8, farbe = INK, amp = 0, op = 1) {
  const linie = (f, o, mehr = "") => aus.push(`<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="${w > 3 ? "butt" : "round"}" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ""}${mehr}/>`);
  if (w > 3) linie("#132940", 0.17, ` transform="translate(.7 1)"`);
  linie(farbe, op);
}
/** Ein Stück Papier ohne Schatten, liegt flach auf. */
export const F = (d, farbe, op = 1) => stueck(d, farbe, op, false);
/** Ein aufgeklebtes Stück Papier mit Schatten. */
export const A = (d, farbe) => stueck(d, farbe, 1, true);
/** Ein aufgeklebtes Stück aus bedrucktem Papier, wie es in einer Klasse herumliegt. Sparsam nehmen: höchstens zwei je Bild.
 *  sorte: karo, linie, streifen, punkte, zeitung. weite: Abstand des Musters. dreh: Lage des Blatts, nie genau gerade. */
export function muster(d, farbe, sorte = "karo", { tinte = "#7fa3bd", weite = 8, dreh = 4 } = {}) {
  const f = stueck(d, farbe, 1, true);
  const g = weite;
  const strich = (p, w, o = 1) => `<path d="${p}" stroke="${tinte}" stroke-width="${z1(w)}" opacity="${o}" fill="none"/>`;
  const [b, h, innen] = {
    karo: () => [g, g, strich(`M0 0H${g}M0 0V${g}`, g * 0.11)],
    linie: () => [g * 4, g, strich(`M0 ${g / 2}H${g * 4}`, g * 0.09)],
    streifen: () => [g, g, strich(`M${g / 4} 0V${g}`, g / 2)],
    punkte: () => [g, g, `<circle cx="${g * 0.3}" cy="${g * 0.35}" r="${z1(g * 0.17)}" fill="${tinte}"/><circle cx="${g * 0.8}" cy="${g * 0.85}" r="${z1(g * 0.17)}" fill="${tinte}"/>`],
    zeitung: () => [g * 9, g * 4, strich(`M0 ${g * 0.5}h${g * 2.2}m${g * 0.4} 0h${g * 1.3}m${g * 0.4} 0h${g * 3.6}M0 ${g * 1.5}h${g * 1.1}m${g * 0.4} 0h${g * 3.4}m${g * 0.4} 0h${g * 2.6}M0 ${g * 2.5}h${g * 3.3}m${g * 0.4} 0h${g * 1.8}m${g * 0.4} 0h${g * 2}M0 ${g * 3.5}h${g * 2.4}m${g * 0.4} 0h${g * 2.2}`, g * 0.36, 0.55)],
  }[sorte]();
  const id = `papier-${(clipNr += 1)}`;
  aus.push(`<pattern id="${id}" patternUnits="userSpaceOnUse" width="${z1(b)}" height="${z1(h)}" patternTransform="rotate(${dreh})">${innen}</pattern><path d="${f}" fill="url(#${id})"/>`);
}
/** Fertiges SVG (Figuren, Schrift) an dieser Stelle einfügen. */
export const roh = (svg) => aus.push(svg);
export function gruppe(a, f) {
  aus.push(`<g${attr(a)}>`);
  f();
  aus.push("</g>");
}
/** Zeichnet nur innerhalb der Form d. */
export function innen(d, f) {
  const id = `feder-${(clipNr += 1)}`;
  aus.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
  gruppe({ "clip-path": `url(#${id})` }, f);
}
/** Schattenseite einer Form: ein dunklerer Streifen Papier. */
export function X(d, abst = 5, wink = -50, farbe = INK, op = 0.5) {
  F(d, farbe, Math.min(0.13, op * 0.24));
}
export const K = (x, y, r, q = r) => `M${x - r} ${y}A${r} ${q} 0 1 1 ${x + r} ${y}A${r} ${q} 0 1 1 ${x - r} ${y}Z`;
export const R = (x, y, w, h, r = 0) =>
  r
    ? `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`
    : `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
export const P = (...q) => `M${q.map((v) => v.join(" ")).join("L")}Z`;

/** Papierkorn über das ganze Bild (b × h). Gehört als Letztes ins SVG. Es liegt ungleich dicht, wie auf echtem Papier. */
const KORN = new URL("/bilder/papierkorn.webp", import.meta.url).href;
export function korn(b, h) {
  let bilder = "";
  for (let x = 0; x < b; x += 320) for (let y = 0; y < h; y += 320) bilder += `<image href="${KORN}" x="${x}" y="${y}" width="320" height="320"/>`;
  const id = `korn-${(clipNr += 1)}`;
  const o = [0, 1, 2, 3].map((k) => z1(0.3 + 0.7 * ort(b + clipNr * 3.1, h, k)));
  return `<linearGradient id="${id}f" x2="1" y2=".6">${o.map((v, k) => `<stop offset="${z1(k / 3)}" stop-color="#fff" stop-opacity="${v}"/>`).join("")}</linearGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${b}" height="${h}"><rect width="${b}" height="${h}" fill="url(#${id}f)"/></mask><g class="korn" pointer-events="none" aria-hidden="true" mask="url(#${id})">${bilder}</g>`;
}

export function zeichne(fn, s = 11) {
  const alt = aus;
  const altSaat = saat;
  aus = [];
  saat = s;
  fn();
  const text = aus.join("");
  aus = alt;
  saat = altSaat;
  return text;
}
/** Beschriftung im Bild. */
export const W = (x, y, text, groesse = 18, mehr = {}) =>
  aus.push(`<text${attr({ x, y, "font-size": groesse, "font-family": "Barlow Condensed, sans-serif", "font-weight": 800, fill: INK, "text-anchor": "middle", ...mehr })}>${text}</text>`);
