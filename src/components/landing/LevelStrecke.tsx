import { useRef } from "react";
import { Link } from "react-router-dom";
import { COURSES, type LevelPicture } from "@/lib/courses";
import type { Stufe } from "@/lib/stufe";
import { useStrecke } from "@/hooks/useStrecke";
import neugier from "@/assets/schnitt/level-1.svg";
import lernrate from "@/assets/schnitt/level-2.svg";
import weitsicht from "@/assets/schnitt/level-3.svg";
import bonbon from "@/assets/schnitt/bonbon.svg";
import falle from "@/assets/schnitt/falle.svg";
import mauer from "@/assets/schnitt/mauer-2.svg";
import gitter from "@/assets/schnitt/level-7.svg";
import portal from "@/assets/schnitt/portal.svg";
import alles from "@/assets/schnitt/level-9.svg";
import pokal from "@/assets/schnitt/level-10.svg";
import "./Strecke.css";
import "./LevelStrecke.css";

const BILDER: Record<LevelPicture, string> = { neugier, lernrate, weitsicht, bonbon, falle, mauer, gitter, portal, alles, pokal };

interface Props {
  stufe: Stufe;
  translate: (de: string, en: string) => string;
}

/**
 * Die Überschrift als Sackgassen-Bahnhof, die Level als Haltestellen an der grünen Linie, wie in den anderen Werkzeugen.
 * Mit JavaScript pendelt eine kleine Bahn und hält überall (nicht bei "Bewegung reduzieren"). Ohne JavaScript: normale Liste.
 * Maße kommen aus Strecke.css: --sx = Mitte der Linie, --sy = Höhe des Rings.
 */
export function LevelStrecke({ stufe, translate }: Props) {
  const ref = useRef<HTMLUListElement>(null);
  useStrecke(ref, stufe);

  return (
    <ul ref={ref} data-strecke className="strecke level-strecke">
      <li className="kat">
        <h2 id="strecke" className="kat-titel">{translate("Die Strecke der Level", "The line of levels")}</h2>
      </li>
      {COURSES[stufe].levels.map((l, i) => (
        <li key={l.name}>
          <Link className="halt" to="/spiel">
            <img src={BILDER[l.picture]} alt="" width={76} height={76} />
            <span>
              <span className="halt-titel">
                {i + 1}. {translate(l.name, l.nameEn)}
              </span>
              <span className="halt-text">{translate(l.description, l.descriptionEn)}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
