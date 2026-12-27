import { tx } from "@/lib/sprache";
import type { ParamLog } from "@/lib/competition/api";

const SERIES = [
  { key: 1, label: tx("ε Neugier", "ε Curiosity"), color: "#f59e0b" },
  { key: 2, label: tx("α Lernrate", "α Learning rate"), color: "#38bdf8" },
  { key: 3, label: tx("γ Weitsicht", "γ Foresight"), color: "#a78bfa" },
] as const;

const W = 320;
const H = 110;
const PAD = { l: 26, r: 8, t: 8, b: 18 };

/** Step chart of ε, α and γ over the training episodes (values are held until the next change). */
export const ParamTimeline = ({
  log,
  labels,
  lastEpisode: lastEpisodeProp,
  ariaLabel,
}: {
  log: ParamLog;
  /** Legend texts for ε, α, γ; defaults to German. */
  labels?: [string, string, string];
  /** Right edge of the x axis; defaults to just past the last change. */
  lastEpisode?: number;
  ariaLabel?: string;
}) => {
  const lastEpisode = Math.max(1, lastEpisodeProp ?? log[log.length - 1][0] + 1);
  const series = SERIES.map((s, i) => ({ ...s, label: labels?.[i] ?? s.label }));
  const x = (episode: number) => PAD.l + (episode / lastEpisode) * (W - PAD.l - PAD.r);
  const y = (value: number) => PAD.t + (1 - value) * (H - PAD.t - PAD.b);

  const pathFor = (key: 1 | 2 | 3) => {
    let d = "";
    log.forEach((entry, i) => {
      const px = x(entry[0]);
      d += i === 0 ? `M${px},${y(entry[key])}` : `H${px}V${y(entry[key])}`;
    });
    return `${d}H${x(lastEpisode)}`;
  };

  return (
    <div className="space-y-1">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full max-w-sm"
        role="img"
        aria-label={ariaLabel ?? tx(`Verlauf der Lernparameter über ${lastEpisode} Episoden, ${log.length - 1} Änderungen`, `Learning settings over ${lastEpisode} episodes, ${log.length - 1} changes`)}
      >
        {[0, 0.5, 1].map((v) => (
          <g key={v}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} stroke="currentColor" strokeOpacity={0.15} />
            <text x={PAD.l - 4} y={y(v) + 3} textAnchor="end" fontSize={9} fill="currentColor" fillOpacity={0.6}>
              {v}
            </text>
          </g>
        ))}
        <text x={PAD.l} y={H - 4} fontSize={9} fill="currentColor" fillOpacity={0.6}>0</text>
        <text x={W - PAD.r} y={H - 4} textAnchor="end" fontSize={9} fill="currentColor" fillOpacity={0.6}>
          Episode {lastEpisode}
        </text>
        {series.map((s) => (
          <path key={s.key} d={pathFor(s.key)} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" />
        ))}
      </svg>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {series.map((s) => (
          <span key={s.key} className="inline-flex items-center gap-1">
            <span className="inline-block h-2 w-4 rounded-full" style={{ background: s.color }} />
            {s.label}
          </span>
        ))}
      </div>
    </div>
  );
};
