export class Fehler extends Error {
  zeile: number;
  /** Das Programm hat mehr Schritte gemacht als erlaubt. */
  endlos?: boolean;
}
export type Programm = { readonly __programm: unique symbol };
export type Antwort = boolean | number | null | { tat: string };
/** Liest das Programm ein, wirft einen Fehler mit Zeile. */
export function lies(code: string): Programm;
/** Führt es schrittweise aus. Jede Bewegung kommt als { zeile, tat }. */
export function laufe(
  programm: Programm,
  befehle: Record<string, (...zahlen: number[]) => Antwort>,
  grenzen?: { hoechstens?: number },
): Generator<{ zeile: number; tat?: string }, unknown, void>;
