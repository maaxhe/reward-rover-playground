import type { ReactNode } from "react";
import { EN, tx, wechsleSprache, type Sprache } from "@/lib/sprache";

const LANGUAGE = {
  language: (EN ? "en" : "de") as Sprache,
  setLanguage: wechsleSprache,
  isEnglish: EN,
  translate: tx,
};

/** Kept so that components can go on asking for the language; the choice itself lives in lib/sprache.ts. */
export const LanguageProvider = ({ children }: { children: ReactNode }) => <>{children}</>;

export const useLanguage = () => LANGUAGE;
