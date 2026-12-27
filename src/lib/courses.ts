import { LEVEL_COACH, type CoachSlide } from "@/lib/levelCoach";
import { LEVEL_OBJECTIVES, type LevelObjective } from "@/lib/levelObjectives";
import { LEVEL_CONFIGS, type LevelNumber, type UnlockedFeatures } from "@/lib/levelProgression";
import { LEVEL_WORLDS, type LevelWorld } from "@/lib/levelWorlds";
import type { Stufe } from "@/lib/stufe";
import type { TileType } from "@/components/RL/Tile";

export type LevelPicture = "neugier" | "lernrate" | "weitsicht" | "bonbon" | "falle" | "mauer" | "gitter" | "portal" | "alles" | "pokal";

export interface Dials {
  epsilon: number;
  alpha: number;
  gamma: number;
}

export interface CourseLevel {
  name: string;
  nameEn: string;
  description: string;
  descriptionEn: string;
  picture: LevelPicture;
  unlockedFeatures: UnlockedFeatures;
  world: LevelWorld;
  objective: LevelObjective;
  coach: CoachSlide[];
  /** Dials the level starts with. Without it they stay where they are. */
  start?: Dials;
}

export interface Course {
  /** No Greek letters and no technical terms, curiosity is the only dial. */
  plain: boolean;
  start: Dials;
  levels: CourseLevel[];
}

/*
 * Three courses, one per year group. A class plays only one of them, so each begins from scratch
 * and none may rely on something explained in another.
 *   unter:  one dial, then building. Everyday words.
 *   mittel: the ten levels, one dial at a time.
 *   ober:   all dials from the start, every level is an experiment.
 */

const NOTHING: UnlockedFeatures = {
  canPlaceWalls: false,
  canPlaceRewards: false,
  canPlacePunishments: false,
  canPlacePortals: false,
  canChangeGridSize: false,
  canUseLargeGrid: false,
  canAdjustAlpha: false,
  canAdjustGamma: false,
};

/** Draws a world from text: # wall, + reward, - penalty, O portal, S start, Z goal. */
const map = (...rows: string[]): LevelWorld => {
  const tiles: LevelWorld["tiles"] = [];
  const type: Record<string, TileType> = { "#": "obstacle", "+": "reward", "-": "punishment", O: "portal" };
  let agent = { x: 0, y: 0 };
  let goal = { x: 0, y: 0 };
  rows.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c === "S") agent = { x, y };
      else if (c === "Z") goal = { x, y };
      else if (type[c]) tiles.push({ x, y, type: type[c] });
    }),
  );
  return { size: rows.length, tiles, agent, goal };
};

const slide = (target: CoachSlide["target"], title: [string, string], text: [string, string]): CoachSlide => ({
  target,
  title: { de: title[0], en: title[1] },
  text: { de: text[0], en: text[1] },
});

const TASK = slide("objective", ["Deine Aufgabe", "Your task"], [
  "Hier steht, was du in diesem Level schaffen sollst. Was klappt, bekommt einen Haken.",
  "This is what you need to do in this level. Anything you've done gets a tick.",
]);
const GO = slide("start", ["Rover starten", "Start the rover"], [
  "Drück auf Start. Der Rover übt von selbst weiter, Runde für Runde.",
  "Hit Start. The rover keeps practicing by itself, run after run.",
]);
const pickTool = (target: CoachSlide["target"], de: string, en: string) =>
  slide(target, [`Werkzeug: ${de}`, `Tool: ${en}`], [
    `Tipp zuerst auf „${de}“ und dann auf ein freies Feld. Noch einmal tippen nimmt es wieder weg.`,
    `Tap “${en}” first, then an empty tile. Tapping again removes it.`,
  ]);

/* ---------- Years 5 and 6 ---------- */

const wallsOpen = { ...NOTHING, canPlaceWalls: true };
const rewardsOpen = { ...wallsOpen, canPlaceRewards: true };
const trapsOpen = { ...rewardsOpen, canPlacePunishments: true };
const sizeOpen = { ...trapsOpen, canChangeGridSize: true };
const portalsOpen = { ...sizeOpen, canUseLargeGrid: true, canPlacePortals: true };

