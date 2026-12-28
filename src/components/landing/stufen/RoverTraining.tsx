import { useEffect, useReducer, useRef, useState } from "react";
import { GAERTEN, start, type Garten as GartenName } from "@/lib/rl/maehen";
import { neuesTraining, trainingIn } from "@/lib/rl/maehStand";
import { feld } from "@/lib/rl/mini";
import type { Runde } from "@/lib/rl/training";
import type { Stufe } from "@/lib/stufe";
import { Garten, GartenBild } from "./Garten";
import { Hintergrund } from "./Hintergrund";
import { Marke } from "./Zeichen";

type T = (de: string, en: string) => string;
type Tempo = "langsam" | "schnell" | "rasend";

/** Zeit je Schritt, bei „rasend“ je Runde */
const MS: Record<Tempo, number> = { langsam: 520, schnell: 55, rasend: 130 };
/** So viele Runden zeigt das Diagramm. */
const BALKEN = 60;
/** Lernt er so lange weiter, ohne den kürzesten Weg zu finden, hält er an und sagt es. */
const PAUSE_NACH = 150;
/** Er kennt den Weg sicher. Nach langem Üben zählt auch ein Umweg. */
const kann = (g: GartenName) => {
  const tr = trainingIn(g);
  return !!tr && tr.kann && (tr.kannSeit !== null || tr.runden.length >= PAUSE_NACH);
};
const mitte = (weg: [number, number][]) => weg.map(([x, y]) => `${x * 60 + 30},${y * 60 + 30}`).join(" ");

interface Props {
  stufe: Stufe;
  gaerten: GartenName[];
  /** Garten, in dem Mähwin zuletzt stand */
  von: GartenName;
  /** Wo das eigene Programm im Test angekommen ist */
  programmTest?: Partial<Record<GartenName, boolean>>;
  sichtbar: boolean;
  zuMaehwin: () => void;
  translate: T;
}

