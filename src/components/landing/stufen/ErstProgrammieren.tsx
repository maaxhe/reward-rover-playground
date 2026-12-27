import { useCallback, useEffect, useRef, useState } from "react";
import { alsPython, fahre, GAERTEN, HOECHSTENS, RUNDEN_ROVER, start, uebe, type Block, type Ende, type Lage, type Uebung } from "@/lib/rl/maehen";
import { feld, finde } from "@/lib/rl/mini";
import garten1 from "@/assets/schnitt/garten-1.svg";
import garten2 from "@/assets/schnitt/garten-2.svg";
import garten3 from "@/assets/schnitt/garten-3.svg";
import kurz1 from "@/assets/schnitt/garten-1-kurz.svg";
import kurz2 from "@/assets/schnitt/garten-2-kurz.svg";
import kurz3 from "@/assets/schnitt/garten-3-kurz.svg";
import maehwin from "@/assets/schnitt/maehwin.svg";
import igelBild from "@/assets/schnitt/maehwin-igel.svg";
import "./ErstProgrammieren.css";

type T = (de: string, en: string) => string;
/** 1 bis 3: Mähwin fährt dein Programm in immer mehr Gärten. 4: Der Rover übt selbst. */
type Teil = 1 | 2 | 3 | 4;

const HOCH = [garten1, garten2, garten3];
const KURZ = [kurz1, kurz2, kurz3];
const ZEICHEN: Record<Block, string> = {
  vor: "M11 19V4M5 10L11 4L17 10",
  links: "M18 18V10C18 7 16 6 13 6H5M9 1L4 6L9 11",
  rechts: "M4 18V10C4 7 6 6 9 6H17M13 1L18 6L13 11",
  bis: "M3 11H15M11 6L16 11L11 16M20 3V19",
};
const PRUEF = { ja: "M4 12L9 17L18 5", nein: "M5 5L17 17M17 5L5 17" };
const Bild = ({ d }: { d: string }) => (
  <svg viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const ruhig = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const warte = (ms: number) => new Promise<void>((f) => setTimeout(f, ruhig() ? Math.min(ms, 60) : ms));
const platz = (x: number, y: number) => `${x},${y}`;

/** Vor dem lernenden Rover: selbst Regeln schreiben und erleben, wo sie aufhören. Danach übt der Rover in denselben Gärten. */
export function ErstProgrammieren({ translate: t }: { translate: T }) {
  // Links und QR-Codes für Klassen führen weiter direkt zum Versuch der Stufe, hier steht dann nur der Knopf. Mit #maehwin ist es offen.
  const [offen, setOffen] = useState(() => !window.coxStufe || window.location.hash === "#maehwin");
  const [teil, setTeil] = useState<Teil>(1);
  const [garten, setGarten] = useState(0);
  // Der Link in der Liste oben klappt den Teil auf.
  useEffect(() => {
    const auf = () => window.location.hash === "#maehwin" && setOffen(true);
    window.addEventListener("hashchange", auf);
    return () => window.removeEventListener("hashchange", auf);
  }, []);
  const [lage, setLage] = useState<Lage>(() => start(GAERTEN[0]));
  const [spur, setSpur] = useState<Set<string>>(new Set());
  const [programm, setProgramm] = useState<Block[]>([]);
  const [wahl, setWahl] = useState<number | null>(null);
  const [ergebnis, setErgebnis] = useState<Record<number, boolean>>({});
  const [aktiv, setAktiv] = useState<number | null>(null);
  const [fehler, setFehler] = useState<number | null>(null);
  const [panne, setPanne] = useState<Ende | null>(null);
  const [laeuft, setLaeuft] = useState(false);
  const [text, setText] = useState("");
  const [geschafft, setGeschafft] = useState(false);
  const [gelernt, setGelernt] = useState<Record<number, Uebung>>({});
  const [tempo, setTempo] = useState(300);
  // Jede neue Fahrt zählt hoch, ältere Schleifen hören dann auf.
  const lauf = useRef(0);
  const wurzel = useRef<HTMLElement>(null);
  const seite = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.location.hash === "#maehwin") wurzel.current?.scrollIntoView();
    return () => void lauf.current++;
  }, []);

  const namen = [t("Zu Hause", "At home"), t("Nebenan", "Next door"), t("Gegenüber", "Across the road")];
  const worte: Record<Block, string> = {
    vor: t("Fahr vor", "Drive forward"),
    links: t("Dreh dich links", "Turn left"),
    rechts: t("Dreh dich rechts", "Turn right"),
    bis: t("Fahr, solange frei ist", "Drive while it is clear"),
  };

  const stelle = useCallback((g: number) => {
    setGarten(g);
    setLage(start(GAERTEN[g]));
    setSpur(new Set());
    setPanne(null);
    setAktiv(null);
    setFehler(null);
  }, []);

  /** Alles anhalten und den Garten wieder zuwachsen lassen, das Programm bleibt. */
  const halt = (g = garten) => {
    lauf.current++;
    setLaeuft(false);
    setText("");
    stelle(g);
  };

  /** Eine Fahrt vorspielen. Liefert false, wenn inzwischen etwas anderes gestartet wurde. */
  const spiele = async (g: number, p: Block[], ich: number) => {
    const f = fahre(GAERTEN[g], p);
    stelle(g);
    setTempo(300);
    await warte(450);
    for (const s of f.schritte) {
      if (ich !== lauf.current) return false;
      setAktiv(s.block);
      setLage(s);
      setSpur((a) => new Set(a).add(platz(s.x, s.y)));
      await warte(330);
    }
    if (ich !== lauf.current) return false;
    setAktiv(null);
    if (f.ende !== "station") {
      setPanne(f.ende);
      setFehler(f.ende === "leer" ? null : f.block);
    }
    return true;
  };

  const sagePanne = (ende: Ende, g: number, neu: boolean) => {
    if (ende === "igel")
      return t(
        "Halt, da schläft ein Igel! Mähwin merkt nur, ob vorn eine Hecke ist. An einen Igel hast du beim Programmieren nicht gedacht, also weiß er davon nichts.",
        "Stop, a hedgehog is asleep there! Mähwin only notices whether there is a hedge ahead. You did not think of a hedgehog when you wrote the program, so he knows nothing about it.",
      );
    if (neu && g === 1)
      return t(
        "Nebenan steht die Hecke woanders. Dein Programm ist nicht kaputt, es macht genau das, was du aufgeschrieben hast. Zum Glück gibt es einen neuen Block: Er sieht vor jedem Schritt nach. Bau ein Programm, das in beiden Gärten klappt.",
        "Next door the hedge is somewhere else. Your program is not broken, it does exactly what you wrote. Luckily there is a new block: it looks ahead before every step. Build one program that works in both gardens.",
      );
    if (ende === "hecke") return t("Rums, da steht eine Hecke. Schau dir den roten Block an.", "Bump, there is a hedge. Have a look at the red block.");
    return t("Das Programm ist zu Ende, aber Mähwin ist noch nicht an der Ladestation.", "The program is over, but Mähwin is not at the charging station yet.");
  };

  /** neu: Das Programm fährt zum ersten Mal in diesem Garten. */
  const los = async (nr: Teil = teil, neu = false) => {
    const ich = ++lauf.current;
    setLaeuft(true);
    setGeschafft(false);
    setText("");
    setWahl(null);
    setTeil(nr);
    const reihe = nr === 1 ? [0] : nr === 2 ? (neu ? [1] : [1, 0]) : [2];
    for (const g of reihe) {
      if (!(await spiele(g, programm, ich))) return;
      const { ende } = fahre(GAERTEN[g], programm);
      setErgebnis((e) => ({ ...e, [g]: ende === "station" }));
      if (ende !== "station") {
        setText(sagePanne(ende, g, neu));
        setLaeuft(false);
        return;
      }
      await warte(reihe.length > 1 ? 700 : 200);
      if (ich !== lauf.current) return;
    }
    if (nr === 3) {
      setErgebnis(Object.fromEntries(GAERTEN.map((w, i) => [i, fahre(w, programm).ende === "station"])));
      setText(
        t(
          "Hier klappt es jetzt, aber nicht mehr in allen anderen Gärten. Mit zehn Blöcken schafft kein Programm alle drei. Du müsstest für jeden Garten ein eigenes schreiben.",
          "It works here now, but no longer in all the other gardens. With ten blocks no program manages all three. You would have to write one for every garden.",
        ),
      );
    } else {
      setGeschafft(true);
      setText(
        nr === 1
          ? t("Angekommen. Du hast Mähwin jeden Schritt vorgeschrieben.", "He made it. You told Mähwin every single step.")
          : t("Ein Programm, zwei Gärten. Es zählt nicht mehr mit, es sieht nach.", "One program, two gardens. It no longer counts, it looks."),
      );
    }
    setLaeuft(false);
  };

  const aendere = (p: Block[], w: number | null) => {
    halt(teil === 1 ? 0 : garten);
    setGeschafft(false);
    setErgebnis({});
    setProgramm(p);
    setWahl(w);
  };
  const setzeEin = (b: Block) => {
    if (programm.length >= HOECHSTENS) return;
    const i = wahl === null ? programm.length : wahl + 1;
    aendere([...programm.slice(0, i), b, ...programm.slice(i)], wahl === null ? null : i);
  };
  const nimmWeg = () => {
    const i = wahl ?? programm.length - 1;
    aendere(programm.filter((_, k) => k !== i), wahl === null || programm.length === 1 ? null : Math.max(0, i - 1));
  };

  const zumRover = () => {
    lauf.current++;
    setLaeuft(false);
    setTeil(4);
    setWahl(null);
    setText("");
    setGeschafft(false);
    stelle(2);
    // Der Knopf, der hierher geführt hat, ist weg. Der Fokus soll nicht verloren gehen.
    requestAnimationFrame(() => seite.current?.focus({ preventScroll: true }));
  };

  const ueben = async () => {
    const ich = ++lauf.current;
    const g = garten;
    const w = GAERTEN[g];
    const u = uebe(w, 1 + Math.floor(Math.random() * 60));
    setLaeuft(true);
    stelle(g);
    setGelernt((a) => Object.fromEntries(Object.entries(a).filter(([k]) => Number(k) !== g)));
    const laufe = async (weg: [number, number][], ms: number) => {
      setSpur(new Set());
      setTempo(0);
      setLage({ ...start(w) });
      await warte(200);
      setTempo(ms);
      for (const [x, y] of weg.slice(1)) {
        if (ich !== lauf.current) return false;
        const igel = feld(w, x, y) === "I";
        if (igel) setPanne("igel");
        else {
          setLage({ x, y, r: 1 });
          setSpur((a) => new Set(a).add(platz(x, y)));
        }
        await warte(ms + 20);
      }
      return ich === lauf.current;
    };
    setText(t("Runde 1. Er weiß noch gar nichts und fährt einfach herum.", "Round 1. He knows nothing yet and just drives around."));
    if (!(await laufe(u.erste, 90))) return;
    await warte(900);
    for (let r = 20; r <= RUNDEN_ROVER; r += 20) {
      if (ich !== lauf.current) return;
      setPanne(null);
      setText(t(`Runde ${r} von ${RUNDEN_ROVER}`, `Round ${r} of ${RUNDEN_ROVER}`));
      await warte(110);
    }
    if (ich !== lauf.current) return;
    setText(t("So fährt er jetzt:", "This is how he drives now:"));
    if (!(await laufe(u.weg, 260))) return;
    setGelernt((a) => ({ ...a, [g]: u }));
    setText(
      t(
        `Er kennt jetzt den kürzesten Weg, ${u.weg.length - 1} Schritte. In Runde 1 waren es ${u.erste.length - 1}${ankunft(w, u) ? "" : ", ohne anzukommen"}.`,
        `He now knows the shortest way, ${u.weg.length - 1} steps. In round 1 it was ${u.erste.length - 1}${ankunft(w, u) ? "" : " without arriving"}.`,
      ),
    );
    setLaeuft(false);
  };

  const w = GAERTEN[garten];
  const breite = w.karte[0].length;
  const hoehe = w.karte.length;
  const igel = w.karte.some((z) => z.includes("I")) ? finde(w, "I") : null;
  const palette: Block[] = teil === 1 ? ["vor", "links", "rechts"] : ["vor", "bis", "links", "rechts"];
  const sichtbar = teil === 1 ? 1 : teil === 2 ? 2 : 3;
  const maeherWinkel = (lage.r - 1) * 90;
  const roverHier = gelernt[garten];
  const fertigGeuebt = Object.keys(gelernt).length;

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

  return (
    <section ref={wurzel} id="maehwin" className="section ep" aria-labelledby="ep-titel">
      <div className="ep-kopf">
        <h2 id="ep-titel">{teil === 4 ? t("Jetzt lernt der Rover", "Now the rover learns") : t("Erst programmierst du selbst", "First you write the program")}</h2>
        <a href="#stufen-titel">{t("Überspringen", "Skip")}</a>
      </div>
      <p className="st-text">
        {teil === 1 &&
          t(
            "Das ist Mähwin, ein Mähroboter. Er macht nur, was in seinem Programm steht. Bring ihn mit Blöcken zur Ladestation.",
            "This is Mähwin, a robot mower. He only does what his program says. Use the blocks to bring him to the charging station.",
          )}
        {teil === 2 && t("Mähwin soll auch nebenan mähen. Gesucht ist ein Programm, das in beiden Gärten zur Ladestation führt.", "Mähwin is to mow next door as well. You need one program that reaches the charging station in both gardens.")}
        {teil === 3 && t("Der dritte Garten sieht wieder anders aus.", "The third garden looks different again.")}
        {teil === 4 &&
          t(
            "Der Rover bekommt kein Programm, nur Punkte: 10 für die Ladestation, minus 1 für jeden Schritt, minus 10, wenn er den Igel weckt. Den Rest findet er durch Üben heraus.",
            "The rover gets no program, only points: 10 for the charging station, minus 1 for every step, minus 10 for waking the hedgehog. It works out the rest by practising.",
          )}
      </p>

      <div className="ep-zwei">
        <div className="ep-links">
          {sichtbar > 1 && (
            <ul className="ep-gaerten" aria-label={t("Gärten", "Gardens")}>
              {namen.slice(0, sichtbar).map((n, i) => {
                const stand = teil === 4 ? (gelernt[i] ? true : undefined) : ergebnis[i];
                return (
                  <li key={n}>
                    <button type="button" aria-pressed={garten === i} disabled={laeuft} onClick={() => halt(i)}>
                      {n}
                      {stand !== undefined && (
                        <i data-ok={stand ? "" : undefined}>
                          <Bild d={stand ? PRUEF.ja : PRUEF.nein} />
                          <span className="sr-only">{stand ? t("geschafft", "done") : t("klappt nicht", "does not work")}</span>
                        </i>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <div
            className="ep-garten"
            role="img"
            aria-label={t(
              `${namen[garten]}: Garten von oben, ${breite} mal ${hoehe} Felder. ${teil === 4 ? "Der Rover" : "Mähwin"} steht in Spalte ${lage.x + 1}, Reihe ${lage.y + 1}.`,
              `${namen[garten]}: garden from above, ${breite} by ${hoehe} tiles. ${teil === 4 ? "The rover" : "Mähwin"} is in column ${lage.x + 1}, row ${lage.y + 1}.`,
            )}
          >
            <img src={HOCH[garten]} alt="" width={366} height={306} />
            <div className="ep-felder">
              {[...spur].map((s) => {
                const [x, y] = s.split(",").map(Number);
                return (
                  <i
                    key={s}
                    style={{
                      left: `${(100 * x) / breite}%`,
                      top: `${(100 * y) / hoehe}%`,
                      width: `${100 / breite}%`,
                      height: `${100 / hoehe}%`,
                      backgroundImage: `url("${KURZ[garten]}")`,
                      backgroundSize: `${breite * 100}% ${hoehe * 100}%`,
                      backgroundPosition: `${(100 * x) / (breite - 1)}% ${(100 * y) / (hoehe - 1)}%`,
                    }}
                  />
                );
              })}
              {igel && (
                <img
                  className={`ep-igel${panne === "igel" ? " wach" : ""}`}
                  src={igelBild}
                  alt=""
                  style={{ left: `${(100 * igel[0]) / breite}%`, top: `${(100 * igel[1]) / hoehe}%`, width: `${100 / breite}%` }}
                />
              )}
              <div
                className="ep-fahrer"
                style={{ width: `${100 / breite}%`, height: `${100 / hoehe}%`, transform: `translate(${lage.x * 100}%, ${lage.y * 100}%)`, transitionDuration: `${tempo}ms` }}
              >
                {teil === 4 ? (
                  <span className="rr-rover" />
                ) : (
                  <div style={{ transform: `rotate(${maeherWinkel}deg)`, transitionDuration: `${tempo}ms` }}>
                    <img className={panne === "hecke" ? "rums" : ""} src={maehwin} alt="" />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="ep-rechts" ref={seite} tabIndex={-1}>
          {teil < 4 ? (
            <>
              <div className="ep-kasten" role="group" aria-label={t("Blöcke zum Einsetzen", "Blocks to add")}>
                {palette.map((b) => (
                  <button key={b} type="button" className="ep-block" data-b={b} disabled={programm.length >= HOECHSTENS} onClick={() => setzeEin(b)}>
                    <Bild d={ZEICHEN[b]} />
                    {worte[b]}
                  </button>
                ))}
              </div>
              <div className="ep-plan">
                <p>
                  {t("Dein Programm", "Your program")}{" "}
                  <span>
                    {programm.length} / {HOECHSTENS}
                  </span>
                </p>
                {programm.length ? (
                  <ol>
                    {programm.map((b, i) => (
                      <li key={i}>
                        <button
                          type="button"
                          className={`ep-block${i === aktiv ? " laeuft" : ""}${i === fehler ? " fehler" : ""}`}
                          data-b={b}
                          aria-pressed={wahl === i}
                          aria-label={`${i + 1}. ${worte[b]}`}
                          onClick={() => {
                            halt();
                            setWahl(wahl === i ? null : i);
                          }}
                        >
                          <Bild d={ZEICHEN[b]} />
                        </button>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="ep-leer">{t("Noch leer. Tipp oben auf einen Block.", "Still empty. Tap a block above.")}</p>
                )}
                {wahl !== null && <p className="ep-leer">{t("Der nächste Block kommt hinter den markierten.", "The next block goes after the marked one.")}</p>}
              </div>
              <div className="st-knoepfe">
                <button type="button" className={`btn ${geschafft ? "btn-ghost" : "btn-primary"}`} disabled={!programm.length} onClick={() => (laeuft ? halt() : los())}>
                  {laeuft ? t("Anhalten", "Stop") : t("Losfahren", "Go")}
                </button>
                <button type="button" className="btn btn-ghost" disabled={!programm.length || laeuft} onClick={nimmWeg}>
                  {wahl === null ? t("Letzten Block weg", "Remove last block") : t("Block weg", "Remove block")}
                </button>
              </div>
              <p className="ep-meldung" role="status" data-panne={panne && !laeuft ? "" : undefined}>
                {text}
              </p>
              {geschafft && teil === 1 && (
                <button type="button" className="btn btn-primary" onClick={() => los(2, true)}>
                  {t("Klappt es auch nebenan?", "Does it work next door too?")}
                </button>
              )}
              {geschafft && teil === 2 && (
                <button type="button" className="btn btn-primary" onClick={() => los(3, true)}>
                  {t("Und im Garten gegenüber?", "And across the road?")}
                </button>
              )}
              {teil === 3 && !laeuft && (
                <button type="button" className="btn btn-primary" onClick={zumRover}>
                  {t("Den Rover üben lassen", "Let the rover practise")}
                </button>
              )}
              {programm.length > 0 && (
                <details className="ep-python">
                  <summary>{t("So sieht dein Programm in Python aus", "Your program in Python")}</summary>
                  <pre>{alsPython(programm)}</pre>
                </details>
              )}
            </>
          ) : (
            <>
              <button type="button" className={`btn ${fertigGeuebt && roverHier ? "btn-ghost" : "btn-primary"}`} disabled={laeuft} onClick={ueben}>
                {roverHier ? t("Noch einmal von null", "Again from zero") : t(`${RUNDEN_ROVER} Runden üben`, `Practise ${RUNDEN_ROVER} rounds`)}
              </button>
              <p className="ep-meldung" role="status">
                {text}
              </p>
              {roverHier && !laeuft && roverHier.igel > 0 && (
                <p className="ep-text">
                  {t(
                    `Beim Üben hat er den Igel ${roverHier.igel}-mal geweckt, sonst hätte er nie gelernt, ihm auszuweichen. Deshalb üben echte Roboter oft zuerst am Computer.`,
                    `While practising it woke the hedgehog ${roverHier.igel} ${roverHier.igel === 1 ? "time" : "times"}, otherwise it would never have learned to avoid it. That is why real robots often practise on a computer first.`,
                  )}
                </p>
              )}
              {roverHier && !laeuft && fertigGeuebt < 3 && <p className="ep-text">{t("Schick ihn jetzt in einen anderen Garten.", "Now send it to another garden.")}</p>}
              {fertigGeuebt > 1 && !laeuft && (
                <div className="ep-merke">
                  <p>
                    <b>{t("Beim Programmieren gibst du die Regeln vor, beim Lernen das Ziel und die Erfahrung.", "When you program, you give the rules. When a machine learns, you give the goal and the experience.")}</b>
                  </p>
                  <p>
                    {t(
                      "Auch der Rover kann einen neuen Garten nicht sofort, er muss dort neu üben. Aber niemand muss dafür etwas umschreiben.",
                      "The rover cannot handle a new garden straight away either, it has to practise there again. But nobody has to rewrite anything.",
                    )}
                  </p>
                </div>
              )}
              <div className="st-knoepfe">
                <a className={`btn ${fertigGeuebt > 1 ? "btn-primary" : "btn-ghost"}`} href="#stufen-titel">
                  {t("Weiter mit dem Rover", "On with the rover")}
                </a>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    halt(0);
                    setTeil(1);
                    setProgramm([]);
                    setErgebnis({});
                    setGelernt({});
                  }}
                >
                  {t("Zurück zu Mähwin", "Back to Mähwin")}
                </button>
              </div>
              <p className="st-klein" data-lehrkraft="">
                {t("Mehr zum Programmieren, von Blöcken bis Python:", "More programming, from blocks to Python (in German):")} <a href="https://coxilab.de/maehwin/">Mähwin auf coxilab.de</a>
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function ankunft(w: (typeof GAERTEN)[number], u: Uebung) {
  const [x, y] = u.erste[u.erste.length - 1];
  return feld(w, x, y) === "Z";
}
