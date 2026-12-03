import { findAccountRow, identityOf, loadAccount } from "./accounts";
import { recordActivityEvent } from "./activity-events";
import { usernameKey, validateUsername } from "./bank";
import { json, readJson, secureRandom } from "./http";
import { sendScenarioMail } from "./mail-store";
import { makeEnquiryReference } from "./messaging";
import { creditSharedBalance, debitSharedBalance, readIdempotencyKey } from "./payments";
import { LEISURE, findLeisureActivity, type LeisureBookingView, type LeisureCategory } from "./shared/leisure";
import { movementMail, pounds, serviceMail } from "./shared/mail";

type BookingRow = {
  reference: string;
  activity_id: string;
  activity_name: string;
  category: string;
  day_label: string;
  slot_time: string;
  price_pence: number;
  status: string;
  payment_reference: string | null;
  created_at: string;
  cancelled_at: string | null;
};

function readUsername(raw: string): string | null {
  const checked = validateUsername(raw);
  return "error" in checked ? null : usernameKey(checked.username);
}

function present(row: BookingRow): LeisureBookingView {
  return {
    reference: row.reference,
    activityId: row.activity_id,
    activityName: row.activity_name,
    category: (row.category === "fitness" || row.category === "courts" ? row.category : "swimming") as LeisureCategory,
    dayLabel: row.day_label,
    slotTime: row.slot_time,
    pricePence: row.price_pence,
    status: row.status === "cancelled" ? "cancelled" : "confirmed",
    paymentReference: row.payment_reference,
    createdAt: row.created_at,
    cancelledAt: row.cancelled_at,
  };
}

async function bookingsFor(db: D1Database, key: string): Promise<LeisureBookingView[]> {
  const { results } = await db
    .prepare(
      `SELECT reference, activity_id, activity_name, category, day_label, slot_time, price_pence, status, payment_reference, created_at, cancelled_at
       FROM leisure_bookings WHERE username_key = ? ORDER BY created_at DESC, id DESC LIMIT 30`,
    )
    .bind(key)
    .all<BookingRow>();
  return results.map(present);
}

export async function getLeisure(env: Env, rawUsername: string): Promise<Response> {
  const key = readUsername(rawUsername);
  if (!key) return json({ error: "account_not_found" }, 404);
  const account = await findAccountRow(env.BANK_DB, key);
  if (!account) return json({ error: "account_not_found" }, 404);
  const [bank, bookings] = await Promise.all([loadAccount(env.BANK_DB, key), bookingsFor(env.BANK_DB, key)]);
  return json({
    identity: { username: account.username, ...identityOf(account), balancePence: bank?.balancePence ?? 0 },
    bookings,
  });
}

export async function bookLeisure(request: Request, env: Env, rawUsername: string): Promise<Response> {
  const key = readUsername(rawUsername);
  if (!key) return json({ error: "account_not_found" }, 404);
  const body = await readJson(request);
  if (!body) return json({ error: "bad_request" }, 400);

  const idempotencyKey = readIdempotencyKey(body.idempotencyKey);
  if (!idempotencyKey || idempotencyKey === "invalid") return json({ error: "bad_idempotency_key" }, 400);

  const account = await findAccountRow(env.BANK_DB, key);
  if (!account) return json({ error: "account_not_found" }, 404);

  const activity = typeof body.activityId === "string" ? findLeisureActivity(body.activityId) : undefined;
  const dayLabel = typeof body.dayLabel === "string" ? body.dayLabel.trim() : "";
  const slotTime = typeof body.slotTime === "string" ? body.slotTime.trim() : "";
  if (!activity) return json({ error: "invalid_booking", message: "Choose an activity from the list." }, 400);
  if (!activity.days.includes(dayLabel)) return json({ error: "invalid_booking", message: "Choose one of the available days." }, 400);
  if (!activity.slots.includes(slotTime)) return json({ error: "invalid_booking", message: "Choose one of the available times." }, 400);

  const now = new Date();
  const iso = now.toISOString();
  const paymentReference = `WL${Math.floor(secureRandom() * 10_000_000)
    .toString()
    .padStart(7, "0")}`;

  const debit = await debitSharedBalance(env.BANK_DB, {
    usernameKey: key,
    amountPence: activity.pricePence,
    postedAt: iso,
    description: `${LEISURE.name} — ${activity.name}`,
    type: "Leisure booking",
    category: "Leisure",
    reference: paymentReference,
    idempotencyKey,
  });

  if (!debit.ok) {
    if (debit.error === "insufficient_funds") {
      await recordActivityEvent(env.BANK_DB, {
        usernameKey: key,
        eventType: "leisure.payment_failed",
        sourceSite: "leisure",
        status: "failed",
        metadata: {
          reason: "insufficient_funds",
          activityId: activity.id,
          activityName: activity.name,
          category: activity.category,
          amountPence: activity.pricePence,
          balancePence: debit.balancePence,
        },
        createdAt: iso,
      });
      return json({ error: "insufficient_funds", balancePence: debit.balancePence }, 402);
    }
    return json({ error: debit.error }, 409);
  }

  const existing = await env.BANK_DB.prepare("SELECT reference FROM leisure_bookings WHERE payment_reference = ?")
    .bind(debit.reference)
    .first<{ reference: string }>();

  let reference = existing?.reference;
  if (!reference) {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      reference = makeEnquiryReference("WL", now, secureRandom);
      try {
        await env.BANK_DB.prepare(
          `INSERT INTO leisure_bookings
            (username_key, reference, activity_id, activity_name, category, day_label, slot_time, price_pence, status, payment_reference, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', ?, ?)`,
        )
          .bind(key, reference, activity.id, activity.name, activity.category, dayLabel, slotTime, activity.pricePence, debit.reference, iso)
          .run();
        break;
      } catch (error) {
        if (!String(error).includes("UNIQUE")) throw error;
        reference = undefined;
      }
    }
  }
  if (!reference) throw new Error("Could not save the leisure booking.");

  const bank = await loadAccount(env.BANK_DB, key);
  if (!debit.duplicate) {
    await recordActivityEvent(env.BANK_DB, {
      usernameKey: key,
      eventType: "leisure.booking_confirmed",
      sourceSite: "leisure",
      status: "completed",
      entityRef: reference,
      metadata: {
        reference,
        activityId: activity.id,
        activityName: activity.name,
        category: activity.category,
        dayLabel,
        slotTime,
        amountPence: activity.pricePence,
      },
      createdAt: iso,
    });
    await sendScenarioMail(env.BANK_DB, key, (holder) => [
      ...movementMail(holder, {
        description: `${LEISURE.name} — ${activity.name}`,
        amountPence: activity.pricePence,
        reference: debit.reference,
        paidAt: iso,
        balancePence: bank?.balancePence ?? debit.balancePence,
        kind: "card",
      }),
      ...serviceMail(holder, {
        from: "leisure",
        scenario: "leisure",
        subject: `Booking confirmed — ${activity.name} (${reference})`,
        body: `Dear ${holder.fullName},

Your session at Westford Leisure is booked.

Activity: ${activity.name}
Day & time: ${dayLabel} at ${slotTime} (${activity.durationMinutes} minutes)
Location: ${activity.location}
Amount paid: ${pounds(activity.pricePence)}
Booking reference: ${reference}

You can view or cancel this booking any time under My Bookings on Westford Leisure. Nothing here is a real booking.

Westford Leisure`,
        at: iso,
        eventKey: `leisure.booking:${reference}`,
        eventRef: reference,
      }),
    ]);
  }

  return json(
    {
      ok: true,
      reference,
      duplicate: debit.duplicate,
      balancePence: bank?.balancePence ?? debit.balancePence,
      bookings: await bookingsFor(env.BANK_DB, key),
    },
    201,
  );
}

