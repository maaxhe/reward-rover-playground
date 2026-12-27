import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./landing.css";
import { LanguageProvider, useLanguage } from "@/contexts/LanguageContext";
import { RLGuideButton } from "@/components/RL/RLGuideDialog";
import { FirstVisitGuide } from "@/components/RL/FirstVisitGuide";
import { LiveRover } from "@/components/landing/LiveRover";
import { Angebot } from "@/components/landing/stufen/Angebot";
import { Stufen } from "@/components/landing/stufen/Stufen";
import { levelCount } from "@/lib/courses";
import { chooseStufe, useStufe } from "@/lib/stufe";
import { ErstProgrammieren } from "@/components/landing/stufen/ErstProgrammieren";
import { LevelStrecke } from "@/components/landing/LevelStrecke";
import kopfTag from "@/assets/schnitt/kopf-tag.svg";
import kopfNacht from "@/assets/schnitt/kopf-nacht.svg";
import wegLevel from "@/assets/schnitt/weg-level.svg";
import wegFrei from "@/assets/schnitt/weg-frei.svg";
import tiere from "@/assets/schnitt/tiere.svg";

const REPO_URL = "https://github.com/maaxhe/reward-rover-playground";

/** The guide as a plain text link, twice on this page. */
const GUIDE_LINK = {
  size: "default",
  variant: "outline",
  className: "h-auto border-0 bg-transparent px-1 py-3 text-base font-bold text-inherit underline decoration-[3px] underline-offset-[5px] hover:bg-transparent hover:decoration-[5px]",
} as const;

