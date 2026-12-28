/** Was man auf der Startseite programmiert, je Klassenstufe. Jede Stufe fängt von vorn an. */
import { tx } from "@/lib/sprache";
import type { Stufe } from "@/lib/stufe";
import { WORT, type Art, type Block, type Frage, type Garten } from "./maehen";

export interface Aufgabe {
  id: string;
  titel: string;
  text: string;
  /** Ein Programm muss in all diesen Gärten ankommen. */
  gaerten: Garten[];
  /** Blöcke zur Auswahl. Fehlt die Liste, schreibt man Python. */
  kasten?: Art[];
  fragen?: Frage[];
  /** Womit man anfängt, sonst mit dem Programm der Aufgabe davor */
  vorlage?: Block[] | string;
  /** Statt der Aufgabe davor: mit dem Programm dieser Aufgabe anfangen */
  wie?: string;
  tipp: string;
  /** Der Tipp als Programm, nur in Python */
  tippCode?: string;
  geschafft: string;
  /** Acht fremde Gärten auf einmal. Hier muss nicht alles klappen. */
  test?: true;
}

const { vor, links, rechts, frei_vorn, frei_links, frei_rechts, igel_vorn, blume_vorn } = WORT;
const KLEIN: Garten[] = ["klein5", "klein1", "klein7", "klein2", "klein3", "klein6", "klein4", "klein8"];
const GROSS: Garten[] = ["gross2", "gross7", "gross1", "gross5", "gross3", "gross8", "gross6", "gross4"];

const heim = (kasten: Art[]): Aufgabe => ({
  id: "heim",
  titel: tx("Zu Hause", "At home"),
  text: tx(
    "Das ist Mähwin, ein Mähroboter. Er macht nur, was in seinem Programm steht. Bring ihn mit Blöcken zur Ladestation.",
    "This is Mähwin, a robot mower. He only does what his program says. Use the blocks to bring him to the charging station.",
  ),
  gaerten: ["heim"],
  kasten,
  vorlage: [],
  tipp: tx("Mähwin schaut am Anfang nach rechts. Zähl die Felder bis zur ersten Ecke.", "Mähwin faces right at the start. Count the tiles to the first corner."),
  geschafft: tx("Angekommen. Du hast Mähwin jeden Schritt vorgeschrieben.", "He made it. You told Mähwin every single step."),
});

const nebenan = (kasten: Art[]): Aufgabe => ({
  id: "nebenan",
  titel: tx("Auch nebenan", "Next door too"),
  text: tx(
    "Mähwin soll jetzt auch nebenan mähen, mit demselben Programm. Probier zuerst dein altes. Der neue grüne Block sieht vor jedem Schritt nach, ob frei ist.",
    "Mähwin is to mow next door as well, with the same program. Try your old one first. The new green block checks before every step whether it is clear.",
  ),
  gaerten: ["heim", "nebenan"],
  kasten: [...kasten, "bis"],
  tipp: tx("Bis zur Hecke, drehen, bis zur Hecke, drehen, bis zur Hecke.", "To the hedge, turn, to the hedge, turn, to the hedge."),
  geschafft: tx("Ein Programm, zwei Gärten. Es zählt nicht mehr mit, es sieht nach.", "One program, two gardens. It no longer counts, it looks."),
});

const treppe = (kasten: Art[]): Aufgabe => ({
  id: "treppe",
  titel: tx("Die Treppe", "The staircase"),
  text: tx(
    "Hier wiederholt sich der Weg. Der orange Block „Wiederhole“ macht alles, was in ihm steckt, mehrmals.",
    "The path repeats itself here. The orange “Repeat” block does everything inside it several times.",
  ),
  gaerten: ["treppe"],
  kasten: [...kasten, "bis", "mal"],
  vorlage: [],
  tipp: tx("Eine Stufe sind vier Blöcke: vor, rechts, vor, links. Leg sie in „Wiederhole“.", "One stair is four blocks: forward, right, forward, left. Put them inside “Repeat”."),
  geschafft: tx("Treppe geschafft. Mit „Wiederhole“ passt sie in fünf Blöcke, egal, wie lang sie ist.", "Staircase done. With “Repeat” it fits into five blocks, however long it is."),
});

