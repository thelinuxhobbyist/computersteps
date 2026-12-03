import { findAccountRow } from "./accounts";
import { usernameKey, validateUsername } from "./bank";
import { json, readJson } from "./http";
import type { ClientActivityEventInput } from "./shared/daily-life-types";

export type ActivityStatus = "completed" | "failed" | "cancelled";

export type ActivityEventRecord = {
  id: number;
  eventType: string;
  sourceSite: string;
  status: ActivityStatus;
  entityRef: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
};

type ActivityRow = {
  id: number;
  event_type: string;
  source_site: string;
  status: string;
  entity_ref: string | null;
  metadata_json: string;
  created_at: string;
};

/**
 * Records a verified user activity against the shared ComputerSteps account.
 * A logging hiccup must never break the underlying bank, bill, booking or shop action.
 */
export async function recordActivityEvent(
  db: D1Database,
  input: {
    usernameKey: string;
    eventType: string;
    sourceSite: string;
    status: ActivityStatus;
    entityRef?: string | null;
    metadata?: Record<string, unknown>;
    createdAt?: string;
  },
): Promise<void> {
  try {
    const createdAt = input.createdAt ?? new Date().toISOString();
    await db
      .prepare(
        `INSERT INTO activity_events (username_key, event_type, source_site, status, entity_ref, metadata_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        input.usernameKey,
        input.eventType,
        input.sourceSite,
        input.status,
        input.entityRef ?? null,
        JSON.stringify(input.metadata ?? {}),
        createdAt,
      )
      .run();
  } catch (error) {
    console.error(JSON.stringify({ message: "Activity event was not recorded", eventType: input.eventType, error: String(error) }));
  }
}

export async function loadActivityEvents(db: D1Database, key: string, sinceIso: string): Promise<ActivityEventRecord[]> {
  try {
    const { results } = await db
      .prepare(
        `SELECT id, event_type, source_site, status, entity_ref, metadata_json, created_at
         FROM activity_events
         WHERE username_key = ? AND created_at >= ?
         ORDER BY created_at ASC, id ASC`,
      )
      .bind(key, sinceIso)
      .all<ActivityRow>();
    return results.map((row) => {
      let metadata: Record<string, unknown> = {};
      try {
        const parsed: unknown = JSON.parse(row.metadata_json);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) metadata = parsed as Record<string, unknown>;
      } catch {
        metadata = {};
      }
      const status: ActivityStatus = row.status === "failed" || row.status === "cancelled" ? row.status : "completed";
      return {
        id: row.id,
        eventType: row.event_type,
        sourceSite: row.source_site,
        status,
        entityRef: row.entity_ref,
        metadata,
        createdAt: row.created_at,
      };
    });
  } catch (error) {
    console.error(JSON.stringify({ message: "Could not load activity events", error: String(error) }));
    return [];
  }
}

function parseClientEvent(body: Record<string, unknown>): {
  eventType: ClientActivityEventInput["eventType"];
  sourceSite: string;
  entityRef: string | null;
  metadata: Record<string, unknown>;
} | null {
  const type = body.eventType;
  if (type === "bank.transaction_inspected") {
    const transactionId = Number(body.transactionId);
    const description = typeof body.description === "string" ? body.description.trim().slice(0, 100) : "";
    if (!Number.isInteger(transactionId) || transactionId <= 0 || !description) return null;
    const amountPence = typeof body.amountPence === "number" && Number.isFinite(body.amountPence) ? Math.round(body.amountPence) : undefined;
    const reference = typeof body.reference === "string" ? body.reference.trim().slice(0, 60) : null;
    return {
      eventType: type,
      sourceSite: "bank",
      entityRef: String(transactionId),
      metadata: { transactionId, description, ...(amountPence !== undefined ? { amountPence } : {}), reference },
    };
  }
  if (type === "bank.statement_downloaded") {
    const statementKey = typeof body.statementKey === "string" ? body.statementKey.trim().slice(0, 40) : "";
    const title = typeof body.title === "string" ? body.title.trim().slice(0, 80) : "";
    const fileName = typeof body.fileName === "string" ? body.fileName.trim().slice(0, 120) : "";
    if (!statementKey || !title || !fileName) return null;
    return {
      eventType: type,
      sourceSite: "bank",
      entityRef: statementKey,
      metadata: { statementKey, title, fileName },
    };
  }
  if (type === "energy.bill_inspected") {
    const reference = typeof body.reference === "string" ? body.reference.trim().slice(0, 60) : "";
    const amountPence = Number(body.amountPence);
    const status = typeof body.status === "string" ? body.status.trim().slice(0, 30) : "";
    if (!reference || !Number.isFinite(amountPence)) return null;
    return {
      eventType: type,
      sourceSite: "energy",
      entityRef: reference,
      metadata: { reference, amountPence: Math.round(amountPence), status },
    };
  }
  if (type === "deliveries.parcel_tracked") {
    const code = typeof body.code === "string" ? body.code.trim().toUpperCase() : "";
    const parcelStatus = typeof body.parcelStatus === "string" ? body.parcelStatus.trim().slice(0, 40) : "";
    if (!/^WF\d{8}$/.test(code)) return null;
    return {
      eventType: type,
      sourceSite: "deliveries",
      entityRef: code,
      metadata: { code, parcelStatus },
    };
  }
  if (type === "council.parking_reviewed") {
    const permitNumber = typeof body.permitNumber === "string" ? body.permitNumber.trim().slice(0, 40) : "";
    if (!/^WP-\d{5}$/.test(permitNumber)) return null;
    return {
      eventType: type,
      sourceSite: "council",
      entityRef: permitNumber,
      metadata: { permitNumber },
    };
  }
  if (type === "council.bins_checked") {
    const nextDate = typeof body.nextDate === "string" ? body.nextDate.trim().slice(0, 30) : "";
    const binType = typeof body.binType === "string" ? body.binType.trim().slice(0, 60) : "";
    if (!nextDate || !binType) return null;
    return {
      eventType: type,
      sourceSite: "council",
      entityRef: nextDate,
      metadata: { nextDate, binType },
    };
  }
  if (type === "jobs.safety_reviewed") {
    return {
      eventType: type,
      sourceSite: "jobs",
      entityRef: "safety",
      metadata: {},
    };
  }
  return null;
}

/** Records deliberate client-verified user actions (never passive page opens). */
export async function recordClientActivityEvent(request: Request, env: Env, rawUsername: string): Promise<Response> {
  const checked = validateUsername(rawUsername);
  if ("error" in checked) return json({ error: "account_not_found" }, 404);
  const key = usernameKey(checked.username);
  const account = await findAccountRow(env.BANK_DB, key);
  if (!account) return json({ error: "account_not_found" }, 404);

  const body = await readJson(request);
  if (!body) return json({ error: "bad_request" }, 400);
  const parsed = parseClientEvent(body);
  if (!parsed) return json({ error: "bad_event" }, 400);

  const now = new Date().toISOString();
  const recent = new Date(Date.now() - 3000).toISOString();
  const duplicate = await env.BANK_DB.prepare(
    `SELECT 1 FROM activity_events
     WHERE username_key = ? AND event_type = ? AND COALESCE(entity_ref, '') = ? AND created_at >= ?`,
  )
    .bind(key, parsed.eventType, parsed.entityRef ?? "", recent)
    .first();

  if (!duplicate) {
    await recordActivityEvent(env.BANK_DB, {
      usernameKey: key,
      eventType: parsed.eventType,
      sourceSite: parsed.sourceSite,
      status: "completed",
      entityRef: parsed.entityRef,
      metadata: parsed.metadata,
      createdAt: now,
    });
  }
  return json({ ok: true });
}
