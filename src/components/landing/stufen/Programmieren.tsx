import { useEffect, useRef, useState } from "react";
import type { Aufgabe } from "@/lib/rl/aufgaben";
import { alsPython, fahre, GAERTEN, start, WORT, zaehle, type Block, type Ende, type Fahrt, type Garten as GartenName, type Lage } from "@/lib/rl/maehen";
import type { MaehStand, Programm } from "@/lib/rl/maehStand";
import { BlockFeld } from "./BlockFeld";
import { CodeFeld } from "./CodeFeld";
import { Garten, GartenBild } from "./Garten";
import { Bild, Marke, ZEICHEN } from "./Zeichen";

type T = (de: string, en: string) => string;

const ruhig = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const warte = (ms: number) => new Promise<void>((f) => setTimeout(f, ruhig() ? Math.min(ms, 60) : ms));

interface Props {
  aufgaben: Aufgabe[];
  stand: MaehStand;
  setStand: (s: MaehStand) => void;
  sichtbar: boolean;
  /** Meldet, in welchem Garten Mähwin gerade steht */
  beiGarten: (g: GartenName) => void;
  zumRover: () => void;
  translate: T;
}

/** Aufgaben, Garten und Programm. Alles, was bleiben soll, steckt in `stand`, hier drin ist nur die laufende Fahrt. */
export function Programmieren({ aufgaben, stand, setStand, sichtbar, beiGarten, zumRover, translate: t }: Props) {
  const nr = Math.min(stand.aufgabe, aufgaben.length - 1);
  const aufgabe = aufgaben[nr];
  /** Das Programm einer Aufgabe: das eigene, sonst die Vorlage, sonst das der Aufgabe davor */
  const programmVon = (i: number): Programm => {
    const davor = aufgaben[i].wie ? aufgaben.findIndex((a) => a.id === aufgaben[i].wie) : i - 1;
    return stand.programme[aufgaben[i].id] ?? aufgaben[i].vorlage ?? (davor >= 0 ? programmVon(davor) : []);
  };
  const programm = programmVon(nr);
  const { code, orte } = typeof programm === "string" ? { code: programm, orte: [] } : alsPython(programm);
  const ergebnis = stand.ergebnisse[aufgabe.id] ?? {};

  const [garten, setGarten] = useState<GartenName>(aufgabe.gaerten[0]);
  const [lage, setLage] = useState<Lage>(() => start(GAERTEN[aufgabe.gaerten[0]]));
  const [gemaeht, setGemaeht] = useState<Set<string>>(new Set());
  const [tempo, setTempo] = useState(300);
  const [aktiv, setAktiv] = useState<number | null>(null);
  const [schluss, setSchluss] = useState<Fahrt | null>(null);
  const [laeuft, setLaeuft] = useState(false);
  const [text, setText] = useState("");
  // Jede neue Fahrt zählt hoch, ältere Schleifen hören dann auf.
  const lauf = useRef(0);

  useEffect(() => () => void lauf.current++, []);
  useEffect(() => beiGarten(garten), [garten, beiGarten]);

  const stelle = (g: GartenName) => {
    setGarten(g);
    setTempo(0);
    setLage(start(GAERTEN[g]));
    setGemaeht(new Set());
    setSchluss(null);
    setAktiv(null);
  };
  /** Alles anhalten und den Garten wieder zuwachsen lassen, das Programm bleibt. */
  const halt = (g = garten) => {
    lauf.current++;
    setLaeuft(false);
    setText("");
    stelle(g);
  };
  // Wer zum Rover wechselt, hält Mähwin an. Zurück steht er im selben Garten vor demselben Programm.
  useEffect(() => {
    if (sichtbar) return;
    lauf.current++;
    setLaeuft(false);
    setAktiv(null);
  }, [sichtbar]);

  const oeffne = (i: number) => {
    halt(aufgaben[i].gaerten[0]);
    setStand({ ...stand, aufgabe: i });
  };
  const aendere = (p: Programm) => {
    halt();
    setStand({ ...stand, programme: { ...stand.programme, [aufgabe.id]: p }, ergebnisse: { ...stand.ergebnisse, [aufgabe.id]: {} } });
  };

  const sage = (f: Fahrt): string => {
    const texte: Record<Exclude<Ende, "station">, string> = {
      hecke: t("Rums, da steht eine Hecke. Schau dir die rote Stelle in deinem Programm an.", "Bump, there is a hedge. Have a look at the red spot in your program."),
      igel: t("Halt, da schläft ein Igel! Mähwin hat gerade noch gebremst. In deinem Programm steht nichts davon, dass er hier ausweichen soll.", "Stop, a hedgehog is asleep there! Mähwin braked just in time. Your program does not say that he should go around it here."),
      blume: t("Halt, da wachsen Blumen! Mähwin hat gerade noch gebremst. In deinem Programm steht nichts davon, dass er hier ausweichen soll.", "Stop, there are flowers! Mähwin braked just in time. Your program does not say that he should go around them here."),
      leer: t("Das Programm ist zu Ende, aber Mähwin ist noch nicht an der Ladestation.", "The program is over, but Mähwin is not at the charging station yet."),
      kreis: t("Mähwin fährt im Kreis. Von allein kommt er da nicht mehr heraus.", "Mähwin is going in circles. He will not get out of there by himself."),
      fehler: t(`Zeile ${f.zeile}: ${f.meldung}`, `Line ${f.zeile}: ${f.meldung}`),
    };
    return f.ende === "station" ? "" : texte[f.ende];
  };

  /** Eine Fahrt vorspielen. Liefert false, wenn inzwischen etwas anderes gestartet wurde. */
  const spiele = async (g: GartenName, ich: number) => {
    const f = fahre(GAERTEN[g], code);
    stelle(g);
    await warte(450);
    // Lange Fahrten laufen schneller, damit man nicht minutenlang wartet.
    const ms = Math.max(70, Math.min(330, 7000 / f.schritte.length));
    if (ich !== lauf.current) return null;
    setTempo(ms * 0.9);
    for (const s of f.schritte) {
      if (ich !== lauf.current) return null;
      setAktiv(s.zeile);
      setLage(s);
      setGemaeht((a) => new Set(a).add(`${s.x},${s.y}`));
      await warte(ms);
    }
    if (ich !== lauf.current) return null;
    setAktiv(null);
    setSchluss(f);
    return f;
  };

  const fertig = (e: MaehStand["ergebnisse"][string]) => aufgabe.test || aufgabe.gaerten.every((g) => e[g]);
  const speichere = (e: MaehStand["ergebnisse"][string]) =>
    setStand({
      ...stand,
      programme: { ...stand.programme, [aufgabe.id]: programm },
      ergebnisse: { ...stand.ergebnisse, [aufgabe.id]: e },
      fertig: fertig(e) ? [...new Set([...stand.fertig, aufgabe.id])] : stand.fertig,
    });

  const los = async () => {
    const ich = ++lauf.current;
    setLaeuft(true);
    setText("");
    let e = ergebnis;
    for (const [i, g] of aufgabe.gaerten.entries()) {
      const f = await spiele(g, ich);
      if (!f) return;
      e = { ...e, [g]: f.ende === "station" };
      speichere(e);
      if (f.ende !== "station") {
        setText(sage(f));
        setLaeuft(false);
        return;
      }
      if (i < aufgabe.gaerten.length - 1) await warte(700);
      if (ich !== lauf.current) return;
    }
    setText(aufgabe.geschafft);
    setLaeuft(false);
  };

  /** Alle acht Gärten durchprobieren. Gezeigt wird nur, was herauskommt, ansehen kann man jede Fahrt einzeln. */
  const teste = async () => {
    const ich = ++lauf.current;
    setLaeuft(true);
    setText("");
    let e: MaehStand["ergebnisse"][string] = {};
    for (const g of aufgabe.gaerten) {
      const f = fahre(GAERTEN[g], code);
      if (f.ende === "fehler" && !f.schritte.length) {
        stelle(g);
        setSchluss(f);
        setText(sage(f));
        setLaeuft(false);
        return;
      }
      stelle(g);
      setTempo(0);
      if (f.schritte.length) {
        setLage(f.schritte[f.schritte.length - 1]);
        setGemaeht(new Set(f.schritte.map((s) => `${s.x},${s.y}`)));
      }
      e = { ...e, [g]: f.ende === "station" };
      speichere(e);
      await warte(550);
      if (ich !== lauf.current) return;
    }
    const n = Object.values(e).filter(Boolean).length;
    setText(
      n === aufgabe.gaerten.length
        ? t("Alle acht! Das ist richtig gut programmiert. Zeig dein Programm jemandem.", "All eight! That is really good programming. Show your program to someone.")
        : t(
            `${n} von 8 Gärten. Tipp einen mit Kreuz an und schau, woran es liegt. Oft hilft eine Regel mehr, und manchmal macht sie einen anderen Garten kaputt.`,
            `${n} of 8 gardens. Tap one with a cross and see what goes wrong. One more rule often helps, and sometimes it breaks another garden.`,
          ),
    );
    setLaeuft(false);
  };
  const zeigeFahrt = async (g: GartenName) => {
    if (ergebnis[g] === undefined) return halt(g);
    const ich = ++lauf.current;
    setLaeuft(true);
    setText("");
    const f = await spiele(g, ich);
    if (!f) return;
    setText(f.ende === "station" ? t("Hier kommt er an.", "He arrives here.") : sage(f));
    setLaeuft(false);
  };

  const leer = !code.trim();
  const geschafft = !laeuft && !aufgabe.test && fertig(ergebnis);
  const getestet = !laeuft && !!aufgabe.test && Object.keys(ergebnis).length > 0;
  const fehlerZeile = schluss && !["station", "leer"].includes(schluss.ende) ? schluss.zeile : null;
  const w = GAERTEN[garten].karte;
  const namen: Partial<Record<GartenName, string>> = { heim: t("Zu Hause", "At home"), nebenan: t("Nebenan", "Next door"), nachtA: t("1. Nacht", "Night 1"), nachtB: t("2. Nacht", "Night 2") };
  const name = (g: GartenName, i: number) => namen[g] ?? t(`Garten ${i + 1}`, `Garden ${i + 1}`);

  return (
    <>
      <ol className="ep-aufgaben" aria-label={t("Aufgaben", "Tasks")}>
        {aufgaben.map((a, i) => (
          <li key={a.id}>
            <button type="button" aria-current={i === nr ? "step" : undefined} onClick={() => oeffne(i)}>
              <b>{i + 1}</b>
              <span>{a.titel}</span>
              {stand.fertig.includes(a.id) && (
                <>
                  <Bild d={ZEICHEN.ja} />
                  <span className="sr-only">{t("geschafft", "done")}</span>
                </>
              )}
            </button>
          </li>
        ))}
      </ol>
      <p className="st-text">{aufgabe.text}</p>

      <div className="ep-zwei">
        <div className="ep-links">
          {aufgabe.gaerten.length > 1 && !aufgabe.test && (
            <ul className="ep-gaerten" aria-label={t("Gärten", "Gardens")}>
              {aufgabe.gaerten.map((g, i) => (
                <li key={g}>
                  <button type="button" aria-pressed={garten === g} disabled={laeuft} onClick={() => halt(g)}>
                    {name(g, i)}
                    {ergebnis[g] !== undefined && <Marke ok={!!ergebnis[g]} wort={ergebnis[g] ? t("geschafft", "done") : t("klappt nicht", "does not work")} />}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <Garten
            name={garten}
            lage={lage}
            wer="maehwin"
            tempo={tempo}
            gemaeht={gemaeht}
            wach={schluss?.ende === "igel"}
            rums={schluss?.ende === "hecke"}
            label={t(
              `Garten von oben, ${w[0].length} mal ${w.length} Felder. Mähwin steht in Spalte ${lage.x + 1}, Reihe ${lage.y + 1}.`,
              `Garden from above, ${w[0].length} by ${w.length} tiles. Mähwin is in column ${lage.x + 1}, row ${lage.y + 1}.`,
            )}
          />
        </div>

        <div className="ep-rechts">
          {aufgabe.test && (
            <ul className="ep-acht" aria-label={t("Die acht Gärten", "The eight gardens")}>
              {aufgabe.gaerten.map((g, i) => (
                <li key={g}>
                  <button type="button" aria-pressed={garten === g} aria-label={t(`Garten ${i + 1}`, `Garden ${i + 1}`)} disabled={laeuft} onClick={() => zeigeFahrt(g)}>
                    <GartenBild name={g} />
                    {ergebnis[g] !== undefined && <Marke ok={!!ergebnis[g]} wort={ergebnis[g] ? t("kommt an", "arrives") : t("klappt nicht", "does not work")} />}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {typeof programm === "string" ? (
            <CodeFeld code={programm} setze={aendere} los={aufgabe.test ? teste : los} aktiv={aktiv} fehler={fehlerZeile} label={t("Dein Programm in Python", "Your Python program")} />
          ) : (
            <BlockFeld
              key={aufgabe.id}
              programm={programm}
              setze={aendere}
              kasten={aufgabe.kasten ?? []}
              fragen={aufgabe.fragen ?? []}
              aktiv={aktiv === null ? null : orte[aktiv - 1]}
              fehler={fehlerZeile === null ? null : orte[fehlerZeile - 1]}
              translate={t}
            />
          )}
          <div className="st-knoepfe">
            <button type="button" className={`btn ${geschafft || getestet ? "btn-ghost" : "btn-primary"}`} disabled={leer} onClick={() => (laeuft ? halt() : aufgabe.test ? teste() : los())}>
              {laeuft ? t("Anhalten", "Stop") : aufgabe.test ? t("In allen acht probieren", "Try it in all eight") : t("Losfahren", "Go")}
            </button>
            {typeof programm === "string" && stand.programme[aufgabe.id] !== undefined && aufgabe.vorlage !== undefined && programm !== aufgabe.vorlage && !laeuft && (
              <button type="button" className="btn btn-ghost" onClick={() => aendere(aufgabe.vorlage as string)}>
                {t("Wieder die Vorlage", "Back to the starting code")}
              </button>
            )}
          </div>
          <p className="ep-meldung" role="status" data-panne={schluss && schluss.ende !== "station" && !laeuft ? "" : undefined}>
            {text}
          </p>
          {geschafft && nr < aufgaben.length - 1 && (
            <button type="button" className="btn btn-primary" onClick={() => oeffne(nr + 1)}>
              {t(`Weiter: ${aufgaben[nr + 1].titel}`, `Next: ${aufgaben[nr + 1].titel}`)}
            </button>
          )}
          {getestet && (
            <button type="button" className="btn btn-primary" onClick={zumRover}>
              {t("Und jetzt der Rover, ganz ohne Regeln", "And now the rover, with no rules at all")}
            </button>
          )}
          <details key={`tipp-${aufgabe.id}`} className="ep-python">
            <summary>{t("Tipp", "Hint")}</summary>
            <p>{aufgabe.tipp}</p>
            {aufgabe.tippCode && <pre>{aufgabe.tippCode}</pre>}
          </details>
          {typeof programm === "string" ? (
            <details className="ep-python">
              <summary>{t("Alle Befehle", "All commands")}</summary>
              <Befehle t={t} />
            </details>
          ) : (
            zaehle(programm) > 0 && (
              <details className="ep-python">
                <summary>{t("So sieht dein Programm in Python aus", "Your program in Python")}</summary>
                <pre>{code}</pre>
              </details>
            )
          )}
        </div>
      </div>
    </>
  );
}

function Befehle({ t }: { t: T }) {
  const liste: [string[], string][] = [
    [[WORT.vor], t("ein Feld fahren", "drive one tile")],
    [[WORT.links, WORT.rechts], t("auf der Stelle drehen", "turn on the spot")],
    [[WORT.frei_vorn, WORT.frei_links, WORT.frei_rechts], t("Ist dort keine Hecke?", "Is there no hedge?")],
    [[WORT.igel_vorn], t("Schläft vorn ein Igel?", "Is a hedgehog asleep ahead?")],
    [[WORT.blume_vorn], t("Wachsen vorn Blumen?", "Are there flowers ahead?")],
  ];
  return (
    <>
      <dl className="ep-befehle">
        {liste.map(([namen, was]) => (
          <div key={was}>
            <dt>
              {namen.map((n) => (
                <code key={n}>{n}()</code>
              ))}
            </dt>
            <dd>{was}</dd>
          </div>
        ))}
      </dl>
      <p>
        {t("Dazu Python: ", "Plus Python: ")}
        <code>if</code> <code>elif</code> <code>else</code> <code>while</code> <code>for</code> <code>def</code> <code>and</code> <code>or</code> <code>not</code>
        {t(", Variablen und Rechnen. Strg und Enter startet das Programm.", ", variables and arithmetic. Ctrl and Enter runs the program.")}
      </p>
    </>
  );
}
