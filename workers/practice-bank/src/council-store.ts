import { usernameKey, validateUsername } from "./bank";
import { findAccountRow, identityOf, loadAccount } from "./accounts";
import { recordActivityEvent } from "./activity-events";
import { addDays, ukToday } from "./energy";
import { formatLongDay, nextWeekday, rollForward, rollOffsetDays, splitDay, type Day } from "./shared/rolling-dates";
import { json, readJson, secureRandom } from "./http";
import { makeEnquiryReference, simulatedReply } from "./messaging";
import { debitSharedBalance, readIdempotencyKey } from "./payments";
import { sendScenarioMail } from "./mail-store";
import { movementMail, pounds, serviceMail } from "./shared/mail";
import { COUNCIL, COUNCIL_INSTALMENT_PENCE, COUNCIL_REQUEST_KINDS, PARKING_RENEWAL_PENCE, PARKING_VOUCHER_PACK_PENCE, type CouncilRequestKind } from "./shared/council";
import type { CouncilAccount, CouncilBill, CouncilParkingPermit, CouncilPayment, CouncilServiceRequest } from "./shared/council-types";

type CouncilRow = {
  username_key: string;
  resident_number: string;
  council_tax_reference: string;
  council_tax_band: string;
  created_at: string;
};

type BillRow = {
  id: number;
  reference: string;
  year_label: string;
  issued_on: string;
  period_start: string;
  due_on: string;
  instalment_number: number;
  instalments_total: number;
  amount_pence: number;
};

type PaymentRow = { id: number; paid_at: string; amount_pence: number; method: string; reference: string };
type RequestRow = {
  id: number;
  kind: string;
  topic: string;
  location: string | null;
  body: string;
  reference: string;
  status: string;
  submitted_at: string;
  reply_at: string | null;
  reply_body: string | null;
};

function readUsername(raw: string): string | null {
  const checked = validateUsername(raw);
  return "error" in checked ? null : usernameKey(checked.username);
}

function digits(count: number): string {
  return Array.from({ length: count }, () => Math.floor(secureRandom() * 10)).join("");
}

/** The blue bin is collected on Wednesdays, so the next collection is always a few days away. */
function binsFor(today: Day) {
  return {
    nextDate: nextWeekday(today, 3, 2),
    binType: "Blue recycling bin",
    briefing: "Put the blue recycling bin out by 7am. The crew collects cardboard, paper, tins and plastic bottles.",
  };
}

/** The council tax year starts in April, so January to March still belongs to the year before. */
function taxYearStart(today: Day): number {
  const { year, month } = splitDay(today);
  return month >= 4 ? year : year - 1;
}

function taxYearLabel(today: Day): string {
  const start = taxYearStart(today);
  return `${start}/${String(start + 1).slice(2)}`;
}

async function createCouncilAccount(db: D1Database, usernameKeyValue: string): Promise<void> {
  const now = new Date();
  const today = ukToday(now);
  const issuedOn = today;
  const dueOn = addDays(today, 14);
  const year = taxYearStart(today);
  const yearLabel = taxYearLabel(today);

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const residentNumber = `RC-${digits(5)}`;
    const councilTaxReference = `WK-${digits(8)}`;
    const billReference = `CT-${digits(6)}`;
    try {
      await db.batch([
        db
          .prepare(
            `INSERT INTO council_accounts (username_key, resident_number, council_tax_reference, council_tax_band, created_at)
             VALUES (?, ?, ?, 'C', ?)`,
          )
          .bind(usernameKeyValue, residentNumber, councilTaxReference, now.toISOString()),
        db
          .prepare(
            `INSERT INTO council_tax_bills (username_key, reference, year_label, issued_on, period_start, due_on, instalment_number, instalments_total, amount_pence)
             VALUES (?, ?, ?, ?, ?, ?, 1, 10, ?)`,
          )
          .bind(usernameKeyValue, billReference, yearLabel, issuedOn, `${year}-04-01`, dueOn, COUNCIL_INSTALMENT_PENCE),
      ]);
      return;
    } catch (error) {
      const message = String(error);
      if (message.includes("council_accounts.username_key")) return;
      if (!message.includes("UNIQUE")) throw error;
    }
  }
  throw new Error("Could not open a Westford Council account.");
}

