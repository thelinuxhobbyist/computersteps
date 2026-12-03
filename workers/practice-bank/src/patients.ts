import { findAccountRow, identityOf } from "./accounts";
import { recordActivityEvent } from "./activity-events";
import { makeIdentity, usernameKey, validateUsername, type Identity } from "./bank";
import { sendScenarioMail } from "./mail-store";
import { serviceMail } from "./shared/mail";
import { json, readJson, secureRandom } from "./http";
import {
  getMedicine,
  lastMonthsOrderDate,
  makeNhsNumber,
  makePrescriptionReference,
  orderItems,
  pickRepeatMedicines,
  readOrder,
} from "./surgery";

type PatientRow = {
  username_key: string;
  username: string;
  full_name: string;
  address_line1: string;
  town_or_city: string;
  postcode: string;
  nhs_number: string;
  medicine_ids: string;
};

type OrderRow = {
  id: number;
  placed_at: string;
  reference: string;
  kind: string;
  items: string;
  reason: string | null;
  message: string | null;
  status: string;
};

const ORDER_INSERT =
  "INSERT INTO prescription_orders (username_key, placed_at, reference, kind, items, reason, message, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";

const SURGERY_NAME = "Westford Surgery";

function isPatientTaken(error: unknown) {
  return String(error).includes("patients.username_key");
}