const UNTER: Course = {
  plain: true,
  start: { epsilon: 0.2, alpha: 0.3, gamma: 0.9 },
  levels: [
    {
      name: "Neugier",
      nameEn: "Curiosity",
      description: "Der Rover kennt den Weg nicht. Lass ihn üben und schieb dabei den Regler für die Neugier hin und her.",
      descriptionEn: "The rover does not know the way. Let it practice and move the curiosity dial back and forth.",
      picture: "neugier",
      unlockedFeatures: NOTHING,
      world: LEVEL_WORLDS[1],
      objective: {
        efficientEpisodes: 2,
        stepFactor: 3.5,
        hint: {
          de: "Lass ihn ein paar Runden laufen. Dreh die Neugier dann herunter, damit er öfter nimmt, was er schon kennt.",
          en: "Let it run a few times. Then turn curiosity down, so it uses what it already knows more often.",
        },
      },
      coach: [
        TASK,
        GO,
        slide("explore", ["Neugier", "Curiosity"], [
          "Bei viel Neugier probiert der Rover ständig etwas Neues. Bei wenig geht er den Weg, den er schon kennt.",
          "With a lot of curiosity the rover keeps trying new things. With little it takes the way it already knows.",
        ]),
      ],
    },
    {
      name: "Mauern bauen",
      nameEn: "Build walls",
      description: "Bau dem Rover zwei Mauern in den Weg. Findet er trotzdem zum Ziel?",
      descriptionEn: "Put two walls in the rover's way. Does it still find the goal?",
      picture: "mauer",
      unlockedFeatures: wallsOpen,
      world: map("...#Z", ".#...", ".#.#.", "...#.", "S#..."),
      objective: {
        efficientEpisodes: 3,
        stepFactor: 2.5,
        build: [{ tile: "obstacle", extra: 2 }],
        hint: {
          de: "Einen Weg zum Ziel musst du frei lassen. Fahr ihn vorher mit dem Finger ab.",
          en: "You have to leave one way to the goal open. Trace it with your finger first.",
        },
      },
      coach: [TASK, pickTool("tool-obstacle", "Mauer", "Wall"), GO],
    },
    {
      name: "Belohnungen legen",
      nameEn: "Place rewards",
      description: "Leg dem Rover eine Belohnung hin. Dort bekommt er Punkte.",
      descriptionEn: "Put down a reward for the rover. It earns points there.",
      picture: "bonbon",
      unlockedFeatures: rewardsOpen,
      world: map("....Z", ".##..", "..#..", "#....", "S..#."),
      objective: {
        efficientEpisodes: 3,
        stepFactor: 2.5,
        build: [{ tile: "reward", extra: 1 }],
        hint: {
          de: "Leg die Belohnung auf den Weg zum Ziel. Liegt sie in einer Ecke, macht der Rover Umwege.",
          en: "Put the reward on the way to the goal. In a corner it makes the rover take detours.",
        },
      },
      coach: [TASK, pickTool("tool-reward", "Belohnung", "Reward"), GO],
    },
    {
      name: "Strafen legen",
      nameEn: "Place penalties",
      description: "Eine Strafe kostet Punkte. Leg eine auf den kürzesten Weg und schau, was der Rover macht.",
      descriptionEn: "A penalty costs points. Put one on the shortest way and see what the rover does.",
      picture: "falle",
      unlockedFeatures: trapsOpen,
      world: map(".....Z", ".#.#..", "...#..", "##....", "...#..", "S....."),
      objective: {
        efficientEpisodes: 3,
        stepFactor: 2.5,
        build: [{ tile: "punishment", extra: 1 }],
        hint: {
          de: "Schau auf die Pfeile neben der Strafe. Nach ein paar Runden zeigen sie von ihr weg.",
          en: "Look at the arrows next to the penalty. After a few runs they point away from it.",
        },
      },
      coach: [TASK, pickTool("tool-punishment", "Strafe", "Penalty"), GO],
    },
    {
      name: "Der Umweg",
      nameEn: "The detour",
      description: "Der gerade Weg ist voller Strafen. Bring den Rover dazu, dreimal hintereinander gut anzukommen.",
      descriptionEn: "The straight way is full of penalties. Get the rover to arrive well three times in a row.",
      picture: "alles",
      unlockedFeatures: trapsOpen,
      world: map("......Z", ".####.-", ".#..#.-", ".#....-", ".#.##.-", "......-", "S-----."),
      objective: {
        efficientEpisodes: 3,
        stepFactor: 1.75,
        hint: {
          de: "Am Anfang viel Neugier, damit er den Umweg findet. Danach wenig, damit er ihn auch nimmt.",
          en: "A lot of curiosity at first, so it finds the detour. Then little, so it takes it.",
        },
      },
      coach: [TASK, GO],
    },
    {
      name: "Ein größeres Feld",
      nameEn: "A bigger board",
      description: "Mach das Feld größer. Wie viele Runden braucht der Rover jetzt?",
      descriptionEn: "Make the board bigger. How many runs does the rover need now?",
      picture: "gitter",
      unlockedFeatures: sizeOpen,
      world: map("...#.Z", ".#.#..", ".#....", ".###..", "......", "S.#..."),
      objective: {
        efficientEpisodes: 3,
        stepFactor: 2.5,
        resizeGrid: true,
        hint: {
          de: "Wähl unter „Feld-Größe“ die Größe Mittel. Am Anfang irrt der Rover lange herum, stell das Tempo höher.",
          en: "Choose Medium under “Grid size”. The rover wanders for a long time at first, so turn up the speed.",
        },
      },
      coach: [
        TASK,
        slide("gridsize", ["Feld-Größe", "Grid size"], [
          "Tipp auf „Mittel“. Das Feld wird neu gebaut, und der Rover fängt wieder bei null an.",
          "Tap “Medium”. The board is rebuilt and the rover starts from zero again.",
        ]),
        GO,
      ],
    },
    {
      name: "Portale",
      nameEn: "Portals",
      description: "Wer in ein Portal fährt, kommt beim anderen wieder heraus. Setz zwei davon.",
      descriptionEn: "Drive into one portal and you come out of the other. Place two of them.",
      picture: "portal",
      unlockedFeatures: portalsOpen,
      world: map("...#..Z", ".#.#.#.", ".#...#.", ".####..", "....#..", ".##.#..", "S.#...."),
      objective: {
        efficientEpisodes: 3,
        stepFactor: 2.5,
        build: [{ tile: "portal", extra: 2 }],
        hint: {
          de: "Setz ein Portal neben den Start und das andere neben das Ziel. Dann ist der Weg kurz.",
          en: "Put one portal next to the start and the other next to the goal. That makes the way short.",
        },
      },
      coach: [TASK, pickTool("tool-portal", "Portal", "Portal"), GO],
    },
    {
      name: "Dein Parcours",
      nameEn: "Your own course",
      description: "Bau dem Rover einen schweren Parcours und bring ihn viermal hintereinander fast auf dem kürzesten Weg ins Ziel.",
      descriptionEn: "Build a hard course for the rover and get it to the goal four times in a row, almost on the shortest way.",
      picture: "pokal",
      unlockedFeatures: portalsOpen,
      world: map("......Z", ".......", "..#....", ".......", "....#..", ".......", "S......"),
      objective: {
        efficientEpisodes: 4,
        stepFactor: 1.75,
        build: [
          { tile: "obstacle", extra: 4 },
          { tile: "punishment", extra: 2 },
        ],
        hint: {
          de: "Wenn der Rover den Weg kennt, dreh die Neugier fast auf null.",
          en: "Once the rover knows the way, turn curiosity almost down to zero.",
        },
      },
      coach: [TASK, GO],
    },
  ],
};