function withPaymentStatus(bills: CouncilBill[], payments: CouncilPayment[]): CouncilBill[] {
  let remaining = payments.reduce((sum, payment) => sum + payment.amountPence, 0);
  return bills.map((bill) => {
    const paid = Math.min(bill.amountPence, remaining);
    remaining -= paid;
    return { ...bill, status: paid >= bill.amountPence ? "paid" : "unpaid" };
  });
}

type ParkingRow = {
  username_key: string;
  permit_number: string;
  zone: string;
  status: string;
  expires_on: string;
  renewal_fee_pence: number;
  visitor_vouchers: number;
  last_renewed_at: string | null;
};

async function ensureParkingPermit(db: D1Database, key: string): Promise<CouncilParkingPermit> {
  const existing = await db.prepare("SELECT * FROM council_parking_permits WHERE username_key = ?").bind(key).first<ParkingRow>();
  if (existing) {
    const status = existing.status === "active" ? "active" : "renewal_due";
    // A permit waiting to be renewed is always due soon, however long ago the account was opened.
    const expiresOn = status === "renewal_due" ? rollForward(existing.expires_on, ukToday(new Date())) : existing.expires_on;
    return {
      permitNumber: existing.permit_number,
      zone: existing.zone,
      status,
      expiresOn,
      renewalFeePence: existing.renewal_fee_pence,
      visitorVouchers: existing.visitor_vouchers,
      lastRenewedAt: existing.last_renewed_at,
      reminderMessage:
        status === "renewal_due"
          ? `Reminder: your Zone B resident parking permit (${existing.permit_number}) is due for renewal on ${formatLongDay(expiresOn)}. Renew online or query this notice if you no longer need a permit.`
          : `Your Zone B resident parking permit (${existing.permit_number}) is active until ${formatLongDay(expiresOn)}.`,
    };
  }
  const now = new Date();
  const expiresOn = addDays(ukToday(now), 14);
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const permitNumber = `WP-${digits(5)}`;
    try {
      await db
        .prepare(
          `INSERT INTO council_parking_permits (username_key, permit_number, zone, status, expires_on, renewal_fee_pence, visitor_vouchers, created_at)
           VALUES (?, ?, 'Zone B — Westford Central', 'renewal_due', ?, ?, 4, ?)`,
        )
        .bind(key, permitNumber, expiresOn, PARKING_RENEWAL_PENCE, now.toISOString())
        .run();
      return {
        permitNumber,
        zone: "Zone B — Westford Central",
        status: "renewal_due",
        expiresOn,
        renewalFeePence: PARKING_RENEWAL_PENCE,
        visitorVouchers: 4,
        lastRenewedAt: null,
        reminderMessage: `Reminder: your Zone B resident parking permit (${permitNumber}) is due for renewal on ${formatLongDay(expiresOn)}. Renew online or query this notice if you no longer need a permit.`,
      };
    } catch (error) {
      const message = String(error);
      if (message.includes("council_parking_permits.username_key")) return ensureParkingPermit(db, key);
      if (!message.includes("UNIQUE")) throw error;
    }
  }
  throw new Error("Could not open a Westford Council parking permit.");
}

