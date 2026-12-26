import { describe, expect, it } from "vitest";
import { schritteImSchnitt, trainiere, versuchsreihe } from "./mini";
import { LABOR, LOHN_WELT, VERDECKT } from "@/components/landing/stufen/welten";

const ende = (v: number[]) => v.slice(-50).reduce((a, b) => a + b, 0) / 50;

describe("Einstiege je Stufe", () => {
  it("5/6: Der Rover braucht am Anfang viel länger als am Ende, aber nie weniger als zehn Schritte", () => {
    const s = schritteImSchnitt(VERDECKT, 100, 40);
    expect(s[0]).toBeGreaterThan(100);
    expect(s[39]).toBeLessThan(20);
    expect(s[39]).toBeGreaterThanOrEqual(10);
  });
  it("7 bis 10: Alle drei Aufträge sind lösbar, und ohne Punkte lernt er nichts", () => {
    expect(trainiere(LOHN_WELT, { ziel: 10, bonbon: 5, schritt: 0 }).ausgang).toBe("kreis");
    expect(trainiere(LOHN_WELT, { ziel: 20, bonbon: 3, schritt: 0 }).ausgang).toBe("beides");
    expect(["ziel", "beides"]).toContain(trainiere(LOHN_WELT, { ziel: 0, bonbon: 0, schritt: 1 }).ausgang);
    expect(trainiere(LOHN_WELT, { ziel: 0, bonbon: 0, schritt: 0 }).ausgang).toBe("ratlos");
  });
  it("Oberstufe: Ohne Neugier bleibt es beim kleinen Schatz, erst viel und dann wenig gewinnt", () => {
    const [null_, halb, voll, sinkend] = ([0, 0.6, 1, "sinkend"] as const).map((n) => ende(versuchsreihe(LABOR, n, 200, 1)));
    expect(null_).toBeLessThan(3.3);
    expect(halb).toBeGreaterThan(voll);
    expect(sinkend).toBeGreaterThan(9);
  });
});