const UNTER: Aufgabe[] = [
  heim(["vor", "links", "rechts"]),
  nebenan(["vor", "links", "rechts"]),
  treppe(["vor", "links", "rechts"]),
  {
    id: "igel",
    titel: tx("Der Igel", "The hedgehog"),
    text: tx(
      "Hier schläft ein Igel. Mähwin merkt nur, ob vorn eine Hecke ist, den Igel sieht er nicht. Such einen Weg außen herum. Er darf ruhig lang sein.",
      "A hedgehog is asleep here. Mähwin only notices hedges, he does not see the hedgehog. Find a way around it. It may be a long one.",
    ),
    gaerten: ["gegenueber"],
    kasten: ["vor", "links", "rechts", "bis", "mal"],
    vorlage: [],
    tipp: tx("Dreh dich gleich am Start nach rechts und fahr zwei Felder nach unten.", "Turn right straight away at the start and drive two tiles down."),
    geschafft: tx("Der Igel schläft weiter. Aber morgen liegt er vielleicht woanders, und dein Programm weiß davon nichts.", "The hedgehog is still asleep. But tomorrow it may lie somewhere else, and your program will not know."),
  },
  {
    id: "test",
    titel: tx("Acht Gärten", "Eight gardens"),
    text: tx(
      "Mähwin wird verkauft. Acht Familien stellen ihn in ihren Garten, alle mit demselben Programm. In wie vielen kommt er an?",
      "Mähwin goes on sale. Eight families put him in their garden, all with the same program. In how many does he arrive?",
    ),
    gaerten: KLEIN,
    kasten: ["vor", "links", "rechts", "bis", "mal"],
    wie: "nebenan",
    tipp: tx("Bau eine Ecke mehr oder weniger ein und probier noch einmal. Gewinnst du einen Garten dazu, verlierst du oft einen anderen.", "Add or remove a corner and try again. If you win one garden, you often lose another."),
    geschafft: "",
    test: true,
  },
];

const MITTEL: Aufgabe[] = [
  heim(["vor", "links", "rechts"]),
  nebenan(["vor", "links", "rechts"]),
  treppe(["vor", "links", "rechts"]),
  {
    id: "kurven",
    titel: tx("Links oder rechts?", "Left or right?"),
    text: tx(
      "Zwei Gärten mit verschiedenen Kurven. „Immer wieder“ hört erst an der Station auf, „Wenn“ entscheidet unterwegs. Schreib ein Programm für beide.",
      "Two gardens with different bends. “Again and again” only stops at the station, “If” decides on the way. Write one program for both.",
    ),
    gaerten: ["kurveA", "kurveB"],
    kasten: ["vor", "links", "rechts", "bis", "mal", "immer", "wenn"],
    fragen: ["vorn", "links", "rechts"],
    vorlage: [],
    tipp: tx("Immer wieder: bis zur Hecke fahren. Wenn links frei ist, dreh dich links, sonst rechts.", "Again and again: drive to the hedge. If it is clear on the left, turn left, otherwise right."),
    geschafft: tx("Das ist schon eine richtige Regel: Sie passt auch auf Kurven, die du nie gesehen hast.", "That is a proper rule: it also fits bends you have never seen."),
  },
  {
    id: "igel",
    titel: tx("Der Igel zieht um", "The hedgehog moves"),
    text: tx(
      "Jede Nacht schläft der Igel woanders. „Wenn“ kann auch nach ihm fragen. Dein Programm muss in beiden Nächten klappen.",
      "Every night the hedgehog sleeps somewhere else. “If” can ask about it too. Your program has to work on both nights.",
    ),
    gaerten: ["nachtA", "nachtB"],
    kasten: ["vor", "links", "rechts", "bis", "mal", "immer", "wenn"],
    fragen: ["vorn", "links", "rechts", "igel"],
    vorlage: [],
    tipp: tx("Immer wieder: Wenn vorn ein Igel ist, fahr im Bogen um ihn herum, sonst ein Feld vor.", "Again and again: if there is a hedgehog ahead, drive around it, otherwise go one tile forward."),
    geschafft: tx("Beide Nächte geschafft, weil du an den Igel gedacht hast. An was hast du noch nicht gedacht?", "Both nights done, because you thought of the hedgehog. What have you not thought of yet?"),
  },
  {
    id: "test",
    titel: tx("Acht Gärten", "Eight gardens"),
    text: tx(
      "Mähwin wird verkauft. Acht Familien stellen ihn in ihren Garten, alle mit demselben Programm. Manche haben Igel, manche Blumen. In wie vielen kommt er an?",
      "Mähwin goes on sale. Eight families put him in their garden, all with the same program. Some have hedgehogs, some have flowers. In how many does he arrive?",
    ),
    gaerten: KLEIN,
    kasten: ["vor", "links", "rechts", "bis", "mal", "immer", "wenn"],
    fragen: ["vorn", "links", "rechts", "igel", "blume"],
    tipp: tx(
      "Eine starke Regel: immer mit der rechten Hand an der Hecke entlang. Wenn rechts frei ist, dreh dich rechts und fahr vor. Sonst: Wenn vorn frei ist, fahr vor, sonst dreh dich links.",
      "A strong rule: keep your right hand on the hedge. If it is clear on the right, turn right and go forward. Otherwise: if it is clear ahead, go forward, else turn left.",
    ),
    geschafft: "",
    test: true,
  },
];