export async function loadCouncil(db: D1Database, key: string): Promise<CouncilAccount | null> {
  const account = await findAccountRow(db, key);
  if (!account) return null;

  let council = await db.prepare("SELECT * FROM council_accounts WHERE username_key = ?").bind(key).first<CouncilRow>();
  if (!council) {
    await createCouncilAccount(db, key);
    council = await db.prepare("SELECT * FROM council_accounts WHERE username_key = ?").bind(key).first<CouncilRow>();
    if (!council) throw new Error("Council account was not created.");
  }

  const [bills, payments, requests] = await db.batch([
    db.prepare("SELECT * FROM council_tax_bills WHERE username_key = ? ORDER BY period_start, instalment_number, id").bind(key),
    db.prepare("SELECT id, paid_at, amount_pence, method, reference FROM council_tax_payments WHERE username_key = ? ORDER BY paid_at, id").bind(key),
    db
      .prepare(
        "SELECT id, kind, topic, location, body, reference, status, submitted_at, reply_at, reply_body FROM council_requests WHERE username_key = ? ORDER BY submitted_at DESC, id DESC LIMIT 20",
      )
      .bind(key),
    db.prepare("UPDATE accounts SET last_used_at = ? WHERE username_key = ?").bind(new Date().toISOString(), key),
  ]);

  const paymentList: CouncilPayment[] = (payments.results as PaymentRow[]).map((row) => ({
    id: row.id,
    paidAt: row.paid_at,
    amountPence: row.amount_pence,
    method: row.method,
    reference: row.reference,
  }));
  // Bills opened weeks ago still show a due date that is coming up, never one that has passed.
  const today = ukToday(new Date());
  const billList = withPaymentStatus(
    (bills.results as BillRow[]).map((row) => {
      const shift = rollOffsetDays(row.due_on, today);
      return {
        id: row.id,
        reference: row.reference,
        yearLabel: taxYearLabel(today),
        issuedOn: addDays(row.issued_on, shift),
        periodStart: row.period_start,
        dueOn: addDays(row.due_on, shift),
        instalmentNumber: row.instalment_number,
        instalmentsTotal: row.instalments_total,
        amountPence: row.amount_pence,
        status: "unpaid" as const,
      };
    }),
    paymentList,
  );
  const billed = billList.reduce((sum, bill) => sum + bill.amountPence, 0);
  const paid = paymentList.reduce((sum, payment) => sum + payment.amountPence, 0);
  const identity = identityOf(account);
  const parkingPermit = await ensureParkingPermit(db, key);

  return {
    username: account.username,
    ...identity,
    residentNumber: council.resident_number,
    councilTaxReference: council.council_tax_reference,
    councilTaxBand: council.council_tax_band,
    balancePence: Math.max(0, billed - paid),
    bills: billList,
    payments: [...paymentList].reverse(),
    requests: (requests.results as RequestRow[]).map(
      (row): CouncilServiceRequest => ({
        id: row.id,
        kind: row.kind,
        topic: row.topic,
        location: row.location,
        body: row.body,
        reference: row.reference,
        status: row.status,
        submittedAt: row.submitted_at,
        replyAt: row.reply_at,
        replyBody: row.reply_body,
      }),
    ),
    bins: binsFor(today),
    parkingPermit,
  };
}

export async function getCouncil(env: Env, rawUsername: string): Promise<Response> {
  const key = readUsername(rawUsername);
  const council = key ? await loadCouncil(env.BANK_DB, key) : null;
  return council ? json({ council }) : json({ error: "account_not_found" }, 404);
}

async function rememberCouncilPayment(db: D1Database, key: string, paidAt: string, amountPence: number, reference: string): Promise<void> {
  await db
    .prepare(
      `INSERT INTO council_tax_payments (username_key, paid_at, amount_pence, method, reference)
       SELECT ?1, ?2, ?3, 'practice_bank', ?4
       WHERE NOT EXISTS (SELECT 1 FROM council_tax_payments WHERE username_key = ?1 AND reference = ?4)`,
    )
    .bind(key, paidAt, amountPence, reference)
    .run();
}

