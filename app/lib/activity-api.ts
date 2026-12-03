import { BANK_API_URL, DATA_CHANGED_EVENT } from "../scenarios/practice-bank/bank-api";
import type { ClientActivityEventInput } from "../../workers/practice-bank/src/shared/daily-life-types";

export async function recordActivity(username: string, event: ClientActivityEventInput): Promise<void> {
  if (!username) return;
  try {
    const response = await fetch(`${BANK_API_URL}/activity/${encodeURIComponent(username)}/events`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(event),
    });
    if (response.ok && typeof window !== "undefined") {
      window.dispatchEvent(new Event(DATA_CHANGED_EVENT));
    }
  } catch {
    // Activity tracking is best-effort and never blocks the practice scenario.
  }
}
