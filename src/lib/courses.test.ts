import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { worldToState as toState, type CompetitionWorld } from "@/lib/competition/world";
import { stepPlayground } from "@/lib/rl/playgroundStep";
import { COURSES, getUnlockLevel, type CourseLevel, type Dials } from "./courses";
import { evaluateObjective, shortestPathLength } from "./levelObjectives";

const worldToState = (world: CourseLevel["world"]) => toState(world as CompetitionWorld);

/** Drives the real game step until the runs are good enough. Returns the episode, Infinity if it never works. */
const episodesUntilSolved = ({ world, objective }: CourseLevel, plan: (episode: number) => Dials, cap = 150) => {
  let state = worldToState(world);
  for (let step = 0; step < 20_000 && state.episode < cap; step++) {
    const { epsilon, alpha, gamma } = plan(state.episode);
    const before = state.episode;
    state = stepPlayground(
      { ...state, isRunning: true },
      { explorationRate: epsilon, alpha, gamma, consumeRewards: false, rewardDecay: true, autoRestart: true, directionBias: null },
    ).nextState;
    if (state.episode === before) continue;
    const { solved } = evaluateObjective({
      // The learning is what is measured; building is up to the player.
      objective: { ...objective, build: undefined, resizeGrid: undefined },
      world, grid: state.grid, spawn: state.spawn, goal: state.goal, history: state.episodeHistory, alpha, gamma,
    });
    if (solved) return state.episode;
  }
  return Infinity;
};

const shareSolved = (level: CourseLevel, plan: (episode: number) => Dials) =>
  Array.from({ length: 20 }, () => episodesUntilSolved(level, plan)).filter(Number.isFinite).length / 20;

describe("courses", () => {
  beforeEach(() => {
    let a = 4711;
    vi.spyOn(Math, "random").mockImplementation(() => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    });
  });
  afterEach(() => vi.restoreAllMocks());

  it.each(Object.entries(COURSES))("%s: every world has a way to the goal and nothing opens before it is needed", (stufe, { levels }) => {
    levels.forEach(({ world, objective, unlockedFeatures }) => {
      expect(Number.isFinite(shortestPathLength(worldToState(world).grid, world.agent, world.goal))).toBe(true);
      const tools = { obstacle: "canPlaceWalls", reward: "canPlaceRewards", punishment: "canPlacePunishments", portal: "canPlacePortals" } as const;
      objective.build?.forEach(({ tile }) => expect(unlockedFeatures[tools[tile]]).toBe(true));
      if (objective.resizeGrid) expect(unlockedFeatures.canChangeGridSize).toBe(true);
    });
    expect(getUnlockLevel(stufe as keyof typeof COURSES, "canPlaceWalls")).not.toBeNull();
  });

  it("years 5 and 6 get no Greek letters and no technical terms", () => {
    const words = COURSES.unter.levels.map((l) => [l.name, l.description, l.objective.hint.de, ...l.coach.flatMap((c) => [c.title.de, c.text.de])].join(" ")).join(" ");
    expect(words).not.toMatch(/[αγε]|Epsilon|Q-|Policy|Lernrate|Weitsicht|Diskont|Episode|Exploration/);
    expect(getUnlockLevel("unter", "canAdjustAlpha")).toBeNull();
  });

  it.each(COURSES.unter.levels.map((l, i) => [i + 1, l] as const))("unter %i works without touching the dial", (_, level) => {
    expect(shareSolved(level, () => COURSES.unter.start)).toBeGreaterThanOrEqual(0.9);
  });

  it.each(COURSES.ober.levels.map((l, i) => [i + 1, l] as const))("ober %i works with a good plan", (_, level) => {
    expect(shareSolved(level, (ep) => ({ epsilon: ep < 8 ? 0.2 : 0, alpha: 0.5, gamma: 0.95 }))).toBeGreaterThanOrEqual(0.7);
  });

  // Levels 1 to 4, 6 and 8 are about a dial that starts out wrong; 5 and 7 are about the board.
  it.each([1, 2, 3, 4, 6, 8])("ober %i does not solve itself with the dials it starts with", (n) => {
    const level = COURSES.ober.levels[n - 1];
    expect(shareSolved(level, () => level.start!)).toBeLessThanOrEqual(0.2);
  });
});