/** Pays the next unpaid council tax instalment from the shared Westford Bank balance. */
export async function payCouncilTax(request: Request, env: Env, rawUsername: string): Promise<Response> {
  const key = readUsername(rawUsername);
  if (!key) return json({ error: "account_not_found" }, 404);
  const body = await readJson(request);
  if (!body) return json({ error: "bad_request" }, 400);
  const idempotencyKey = readIdempotencyKey(body.idempotencyKey);
  if (idempotencyKey === "invalid" || !idempotencyKey) return json({ error: "bad_idempotency_key" }, 400);

  const council = await loadCouncil(env.BANK_DB, key);
  if (!council) return json({ error: "account_not_found" }, 404);
  const next = council.bills.find((bill) => bill.status !== "paid");
  if (!next) return json({ error: "nothing_to_pay", council }, 400);

  const now = new Date().toISOString();
  const reference = `WC${Math.floor(secureRandom() * 10_000_000)
    .toString()
    .padStart(7, "0")}`;
  const debit = await debitSharedBalance(env.BANK_DB, {
    usernameKey: key,
    amountPence: next.amountPence,
    postedAt: now,
    description: COUNCIL.name,
    type: "Council Tax",
    category: "Bills",
    reference,
    idempotencyKey,
  });

  if (!debit.ok) {
    if (debit.error === "insufficient_funds") {
      await recordActivityEvent(env.BANK_DB, {
        usernameKey: key,
        eventType: "council.payment_failed",
        sourceSite: "council",
        status: "failed",
        metadata: { kind: "council_tax", reason: "insufficient_funds", amountPence: next.amountPence, balancePence: debit.balancePence },
        createdAt: now,
      });
      return json({ error: "insufficient_funds", balancePence: debit.balancePence, council }, 402);
    }
    return json({ error: debit.error }, 409);
  }

  await rememberCouncilPayment(env.BANK_DB, key, now, next.amountPence, debit.reference);
  const [updated, bank] = await Promise.all([loadCouncil(env.BANK_DB, key), loadAccount(env.BANK_DB, key)]);
  if (!debit.duplicate) {
    await recordActivityEvent(env.BANK_DB, {
      usernameKey: key,
      eventType: "council.tax_paid",
      sourceSite: "council",
      status: "completed",
      entityRef: debit.reference,
      metadata: { amountPence: next.amountPence, reference: debit.reference },
      createdAt: now,
    });
    await sendScenarioMail(env.BANK_DB, key, (holder) => [
      ...movementMail(holder, {
        description: COUNCIL.name,
        amountPence: next.amountPence,
        reference: debit.reference,
        paidAt: now,
        balancePence: bank?.balancePence ?? debit.balancePence,
        kind: "card",
      }),
      ...serviceMail(holder, {
        from: "council",
        scenario: "council",
        subject: `Council Tax payment received — ${debit.reference}`,
        body: `Dear ${holder.fullName},

We have received ${pounds(next.amountPence)} towards your Council Tax.

Reference: ${debit.reference}
Council Tax reference: ${council.councilTaxReference}

You can see the payment in My Account. This is practice money only.

Westford Council`,
        at: now,
        eventKey: `council.payment:${debit.reference}`,
        eventRef: debit.reference,
      }),
    ]);
  }
  return json({
    ok: true,
    duplicate: debit.duplicate,
    reference: debit.reference,
    amountPence: next.amountPence,
    balancePence: bank?.balancePence ?? debit.balancePence,
    council: updated,
  });
}

