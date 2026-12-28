/** Kleines Q-Learning für die drei Einstiege auf der Startseite. Unabhängig vom Spiel, rechnet hunderte Rover in Millisekunden. */
export interface MiniWelt {
  /** Eine Zeile je Zeichenkette: . leer, # Mauer, S Start, Z Ziel, K kleiner Schatz (beendet die Runde auch), B Bonbon, I Igel und F Blumen (beenden die Runde auch) */
  karte: string[];
}
export interface Lohn {
  ziel: number;
  bonbon: number;
  schritt: number;
  /** Punkte für den kleinen Schatz */
  klein?: number;
  /** Minuspunkte, wenn er den Igel weckt oder durch die Blumen fährt */
  igel?: number;
}
export type Zufall = () => number;

/** Fester Startwert, damit derselbe Versuch dasselbe Ergebnis liefert. */
export function wuerfel(start: number): Zufall {
  let a = start >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const RICHTUNGEN = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
] as const;

export const feld = (w: MiniWelt, x: number, y: number): string => w.karte[y]?.[x] ?? "#";

export function finde(w: MiniWelt, zeichen: string): [number, number] {
  const y = w.karte.findIndex((z) => z.includes(zeichen));
  return [w.karte[y].indexOf(zeichen), y];
}

/** Ein Schritt: Gegen Mauer oder Rand bleibt man stehen. */
export function schritt(w: MiniWelt, x: number, y: number, r: number): [number, number] {
  const nx = x + RICHTUNGEN[r][0];
  const ny = y + RICHTUNGEN[r][1];
  return feld(w, nx, ny) === "#" ? [x, y] : [nx, ny];
}

export interface Lernschritt {
  von: [number, number];
  nach: [number, number];
  /** Richtung: 0 oben, 1 rechts, 2 unten, 3 links */
  r: number;
  /** Aus Neugier gewürfelt statt den besten Wert genommen */
  probiert: boolean;
  lohn: number;
  /** Bester Wert auf dem neuen Feld */
  zukunft: number;
  alt: number;
  neu: number;
  ende: "Z" | "K" | "I" | null;
}

export class MiniRover {
  q: Float64Array;
  private breite: number;
  constructor(
    private w: MiniWelt,
    private lohn: Lohn,
    private p: { neugier: number; lernrate: number; weitsicht: number },
    private zufall: Zufall,
  ) {
    this.breite = w.karte[0].length;
    this.q = new Float64Array(this.breite * w.karte.length * 4);
  }
  private index(x: number, y: number) {
    return (y * this.breite + x) * 4;
  }
  /** Beste Richtung, bei Gleichstand gewürfelt. */
  beste(x: number, y: number): number {
    const i = this.index(x, y);
    let max = -Infinity;
    let n = 0;
    let wahl = 0;
    for (let r = 0; r < 4; r++) {
      const v = this.q[i + r];
      if (v > max + 1e-9) {
        max = v;
        n = 1;
        wahl = r;
      } else if (v > max - 1e-9 && this.zufall() < 1 / ++n) wahl = r;
    }
    return wahl;
  }
  /** Die vier Werte eines Feldes: oben, rechts, unten, links */
  werte(x: number, y: number): number[] {
    const i = this.index(x, y);
    return Array.from(this.q.subarray(i, i + 4));
  }
  /** Ein einziger Schritt mit allem, was dabei gerechnet wird. */
  uebe(x: number, y: number): Lernschritt {
    const probiert = this.zufall() < this.p.neugier;
    const r = probiert ? Math.floor(this.zufall() * 4) : this.beste(x, y);
    const [nx, ny] = schritt(this.w, x, y, r);
    const f = feld(this.w, nx, ny);
    const bewegt = nx !== x || ny !== y;
    const ende = f === "Z" || f === "K" ? f : f === "I" || f === "F" ? "I" : null;
    const lohn = (f === "Z" ? this.lohn.ziel : f === "K" ? (this.lohn.klein ?? 0) : ende ? -(this.lohn.igel ?? 0) : f === "B" && bewegt ? this.lohn.bonbon : 0) - this.lohn.schritt;
    const j = this.index(nx, ny);
    const zukunft = ende ? 0 : Math.max(this.q[j], this.q[j + 1], this.q[j + 2], this.q[j + 3]);
    const i = this.index(x, y) + r;
    const alt = this.q[i];
    this.q[i] += this.p.lernrate * (lohn + this.p.weitsicht * zukunft - alt);
    return { von: [x, y], nach: [nx, ny], r, probiert, lohn, zukunft, alt, neu: this.q[i], ende };
  }
  /** Eine Runde lernen: Schritte bis zum Ende (höchstens `max`) und wo er angekommen ist. */
  lerne(max: number): { schritte: number; ende: "Z" | "K" | "I" | null } {
    let [x, y] = finde(this.w, "S");
    for (let n = 1; n <= max; n++) {
      const { nach, ende } = this.uebe(x, y);
      [x, y] = nach;
      if (ende) return { schritte: n, ende };
    }
    return { schritte: max, ende: null };
  }
  /** Zeigt, was er gelernt hat: immer die beste Richtung, ohne Neugier. */
  weg(max: number): [number, number][] {
    let [x, y] = finde(this.w, "S");
    const weg: [number, number][] = [[x, y]];
    while (weg.length <= max && feld(this.w, x, y) !== "Z") {
      [x, y] = schritt(this.w, x, y, this.beste(x, y));
      weg.push([x, y]);
    }
    return weg;
  }
}

