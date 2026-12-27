import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { isFirstVisit, markIntroSeen } from "@/lib/firstVisit";
import { knownStufe, useKnownStufe } from "@/lib/stufe";
import { RLGuideDialog } from "./RLGuideDialog";
import { StufenFrage } from "./StufenFrage";

/** Whether something comes before the game: the question for the year group, the examples or both. Links to a certain spot (#…) go straight there. */
export const introPending = () => !window.location.hash && (isFirstVisit() || !knownStufe());

interface Props {
  onClose?: () => void;
  /** On the start page the year group can be picked on the page itself, so known visitors are not stopped there. */
  onlyFirst?: boolean;
}

/** First the year group, then its playable examples. Whoever has seen the examples is only asked for the year group. */
export function FirstVisitGuide({ onClose, onlyFirst = false }: Props) {
  const { translate, isEnglish, setLanguage } = useLanguage();
  const stufe = useKnownStufe();
  const [open, setOpen] = useState(() => introPending() && (isFirstVisit() || !onlyFirst));
  if (!open) return null;
  const close = () => {
    setOpen(false);
    onClose?.();
  };
  const toggleLanguage = () => setLanguage(isEnglish ? "de" : "en");
  if (!stufe) return <StufenFrage translate={translate} toggleLanguage={toggleLanguage} onDone={() => !isFirstVisit() && close()} />;
  return (
    <RLGuideDialog
      open
      intro={{ toggleLanguage }}
      onOpenChange={(next) => {
        if (next) return;
        markIntroSeen();
        close();
      }}
      translate={translate}
    />
  );
}