const LandingContent = () => {
  const { translate, isEnglish, setLanguage } = useLanguage();
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const stufe = useStufe();

  useEffect(() => {
    document.title = translate(
      "Reward Rover: Reinforcement Learning zum Anfassen",
      "Reward Rover: reinforcement learning you can touch",
    );
  }, [translate]);

  const join = (event: FormEvent) => {
    event.preventDefault();
    navigate(code.length === 4 ? `/klasse?code=${code}` : "/klasse");
  };

  return (
    <div className="landing">
      <FirstVisitGuide onlyFirst />
      <div className="top-area">
      <div className="wrap">
        <header className="topbar">
          <Link to="/" className="wordmark"><i aria-hidden="true">R</i>Reward Rover</Link>
          <nav aria-label={translate("Hauptmenü", "Main menu")}>
            <Link to="/spiel">{translate("Spielen", "Play")}</Link>
            <Link to="/klasse" data-lehrkraft="">{translate("Klassen-Challenge", "Classroom")}</Link>
            <button type="button" className="lang" onClick={() => setLanguage(isEnglish ? "de" : "en")} aria-label={translate("Switch to English", "Auf Deutsch wechseln")}>
              {isEnglish ? "DE" : "EN"}
            </button>
          </nav>
        </header>

        <section className="hero">
          <div>
            <h1>{translate("Ein kleiner Rover, der durch Ausprobieren lernt.", "A small rover that learns by trying things out.")}</h1>
            <p className="lede">
              {translate(
                "Am Ziel gibt es Punkte, in der Falle kostet es welche. Mehr sagt dem Rover niemand, den Weg findet er selbst. ",
                "The goal gives points, traps cost points. Nobody tells the rover more than that, it finds the way by itself. ",
              )}
              {stufe === "unter" ? (
                <>
                  {translate("Du stellst seine ", "You set its ")}
                  <b>{translate("Neugier", "curiosity")}</b>
                  {translate(" ein, baust ihm Mauern und schaust, was passiert.", ", build walls and see what happens.")}
                </>
              ) : (
                <>
                  {translate("Du drehst an drei Reglern und schaust, was passiert: an seiner ", "You turn three dials and see what happens: its ")}
                  <b>{translate("Neugier", "curiosity")}</b>
                  {translate(", seiner ", ", its ")}
                  <b>{translate("Lernrate", "learning rate")}</b>
                  {translate(" und seiner ", " and its ")}
                  <b>{translate("Weitsicht", "foresight")}</b>.
                </>
              )}
              {translate(" Fachleute nennen das Reinforcement Learning.", " Experts call this reinforcement learning.")}
            </p>
            <div className="cta-row">
              <Link to="/spiel" className="btn btn-primary">{translate("Mit Level 1 anfangen", "Start with level 1")}</Link>
              <Link to="/klasse" className="btn btn-ghost" data-lehrkraft="">{translate("Eine Klasse einladen", "Invite a class")}</Link>
              <RLGuideButton {...GUIDE_LINK} />
            </div>
          </div>
          <LiveRover translate={translate} />
        </section>
      </div>
      <div className="landschaft" aria-hidden="true">
        <i style={{ backgroundImage: `url("${kopfTag}")` }} />
        <i className="nacht" style={{ backgroundImage: `url("${kopfNacht}")` }} />
      </div>
      </div>

      <div className="wrap">
        <Angebot stufe={stufe} waehle={chooseStufe} translate={translate} />

        <ErstProgrammieren translate={translate} />

        <Stufen stufe={stufe} translate={translate} />
        <p className="guide-zeile"><RLGuideButton {...GUIDE_LINK} /></p>

        <section className="section" aria-labelledby="ways">
          <h2 id="ways">{translate("Wo möchtest du anfangen?", "Where do you want to start?")}</h2>
          <ul className="ways">
            <li className="way">
              <img className="way-bild" src={wegLevel} alt="" width={420} height={260} />
              <h3>{translate("Level", "Levels")}</h3>
              <p>
                {translate(
                  `${levelCount(stufe) === 10 ? "Zehn" : "Acht"} Level, jedes bringt eine neue Idee mit. Du startest auf einem kleinen Feld und baust dir Schritt für Schritt ein Gefühl dafür auf, warum der Rover tut, was er tut. `,
                  `${levelCount(stufe) === 10 ? "Ten" : "Eight"} levels, each one adds a new idea. You start on a small board and build a feel, step by step, for why the rover does what it does. `,
                )}
                <b>{translate("Jedes Level hat eine Aufgabe, die der Rover wirklich gelernt haben muss.", "Every level has a task the rover has to have really learned.")}</b>
              </p>
              <div className="way-action">
                <Link to="/spiel" className="btn btn-primary">{translate("Zu den Leveln", "To the levels")}</Link>
              </div>
            </li>

            <li className="way">
              <img className="way-bild" src={wegFrei} alt="" width={420} height={260} />
              <h3>{translate("Freies Spiel", "Free play")}</h3>
              <p>
                {translate(
                  `Eine eigene Welt bauen: Mauern, Belohnungen, Strafen, Portale, und das Ziel dorthin, wo du es haben willst. Der Modus ist offen, sobald du Level ${levelCount(stufe)} gelöst hast.`,
                  `Build your own world: walls, rewards, penalties, portals, and the goal wherever you like. The mode opens once you have solved level ${levelCount(stufe)}.`,
                )}
              </p>
              <div className="way-action">
                <Link to="/spiel" className="btn btn-ghost">{translate("Zum Spiel", "To the game")}</Link>
              </div>
            </li>

            <li className="way is-class">
              <h3>{translate("Klassen-Challenge", "Classroom challenge")}</h3>
              <p>
                {translate(
                  "Für den Unterricht. Die Lehrkraft öffnet einen Raum, alle treten mit Code oder QR-Code bei, ohne Account. Alle trainieren auf derselben Welt, am Ende zählt ein fairer Test-Lauf. ",
                  "For lessons. The teacher opens a room, everyone joins with a code or QR code, no account needed. Everyone trains on the same world, and a fair test run decides. ",
                )}
                <b>{translate("Es gewinnt, wer die meisten Punkte holt; bei Gleichstand der kürzere Weg.", "Most points win; on a tie, the shorter path.")}</b>
              </p>
              <img className="way-tiere" src={tiere} alt="" width={420} height={130} />
              <div className="way-action">
                <form className="join-form" onSubmit={join}>
                  <input
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="1234"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                    aria-label={translate("Raum-Code", "Room code")}
                  />
                  <button type="submit" className="btn btn-primary">{translate("Beitreten", "Join")}</button>
                </form>
                <Link to="/klasse" className="btn btn-ghost" data-lehrkraft="">{translate("Raum erstellen", "Create a room")}</Link>
                <p className="way-note">
                  {translate(
                    "Alle spielen unter Tiernamen. Räume löschen sich nach 24 Stunden.",
                    "Everyone plays under an animal name. Rooms delete themselves after 24 hours.",
                  )}
                </p>
              </div>
            </li>
          </ul>
        </section>

        <section className="section" aria-labelledby="strecke">
          <LevelStrecke stufe={stufe} translate={translate} />
        </section>

        <section className="section note" aria-labelledby="why">
          <h2 id="why">{translate("Warum es das gibt", "Why this exists")}</h2>
          <div className="note-body">
            <p>
              {translate(
                "Ich beschäftige mich seit Jahren mit KI, von neuronalen Netzen bis zu Sprachmodellen. Am meisten fasziniert mich aber die einfache Frage dahinter: Wie lernen Maschinen überhaupt?",
                "I have worked with AI for years, from neural networks to language models. What fascinates me most is the simple question behind it: how do machines learn at all?",
              )}
            </p>
            <p>
              {translate(
                "Reinforcement Learning ist dafür das ehrlichste Beispiel, weil es unserem eigenen Lernen so nah ist: Versuch und Irrtum, kleine Belohnungen, große Rückschläge, und irgendwann eine Strategie. Reward Rover soll genau das spürbar machen, ohne dass vorher eine Formel dasteht.",
                "Reinforcement learning is the most honest example, because it is so close to how we learn ourselves: trial and error, small rewards, big setbacks, and eventually a strategy. Reward Rover is meant to make exactly that tangible, with no formula standing in the way first.",
              )}
            </p>
            <p className="sign">{translate("Max", "Max")}</p>
          </div>
        </section>

        <section className="umsteigen" data-lehrkraft="" aria-labelledby="umsteigen">
          <h2 id="umsteigen">{translate("Umsteigen", "Switch tools")}</h2>
          <ul>
            <li><a href="https://coxilab.de/dilemma/"><i style={{ background: "#e3b23c" }} aria-hidden="true">D</i><b>Dilemma</b><span className="t">{translate("Wer entscheidet, wenn eine KI entscheidet?", "Who decides when an AI decides?")}</span></a></li>
            <li><a href="https://coxilab.de/maehwin/"><i style={{ background: "#7fae52" }} aria-hidden="true">C</i><b>Mähwin</b><span className="t">{translate("Einen Mähroboter programmieren, von Blöcken bis Python.", "Program a robot mower, from blocks to Python.")}</span></a></li>
            <li><a href="https://coxilab.de/jobs/"><i style={{ background: "#9a86dc" }} aria-hidden="true">P</i><b>{translate("KI-Berufs-Puzzle", "AI job puzzle")}</b><span className="t">{translate("Was kann KI in welchem Beruf wirklich übernehmen?", "What can AI really take over in which job?")}</span></a></li>
            <li><a href="https://handzeichen.com/lehrkraefte"><i style={{ background: "#ea425b" }} aria-hidden="true">H</i><b>Handzeichen</b><span className="t">{translate("Live-Umfragen und Quiz am Handy.", "Live polls and quizzes on the phone.")}</span></a></li>
          </ul>
        </section>
      </div>

      <footer>
        <div className="wrap">
          <span>
            Reward Rover · {translate("Mit Unterstützung von Claude (Anthropic) entwickelt", "Built with the help of Claude (Anthropic)")}
          </span>
          <span>
            <Link to="/spiel">{translate("Spielen", "Play")}</Link>
            {" · "}
            <span data-lehrkraft="">
              <Link to="/klasse">{translate("Klassen-Challenge", "Classroom")}</Link>
              {" · "}
              <a href={REPO_URL} rel="noopener noreferrer">{translate("Quellcode", "Source code")}</a>
              {" · "}
            </span>
            <Link to="/impressum">{translate("Impressum", "Imprint")}</Link>
            {" · "}
            <Link to="/datenschutz">{translate("Datenschutz", "Privacy")}</Link>
          </span>
          <span className="cx" data-lehrkraft="">
            {translate("Mehr Werkzeuge für den Unterricht auf", "More classroom tools at")}{" "}
            <a href="https://coxilab.de/">coxilab.de</a>
            {": "}
            <a href="https://coxilab.de/dilemma/">Dilemma</a>
            {" · "}
            <a href="https://coxilab.de/jobs/">{translate("KI-Berufs-Puzzle", "AI job puzzle")}</a>
            {" · "}
            <a href="https://handzeichen.com/lehrkraefte">Handzeichen</a>
          </span>
        </div>
      </footer>
    </div>
  );
};

const Landing = () => (
  <LanguageProvider>
    <LandingContent />
  </LanguageProvider>
);

export default Landing;
