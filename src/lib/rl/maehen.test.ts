import { describe, expect, it } from "vitest";
import { alsPython, fahre, GAERTEN, HOECHSTENS, start, uebe, type Block, type Lage } from "./maehen";
import { feld } from "./mini";

const ALLE: Block[] = ["vor", "links", "rechts", "bis"];
const GEZAEHLT: Block[] = ["vor", "vor", "rechts", "vor", "vor", "links", "vor", "vor", "vor"];
const GEFRAGT: Block[] = ["bis", "rechts", "bis", "links", "bis"];

/** Kürzestes Programm, das in allen genannten Gärten ankommt. Sucht über die gemeinsame Lage in allen Gärten. */
function kuerzestes(welten: typeof GAERTEN, bloecke: Block[], hoechstens: number): Block[] | null {
  const nach = (i: number, p: Block[]): Lage | "da" | null => {
    const f = fahre(welten[i], p);
    if (f.ende === "station") return "da";
    return f.ende === "leer" ? (f.schritte[f.schritte.length - 1] ?? start(welten[i])) : null;
  };
  let reihe: Block[][] = [[]];
  const gesehen = new Set<string>();
  for (let n = 0; n < hoechstens; n++) {
    const neu: Block[][] = [];
    for (const p of reihe)
      for (const b of bloecke) {
        const q = [...p, b];
        const lagen = welten.map((_, i) => nach(i, q));
        if (lagen.includes(null)) continue;
        if (lagen.every((l) => l === "da")) return q;
        const k = lagen.map((l) => (l === "da" || !l ? "da" : `${l.x},${l.y},${((l.r % 4) + 4) % 4}`)).join("|");
        if (!gesehen.has(k)) {
          gesehen.add(k);
          neu.push(q);
        }
      }
    reihe = neu;
  }
  return null;
}

describe("Mähwin fährt Programme ab", () => {
  it("zu Hause reicht Zählen, nebenan nicht", () => {
    expect(fahre(GAERTEN[0], GEZAEHLT).ende).toBe("station");
    expect(fahre(GAERTEN[1], GEZAEHLT).ende).toBe("hecke");
    expect(kuerzestes(GAERTEN.slice(0, 2), ["vor", "links", "rechts"], 14)).toBeNull();
  });

  it("wer fragt statt zählt, kommt in beiden Gärten an und weckt gegenüber den Igel", () => {
    expect(GAERTEN.map((g) => fahre(g, GEFRAGT).ende)).toEqual(["station", "station", "igel"]);
  });

  it("kein erlaubtes Programm schafft alle drei Gärten, jeder einzelne ist aber lösbar", () => {
    expect(kuerzestes(GAERTEN, ALLE, HOECHSTENS)).toBeNull();
    for (const g of GAERTEN) expect(kuerzestes([g], ["vor", "links", "rechts"], HOECHSTENS)).not.toBeNull();
  });

  it("schreibt das Programm als Python", () => {
    expect(alsPython(["vor", "bis", "links"])).toBe("vor()\nwhile frei_vorn():\n    vor()\nlinks()");
  });
});

describe("Der Rover übt in denselben Gärten", () => {
  it("findet mit jedem Startwert der Seite den kürzesten Weg und lässt den Igel schlafen", () => {
    const felder = [8, 9, 9]; // kürzester Weg samt Start
    for (const [i, w] of GAERTEN.entries())
      for (let saat = 1; saat <= 60; saat++) {
        const { weg, erste } = uebe(w, saat);
        expect(weg).toHaveLength(felder[i]);
        expect(feld(w, ...weg[weg.length - 1])).toBe("Z");
        expect(weg.some(([x, y]) => feld(w, x, y) === "I")).toBe(false);
        expect(erste.length).toBeGreaterThan(1);
      }
  });
});
