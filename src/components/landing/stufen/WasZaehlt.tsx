import { useEffect, useMemo, useState } from "react";
import { trainiere, type Ausgang, type Lohn } from "@/lib/rl/mini";
import { Brett } from "./Brett";
import { LOHN_WELT } from "./welten";

type T = (de: string, en: string) => string;

const ruhig = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Klasse 7 bis 10: Punkte vergeben, trainieren, zusehen. Der Rover tut, was sich lohnt, nicht was man meinte. */
export function WasZaehlt({ translate: t }: { translate: T }) {
  const [lohn, setLohn] = useState<Lohn>({ ziel: 10, bonbon: 5, schritt: 0 });
  const [geschafft, setGeschafft] = useState<Set<string>>(new Set());
  const { weg, ausgang } = useMemo(() => trainiere(LOHN_WELT, lohn), [lohn]);
  const [i, setI] = useState(0);
  const [lauf, setLauf] = useState(0);

  useEffect(() => {
    if (ruhig()) {
      setI(weg.length - 1);
      return;
    }
    setI(0);
    let k = 0;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      k++;
      setI(k);
      if (k >= weg.length - 1) window.clearInterval(id);
    }, 260);
    return () => window.clearInterval(id);
  }, [weg, lauf]);

  const fertig = i >= weg.length - 1;
  useEffect(() => {
    if (!fertig) return;
    const neu = ausgang === "beides" ? "beides" : ausgang === "kreis" ? "kreis" : lohn.ziel === 0 && ausgang === "ziel" ? "null" : "";
    const nullZiel = lohn.ziel === 0 && (ausgang === "ziel" || ausgang === "beides");
    if (neu || nullZiel) setGeschafft((g) => new Set([...g, ...(neu ? [neu] : []), ...(nullZiel ? ["null"] : [])]));
  }, [fertig, ausgang, lohn.ziel]);

  const sagt: Record<Ausgang, string> = {
    ziel: t("Er läuft direkt ins Ziel. Das Bonbon ist ihm egal.", "It heads straight for the goal and ignores the sweet."),
    beides: t("Er kommt am Bonbon vorbei und läuft dann ins Ziel.", "It passes the sweet and then goes to the goal."),
    kreis: t("Er pendelt um das Bonbon und kommt nie an. Aus seiner Sicht macht er alles richtig: So gibt es die meisten Punkte.", "It keeps circling the sweet and never arrives. From its point of view that is right: this way it gets the most points."),
    ratlos: t("Nichts bringt Punkte, also hat er nichts gelernt. Er irrt herum.", "Nothing gives points, so it has learned nothing. It just wanders."),
  };
  const nullZiel = lohn.ziel === 0 && lohn.schritt > 0 && (ausgang === "ziel" || ausgang === "beides");

  const regler: { id: keyof Lohn; max: number; name: string; vor: string }[] = [
    { id: "ziel", max: 20, name: t("Im Ziel ankommen", "Reaching the goal"), vor: "+" },
    { id: "bonbon", max: 10, name: t("Jedes Mal auf das Bonbon treten", "Every time it steps on the sweet"), vor: "+" },
    { id: "schritt", max: 4, name: t("Jeder Schritt", "Every step"), vor: "−" },
  ];
  const auftraege = [
    { id: "kreis", text: t("Er soll nie ankommen, obwohl das Ziel Punkte gibt.", "Make it never arrive, although the goal gives points.") },
    { id: "beides", text: t("Er soll das Bonbon mitnehmen und trotzdem ankommen.", "Make it take the sweet and still arrive.") },
    { id: "null", text: t("Das Ziel gibt null Punkte, und er läuft trotzdem hin.", "The goal gives zero points, and it still goes there.") },
  ];

  return (
    <>
      <h3>{t("Du sagst, was zählt", "You decide what counts")}</h3>
      <p className="st-text">
        {t(
          "Der Rover versteht nicht, was du willst. Er kennt nur Punkte. Verteil sie und schau, was er daraus macht.",
          "The rover does not understand what you want. It only knows points. Hand them out and see what it makes of them.",
        )}
      </p>
      <div className="st-zwei">
        <div>
          <Brett
            welt={LOHN_WELT}
            rover={weg[Math.min(i, weg.length - 1)]}
            gleiten={i > 0}
            spur={(x, y) => weg.slice(0, i + 1).some(([a, b]) => a === x && b === y)}
            label={t("Der trainierte Rover läuft über das Feld.", "The trained rover moves across the board.")}
          />
          <p className="st-meldung" role="status">
            {fertig ? (nullZiel ? t("Jeder Schritt tut weh. Er läuft ins Ziel, damit es endlich aufhört.", "Every step hurts. It goes to the goal just to make it stop.") : sagt[ausgang]) : ""}
          </p>
          <button type="button" className="btn btn-ghost" onClick={() => setLauf((l) => l + 1)}>
            {t("Noch einmal ansehen", "Watch again")}
          </button>
        </div>
        <div>
          {regler.map((r) => (
            <label key={r.id} className="st-regler">
              <span>
                {r.name} <b>{lohn[r.id] ? `${r.vor}${lohn[r.id]}` : "0"}</b>
              </span>
              <input type="range" min={0} max={r.max} value={lohn[r.id]} onChange={(e) => setLohn((l) => ({ ...l, [r.id]: Number(e.target.value) }))} />
            </label>
          ))}
          <h4>{t("Schaffst du das?", "Can you do this?")}</h4>
          <ul className="st-auftraege">
            {auftraege.map((a) => (
              <li key={a.id} data-ok={geschafft.has(a.id) ? "" : undefined}>
                <i aria-hidden="true">{geschafft.has(a.id) ? "✓" : ""}</i>
                <span>
                  {a.text}
                  {geschafft.has(a.id) && <span className="sr-only"> {t("geschafft", "done")}</span>}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="st-text">
        <b>{t("Redet darüber:", "Talk about it:")}</b>{" "}
        {t(
          "Eine Video-App bekommt Punkte für jede Minute, die du bleibst. Wo ist da das Bonbon, und was wäre eigentlich das Ziel?",
          "A video app gets points for every minute you stay. Where is the sweet in that, and what would the goal really be?",
        )}
      </p>
    </>
  );
}
