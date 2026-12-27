import { TUTORIAL_STORAGE_KEY } from "@/lib/rl/constants";

const INTRO_KEY = "rr-intro-seen";

/** True until the examples were closed once on this device. People who already played before they existed count as known. */
export function isFirstVisit(): boolean {
  try {
    const store = window.localStorage;
    return !store.getItem(INTRO_KEY) && !store.getItem(TUTORIAL_STORAGE_KEY) && Number(store.getItem("rr-max-unlocked-level") ?? 1) <= 1;
  } catch {
    // Without storage it would open on every page view.
    return false;
  }
}

export function markIntroSeen() {
  try {
    window.localStorage.setItem(INTRO_KEY, "true");
  } catch {
    /* only lasts for this visit */
  }
}
