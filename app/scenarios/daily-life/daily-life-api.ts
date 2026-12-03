import { request } from "../practice-bank/bank-api";
import type { DailyLifeSessionView } from "../../../workers/practice-bank/src/shared/daily-life-types";

export type DailyLifePayload = {
  session: DailyLifeSessionView | null;
  completedSessionsCount: number;
  username: string;
  fullName: string;
  firstName: string;
};

export type DailyLifeResult =
  | { status: "ready"; data: DailyLifePayload }
  | { status: "not-found" }
  | { status: "error" };

export async function getDailyLife(username: string): Promise<DailyLifeResult> {
  const result = await request(`/daily-life/${encodeURIComponent(username.trim())}`);
  if (result?.status === 200) return { status: "ready", data: result.body as DailyLifePayload };
  if (result?.status === 404) return { status: "not-found" };
  return { status: "error" };
}

export async function startNewDailyLifeSession(username: string): Promise<DailyLifeResult> {
  const result = await request(`/daily-life/${encodeURIComponent(username.trim())}/sessions`, {
    method: "POST",
    body: JSON.stringify({}),
  });
  if (result && (result.status === 200 || result.status === 201)) {
    return { status: "ready", data: result.body as DailyLifePayload };
  }
  if (result?.status === 404) return { status: "not-found" };
  return { status: "error" };
}

export async function resetDailyLifeSession(username: string): Promise<DailyLifeResult> {
  const result = await request(`/daily-life/${encodeURIComponent(username.trim())}/sessions/reset`, {
    method: "POST",
    body: JSON.stringify({}),
  });
  if (result && (result.status === 200 || result.status === 201)) {
    return { status: "ready", data: result.body as DailyLifePayload };
  }
  if (result?.status === 404) return { status: "not-found" };
  return { status: "error" };
}
