/** Das Training des Rovers in einem Garten, Schritt für Schritt, damit man zusehen und anhalten kann. */
import { kuerzester } from "./maehen";
import { feld, finde, MiniRover, wuerfel, type Lernschritt, type MiniWelt } from "./mini";

/** Punkte im Garten: Station +10, jeder Schritt -1, Igel oder Blumen -10. */
export const LOHN = { ziel: 10, bonbon: 0, schritt: 1, igel: 10 };
export const REGLER = { neugier: 0.15, lernrate: 0.5, weitsicht: 0.95 };
/** So viele Runden hintereinander muss der gelernte Weg gleich lang bleiben. */
const RUHIG = 15;

export interface Runde {
  weg: [number, number][];
  schritte: number;
  /** Z: Station, I: Igel oder Blumen, null: Zeit um */
  ende: "Z" | "I" | null;
  punkte: number;
}

export class Training {
  readonly rover: MiniRover;
  readonly kurz: number;
  readonly max: number;
  runden: Runde[] = [];
  /** Felder der laufenden Runde, das erste ist der Start */
  weg: [number, number][];
  punkte = 0;
  letzter: Lernschritt | null = null;
  /** Ab dieser Runde kannte er den kürzesten Weg sicher */
  kannSeit: number | null = null;
  private gleich = 0;

  constructor(
    readonly w: MiniWelt,
    saat: number,
  ) {
    this.rover = new MiniRover(w, LOHN, REGLER, wuerfel(saat));
    this.kurz = kuerzester(w);
    this.max = w.karte.length * w.karte[0].length * 3;
    this.weg = [finde(w, "S")];
  }

  /** Ein Schritt weiter. Liefert die Runde, wenn sie damit zu Ende ist. */
  schritt(): Runde | null {
    const s = this.rover.uebe(...this.weg[this.weg.length - 1]);
    this.letzter = s;
    this.weg.push(s.nach);
    this.punkte += s.lohn;
    if (!s.ende && this.weg.length <= this.max) return null;
    const runde: Runde = { weg: this.weg, schritte: this.weg.length - 1, ende: s.ende as Runde["ende"], punkte: this.punkte };
    this.runden.push(runde);
    this.weg = [finde(this.w, "S")];
    this.punkte = 0;
    this.gleich = this.gelernt().length - 1 === this.kurz ? this.gleich + 1 : 0;
    if (this.gleich >= RUHIG && this.kannSeit === null) this.kannSeit = this.runden.length - RUHIG + 1;
    return runde;
  }

  runde(): Runde {
    for (;;) {
      const r = this.schritt();
      if (r) return r;
    }
  }

  get igel() {
    return this.runden.filter((r) => r.ende === "I").length;
  }

  /** Der Weg, den er ohne Neugier fahren würde. Endet vorher, wenn er im Kreis liefe, etwas nicht weiß oder den Igel träfe. */
  gelernt(): [number, number][] {
    let [x, y] = finde(this.w, "S");
    const weg: [number, number][] = [[x, y]];
    const gesehen = new Set([`${x},${y}`]);
    while (feld(this.w, x, y) !== "Z") {
      const werte = this.rover.werte(x, y);
      if (werte.every((v) => v === 0)) break;
      const r = werte.indexOf(Math.max(...werte));
      const [nx, ny] = [x + [0, 1, 0, -1][r], y + [-1, 0, 1, 0][r]];
      if (feld(this.w, nx, ny) === "#" || gesehen.has(`${nx},${ny}`)) break;
      [x, y] = [nx, ny];
      gesehen.add(`${x},${y}`);
      weg.push([x, y]);
      if ("IF".includes(feld(this.w, x, y))) break;
    }
    return weg;
  }
  get kann() {
    const weg = this.gelernt();
    return feld(this.w, ...weg[weg.length - 1]) === "Z";
  }
}
