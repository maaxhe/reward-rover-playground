/** Blöcke in einem verschachtelten Programm einsetzen, ändern und wegnehmen. Orte wie in `alsPython`: "2.inhalt.0". */
import type { Block } from "./maehen";

/** Wo der nächste Block landet: in welcher Liste ("" ist das Programm selbst, "2.inhalt" das Innere von Block 2) und an welcher Stelle */
export interface Stelle {
  liste: string;
  i: number;
}

const teile = (ort: string): [string, number] => {
  const k = ort.lastIndexOf(".");
  return [k < 0 ? "" : ort.slice(0, k), Number(ort.slice(k + 1))];
};
export const stelleVon = (ort: string): Stelle => {
  const [liste, i] = teile(ort);
  return { liste, i };
};

function inListe(p: Block[], liste: string, tue: (l: Block[]) => Block[]): Block[] {
  if (!liste) return tue(p);
  const [nr, fach, ...rest] = liste.split(".");
  return p.map((b, i) => (i === Number(nr) ? ({ ...b, [fach]: inListe((b as unknown as Record<string, Block[]>)[fach], rest.join("."), tue) } as Block) : b));
}

export const setzeEin = (p: Block[], { liste, i }: Stelle, b: Block) => inListe(p, liste, (l) => [...l.slice(0, i), b, ...l.slice(i)]);
export const nimmWeg = (p: Block[], ort: string) => {
  const { liste, i } = stelleVon(ort);
  return inListe(p, liste, (l) => l.filter((_, k) => k !== i));
};
export const aendere = (p: Block[], ort: string, neu: Partial<Block>) => {
  const { liste, i } = stelleVon(ort);
  return inListe(p, liste, (l) => l.map((b, k) => (k === i ? ({ ...b, ...neu } as Block) : b)));
};
export const listeAn = (p: Block[], liste: string): Block[] => {
  let l: Block[] = [];
  inListe(p, liste, (x) => (l = x));
  return l;
};
