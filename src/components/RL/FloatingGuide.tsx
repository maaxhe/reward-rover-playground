import { useLocation } from "react-router-dom";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { RLGuideButton } from "./RLGuideDialog";

/** "Erklärung" on the remaining pages. The classroom pages and the game carry their own button in the header, the beamer view stays clean.
 * The start page has it in the text (hero and below the experiments): floating there, it covered the boards on phones. */
export function FloatingGuide() {
  const { pathname } = useLocation();
  if (pathname.startsWith("/klasse") || pathname === "/spiel" || pathname === "/") return null;
  return (
    <LanguageProvider>
      <div className="fixed bottom-4 right-4 z-40">
        <RLGuideButton compact size="default" variant="default" className="px-5 text-base shadow-medium" />
      </div>
    </LanguageProvider>
  );
}
