"use client";

import { useSyncExternalStore } from "react";
import { ukToday } from "../../workers/practice-bank/src/shared/rolling-dates";

function subscribe(onChange: () => void): () => void {
  // Checks again when the learner comes back to the tab, and once a minute, so a page left open past midnight moves on.
  const timer = window.setInterval(onChange, 60_000);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", onChange);
  };
}

/**
 * Today's date in the UK, as "YYYY-MM-DD". Every date on the practice sites is worked out from this,
 * in the learner's browser, so a page that was built weeks ago still shows today's dates.
 */
export function useToday(): string {
  return useSyncExternalStore(subscribe, () => ukToday(), () => ukToday());
}
