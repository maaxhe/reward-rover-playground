import { LockIcon } from "./icons";
import { useState, useCallback, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { RLGame } from "./RLGame";
import { ParametersPanel } from "./ParametersPanel";
import { FeedbackNote } from "./FeedbackNote";
import { LevelLine } from "./LevelLine";
import { CollapsibleTile } from "./CollapsibleTile";
import { LevelUnlocksCard } from "./LevelUnlocksCard";
import { GameLegend } from "./GameLegend";
import { RLGuideButton } from "./RLGuideDialog";
import { useLanguage } from "@/contexts/LanguageContext";
import { LevelProvider } from "@/contexts/LevelContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getUnlockedFeatures } from "@/lib/levelProgression";
import type { LevelNumber } from "@/lib/levelProgression";
import { api } from "@/lib/api";

export function RLGameNew() {
  const { translate } = useLanguage();
  const [explorationRate, setExplorationRate] = useState(0.2);
  const [alpha, setAlpha] = useState(0.1);
  const [gamma, setGamma] = useState(0.85);
  const [mode, setMode] = useState<"levels" | "free">("levels");
  const [comparisonActive, setComparisonActive] = useState(false);
  const [currentLevel, setCurrentLevel] = useState<LevelNumber>(1);
  const [freeModeUnlocked, setFreeModeUnlocked] = useState(false);
  // Highest level the player has unlocked by solving the previous one.
  // Reaches 11 once level 10 is solved, which unlocks Free Mode.
  const [maxUnlockedLevel, setMaxUnlockedLevel] = useState(1);

  const tokenRef = useRef<string | null>(null);
  const [loggedIn, setLoggedIn] = useState(false);

  const MAX_UNLOCK_KEY = "rr-max-unlocked-level";
  const FREE_MODE_KEY = "rr-free-mode-unlocked";

  const readLocalProgress = () => {
    const n = parseInt(window.localStorage.getItem(MAX_UNLOCK_KEY) ?? "1", 10);
    return {
      level: Number.isNaN(n) ? 1 : Math.max(1, Math.min(11, n)),
      freemode: window.localStorage.getItem(FREE_MODE_KEY) === "true",
    };
  };

  // Merge local and server progress (max wins), apply it locally and push it back.
  const syncProgress = useCallback(async (token: string) => {
    try {
      const local = readLocalProgress();
      const merged = await api.updateProgress(token, {
        level: local.level,
        freemode_unlocked: local.freemode ? 1 : 0,
      });
      window.localStorage.setItem(MAX_UNLOCK_KEY, String(merged.level));
      setMaxUnlockedLevel(Math.min(11, Math.max(1, merged.level)));
      if (merged.freemode_unlocked) {
        window.localStorage.setItem(FREE_MODE_KEY, "true");
        setFreeModeUnlocked(true);
      }
    } catch {
      // Offline or token expired: progress stays local, so just keep playing.
    }
  }, []);

  // RLGame owns the login; it tells us whenever the token changes so progress can follow the account.
  const handleAuthTokenChange = useCallback(
    (token: string | null) => {
      tokenRef.current = token;
      setLoggedIn(token !== null);
      if (token) void syncProgress(token);
    },
    [syncProgress],
  );

  // Restore saved progress on mount (after hydration to avoid SSR mismatch).
  useEffect(() => {
    if (typeof window === "undefined") return;
    const storedUnlock = window.localStorage.getItem(MAX_UNLOCK_KEY);
    if (storedUnlock) {
      const n = parseInt(storedUnlock, 10);
      if (!Number.isNaN(n) && n >= 1) setMaxUnlockedLevel(Math.min(11, n));
    }
    if (window.localStorage.getItem(FREE_MODE_KEY) === "true") {
      setFreeModeUnlocked(true);
    }
  }, []);

  // Keep the latest level in a ref so the (stable) solve handler always sees it.
  const currentLevelRef = useRef(currentLevel);
  useEffect(() => {
    currentLevelRef.current = currentLevel;
  }, [currentLevel]);

  // Called from RLGame when the rover reaches the goal in Level Mode.
  const handleLevelSolved = useCallback(() => {
    setMaxUnlockedLevel((prev) => {
      const next = Math.min(11, Math.max(prev, currentLevelRef.current + 1));
      if (next !== prev && typeof window !== "undefined") {
        window.localStorage.setItem(MAX_UNLOCK_KEY, String(next));
        if (tokenRef.current) {
          api.updateProgress(tokenRef.current, { level: next }).catch(() => {});
        }
      }
      return next;
    });
  }, []);

  // Cheat code: type "blauwal" to unlock Free Mode
  useEffect(() => {
    let keySequence = "";
    const handleKeyPress = (e: KeyboardEvent) => {
      keySequence += e.key.toLowerCase();
      if (keySequence.length > 10) {
        keySequence = keySequence.slice(-10);
      }
      if (keySequence.includes("blauwal")) {
        setFreeModeUnlocked(true);
        if (typeof window !== "undefined") {
          window.localStorage.setItem(FREE_MODE_KEY, "true");
        }
        keySequence = "";
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, []);

  const [pwOpen, setPwOpen] = useState(false);
  const [pw, setPw] = useState("");
  const [pwError, setPwError] = useState(false);
  const submitPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.trim().toLowerCase() === "blauwal") {
      setFreeModeUnlocked(true);
      window.localStorage.setItem(FREE_MODE_KEY, "true");
      setPwOpen(false);
      setPw("");
      setPwError(false);
      setMode("free");
    } else {
      setPwError(true);
    }
  };

  const canAccessFreeMode = freeModeUnlocked || maxUnlockedLevel > 10;
  const isLevelMode = mode === "levels";
  const unlockedFeatures = getUnlockedFeatures(currentLevel);
  const goToLevel = (level: number) => {
    const clamped = Math.max(1, Math.min(10, level)) as LevelNumber;
    // Never allow jumping past the highest unlocked level.
    if (clamped > maxUnlockedLevel) return;
    setCurrentLevel(clamped);
  };

  // Wipes saved level/free-mode progress (e.g. from earlier testing) so
  // locking can be re-verified from a clean slate without opening DevTools.
  const resetProgress = () => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(MAX_UNLOCK_KEY);
      window.localStorage.removeItem(FREE_MODE_KEY);
    }
    setMaxUnlockedLevel(1);
    setFreeModeUnlocked(false);
    setCurrentLevel(1);
  };

  const header = (
    <>
      <Link to="/" className="rr-marke" title={translate("Zur Startseite", "To the start page")}>
        <i aria-hidden>R</i>
        <h1>Reward Rover</h1>
      </Link>
      <div className="order-3 flex lg:order-none" role="group" aria-label={translate("Spielart", "Game mode")}>
        <Button
          size="sm"
          variant={isLevelMode ? "default" : "outline"}
          aria-pressed={isLevelMode}
          onClick={() => setMode("levels")}
          className="rounded-r-none"
        >
          {translate("Level", "Levels")}
        </Button>
        <Button
          size="sm"
          variant={isLevelMode ? "outline" : "default"}
          aria-pressed={!isLevelMode}
          onClick={() => (canAccessFreeMode ? setMode("free") : setPwOpen(true))}
          className="-ml-[2px] rounded-l-none"
        >
          {translate("Freies Spiel", "Free Mode")}
          {!canAccessFreeMode && <LockIcon />}
        </Button>
      </div>
      {isLevelMode && <LevelLine current={currentLevel} unlocked={maxUnlockedLevel} onSelect={goToLevel} translate={translate} />}
    </>
  );

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Dialog open={pwOpen} onOpenChange={(o) => { setPwOpen(o); if (!o) { setPw(""); setPwError(false); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{translate("Freies Spiel", "Free Mode")} <LockIcon className="ml-1" /></DialogTitle>
            <DialogDescription>
              {translate(
                "Gib das Passwort ein, oder löse alle 10 Level.",
                "Enter the password, or solve all 10 levels.",
              )}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitPassword} className="flex flex-col gap-3">
            <Input
              type="password"
              autoFocus
              value={pw}
              onChange={(e) => { setPw(e.target.value); setPwError(false); }}
              placeholder={translate("Passwort", "Password")}
              aria-label={translate("Passwort", "Password")}
            />
            {pwError && <p className="text-sm text-destructive" role="alert">{translate("Falsches Passwort.", "Wrong password.")}</p>}
            <Button type="submit">{translate("Freischalten", "Unlock")}</Button>
          </form>
        </DialogContent>
      </Dialog>

      <LevelProvider levelMode={isLevelMode} currentLevel={currentLevel} onLevelSolved={handleLevelSolved} onNextLevel={() => goToLevel(currentLevel + 1)}>
        <RLGame
          explorationRate={explorationRate}
          alpha={alpha}
          gamma={gamma}
          onAuthTokenChange={handleAuthTokenChange}
          onComparisonActiveChange={setComparisonActive}
          header={header}
          headerLinks={
            <>
              <Button asChild size="sm" variant="ghost" className="px-2" data-lehrkraft="">
                <Link to="/klasse">{translate("Klassen-Modus", "Classroom")}</Link>
              </Button>
              <RLGuideButton compact size="sm" variant="ghost" className="px-2" />
            </>
          }
          dials={
            <ParametersPanel
              explorationRate={explorationRate}
              alpha={alpha}
              gamma={gamma}
              onExplorationRateChange={setExplorationRate}
              onAlphaChange={setAlpha}
              onGammaChange={setGamma}
              isLevelMode={isLevelMode}
              canAdjustAlpha={unlockedFeatures.canAdjustAlpha}
              canAdjustGamma={unlockedFeatures.canAdjustGamma}
              disabled={comparisonActive}
              translate={translate}
            />
          }
          extras={
            <>
              <CollapsibleTile id="legend" title={translate("Legende", "Legend")} defaultOpen={false}>
                <GameLegend translate={translate} showPortal={!isLevelMode || unlockedFeatures.canPlacePortals} />
              </CollapsibleTile>
              {isLevelMode && (
                <CollapsibleTile id="unlocks" title={translate("Das schaltest du frei", "What you unlock")} defaultOpen={false}>
                  <LevelUnlocksCard currentLevel={currentLevel} translate={translate} />
                  {!loggedIn && (maxUnlockedLevel > 1 || freeModeUnlocked) && (
                    <button type="button" onClick={resetProgress} className="text-sm underline underline-offset-2">
                      {translate("Fortschritt zurücksetzen", "Reset progress")}
                    </button>
                  )}
                </CollapsibleTile>
              )}
              <div className="border-t-[1.5px] border-foreground/30">
                <FeedbackNote level={isLevelMode ? currentLevel : undefined} translate={translate} />
              </div>
            </>
          }
        />
      </LevelProvider>
      <footer className="mx-auto w-full max-w-[72rem] px-4 pb-28 pt-2 text-sm text-muted-foreground xl:pb-6">
        <Link to="/impressum" className="underline underline-offset-2 hover:text-foreground">
          {translate("Impressum", "Imprint")}
        </Link>
        {" · "}
        <Link to="/datenschutz" className="underline underline-offset-2 hover:text-foreground">
          {translate("Datenschutz", "Privacy")}
        </Link>
        {" · "}
        {translate("Mit Unterstützung von Claude (Anthropic) entwickelt", "Built with the help of Claude (Anthropic)")}
      </footer>
    </div>
  );
}
