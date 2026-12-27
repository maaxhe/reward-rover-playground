import { getLevelConfig, type LevelNumber } from "@/lib/levelProgression";
import { cn } from "@/lib/utils";

interface Props {
  current: LevelNumber;
  /** Highest level that is open; 11 once all ten are solved. */
  unlocked: number;
  onSelect: (level: number) => void;
  translate: (de: string, en: string) => string;
}

/** The ten levels as stops on the green line. The rover waits at the current one. */
export function LevelLine({ current, unlocked, onSelect, translate }: Props) {
  return (
    <nav aria-label={translate("Level wählen", "Choose a level")} className="rr-strecke">
      <ol>
        {Array.from({ length: 10 }, (_, i) => {
          const level = (i + 1) as LevelNumber;
          const config = getLevelConfig(level);
          const locked = level > unlocked;
          const name = translate(`Level ${level}: ${config.name}`, `Level ${level}: ${config.nameEn}`);
          return (
            <li key={level} className={cn(level < unlocked && "ist-geschafft")}>
              <button
                type="button"
                disabled={locked}
                aria-current={level === current ? "step" : undefined}
                aria-label={locked ? translate(`${name}, noch zu`, `${name}, still locked`) : name}
                title={locked ? translate(`Level ${level} geht auf, wenn du Level ${level - 1} gelöst hast.`, `Level ${level} opens once you solve level ${level - 1}.`) : name}
                onClick={() => onSelect(level)}
              >
                {level === current && <span className="rr-rover" aria-hidden />}
                <span className="halt">{level}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
