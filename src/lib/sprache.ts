// Which language the site speaks. German is the default; English only after a choice: the button in the bar or ?lang=en in the address.
// A class link (see public/klasse.js) goes by its address alone, not by what was once chosen on that device, so printed QR codes stay German.
// Same key and rules as public/sprachwahl.js on coxilab.de. The language is fixed while the page is open, switching reloads it.
export type Sprache = "de" | "en";
const KEY = "coxilab-sprache";
const isSprache = (v: string | null | undefined): v is Sprache => v === "de" || v === "en";
const fromClassLink = () => document.documentElement.hasAttribute("data-schueler");

const read = (kind: "localStorage" | "sessionStorage") => {
  try {
    return window[kind].getItem(KEY);
  } catch {
    return null;
  }
};

function remember(sprache: Sprache) {
  try {
    sessionStorage.setItem(KEY, sprache);
    if (!fromClassLink()) localStorage.setItem(KEY, sprache);
  } catch {
    // storage blocked: the address still carries the choice
  }
}

function chosen(): Sprache | null {
  const fromLink = new URLSearchParams(window.location.search).get("lang");
  if (isSprache(fromLink)) {
    remember(fromLink);
    return fromLink;
  }
  const stored = read("sessionStorage") ?? (fromClassLink() ? null : read("localStorage"));
  return isSprache(stored) ? stored : null;
}

export const GEWAEHLT = chosen();
export const EN = GEWAEHLT === "en";
document.documentElement.lang = EN ? "en" : "de";

/** German and English side by side: tx("Hallo", "Hello"). */
export const tx = (de: string, en: string) => (EN ? en : de);

/** Remember the language and reload in it. The address says it too, so an English page can be passed on. */
export function wechsleSprache(sprache: Sprache) {
  remember(sprache);
  const url = new URL(window.location.href);
  if (sprache === "en") url.searchParams.set("lang", "en");
  else url.searchParams.delete("lang");
  window.history.replaceState(window.history.state, "", url);
  window.location.reload();
}

/** Links to the other tools take the language along, because this site has its own domain and its own storage. */
function mitSprache(href: string) {
  const url = new URL(href, window.location.href);
  if (!GEWAEHLT || url.hostname !== "coxilab.de") return href;
  if (url.pathname.startsWith("/dilemma/")) {
    if (EN && !url.pathname.startsWith("/dilemma/en/")) url.pathname = url.pathname.replace("/dilemma/", "/dilemma/en/");
  } else url.searchParams.set("lang", GEWAEHLT);
  return url.href;
}

if (GEWAEHLT)
  for (const kind of ["click", "auxclick", "contextmenu"])
    document.addEventListener(
      kind,
      (e) => {
        const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>("a[href]");
        if (!a) return;
        const href = mitSprache(a.href);
        if (href !== a.href) a.href = href;
      },
      true,
    );