/** Opens the surgery record for a Computer Steps username, using the bank account's name and address when there is one. */
async function insertPatient(db: D1Database, key: string, username: string, identity: Identity) {
  const medicineIds = pickRepeatMedicines(secureRandom);
  const now = new Date();
  await db.batch([
    db
      .prepare(
        `INSERT INTO patients (username_key, username, full_name, address_line1, town_or_city, postcode, nhs_number, medicine_ids, created_at, last_used_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        key,
        username,
        identity.fullName,
        identity.addressLine1,
        identity.townOrCity,
        identity.postcode,
        makeNhsNumber(secureRandom),
        JSON.stringify(medicineIds),
        now.toISOString(),
        now.toISOString(),
      ),
    db.prepare(ORDER_INSERT).bind(
      key,
      lastMonthsOrderDate(now, secureRandom).toISOString(),
      makePrescriptionReference(secureRandom),
      "repeat",
      JSON.stringify(orderItems({ kind: "repeat", medicineIds, message: "" })),
      null,
      null,
      "Collected",
    ),
  ]);
}

async function loadPatient(db: D1Database, key: string) {
  const patient = await db.prepare("SELECT * FROM patients WHERE username_key = ?").bind(key).first<PatientRow>();
  if (!patient) return null;

  const [{ results }] = await db.batch<OrderRow>([
    db
      .prepare("SELECT id, placed_at, reference, kind, items, reason, message, status FROM prescription_orders WHERE username_key = ? ORDER BY placed_at DESC, id DESC")
      .bind(key),
    db.prepare("UPDATE patients SET last_used_at = ? WHERE username_key = ?").bind(new Date().toISOString(), key),
  ]);

  const medicineIds: string[] = JSON.parse(patient.medicine_ids);
  return {
    username: patient.username,
    fullName: patient.full_name,
    addressLine1: patient.address_line1,
    townOrCity: patient.town_or_city,
    postcode: patient.postcode,
    nhsNumber: patient.nhs_number,
    repeatMedicines: medicineIds.flatMap((id) => {
      const medicine = getMedicine(id);
      return medicine ? [{ id: medicine.id, name: medicine.name, instructions: medicine.instructions }] : [];
    }),
    orders: results.map((row) => ({
      id: row.id,
      placedAt: row.placed_at,
      reference: row.reference,
      kind: row.kind,
      items: JSON.parse(row.items) as string[],
      reason: row.reason,
      message: row.message,
      status: row.status,
    })),
  };
}

export async function createPatient(request: Request, env: Env): Promise<Response> {
  const body = await readJson(request);
  if (!body) return json({ error: "bad_request" }, 400);

  const checked = validateUsername(body.username);
  if ("error" in checked) return json({ error: "invalid_username", message: checked.error }, 400);

  const key = usernameKey(checked.username);
  const existing = await env.BANK_DB.prepare("SELECT 1 FROM patients WHERE username_key = ?").bind(key).first();
  if (existing) return json({ error: "username_taken" }, 409);

  const account = await findAccountRow(env.BANK_DB, key);
  const identity = account ? identityOf(account) : makeIdentity(secureRandom);

  try {
    await insertPatient(env.BANK_DB, key, account?.username ?? checked.username, identity);
  } catch (error) {
    if (isPatientTaken(error)) return json({ error: "username_taken" }, 409);
    throw error;
  }

  return json({ patient: await loadPatient(env.BANK_DB, key) }, 201);
}

export async function getPatient(env: Env, rawUsername: string): Promise<Response> {
  const checked = validateUsername(rawUsername);
  if ("error" in checked) return json({ error: "patient_not_found" }, 404);
  const key = usernameKey(checked.username);
  const account = await findAccountRow(env.BANK_DB, key);
  let patient = await loadPatient(env.BANK_DB, key);
  if (!patient && account) {
    try {
      await insertPatient(env.BANK_DB, key, account.username, identityOf(account));
    } catch (error) {
      if (!isPatientTaken(error)) throw error;
    }
    patient = await loadPatient(env.BANK_DB, key);
  } else if (patient && account) {
    const identity = identityOf(account);
    const samePerson =
      patient.username === account.username &&
      patient.fullName === identity.fullName &&
      patient.addressLine1 === identity.addressLine1 &&
      patient.townOrCity === identity.townOrCity &&
      patient.postcode === identity.postcode;
    if (!samePerson) {
      await env.BANK_DB.prepare(
        "UPDATE patients SET username = ?, full_name = ?, address_line1 = ?, town_or_city = ?, postcode = ? WHERE username_key = ?",
      )
        .bind(account.username, identity.fullName, identity.addressLine1, identity.townOrCity, identity.postcode, key)
        .run();
      patient = await loadPatient(env.BANK_DB, key);
    }
  }
  return patient ? json({ patient }) : json({ error: "patient_not_found" }, 404);
}

export async function orderPrescription(request: Request, env: Env, rawUsername: string): Promise<Response> {
  const checked = validateUsername(rawUsername);
  if ("error" in checked) return json({ error: "patient_not_found" }, 404);
  const key = usernameKey(checked.username);

  const patient = await env.BANK_DB.prepare("SELECT medicine_ids FROM patients WHERE username_key = ?").bind(key).first<{ medicine_ids: string }>();
  if (!patient) return json({ error: "patient_not_found" }, 404);

  const body = await readJson(request);
  if (!body) return json({ error: "bad_request" }, 400);

  const result = readOrder(body, JSON.parse(patient.medicine_ids));
  if ("errors" in result) return json({ error: "invalid_order", errors: result.errors }, 400);

  const { order } = result;
  const now = new Date().toISOString();
  const reference = makePrescriptionReference(secureRandom);
  await env.BANK_DB.batch([
    env.BANK_DB.prepare(ORDER_INSERT).bind(
      key,
      now,
      reference,
      order.kind,
      JSON.stringify(orderItems(order)),
      order.kind === "other" ? order.reason : null,
      order.kind === "repeat" && order.message ? order.message : null,
      order.kind === "repeat" && !order.message ? "Sent to your pharmacy" : "Waiting for a doctor to check",
    ),
    env.BANK_DB.prepare("UPDATE patients SET last_used_at = ? WHERE username_key = ?").bind(now, key),
  ]);
  const items = orderItems(order).join(", ");
  await recordActivityEvent(env.BANK_DB, {
    usernameKey: key,
    eventType: "gp.prescription_ordered",
    sourceSite: "gp",
    status: "completed",
    entityRef: reference,
    metadata: { reference, kind: order.kind, items: orderItems(order) },
    createdAt: now,
  });
  await sendScenarioMail(env.BANK_DB, key, (holder) =>
    serviceMail(holder, {
      from: "gp",
      scenario: "gp",
      subject: `Prescription request — ${reference}`,
      body: `Dear ${holder.fullName},

${SURGERY_NAME} has received your prescription request.

Reference: ${reference}
Items: ${items}
Status: ${order.kind === "repeat" && !order.message ? "Sent to your practice pharmacy" : "Waiting for a doctor to check"}

You can see this request in your prescription history. No real medicine will be prepared.

${SURGERY_NAME}`,
      at: now,
      eventKey: `gp.prescription:${reference}`,
      eventRef: reference,
    }),
  );

  return json({ reference, patient: await loadPatient(env.BANK_DB, key) }, 201);
}
