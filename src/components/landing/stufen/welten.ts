import type { MiniWelt } from "@/lib/rl/mini";

/** Klasse 5 und 6: Diese Welt ist zugedeckt. Kürzester Weg: zehn Schritte. */
export const VERDECKT: MiniWelt = { karte: ["..#..Z", "..#.#.", "......", ".#.##.", ".#....", "S..#.."] };
/** Klasse 7 bis 10: Das Bonbon liegt auf einem von mehreren gleich kurzen Wegen. */
export const LOHN_WELT: MiniWelt = { karte: ["....Z", ".#.#.", "..B..", ".#.#.", "S...."] };
/** Oberstufe: Der kleine Schatz K liegt nah am Start, der große Z weiter weg. */
export const LABOR: MiniWelt = { karte: ["...Z", "#.#.", "S.K."] };
