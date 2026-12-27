import { tx } from "@/lib/sprache";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { CompetitionBoard, useTileSize } from "@/components/RL/CompetitionBoard";
import { stepPlayground } from "@/lib/rl/playgroundStep";
import type { PlaygroundState } from "@/lib/rl/types";
import { competitionApi, sessionStore, type LeaderboardRow, type ParamLog, type Replay, type SubmitResult, type TotalsRow, type VoteState } from "@/lib/competition/api";
import { runTest, worldToState, type CompetitionWorld } from "@/lib/competition/world";
import { ClassroomShell, Leaderboard, TotalsCard, formatCountdown } from "./shared";
import { PlayerVoteCard } from "./VoteCard";
import { GuidedTour, markTourSeen, tourAlreadySeen } from "./GuidedTour";
import { RealRobotsCard } from "@/components/RL/RealRobots";
import { ReplayBoard } from "./ReplayBoard";
import { TrainingStats, type EpisodeRecord, type TestRecord } from "./TrainingStats";
import { shortestPathLength } from "@/lib/levelObjectives";
import { useRoom, useTick } from "./useRoom";

/** Normal speed is one step per 280 ms so students can follow the rover; "Schnell" is ~15x faster, not instant. */
const SLOW_TICK_MS = 280;
const FAST_TICK_MS = 100;
const FAST_STEPS_PER_TICK = 6;
const SUBMIT_EVERY_MS = 3000;
/** How often (in episodes) the greedy test score is sampled for the statistics chart. */
const TEST_SNAPSHOT_EVERY = 2;

const ClassroomPlay = () => {
  const { code = "" } = useParams();
  const session = useMemo(() => sessionStore.getPlayer(code), [code]);
  const { room, error, serverNow } = useRoom(code, session);
  useTick(500);

  if (!session) {
    return (
      <ClassroomShell>
        <p className="mb-4">{tx("Du bist diesem Raum noch nicht beigetreten.", "You haven't joined this room yet.")}</p>
        <Button asChild>
          <Link to={`/klasse?code=${code}`}>{tx("Jetzt beitreten", "Join now")}</Link>
        </Button>
      </ClassroomShell>
    );
  }
  if (!room) {
    return <ClassroomShell>{error ? <p className="text-destructive">{error === "Room not found" ? tx("Raum nicht gefunden. Ist der Code richtig?", "Room not found. Is the code correct?") : error}</p> : <p>{tx("Lade Raum…", "Loading room…")}</p>}</ClassroomShell>;
  }
  if (!room.me) {
    return (
      <ClassroomShell>
        <p className="mb-4">{tx("Du wurdest aus diesem Raum entfernt.", "You were removed from this room.")}</p>
        <Button asChild>
          <Link to="/klasse">{tx("Zurück", "Back")}</Link>
        </Button>
      </ClassroomShell>
    );
  }

  return (
    <ClassroomShell wide>
      <Trainer
        key={`${room.round}-${room.seed}`}
        round={room.round}
        code={code}
        session={session}
        world={room.world}
        phase={room.phase}
        episodeBudget={room.episodeBudget}
        remainingMs={room.trainingEndsAt - (room.pausedAt ?? serverNow())}
        paused={Boolean(room.pausedAt)}
        leaderboard={room.leaderboard}
        meId={room.me.id}
        meName={room.me.name}
        myRank={room.me.rank}
        playerCount={room.playerCount}
        totals={room.totals ?? null}
        vote={room.vote ?? null}
      />
    </ClassroomShell>
  );
};

interface TrainerProps {
  code: string;
  round: number;
  session: { playerId: string; token: string };
  world: CompetitionWorld;
  phase: "lobby" | "training" | "finished";
  episodeBudget: number;
  remainingMs: number;
  paused: boolean;
  leaderboard: LeaderboardRow[];
  meId: string;
  meName: string;
  myRank: number | null;
  playerCount: number;
  totals: TotalsRow[] | null;
  vote: VoteState | null;
}