/* ---------- Years 7 to 10 ---------- */

const PICTURES: LevelPicture[] = ["neugier", "lernrate", "weitsicht", "bonbon", "falle", "mauer", "gitter", "portal", "alles", "pokal"];

const MITTEL: Course = {
  plain: false,
  start: { epsilon: 0.2, alpha: 0.1, gamma: 0.85 },
  levels: PICTURES.map((picture, i) => {
    const level = (i + 1) as LevelNumber;
    const { level: _, ...config } = LEVEL_CONFIGS[level];
    return { ...config, picture, world: LEVEL_WORLDS[level], objective: LEVEL_OBJECTIVES[level], coach: LEVEL_COACH[level] };
  }),
};

/* ---------- Sixth form ---------- */

const dialsOpen = { ...NOTHING, canAdjustAlpha: true, canAdjustGamma: true };
const shapingOpen = { ...dialsOpen, canPlaceRewards: true };
const costOpen = { ...shapingOpen, canPlacePunishments: true, canPlaceWalls: true };
const everythingOpen = { ...costOpen, canChangeGridSize: true, canUseLargeGrid: true, canPlacePortals: true };

const RULE = slide("guide", ["Die Lernregel", "The learning rule"], [
  "Nach jedem Schritt gilt: neuer Wert = alter Wert + α · (Belohnung + γ · bester nächster Wert − alter Wert). Alles auf dieser Seite folgt daraus. In der Erklärung steht sie als Formel.",
  "After every step: new value = old value + α · (reward + γ · best next value − old value). Everything on this page follows from it. The guide has it as a formula.",
]);

