import { tx } from "@/lib/sprache";
import { DownloadIcon, RankBadge } from "@/components/RL/icons";
import { useCallback, useMemo, useState } from "react";
import { RealRobotsCard } from "@/components/RL/RealRobots";
import { Link, useParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CompetitionBoard, useTileSize } from "@/components/RL/CompetitionBoard";
import { competitionApi, sessionStore, type LeaderboardRow, type Replay } from "@/lib/competition/api";
import { worldToState } from "@/lib/competition/world";
import { ClassroomShell, Leaderboard, TotalsCard, formatCountdown } from "./shared";
import { ReplayBoard } from "./ReplayBoard";
import { SettingsPanel } from "./SettingsPanel";
import { HostVoteCard } from "./VoteCard";
import { downloadCsv, roundCsv } from "./exportCsv";
import { useRoom, useTick } from "./useRoom";

const ClassroomHost = () => {
  const { code = "" } = useParams();
  const hostKey = useMemo(() => sessionStore.getHostKey(code), [code]);
  const { room, error, refresh, serverNow } = useRoom(code);
  const tileSize = useTileSize(room?.world.size ?? 8, 44, 80);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [selected, setSelected] = useState<LeaderboardRow | null>(null);
  const [replay, setReplay] = useState<Replay | null>(null);
  useTick(500);

  const act = useCallback(
    async (fn: () => Promise<unknown>) => {
      setBusy(true);
      setActionError(null);
      try {
        await fn();
        await refresh();
      } catch (e) {
        setActionError(e instanceof Error ? e.message : tx("Fehler", "Error"));
      } finally {
        setBusy(false);
      }
    },
    [refresh],
  );

  const showReplay = async (row: LeaderboardRow) => {
    setSelected(row);
    try {
      setReplay(await competitionApi.replay(code, row.id, hostKey ?? undefined));
    } catch (e) {
      setReplay(null);
      setActionError(e instanceof Error ? e.message : tx("Fehler", "Error"));
    }
  };

  if (!hostKey) {
    return (
      <ClassroomShell>
        <p className="mb-4">{tx("Dieser Browser hat den Raum", "This browser did not create room")} {code}{tx(" nicht erstellt, daher gibt es hier keine Steuerung.", ", so there are no controls here.")}</p>
        <Button asChild><Link to="/klasse">{tx("Zurück", "Back")}</Link></Button>
      </ClassroomShell>
    );
  }
  if (!room) {
    return <ClassroomShell>{error ? <p className="text-destructive">{error === "Room not found" ? tx("Raum nicht gefunden oder abgelaufen.", "Room not found or expired.") : error}</p> : <p>{tx("Lade Raum…", "Loading room…")}</p>}</ClassroomShell>;
  }

  const joinUrl = `${window.location.origin}/klasse?code=${room.code}${tx("", "&lang=en")}`;
  const remainingMs = room.trainingEndsAt - (room.pausedAt ?? serverNow());
  const submittedCount = room.leaderboard.filter((r) => r.submitted).length;
  const top3 = room.leaderboard.filter((r) => r.rank && r.rank <= 3);

  return (
    <ClassroomShell wide>
      <div className="grid gap-6 lg:grid-cols-[1fr_auto]">
        <div className="space-y-4">
          <Card className="flex flex-wrap items-center gap-5 rounded-2xl bg-card p-5">
            {/* White tile + quiet zone keep the code scannable in dark mode and on a projector. */}
            <div className="rounded-xl bg-white p-3 shadow-md">
              <QRCodeSVG value={joinUrl} size={160} level="M" marginSize={0} aria-label={tx(`QR-Code zum Beitreten: ${joinUrl}`, `QR code to join: ${joinUrl}`)} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm text-muted-foreground">{tx("Scannen oder Code eingeben auf", "Scan it or enter the code at")} {joinUrl.replace(/^https?:\/\//, "").split("?")[0]}</p>
              <p className="text-6xl font-extrabold tracking-[0.3em] gradient-text">{room.code}</p>
              <p className="mt-2 text-sm">
                {room.playerCount} {room.playerCount === 1 ? tx("Person", "person") : tx("Personen", "people")} · Training {room.settings.trainingMinutes} {tx("Min ·", "min ·")} {room.settings.episodeBudget} {tx("Versuche ·", "attempts ·")} {room.world.size}×{room.world.size}
              {room.round > 1 ? ` ${tx(`· Runde ${room.round}`, `· Round ${room.round}`)}` : ""}{room.levelId ? ` · Level ${room.levelId}` : ""}
              </p>
              <Button asChild variant="outline" size="sm" className="mt-3">
                <a href={`/klasse/beamer/${room.code}${tx("", "?lang=en")}`} target="_blank" rel="noopener noreferrer">{tx("Beamer-Ansicht öffnen", "Open the projector view")}</a>
              </Button>
            </div>
          </Card>

          <Card className="flex flex-wrap items-center gap-3 rounded-2xl bg-card p-4">
            {room.phase === "lobby" && (
              <Button size="lg" disabled={busy || room.playerCount === 0} onClick={() => act(() => competitionApi.start(code, hostKey))}>
                {tx("▶ Training starten", "▶ Start training")}
              </Button>
            )}
            {room.phase === "training" && (
              <>
                <span className="text-3xl font-bold tabular-nums text-primary">{room.pausedAt ? "⏸" : "⏱"} {formatCountdown(remainingMs)}</span>
                <Button variant="secondary" disabled={busy} onClick={() => act(() => competitionApi.pause(code, hostKey, !room.pausedAt))}>
                  {room.pausedAt ? tx("▶ Weiter", "▶ Continue") : "⏸ Pause"}
                </Button>
                <span className="text-sm text-muted-foreground">
                  {remainingMs <= 0 && !room.pausedAt ? tx("Die letzten Ergebnisse kommen an, gleich geht es weiter.", "The last results are coming in, it continues in a moment.") : tx(`${submittedCount} von ${room.playerCount} haben schon gewertet`, `${submittedCount} of ${room.playerCount} have scored already`)}
                </span>
                <Button variant="outline" disabled={busy || (remainingMs <= 0 && !room.pausedAt)} onClick={() => act(() => competitionApi.finish(code, hostKey))}>
                  {tx("Jetzt beenden", "End now")}
                </Button>
              </>
            )}
            {room.phase === "finished" && (
              <>
                <span className="basis-full text-xl font-bold">{tx("Beendet. Tippe auf einen Namen, dann fährt sein Rover noch einmal.", "Finished. Tap a name and that rover will drive once more.")}</span>
                <Button disabled={busy} onClick={() => act(() => competitionApi.restart(code, hostKey, false))}>
                  {tx("↻ Nochmal, gleiche Welt", "↻ Again, same world")}
                </Button>
                <Button variant="secondary" disabled={busy} onClick={() => act(() => competitionApi.restart(code, hostKey, true))}>
                  {tx("Nochmal, neue Welt", "Again, new world")}
                </Button>
                <Button variant="outline" onClick={() => downloadCsv(tx(`reward-rover-${room.code}-runde-${room.round}.csv`, `reward-rover-${room.code}-round-${room.round}.csv`), roundCsv(room.leaderboard, room.totals))}>
                  <DownloadIcon className="mr-2" /> CSV
                </Button>
                <span className="text-xs text-muted-foreground">{tx("Alle bleiben im Raum, Ergebnisse werden gelöscht. In der Lobby kannst du noch Einstellungen ändern.", "Everybody stays in the room, and results are deleted. You can still change the settings in the lobby.")}</span>
              </>
            )}
            {actionError && <span className="text-sm text-destructive">{actionError}</span>}
          </Card>

          {room.phase === "finished" && <RealRobotsCard />}

          {room.phase === "finished" && top3.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-3">
              {top3.map((row) => (
                <Card key={row.id} className="rounded-2xl bg-card p-4 text-center">
                  <div className="text-4xl"><RankBadge rank={row.rank ?? 1} /></div>
                  <div className="truncate text-lg font-bold">{row.name}</div>
                  <div className="text-sm tabular-nums">{row.totalReward} {tx("Pkt", "pts")}{row.reachedGoal ? ` ${tx(`· ${row.steps} Schritte`, `· ${row.steps} steps`)}` : ""}</div>
                </Card>
              ))}
            </div>
          )}

          {room.phase === "lobby" && (
            <SettingsPanel
              code={code}
              hostKey={hostKey}
              settings={room.settings}
              seed={room.seed}
              levelId={room.levelId ?? null}
              onChanged={refresh}
              onError={setActionError}
            />
          )}

          {room.phase === "lobby" && room.vote && (
            <HostVoteCard code={code} hostKey={hostKey} vote={room.vote} playerCount={room.playerCount} onChanged={refresh} onError={setActionError} />
          )}

          <Leaderboard
            rows={room.leaderboard}
            onSelect={room.phase === "finished" ? showReplay : undefined}
            selectedId={selected?.id}
            onKick={(row) => act(() => competitionApi.kick(code, hostKey, row.id))}
          />

          {room.totals && room.totals.length > 0 && <TotalsCard totals={room.totals} />}
        </div>

        <div className="space-y-3">
          {room.phase === "finished" && replay ? (
            <ReplayBoard world={room.world} replay={replay} />
          ) : (
            <>
              <h2 className="text-sm font-semibold uppercase tracking-wide">{tx("Die Welt", "The world")}</h2>
              <CompetitionBoard
                grid={worldToState(room.world).grid}
                agent={room.world.agent}
                goal={room.world.goal}
                tileSize={tileSize}
                label={tx("Wettbewerbs-Welt", "Competition world")}
              />
            </>
          )}
        </div>
      </div>
    </ClassroomShell>
  );
};

export default ClassroomHost;
