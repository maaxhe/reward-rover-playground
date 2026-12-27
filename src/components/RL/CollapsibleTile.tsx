import { useEffect, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const STORAGE_PREFIX = "rr:tile:";
const OPEN_EVENT = "rr-tile-open";

/** Opens one row from outside, e.g. when a hint talks about something inside it. */
export const openTile = (id: string) => window.dispatchEvent(new CustomEvent<string>(OPEN_EVENT, { detail: id }));

const readStored = (id: string, fallback: boolean) => {
  try {
    const value = window.localStorage.getItem(STORAGE_PREFIX + id);
    return value === null ? fallback : value === "1";
  } catch {
    return fallback;
  }
};

const writeStored = (id: string, open: boolean) => {
  try {
    window.localStorage.setItem(STORAGE_PREFIX + id, open ? "1" : "0");
  } catch {
    /* storage can be blocked; the tile still works for this visit */
  }
};

interface Props {
  /** Stable key for remembering the open/closed state. */
  id: string;
  title: ReactNode;
  defaultOpen?: boolean;
  className?: string;
  /** Small element next to the title that stays visible when collapsed (e.g. a count badge). */
  aside?: ReactNode;
  children: ReactNode;
  "data-tutorial"?: string;
}

/** A row between thin lines whose body folds away behind its title; the choice survives a reload. */
export function CollapsibleTile({ id, title, defaultOpen = true, className, aside, children, "data-tutorial": tutorial }: Props) {
  const [open, setOpen] = useState(() => readStored(id, defaultOpen));

  useEffect(() => {
    const onOpen = (event: Event) => {
      if ((event as CustomEvent<string>).detail === id) setOpen(true);
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, [id]);

  const toggle = () => {
    setOpen((prev) => {
      writeStored(id, !prev);
      return !prev;
    });
  };

  return (
    <section data-tutorial={tutorial} className={cn("border-t-[1.5px] border-foreground/30", className)}>
      <button type="button" onClick={toggle} aria-expanded={open} className="flex min-h-12 w-full items-center justify-between gap-3 py-2 text-left">
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
        <span className="flex items-center gap-3">
          {aside}
          <ChevronDown aria-hidden className={cn("h-4 w-4 shrink-0 transition-transform", open && "rotate-180")} />
        </span>
      </button>
      {open && <div className="space-y-3 pb-5 pt-1">{children}</div>}
    </section>
  );
}