export async function sendCouncilRequest(request: Request, env: Env, rawUsername: string): Promise<Response> {
  const key = readUsername(rawUsername);
  if (!key) return json({ error: "account_not_found" }, 404);
  const body = await readJson(request);
  if (!body) return json({ error: "bad_request" }, 400);

  const kind = COUNCIL_REQUEST_KINDS.find((item) => item === body.kind);
  const topic = typeof body.topic === "string" ? body.topic.trim().slice(0, 80) : "";
  const message = typeof body.message === "string" ? body.message.trim().slice(0, 1000) : "";
  const location = typeof body.location === "string" ? body.location.trim().slice(0, 120) : "";
  const errors: Record<string, string> = {};
  if (!kind) errors.kind = "Choose the type of request.";
  if (topic.length < 2) errors.topic = "Choose a topic.";
  if (message.length < 10) errors.message = "Write a short message telling us how we can help (at least 10 letters).";
  if (Object.keys(errors).length > 0 || !kind) return json({ error: "invalid_request", errors }, 400);

  const council = await loadCouncil(env.BANK_DB, key);
  if (!council) return json({ error: "account_not_found" }, 404);

  const now = new Date();
  const sentAt = now.toISOString();
  const reply = simulatedReply(COUNCIL.name, council.fullName, topic);

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const reference = makeEnquiryReference("WC", now, secureRandom);
    try {
      await env.BANK_DB.prepare(
        `INSERT INTO council_requests (username_key, kind, topic, location, body, reference, status, submitted_at, reply_at, reply_body)
         VALUES (?, ?, ?, ?, ?, ?, 'replied', ?, ?, ?)`,
      )
        .bind(key, kind satisfies CouncilRequestKind, topic, location || null, message, reference, sentAt, sentAt, reply)
        .run();
      await recordActivityEvent(env.BANK_DB, {
        usernameKey: key,
        eventType: "council.request_submitted",
        sourceSite: "council",
        status: "completed",
        entityRef: reference,
        metadata: { kind, topic, location: location || null, reference },
        createdAt: sentAt,
      });
      await sendScenarioMail(env.BANK_DB, key, (holder) =>
        serviceMail(holder, {
          from: "council",
          scenario: "council",
          subject: `Request received — ${reference}`,
          body: `Dear ${holder.fullName},

Westford Council has logged your ${kind === "report" ? "problem report" : "service request"}.

Topic: ${topic}
${location ? `Place: ${location}\n` : ""}Reference: ${reference}

You can check the status in My Account. Nothing has been sent to a real council.

Westford Council`,
          at: sentAt,
          eventKey: `council.request:${reference}`,
          eventRef: reference,
        }),
      );
      return json({ council: await loadCouncil(env.BANK_DB, key), reference }, 201);
    } catch (error) {
      if (!String(error).includes("UNIQUE")) throw error;
    }
  }
  throw new Error("Could not generate a unique council reference.");
}

/** Renews the resident parking permit for 12 months from the shared Westford Bank balance. */
export async function renewParkingPermit(request: Request, env: Env, rawUsername: string): Promise<Response> {
  const key = readUsername(rawUsername);
  if (!key) return json({ error: "account_not_found" }, 404);
  const body = await readJson(request);
  if (!body) return json({ error: "bad_request" }, 400);
  const idempotencyKey = readIdempotencyKey(body.idempotencyKey);
  if (idempotencyKey === "invalid" || !idempotencyKey) return json({ error: "bad_idempotency_key" }, 400);

  const council = await loadCouncil(env.BANK_DB, key);
  if (!council) return json({ error: "account_not_found" }, 404);
  const permit = council.parkingPermit;
  if (permit.status === "active") return json({ error: "already_active", council }, 400);

  const now = new Date();
  const iso = now.toISOString();
  const reference = `WP${digits(7)}`;
  const debit = await debitSharedBalance(env.BANK_DB, {
    usernameKey: key,
    amountPence: permit.renewalFeePence,
    postedAt: iso,
    description: `${COUNCIL.name} — Parking Permit`,
    type: "Parking permit",
    category: "Bills",
    reference,
    idempotencyKey,
  });

  if (!debit.ok) {
    if (debit.error === "insufficient_funds") {
      await recordActivityEvent(env.BANK_DB, {
        usernameKey: key,
        eventType: "council.payment_failed",
        sourceSite: "council",
        status: "failed",
        metadata: { kind: "parking", reason: "insufficient_funds", amountPence: permit.renewalFeePence, balancePence: debit.balancePence },
        createdAt: iso,
      });
      return json({ error: "insufficient_funds", balancePence: debit.balancePence, council }, 402);
    }
    return json({ error: debit.error }, 409);
  }

  const nextExpiry = addDays(ukToday(now), 365);
  await env.BANK_DB.prepare(
    "UPDATE council_parking_permits SET status = 'active', expires_on = ?, last_renewed_at = ? WHERE username_key = ?",
  )
    .bind(nextExpiry, iso, key)
    .run();

  const [updated, bank] = await Promise.all([loadCouncil(env.BANK_DB, key), loadAccount(env.BANK_DB, key)]);
  if (!debit.duplicate) {
    await recordActivityEvent(env.BANK_DB, {
      usernameKey: key,
      eventType: "council.parking_renewed",
      sourceSite: "council",
      status: "completed",
      entityRef: debit.reference,
      metadata: { permitNumber: permit.permitNumber, amountPence: permit.renewalFeePence, reference: debit.reference, expiresOn: nextExpiry },
      createdAt: iso,
    });
    await sendScenarioMail(env.BANK_DB, key, (holder) => [
      ...movementMail(holder, {
        description: `${COUNCIL.name} — Parking Permit`,
        amountPence: permit.renewalFeePence,
        reference: debit.reference,
        paidAt: iso,
        balancePence: bank?.balancePence ?? debit.balancePence,
        kind: "card",
      }),
      ...serviceMail(holder, {
        from: "council",
        scenario: "council",
        subject: `Parking permit renewed — ${permit.permitNumber}`,
        body: `Dear ${holder.fullName},

Your resident parking permit (${permit.permitNumber}) for ${permit.zone} has been renewed.

Amount paid: ${pounds(permit.renewalFeePence)}
Payment reference: ${debit.reference}
New expiry date: ${nextExpiry}

This is a practice renewal only.

Westford Council`,
        at: iso,
        eventKey: `council.parking.renew:${debit.reference}`,
        eventRef: debit.reference,
      }),
    ]);
  }
  return json({
    ok: true,
    duplicate: debit.duplicate,
    reference: debit.reference,
    amountPence: permit.renewalFeePence,
    balancePence: bank?.balancePence ?? debit.balancePence,
    council: updated,
  });
}

