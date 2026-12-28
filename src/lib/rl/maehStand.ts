/** Merkt sich den Stand im Programmierteil, damit man nach dem Rover, einem Ausflug ins Spiel oder dem Neuladen dort weitermacht, wo man war. Nur in diesem Tab. */
import type { Stufe } from "@/lib/stufe";
import { EN } from "@/lib/sprache";
import type { Block, Garten } from "./maehen";
import { Training } from "./training";
import { GAERTEN } from "./maehen";

export type Programm = Block[] | string;
export interface MaehStand {
  aufgabe: number;
  programme: Record<string, Programm>;
  /** Je Aufgabe, in welchen Gärten das Programm so, wie es jetzt ist, ankommt */
  ergebnisse: Record<string, Partial<Record<Garten, boolean>>>;
  /** Einmal geschaffte Aufgaben bleiben abgehakt. */
  fertig: string[];
}
const LEER: MaehStand = { aufgabe: 0, programme: {}, ergebnisse: {}, fertig: [] };
// Die Befehle heißen je Sprache anders, deshalb getrennt.
const schluessel = (stufe: Stufe) => `rr-maehwin-${stufe}${EN ? "-en" : ""}`;

export function liesStand(stufe: Stufe): MaehStand {
  try {
    const s = JSON.parse(sessionStorage.getItem(schluessel(stufe)) ?? "null");
    if (s && typeof s.aufgabe === "number" && s.programme && s.ergebnisse && Array.isArray(s.fertig)) return s;
  } catch {
    // Speicher gesperrt oder unlesbar: von vorn
  }
  return LEER;
}
export function merkeStand(stufe: Stufe, stand: MaehStand) {
  try {
    sessionStorage.setItem(schluessel(stufe), JSON.stringify(stand));
  } catch {
    // Dann gilt der Stand nur, solange die Seite offen ist.
  }
}

/** Was der Rover schon gelernt hat, bleibt, solange die Seite offen ist. */
const trainings = new Map<Garten, Training>();
export const trainingIn = (g: Garten) => trainings.get(g);
export function neuesTraining(g: Garten): Training {
  const t = new Training(GAERTEN[g], 1 + Math.floor(Math.random() * 1e6));
  trainings.set(g, t);
  return t;
}
