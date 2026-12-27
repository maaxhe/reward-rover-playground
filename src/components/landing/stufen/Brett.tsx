import type { ReactNode } from "react";
import { feld, type MiniWelt } from "@/lib/rl/mini";

interface Props {
  welt: MiniWelt;
  rover: [number, number];
  /** Zugedeckte Felder zeigen nur ein Fragezeichen. */
  offen?: (x: number, y: number) => boolean;
  /** Felder, auf denen der Rover schon war */
  spur?: (x: number, y: number) => boolean;
  gleiten?: boolean;
  label: string;
  onFeld?: (x: number, y: number) => void;
  /** Oberstufe: am Ziel liegt ein großer Schatz, daneben ein kleiner. */
  schatz?: boolean;
}

const ZEICHEN: Record<string, ReactNode> = {
  Z: <span className="rr-goal" />,
  B: <span className="rr-candy" />,
};
const SCHATZ: Record<string, ReactNode> = {
  Z: <span className="rr-goal rr-schatz-gross" />,
  K: <span className="rr-candy rr-schatz-klein" />,
};

/** Dasselbe Aussehen wie im Spiel, aber in der Breite flexibel und ohne Regler. */
export function Brett({ welt, rover, offen, spur, gleiten = true, label, onFeld, schatz }: Props) {
  const breite = welt.karte[0].length;
  const hoehe = welt.karte.length;
  return (
    <div className="st-brett rr-tisch" role="img" aria-label={label} style={{ gridTemplateColumns: `repeat(${breite}, minmax(0, 1fr))`, maxWidth: `${breite * 4.1}rem` }}>
      {welt.karte.flatMap((zeile, y) =>
        [...zeile].map((_, x) => {
          const f = feld(welt, x, y);
          const auf = !offen || offen(x, y);
          return (
            <div
              key={`${x}-${y}`}
              className={`rr-cell st-feld${!auf ? " zu" : f === "#" ? " rr-wall" : ""}${auf && spur?.(x, y) ? " spur" : ""}`}
              onClick={onFeld ? () => onFeld(x, y) : undefined}
            >
              {auf ? (schatz ? SCHATZ : ZEICHEN)[f] : "?"}
            </div>
          );
        }),
      )}
      <div
        className="st-rover"
        style={{
          width: `${100 / breite}%`,
          height: `${100 / hoehe}%`,
          transform: `translate(${rover[0] * 100}%, ${rover[1] * 100}%)`,
          transition: gleiten ? undefined : "none",
        }}
      >
        <span className="rr-rover" />
      </div>
    </div>
  );
}
