import { SelbstRover } from "./SelbstRover";
import { WasZaehlt } from "./WasZaehlt";
import { Versuchsreihe } from "./Versuchsreihe";
import type { Stufe } from "@/lib/stufe";
import "./Stufen.css";

/** Der Versuch zur Klasse, die oben auf der Seite gewählt ist (Angebot.tsx). */
export function Stufen({ stufe, translate }: { stufe: Stufe; translate: (de: string, en: string) => string }) {
  return (
    <section className="section stufen-feld" aria-labelledby="stufen-titel">
      <h2 id="stufen-titel">{translate("Probier es aus", "Try it out")}</h2>
      {stufe === "unter" ? <SelbstRover translate={translate} /> : stufe === "ober" ? <Versuchsreihe translate={translate} /> : <WasZaehlt translate={translate} />}
    </section>
  );
}
