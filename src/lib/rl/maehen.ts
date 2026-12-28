import { tx } from "@/lib/sprache";
/** „Erst selbst programmieren“: Ein Mähroboter fährt ein Programm ab, aus Blöcken oder aus Python. Blöcke werden vorher zu Python, es gibt also nur einen Weg. */
import KARTEN from "./gaerten.json";
import { feld, finde, RICHTUNGEN, type MiniWelt } from "./mini";
import { Fehler, laufe, lies, type Antwort } from "./python";

export type Garten = keyof typeof KARTEN;
/** S Start, Z Ladestation, . Wiese, # Hecke, I schlafender Igel, F Blumen. Die Bilder dazu schneidet `npm run bilder`. */
export const GAERTEN = Object.fromEntries(Object.entries(KARTEN).map(([k, karte]) => [k, { karte }])) as Record<Garten, MiniWelt>;

/** Wonach ein „Wenn“ fragen kann. Hecken sieht er in drei Richtungen, Igel und Blumen nur vor sich. */
export type Frage = "vorn" | "links" | "rechts" | "igel" | "blume";
/** vor: ein Feld. bis: fahren, solange vorn keine Hecke ist. links, rechts: auf der Stelle drehen. */
export type Einfach = "vor" | "links" | "rechts" | "bis";
export type Block =
  | { art: Einfach }
  | { art: "mal"; n: number; inhalt: Block[] }
  | { art: "immer"; inhalt: Block[] }
  | { art: "wenn"; frage: Frage; inhalt: Block[]; sonst: Block[] };
export type Art = Block["art"];
/** Reichlich Platz, auch für Umwege. Die Grenze hält nur die Seite heil, falls jemand endlos tippt. */
export const HOECHSTENS = 40;

/** So heißen die Befehle im Python der Seite, dieselben wie bei Mähwin auf coxilab.de. */
export const WORT = {
  vor: tx("vor", "forward"),
  links: tx("links", "left"),
  rechts: tx("rechts", "right"),
  frei_vorn: tx("frei_vorn", "clear_ahead"),
  frei_links: tx("frei_links", "clear_left"),
  frei_rechts: tx("frei_rechts", "clear_right"),
  igel_vorn: tx("igel_vorn", "hedgehog_ahead"),
  blume_vorn: tx("blume_vorn", "flower_ahead"),
};
const FRAGE: Record<Frage, string> = { vorn: WORT.frei_vorn, links: WORT.frei_links, rechts: WORT.frei_rechts, igel: WORT.igel_vorn, blume: WORT.blume_vorn };

export const zaehle = (programm: readonly Block[]): number =>
  programm.reduce((n, b) => n + 1 + ("inhalt" in b ? zaehle(b.inhalt) : 0) + (b.art === "wenn" ? zaehle(b.sonst) : 0), 0);

/** Das Programm als Python. `orte[i]` sagt, zu welchem Block Zeile i + 1 gehört, zum Beispiel "2.inhalt.0". */
export function alsPython(programm: readonly Block[]): { code: string; orte: string[] } {
  const zeilen: string[] = [];
  const orte: string[] = [];
  const schreibe = (text: string, ort: string, tief: number) => {
    zeilen.push("    ".repeat(tief) + text);
    orte.push(ort);
  };
  const liste = (bloecke: readonly Block[], vorn: string, tief: number) => {
    bloecke.forEach((b, i) => {
      const ort = `${vorn}${i}`;
      const innen = (l: readonly Block[], name: string) => (l.length ? liste(l, `${ort}.${name}.`, tief + 1) : schreibe("pass", ort, tief + 1));
      if (b.art === "bis") {
        schreibe(`while ${WORT.frei_vorn}():`, ort, tief);
        schreibe(`${WORT.vor}()`, ort, tief + 1);
      } else if (b.art === "mal") {
        schreibe(`for i in range(${b.n}):`, ort, tief);
        innen(b.inhalt, "inhalt");
      } else if (b.art === "immer") {
        schreibe("while True:", ort, tief);
        innen(b.inhalt, "inhalt");
      } else if (b.art === "wenn") {
        schreibe(`if ${FRAGE[b.frage]}():`, ort, tief);
        innen(b.inhalt, "inhalt");
        if (b.sonst.length) {
          schreibe("else:", ort, tief);
          innen(b.sonst, "sonst");
        }
      } else schreibe(`${WORT[b.art]}()`, ort, tief);
    });
  };
  liste(programm, "", 0);
  return { code: zeilen.join("\n"), orte };
}

