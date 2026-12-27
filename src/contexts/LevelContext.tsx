import React, { createContext, useContext, ReactNode } from "react";
import type { Stufe } from "@/lib/stufe";

interface LevelContextType {
  levelMode: boolean;
  currentLevel: number;
  /** The year group; it decides which course of levels is played (lib/courses.ts). */
  stufe: Stufe;
  /** Called when the rover solves the current level (reaches the goal). */
  onLevelSolved?: () => void;
  /** Jumps to the next level (only offered after the current one is solved). */
  onNextLevel?: () => void;
}

const LevelContext = createContext<LevelContextType>({ levelMode: false, currentLevel: 1, stufe: "mittel" });

export function LevelProvider({ children, levelMode, currentLevel, stufe, onLevelSolved, onNextLevel }: LevelContextType & { children: ReactNode }) {
  return (
    <LevelContext.Provider value={{ levelMode, currentLevel, stufe, onLevelSolved, onNextLevel }}>
      {children}
    </LevelContext.Provider>
  );
}

export function useLevel() {
  return useContext(LevelContext);
}
