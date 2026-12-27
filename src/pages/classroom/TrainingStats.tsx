import { tx } from "@/lib/sprache";
import { Card } from "@/components/ui/card";
import { LineChart, type Point } from "@/components/RL/LineChart";

export interface EpisodeRecord {
  episode: number;
  steps: number;
  reward: number;
}

export interface TestRecord {
  episode: number;
  reward: number;
  reachedGoal: boolean;
}

interface Props {
  episodes: EpisodeRecord[];
  tests: TestRecord[];
  /** Length of the shortest possible path, drawn as a reference line. */
  shortest: number;
  /** Server-side best so far, if any. */
  bestServerReward: number | null;
}

const avg = (values: number[]) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : null);
const fmt = (v: number | null, digits = 0) => (v === null ? "-" : v.toFixed(digits).replace(".", ","));

/** What a student sees about their own training: four numbers and two learning curves. */
export function TrainingStats({ episodes, tests, shortest, bestServerReward }: Props) {
  const last10 = episodes.slice(-10);
  const bestSteps = episodes.length ? Math.min(...episodes.map((e) => e.steps)) : null;
  const bestReward = episodes.length ? Math.max(...episodes.map((e) => e.reward)) : null;
  const stepData: Point[] = episodes.map((e) => ({ x: e.episode, y: e.steps }));
  const testData: Point[] = tests.map((t) => ({ x: t.episode, y: t.reward }));
  const latestTest = tests[tests.length - 1];

  const tiles: Array<{ label: string; value: string; note?: string }> = [
    { label: tx("Ø Schritte (letzte 10)", "Avg. steps (last 10)"), value: fmt(avg(last10.map((e) => e.steps)), 1), note: `Ideal: ${shortest}` },
    { label: tx("Kürzester Lauf", "Shortest run"), value: bestSteps === null ? "-" : `${bestSteps}`, note: tx("Schritte", "steps") },
    { label: tx("Bester Lauf", "Best run"), value: bestReward === null ? "-" : fmt(bestReward, 0), note: tx("Punkte beim Training", "points in training") },
    {
      label: tx("Test-Score jetzt", "Test score now"),
      value: latestTest ? `${latestTest.reward}` : "-",
      note: latestTest ? (latestTest.reachedGoal ? tx("Ziel erreicht", "Goal reached") : tx("Ziel nicht erreicht", "Goal not reached")) : undefined,
    },
  ];

  return (
    <Card className="space-y-4 rounded-2xl bg-card p-4">
      <h2 className="text-sm font-semibold uppercase tracking-wide">{tx("Deine Statistik", "Your statistics")}</h2>

      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {tiles.map((tile) => (
          <div key={tile.label} className="rounded-lg border border-border bg-background/60 p-2.5">
            <dt className="text-xs text-muted-foreground">{tile.label}</dt>
            <dd className="text-2xl font-bold tabular-nums leading-tight">{tile.value}</dd>
            {tile.note && <p className="text-xs text-muted-foreground">{tile.note}</p>}
          </div>
        ))}
      </dl>

      <LineChart
        title={tx("Schritte pro Episode (weniger ist besser)", "Steps per episode (fewer is better)")}
        ariaLabel={tx(`Schritte pro Episode. Letzte Episode: ${stepData[stepData.length - 1]?.y ?? "keine"} Schritte, kürzester möglicher Weg: ${shortest}.`, `Steps per episode. Last episode: ${stepData[stepData.length - 1]?.y ?? "keine"} steps, shortest possible route: ${shortest}.`)}
        data={stepData}
        xLabel="Episode"
        reference={{ y: shortest, label: tx(`kürzester Weg: ${shortest}`, `shortest route: ${shortest}`) }}
        emptyText={tx("Starte das Training, dann erscheint hier deine Lernkurve.", "Start the training and your learning curve will appear here.")}
        tooltip={(p) => tx(`Episode ${p.x}: ${p.y} Schritte`, `Episode ${p.x}: ${p.y} steps`)}
        tableHeaders={["Episode", tx("Schritte", "steps")]}
      />

      <LineChart
        title={tx("Test-Score über das Training (höher ist besser)", "Test score during training (higher is better)")}
        ariaLabel={tx(`Test-Score im Verlauf. Aktuell: ${latestTest?.reward ?? "noch keiner"} Punkte.`, `Test score over time. Currently: ${latestTest?.reward ?? "none yet"} points.`)}
        data={testData}
        xLabel="Episode"
        emptyText={tx("Nach ein paar Episoden siehst du, wie gut dein Rover im Test wäre.", "After a few episodes you'll see how well your rover would do in the test.")}
        tooltip={(p) => tx(`Nach Episode ${p.x}: ${p.y} Punkte im Test`, `After episode ${p.x}: ${p.y} points in the test`)}
        tableHeaders={["Episode", tx("Test-Score", "Test score")]}
      />

      {bestServerReward !== null && (
        <p className="text-xs text-muted-foreground">
          {tx("Beste Wertung auf dem Server:", "Best score on the server:")} <b className="text-foreground">{bestServerReward} {tx("Punkte", "points")}</b>
        </p>
      )}
    </Card>
  );
}
