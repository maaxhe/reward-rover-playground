import { tx } from "@/lib/sprache";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { competitionApi, type RoomSettings } from "@/lib/competition/api";
import { LEVEL_NUMBERS, levelHasPortals, levelLabel, levelToCustomWorld } from "@/lib/competition/levelWorld";

interface Props {
  code: string;
  hostKey: string;
  settings: RoomSettings;
  seed: number;
  /** Level world picked for this room (1–10) or null for a random world. */
  levelId?: number | null;
  onChanged: () => Promise<void> | void;
  onError: (message: string | null) => void;
}

interface Row {
  key: keyof RoomSettings;
  label: string;
  hint: string;
  min: number;
  max: number;
  step: number;
  unit?: string;
}

/** Rough time a full budget takes at normal (not "Schnell") speed: ~3.5 steps/s, episodes of ≈ 0.9 × tiles steps. */
const estimateMinutes = (s: RoomSettings) => {
  const minutes = (s.episodeBudget * s.size * s.size * 0.9) / 3.5 / 60;
  return tx(`Im normalen Tempo dauert das etwa ${minutes < 1 ? "unter 1" : Math.round(minutes * 2) / 2} Min (grobe Schätzung).`, `At normal speed this takes about ${minutes < 1 ? "less than 1" : Math.round(minutes * 2) / 2} min (rough estimate).`);
};

