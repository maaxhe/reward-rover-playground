import { tx } from "@/lib/sprache";
/** „Erst selbst programmieren“: ein Mähroboter fährt ein Programm aus Blöcken ab. Danach übt der Rover in denselben Gärten. */
import GAERTEN_KARTEN from "./gaerten.json";
import { feld, finde, MiniRover, RICHTUNGEN, wuerfel, type MiniWelt } from "./mini";

/** Drei Gärten: S Start, Z Ladestation, . Wiese, # Hecke, I schlafender Igel. Die Bilder dazu schneidet `npm run bilder`. */
export const GAERTEN: MiniWelt[] = GAERTEN_KARTEN.map((karte) => ({ karte }));

/** vor: ein Feld. bis: fahren, solange vorn keine Hecke ist. links, rechts: auf der Stelle drehen. */
export type Block = "vor" | "links" | "rechts" | "bis";
/** So viele Blöcke passen in ein Programm. Mehr würde ein Programm erlauben, das zufällig durch alle drei Gärten irrt (siehe Test). */
export const HOECHSTENS = 10;

export type Ende = "station" | "hecke" | "igel" | "leer";
export interface Lage {
  x: number;
  y: number;
  /** Blickrichtung in Vierteldrehungen, 0 ist oben. Zählt weiter statt umzuspringen, damit sich das Bild richtig herum dreht. */
  r: number;
}
export interface Schritt extends Lage {
  /** Welcher Block gerade läuft */
  block: number;
}
export interface Fahrt {
  schritte: Schritt[];
  ende: Ende;
  /** Block, bei dem Schluss war */
  block: number;
}

export function start(w: MiniWelt): Lage {
  const [x, y] = finde(w, "S");
  return { x, y, r: 1 };
}

/** Fährt ein Programm in einem Garten ab. Beim Igel endet die Fahrt davor, auf dem letzten freien Feld. */
export function fahre(w: MiniWelt, programm: readonly Block[]): Fahrt {
  let { x, y, r } = start(w);
  const schritte: Schritt[] = [];
  for (const [block, b] of programm.entries()) {
    if (b === "links" || b === "rechts") {
      r += b === "links" ? -1 : 1;
      schritte.push({ x, y, r, block });
      continue;
    }
    do {
      const [dx, dy] = RICHTUNGEN[((r % 4) + 4) % 4];
      const f = feld(w, x + dx, y + dy);
      if (f === "#") {
        if (b === "vor") return { schritte, ende: "hecke", block };
        break;
      }
      if (f === "I") return { schritte, ende: "igel", block };
      x += dx;
      y += dy;
      schritte.push({ x, y, r, block });
      if (f === "Z") return { schritte, ende: "station", block };
    } while (b === "bis");
  }
  return { schritte, ende: "leer", block: programm.length - 1 };
}

export function alsPython(programm: readonly Block[]): string {
  const wort = { vor: tx("vor", "forward"), links: tx("links", "left"), rechts: tx("rechts", "right"), bis: tx("frei_vorn", "clear_ahead") };
  return programm.map((b) => (b === "bis" ? `while ${wort.bis}():\n    ${wort.vor}()` : `${wort[b]}()`)).join("\n");
}

export const RUNDEN_ROVER = 200;
export interface Uebung {
  /** Felder der ersten Runde, ganz ohne Vorwissen */
  erste: [number, number][];
  /** Was er am Ende gelernt hat */
  weg: [number, number][];
  /** In so vielen Runden hat er den Igel geweckt */
  igel: number;
}

/** Der Rover bekommt nur Punkte: Ladestation +10, jeder Schritt -1, Igel -10. */
export function uebe(w: MiniWelt, saat: number): Uebung {
  const rover = new MiniRover(w, { ziel: 10, bonbon: 0, schritt: 1, igel: 10 }, { neugier: 0.15, lernrate: 0.5, weitsicht: 0.95 }, wuerfel(saat));
  const erste: [number, number][] = [];
  let igel = 0;
  for (let i = 0; i < RUNDEN_ROVER; i++) if (rover.lerne(80, i ? undefined : erste).ende === "I") igel++;
  return { erste, weg: rover.weg(30), igel };
}
