import { LockIcon } from "./icons";
import React, { useState } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type ParametersPanelProps = {
  explorationRate: number;
  alpha: number;
  gamma: number;
  onExplorationRateChange: (value: number) => void;
  onAlphaChange: (value: number) => void;
  onGammaChange: (value: number) => void;
  /** Level at which a dial opens, null when it is open already. */
  alphaFrom: number | null;
  gammaFrom: number | null;
  /** Years 5 and 6: curiosity is the only dial, without Greek letters. */
  plain?: boolean;
  /** Comparison Mode has its own sliders per rover, so these global ones do nothing there. */
  disabled?: boolean;
  translate: (de: string, en: string) => string;
};

export function ParametersPanel({
  explorationRate,
  alpha,
  gamma,
  onExplorationRateChange,
  onAlphaChange,
  onGammaChange,
  alphaFrom,
  gammaFrom,
  plain = false,
  disabled = false,
  translate,
}: ParametersPanelProps) {
  const alphaLocked = alphaFrom !== null;
  const gammaLocked = gammaFrom !== null;
  // The explanations are useful once, then just noise; one switch shows or hides all three.
  const [showHelp, setShowHelp] = useState(false);

  return (
    <div aria-disabled={disabled} className="relative">
      {disabled && (
        <p className="mb-3 text-sm text-muted-foreground">
          {translate("Im Vergleichsmodus stellst du α, γ und ε direkt bei jedem Rover ein.", "In comparison mode you set α, γ and ε on each rover directly.")}
        </p>
      )}

      <div className={cn("grid gap-x-7 gap-y-4 pr-12", plain ? "max-w-md" : "sm:grid-cols-3", disabled && "pointer-events-none opacity-75")}>
        {/* Exploration Rate */}
        <div data-tutorial="explore" className="space-y-2">
          <div className="flex justify-between items-center">
            <Label className="text-base font-semibold">
              {plain ? translate("Neugier", "Curiosity") : translate("Neugier (ε)", "Curiosity (ε)")}
            </Label>
            <span className="text-base font-bold tabular-nums">
              {Math.round(explorationRate * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={explorationRate}
            onChange={(e) => onExplorationRateChange(e.target.valueAsNumber)}
            disabled={disabled}
            className="input-slider w-full"
            style={{ "--slider-value": explorationRate } as React.CSSProperties}
          />
          {showHelp && <p className="text-sm text-muted-foreground">
            {plain
              ? translate("Wie oft probiert der Rover etwas Neues aus? Bei 100 % fährt er nur noch zufällig herum. Bei 0 % nimmt er immer den Weg, den er kennt.", "How often does the rover try something new? At 100% it only drives around at random. At 0% it always takes the way it knows.")
              : translate("Auch „Exploration“ genannt: Wie oft probiert der Rover etwas Neues aus? Wie im Restaurant: Lieblingsgericht oder mal was anderes?", "Also called “exploration”: how often does the rover try something new? Like in a restaurant: your favourite dish or something different?")}
          </p>}
        </div>

        {/* Alpha (Learning Rate) */}
        {plain ? null : alphaLocked ? (
          <div data-tutorial="alpha" className="flex items-baseline justify-between gap-2 text-sm text-muted-foreground sm:block sm:space-y-1 [&>span]:block">
            <span><LockIcon /> {translate("Lernrate (α)", "Learning rate (α)")}</span>
            <span>{translate(`ab Level ${alphaFrom}`, `at level ${alphaFrom}`)}</span>
          </div>
        ) : (
        <div
          data-tutorial="alpha"
          className="space-y-2"
        >
          <div className="flex justify-between items-center">
            <Label className="text-base font-semibold">
              {translate("Lernrate (α)", "Learning Rate (α)")}
            </Label>
            <span className="text-base font-bold tabular-nums">{alpha.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0.01}
            max={0.5}
            step={0.01}
            value={alpha}
            onChange={(e) => onAlphaChange(e.target.valueAsNumber)}
            disabled={disabled}
            className="input-slider w-full"
            style={{ "--slider-value": alpha / 0.5 } as React.CSSProperties}
          />
          {showHelp && (
            <p className="text-sm text-muted-foreground">
              {translate("Wie schnell lernt der Rover?", "How fast does the rover learn?")}
            </p>
          )}
        </div>
        )}

        {/* Gamma (Discount Factor) */}
        {plain ? null : gammaLocked ? (
          <div data-tutorial="gamma" className="flex items-baseline justify-between gap-2 text-sm text-muted-foreground sm:block sm:space-y-1 [&>span]:block">
            <span><LockIcon /> {translate("Weitsicht (γ)", "Foresight (γ)")}</span>
            <span>{translate(`ab Level ${gammaFrom}`, `at level ${gammaFrom}`)}</span>
          </div>
        ) : (
        <div
          data-tutorial="gamma"
          className="space-y-2"
        >
          <div className="flex justify-between items-center">
            <Label className="text-base font-semibold">
              {translate("Weitsicht (γ)", "Foresight (γ)")}
            </Label>
            <span className="text-base font-bold tabular-nums">{gamma.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={0.99}
            step={0.01}
            value={gamma}
            onChange={(e) => onGammaChange(e.target.valueAsNumber)}
            disabled={disabled}
            className="input-slider w-full"
            style={{ "--slider-value": gamma } as React.CSSProperties}
          />
          {showHelp && <p className="text-sm text-muted-foreground">
            {translate(
              "Auch „Discount-Faktor“ genannt (dasselbe!): Denkt der Rover kurz- oder langfristig?",
              "Also called “discount factor” (the same thing!): does the rover think short or long term?"
            )}
          </p>}
        </div>
        )}
      </div>
      <button
        type="button"
        onClick={() => setShowHelp((v) => !v)}
        aria-pressed={showHelp}
        aria-label={translate("Erklärungen ein- oder ausblenden", "Show or hide explanations")}
        className="absolute right-0 top-0 grid h-11 w-11 place-items-center"
      >
        <span className={cn("grid h-7 w-7 place-items-center rounded-full border-2 border-foreground text-sm font-bold", showHelp && "bg-primary text-primary-foreground")}>?</span>
      </button>
    </div>
  );
}
