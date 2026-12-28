import type { ReactNode } from "react";
import { GAERTEN, type Garten as Name, type Lage } from "@/lib/rl/maehen";
import { finde } from "@/lib/rl/mini";
import maehwin from "@/assets/schnitt/maehwin.svg";
import igelBild from "@/assets/schnitt/maehwin-igel.svg";

const BILDER = import.meta.glob<string>("@/assets/schnitt/garten-*.svg", { eager: true, query: "?url", import: "default" });
const bild = (name: string) => Object.entries(BILDER).find(([k]) => k.endsWith(`/garten-${name}.svg`))?.[1] ?? "";

const masse = (name: Name) => {
  const { karte } = GAERTEN[name];
  const b = karte[0].length;
  const h = karte.length;
  // Im Bild ist ein Feld 60 breit, die Holzleiste außen herum 3.
  return { b, h, breit: b * 60 + 6, hoch: h * 60 + 6 };
};

/** Klein für die Auswahl, mit Igel, ohne Fahrer */
export function GartenBild({ name }: { name: Name }) {
  const { b, h, breit, hoch } = masse(name);
  const igel = GAERTEN[name].karte.some((z) => z.includes("I")) ? finde(GAERTEN[name], "I") : null;
  return (
    <span className="ep-klein">
      <img src={bild(name)} alt="" width={breit} height={hoch} loading="lazy" />
      {igel && <img className="ep-igel" src={igelBild} alt="" style={{ left: `${(100 * igel[0]) / b}%`, top: `${(100 * igel[1]) / h}%`, width: `${100 / b}%` }} />}
    </span>
  );
}

interface Props {
  name: Name;
  lage: Lage;
  wer: "maehwin" | "rover";
  /** Dauer eines Schritts in Millisekunden, 0 springt */
  tempo: number;
  label: string;
  /** Gemähte Felder, "x,y" */
  gemaeht?: ReadonlySet<string>;
  wach?: boolean;
  rums?: boolean;
  /** Liegt zwischen Wiese und Fahrer, im Maß des Gartens (ein Feld ist 60 breit) */
  children?: ReactNode;
}

export function Garten({ name, lage, wer, tempo, label, gemaeht, wach, rums, children }: Props) {
  const { b, h, breit, hoch } = masse(name);
  const igel = GAERTEN[name].karte.some((z) => z.includes("I")) ? finde(GAERTEN[name], "I") : null;
  const dauer = { transitionDuration: `${tempo}ms` };
  return (
    <div className="ep-garten" role="img" aria-label={label}>
      <img src={bild(name)} alt="" width={breit} height={hoch} />
      <div className="ep-felder" style={{ inset: `${300 / hoch}% ${300 / breit}%` }}>
        {[...(gemaeht ?? [])].map((s) => {
          const [x, y] = s.split(",").map(Number);
          return (
            <i
              key={s}
              style={{
                left: `${(100 * x) / b}%`,
                top: `${(100 * y) / h}%`,
                width: `${100 / b}%`,
                height: `${100 / h}%`,
                backgroundImage: `url("${bild(`${name}-kurz`)}")`,
                backgroundSize: `${b * 100}% ${h * 100}%`,
                backgroundPosition: `${(100 * x) / (b - 1)}% ${(100 * y) / (h - 1)}%`,
              }}
            />
          );
        })}
        {children && (
          <svg className="ep-spuren" viewBox={`0 0 ${b * 60} ${h * 60}`} aria-hidden="true">
            {children}
          </svg>
        )}
        {igel && <img className={`ep-igel${wach ? " wach" : ""}`} src={igelBild} alt="" style={{ left: `${(100 * igel[0]) / b}%`, top: `${(100 * igel[1]) / h}%`, width: `${100 / b}%` }} />}
        <div className="ep-fahrer" style={{ width: `${100 / b}%`, height: `${100 / h}%`, transform: `translate(${lage.x * 100}%, ${lage.y * 100}%)`, ...dauer }}>
          {wer === "rover" ? (
            <span className="rr-rover" />
          ) : (
            <div style={{ transform: `rotate(${(lage.r - 1) * 90}deg)`, ...dauer }}>
              <img className={rums ? "rums" : ""} src={maehwin} alt="" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
