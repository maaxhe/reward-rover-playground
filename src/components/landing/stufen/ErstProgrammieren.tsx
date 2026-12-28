import { useEffect, useRef, useState } from "react";
import { AUFGABEN, TESTGAERTEN } from "@/lib/rl/aufgaben";
import type { Garten } from "@/lib/rl/maehen";
import { liesStand, merkeStand, type MaehStand } from "@/lib/rl/maehStand";
import type { Stufe } from "@/lib/stufe";
import maehwin from "@/assets/schnitt/maehwin.svg";
import { Programmieren } from "./Programmieren";
import { RoverTraining } from "./RoverTraining";
import "./ErstProgrammieren.css";

type T = (de: string, en: string) => string;

/** Vor dem lernenden Rover: selbst Regeln schreiben und erleben, wo sie aufhören. Zwischen beiden Seiten kann man jederzeit wechseln, jede behält ihren Stand. */
export function ErstProgrammieren({ stufe, translate: t }: { stufe: Stufe; translate: T }) {
  // Links und QR-Codes für Klassen führen weiter direkt zum Versuch der Stufe, hier steht dann nur der Knopf. Mit #maehwin ist es offen.
  const [offen, setOffen] = useState(() => !window.coxStufe || window.location.hash === "#maehwin");
  const [seite, setSeite] = useState<"maehwin" | "rover">("maehwin");
  const [staende, setStaende] = useState<Partial<Record<Stufe, MaehStand>>>({});
  const [garten, setGarten] = useState<Garten>("heim");
  const wurzel = useRef<HTMLElement>(null);

  // Der Link in der Liste oben klappt den Teil auf.
  useEffect(() => {
    const auf = () => window.location.hash === "#maehwin" && setOffen(true);
    if (window.location.hash === "#maehwin") wurzel.current?.scrollIntoView();
    window.addEventListener("hashchange", auf);
    return () => window.removeEventListener("hashchange", auf);
  }, []);

  if (!offen)
    return (
      <section ref={wurzel} id="maehwin" className="section ep ep-zu" aria-labelledby="ep-titel">
        <img src={maehwin} alt="" width={88} height={88} />
        <div>
          <h2 id="ep-titel">{t("Erst selbst programmieren?", "Program it yourself first?")}</h2>
          <p>{t("Bring den Mähroboter Mähwin mit einem eigenen Programm nach Hause.", "Bring Mähwin the robot mower home with your own program.")}</p>
        </div>
        <button type="button" className="btn btn-ghost" onClick={() => setOffen(true)}>
          {t("Mähwin programmieren", "Program Mähwin")}
        </button>
      </section>
    );

  const stand = staende[stufe] ?? liesStand(stufe);
  const setStand = (neu: MaehStand) => {
    merkeStand(stufe, neu);
    setStaende((s) => ({ ...s, [stufe]: neu }));
  };
  const aufgaben = AUFGABEN[stufe];
  const aufgabe = aufgaben[Math.min(stand.aufgabe, aufgaben.length - 1)];
  const wechsle = (s: "maehwin" | "rover") => {
    setSeite(s);
    // Am Handy sitzt der Schalter über dem Garten. Nach einem Wechsel weiter unten soll er wieder zu sehen sein.
    requestAnimationFrame(() => {
      const oben = wurzel.current?.getBoundingClientRect().top ?? 0;
      if (oben < -60) wurzel.current?.scrollIntoView({ block: "start" });
    });
  };

  return (
    <section ref={wurzel} id="maehwin" className="section ep" aria-labelledby="ep-titel">
      <div className="ep-kopf">
        <h2 id="ep-titel">{seite === "rover" ? t("Jetzt lernt der Rover", "Now the rover learns") : t("Erst programmierst du selbst", "First you write the program")}</h2>
        <a href="#stufen-titel">{t("Überspringen", "Skip")}</a>
      </div>
      <div className="st-schalter ep-seiten" role="group" aria-label={t("Programmieren oder üben lassen", "Program it or let it practice")}>
        <button type="button" aria-pressed={seite === "maehwin"} onClick={() => wechsle("maehwin")}>
          {t("Mähwin programmieren", "Program Mähwin")}
        </button>
        <button type="button" aria-pressed={seite === "rover"} onClick={() => wechsle("rover")}>
          {t("Rover üben lassen", "Let the rover practice")}
        </button>
      </div>

      {/* Beide Seiten bleiben stehen, eine ist nur ausgeblendet. So geht beim Wechseln nichts verloren. */}
      <div hidden={seite !== "maehwin"}>
        <Programmieren key={stufe} aufgaben={aufgaben} stand={stand} setStand={setStand} sichtbar={seite === "maehwin"} beiGarten={setGarten} zumRover={() => wechsle("rover")} translate={t} />
      </div>
      <div hidden={seite !== "rover"}>
        <RoverTraining
          key={stufe}
          stufe={stufe}
          gaerten={[...new Set([...(aufgabe.test ? [] : aufgabe.gaerten), ...TESTGAERTEN[stufe]])]}
          von={garten}
          programmTest={stand.ergebnisse.test}
          sichtbar={seite === "rover"}
          zuMaehwin={() => wechsle("maehwin")}
          translate={t}
        />
      </div>

      <p className="ep-mehr" data-lehrkraft="">
        {t("Lust auf mehr? Beim großen Mähwin warten viel mehr Aufgaben, von Blöcken bis Python.", "Want more? The full Mähwin has many more tasks, from blocks to Python.")}{" "}
        <a className="btn btn-ghost" href={`https://coxilab.de/maehwin/?stufe=${stufe}#spielen`}>
          {t("Zu Mähwin auf coxilab.de", "To Mähwin on coxilab.de")}
        </a>
      </p>
    </section>
  );
}