/** Der Rover übt vor den Augen: Schritt für Schritt, mit seinen Wegen, seinen Werten und der Rechnung dahinter. */
export function RoverTraining({ stufe, gaerten, von, programmTest, sichtbar, zuMaehwin, translate: t }: Props) {
  const [garten, setGarten] = useState<GartenName>(von);
  const g = gaerten.includes(garten) ? garten : gaerten[0];
  const [laeuft, setLaeuft] = useState(false);
  const [tempo, setTempo] = useState<Tempo>("langsam");
  /** Runde, deren Ende gerade zu sehen ist */
  const [ende, setEnde] = useState<Runde | null>(null);
  /** Vorführung ohne Neugier: gelernter Weg und wie weit er schon ist */
  const [vorfuehrung, setVorfuehrung] = useState<{ weg: [number, number][]; i: number } | null>(null);
  const [alle, setAlle] = useState(false);
  const [meldung, setMeldung] = useState("");
  const [, zeichne] = useReducer((n: number) => n + 1, 0);
  const uhr = useRef<ReturnType<typeof setTimeout>>();
  const training = trainingIn(g);
  const runden = training?.runden ?? [];
  const w = GAERTEN[g];

  // Man kommt aus einem Garten von Mähwin herüber: Dann übt der Rover genau dort. Läuft er schon irgendwo, bleibt er da.
  useEffect(() => {
    if (sichtbar && gaerten.includes(von) && !gaerten.some((x) => trainingIn(x)?.runden.length)) setGarten(von);
    if (!sichtbar) {
      setLaeuft(false);
      setAlle(false);
      setVorfuehrung(null);
    }
    // Nur beim Wechseln, nicht wenn sich darin etwas ändert.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sichtbar]);

  /** Ein Bild weiter: ein Schritt, bei „rasend“ eine ganze Runde. Liefert die Pause bis zum nächsten. */
  const weiter = (ganz: boolean): number => {
    const tr = trainingIn(g) ?? neuesTraining(g);
    if (ende && !ganz) {
      setEnde(null);
      return MS[tempo];
    }
    const wusste = tr.kannSeit !== null;
    const r = ganz ? tr.runde() : tr.schritt();
    setEnde(r);
    zeichne();
    if (r && !wusste && tr.kannSeit !== null) {
      setLaeuft(false);
      setMeldung("kann");
    } else if (r && !wusste && tr.runden.length % PAUSE_NACH === 0) {
      setLaeuft(false);
      setMeldung("lange");
    }
    return r && !ganz ? Math.max(MS[tempo], 420) : MS[tempo];
  };
  const naechstes = useRef(weiter);
  naechstes.current = weiter;

  useEffect(() => {
    if (!laeuft) return;
    let aus = false;
    const tick = () => {
      if (aus) return;
      const pause = naechstes.current(tempo === "rasend");
      if (!aus) uhr.current = setTimeout(tick, pause);
    };
    uhr.current = setTimeout(tick, 60);
    return () => {
      aus = true;
      clearTimeout(uhr.current);
    };
  }, [laeuft, tempo, g]);

  useEffect(() => {
    if (!vorfuehrung || vorfuehrung.i >= vorfuehrung.weg.length - 1) return;
    const id = setTimeout(() => setVorfuehrung((v) => v && { ...v, i: v.i + 1 }), 260);
    return () => clearTimeout(id);
  }, [vorfuehrung]);

  // Die übrigen Gärten nacheinander, jede Runde ein Bild.
  const einBild = () => {
    const offen = gaerten.find((x) => !kann(x));
    if (!offen) {
      setAlle(false);
      setMeldung("alle");
      return;
    }
    setGarten(offen);
    setEnde((trainingIn(offen) ?? neuesTraining(offen)).runde());
    zeichne();
  };
  const bild = useRef(einBild);
  bild.current = einBild;
  useEffect(() => {
    if (!alle) return;
    const id = setInterval(() => bild.current(), 45);
    return () => clearInterval(id);
  }, [alle]);

  const ruhe = () => {
    setLaeuft(false);
    setAlle(false);
    setVorfuehrung(null);
    setMeldung("");
  };
  const waehle = (x: GartenName) => {
    ruhe();
    setEnde(null);
    setGarten(x);
  };
  const zeigeKoennen = () => {
    ruhe();
    setEnde(null);
    setVorfuehrung({ weg: training?.gelernt() ?? [], i: 0 });
  };
  const vonNull = () => {
    ruhe();
    setEnde(null);
    neuesTraining(g);
    zeichne();
  };

  const weg = vorfuehrung ? vorfuehrung.weg.slice(0, vorfuehrung.i + 1) : (ende?.weg ?? training?.weg ?? []);
  const [x, y] = weg[weg.length - 1] ?? [start(w).x, start(w).y];
  const wach = feld(w, x, y) === "I";
  // Der Igel wacht auf, bevor der Rover auf ihm steht.
  const [rx, ry] = "IF".includes(feld(w, x, y)) ? weg[weg.length - 2] : [x, y];
  const nr = runden.length + (ende || vorfuehrung ? 0 : 1);
  const schritte = Math.max(0, weg.length - 1);
  const punkte = ende?.punkte ?? training?.punkte ?? 0;
  const vorher = ende ? runden[runden.length - 2] : runden[runden.length - 1];
  const vorgefuehrt = vorfuehrung && vorfuehrung.i >= vorfuehrung.weg.length - 1;

  const text = (): string => {
    if (alle) return t("Er übt der Reihe nach in jedem Garten, jedes Bild ist eine ganze Runde.", "It practices in one garden after the other, every frame is a whole round.");
    if (vorfuehrung) {
      if (!vorgefuehrt) return t("Jetzt ohne Neugier: Er nimmt überall den Pfeil.", "Now without curiosity: it follows the arrow everywhere.");
      if (training?.kann)
        return schritte === training.kurz
          ? t(`Angekommen, in ${schritte} Schritten. Kürzer geht es nicht.`, `It arrived in ${schritte} steps. There is no shorter way.`)
          : t(`Angekommen, in ${schritte} Schritten. Es ginge in ${training.kurz}, aber diesen Weg kennt er schon und probiert selten einen anderen.`, `It arrived in ${schritte} steps. ${training.kurz} would do, but it knows this way and rarely tries another.`);
      return runden.length
        ? t("Hier weiß er noch nicht weiter. Er braucht mehr Übung.", "It does not know how to go on from here. It needs more practice.")
        : t("Er weiß noch gar nichts. Lass ihn erst üben.", "It knows nothing yet. Let it practice first.");
    }
    if (meldung === "kann" && training)
      return t(
        `Ab Runde ${training.kannSeit} kennt er den kürzesten Weg, ${training.kurz} Schritte. In Runde 1 waren es ${runden[0].schritte}${runden[0].ende === "Z" ? "" : ", ohne anzukommen"}.`,
        `From round ${training.kannSeit} on it knows the shortest way, ${training.kurz} steps. In round 1 it took ${runden[0].schritte}${runden[0].ende === "Z" ? "" : " without arriving"}.`,
      );
    if (meldung === "lange") return t(`${runden.length} Runden, und er kennt noch nicht den kürzesten Weg. Lass ihn weiter üben oder fang von null an.`, `${runden.length} rounds, and it still does not know the shortest way. Let it practice on or start from zero.`);
    if (meldung === "alle") return "";
    if (ende)
      return ende.ende === "Z"
        ? t(`Runde ${nr}: an der Station, nach ${ende.schritte} Schritten.`, `Round ${nr}: at the station after ${ende.schritte} steps.`)
        : ende.ende === "I"
          ? wach
            ? t(`Runde ${nr}: Igel geweckt, 10 Punkte weg.`, `Round ${nr}: woke the hedgehog, 10 points gone.`)
            : t(`Runde ${nr}: durch die Blumen gefahren, 10 Punkte weg.`, `Round ${nr}: drove through the flowers, 10 points gone.`)
          : t(`Runde ${nr}: nach ${ende.schritte} Schritten abgebrochen. Nächster Versuch.`, `Round ${nr}: stopped after ${ende.schritte} steps. Next try.`);
    if (!runden.length && !schritte) return t("Er weiß noch gar nichts. Schau ihm bei den ersten Schritten zu und dreh dann das Tempo hoch.", "It knows nothing yet. Watch its first steps, then turn up the speed.");
    if (nr === 1) return t("Runde 1: Er kennt weder Weg noch Hecken und fährt einfach herum.", "Round 1: it knows neither the way nor the hedges and just drives around.");
    return t(`Runde ${nr}: Er übt.`, `Round ${nr}: it is practicing.`);
  };

  const pfeile = [];
  if (training)
    for (const [zy, zeile] of w.karte.entries())
      for (const [zx, f] of [...zeile].entries()) {
        if ("#ZIF".includes(f)) continue;
        const werte = training.rover.werte(zx, zy);
        if (werte.every((v) => v === 0)) continue;
        const best = Math.max(...werte);
        pfeile.push(<path key={`${zx},${zy}`} d="M0 13V-9M-8 -2L0 -12L8 -2" transform={`translate(${zx * 60 + 30} ${zy * 60 + 30}) rotate(${werte.indexOf(best) * 90})`} opacity={0.3 + 0.7 * Math.max(0, Math.min(1, (best + 6) / 14))} />);
      }

  const rover = gaerten.filter(kann);
  const test = gaerten.slice(-8);
  const eigene = programmTest ? test.filter((x) => programmTest[x]).length : null;
  const summe = rover.reduce((n, x) => n + trainingIn(x)!.runden.length, 0);
  const geweckt = gaerten.reduce((n, x) => n + (trainingIn(x)?.igel ?? 0), 0);
  const tempi: [Tempo, string][] = [
    ["langsam", t("Langsam", "Slow")],
    ["schnell", t("Schnell", "Fast")],
    ["rasend", t("Rasend", "Super fast")],
  ];

  return (
    <>
      <p className="st-text">
        {t(
          "Der Rover bekommt kein Programm, nur Punkte: 10 für die Ladestation, minus 1 für jeden Schritt, minus 10 für Igel und Blumen. Nach jeder Runde fängt er wieder am Start an und merkt sich, was sich gelohnt hat.",
          "The rover gets no program, only points: 10 for the charging station, minus 1 for every step, minus 10 for hedgehogs and flowers. After every round it starts again and remembers what paid off.",
        )}
      </p>
      <div className="ep-zwei">
        <div className="ep-links">
          <Garten
            name={g}
            lage={{ x: rx, y: ry, r: 1 }}
            wer="rover"
            tempo={vorfuehrung ? 230 : schritte && !ende && tempo === "langsam" ? 300 : ende && tempo !== "rasend" ? 60 : 0}
            wach={wach}
            label={t(`Garten von oben. Der Rover steht in Spalte ${rx + 1}, Reihe ${ry + 1}.`, `Garden from above. The rover is in column ${rx + 1}, row ${ry + 1}.`)}
          >
            <g className="ep-pfeile">{pfeile}</g>
            {!vorfuehrung && vorher && <polyline className="ep-weg-alt" points={mitte(vorher.weg)} />}
            <polyline className="ep-weg-neu" points={mitte(weg)} />
          </Garten>
          <ul className="ep-legende">
            <li>
              <svg viewBox="0 0 34 14" aria-hidden="true">
                <path className="neu" d="M2 7H32" />
              </svg>
              {t("diese Runde", "this round")}
            </li>
            <li>
              <svg viewBox="0 0 34 14" aria-hidden="true">
                <path className="alt" d="M2 7H32" />
              </svg>
              {t("Runde davor", "round before")}
            </li>
            <li>
              <svg viewBox="0 0 22 22" aria-hidden="true">
                <path className="pfeil" d="M3 11H18M12 5L19 11L12 17" />
              </svg>
              {t("sein Rat für dieses Feld", "its advice for this tile")}
            </li>
          </ul>
        </div>

        <div className="ep-rechts">
          <div className="ep-steuer">
            <div className="st-knoepfe">
              <button
                type="button"
                className="btn btn-primary"
                disabled={alle}
                onClick={() => {
                  const an = !laeuft;
                  ruhe();
                  setLaeuft(an);
                }}
              >
                {laeuft ? t("Pause", "Pause") : runden.length || schritte ? t("Weiter üben", "Keep practicing") : t("Üben lassen", "Let it practice")}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                disabled={alle}
                onClick={() => {
                  ruhe();
                  weiter(false);
                }}
              >
                {t("Ein Schritt", "One step")}
              </button>
            </div>
            <div className="st-schalter" role="group" aria-label={t("Tempo", "Speed")}>
              {tempi.map(([id, wort]) => (
                <button key={id} type="button" aria-pressed={tempo === id} onClick={() => setTempo(id)}>
                  {wort}
                </button>
              ))}
            </div>
          </div>

          <dl className="ep-zahlen">
            <div>
              <dt>{t("Runde", "Round")}</dt>
              <dd>{vorfuehrung ? t("Probe", "Demo") : nr}</dd>
            </div>
            <div>
              <dt>{t("Schritte", "Steps")}</dt>
              <dd>{schritte}</dd>
            </div>
            <div>
              <dt>{t("Punkte", "Points")}</dt>
              <dd>{vorfuehrung ? "" : String(punkte).replace("-", "−")}</dd>
            </div>
          </dl>
          {/* Beim Üben wechselt der Satz ständig, vorgelesen wird er deshalb nur in Ruhe. */}
          <p className="ep-meldung" role="status" aria-live={laeuft || alle ? "off" : "polite"}>
            {text()}
          </p>

          <Verlauf runden={runden} max={training?.max ?? 1} t={t} />

          <div className="st-knoepfe">
            <button type="button" className={`btn ${meldung === "kann" ? "btn-primary" : "btn-ghost"}`} disabled={alle || laeuft} onClick={zeigeKoennen}>
              {t("Zeig, was er kann", "Show what it can do")}
            </button>
            {(runden.length > 0 || schritte > 0) && (
              <button type="button" className="btn btn-ghost" disabled={alle || laeuft} onClick={vonNull}>
                {t("Von null", "From zero")}
              </button>
            )}
          </div>
        </div>
      </div>

      {!alle && <Hintergrund stufe={stufe} training={training} rasend={laeuft && tempo === "rasend"} t={t} />}

      <div className="ep-vergleich">
        <h3>{t("Du und der Rover in denselben Gärten", "You and the rover in the same gardens")}</h3>
        <ul className="ep-acht ep-acht-breit">
          {gaerten.map((x, i) => {
            const tr = trainingIn(x);
            return (
              <li key={x}>
                <button type="button" aria-pressed={x === g} aria-label={t(`Garten ${i + 1}: den Rover hier üben lassen`, `Garden ${i + 1}: let the rover practice here`)} disabled={alle} onClick={() => waehle(x)}>
                  <GartenBild name={x} />
                </button>
                <p>
                  {test.includes(x) && programmTest?.[x] !== undefined && (
                    <span>
                      {t("Du", "You")} <Marke ok={!!programmTest[x]} wort={programmTest[x] ? t("kommt an", "arrives") : t("klappt nicht", "does not work")} />
                    </span>
                  )}
                  {tr && tr.runden.length > 0 && (
                    <span>
                      Rover {kann(x) ? <Marke ok wort={t("kennt den Weg", "knows the way")} /> : tr.runden.length === 1 ? t("1 Runde", "1 round") : t(`${tr.runden.length} Runden`, `${tr.runden.length} rounds`)}
                    </span>
                  )}
                </p>
              </li>
            );
          })}
        </ul>
        <div className="st-knoepfe">
          <button
            type="button"
            className="btn btn-ghost"
            disabled={!alle && rover.length === gaerten.length}
            onClick={() => {
              const an = !alle;
              ruhe();
              setAlle(an);
            }}
          >
            {alle ? t("Anhalten", "Stop") : t("In allen Gärten üben lassen", "Let it practice in all gardens")}
          </button>
          <button type="button" className="btn btn-ghost" onClick={zuMaehwin}>
            {t("Zurück zu deinem Programm", "Back to your program")}
          </button>
        </div>
        {rover.length > 1 && !alle && !laeuft && (
          <div className="ep-merke">
            <p>
              <b>
                {eigene === null
                  ? t(`Der Rover kennt den Weg in ${rover.length} von ${gaerten.length} Gärten.`, `The rover knows the way in ${rover.length} of ${gaerten.length} gardens.`)
                  : t(`Dein Programm kommt in ${eigene} von 8 Gärten an, der Rover kennt den Weg in ${rover.filter((x) => test.includes(x)).length}.`, `Your program arrives in ${eigene} of 8 gardens, the rover knows the way in ${rover.filter((x) => test.includes(x)).length}.`)}
              </b>{" "}
              {t(`Dafür hat er ${summe} Runden gebraucht`, `It took ${summe} rounds`)}
              {geweckt ? t(` und ist ${geweckt}-mal in Igel oder Blumen gefahren. Deshalb üben echte Roboter oft zuerst am Computer.`, ` and drove into hedgehogs or flowers ${geweckt} times. That is why real robots often practice on a computer first.`) : "."}
            </p>
            <p>
              {t(
                "Du hast Regeln geschrieben und für jeden neuen Fall eine dazu. Der Rover hat nur Punkte bekommen und die Wege selbst gefunden. Einen neuen Garten kann er trotzdem nicht sofort, dort muss er wieder üben.",
                "You wrote rules, and one more for every new case. The rover only got points and found the ways by itself. It still cannot handle a new garden straight away, it has to practice there again.",
              )}
            </p>
            {stufe === "ober" && (
              <p>
                {t(
                  "Hätte Mähwin eine Karte, könnte er den kürzesten Weg auch ausrechnen, ganz ohne Lernen. Üben lohnt sich, wo niemand die Regeln der Umgebung kennt.",
                  "If Mähwin had a map, he could also calculate the shortest way without any learning. Practice pays off where nobody knows the rules of the environment.",
                )}
              </p>
            )}
          </div>
        )}
      </div>
    </>
  );
}

/** Eine Säule je Runde. Nach oben: Schritte bis zur Station. Nach unten: Igel oder Blumen. Gestrichelt: abgebrochen. */
function Verlauf({ runden, max, t }: { runden: Runde[]; max: number; t: T }) {
  const ab = Math.max(0, runden.length - BALKEN);
  const teil = runden.slice(ab);
  const oben = Math.max(20, ...teil.filter((r) => r.ende !== "I").map((r) => r.schritte));
  const breit = 600 / Math.max(30, teil.length);
  const an = teil.filter((r) => r.ende === "Z").length;
  return (
    <figure className="ep-verlauf">
      <figcaption>{t("Schritte bis zur Station, eine Säule je Runde", "Steps to the station, one bar per round")}</figcaption>
      <svg
        viewBox="0 0 600 132"
        role="img"
        aria-label={
          runden.length
            ? t(`Letzte ${teil.length} Runden: ${an}-mal an der Station, zuletzt ${teil[teil.length - 1].schritte} Schritte.`, `Last ${teil.length} rounds: ${an} times at the station, most recently ${teil[teil.length - 1].schritte} steps.`)
            : t("Noch keine Runde", "No round yet")
        }
      >
        <path className="grund" d="M0 104H600" />
        {teil.map((r, i) => {
          const h = r.ende === "I" ? 14 : Math.max(3, (96 * r.schritte) / Math.min(oben, max + 1));
          const was = r.ende === "Z" ? t(`${r.schritte} Schritte`, `${r.schritte} steps`) : r.ende === "I" ? t("Igel oder Blumen", "hedgehog or flowers") : t("abgebrochen", "stopped");
          return (
            <rect key={ab + i} data-ende={r.ende ?? "aus"} x={i * breit + 1} width={Math.max(2, breit - 2)} y={r.ende === "I" ? 108 : 104 - h} height={h}>
              <title>{`${t("Runde", "Round")} ${ab + i + 1}: ${was}`}</title>
            </rect>
          );
        })}
      </svg>
      <ul className="ep-legende">
        <li>
          <i data-ende="Z" />
          {t("angekommen", "arrived")}
        </li>
        <li>
          <i data-ende="aus" />
          {t("abgebrochen", "stopped")}
        </li>
        <li>
          <i data-ende="I" />
          {t("Igel oder Blumen", "hedgehog or flowers")}
        </li>
      </ul>
    </figure>
  );
}