/** From tablet width on, the controls sit next to the board (leaves ~380 px for them). */
const TABLET_MIN_WIDTH = 768;
const reservedWidth = (w: number) => (w >= TABLET_MIN_WIDTH ? 440 : 48);

const Trainer = ({ code, round, session, world, phase, episodeBudget, remainingMs, paused, leaderboard, meId, meName, myRank, playerCount, totals, vote }: TrainerProps) => {
  const tileSize = useTileSize(world.size, 52, reservedWidth, 200);
  const stateRef = useRef<PlaygroundState>(worldToState(world));
  const [view, setView] = useState<PlaygroundState>(stateRef.current);
  const usedBase = useRef(sessionStore.getUsedEpisodes(code, round));
  const [params, setParams] = useState({ explorationRate: 0.3, alpha: 0.3, gamma: 0.9 });
  const paramsRef = useRef(params);
  paramsRef.current = params;
  // Which ε/α/γ each episode ran with, as [fromEpisode, ε, α, γ] entries (only when something changed). Sent along with the result.
  const paramLog = useRef<ParamLog>([]);
  const [tourStep, setTourStep] = useState<number | null>(() => (tourAlreadySeen() ? null : 0));
  const closeTour = () => {
    markTourSeen();
    setTourStep(null);
  };
  const [running, setRunning] = useState(false);
  // Off by default: at full speed the whole episode budget is gone in seconds and the training time stops mattering.
  const [fast, setFast] = useState(false);
  const [showArrows, setShowArrows] = useState(true);
  const [serverResult, setServerResult] = useState<SubmitResult | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [selected, setSelected] = useState<LeaderboardRow | null>(null);
  const [replay, setReplay] = useState<Replay | null>(null);
  const [replayError, setReplayError] = useState<string | null>(null);
  // Per-attempt training log for the statistics card (the engine itself only keeps the last 20 runs).
  const episodeLog = useRef<EpisodeRecord[]>([]);
  const testLog = useRef<TestRecord[]>([]);
  const [stats, setStats] = useState<{ episodes: EpisodeRecord[]; tests: TestRecord[] }>({ episodes: [], tests: [] });
  const shortest = useMemo(() => shortestPathLength(worldToState(world).grid, world.agent, world.goal), [world]);

  const used = usedBase.current + view.episode;
  const budgetLeft = Math.max(0, episodeBudget - used);
  const trainingOpen = phase === "training" && remainingMs > 0;
  const canTrain = trainingOpen && !paused && budgetLeft > 0;

  // ── Training loop ──────────────────────────────────────────────────────────
  const lastSubmittedEpisode = useRef(-1);
  useEffect(() => {
    if (!running || !canTrain) return;
    const id = setInterval(() => {
      let s = stateRef.current;
      const n = fast ? FAST_STEPS_PER_TICK : 1;
      let logged = false;
      for (let i = 0; i < n; i += 1) {
        if (usedBase.current + s.episode >= episodeBudget) break;
        const before = s.episode;
        s = stepPlayground({ ...s, isRunning: true }, { ...paramsRef.current, consumeRewards: true, autoRestart: true, directionBias: null }).nextState;
        if (s.episode > before) {
          const run = s.episodeHistory[s.episodeHistory.length - 1];
          episodeLog.current.push({ episode: s.episode, steps: run.steps, reward: Math.round(run.reward) });
          const p = paramsRef.current;
          const entry: ParamLog[number] = [s.episode - 1, round2(p.explorationRate), round2(p.alpha), round2(p.gamma)];
          const lastEntry = paramLog.current[paramLog.current.length - 1];
          if (!lastEntry || lastEntry[1] !== entry[1] || lastEntry[2] !== entry[2] || lastEntry[3] !== entry[3]) paramLog.current.push(entry);
          if (s.episode % TEST_SNAPSHOT_EVERY === 0) {
            const t = runTest(world, s.qTable);
            testLog.current.push({ episode: s.episode, reward: t.totalReward, reachedGoal: t.reachedGoal });
          }
          logged = true;
        }
      }
      stateRef.current = s;
      setView(s);
      if (logged) setStats({ episodes: [...episodeLog.current], tests: [...testLog.current] });
      if (usedBase.current + s.episode >= episodeBudget) setRunning(false);
    }, fast ? FAST_TICK_MS : SLOW_TICK_MS);
    return () => clearInterval(id);
  }, [running, canTrain, fast, episodeBudget, world]);

  useEffect(() => {
    if (!canTrain && running) setRunning(false);
  }, [canTrain, running]);

  useEffect(() => {
    sessionStore.setUsedEpisodes(code, round, usedBase.current + view.episode);
  }, [code, round, view.episode]);

  // ── Submit current Q-table so the server can run the fair test ─────────────
  const submit = useCallback(async () => {
    const s = stateRef.current;
    try {
      const result = await competitionApi.submit(code, session, s.qTable, Math.min(episodeBudget, usedBase.current + s.episode), paramLog.current.length ? [...paramLog.current] : undefined);
      lastSubmittedEpisode.current = s.episode;
      setServerResult(result);
      setSubmitError(null);
    } catch (e) {
      const msg = e instanceof Error ? e.message : tx("Fehler", "Error");
      // Zu dicht an der letzten Sendung: gleich noch einmal, sonst fehlt am Ende das Beste.
      if (msg === "Too fast") return false;
      if (msg !== "Training is not running") setSubmitError(msg);
    }
    return true;
  }, [code, session, episodeBudget]);

  const finalSent = useRef(false);
  useEffect(() => {
    if (phase !== "training") return;
    const id = setInterval(() => {
      if (stateRef.current.episode !== lastSubmittedEpisode.current) submit();
    }, SUBMIT_EVERY_MS);
    return () => clearInterval(id);
  }, [phase, submit]);

  useEffect(() => {
    if (phase === "training" && remainingMs <= 0 && !finalSent.current) {
      finalSent.current = true;
      submit().then((ok) => {
        if (!ok) setTimeout(submit, 2200);
      });
    }
  }, [phase, remainingMs, submit]);

  // ── Replays after the competition ──────────────────────────────────────────
  const showReplay = useCallback(
    async (row: LeaderboardRow) => {
      setSelected(row);
      setReplayError(null);
      try {
        setReplay(await competitionApi.replay(code, row.id));
      } catch (e) {
        setReplay(null);
        setReplayError(e instanceof Error ? e.message : tx("Fehler", "Error"));
      }
    },
    [code],
  );
  const autoReplayDone = useRef(false);
  useEffect(() => {
    if (phase === "finished" && !autoReplayDone.current) {
      autoReplayDone.current = true;
      const mine = leaderboard.find((r) => r.id === meId);
      if (mine?.submitted) showReplay(mine);
    }
  }, [phase, leaderboard, meId, showReplay]);

  const preview = useMemo(() => runTest(world, view.qTable), [world, view.qTable]);

  const reset = () => {
    // Full restart: the used episodes come back too, so an accidental "Schnell" doesn't burn the whole budget.
    usedBase.current = 0;
    episodeLog.current = [];
    testLog.current = [];
    paramLog.current = [];
    setStats({ episodes: [], tests: [] });
    stateRef.current = worldToState(world);
    setView(stateRef.current);
    lastSubmittedEpisode.current = -1;
    setRunning(false);
  };

  const setParam = (key: keyof typeof params) => (v: number[]) => setParams((p) => ({ ...p, [key]: v[0] }));

  return (
    <div className="grid gap-6 md:grid-cols-[auto_1fr]">
      {tourStep !== null && phase === "training" && <GuidedTour step={tourStep} onStep={setTourStep} onClose={closeTour} />}
      {/* The board stays in view on tablets while the controls next to it scroll. */}
      <div className="space-y-4 md:sticky md:top-4 md:self-start">
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge phase={phase} remainingMs={remainingMs} paused={paused} />
          <span className="text-sm text-muted-foreground">
            {tx("Versuche (Episoden):", "Attempts (episodes):")} <b className="text-foreground">{Math.min(used, episodeBudget)}</b> / {episodeBudget}
          </span>
          {myRank && (
            <span className="text-sm">
              {tx("Platz", "Place")} <b>{myRank}</b> {tx("von", "of")} {leaderboard.filter((r) => r.submitted).length}
            </span>
          )}
        </div>

        {phase === "finished" && replay ? (
          <ReplayBoard world={world} replay={replay} />
        ) : (
          <div id="tour-board" className="w-fit">
          <CompetitionBoard
            grid={view.grid}
            agent={view.agent}
            goal={world.goal}
            tileSize={tileSize}
            showArrows={showArrows}
            qTable={view.qTable}
            label={tx("Spielfeld", "Board")}
            glideMs={running && !fast ? SLOW_TICK_MS : 0}
          />
          </div>
        )}
        {replayError && <p className="text-sm text-destructive">{replayError}</p>}

        {phase === "lobby" && (
          <Card className="rounded-2xl bg-card p-4 text-sm">
            <p className="text-muted-foreground">{tx("Dein Tiername", "Your animal name")}</p>
            <p className="mb-3 text-3xl font-extrabold text-primary">{meName}</p>
            {tx("Warte auf die Lehrkraft.", "Wait for the teacher.")} {playerCount} {playerCount === 1 ? tx("Person ist", "person is") : tx("Personen sind", "people are")} {tx("im Raum. Sobald das Training startet, siehst du hier deine Regler.", "in the room. As soon as training starts, you'll see your dials here.")}
          </Card>
        )}
      </div>

      <div className="min-w-0 space-y-4">
        {phase === "lobby" && vote?.open && <PlayerVoteCard code={code} session={session} vote={vote} />}

        {phase === "training" && (
          <Card className="space-y-4 rounded-2xl bg-card p-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide">{tx("Lernparameter", "Learning settings")}</h2>
            <div id="tour-params" className="space-y-4">
            <ParamSlider id="eps" label={tx("Neugier ε", "Curiosity ε")} hint={tx("Wie oft probiert der Rover Neues?", "How often does the rover try something new?")} value={params.explorationRate} min={0} max={1} step={0.05} onChange={setParam("explorationRate")} />
            <ParamSlider id="alpha" label={tx("Lernrate α", "Learning rate α")} hint={tx("Wie stark überschreiben neue Erfahrungen alte?", "How strongly do new experiences overwrite old ones?")} value={params.alpha} min={0.05} max={1} step={0.05} onChange={setParam("alpha")} />
            <ParamSlider id="gamma" label={tx("Weitsicht γ", "Foresight γ")} hint={tx("Kurzfristig oder langfristig denken?", "Think short-term or long-term?")} value={params.gamma} min={0} max={0.99} step={0.01} onChange={setParam("gamma")} />
            </div>

            <div id="tour-buttons" className="flex flex-wrap gap-2">
              <Button className="h-12 text-base" disabled={!canTrain} onClick={() => setRunning((r) => !r)}>
                {running ? "⏸ Pause" : budgetLeft === 0 ? tx("Alle Versuche verbraucht", "All attempts used up") : tx("▶ Trainieren", "▶ Train")}
              </Button>
              <Button className="h-12 text-base" variant="outline" onClick={reset} disabled={used === 0 && Object.keys(view.qTable).length === 0}>
                {tx("↺ Neu starten", "↺ Start over")}
              </Button>
              <Button className="h-12 text-base" variant="secondary" disabled={!trainingOpen} onClick={submit}>
                {tx("✓ Jetzt werten", "✓ Score now")}
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <div className="flex items-center gap-2 py-1">
                <Switch id="fast" checked={fast} onCheckedChange={setFast} />
                <Label htmlFor="fast" className="text-sm">{tx("Schnell (die Versuche sind dann auch schneller weg)", "Fast (you also use up your attempts faster)")}</Label>
              </div>
              <div id="tour-arrows" className="flex items-center gap-2 py-1">
                <Switch id="arrows" checked={showArrows} onCheckedChange={setShowArrows} />
                <Label htmlFor="arrows" className="text-sm">{tx("Pfeile (bester Zug)", "Arrows (best move)")}</Label>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              {tx("„Neu starten“ löscht das Gelernte und gibt dir alle Versuche zurück. Die Zeit läuft aber weiter.", "“Start over” deletes what was learned and gives you all your attempts back. But the clock keeps running.")}{" "}
              <button type="button" className="underline underline-offset-2" onClick={() => setTourStep(0)}>{tx("Kurz-Tour", "Quick tour")}</button>
            </p>
          </Card>
        )}

        {phase !== "lobby" && (
          <Card className="space-y-1 rounded-2xl bg-card p-4 text-sm">
            <h2 className="text-sm font-semibold uppercase tracking-wide">{tx("Test-Lauf", "Test run")}</h2>
            <p>
              {tx("Dein Rover jetzt (ohne Zufall):", "Your rover right now (no random steps):")}{" "}
              <b>{preview.totalReward} {tx("Pkt", "pts")}</b> · {preview.reachedGoal ? tx(`${preview.steps} Schritte`, `${preview.steps} steps`) : tx(`⏱ Zeitlimit (${preview.steps} Schritte) erreicht, Ziel nicht gefunden`, `⏱ Time limit (${preview.steps} steps) reached, goal not found`)}
            </p>
            {serverResult && (
              <p className="text-muted-foreground">
                {tx("Server hat gewertet:", "The server scored:")} {serverResult.totalReward} {tx("Pkt · bester Lauf:", "pts · best run:")} <b>{serverResult.bestReward} {tx("Pkt", "pts")}</b>
              </p>
            )}
            {submitError && <p className="text-destructive">{submitError}</p>}
          </Card>
        )}

        {phase !== "lobby" && (
          <TrainingStats
            episodes={stats.episodes}
            tests={stats.tests}
            shortest={shortest}
            bestServerReward={serverResult?.bestReward ?? null}
          />
        )}

        <div id="tour-leaderboard">
          <Leaderboard rows={leaderboard} meId={meId} onSelect={phase === "finished" ? showReplay : undefined} selectedId={selected?.id} />
        </div>
        {totals && totals.length > 0 && <TotalsCard totals={totals} meId={meId} />}
        {phase === "finished" && <p className="text-xs text-muted-foreground">{tx("Tippe auf einen Namen, um dessen Test-Lauf abzuspielen.", "Tap a name to play that test run.")}</p>}
        {phase === "finished" && <RealRobotsCard />}
      </div>
    </div>
  );
};

