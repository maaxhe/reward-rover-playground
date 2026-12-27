import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getLevelConfig } from "@/lib/levelProgression";
import { LEVEL_OBJECTIVES, type ObjectiveStatus } from "@/lib/levelObjectives";
import type { LevelNumber } from "@/lib/levelProgression";
import { cn } from "@/lib/utils";

interface Props {
  level: LevelNumber;
  status: ObjectiveStatus;
  translate: (de: string, en: string) => string;
  /** Number of finished episodes; used to notice when the player makes no progress. */
  episodes: number;
  /** Replays the step-by-step help popups of this level (null when the level has none). */
  onShowHelp: (() => void) | null;
}

/** After this long without a new finished episode the tip button starts nudging. */
const STUCK_AFTER_MS = 60_000;

export function LevelObjectivePanel({ level, status, translate, episodes, onShowHelp }: Props) {
  const config = getLevelConfig(level);
  // The Greek letter is not in the headline font; it stands next to the dial anyway.
  const title = translate(config.name, config.nameEn).replace(/ \([αγε]\)/, "");
  const hint = LEVEL_OBJECTIVES[level].hint;
  const [hintOpen, setHintOpen] = useState(false);
  const [stuck, setStuck] = useState(false);

  // The tip stays tucked away until needed; a new level starts fresh.
  useEffect(() => {
    setHintOpen(false);
    setStuck(false);
  }, [level]);

  // Stuck = unsolved and no new episode for a minute. Any progress resets the timer.
  useEffect(() => {
    setStuck(false);
    if (status.solved) return;
    const id = window.setTimeout(() => setStuck(true), STUCK_AFTER_MS);
    return () => window.clearTimeout(id);
  }, [level, episodes, status.solved]);

  return (
    <section
      data-tutorial="objective"
      className="space-y-3"
    >
      <h2 className="text-4xl leading-none text-foreground">
        {`Level ${level}: ${title}`}
        {status.solved && <span className="ml-3 text-2xl text-muted-foreground">{translate("gelöst", "solved")}</span>}
      </h2>
      <p>{translate(config.description, config.descriptionEn)}</p>
      <ul className="space-y-1.5">
        {status.requirements.map((req) => (
          <li key={req.id} className={cn("flex items-start gap-2 font-semibold", req.done ? "text-muted-foreground" : "text-foreground")}>
            <span aria-hidden className="mt-[0.2em] grid h-[1.15em] w-[1.15em] flex-shrink-0 place-items-center rounded-full border-2 border-foreground">
              {req.done && <Check className="h-3 w-3" strokeWidth={4} />}
            </span>
            <span>{translate(req.de, req.en)}</span>
          </li>
        ))}
      </ul>
      {!status.solved && (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant={stuck && !hintOpen ? "default" : "outline"}
              className={cn(stuck && !hintOpen && "animate-pulse")}
              onClick={() => setHintOpen((open) => !open)}
              aria-expanded={hintOpen}
            >
              {hintOpen
                ? translate("Tipp verbergen", "Hide tip")
                : stuck
                  ? translate("Komme nicht weiter? Tipp", "Stuck? Get a tip")
                  : translate("Tipp", "Tip")}
            </Button>
            {onShowHelp && (
              <Button type="button" size="sm" variant="outline" onClick={onShowHelp}>
                {translate("Schritt für Schritt erklären", "Walk me through it")}
              </Button>
            )}
          </div>
          {hintOpen && (
            <p className="leading-relaxed">{translate(hint.de, hint.en)}</p>
          )}
        </div>
      )}
    </section>
  );
}
