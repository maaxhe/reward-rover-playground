import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { feld, finde, RICHTUNGEN, schritt, schritteImSchnitt } from "@/lib/rl/mini";
import { Brett } from "./Brett";
import { VERDECKT } from "./welten";

const START = finde(VERDECKT, "S");
const ROVER = 100;
const PFEILE = ["M12 20V5M5 11l7-7 7 7", "M4 12h15M13 5l7 7-7 7", "M12 4v15M5 13l7 7 7-7", "M20 12H5M11 5l-7 7 7 7"];

/** Mindestens zwei Drittel der Höhe im Fenster */
function gutZuSehen(el: Element) {
  const { top, bottom, height } = el.getBoundingClientRect();
  return Math.min(bottom, window.innerHeight) - Math.max(top, 0) >= height * 0.66;
}

type T = (de: string, en: string) => string;

/** Klasse 5 und 6: Die Welt ist zugedeckt, du bist der Rover. Danach der Vergleich mit hundert echten Lernläufen. */
export function SelbstRover({ translate: t }: { translate: T }) {
  const [ort, setOrt] = useState<[number, number]>(START);
  const [auf, setAuf] = useState<Set<string>>(() => new Set([START.join()]));
  const [n, setN] = useState(0);
  const [runden, setRunden] = useState<number[]>([]);
  const [da, setDa] = useState(false);
  const [text, setText] = useState("");
  const feldRef = useRef<HTMLDivElement>(null);
  const rover = useMemo(() => schritteImSchnitt(VERDECKT, ROVER, 40), []);

  const gehe = useCallback(
    (r: number) => {
      if (da) return;
      const [nx, ny] = schritt(VERDECKT, ort[0], ort[1], r);
      const zx = ort[0] + RICHTUNGEN[r][0];
      const zy = ort[1] + RICHTUNGEN[r][1];
      const m = n + 1;
      setN(m);
      setAuf((a) => new Set(a).add(`${zx},${zy}`));
      if (nx === ort[0] && ny === ort[1]) {
        setText(t("Rums, da geht es nicht weiter. Merk es dir.", "Bump, no way through. Remember it."));
        return;
      }
      setOrt([nx, ny]);
      if (feld(VERDECKT, nx, ny) === "Z") {
        setDa(true);
        setRunden((l) => [...l, m]);
        setText(t(`Geschafft, mit ${m} Schritten.`, `Done, in ${m} steps.`));
      } else setText("");
    },
    [da, n, ort, t],
  );

  const neu = (alles = false) => {
    setOrt(START);
    setAuf(new Set([START.join()]));
    setN(0);
    setDa(false);
    setText("");
    if (alles) setRunden([]);
    feldRef.current?.focus({ preventScroll: true });
  };

  // Die Pfeiltasten gelten, sobald das Spielfeld gut zu sehen ist, ohne dass man es erst anklickt.
  useEffect(() => {
    const taste = (e: KeyboardEvent) => {
      const r = ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"].indexOf(e.key);
      if (r < 0 || da || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if ((e.target as Element | null)?.closest?.("input, textarea, select, [contenteditable], [role=slider], [role=dialog]") || document.querySelector("[role=dialog]")) return;
      const el = feldRef.current;
      if (!el || (!el.contains(document.activeElement) && !gutZuSehen(el))) return;
      e.preventDefault();
      gehe(r);
    };
    window.addEventListener("keydown", taste);
    return () => window.removeEventListener("keydown", taste);
  }, [gehe, da]);

  const namen = [t("Hoch", "Up"), t("Rechts", "Right"), t("Runter", "Down"), t("Links", "Left")];
  const zeilen = runden.slice(0, 3);
  const max = Math.max(...rover.slice(0, zeilen.length || 1), ...zeilen);

  return (
    <>
      <h3>{t("Jetzt bist du der Rover", "Now you are the rover")}</h3>
      <p className="st-text">
        {t(
          "Irgendwo unter den Fragezeichen liegt das Ziel. Lauf los und merk dir, wo Mauern sind. Nach jeder Runde wird alles wieder zugedeckt.",
          "The goal is hidden somewhere under the question marks. Set off and remember where the walls are. After each run everything is covered again.",
        )}
      </p>
      <div className="st-zwei">
        <div ref={feldRef} tabIndex={0} className="st-spiel" role="group" aria-label={t("Spielfeld, mit den Pfeiltasten steuern", "Board, use the arrow keys")}>
          <Brett
            welt={VERDECKT}
            rover={ort}
            offen={(x, y) => auf.has(`${x},${y}`)}
            label={t(`Rover auf Feld ${ort[0] + 1}, ${ort[1] + 1}`, `Rover on tile ${ort[0] + 1}, ${ort[1] + 1}`)}
            onFeld={(x, y) => {
              const r = RICHTUNGEN.findIndex(([dx, dy]) => ort[0] + dx === x && ort[1] + dy === y);
              if (r >= 0) gehe(r);
            }}
          />
        </div>
        <div>
          <div className="st-lauf">
            <p className="st-zahl">
              <b>{n}</b> {t("Schritte", "steps")}
            </p>
            <div className="st-kreuz">
              {PFEILE.map((d, r) => (
                <button key={d} type="button" data-r={r} aria-label={namen[r]} disabled={da} onClick={() => gehe(r)}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={d} />
                  </svg>
                </button>
              ))}
            </div>
          </div>
          <p className="st-meldung" role="status">
            {text || (runden.length ? t("Weißt du den Weg noch?", "Do you still know the way?") : t("Steuere mit den Pfeiltasten auf der Tastatur oder tipp auf die Pfeile hier.", "Steer with the arrow keys on your keyboard or tap the arrows here."))}
          </p>
          {da && (
            <button type="button" className="btn btn-primary" onClick={() => neu(runden.length >= 3)}>
              {runden.length >= 3 ? t("Von vorn", "Start over") : t(`Runde ${runden.length + 1}`, `Run ${runden.length + 1}`)}
            </button>
          )}
        </div>
      </div>
      {zeilen.length > 0 && (
        <div className="st-vergleich">
          <h4>{t("Du und der Rover", "You and the rover")}</h4>
          <table>
            <thead>
              <tr>
                <th scope="col">{t("Runde", "Run")}</th>
                <th scope="col">{t("Du", "You")}</th>
                <th scope="col">{t("Rover", "Rover")}</th>
              </tr>
            </thead>
            <tbody>
              {zeilen.map((z, i) => (
                <tr key={i}>
                  <th scope="row">{i + 1}</th>
                  {[z, rover[i]].map((v, k) => (
                    <td key={k}>
                      <i style={{ width: `${Math.max(3, (100 * v) / max)}%` }} data-wer={k ? "rover" : "du"} />
                      <span>{v}</span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            {t(
              `Der Rover fängt bei null an. Er weiß nicht einmal, dass man gegen eine Mauer nicht zweimal laufen muss. Dafür übt er, ohne müde zu werden: In Runde 40 braucht er im Schnitt noch ${rover[39]} Schritte. Der kürzeste Weg hat zehn.`,
              `The rover starts from zero. It does not even know that you need not run into the same wall twice. But it practices without getting tired: by run 40 it needs ${rover[39]} steps on average. The shortest way has ten.`,
            )}
          </p>
          <p>
            <b>{t("Redet darüber:", "Talk about it:")}</b>{" "}
            {t("Was wusstest du schon, bevor du losgelaufen bist? Und wer hat dir das beigebracht?", "What did you already know before you set off? And who taught you that?")}
          </p>
          <p className="st-klein">{t("Die Zahlen vom Rover sind der Durchschnitt von 100 Rovern, gerade auf deinem Gerät berechnet.", "The rover's numbers are the average of 100 rovers, just computed on your device.")}</p>
        </div>
      )}
    </>
  );
}
