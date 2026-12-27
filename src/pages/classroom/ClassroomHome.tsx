import { tx } from "@/lib/sprache";
import tiere from "@/assets/schnitt/tiere.svg";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { competitionApi, sessionStore } from "@/lib/competition/api";
import { ClassroomShell } from "./shared";

const ClassroomHome = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const linkCode = /^\d{4}$/.test(params.get("code") ?? "") ? (params.get("code") as string) : null;
  const [code, setCode] = useState(params.get("code") ?? "");
  // Opened from the teacher's QR code: only a start button. "Anderer Code" brings back the full page.
  const [showFull, setShowFull] = useState(false);
  const [minutes, setMinutes] = useState(5);
  const [budget, setBudget] = useState(30);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = tx("Klassen-Challenge · Reward Rover", "Classroom Challenge · Reward Rover");
  }, []);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : tx("Fehler", "Error"));
    } finally {
      setBusy(false);
    }
  };

  const join = () =>
    run(async () => {
      const clean = code.trim();
      const existing = sessionStore.getPlayer(clean);
      if (existing) {
        navigate(`/klasse/play/${clean}`);
        return;
      }
      const session = await competitionApi.join(clean);
      sessionStore.setPlayer(clean, session);
      navigate(`/klasse/play/${clean}`);
    });

  const create = () =>
    run(async () => {
      const room = await competitionApi.createRoom(password, { trainingMinutes: minutes, episodeBudget: budget });
      sessionStore.setHostKey(room.code, room.hostKey);
      navigate(`/klasse/host/${room.code}`);
    });

  if (linkCode && !showFull) {
    const returning = Boolean(sessionStore.getPlayer(linkCode));
    return (
      <ClassroomShell>
        <form
          className="mx-auto mt-8 max-w-sm space-y-5 text-center"
          onSubmit={(e) => {
            e.preventDefault();
            if (!busy) void join();
          }}
        >
          <p className="text-sm uppercase tracking-widest text-muted-foreground">{tx("Raum", "Room")}</p>
          <p className="text-6xl font-extrabold tracking-widest text-primary">{linkCode}</p>
          {!returning && <p>{tx("Du spielst unter einem Tiernamen. Welches Tier du bist, siehst du gleich im Raum.", "You play under an animal name. You'll see which animal you are once you're in the room.")}</p>}
          <Button type="submit" size="lg" className="w-full" disabled={busy}>
            {returning ? tx("Weiter", "Continue") : tx("Los geht’s", "Let's go")}
          </Button>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <button type="button" onClick={() => setShowFull(true)} className="text-xs text-muted-foreground underline underline-offset-2">
            {tx("Anderer Code oder Raum erstellen", "Use another code or create a room")}
          </button>
        </form>
      </ClassroomShell>
    );
  }

  return (
    <ClassroomShell>
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="flex flex-col space-y-4 rounded-2xl bg-card p-5 pb-0">
          <h2 className="text-xl font-bold">{tx("Mitspielen", "Join in")}</h2>
          <p className="text-sm text-muted-foreground">
            {tx("Gib den Raum-Code deiner Lehrkraft ein. Im Raum bekommst du einen Tiernamen, einen Account brauchst du nicht.", "Enter the room code from your teacher. You'll get an animal name in the room, and you don't need an account.")}
          </p>
          <div className="space-y-2">
            <Label htmlFor="code">{tx("Raum-Code", "Room code")}</Label>
            <Input
              id="code"
              inputMode="numeric"
              maxLength={4}
              placeholder="1234"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              className="text-center text-2xl tracking-widest md:text-2xl"
            />
          </div>
          <Button className="w-full" disabled={busy || code.length !== 4} onClick={join}>
            {tx("Beitreten", "Join")}
          </Button>
          {/* Alle spielen unter Tiernamen, hier warten schon drei */}
          <img src={tiere} alt="" width={420} height={130} className="!mt-auto block w-full max-w-sm self-center pt-6" />
        </Card>

        <Card className="space-y-4 rounded-2xl bg-card p-5">
          <h2 className="text-xl font-bold">{tx("Raum erstellen (Lehrkraft)", "Create a room (teachers)")}</h2>
          <p className="text-sm text-muted-foreground">
            {tx("Alle trainieren ihren Rover auf derselben Welt. Am Ende zählt ein fairer Test-Lauf, den der Server nachrechnet. Die Welt stellst du danach in der Lobby ein.", "Everybody trains their rover in the same world. At the end, a fair test run counts, which the server checks. You set up the world in the lobby afterwards.")}
          </p>
          <div className="space-y-2">
            <Label htmlFor="minutes">{tx("Trainingszeit (Minuten)", "Training time (minutes)")}</Label>
            <Input className="md:text-base" id="minutes" type="number" min={1} max={30} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="budget">{tx("Versuche pro Rover (Episoden)", "Attempts per rover (episodes)")}</Label>
            <Input className="md:text-base" id="budget" type="number" min={10} max={500} step={10} value={budget} onChange={(e) => setBudget(Number(e.target.value))} />
            <p className="text-xs text-muted-foreground">
              {tx("Je weniger Versuche, desto mehr kommt es darauf an, wie ihr die drei Regler einstellt. 30 ist ein guter Anfang.", "The fewer attempts there are, the more it matters how you set the three dials. 30 is a good start.")}
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="teacher-pw">{tx("Lehrkraft-Passwort", "Teacher password")}</Label>
            <Input className="md:text-base" id="teacher-pw" type="password" autoComplete="off" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <Button className="w-full" variant="secondary" disabled={busy || !password} onClick={create}>
            {tx("Raum erstellen", "Create room")}
          </Button>
        </Card>
      </div>
      {error && <p className="mt-4 text-sm text-destructive">{error}</p>}
      <p className="mt-6 text-xs text-muted-foreground">
        {tx("Niemand gibt einen Namen ein. Gespeichert werden Tiernamen und Ergebnisse, nach 24 Stunden löscht der Server den Raum.", "Nobody enters a name. Animal names and results are stored, and the server deletes the room after 24 hours.")}
      </p>
    </ClassroomShell>
  );
};

export default ClassroomHome;