/** Orders a pack of 10 visitor parking vouchers (£10.00) from the shared Westford Bank balance. */
export async function orderParkingVouchers(request: Request, env: Env, rawUsername: string): Promise<Response> {
  const key = readUsername(rawUsername);
  if (!key) return json({ error: "account_not_found" }, 404);
  const body = await readJson(request);
  if (!body) return json({ error: "bad_request" }, 400);
  const idempotencyKey = readIdempotencyKey(body.idempotencyKey);
  if (idempotencyKey === "invalid" || !idempotencyKey) return json({ error: "bad_idempotency_key" }, 400);

  const council = await loadCouncil(env.BANK_DB, key);
  if (!council) return json({ error: "account_not_found" }, 404);

  const now = new Date();
  const iso = now.toISOString();
  const reference = `WV${digits(7)}`;
  const debit = await debitSharedBalance(env.BANK_DB, {
    usernameKey: key,
    amountPence: PARKING_VOUCHER_PACK_PENCE,
    postedAt: iso,
    description: `${COUNCIL.name} — Visitor Vouchers`,
    type: "Parking vouchers",
    category: "Bills",
    reference,
    idempotencyKey,
  });

  if (!debit.ok) {
    if (debit.error === "insufficient_funds") {
      await recordActivityEvent(env.BANK_DB, {
        usernameKey: key,
        eventType: "council.payment_failed",
        sourceSite: "council",
        status: "failed",
        metadata: { kind: "parking_vouchers", reason: "insufficient_funds", amountPence: PARKING_VOUCHER_PACK_PENCE, balancePence: debit.balancePence },
        createdAt: iso,
      });
      return json({ error: "insufficient_funds", balancePence: debit.balancePence, council }, 402);
    }
    return json({ error: debit.error }, 409);
  }

  if (!debit.duplicate) {
    await env.BANK_DB.prepare("UPDATE council_parking_permits SET visitor_vouchers = visitor_vouchers + 10 WHERE username_key = ?").bind(key).run();
    await recordActivityEvent(env.BANK_DB, {
      usernameKey: key,
      eventType: "council.parking_vouchers_ordered",
      sourceSite: "council",
      status: "completed",
      entityRef: debit.reference,
      metadata: { count: 10, amountPence: PARKING_VOUCHER_PACK_PENCE, reference: debit.reference },
      createdAt: iso,
    });
  }
  const [updated, bank] = await Promise.all([loadCouncil(env.BANK_DB, key), loadAccount(env.BANK_DB, key)]);
  return json({
    ok: true,
    duplicate: debit.duplicate,
    reference: debit.reference,
    amountPence: PARKING_VOUCHER_PACK_PENCE,
    balancePence: bank?.balancePence ?? debit.balancePence,
    council: updated,
  });
}
