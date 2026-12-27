import { useState } from "react";
import { useLocation } from "react-router-dom";
import { EN as en, tx, wechsleSprache } from "@/lib/sprache";
import { currentTheme, setTheme, type Theme } from "@/lib/theme";
import "./CoxilabLeiste.css";

// Identische Umsteigeleiste auf jeder Seite (Vorlage: coxilab-stile/leiste/leiste.css): Rückweg zu coxilab.de, Umsteigen, Hell/Dunkel.
const LINIEN = [
  { id: "d", name: "Dilemma", href: "https://coxilab.de/dilemma/", farbe: "#e3b23c" },
  { id: "p", name: tx("KI-Berufs-Puzzle", "AI Jobs Puzzle"), href: "https://coxilab.de/jobs/", farbe: "#9a86dc" },
  { id: "r", name: "Reward Rover", href: "https://rover.coxilab.de/", farbe: "#5cb68e" },
  { id: "h", name: "Handzeichen", href: "https://coxilab.de/handzeichen/", farbe: "#ea425b" },
  { id: "c", name: "Mähwin", href: "https://coxilab.de/maehwin/", farbe: "#7fae52" },
  { id: "m", name: tx("KI und Medizin", "AI in Medicine"), href: "https://coxilab.de/medizin/", farbe: "#ef8f6b" },
  { id: "a", name: tx("Artikel", "Articles"), href: "https://maximilianherrmann.com/blog/", farbe: "#5aaed6" },
];

const Sonne = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);
const Mond = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" />
  </svg>
);

export const CoxilabLeiste = () => {
  const { pathname } = useLocation();
  const [theme, setT] = useState<Theme>(currentTheme());
  // Auf dem Beamer und im laufenden Klassenspiel braucht jeder den ganzen Bildschirm.
  if (pathname.startsWith("/klasse/beamer") || pathname.startsWith("/klasse/play")) return null;
  const wahl = (t: Theme) => {
    setTheme(t);
    setT(t);
  };
  const liste = (
    <ul>
      {LINIEN.map((l) => (
        <li key={l.id}>
          <a href={l.href} {...(l.id === "a" ? { target: "_blank", rel: "noopener" } : {})} aria-current={l.id === "r" ? "page" : undefined}>
            <i style={{ background: l.farbe }} aria-hidden="true">{l.id.toUpperCase()}</i>
            <span>{l.name}</span>
          </a>
        </li>
      ))}
    </ul>
  );
  return (
    <nav className="cx-leiste" aria-label="coxilab">
      <a className="cx-zurueck" href="https://coxilab.de/"><i aria-hidden="true">←</i><span>coxilab</span></a>
      <span className="cx-info">{en ? "Switch to:" : "Umsteigen:"}</span>
      {liste}
      <button type="button" className="cx-sprache" lang={en ? "de" : "en"} aria-label={en ? "Auf Deutsch lesen" : "Read in English"} onClick={() => wechsleSprache(en ? "de" : "en")}>
        <b>{en ? "Deutsch" : "English"}</b><i>{en ? "DE" : "EN"}</i>
      </button>
      <div className="cx-theme" role="group" aria-label={en ? "Color scheme" : "Farbschema"}>
        <button type="button" aria-pressed={theme === "light"} onClick={() => wahl("light")} title={en ? "Light" : "Hell"}>
          <Sonne /><span>{en ? "Light" : "Hell"}</span>
        </button>
        <button type="button" aria-pressed={theme === "dark"} onClick={() => wahl("dark")} title={en ? "Dark" : "Dunkel"}>
          <Mond /><span>{en ? "Dark" : "Dunkel"}</span>
        </button>
      </div>
    </nav>
  );
};
