import { tx } from "@/lib/sprache";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import "./landing.css";

/**
 * Privacy notice. Written from what the code actually does (accounts, classroom rooms, browser
 * storage, no analytics). It is a solid starting point, not legal advice: have the points marked
 * in the comments checked against your hosting setup (server logs).
 */
const Datenschutz = () => {
  useEffect(() => {
    document.title = tx("Datenschutzerklärung, Reward Rover", "Privacy policy, Reward Rover");
  }, []);

  return (
    <div className="landing">
      <div className="wrap" style={{ maxWidth: "44rem" }}>
        <header className="topbar">
          <Link to="/" className="wordmark">Reward Rover</Link>
          <nav aria-label={tx("Hauptmenü", "Main menu")}>
            <Link to="/spiel">{tx("Spielen", "Play")}</Link>
            <Link to="/klasse">{tx("Klassen-Challenge", "Classroom Challenge")}</Link>
          </nav>
        </header>

        <main style={{ padding: "2rem 0 4rem" }}>
          <h1 style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>{tx("Datenschutzerklärung", "Privacy policy")}</h1>
          <p style={{ color: "var(--muted)" }}>{tx("Stand: November 2026", "As of November 2026. This is a translation, the German version is the binding one.")}</p>

          <h2 className="legal-h">{tx("1. Wer verantwortlich ist", "1. Who is responsible")}</h2>
          <p>
            {tx("Maximilian E. Herrmann, Lotter Straße 25, 49078 Osnabrück, Deutschland", "Maximilian E. Herrmann, Lotter Straße 25, 49078 Osnabrück, Germany")}
            <br />
            {tx("E-Mail:", "Email:")} <a href="mailto:contact@maximilianherrmann.com">contact@maximilianherrmann.com</a>
          </p>

          <h2 className="legal-h">{tx("2. Kurz gesagt", "2. In short")}</h2>
          <p>
            {tx("Reward Rover kommt ohne Werbung und ohne Tracking-Cookies aus. Du kannst das Spiel und die Klassen-Challenge ohne Account nutzen. Gespeichert wird nur, was für die jeweilige Funktion nötig ist. Das steht unten im Einzelnen.", "Reward Rover has no ads and no tracking cookies. You can use the game and the Classroom Challenge without an account. Only what each feature needs is stored. The details are below.")}
          </p>

          <h2 className="legal-h">{tx("3. Besuch der Website (Server-Logdaten)", "3. Visiting the website (server log data)")}</h2>
          <p>
            {tx("Beim Aufruf der Seite verarbeitet der Server technisch notwendige Daten: IP-Adresse, Datum und Uhrzeit, aufgerufene Adresse, Statuscode und Browser-Kennung. Das ist nötig, um die Seite auszuliefern und Missbrauch abzuwehren (Art. 6 Abs. 1 lit. f DSGVO). Die Logdaten werden nur kurzzeitig vorgehalten und nicht mit anderen Daten zusammengeführt.", "When you open the site, the server processes data that is technically necessary: IP address, date and time, the address requested, status code and browser identifier. This is needed to deliver the page and to prevent abuse (Art. 6(1)(f) GDPR). The log data is kept only for a short time and is not combined with other data.")}
          </p>

          <h2 className="legal-h">4. Account (optional)</h2>
          <p>
            {tx("Wenn du dir einen Account anlegst, speichern wir deinen Nutzernamen, dein Passwort (nur als Hash, nie im Klartext), deinen Level-Fortschritt und die Umgebungen, die du selbst speicherst. Eine E-Mail-Adresse ist dafür nicht nötig. Rechtsgrundlage ist die Vertragserfüllung (Art. 6 Abs. 1 lit. b DSGVO). Es gibt keine Passwort-Zurücksetzen-Funktion, merke dir das Passwort also gut. Accounts, in die sich ein Jahr lang niemand eingeloggt hat, werden automatisch samt Fortschritt und gespeicherten Umgebungen gelöscht. Auf Wunsch lösche ich deinen Account auch früher, schreib dazu einfach eine E-Mail. Jede Nacht legt der Server eine Sicherungskopie der Accounts an, die nach 14 Tagen gelöscht wird. So lange kann ein gelöschter Account dort noch stehen.", "If you create an account, we store your username, your password (only as a hash, never in plain text), your level progress and the environments you save yourself. No email address is needed. The legal basis is the performance of a contract (Art. 6(1)(b) GDPR). There is no way to reset a password, so remember yours well. Accounts nobody has logged into for a year are deleted automatically, together with their progress and saved environments. I will also delete your account earlier if you ask, just send an email. Every night the server makes a backup copy of the accounts, which is deleted after 14 days. A deleted account can still be in there until then.")}
          </p>
          <p>
            {tx("Zum Angemeldetbleiben legt die Seite ein Zugangstoken im Speicher deines Browsers ab (localStorage, wenn du „Angemeldet bleiben“ wählst, sonst sessionStorage). Es ist kein Cookie und wird nicht an Dritte gesendet.", "To keep you logged in, the site puts an access token into your browser's storage (localStorage if you choose “Stay logged in”, otherwise sessionStorage). It is not a cookie and is not sent to third parties.")}
          </p>

          <h2 className="legal-h">{tx("5. Klassen-Challenge", "5. Classroom Challenge")}</h2>
          <p>
            {tx("Wenn du einem Raum beitrittst, bekommst du vom Server einen zufälligen Tiernamen. Einen eigenen Namen kannst du nicht eingeben. Gespeichert werden der Tiername, eine zufällige Nummer mit Schlüssel für diesen Raum, deine Stimme zur Rundenzeit, deine Lernparameter und dein Ergebnis. Die Daten liegen auf dem Server und werden spätestens 24 Stunden nach dem Anlegen des Raums gelöscht. Es gibt keine Anmeldung und keine E-Mail-Adresse.", "When you join a room, the server gives you a random animal name. You can't enter a name of your own. What is stored: the animal name, a random number with a key for this room, your vote on the round time, your learning settings and your result. The data is on the server and is deleted no later than 24 hours after the room was created. There is no login and no email address.")}
          </p>
          <p>
            {tx("Die Lehrkraft, die den Raum erstellt, sieht die Tiernamen und Ergebnisse ihres Raums. Rechtsgrundlage ist unser berechtigtes Interesse an einem funktionierenden Angebot (Art. 6 Abs. 1 lit. f DSGVO). Wird die Challenge im Unterricht genutzt, entscheidet die Schule über den Einsatz im Rahmen ihrer eigenen Vorgaben.", "The teacher who creates the room sees the animal names and results of that room. The legal basis is our legitimate interest in a working service (Art. 6(1)(f) GDPR). If the challenge is used in class, the school decides on its use within its own rules.")}
          </p>

          <h2 className="legal-h">{tx("6. Speicher im Browser", "6. Storage in your browser")}</h2>
          <p>
            {tx("Im Browser werden Einstellungen und Spielstände abgelegt, damit nach einem Neuladen nichts verloren geht: freigeschaltete Level, ein gemerkter Raumbeitritt in der Klassen-Challenge, die Information, dass du die Einführung gesehen hast, die Wahl des Farbschemas, die Sprache und, bis du den Tab schließt, deine Programme für den Mähroboter. Diese Daten verlassen deinen Browser nicht, außer beim Login (dann wird der Fortschritt mit deinem Account abgeglichen). Du kannst sie jederzeit in den Browser-Einstellungen löschen.", "Settings and progress are kept in the browser so that nothing is lost when you reload: unlocked levels, a remembered room in the Classroom Challenge, the fact that you have seen the introduction, the color scheme, the language and, until you close the tab, your programs for the robot mower. This data doesn't leave your browser, except when you log in (your progress is then synchronized with your account). You can delete it in your browser settings at any time.")}
          </p>

          <h2 className="legal-h">{tx("7. Kein Tracking", "7. No tracking")}</h2>
          <p>
            {tx("Es gibt keinen Analysedienst, keine Werbung und keine Tracking-Cookies. Der Server zählt pro Monat, wie oft eine Startseite geöffnet und wie oft ein Raum oder eine Umfrage eröffnet wird. Im Zähler stehen nur der Monat und das Ereignis, keine IP-Adresse, keine Kennung und kein Raumcode. Die Browserkennung wird nur im Moment des Aufrufs geprüft, um Bots auszusortieren. Daraus entstehen Monatssummen, die sich keiner Person zuordnen lassen.", "There is no analytics service, no advertising and no tracking cookies. Per month, the server counts how often a start page is opened and how often a room or a poll is opened. The counter only contains the month and the event, with no IP address, no identifier and no room code. The browser identifier is checked only at the moment of the visit to sort out bots. The result is monthly totals that can't be linked to any person.")}
          </p>

          <h2 className="legal-h">{tx("8. Schriften und externe Inhalte", "8. Fonts and external content")}</h2>
          <p>
            {tx("Die Schrift ist auf dem eigenen Server gespeichert. Es werden keine Google Fonts und keine Social-Media-Plugins geladen.", "The font is stored on our own server. No Google Fonts and no social media plugins are loaded.")}
          </p>
          <p>
            {tx("Auf manchen Seiten (Erklärung, Ende einer Klassenrunde) gibt es eingebettete YouTube-Videos. Sie werden über", "Some pages (the guide, the end of a class round) contain embedded YouTube videos. They are loaded through")} <code>youtube-nocookie.com</code> {tx("erst geladen, wenn du auf „Video laden“ klickst. Vorher wird nichts an YouTube übertragen. Nach dem Klick erhält YouTube (Google) technisch bedingt deine IP-Adresse und kann Daten in deinem Browser speichern. Rechtsgrundlage ist deine Einwilligung durch den Klick (Art. 6 Abs. 1 lit. a DSGVO).", "only when you click “Load video”. Nothing is sent to YouTube before that. After the click, YouTube (Google) receives your IP address for technical reasons and may store data in your browser. The legal basis is your consent by clicking (Art. 6(1)(a) GDPR).")}
          </p>

          <h2 className="legal-h">{tx("9. Deine Rechte", "9. Your rights")}</h2>
          <p>
            {tx("Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch (Art. 15 bis 21 DSGVO). Schreib dazu eine E-Mail an die oben genannte Adresse. Außerdem kannst du dich bei einer Datenschutz-Aufsichtsbehörde beschweren, zum Beispiel bei der Landesbeauftragten für den Datenschutz Niedersachsen.", "You have the right to access, rectification, erasure, restriction of processing, data portability and objection (Art. 15 to 21 GDPR). To use it, send an email to the address above. You can also complain to a data protection authority, for example the one in Lower Saxony (Landesbeauftragte für den Datenschutz Niedersachsen).")}
          </p>

          <h2 className="legal-h">{tx("10. Änderungen", "10. Changes")}</h2>
          <p>
            {tx("Wenn sich das Angebot ändert, passe ich diese Erklärung an. Die aktuelle Fassung steht immer hier.", "If the service changes, I will update this policy. The current version is always here.")}
          </p>

          <p style={{ marginTop: "2rem" }}>
            <Link to="/impressum">{tx("Impressum", "Legal notice")}</Link>
          </p>
        </main>
      </div>
    </div>
  );
};

export default Datenschutz;
