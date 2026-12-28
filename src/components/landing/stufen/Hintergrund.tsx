import { EN } from "@/lib/sprache";
import type { Stufe } from "@/lib/stufe";
import { REGLER, type Training } from "@/lib/rl/training";

type T = (de: string, en: string) => string;

/** Was im Rover vorgeht: die vier Werte des letzten Feldes, seine Wahl und die Rechnung danach. */
export function Hintergrund({ stufe, training, rasend, t }: { stufe: Stufe; training: Training | undefined; rasend: boolean; t: T }) {
  const s = training?.letzter;
  const zahl = (v: number, n = 1) => {
    const r = v.toFixed(n);
    return (Number(r) === 0 ? (0).toFixed(n) : r).replace("-", "−").replace(".", EN ? "." : ",");
  };
  const richtung = [t("oben", "up"), t("rechts", "right"), t("unten", "down"), t("links", "left")];
  // So, wie er sie bei der Wahl vor sich hatte. Was sich danach ändert, steht im Text.
  const werte = s && training ? training.rover.werte(...s.von).map((v, r) => (r === s.r ? s.alt : v)) : [0, 0, 0, 0];
  const steht = s && s.von[0] === s.nach[0] && s.von[1] === s.nach[1];
  const lohnText = !s
    ? ""
    : s.ende === "Z"
      ? t("Er ist an der Station: 10 Punkte, minus 1 für den Schritt.", "It is at the station: 10 points, minus 1 for the step.")
      : s.ende === "I"
        ? t("Igel oder Blumen: minus 10, und minus 1 für den Schritt.", "Hedgehog or flowers: minus 10, and minus 1 for the step.")
        : steht
          ? t("Da ist eine Hecke. Er bleibt stehen und verliert trotzdem 1 Punkt.", "There is a hedge. It stays where it is and still loses 1 point.")
          : t("Ein Schritt kostet 1 Punkt.", "One step costs 1 point.");

  return (
    <details className="ep-hinter" open>
      <summary>
        <h3>{t("Was passiert im Hintergrund?", "What happens in the background?")}</h3>
      </summary>
      <div className="ep-hinter-zwei">
        <div className="ep-kreuz" role="img" aria-label={richtung.map((r, i) => `${r} ${zahl(werte[i])}`).join(", ")}>
          {werte.map((v, i) => (
            <span key={i} data-r={i} data-wahl={s?.r === i && !rasend ? "" : undefined}>
              {zahl(v)}
            </span>
          ))}
          <i className="rr-rover" />
        </div>
        <div>
          <p>
            {t(
              "Zu jedem Feld merkt sich der Rover vier Zahlen, eine je Richtung: So viele Punkte erwartet er noch, wenn er dort entlangfährt. Am Anfang sind alle null. Mehr als diese Zahlen lernt er nicht.",
              "For every tile the rover remembers four numbers, one per direction: how many points it still expects if it goes that way. At the start they are all zero. These numbers are all it learns.",
            )}
          </p>
          {!s && <p>{t("Drück auf „Ein Schritt“, dann siehst du, wie sich eine davon ändert.", "Press “One step” to see one of them change.")}</p>}
          {s && rasend && <p>{t("Gerade zu schnell zum Mitlesen. Drück Pause und dann „Ein Schritt“.", "Too fast to follow right now. Press pause and then “One step”.")}</p>}
          {s && !rasend && (
            <ol className="ep-gedanken">
              <li>
                <b>{t("Wahl:", "Choice:")}</b>{" "}
                {s.probiert
                  ? t(`Er ist neugierig und würfelt: ${richtung[s.r]}. Das macht er in ${Math.round(REGLER.neugier * 100)} von 100 Schritten.`, `It is curious and rolls the dice: ${richtung[s.r]}. It does that in ${Math.round(REGLER.neugier * 100)} of 100 steps.`)
                  : t(`Er nimmt die Richtung mit der höchsten Zahl: ${richtung[s.r]}. Bei Gleichstand würfelt er.`, `It takes the direction with the highest number: ${richtung[s.r]}. If there is a tie, it rolls the dice.`)}
              </li>
              <li>
                <b>{t("Punkte:", "Points:")}</b> {lohnText}
              </li>
              <li>
                <b>{t("Lernen:", "Learning:")}</b>{" "}
                {stufe === "unter"
                  ? t(
                      `Seine Zahl für „${richtung[s.r]}“ ${zahl(s.alt) === zahl(s.neu) ? `bleibt bei ${zahl(s.neu)}` : `geht von ${zahl(s.alt)} auf ${zahl(s.neu)}`}.`,
                      `Its number for “${richtung[s.r]}” ${zahl(s.alt) === zahl(s.neu) ? `stays at ${zahl(s.neu)}` : `goes from ${zahl(s.alt)} to ${zahl(s.neu)}`}.`,
                    )
                  : t(
                      `Er rechnet die Punkte und das Beste zusammen, was auf dem neuen Feld noch kommt (${zahl(s.zukunft)}). Seine Zahl für „${richtung[s.r]}“ rückt ein Stück dorthin, von ${zahl(s.alt)} auf ${zahl(s.neu)}.`,
                      `It adds up the points and the best that is still to come on the new tile (${zahl(s.zukunft)}). Its number for “${richtung[s.r]}” moves some of the way there, from ${zahl(s.alt)} to ${zahl(s.neu)}.`,
                    )}
              </li>
            </ol>
          )}
          {s && !rasend && stufe === "ober" && (
            <div className="ep-formel">
              <p>{t("neu = alt + Lernrate · (Punkte + Weitsicht · bester nächster Wert − alt)", "new = old + learning rate · (points + foresight · best next value − old)")}</p>
              <p>
                {zahl(s.neu, 2)} = {zahl(s.alt, 2)} + {zahl(REGLER.lernrate, 1)} · ({zahl(s.lohn, 0)} + {zahl(REGLER.weitsicht, 2)} · {s.zukunft < 0 ? `(${zahl(s.zukunft, 2)})` : zahl(s.zukunft, 2)} − {s.alt < 0 ? `(${zahl(s.alt, 2)})` : zahl(s.alt, 2)})
              </p>
            </div>
          )}
        </div>
      </div>
    </details>
  );
}
