import { useState } from "react";

export type Stufe = "unter" | "mittel" | "ober";
const KEY = "coxilab-stufe";
const gueltig = (v: string | null | undefined): v is Stufe => v === "unter" || v === "mittel" || v === "ober";

/** coxilab.de gibt die Klasse mit (?stufe=…), sonst gilt die letzte Wahl in diesem Browser. */
function anfang(): Stufe {
  // Im Schülermodus (public/klasse.js) steht die Klasse fest.
  const v = window.coxStufe || new URLSearchParams(window.location.search).get("stufe");
  if (gueltig(v)) return v;
  try {
    const g = localStorage.getItem(KEY);
    if (gueltig(g)) return g;
  } catch {
    // Speicher gesperrt
  }
  return "mittel";
}

export function useStufe() {
  const [stufe, setStufe] = useState<Stufe>(anfang);
  const waehle = (id: Stufe) => {
    setStufe(id);
    try {
      localStorage.setItem(KEY, id);
    } catch {
      // Speicher gesperrt
    }
  };
  return [stufe, waehle] as const;
}
