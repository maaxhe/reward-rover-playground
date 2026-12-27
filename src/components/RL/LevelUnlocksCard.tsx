import { getCourseLevel, getUnlockLevel } from "@/lib/courses";
import type { Stufe } from "@/lib/stufe";
import { Card } from "@/components/ui/card";
import { Check, Lock } from "lucide-react";

type LevelUnlocksCardProps = {
  stufe: Stufe;
  currentLevel: number;
  translate: (de: string, en: string) => string;
};

const FEATURE_LABELS = {
  de: {
    canPlaceWalls: "Mauern platzieren",
    canPlaceRewards: "Belohnungen platzieren",
    canPlacePunishments: "Strafen platzieren",
    canPlacePortals: "Portale nutzen",
    canChangeGridSize: "Gittergröße (mittel)",
    canUseLargeGrid: "Großes Feld",
    canAdjustAlpha: "Lernrate (α)",
    canAdjustGamma: "Weitsicht (γ, Diskontfaktor)",
  },
  en: {
    canPlaceWalls: "Place walls",
    canPlaceRewards: "Place rewards",
    canPlacePunishments: "Place penalties",
    canPlacePortals: "Use portals",
    canChangeGridSize: "Grid size (medium)",
    canUseLargeGrid: "Large board",
    canAdjustAlpha: "Learning rate (α)",
    canAdjustGamma: "Foresight (γ, discount factor)",
  },
};

export function LevelUnlocksCard({ stufe, currentLevel, translate }: LevelUnlocksCardProps) {
  const unlocked = getCourseLevel(stufe, currentLevel).unlockedFeatures;
  // translate(de, en) returns the English text only in English mode.
  const isEnglish = translate("de", "en") === "en";
  const labels = isEnglish ? FEATURE_LABELS.en : FEATURE_LABELS.de;

  const features: Array<[keyof typeof unlocked, string]> = [
    ["canAdjustAlpha", labels.canAdjustAlpha],
    ["canAdjustGamma", labels.canAdjustGamma],
    ["canPlaceRewards", labels.canPlaceRewards],
    ["canPlacePunishments", labels.canPlacePunishments],
    ["canPlaceWalls", labels.canPlaceWalls],
    ["canChangeGridSize", labels.canChangeGridSize],
    ["canUseLargeGrid", labels.canUseLargeGrid],
    ["canPlacePortals", labels.canPlacePortals],
  ];

  return (
    <Card className="border-0 bg-transparent p-0 shadow-none">

      <div className="space-y-2">
        {features.map(([key, label]) => {
          const from = getUnlockLevel(stufe, key);
          if (from === null) return null;
          const isUnlocked = unlocked[key];
          return (
            <div
              key={key}
              className={`flex items-center gap-3 text-xs py-1 ${
                isUnlocked ? "text-foreground" : "text-muted-foreground/70"
              }`}
            >
              {isUnlocked ? (
                <Check className="h-4 w-4 text-primary flex-shrink-0" />
              ) : (
                <Lock className="h-4 w-4 text-muted-foreground/50 flex-shrink-0" />
              )}
              <span className={`flex-1 ${isUnlocked ? "font-medium" : "opacity-75"}`}>
                {label}
              </span>
              {!isUnlocked && (
                <span className="text-[10px] font-medium text-muted-foreground/70 flex-shrink-0 whitespace-nowrap">
                  {translate("ab Level", "at level")} {from}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
