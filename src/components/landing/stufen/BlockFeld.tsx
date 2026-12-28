import { useState } from "react";
import { aendere, listeAn, nimmWeg, setzeEin, stelleVon, type Stelle } from "@/lib/rl/bausteine";
import { HOECHSTENS, zaehle, type Art, type Block, type Frage } from "@/lib/rl/maehen";
import { Bild, ZEICHEN } from "./Zeichen";

type T = (de: string, en: string) => string;

interface Props {
  programm: Block[];
  setze: (p: Block[]) => void;
  kasten: Art[];
  fragen: Frage[];
  /** Block, der gerade läuft */
  aktiv: string | null;
  /** Block, an dem Schluss war */
  fehler: string | null;
  translate: T;
}

/** Programm aus Blöcken. Blöcke wie „Wiederhole“ haben ein Inneres, in das man weitere legt. */
export function BlockFeld({ programm, setze, kasten, fragen, aktiv, fehler, translate: t }: Props) {
  /** Markierter Block. Der nächste kommt dahinter. */
  const [wahl, setWahl] = useState<string | null>(null);
  /** Sonst: in diese Liste, ans Ende */
  const [liste, setListe] = useState("");
  const voll = zaehle(programm) >= HOECHSTENS;

  const worte: Record<Art, string> = {
    vor: t("Fahr vor", "Drive forward"),
    links: t("Dreh dich links", "Turn left"),
    rechts: t("Dreh dich rechts", "Turn right"),
    bis: t("Fahr, solange frei ist", "Drive while it is clear"),
    mal: t("Wiederhole", "Repeat"),
    immer: t("Immer wieder", "Again and again"),
    wenn: t("Wenn … sonst", "If … otherwise"),
  };
  const fragwort: Record<Frage, string> = {
    vorn: t("vorn frei ist", "it is clear ahead"),
    links: t("links frei ist", "it is clear on the left"),
    rechts: t("rechts frei ist", "it is clear on the right"),
    igel: t("vorn ein Igel ist", "there is a hedgehog ahead"),
    blume: t("vorn Blumen sind", "there are flowers ahead"),
  };
  const neu = (art: Art): Block => {
    if (art === "mal") return { art, n: 3, inhalt: [] };
    if (art === "immer") return { art, inhalt: [] };
    if (art === "wenn") return { art, frage: fragen[0], inhalt: [], sonst: [] };
    return { art };
  };

  const dazu = (art: Art) => {
    if (voll) return;
    const vorher = wahl === null ? null : stelleVon(wahl);
    const st: Stelle = vorher ? { liste: vorher.liste, i: vorher.i + 1 } : { liste, i: listeAn(programm, liste).length };
    const ort = `${st.liste ? `${st.liste}.` : ""}${st.i}`;
    setze(setzeEin(programm, st, neu(art)));
    if (art === "mal" || art === "immer" || art === "wenn") {
      setWahl(null);
      setListe(`${ort}.inhalt`);
    } else if (vorher) setWahl(ort);
  };
  const weg = () => {
    if (!programm.length) return;
    let ort = wahl;
    if (ort === null) {
      const l = listeAn(programm, liste);
      // Leeres Inneres: Dann verschwindet der Block drum herum.
      ort = l.length ? `${liste ? `${liste}.` : ""}${l.length - 1}` : liste.slice(0, liste.lastIndexOf("."));
      if (!l.length) setListe(stelleVon(ort).liste);
    } else {
      const { liste: davor, i } = stelleVon(ort);
      const rest = listeAn(programm, davor).length - 1;
      setListe(davor);
      setWahl(rest ? `${davor ? `${davor}.` : ""}${Math.max(0, i - 1)}` : null);
    }
    setze(nimmWeg(programm, ort));
  };

  const zeige = (l: Block[], wo: string, name: string) => {
    const hier = wahl === null && liste === wo;
    return (
      <ol className="ep-liste">
        {l.map((b, i) => {
          const ort = `${wo ? `${wo}.` : ""}${i}`;
          const kopf = (
            <button
              type="button"
              className={`ep-block${ort === aktiv ? " laeuft" : ""}${ort === fehler ? " fehler" : ""}`}
              data-b={b.art}
              aria-pressed={wahl === ort}
              aria-label={`${ort.split(".").filter((x) => /\d/.test(x)).map((x) => Number(x) + 1).join(".")}. ${worte[b.art]}`}
              title={worte[b.art]}
              onClick={() => {
                setWahl(wahl === ort ? null : ort);
                setListe(wo);
              }}
            >
              <Bild d={ZEICHEN[b.art]} />
              {"inhalt" in b && (b.art === "wenn" ? t("Wenn", "If") : worte[b.art])}
            </button>
          );
          if (!("inhalt" in b)) return <li key={i}>{kopf}</li>;
          return (
            <li key={i} className="ep-huelle" data-b={b.art}>
              <div className="ep-huelle-kopf">
                {kopf}
                {b.art === "mal" && (
                  <select aria-label={t("Wie oft?", "How many times?")} value={b.n} onChange={(e) => setze(aendere(programm, ort, { n: Number(e.target.value) }))}>
                    {[2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                      <option key={n} value={n}>
                        {t(`${n}-mal`, `${n} times`)}
                      </option>
                    ))}
                  </select>
                )}
                {b.art === "wenn" && (
                  <select aria-label={t("Wonach soll er sehen?", "What should he check?")} value={b.frage} onChange={(e) => setze(aendere(programm, ort, { frage: e.target.value as Frage }))}>
                    {fragen.map((f) => (
                      <option key={f} value={f}>
                        {fragwort[f]}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              {zeige(b.inhalt, `${ort}.inhalt`, b.art === "wenn" ? t("in „Wenn“", "inside “If”") : t(`in „${worte[b.art]}“`, `inside “${worte[b.art]}”`))}
              {b.art === "wenn" && (
                <>
                  <p className="ep-sonst">{t("sonst", "otherwise")}</p>
                  {zeige(b.sonst, `${ort}.sonst`, t("in „sonst“", "inside “otherwise”"))}
                </>
              )}
            </li>
          );
        })}
        <li>
          <button
            type="button"
            className="ep-hier"
            aria-pressed={hier}
            aria-label={t(`Nächster Block kommt ${wo ? name : "ans Ende"}`, `Next block goes ${wo ? name : "to the end"}`)}
            onClick={() => {
              setWahl(null);
              setListe(wo);
            }}
          >
            <Bild d={ZEICHEN.plus} />
          </button>
        </li>
      </ol>
    );
  };

  return (
    <>
      <div className="ep-kasten" role="group" aria-label={t("Blöcke zum Einsetzen", "Blocks to add")}>
        {kasten.map((b) => (
          <button key={b} type="button" className="ep-block" data-b={b} disabled={voll} onClick={() => dazu(b)}>
            <Bild d={ZEICHEN[b]} />
            {worte[b]}
          </button>
        ))}
      </div>
      <div className="ep-plan">
        <p>
          {t("Dein Programm", "Your program")}
          <button type="button" className="ep-weg" disabled={!programm.length} onClick={weg}>
            {wahl === null ? t("Letzten Block weg", "Remove last block") : t("Block weg", "Remove block")}
          </button>
        </p>
        {zeige(programm, "", "")}
        {!programm.length && <p className="ep-leer">{t("Noch leer. Tipp oben auf einen Block.", "Still empty. Tap a block above.")}</p>}
        {wahl !== null && <p className="ep-leer">{t("Der nächste Block kommt hinter den markierten.", "The next block goes after the marked one.")}</p>}
        {voll && <p className="ep-leer">{t(`${HOECHSTENS} Blöcke, mehr passen nicht hinein.`, `${HOECHSTENS} blocks, no more will fit.`)}</p>}
      </div>
    </>
  );
}
