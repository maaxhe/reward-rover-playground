import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { UnlockedFeatures } from "@/lib/levelProgression";
import type { Mode } from "@/lib/rl/types";
import { SIMULATION_SPEEDS, type SimulationSpeed } from "@/lib/rl/simulation";
import type { PlaceableTile, PlaygroundState, RandomModeState } from "./RLGame";
import { Pause, Play, RotateCcw, Undo2 } from "lucide-react";

type PlaygroundControlsProps = {
  state: PlaygroundState;
  onStart: () => void;
  onPause: () => void;
  onStep: () => void;
  onReset: () => void;
  onUndo: () => void;
  canUndo: boolean;
  onReplay?: () => void;
  isReplaying?: boolean;
  onStopReplay?: () => void;
  simulationSpeed: SimulationSpeed;
  onSimulationSpeedChange: (speed: SimulationSpeed) => void;
  translate: (de: string, en: string) => string;
};

const TOOLS = [
  { type: "obstacle", shape: "rr-wall", unlock: "canPlaceWalls", de: "Mauer", en: "Wall" },
  { type: "reward", shape: "rr-candy", unlock: "canPlaceRewards", de: "Belohnung", en: "Reward" },
  { type: "punishment", shape: "rr-trap", unlock: "canPlacePunishments", de: "Strafe", en: "Penalty" },
  { type: "portal", shape: "rr-portal", unlock: "canPlacePortals", de: "Portal", en: "Portal" },
] as const;

/** Start, step and reset. Below xl they sit in the fixed bar at the bottom of the screen instead (RLGame). */
const DriveButtons = ({
  running,
  onStart,
  onPause,
  onStep,
  onReset,
  translate,
}: { running: boolean } & Pick<PlaygroundControlsProps, "onStart" | "onPause" | "onStep" | "onReset" | "translate">) => (
  <div className="hidden gap-2 xl:flex">
    <Button data-tutorial="start" size="lg" className="min-w-[8rem] px-5 text-base" onClick={running ? onPause : onStart}>
      {running ? <Pause /> : <Play />}
      {running ? translate("Pause", "Pause") : translate("Start", "Start")}
    </Button>
    <Button size="lg" variant="outline" className="px-4" onClick={onStep}>
      {translate("Schritt", "Step")}
    </Button>
    <Button size="lg" variant="outline" className="px-4" onClick={onReset}>
      <RotateCcw />
      {translate("Zurück", "Reset")}
    </Button>
  </div>
);

export const PlaygroundControls = ({
  state,
  onStart,
  onPause,
  onStep,
  onReset,
  onUndo,
  canUndo,
  onReplay,
  isReplaying = false,
  onStopReplay,
  simulationSpeed,
  onSimulationSpeedChange,
  translate,
}: PlaygroundControlsProps) => (
  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
    <DriveButtons running={state.isRunning} onStart={onStart} onPause={onPause} onStep={onStep} onReset={onReset} translate={translate} />
    <div className="flex flex-wrap items-center gap-x-1 gap-y-2">
      <span className="mr-2 text-sm font-semibold" id="rr-tempo">{translate("Tempo", "Speed")}</span>
      <div className="flex" role="group" aria-labelledby="rr-tempo">
        {SIMULATION_SPEEDS.map((option) => (
          <Button
            key={option.key}
            variant={simulationSpeed === option.key ? "default" : "outline"}
            size="sm"
            aria-pressed={simulationSpeed === option.key}
            onClick={() => onSimulationSpeedChange(option.key)}
            className="-ml-[2px] rounded-none px-2.5 first:ml-0 first:rounded-l-[4px] last:rounded-r-[4px]"
          >
            {option.label}
          </Button>
        ))}
      </div>
      <Button variant="ghost" size="sm" className="px-2" onClick={onUndo} disabled={!canUndo} aria-label={translate("Rückgängig", "Undo")} title={translate("Rückgängig", "Undo")}>
        <Undo2 />
      </Button>
      {onReplay && onStopReplay && (
        <Button variant={isReplaying ? "default" : "ghost"} size="sm" className="px-2" onClick={isReplaying ? onStopReplay : onReplay}>
          {isReplaying ? translate("Stopp", "Stop") : translate("Replay", "Replay")}
        </Button>
      )}
    </div>
  </div>
);

