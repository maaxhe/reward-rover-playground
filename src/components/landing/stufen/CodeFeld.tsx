import { Fragment, useLayoutEffect, useRef, type KeyboardEvent } from "react";

interface Props {
  code: string;
  setze: (code: string) => void;
  los: () => void;
  aktiv: number | null;
  fehler: number | null;
  label: string;
}

const TEILE = /(#.*)|("[^"\n]*"|'[^'\n]*')|\b(for|in|if|elif|else|while|def|return|and|or|not|pass|break|continue|True|False)\b|\b(\d+(?:\.\d+)?)\b|([A-Za-zÄÖÜäöüß_][\wÄÖÜäöüß]*)(?=\()/g;
const ART = ["r", "s", "k", "z", "n"];
function faerbe(zeile: string) {
  const r = [];
  let ab = 0;
  for (const m of zeile.matchAll(TEILE)) {
    r.push(zeile.slice(ab, m.index), <span key={m.index} className={ART[m.slice(1).findIndex((x) => x !== undefined)]}>{m[0]}</span>);
    ab = m.index + m[0].length;
  }
  return [...r, zeile.slice(ab)];
}

/** Codefeld mit Zeilennummern und Farben: ein durchsichtiges Textfeld über dem gefärbten Text. Einrücken wie bei Mähwin auf coxilab.de. */
export function CodeFeld({ code, setze, los, aktiv, fehler, label }: Props) {
  const feld = useRef<HTMLTextAreaElement>(null);
  /** Nach einer eigenen Änderung (Enter, Tab) muss die Schreibmarke wieder an ihre Stelle. */
  const marke = useRef<number | null>(null);
  /** Esc, dann Tab: So kommt man mit der Tastatur wieder aus dem Feld heraus. */
  const raus = useRef(false);
  useLayoutEffect(() => {
    if (marke.current !== null) feld.current?.setSelectionRange(marke.current, marke.current);
    marke.current = null;
  }, [code]);

  const ersetze = (text: string, von: number, bis: number) => {
    marke.current = von + text.length;
    setze(code.slice(0, von) + text + code.slice(bis));
  };
  const taste = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const { selectionStart: von, selectionEnd: bis } = e.currentTarget;
    const zeile = code.slice(code.lastIndexOf("\n", von - 1) + 1, von);
    if (e.key === "Enter") {
      e.preventDefault();
      if (e.metaKey || e.ctrlKey) los();
      else ersetze(`\n${zeile.match(/^ */)?.[0] ?? ""}${/:\s*(#.*)?$/.test(zeile) ? "    " : ""}`, von, bis);
    } else if (e.key === "Backspace" && von === bis && /^( {4})+$/.test(zeile)) {
      e.preventDefault();
      ersetze("", von - 4, von);
    } else if (e.key === "Tab" && !e.shiftKey && !raus.current) {
      e.preventDefault();
      ersetze("    ", von, bis);
    }
    if (e.key === "Escape") raus.current = true;
    else if (e.key !== "Tab") raus.current = false;
  };

  const zeilen = code.split("\n");
  return (
    <div className="ep-code">
      <pre aria-hidden="true">
        {zeilen.map((z, i) => (
          <Fragment key={i}>
            <span className={`zeile${aktiv === i + 1 ? " laeuft" : ""}${fehler === i + 1 ? " fehler" : ""}`} data-nr={i + 1}>
              {faerbe(z)}
              {"\n"}
            </span>
          </Fragment>
        ))}
      </pre>
      <textarea ref={feld} aria-label={label} value={code} spellCheck={false} autoCapitalize="off" autoComplete="off" autoCorrect="off" wrap="off" onChange={(e) => setze(e.target.value)} onKeyDown={taste} />
    </div>
  );
}
