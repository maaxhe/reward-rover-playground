import { describe, expect, it } from "vitest";
import type { Stufe } from "@/lib/stufe";
import { AUFGABEN, TESTGAERTEN } from "./aufgaben";
import { alsPython, fahre, GAERTEN, kuerzester, type Block, type Garten } from "./maehen";
import { feld } from "./mini";
import { Training } from "./training";

const b = (...arten: ("vor" | "links" | "rechts" | "bis")[]): Block[] => arten.map((art) => ({ art }));
const wenn = (frage: "links" | "rechts" | "vorn" | "igel", inhalt: Block[], sonst: Block[]): Block => ({ art: "wenn", frage, inhalt, sonst });
const immer = (...inhalt: Block[]): Block[] => [{ art: "immer", inhalt }];
const GEZAEHLT = b("vor", "vor", "rechts", "vor", "vor", "links", "vor", "vor", "vor");
const GEFRAGT = b("bis", "rechts", "bis", "links", "bis");
const TREPPE: Block[] = [{ art: "mal", n: 5, inhalt: b("vor", "rechts", "vor", "links") }];
const UM_DEN_IGEL = b("links", "vor", "rechts", "vor", "vor", "rechts", "vor", "links");
const RECHTE_HAND = immer(wenn("rechts", b("rechts", "vor"), [wenn("vorn", b("vor"), b("links"))]));

const HAND = "while True:\n    rechts()\n    while not frei_vorn() or igel_vorn() or blume_vorn():\n        links()\n    vor()";
/** Zu jeder Aufgabe ein Programm, das sie löst. Vom Test am Ende wird nur das Ergebnis festgehalten. */
const LOESUNGEN: Record<Stufe, Record<string, Block[] | string>> = {
  unter: { heim: GEZAEHLT, nebenan: GEFRAGT, treppe: TREPPE, igel: b("rechts", "vor", "vor", "links", "vor", "vor", "vor", "vor", "vor", "rechts", "vor") },
  mittel: {
    heim: GEZAEHLT,
    nebenan: GEFRAGT,
    treppe: TREPPE,
    kurven: immer({ art: "bis" }, wenn("links", b("links"), b("rechts"))),
    igel: immer(wenn("igel", UM_DEN_IGEL, b("vor"))),
  },
  ober: {
    zeilen: alsPython(GEFRAGT).code,
    kurven: alsPython(immer({ art: "bis" }, wenn("links", b("links"), b("rechts")))).code,
    bahnen: "def bahn():\n    while frei_vorn():\n        vor()\n\nwhile True:\n    bahn()\n    rechts()\n    vor()\n    rechts()\n    bahn()\n    links()\n    vor()\n    links()",
    sackgassen: "while True:\n    if frei_rechts():\n        rechts()\n        vor()\n    elif frei_vorn():\n        vor()\n    else:\n        links()",
    igel: "def ausweichen():\n    links()\n    vor()\n    rechts()\n    vor()\n    vor()\n    rechts()\n    vor()\n    links()\n\nwhile True:\n    if igel_vorn() or blume_vorn():\n        ausweichen()\n    else:\n        vor()",
  },
};
const code = (p: Block[] | string) => (typeof p === "string" ? p : alsPython(p).code);
const treffer = (gaerten: Garten[], p: Block[] | string) => gaerten.filter((g) => fahre(GAERTEN[g], code(p)).ende === "station").length;

describe("Mähwin fährt Programme ab", () => {
  it("jede Aufgabe ist lösbar, und die Vorlage allein reicht nie", () => {
    for (const [stufe, liste] of Object.entries(AUFGABEN))
      for (const a of liste) {
        if (a.vorlage !== undefined) expect(treffer(a.gaerten, a.vorlage), `${stufe} ${a.id} Vorlage`).toBeLessThan(a.gaerten.length);
        if (!a.test) expect(treffer(a.gaerten, LOESUNGEN[stufe as Stufe][a.id]), `${stufe} ${a.id}`).toBe(a.gaerten.length);
      }
  });

  it("gezählt klappt es nur zu Hause, nachgesehen auch nebenan", () => {
    expect(fahre(GAERTEN.nebenan, code(GEZAEHLT)).ende).toBe("hecke");
    expect(fahre(GAERTEN.gegenueber, code(GEFRAGT)).ende).toBe("igel");
  });

  it("von den acht Testgärten schaffen einfache Regeln einige, aber nie alle", () => {
    expect(treffer(TESTGAERTEN.unter, GEFRAGT)).toBeGreaterThan(0);
    expect(treffer(TESTGAERTEN.unter, GEFRAGT)).toBeLessThan(4);
    for (const p of [RECHTE_HAND, HAND, HAND.replace("    rechts()\n", "    links()\n").replace("        links()", "        rechts()")])
      for (const s of ["mittel", "ober"] as const) {
        expect(treffer(TESTGAERTEN[s], p)).toBeGreaterThan(1);
        expect(treffer(TESTGAERTEN[s], p)).toBeLessThan(7);
      }
  });

  it("macht aus Blöcken Python und weiß, welche Zeile zu welchem Block gehört", () => {
    const { code: py, orte } = alsPython([{ art: "mal", n: 3, inhalt: b("vor", "bis") }, wenn("igel", b("links"), [])]);
    expect(py).toBe("for i in range(3):\n    vor()\n    while frei_vorn():\n        vor()\nif igel_vorn():\n    links()");
    expect(orte).toEqual(["0", "0.inhalt.0", "0.inhalt.1", "0.inhalt.1", "1", "1.inhalt.0"]);
    expect(alsPython([{ art: "immer", inhalt: [] }]).code).toBe("while True:\n    pass");
  });

  it("hält Endlosschleifen an und erklärt Tippfehler", () => {
    expect(fahre(GAERTEN.heim, "while True:\n    links()").ende).toBe("kreis");
    expect(fahre(GAERTEN.heim, "while True:\n    pass").ende).toBe("kreis");
    const f = fahre(GAERTEN.heim, "vor()\nvro()");
    expect([f.ende, f.zeile, f.schritte.length]).toEqual(["fehler", 2, 1]);
    expect(f.meldung).toMatch(/Meinst du vor\(\)/);
  });
});

describe("Der Rover übt in denselben Gärten", () => {
  it("lernt in jedem Testgarten den Weg, meist den kürzesten", () => {
    for (const g of [...TESTGAERTEN.unter, ...TESTGAERTEN.ober]) {
      const w = GAERTEN[g];
      let kurz = 0;
      for (let saat = 1; saat <= 20; saat++) {
        const t = new Training(w, saat);
        while (t.kannSeit === null && t.runden.length < 150) t.runde();
        const weg = t.gelernt();
        expect(t.kann, `${g} ${saat}`).toBe(true);
        expect(weg.some(([x, y]) => "IF".includes(feld(w, x, y)))).toBe(false);
        if (weg.length - 1 === kuerzester(w)) kurz++;
      }
      expect(kurz, g).toBeGreaterThanOrEqual(18);
    }
  });

  it("weiß am Anfang nichts und zählt Punkte wie angesagt", () => {
    const t = new Training(GAERTEN.klein5, 3);
    expect(t.gelernt()).toHaveLength(1);
    for (let i = 0; i < 40; i++) t.runde();
    for (const r of t.runden) expect(r.punkte).toBe((r.ende === "Z" ? 10 : r.ende === "I" ? -10 : 0) - r.schritte);
  });
});