const OBER: Aufgabe[] = [
  {
    id: "zeilen",
    titel: tx("Erste Zeilen", "First lines"),
    text: tx(
      `Das ist Mähwin, ein Mähroboter. Dieses Python-Programm zählt die Felder ab. Zu Hause klappt es, nebenan nicht. Schreib es so um, dass es in beiden Gärten zur Ladestation führt. ${frei_vorn}() sagt, ob vorn keine Hecke ist.`,
      `This is Mähwin, a robot mower. This Python program counts the tiles. It works at home, but not next door. Rewrite it so that it reaches the charging station in both gardens. ${frei_vorn}() tells you whether there is no hedge ahead.`,
    ),
    gaerten: ["heim", "nebenan"],
    vorlage: `for i in range(2):\n    ${vor}()\n${rechts}()\nfor i in range(2):\n    ${vor}()\n${links}()\nfor i in range(3):\n    ${vor}()`,
    tipp: tx("Eine while-Schleife fragt vor jedem Schritt nach:", "A while loop asks before every step:"),
    tippCode: `while ${frei_vorn}():\n    ${vor}()`,
    geschafft: tx("Das Programm zählt nicht mehr, es fragt nach. Deshalb passt es auf beide Gärten.", "The program no longer counts, it asks. That is why it fits both gardens."),
  },
  {
    id: "kurven",
    titel: tx("Kurven", "Bends"),
    text: tx(
      `Größere Gärten, mal geht es links weiter, mal rechts. while True: läuft, bis Mähwin an der Station ist. ${frei_links}() und ${frei_rechts}() sehen zur Seite.`,
      `Bigger gardens, sometimes it goes on to the left, sometimes to the right. while True: runs until Mähwin reaches the station. ${frei_links}() and ${frei_rechts}() look to the side.`,
    ),
    gaerten: ["hausA", "hausB"],
    vorlage: `while True:\n    while ${frei_vorn}():\n        ${vor}()\n    ${rechts}()  ${tx("# Und wenn es links weitergeht?", "# And if it goes on to the left?")}`,
    tipp: tx("Entscheide an jeder Ecke mit if und else:", "Decide at every corner with if and else:"),
    tippCode: `if ${frei_links}():\n    ${links}()\nelse:\n    ${rechts}()`,
    geschafft: tx("Eine Regel statt einer Wegbeschreibung. Sackgassen kennt sie aber noch nicht.", "A rule instead of directions. It does not know about dead ends yet, though."),
  },
  {
    id: "bahnen",
    titel: tx("Bahnen ziehen", "Mowing lanes"),
    text: tx(
      "Eine offene Wiese, und die Station steht irgendwo mittendrin. Hier hilft keine Hecke. Fahr den Garten in Bahnen ab, bis Mähwin sie trifft. Mit def baust du dir einen eigenen Befehl.",
      "An open lawn, and the station is somewhere in the middle. No hedge helps here. Cover the garden in lanes until Mähwin hits it. With def you build your own command.",
    ),
    gaerten: ["wieseA", "wieseB"],
    vorlage: `def ${tx("bahn", "lane")}():\n    while ${frei_vorn}():\n        ${vor}()\n\n${tx("bahn", "lane")}()\n${rechts}()\n${vor}()\n${rechts}()\n${tx("bahn", "lane")}()`,
    tipp: tx("Am rechten Rand wendest du nach rechts, am linken nach links. Beide Wenden gehören in eine while-Schleife:", "At the right edge you turn right, at the left edge left. Both turns belong in a while loop:"),
    tippCode: `while True:\n    ${tx("bahn", "lane")}()\n    ${rechts}()\n    ${vor}()\n    ${rechts}()\n    ${tx("bahn", "lane")}()\n    ${links}()\n    ...`,
    geschafft: tx("Das findet die Station überall auf einer leeren Wiese. Es kostet nur viele Schritte.", "This finds the station anywhere on an empty lawn. It just takes a lot of steps."),
  },
  {
    id: "sackgassen",
    titel: tx("Sackgassen", "Dead ends"),
    text: tx(
      "Zwei Heckengärten mit Sackgassen und Abzweigen. „Bis zur Hecke, dann links oder rechts“ reicht nicht mehr. Finde eine Regel, die aus jeder Sackgasse wieder herausführt.",
      "Two hedge gardens with dead ends and branches. “To the hedge, then left or right” is no longer enough. Find a rule that leads out of every dead end.",
    ),
    gaerten: ["irrA", "irrB"],
    vorlage: `while True:\n    if ${frei_vorn}():\n        ${vor}()\n    elif ${frei_links}():\n        ${links}()\n    else:\n        ${rechts}()`,
    tipp: tx("Leg in Gedanken die rechte Hand an die Hecke und lass sie nie los. Rechts hat also immer Vorrang:", "Imagine putting your right hand on the hedge and never letting go. So right always comes first:"),
    tippCode: `if ${frei_rechts}():\n    ${rechts}()\n    ${vor}()\nelif ...`,
    geschafft: tx("Das ist die Rechte-Hand-Regel für Irrgärten. Sie klappt immer, wenn die Station an einer Hecke liegt, die mit deiner zusammenhängt.", "This is the right-hand rule for mazes. It always works if the station is next to a hedge connected to yours."),
  },
  {
    id: "igel",
    titel: tx("Igel und Blumen", "Hedgehog and flowers"),
    text: tx(
      `Jetzt liegt etwas im Weg, das ${frei_vorn}() nicht bemerkt. ${igel_vorn}() und ${blume_vorn}() fragen danach. Fahr um beides herum, in beiden Gärten.`,
      `Now there is something in the way that ${frei_vorn}() does not notice. ${igel_vorn}() and ${blume_vorn}() ask about it. Drive around both, in both gardens.`,
    ),
    gaerten: ["beetA", "beetB"],
    vorlage: `def ${tx("ausweichen", "go_around")}():\n    ${links}()\n    ${vor}()\n    ${rechts}()\n\nwhile True:\n    if ${igel_vorn}():\n        ${tx("ausweichen", "go_around")}()\n    else:\n        ${vor}()`,
    tipp: tx("Der Bogen muss wieder auf der alten Reihe enden, und or verbindet zwei Fragen:", "The detour has to end on the old row again, and or joins two questions:"),
    tippCode: `if ${igel_vorn}() or ${blume_vorn}():`,
    geschafft: tx("Klappt. Aber was, wenn hinter dem Igel gleich die Blumen stehen? Jeder neue Fall braucht eine neue Zeile.", "It works. But what if the flowers are right behind the hedgehog? Every new case needs a new line."),
  },
  {
    id: "test",
    titel: tx("Acht Gärten", "Eight gardens"),
    text: tx(
      "Ein Programm, acht Gärten, die es nie gesehen hat: Kurven, offene Wiese, Igel, Blumen. In wie vielen kommt Mähwin an? Verbessere es, solange du magst.",
      "One program, eight gardens it has never seen: bends, open lawn, hedgehogs, flowers. In how many does Mähwin arrive? Improve it for as long as you like.",
    ),
    gaerten: GROSS,
    tipp: tx("Verbinde die Hand an der Hecke mit dem Ausweichen. Variablen gehen auch, zum Beispiel ein Zähler, der nach vielen Schritten die Regel wechselt:", "Combine the hand on the hedge with going around things. Variables work too, for example a counter that switches the rule after many steps:"),
    tippCode: `n = 0\nwhile True:\n    n += 1\n    ${rechts}()\n    while not ${frei_vorn}() or ${igel_vorn}() or ${blume_vorn}():\n        ${links}()\n    ${vor}()`,
    geschafft: "",
    test: true,
  },
];

export const AUFGABEN: Record<Stufe, Aufgabe[]> = { unter: UNTER, mittel: MITTEL, ober: OBER };
/** Die Gärten aus dem letzten Teil, in denen auch der Rover übt */
export const TESTGAERTEN: Record<Stufe, Garten[]> = { unter: KLEIN, mittel: KLEIN, ober: GROSS };
