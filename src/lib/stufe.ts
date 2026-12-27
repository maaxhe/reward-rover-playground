import { useSyncExternalStore } from "react";

export type Stufe = "unter" | "mittel" | "ober";
const KEY = "coxilab-stufe";
const isStufe = (v: string | null | undefined): v is Stufe => v === "unter" || v === "mittel" || v === "ober";

const listeners = new Set<() => void>();
/** Only used while storage is blocked; the choice then lasts until the page is closed. */
let unsaved: Stufe | null = null;

const save = (stufe: Stufe) => {
  try {
    localStorage.setItem(KEY, stufe);
  } catch {
    unsaved = stufe;
  }
};

/** The year group, if it is known: a class link fixes it (public/klasse.js), then the address (?stufe=…), then the last choice. */
export function knownStufe(): Stufe | null {
  if (isStufe(window.coxStufe)) return window.coxStufe;
  const fromLink = new URLSearchParams(window.location.search).get("stufe");
  if (isStufe(fromLink)) {
    // The address loses ?stufe= on the way from the start page to the game.
    save(fromLink);
    return fromLink;
  }
  try {
    const stored = localStorage.getItem(KEY);
    if (isStufe(stored)) return stored;
  } catch {
    // storage blocked
  }
  return unsaved;
}

export function chooseStufe(stufe: Stufe) {
  save(stufe);
  // The address counts before the last choice, so it has to change along.
  const url = new URL(window.location.href);
  if (url.searchParams.has("stufe")) {
    url.searchParams.set("stufe", stufe);
    window.history.replaceState(window.history.state, "", url);
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const useKnownStufe = () => useSyncExternalStore(subscribe, knownStufe);

/** The year group everything on the page adapts to. Years 7 to 10 until someone chooses. */
export const useStufe = (): Stufe => useKnownStufe() ?? "mittel";

/** Storage key per year group. Years 7 to 10 keep the old key, so nobody loses their progress. */
export const stufeKey = (key: string, stufe: Stufe) => (stufe === "mittel" ? key : `${key}:${stufe}`);