/** Was zählt: trainieren und den gelernten Weg einordnen. */
export type Ausgang = "ziel" | "beides" | "kreis" | "ratlos";
export function trainiere(w: MiniWelt, lohn: Lohn, start = 7): { weg: [number, number][]; ausgang: Ausgang } {
  const rover = new MiniRover(w, lohn, { neugier: 0.35, lernrate: 0.3, weitsicht: 0.9 }, wuerfel(start));
  for (let i = 0; i < 900; i++) rover.lerne(70);
  const weg = rover.weg(24);
  const bonbons = weg.filter(([x, y], i) => feld(w, x, y) === "B" && (i === 0 || weg[i - 1][0] !== x || weg[i - 1][1] !== y)).length;
  const [zx, zy] = weg[weg.length - 1];
  const da = feld(w, zx, zy) === "Z";
  return { weg, ausgang: da ? (bonbons ? "beides" : "ziel") : bonbons > 2 ? "kreis" : "ratlos" };
}

export const GROSS = 10;
export const KLEIN = 3;
export const RUNDEN = 300;

/** Feste Neugier oder „erst viel, dann wenig“: von 100 Prozent bis Runde 200 auf null. */
export type Neugier = number | "sinkend";

/** Durchschnittliche Punkte je Runde für viele Rover mit derselben Neugier. Der kleine Schatz liegt nah, der große weiter weg. */
export function versuchsreihe(w: MiniWelt, neugier: Neugier, rover: number, start: number): number[] {
  const summe = new Array<number>(RUNDEN).fill(0);
  const kennung = neugier === "sinkend" ? 101 : Math.round(neugier * 100);
  for (let i = 0; i < rover; i++) {
    const p = { neugier: neugier === "sinkend" ? 1 : neugier, lernrate: 0.5, weitsicht: 0.95 };
    const r = new MiniRover(w, { ziel: GROSS, klein: KLEIN, bonbon: 0, schritt: 0 }, p, wuerfel(start * 100003 + i * 31 + kennung * 7919));
    for (let k = 0; k < RUNDEN; k++) {
      if (neugier === "sinkend") p.neugier = Math.max(0, 1 - k / 200);
      const { ende } = r.lerne(60);
      summe[k] += ende === "Z" ? GROSS : ende === "K" ? KLEIN : 0;
    }
  }
  return summe.map((s) => s / rover);
}

/** Schritte bis zum Ziel in jeder Runde, im Schnitt über viele Rover. */
export function schritteImSchnitt(w: MiniWelt, rover: number, runden: number): number[] {
  const summe = new Array<number>(runden).fill(0);
  for (let i = 0; i < rover; i++) {
    const r = new MiniRover(w, { ziel: 10, bonbon: 0, schritt: 0 }, { neugier: 0.2, lernrate: 0.5, weitsicht: 0.9 }, wuerfel(i + 1));
    for (let k = 0; k < runden; k++) summe[k] += r.lerne(2000).schritte;
  }
  return summe.map((s) => Math.round(s / rover));
}