/** Lobby-only world and round settings. Edits are applied (debounced) so the preview next to it stays live. */
export const SettingsPanel = ({ code, hostKey, settings, seed, levelId = null, onChanged, onError }: Props) => {
  const [draft, setDraft] = useState<RoomSettings | null>(null);
  const [seedInput, setSeedInput] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const shown = draft ?? settings;
  const fixedWorld = levelId !== null;

  const rows: Row[] = [
    { key: "trainingMinutes", label: tx("Trainingszeit", "Training time"), hint: tx("Wie lange dürfen alle üben?", "How long may everybody practice?"), min: 1, max: 30, step: 1, unit: tx("Min", "min") },
    { key: "episodeBudget", label: tx("Versuche pro Rover", "Attempts per rover"), hint: tx("Weniger Versuche: Die drei Regler zählen mehr.", "Fewer attempts: the three dials matter more."), min: 10, max: 500, step: 10 },
    { key: "size", label: tx("Feldgröße", "Board size"), hint: tx("Größere Welten sind schwerer zu lernen.", "Larger worlds are harder to learn."), min: 5, max: 12, step: 1 },
    { key: "obstacles", label: tx("Mauern", "Walls"), hint: tx("Mehr Mauern: verwinkelter.", "More walls: more twists and turns."), min: 0, max: Math.floor(shown.size * shown.size * 0.3), step: 1 },
    { key: "rewards", label: tx("Belohnungen", "Rewards"), hint: tx("Verlockende Umwege.", "Tempting detours."), min: 0, max: 12, step: 1 },
    { key: "punishments", label: tx("Strafen", "Penalties"), hint: tx("Fallen auf dem Weg.", "Traps along the way."), min: 0, max: 12, step: 1 },
    { key: "minDistance", label: tx("Abstand vom Start zum Ziel", "Distance from start to goal"), hint: tx("Mindestlänge des Wegs (Felder).", "Minimum length of the route (tiles)."), min: 2, max: 2 * shown.size - 4, step: 1 },
  ];

  const apply = (patch: Partial<RoomSettings> & { reroll?: boolean; seed?: number }) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      try {
        await competitionApi.updateSettings(code, hostKey, patch);
        onError(null);
      } catch (e) {
        onError(e instanceof Error ? e.message : tx("Fehler", "Error"));
      }
      await onChanged();
      setDraft(null);
    }, 450);
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  const pickLevel = async (level: number | null) => {
    clearTimeout(timer.current);
    try {
      if (level === null) await competitionApi.updateSettings(code, hostKey, { ...shown, levelId: null, reroll: true });
      else await competitionApi.setCustomWorld(code, hostKey, levelToCustomWorld(level), level, shown);
      onError(null);
    } catch (e) {
      onError(e instanceof Error ? e.message : tx("Fehler", "Error"));
    }
    await onChanged();
    setDraft(null);
  };

  const change = (key: keyof RoomSettings, value: number) => {
    const next = { ...shown, [key]: value };
    setDraft(next);
    apply(next);
  };

  return (
    <Card className="space-y-4 rounded-2xl bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold">{tx("Einstellungen", "Settings")}</h2>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            setDraft(shown);
            apply({ ...shown, reroll: true });
          }}
        >
          {tx("Welt neu würfeln", "Roll a new world")}
        </Button>
      </div>

      <div className="space-y-2">
        <Label htmlFor="world-source" className="font-semibold">{tx("Welt", "World")}</Label>
        <select
          id="world-source"
          className="h-11 w-full rounded-md border border-input bg-background px-3 text-base"
          value={levelId ?? ""}
          onChange={(e) => pickLevel(e.target.value === "" ? null : Number(e.target.value))}
        >
          <option value="">{tx("Zufällige Welt (unten einstellbar)", "Random world (adjustable below)")}</option>
          {LEVEL_NUMBERS.map((n) => (
            <option key={n} value={n}>
              Level {n}: {levelLabel(n)}{levelHasPortals(n) ? tx(" (ohne Portale)", " (without portals)") : ""}
            </option>
          ))}
        </select>
        {fixedWorld && (
          <p className="text-xs text-muted-foreground">
            {tx("Feste Welt aus dem Level-Modus: Größe, Mauern, Belohnungen und Strafen sind vorgegeben. Zeit und Versuche kannst du weiter ändern.", "Fixed world from level mode: size, walls, rewards and penalties are given. You can still change time and attempts.")}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {rows.map((row) => (
          <div key={row.key} className="space-y-1">
            <div className="flex items-baseline justify-between">
              <Label htmlFor={`s-${row.key}`} className="font-semibold">{row.label}</Label>
              <span className="text-sm tabular-nums">
                {row.key === "size" ? `${shown.size}×${shown.size}` : `${shown[row.key]}${row.unit ? ` ${row.unit}` : ""}`}
              </span>
            </div>
            <Slider
              id={`s-${row.key}`}
              value={[Math.min(row.max, Math.max(row.min, shown[row.key]))]}
              min={row.min}
              max={row.max}
              step={row.step}
              disabled={fixedWorld && row.key !== "trainingMinutes" && row.key !== "episodeBudget"}
              onValueChange={(v) => change(row.key, v[0])}
            />
            <p className="text-xs text-muted-foreground">
              {row.key === "episodeBudget" ? `${row.hint} ${estimateMinutes(shown)}` : row.hint}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-end gap-3 border-t border-border pt-3">
        <div className="space-y-1">
          <Label htmlFor="seed" className="text-sm font-semibold">{tx("Welt-Nummer (Seed)", "World number (seed)")}</Label>
          <Input
            id="seed"
            inputMode="numeric"
            className="w-44 tabular-nums md:text-base"
            placeholder={String(seed)}
            value={seedInput}
            onChange={(e) => setSeedInput(e.target.value.replace(/\D/g, "").slice(0, 10))}
          />
        </div>
        <Button
          variant="outline"
          size="sm"
          disabled={!seedInput || fixedWorld}
          onClick={() => {
            setDraft(shown);
            apply({ ...shown, seed: Number(seedInput) });
            setSeedInput("");
          }}
        >
          {tx("Laden", "Load")}
        </Button>
        <p className="basis-full text-xs text-muted-foreground">
          {tx("Aktuelle Welt:", "Current world:")} <b className="tabular-nums">{seed}</b>{tx(". Dieselbe Nummer und dieselben Einstellungen ergeben immer dieselbe Welt, z. B. für die nächste Klasse.", ". The same number and the same settings always give the same world, for example for the next class.")}
        </p>
      </div>
    </Card>
  );
};
