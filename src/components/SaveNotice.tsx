import { TriangleAlert } from "lucide-react";

import { useNav } from "@/app/nav";
import type { Screen } from "@/app/nav";
import { useIsSaved } from "@/store/appStore";

/** The boards need the whole screen, so the notice waits for the next menu. */
const GAMES: Screen[] = ["search", "worm", "guess"];

/** Says when this device refuses to save, so nobody loses points without knowing. */
export function SaveNotice() {
  const saved = useIsSaved();
  const { screen } = useNav();
  return (
    <div role="alert">
      {!saved && !GAMES.includes(screen) && (
        <p className="paper mx-4 mt-[calc(1rem+env(safe-area-inset-top))] flex max-w-md items-start gap-3 rounded-2xl px-4 py-3 font-semibold sm:mx-auto">
          <TriangleAlert className="mt-0.5 size-5 shrink-0 text-ruby" aria-hidden />
          This device isn’t letting Word Quest save, so new points and words may be lost.
        </p>
      )}
    </div>
  );
}
