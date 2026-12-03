import { request } from "../practice-bank/bank-api";
import type { LeisureBookingView } from "../../../workers/practice-bank/src/shared/leisure";

export type LeisureState = {
  identity: {
    username: string;
    fullName: string;
    balancePence: number;
  };
  bookings: LeisureBookingView[];
};

export type LeisureResult =
  | { status: "ready"; leisure: LeisureState }
  | { status: "not-found" }
  | { status: "error" };

export async function getLeisure(username: string): Promise<LeisureResult> {
  const result = await request(`/leisure/${encodeURIComponent(username.trim())}`);
  if (result?.status === 200) {
    return {
      status: "ready",
      leisure: {
        identity: result.body.identity as LeisureState["identity"],
        bookings: (result.body.bookings ?? []) as LeisureBookingView[],
      },
    };
  }
  if (result?.status === 404) return { status: "not-found" };
  return { status: "error" };
}

export type LeisureBookingResult =
  | { ok: true; reference: string; balancePence: number | null; bookings: LeisureBookingView[] }
  | { ok: false; reason: "insufficient-funds"; balancePence: number }
  | { ok: false; reason: "invalid"; message: string }
  | { ok: false; reason: "unavailable" };

export async function createLeisureBooking(
  username: string,
  input: { activityId: string; dayLabel: string; slotTime: string; idempotencyKey: string },
): Promise<LeisureBookingResult> {
  const result = await request(`/leisure/${encodeURIComponent(username)}/bookings`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  if (!result) return { ok: false, reason: "unavailable" };
  if (result.status === 200 || result.status === 201) {
    return {
      ok: true,
      reference: String(result.body.reference),
      balancePence: typeof result.body.balancePence === "number" ? result.body.balancePence : null,
      bookings: (result.body.bookings ?? []) as LeisureBookingView[],
    };
  }
  if (result.status === 402) {
    return {
      ok: false,
      reason: "insufficient-funds",
      balancePence: Number(result.body.balancePence ?? 0),
    };
  }
  if (result.status === 400) {
    return { ok: false, reason: "invalid", message: String(result.body.message ?? result.body.error ?? "Please check your selection and try again.") };
  }
  return { ok: false, reason: "unavailable" };
}

export type LeisureCancelResult =
  | { ok: true; balancePence: number | null; bookings: LeisureBookingView[] }
  | { ok: false; message: string };

export async function cancelLeisureBooking(username: string, reference: string): Promise<LeisureCancelResult> {
  const result = await request(`/leisure/${encodeURIComponent(username)}/bookings/${encodeURIComponent(reference)}/cancel`, {
    method: "POST",
    body: JSON.stringify({}),
  });
  if (result?.status === 200) {
    return {
      ok: true,
      balancePence: typeof result.body.balancePence === "number" ? result.body.balancePence : null,
      bookings: (result.body.bookings ?? []) as LeisureBookingView[],
    };
  }
  return { ok: false, message: "Could not cancel that booking right now. Try again." };
}
