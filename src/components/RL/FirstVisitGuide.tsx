import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { isFirstVisit, markIntroSeen } from "@/lib/firstVisit";
import { RLGuideDialog } from "./RLGuideDialog";

/** Opens the four playable examples by itself on the very first visit. Links to a certain spot (#…) go straight there. */
export function FirstVisitGuide({ onClose }: { onClose?: () => void }) {
  const { translate, isEnglish, setLanguage } = useLanguage();
  const [open, setOpen] = useState(() => isFirstVisit() && !window.location.hash);
  if (!open) return null;
  return (
    <RLGuideDialog
      open
      intro={{ toggleLanguage: () => setLanguage(isEnglish ? "de" : "en") }}
      onOpenChange={(next) => {
        if (next) return;
        markIntroSeen();
        setOpen(false);
        onClose?.();
      }}
      translate={translate}
    />
  );
}