const OBER: Course = {
  plain: false,
  start: { epsilon: 0.2, alpha: 0.1, gamma: 0.85 },
  levels: [
    {
      name: "Erkunden oder ausnutzen",
      nameEn: "Explore or exploit",
      description: "ε ist der Anteil zufälliger Schritte. Such einen Wert, mit dem der Rover das Ziel findet und den Weg dann auch nutzt.",
      descriptionEn: "ε is the share of random steps. Find a value with which the rover finds the goal and then uses the way.",
      picture: "neugier",
      start: { epsilon: 0.9, alpha: 0.2, gamma: 0.9 },
      unlockedFeatures: dialsOpen,
      world: map("..#..Z", ".##.#.", "......", ".#.##.", ".#....", "S..#.."),
      objective: {
        efficientEpisodes: 3,
        stepFactor: 2,
        hint: {
          de: "Bei ε = 0,9 sind neun von zehn Schritten Zufall. Die Pfeile stimmen dann oft schon, der Rover hält sich nur nicht daran.",
          en: "At ε = 0.9, nine out of ten steps are random. The arrows are often right by then, the rover just does not follow them.",
        },
      },
      coach: [
        RULE,
        slide("explore", ["Neugier ε", "Curiosity ε"], [
          "Mit Wahrscheinlichkeit ε geht der Rover irgendwohin, sonst dorthin, wo der Pfeil zeigt. Das nennt man Exploration und Exploitation.",
          "With probability ε the rover goes anywhere, otherwise where the arrow points. This is called exploration and exploitation.",
        ]),
        TASK,
        GO,
      ],
    },
    {
      name: "Den Zufall senken",
      nameEn: "Lower the randomness",
      description: "Jetzt soll der Rover fast fehlerfrei fahren. Ein fester Wert für ε reicht dafür kaum. Ändere ihn, während der Rover lernt.",
      descriptionEn: "Now the rover has to drive almost without mistakes. A fixed ε will hardly do. Change it while the rover is learning.",
      picture: "alles",
      start: { epsilon: 0.5, alpha: 0.2, gamma: 0.9 },
      unlockedFeatures: dialsOpen,
      world: map("....#.Z", ".##.#..", "..#....", "#.#.##.", "...#...", ".#...#.", "S..#..."),
      objective: {
        efficientEpisodes: 5,
        stepFactor: 1.15,
        hint: {
          de: "Erst erkunden lassen, bis die Pfeile vom Start zum Ziel reichen. Dann ε auf 0. Fachleute nennen das ε-Decay.",
          en: "Let it explore until the arrows reach from start to goal. Then set ε to 0. Experts call this ε decay.",
        },
      },
      coach: [TASK, GO],
    },
    {
      name: "Schnell lernen",
      nameEn: "Learn fast",
      description: "Der Rover hat nur 30 Episoden. Mit welcher Lernrate α reicht das? Schreib erst deine Vermutung auf.",
      descriptionEn: "The rover has only 30 episodes. Which learning rate α makes that enough? Write down your guess first.",
      picture: "lernrate",
      start: { epsilon: 0.2, alpha: 0.02, gamma: 0.9 },
      unlockedFeatures: dialsOpen,
      world: map(".....#Z", ".#.#.#.", ".#.#...", "...###.", ".#.....", ".###.#.", "S......"),
      objective: {
        efficientEpisodes: 3,
        stepFactor: 1.5,
        maxEpisodes: 30,
        hint: {
          de: "α sagt, welcher Teil der Überraschung übernommen wird. Bei 0,02 ändert sich pro Schritt fast nichts. Die Welt ist hier immer gleich, also darf α groß sein.",
          en: "α says which part of the surprise is taken over. At 0.02 hardly anything changes per step. This world never changes, so α may be large.",
        },
      },
      coach: [
        slide("alpha", ["Lernrate α", "Learning rate α"], [
          "α bestimmt, wie stark eine neue Erfahrung den alten Wert überschreibt.",
          "α decides how strongly a new experience overwrites the old value.",
        ]),
        TASK,
        GO,
      ],
    },
    {
      name: "Weit genug denken",
      nameEn: "Think far enough",
      description: "Neben dem Start liegt eine Belohnung, das Ziel ist weit weg. Wie groß muss γ sein, damit der Rover losfährt?",
      descriptionEn: "A reward lies next to the start, the goal is far away. How large must γ be for the rover to set off?",
      picture: "weitsicht",
      start: { epsilon: 0.1, alpha: 0.3, gamma: 0.3 },
      unlockedFeatures: dialsOpen,
      world: map(".....Z", ".###..", ".#....", ".#.#..", "+..#..", "S..#.."),
      objective: {
        efficientEpisodes: 4,
        stepFactor: 1.4,
        hint: {
          de: "Ein Ziel in n Schritten zählt am Start nur noch γ hoch n − 1. Bei γ = 0,3 bleibt nach zehn Schritten nichts übrig.",
          en: "A goal n steps away counts only γ to the power of n − 1 at the start. With γ = 0.3 nothing is left after ten steps.",
        },
      },
      coach: [
        slide("gamma", ["Weitsicht γ", "Foresight γ"], [
          "γ heißt auch Diskontfaktor. Er sagt, wie viel eine spätere Belohnung jetzt schon zählt.",
          "γ is also called the discount factor. It says how much a later reward counts right now.",
        ]),
        TASK,
        GO,
      ],
    },
    {
      name: "Belohnung gestalten",
      nameEn: "Shape the reward",
      description: "Setz zwei Belohnungen so, dass sie zum Ziel führen und nicht davon ablenken.",
      descriptionEn: "Place two rewards so that they lead to the goal and do not distract from it.",
      picture: "bonbon",
      start: { epsilon: 0.2, alpha: 0.3, gamma: 0.9 },
      unlockedFeatures: shapingOpen,
      world: map("...#...Z", ".#.#.#..", ".#...#..", ".#####..", "........", ".####.#.", ".#....#.", "S..##..."),
      objective: {
        efficientEpisodes: 4,
        stepFactor: 1.4,
        build: [{ tile: "reward", extra: 2 }],
        hint: {
          de: "Fachleute nennen das Reward Shaping. Leg die Belohnungen auf den kürzesten Weg. Leg sie danach in eine Sackgasse und vergleiche.",
          en: "Experts call this reward shaping. Put the rewards on the shortest way. Then put them in a dead end and compare.",
        },
      },
      coach: [pickTool("tool-reward", "Belohnung", "Reward"), TASK, GO],
    },
    {
      name: "Der Preis des Risikos",
      nameEn: "The price of risk",
      description: "Der kurze Weg führt direkt an einer Reihe Strafen entlang. Solange der Rover zufällige Schritte macht, tritt er hinein.",
      descriptionEn: "The short way runs right beside a row of penalties. As long as the rover takes random steps, it will hit them.",
      picture: "falle",
      start: { epsilon: 0.3, alpha: 0.3, gamma: 0.9 },
      unlockedFeatures: costOpen,
      world: map(".......", ".#.#.#.", ".......", ".#.#.#.", ".......", "S.....Z", ".-----."),
      objective: {
        efficientEpisodes: 5,
        stepFactor: 1.15,
        build: [{ tile: "punishment", extra: 1 }],
        hint: {
          de: "Q-Learning rechnet so, als würde der Rover nie danebentreten, und wählt deshalb den kurzen Weg. Mit kleinem ε geht das gut.",
          en: "Q-learning calculates as if the rover never slipped, so it picks the short way. With a small ε that works out.",
        },
      },
      coach: [pickTool("tool-punishment", "Strafe", "Penalty"), TASK, GO],
    },
    {
      name: "Der Zustandsraum",
      nameEn: "The state space",
      description: "Mach das Feld größer. Mehr Felder heißt mehr Werte, die der Rover lernen muss. Schätz vorher, wie viele Episoden dazukommen.",
      descriptionEn: "Make the board bigger. More tiles means more values to learn. Estimate first how many extra episodes that takes.",
      picture: "gitter",
      start: { epsilon: 0.2, alpha: 0.3, gamma: 0.9 },
      unlockedFeatures: everythingOpen,
      world: map("...#.Z", ".#.#..", ".#....", ".###..", "......", "S.#..."),
      objective: {
        efficientEpisodes: 4,
        stepFactor: 1.5,
        resizeGrid: true,
        hint: {
          de: "Auf dem Feld mit 6×6 gibt es 36 Zustände mit je vier Richtungen, auf 9×9 sind es 81. Ein höheres γ hilft bei langen Wegen.",
          en: "The 6×6 board has 36 states with four directions each, 9×9 has 81. A higher γ helps with long ways.",
        },
      },
      coach: [
        slide("gridsize", ["Feld-Größe", "Grid size"], [
          "Wähl hier „Mittel“ oder „Groß“. Der Rover fängt danach von vorn an.",
          "Choose “Medium” or “Large” here. The rover then starts from scratch.",
        ]),
        TASK,
        GO,
      ],
    },
    {
      name: "Die Prüfung",
      nameEn: "The exam",
      description: "Alles zusammen, und nur 40 Episoden Zeit. Leg deinen Plan fest, bevor du startest.",
      descriptionEn: "Everything at once, and only 40 episodes. Settle on a plan before you start.",
      picture: "pokal",
      start: { epsilon: 0.5, alpha: 0.05, gamma: 0.5 },
      unlockedFeatures: everythingOpen,
      world: map("...#..Z", ".#.#.#-", ".#...#.", ".###...", "+..#.#.", ".#...-.", "S..#..+"),
      objective: {
        efficientEpisodes: 5,
        stepFactor: 1.15,
        maxEpisodes: 40,
        hint: {
          de: "Großes α, großes γ, am Anfang etwas ε. Sobald die Pfeile bis zum Ziel reichen, ε auf 0.",
          en: "Large α, large γ, some ε at first. As soon as the arrows reach the goal, set ε to 0.",
        },
      },
      coach: [TASK, GO],
    },
  ],
};

export const COURSES: Record<Stufe, Course> = { unter: UNTER, mittel: MITTEL, ober: OBER };

export const levelCount = (stufe: Stufe) => COURSES[stufe].levels.length;

export const getCourseLevel = (stufe: Stufe, level: number): CourseLevel => {
  const { levels } = COURSES[stufe];
  return levels[Math.max(1, Math.min(levels.length, level)) - 1];
};

/** First level that opens a feature, or null when this course never does. */
export const getUnlockLevel = (stufe: Stufe, feature: keyof UnlockedFeatures): number | null => {
  const i = COURSES[stufe].levels.findIndex((l) => l.unlockedFeatures[feature]);
  return i < 0 ? null : i + 1;
};