type BuildToolsProps = {
  placementMode: PlaceableTile;
  onPlacementModeChange: (type: PlaceableTile) => void;
  translate: (de: string, en: string) => string;
  levelMode: boolean;
  unlockedFeatures: UnlockedFeatures | null;
};

/** What can be put on the board, shown as the same paper pieces that then lie there. */
export const BuildTools = ({ placementMode, onPlacementModeChange, translate, levelMode, unlockedFeatures }: BuildToolsProps) => {
  const tools = TOOLS.filter((tool) => !levelMode || unlockedFeatures?.[tool.unlock]);
  if (tools.length === 0) return null;
  return (
    <section data-tutorial="tools" className="pb-5">
      <h3 className="mb-2 text-base font-semibold">{translate("Bauen: Teil wählen, dann aufs Feld tippen", "Build: pick a piece, then tap the board")}</h3>
      <div className="grid grid-cols-4 gap-2">
        {tools.map((tool) => (
          <button
            key={tool.type}
            type="button"
            data-tutorial={`tool-${tool.type}`}
            aria-pressed={placementMode === tool.type}
            onClick={() => onPlacementModeChange(tool.type)}
            className="rr-teil"
          >
            <span className={cn("rr-teil-bild", tool.type === "obstacle" ? "rr-wall" : "rr-cell")} aria-hidden>
              {tool.type !== "obstacle" && <span className={tool.shape} />}
            </span>
            {translate(tool.de, tool.en)}
          </button>
        ))}
      </div>
    </section>
  );
};

type RandomControlsProps = {
  state: RandomModeState;
  onStart: () => void;
  onPause: () => void;
  onStep: () => void;
  onReset: () => void;
  translate: (de: string, en: string) => string;
};

export const RandomControls = ({
  state,
  onStart,
  onPause,
  onStep,
  onReset,
  translate,
}: RandomControlsProps) => (
  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
    <DriveButtons running={state.isRunning} onStart={onStart} onPause={onPause} onStep={onStep} onReset={onReset} translate={translate} />
  </div>
);

type ControlBarProps = {
  mode: Mode;
  onModeChange: (mode: Mode) => void;
  translate: (de: string, en: string) => string;
  /** Level Mode only ever shows Playground — Random/Comparison would bypass level gating. */
  levelMode?: boolean;
  /** Years 5 and 6: no Comparison Mode, it is all about learning rate and foresight. */
  plain?: boolean;
};

export const ControlBar = ({
  mode,
  onModeChange,
  translate,
  levelMode = false,
  plain = false,
}: ControlBarProps) => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  if (levelMode) return null;

  const modes: { key: Mode; label: string }[] = [
    { key: "playground", label: translate("Spielfeld", "Playground") },
    { key: "random", label: translate("Zufallsmodus", "Random Mode") },
    ...(plain ? [] : [{ key: "comparison" as const, label: translate("Vergleichsmodus", "Comparison Mode") }]),
  ] as const;

  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      {modes.map((m) => (
        <Button
          key={m.key}
          size="sm"
          variant={mode === m.key ? "default" : "outline"}
          aria-pressed={mode === m.key}
          disabled={isMobile && m.key !== "playground"}
          onClick={() => onModeChange(m.key)}
        >
          {m.label}
        </Button>
      ))}
      {isMobile && (
        <p className="text-sm text-muted-foreground">
          {translate("Zufall und Vergleich brauchen einen großen Bildschirm.", "Random and comparison need a large screen.")}
        </p>
      )}
    </div>
  );
};
