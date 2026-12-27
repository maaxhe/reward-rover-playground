import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { chooseStufe, type Stufe } from "@/lib/stufe";
import { cn } from "@/lib/utils";

type T = (de: string, en: string) => string;

const WAHL: { id: Stufe; name: [string, string]; text: [string, string] }[] = [
  {
    id: "unter",
    name: ["Klasse 5 und 6", "Years 5 and 6"],
    text: ["Acht Level. Du steuerst, wie neugierig der Rover ist, und baust ihm Felder.", "Eight levels. You control how curious the rover is and build boards for it."],
  },
  {
    id: "mittel",
    name: ["Klasse 7 bis 10", "Years 7 to 10"],
    text: ["Zehn Level. In den ersten drei lernst du die drei Regler kennen, einen nach dem anderen.", "Ten levels. The first three introduce the three dials, one after the other."],
  },
  {
    id: "ober",
    name: ["Oberstufe", "Sixth form"],
    text: ["Acht Versuche mit allen drei Reglern, Fachwörtern und der Lernregel.", "Eight experiments with all three dials, the technical terms and the learning rule."],
  },
];

export const stufenName = (stufe: Stufe, t: T) => {
  const wahl = WAHL.find((w) => w.id === stufe) ?? WAHL[1];
  return t(...wahl.name);
};

interface Props {
  translate: T;
  /** Set when someone changes the year group later. Without it the question has to be answered first. */
  current?: Stufe;
  onDone?: () => void;
  toggleLanguage?: () => void;
}

/** Asks for the year group. Everything after it, examples and levels, starts from zero for that group. */
export function StufenFrage({ translate: t, current, onDone, toggleLanguage }: Props) {
  const must = !current;
  return (
    <Dialog open onOpenChange={(open) => !open && !must && onDone?.()}>
      <DialogContent className={cn("w-[calc(100vw-2rem)] max-w-xl rounded-[4px] p-5 sm:p-6", must && "[&>button:last-child]:hidden")} onOpenAutoFocus={(e) => e.preventDefault()}>
        <DialogTitle className="text-3xl font-extrabold">{t("In welcher Klasse bist du?", "Which year are you in?")}</DialogTitle>
        <DialogDescription className="text-base">
          {t("Danach richten sich die Beispiele und die Level. Jede Stufe fängt ganz von vorn an.", "The examples and levels depend on it. Every group starts right from the beginning.")}{" "}
          {toggleLanguage && (
            <button type="button" onClick={toggleLanguage} className="py-2 font-semibold underline underline-offset-2">
              {t("English", "Deutsch")}
            </button>
          )}
        </DialogDescription>
        <div className="grid gap-2.5">
          {WAHL.map((w) => (
            <button
              key={w.id}
              type="button"
              aria-pressed={current ? current === w.id : undefined}
              onClick={() => {
                chooseStufe(w.id);
                onDone?.();
              }}
              className="rounded-[4px] border-2 border-foreground px-4 py-3 text-left hover:bg-secondary aria-pressed:bg-secondary"
            >
              <span className="block font-display text-2xl font-extrabold leading-tight">
                {t(...w.name)}
                {current === w.id && <span className="ml-2 font-sans text-sm font-semibold">{t("gewählt", "chosen")}</span>}
              </span>
              <span className="block text-base text-muted-foreground">{t(...w.text)}</span>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