export async function cancelLeisureBooking(env: Env, rawUsername: string, reference: string): Promise<Response> {
  const key = readUsername(rawUsername);
  if (!key) return json({ error: "account_not_found" }, 404);
  const booking = await env.BANK_DB.prepare(
    `SELECT reference, activity_id, activity_name, category, day_label, slot_time, price_pence, status, payment_reference, created_at, cancelled_at
     FROM leisure_bookings WHERE username_key = ? AND reference = ?`,
  )
    .bind(key, reference)
    .first<BookingRow>();
  if (!booking) return json({ error: "not_found" }, 404);
  if (booking.status === "cancelled") {
    const bank = await loadAccount(env.BANK_DB, key);
    return json({ ok: true, duplicate: true, balancePence: bank?.balancePence ?? null, bookings: await bookingsFor(env.BANK_DB, key) });
  }

  const now = new Date().toISOString();
  const credit = await creditSharedBalance(env.BANK_DB, {
    usernameKey: key,
    amountPence: booking.price_pence,
    postedAt: now,
    description: `${LEISURE.name} refund`,
    type: "Refund",
    category: "Leisure",
    reference: `RF${booking.reference}`,
    idempotencyKey: `leisure-refund-${booking.reference}`,
  });
  if (!credit.ok) return json({ error: credit.error }, 409);

  await env.BANK_DB.prepare("UPDATE leisure_bookings SET status = 'cancelled', cancelled_at = ? WHERE username_key = ? AND reference = ?")
    .bind(now, key, reference)
    .run();

  await recordActivityEvent(env.BANK_DB, {
    usernameKey: key,
    eventType: "leisure.booking_cancelled",
    sourceSite: "leisure",
    status: "cancelled",
    entityRef: reference,
    metadata: {
      reference,
      activityId: booking.activity_id,
      activityName: booking.activity_name,
      category: booking.category,
      refundPence: booking.price_pence,
    },
    createdAt: now,
  });

  await sendScenarioMail(env.BANK_DB, key, (holder) =>
    serviceMail(holder, {
      from: "leisure",
      scenario: "leisure",
      subject: `Booking cancelled — ${booking.activity_name} (${reference})`,
      body: `Dear ${holder.fullName},

Your booking ${reference} for ${booking.activity_name} (${booking.day_label} at ${booking.slot_time}) has been cancelled.

${pounds(booking.price_pence)} has been returned to your Westford Bank account as pretend money.

Westford Leisure`,
      at: now,
      eventKey: `leisure.cancel:${reference}`,
      eventRef: reference,
    }),
  );

  const bank = await loadAccount(env.BANK_DB, key);
  return json({ ok: true, balancePence: bank?.balancePence ?? credit.balancePence, bookings: await bookingsFor(env.BANK_DB, key) });
}