const round2 = (n: number) => Math.round(n * 100) / 100;

const StatusBadge = ({ phase, remainingMs, paused }: { phase: string; remainingMs: number; paused: boolean }) => {
  if (phase === "lobby") return <span className="rounded-md bg-secondary px-3 py-1 text-sm font-semibold">Lobby</span>;
  if (phase === "finished" || remainingMs <= 0) return <span className="rounded-md bg-secondary px-3 py-1 text-sm font-semibold">{tx("Beendet", "Finished")}</span>;
  return <span className="rounded-md bg-primary/15 px-3 py-1 text-sm font-bold tabular-nums text-primary">{paused ? "⏸ Pause" : "⏱"} {formatCountdown(remainingMs)}</span>;
};

interface ParamSliderProps {
  id: string;
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number[]) => void;
}
const ParamSlider = ({ id, label, hint, value, min, max, step, onChange }: ParamSliderProps) => (
  <div className="space-y-1">
    <div className="flex items-baseline justify-between">
      <Label htmlFor={id} className="font-semibold">{label}</Label>
      <span className="text-sm tabular-nums">{value.toFixed(2)}</span>
    </div>
    <Slider id={id} className="py-3" thumbClassName="h-8 w-8" value={[value]} min={min} max={max} step={step} onValueChange={onChange} />
    <p className="text-xs text-muted-foreground">{hint}</p>
  </div>
);

export default ClassroomPlay;
