import { useMemo, useState } from "react";
import { GROSS, KLEIN, RUNDEN, versuchsreihe, type Neugier } from "@/lib/rl/mini";
import { Brett } from "./Brett";
import { LABOR } from "./welten";

type T = (de: string, en: string) => string;

const ARTEN: { id: string; wert: Neugier; strich?: string }[] = [
  { id: "a", wert: 0, strich: "2 6" },
  { id: "b", wert: 0.1, strich: "9 6" },
  { id: "c", wert: 0.6 },
  { id: "d", wert: 1, strich: "14 5 2 5" },
  { id: "e", wert: "sinkend" },
];
const B = 640;
const H = 300;
const L = 44;
const U = 34;
/** Fenster von 15 Runden, damit man in den Kurven etwas erkennt */
const FENSTER = 15;
const px = (k: number) => L + (k / (RUNDEN - 1)) * (B - L - 8);
const py = (v: number) => H - U - (v / GROSS) * (H - U - 14);

/** Oberstufe: ein kleines Experiment zu Erkunden und Ausnutzen, mit einem oder zweihundert Rovern je Einstellung. */
export function Versuchsreihe({ translate: t }: { translate: T }) {
  const [an, setAn] = useState<string[]>(["b"]);
  const [viele, setViele] = useState(false);
  const [start, setStart] = useState(1);

  const kurven = useMemo(
    () =>
      ARTEN.filter((a) => an.includes(a.id)).map((a) => {
        const roh = versuchsreihe(LABOR, a.wert, viele ? 200 : 1, start);
        const glatt = roh.map((_, k) => {
          const teil = roh.slice(Math.max(0, k - FENSTER + 1), k + 1);
          return teil.reduce((s, v) => s + v, 0) / teil.length;
        });
        return { ...a, glatt, ende: roh.slice(-50).reduce((s, v) => s + v, 0) / 50 };
      }),
    [an, viele, start],
  );
  const zahl = (v: number) => v.toLocaleString(t("de", "en"), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const name = (w: Neugier) => (w === "sinkend" ? t("Erst viel, dann wenig", "First a lot, then little") : `${Math.round(w * 100)} %`);

  return (
    <>
      <h3>{t("Wie neugierig soll er sein?", "How curious should it be?")}</h3>
      <p className="st-text">
        {t(
          `Ein kleiner Schatz mit ${KLEIN} Punkten liegt gleich nebenan, ein großer mit ${GROSS} weiter weg. Neugier heißt: So oft läuft der Rover zufällig irgendwohin, statt zu tun, was er schon kennt. Überleg dir erst, welche Einstellung gewinnt, und schalte sie dann dazu.`,
          `A small treasure worth ${KLEIN} points is right next door, a big one worth ${GROSS} is further away. Curiosity means: how often the rover moves at random instead of doing what it already knows. First decide which setting will win, then switch it on.`,
        )}
      </p>
      <div className="st-zwei st-labor">
        <div>
          <Brett welt={LABOR} rover={[0, 2]} schatz label={t("Start unten links, kleiner Schatz zwei Felder daneben, großer Schatz oben rechts.", "Start bottom left, small treasure two tiles away, big treasure top right.")} />
          <h4>{t("Neugier", "Curiosity")}</h4>
          <div className="st-chips" role="group" aria-label={t("Neugier", "Curiosity")}>
            {ARTEN.map((a) => (
              <button key={a.id} type="button" data-art={a.id} aria-pressed={an.includes(a.id)} onClick={() => setAn((l) => (l.includes(a.id) ? l.filter((x) => x !== a.id) : [...l, a.id]))}>
                <svg viewBox="0 0 26 8" aria-hidden="true">
                  <path d="M1 4h24" strokeDasharray={a.strich} />
                </svg>
                {name(a.wert)}
              </button>
            ))}
          </div>
        </div>
        <div>
          <svg viewBox={`0 0 ${B} ${H}`} className="st-kurve" role="img" aria-label={t("Punkte je Runde", "Points per run") + ": " + kurven.map((k) => `${name(k.wert)} ${zahl(k.ende)}`).join(", ")}>
            {[0, KLEIN, GROSS].map((v) => (
              <g key={v}>
                <path d={`M${L} ${py(v)}H${B - 8}`} className="raster" />
                <text x={L - 8} y={py(v) + 5} textAnchor="end">
                  {v}
                </text>
              </g>
            ))}
            <text x={L} y={H - 8}>
              {t("Runde 1", "Run 1")}
            </text>
            <text x={B - 8} y={H - 8} textAnchor="end">
              {RUNDEN}
            </text>
            {kurven.map((k) => (
              <path key={k.id} data-art={k.id} className="linie" strokeDasharray={k.strich} d={"M" + k.glatt.map((v, i) => `${px(i).toFixed(1)} ${py(v).toFixed(1)}`).join("L")} />
            ))}
          </svg>
          <p className="st-klein">{t("Punkte je Runde, geglättet über 15 Runden", "Points per run, smoothed over 15 runs")}</p>
          <dl className="st-werte" aria-live="polite">
            {kurven.map((k) => (
              <div key={k.id} data-art={k.id}>
                <dt>{name(k.wert)}</dt>
                <dd>{zahl(k.ende)}</dd>
              </div>
            ))}
          </dl>
          <p className="st-klein">{t("Durchschnitt der letzten 50 Runden", "Average of the last 50 runs")}</p>
          <div className="st-knoepfe">
            <div className="st-schalter" role="group" aria-label={t("Wie viele Rover?", "How many rovers?")}>
              <button type="button" aria-pressed={!viele} onClick={() => setViele(false)}>
                {t("1 Rover", "1 rover")}
              </button>
              <button type="button" aria-pressed={viele} onClick={() => setViele(true)}>
                {t("200 Rover", "200 rovers")}
              </button>
            </div>
            <button type="button" className="btn btn-ghost" onClick={() => setStart((s) => s + 1)}>
              {t("Versuch wiederholen", "Repeat the experiment")}
            </button>
          </div>
        </div>
      </div>
      <p className="st-text">
        <b>{t("Redet darüber:", "Talk about it:")}</b>{" "}
        {t(
          "Wiederhol den Versuch ein paarmal mit einem Rover und dann mit 200. Welchem Ergebnis würdest du trauen? Und wo in deinem Leben bist du beim kleinen Schatz geblieben, weil du ihn schon kanntest?",
          "Repeat the experiment a few times with one rover and then with 200. Which result would you trust? And where in your own life did you stay with the small treasure because you already knew it?",
        )}
      </p>
    </>
  );
}
