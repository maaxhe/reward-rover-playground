import { useState } from "react";
import { SelbstRover } from "./SelbstRover";
import { WasZaehlt } from "./WasZaehlt";
import { Versuchsreihe } from "./Versuchsreihe";
import "./Stufen.css";

type Stufe = "unter" | "mittel" | "ober";
type T = (de: string, en: string) => string;
const KEY = "coxilab-stufe";
const gueltig = (v: string | null): v is Stufe => v === "unter" || v === "mittel" || v === "ober";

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

export function Stufen({ translate }: { translate: T }) {
  const [stufe, setStufe] = useState<Stufe>(anfang);
  const wahl: [Stufe, string][] = [
    ["unter", translate("5 und 6", "Years 5 and 6")],
    ["mittel", translate("7 bis 10", "Years 7 to 10")],
    ["ober", translate("Oberstufe", "Sixth form")],
  ];
  return (
    <section className="section stufen-feld" aria-labelledby="stufen-titel">
      <div className="st-kopf">
        <h2 id="stufen-titel">{translate("Probier es aus", "Try it out")}</h2>
        <div className="st-schalter" role="group" aria-label={translate("Für welche Klasse?", "Which year?")}>
          {wahl.map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={stufe === id}
              onClick={() => {
                setStufe(id);
                try {
                  localStorage.setItem(KEY, id);
                } catch {
                  // Speicher gesperrt
                }
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {stufe === "unter" ? <SelbstRover translate={translate} /> : stufe === "ober" ? <Versuchsreihe translate={translate} /> : <WasZaehlt translate={translate} />}
    </section>
  );
}
