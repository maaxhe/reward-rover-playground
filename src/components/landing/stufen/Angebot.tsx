import { useRef } from "react";
import { Link } from "react-router-dom";
import { useStrecke } from "@/hooks/useStrecke";
import type { Stufe } from "@/lib/stufe";
import "../Strecke.css";

type T = (de: string, en: string) => string;
type Eintrag = { zu: string; titel: string; text: string };

/** Teil der Umfrage-Adressen. Sie stehen auf gedruckten Folien, also nie ändern. */
const UMFRAGE: Record<Stufe, string> = { unter: "5-6", mittel: "7-10", ober: "ober" };

/** Zeiten wie in den Kursfolien zu 90 Minuten (Oberstufe: 4 Stunden). Nur Mähwin ist geschätzt. */
function mitKlasse(stufe: Stufe, t: T): Eintrag[] {
  const umfrage = (teil: "start" | "schluss") => `https://handzeichen.com/d/rover-${UMFRAGE[stufe]}-${teil}`;
  return [
    {
      zu: umfrage("start"),
      titel: t("Umfrage zum Einstieg", "Opening poll"),
      text: t("Alle stimmen am eigenen Gerät ab, das Ergebnis steht am Beamer. 3 Minuten.", "Everyone votes on their own device, the result is on the big screen. In German, 3 minutes."),
    },
    stufe === "unter"
      ? {
          zu: "#stufen-titel",
          titel: t("Die Klasse steuert den Rover", "The class steers the rover"),
          text: t("Am Beamer: Alle rufen die Richtung, eine Person tippt. 10 Minuten.", "On the big screen: everyone calls out the direction, one person taps. 10 minutes."),
        }
      : {
          zu: "/klasse",
          titel: t("Klassen-Challenge", "Classroom challenge"),
          text: t("Alle trainieren einen Rover in derselben Welt, die Rangliste steht am Beamer. 16 Minuten.", "Everyone trains a rover in the same world, the ranking is on the big screen. 16 minutes."),
        },
    {
      zu: umfrage("schluss"),
      titel: t("Umfrage zum Schluss", "Closing poll"),
      text: t("Eine Frage zum Mitnehmen. 4 Minuten.", "One question to take away. In German, 4 minutes."),
    },
  ];
}

function allein(stufe: Stufe, t: T): Eintrag[] {
  const maehwin: Eintrag = {
    zu: "#maehwin",
    titel: t("Mähwin programmieren", "Program Mähwin"),
    text: t("Bring einen Mähroboter mit Blöcken nach Hause. 10 Minuten.", "Bring a robot mower home with blocks. 10 minutes."),
  };
  const level: Record<Stufe, Eintrag> = {
    unter: {
      zu: "/spiel",
      titel: t("Die acht Level", "The eight levels"),
      text: t("Stell die Neugier ein und bau dem Rover eigene Felder. Die ersten zwei dauern 12 Minuten.", "Set the curiosity and build boards for the rover. The first two take 12 minutes."),
    },
    mittel: {
      zu: "/spiel",
      titel: t("Die zehn Level", "The ten levels"),
      text: t("Stell die Regler, bis der Rover den Weg kennt. Die ersten zwei dauern 12 Minuten.", "Set the dials until the rover knows the way. The first two take 12 minutes."),
    },
    ober: {
      zu: "/spiel",
      titel: t("Acht Versuche im Spiel", "Eight experiments in the game"),
      text: t("Stell alle drei Regler selbst ein und erklär, warum es klappt.", "Set all three dials yourself and explain why it works."),
    },
  };
  const versuch: Record<Stufe, Eintrag> = {
    unter: {
      zu: "#stufen-titel",
      titel: t("Sei selbst der Rover", "Be the rover yourself"),
      text: t("Such in drei Runden den Weg durch ein verdecktes Feld. 12 Minuten.", "Find the way across a covered board in three runs. 12 minutes."),
    },
    mittel: {
      zu: "#stufen-titel",
      titel: t("Du sagst, was zählt", "You decide what counts"),
      text: t("Verteil Punkte und schau, was der Rover daraus macht. 12 Minuten.", "Hand out points and see what the rover makes of them. 12 minutes."),
    },
    ober: {
      zu: "#stufen-titel",
      titel: t("Wie neugierig soll er sein?", "How curious should it be?"),
      text: t("Vergleich fünf Einstellungen mit je 200 Rovern. 20 Minuten.", "Compare five settings with 200 rovers each. 20 minutes."),
    },
  };
  return stufe === "ober" ? [maehwin, versuch.ober, level.ober] : [versuch[stufe], maehwin, level[stufe]];
}

function halte(eintraege: Eintrag[], lehrkraft?: true) {
  return eintraege.map((e) => {
    const inhalt = (
      <>
        <span className="halt-titel">{e.titel}</span>
        <span className="halt-text">{e.text}</span>
      </>
    );
    return (
      <li key={(lehrkraft ? "klasse " : "allein ") + e.titel} data-lehrkraft={lehrkraft && ""}>
        {e.zu.startsWith("/") ? <Link className="halt" to={e.zu}>{inhalt}</Link> : <a className="halt" href={e.zu}>{inhalt}</a>}
      </li>
    );
  });
}

/** Erst die Klasse, darunter alles, was dazu passt. Derselbe Aufbau wie in den anderen Werkzeugen auf coxilab.de. */
export function Angebot({ stufe, waehle, translate: t }: { stufe: Stufe; waehle: (s: Stufe) => void; translate: T }) {
  const ref = useRef<HTMLUListElement>(null);
  useStrecke(ref, stufe);
  const wahl: [Stufe, string][] = [
    ["unter", t("5 und 6", "10 to 12")],
    ["mittel", t("7 bis 10", "12 to 16")],
    ["ober", t("Oberstufe", "16 and up")],
  ];
  return (
    <section className="section angebot" aria-label={t("Aufgaben", "Activities")}>
      <div className="st-kopf" data-lehrkraft="">
        <h2 id="klasse-titel">{t("Für welche Klasse?", "Which age group?")}</h2>
        <div className="st-schalter" role="group" aria-labelledby="klasse-titel">
          {wahl.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={stufe === id} onClick={() => waehle(id)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <ul ref={ref} data-strecke className="strecke">
        <li className="kat" data-lehrkraft="">
          <h2 className="kat-titel">{t("Mit der ganzen Klasse", "With the whole class")}</h2>
        </li>
        {halte(mitKlasse(stufe, t), true)}
        <li className="kat">
          <h2 className="kat-titel">{t("Allein oder zu zweit", "On your own or in pairs")}</h2>
        </li>
        {halte(allein(stufe, t))}
      </ul>
    </section>
  );
}
