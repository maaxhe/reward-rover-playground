import { tx } from "@/lib/sprache";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import "./landing.css";

/**
 * Provider details (§ 5 DDG), same as the imprint on maximilianherrmann.com/impressum.html.
 */
const PROVIDER = {
  name: "Maximilian E. Herrmann",
  street: "Lotter Straße 25",
  city: tx("49078 Osnabrück, Deutschland", "49078 Osnabrück, Germany"),
  email: "contact@maximilianherrmann.com",
  site: "maximilianherrmann.com",
};

const Impressum = () => {
  useEffect(() => {
    document.title = tx("Impressum, Reward Rover", "Legal notice, Reward Rover");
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
          <h1 style={{ fontSize: "2.5rem", marginBottom: "2rem" }}>{tx("Impressum", "Legal notice")}</h1>

          <h2 className="legal-h">{tx("Angaben gemäß § 5 DDG", "Information according to § 5 DDG (German Digital Services Act)")}</h2>
          <p>
            <strong>{PROVIDER.name}</strong>
            <br />
            {PROVIDER.street && (
              <>
                {PROVIDER.street}
                <br />
              </>
            )}
            {PROVIDER.city}
          </p>

          <h2 className="legal-h">{tx("Kontakt", "Contact")}</h2>
          <p>
            {tx("E-Mail:", "Email:")} <a href={`mailto:${PROVIDER.email}`}>{PROVIDER.email}</a>
            <br />
            Website: <a href={`https://${PROVIDER.site}`}>{PROVIDER.site}</a>
          </p>

          <h2 className="legal-h">{tx("Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV", "Responsible for the content according to § 18 (2) MStV")}</h2>
          <p>
            {PROVIDER.name}
            <br />
            {PROVIDER.street}, {PROVIDER.city}
          </p>

          <h2 className="legal-h">{tx("Haftung für Inhalte", "Liability for content")}</h2>
          <p>
            {tx("Als Diensteanbieter bin ich für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich. Nach §§ 8 bis 10 DDG bin ich jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen oder nach Umständen zu forschen, die auf eine rechtswidrige Tätigkeit hinweisen. Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen nach den allgemeinen Gesetzen bleiben unberührt. Eine Haftung ist erst ab Kenntnis einer konkreten Rechtsverletzung möglich; bei Bekanntwerden entsprechender Rechtsverletzungen entferne ich diese Inhalte umgehend.", "As a service provider, I am responsible under general law for my own content on these pages. According to §§ 8 to 10 DDG, however, I am not obliged to monitor third-party information that is transmitted or stored, or to look for circumstances that point to illegal activity. Obligations under general law to remove or block the use of information remain unaffected. Liability is only possible from the moment a specific infringement becomes known; if I learn of such infringements, I will remove the content immediately.")}
          </p>

          <h2 className="legal-h">{tx("Haftung für Links", "Liability for links")}</h2>
          <p>
            {tx("Dieses Angebot enthält Links zu externen Websites Dritter, auf deren Inhalte ich keinen Einfluss habe. Für diese fremden Inhalte kann ich keine Gewähr übernehmen; verantwortlich ist stets der jeweilige Anbieter. Bei Bekanntwerden von Rechtsverletzungen entferne ich solche Links umgehend.", "This site contains links to external third-party websites whose content I have no influence on. I can't accept any liability for that content; the respective provider is always responsible. If I learn of legal infringements, I will remove such links immediately.")}
          </p>

          <h2 className="legal-h">{tx("Urheberrecht", "Copyright")}</h2>
          <p>
            {tx("Die von mir erstellten Inhalte und Werke auf diesen Seiten unterliegen dem deutschen Urheberrecht. Vervielfältigung, Bearbeitung, Verbreitung und jede Art der Verwertung außerhalb der Grenzen des Urheberrechts bedürfen der schriftlichen Zustimmung des jeweiligen Autors. Der Quellcode von Reward Rover ist öffentlich auf", "The content and works I have created on these pages are subject to German copyright law. Copying, editing, distributing and any kind of use beyond the limits of copyright require the written consent of the respective author. The source code of Reward Rover is public on")}{" "}
            <a href="https://github.com/maaxhe/reward-rover-playground" rel="noopener noreferrer">GitHub</a>{" "}
            {tx("einsehbar; maßgeblich ist die dort angegebene Lizenz.", "; the license stated there applies.")}
          </p>

          <h2 className="legal-h">{tx("Streitschlichtung", "Dispute resolution")}</h2>
          <p>
            {tx("Ich bin nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.", "I am neither willing nor obliged to take part in dispute resolution proceedings before a consumer arbitration board. This page is a translation, the German version is the binding one.")}
          </p>
        </main>
      </div>
    </div>
  );
};

export default Impressum;