/** fehler: Python versteht das Programm nicht. kreis: Es hört von selbst nicht auf. */
export type Ende = "station" | "hecke" | "igel" | "blume" | "leer" | "kreis" | "fehler";
export interface Lage {
  x: number;
  y: number;
  /** Blickrichtung in Vierteldrehungen, 0 ist oben. Zählt weiter statt umzuspringen, damit sich das Bild richtig herum dreht. */
  r: number;
}
export interface Schritt extends Lage {
  /** Welche Zeile gerade läuft, ab 1 */
  zeile: number;
}
export interface Fahrt {
  schritte: Schritt[];
  ende: Ende;
  /** Zeile, bei der Schluss war */
  zeile: number;
  /** Nur bei `fehler`: was Python nicht versteht */
  meldung?: string;
}

export function start(w: MiniWelt): Lage {
  const [x, y] = finde(w, "S");
  return { x, y, r: 1 };
}

const TATEN = 600;

/** Fährt ein Programm in einem Garten ab. Vor Hecke, Igel und Blumen bleibt er auf dem letzten freien Feld stehen, an der Station ist Schluss. */
export function fahre(w: MiniWelt, code: string): Fahrt {
  const lage = start(w);
  const schritte: Schritt[] = [];
  const vor = (d: number) => {
    const [dx, dy] = RICHTUNGEN[(((lage.r + d) % 4) + 4) % 4];
    return feld(w, lage.x + dx, lage.y + dy);
  };
  const tat = (name: string) => (): Antwort => ({ tat: name });
  const befehle = {
    [WORT.vor]: tat("vor"),
    [WORT.links]: tat("links"),
    [WORT.rechts]: tat("rechts"),
    [WORT.frei_vorn]: () => vor(0) !== "#",
    [WORT.frei_links]: () => vor(-1) !== "#",
    [WORT.frei_rechts]: () => vor(1) !== "#",
    [WORT.igel_vorn]: () => vor(0) === "I",
    [WORT.blume_vorn]: () => vor(0) === "F",
  };
  let zeile = 1;
  try {
    for (const s of laufe(lies(code), befehle, { hoechstens: 20000 })) {
      zeile = s.zeile;
      if (!s.tat) continue;
      if (s.tat === "vor") {
        const f = vor(0);
        if (f === "#") return { schritte, ende: "hecke", zeile };
        if (f === "I" || f === "F") return { schritte, ende: f === "I" ? "igel" : "blume", zeile };
        const [dx, dy] = RICHTUNGEN[((lage.r % 4) + 4) % 4];
        lage.x += dx;
        lage.y += dy;
      } else lage.r += s.tat === "links" ? -1 : 1;
      schritte.push({ ...lage, zeile });
      if (feld(w, lage.x, lage.y) === "Z") return { schritte, ende: "station", zeile };
      if (schritte.length >= TATEN) return { schritte: bisWiederholung(schritte), ende: "kreis", zeile };
    }
  } catch (e) {
    if (!(e instanceof Fehler)) throw e;
    if (e.endlos) return { schritte: bisWiederholung(schritte), ende: "kreis", zeile: e.zeile };
    return { schritte, ende: "fehler", zeile: e.zeile ?? zeile, meldung: e.message };
  }
  return { schritte, ende: "leer", zeile };
}

/** Eine Endlosfahrt muss man nicht ganz ansehen: Beim dritten Mal in derselben Lage ist klar, dass sie sich wiederholt. */
function bisWiederholung(schritte: Schritt[]): Schritt[] {
  const mal = new Map<string, number>();
  const i = schritte.findIndex((s) => {
    const k = `${s.x},${s.y},${((s.r % 4) + 4) % 4},${s.zeile}`;
    mal.set(k, (mal.get(k) ?? 0) + 1);
    return mal.get(k) === 3;
  });
  return i < 0 ? schritte.slice(0, 120) : schritte.slice(0, i + 1);
}

/** Schritte auf dem kürzesten Weg zur Station, ohne Igel und Blumen. Infinity, wenn es keinen gibt. */
export function kuerzester(w: MiniWelt): number {
  let reihe = [finde(w, "S")];
  const gesehen = new Set([reihe[0].join()]);
  for (let n = 1; reihe.length; n++) {
    const neu: [number, number][] = [];
    for (const [x, y] of reihe)
      for (const [dx, dy] of RICHTUNGEN) {
        const f = feld(w, x + dx, y + dy);
        const k = `${x + dx},${y + dy}`;
        if (f === "Z") return n;
        if (f === "#" || f === "I" || f === "F" || gesehen.has(k)) continue;
        gesehen.add(k);
        neu.push([x + dx, y + dy]);
      }
    reihe = neu;
  }
  return Infinity;
}
