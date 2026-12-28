/** Kleine Strichzeichen auf Knöpfen und Blöcken im Programmierteil */
export const ZEICHEN = {
  vor: "M11 19V4M5 10L11 4L17 10",
  links: "M18 18V10C18 7 16 6 13 6H5M9 1L4 6L9 11",
  rechts: "M4 18V10C4 7 6 6 9 6H17M13 1L18 6L13 11",
  bis: "M3 11H15M11 6L16 11L11 16M20 3V19",
  mal: "M17 5H8C5 5 3 7 3 10M14 1L18 5L14 9M5 17H14C17 17 19 15 19 12M8 21L4 17L8 13",
  immer: "M17 5H8C5 5 3 7 3 10M14 1L18 5L14 9M5 17H14C17 17 19 15 19 12M8 21L4 17L8 13",
  wenn: "M11 20V13M11 13L4 6M11 13L18 6M4 11V6H9M13 6H18V11",
  ja: "M4 12L9 17L18 5",
  nein: "M5 5L17 17M17 5L5 17",
  plus: "M11 4V18M4 11H18",
} as const;

export const Bild = ({ d }: { d: string }) => (
  <svg viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

/** Haken oder Kreuz im Kreis, für Vorlesegeräte mit Wort */
export const Marke = ({ ok, wort }: { ok: boolean; wort: string }) => (
  <i className="ep-marke" data-ok={ok ? "" : undefined}>
    <Bild d={ok ? ZEICHEN.ja : ZEICHEN.nein} />
    <span className="sr-only">{wort}</span>
  </i>
);
