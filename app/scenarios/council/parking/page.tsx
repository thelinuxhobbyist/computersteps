"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { orderParkingVouchers, renewParkingPermit, sendCouncilRequest } from "../council-api";
import { CouncilGate } from "../council-session";
import { COUNCIL_BASE, formatCouncilDate } from "../council-data";
import { formatMoney } from "../../practice-bank/bank-data";
import { PARKING_RENEWAL_PENCE, PARKING_VOUCHER_PACK_PENCE } from "../../../../workers/practice-bank/src/shared/council";
import type { CouncilAccount } from "../../../../workers/practice-bank/src/shared/council-types";

const PARAGRAPH_MONEY_HINT = "Paid safely from your practice Westford Bank balance. No real money is taken.";

export default function CouncilParkingPage() {
  return <CouncilGate>{(account, replace) => <ParkingContent account={account} replace={replace} />}</CouncilGate>;
}

function ParkingContent({ account, replace }: { account: CouncilAccount; replace: (account: CouncilAccount) => void }) {
  const permit = account.parkingPermit;
  const [busy, setBusy] = useState<"renew" | "vouchers" | "query" | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [queryText, setQueryText] = useState("");
  const [queryRef, setQueryRef] = useState<string | null>(null);
  const [queryError, setQueryError] = useState<string | null>(null);

  const handleRenew = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy("renew");
    setError(null);
    setNotice(null);
    const key = `renew-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const result = await renewParkingPermit(account.username, { idempotencyKey: key });
    setBusy(null);
    if (result.ok) {
      replace(result.council);
      setNotice(
        `Permit ${result.council.parkingPermit.permitNumber} renewed for 12 months. Paid ${formatMoney(result.amountPence)} from Westford Bank (reference ${result.reference}). A confirmation email has been sent to Westford Mail.`,
      );
      return;
    }
    if ("council" in result && result.council) replace(result.council);
    if (result.reason === "already-renewed") {
      setError("This permit has already been renewed.");
    } else if (result.reason === "insufficient-funds") {
      setError(
        `Not enough money in your Westford Bank account (balance ${formatMoney(result.balancePence)}). Add practice money in Westford Bank and try again.`,
      );
    } else {
      setError("We could not complete the renewal right now. Try again in a moment.");
    }
  };

  const handleVouchers = async () => {
    if (busy) return;
    setBusy("vouchers");
    setError(null);
    setNotice(null);
    const key = `vouchers-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const result = await orderParkingVouchers(account.username, key);
    setBusy(null);
    if (result.ok) {
      replace(result.council);
      setNotice(
        `Ordered 10 visitor parking vouchers for ${formatMoney(result.amountPence)} (reference ${result.reference}). You now have ${result.council.parkingPermit.visitorVouchers} vouchers on your account.`,
      );
      return;
    }
    if ("council" in result && result.council) replace(result.council);
    if (result.reason === "insufficient-funds") {
      setError(
        `Not enough money in your Westford Bank account (balance ${formatMoney(result.balancePence)}). Add practice money in Westford Bank and try again.`,
      );
    } else {
      setError("We could not process the visitor voucher order right now. Try again.");
    }
  };

  const handleQuery = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy("query");
    setQueryError(null);
    setQueryRef(null);
    const result = await sendCouncilRequest(account.username, {
      kind: "parking",
      topic: "Parking permit reminder query",
      message: queryText,
    });
    setBusy(null);
    if (result.ok) {
      replace(result.council);
      setQueryRef(result.reference);
      setQueryText("");
      return;
    }
    setQueryError(
      "errors" in result
        ? result.errors.message || "Write a short message explaining your question about the parking permit."
        : "We could not send your query right now. Try again.",
    );
  };

  return (
    <div className="council-wrap council-section">
      <h1>Parking Permits</h1>
      <p>
        Check your resident parking permit status, renew a permit that is due soon, order visitor vouchers or ask the parking team a question.
      </p>

      {permit.status === "renewal_due" ? (
        <div className="council-alert" role="note" style={{ marginTop: "16px", marginBottom: "20px" }}>
          <strong>Renewal reminder:</strong> {permit.reminderMessage}
        </div>
      ) : (
        <div className="council-success" role="status" style={{ marginTop: "16px", marginBottom: "20px" }}>
          <strong>Permit active:</strong> Resident permit <strong>{permit.permitNumber}</strong> ({permit.zone}) is active until{" "}
          <strong>{formatCouncilDate(permit.expiresOn)}</strong>.
        </div>
      )}

      {notice ? (
        <div className="council-success" role="status" style={{ marginBottom: "20px" }}>
          {notice}
        </div>
      ) : null}

      {error ? (
        <div className="council-error" role="alert" style={{ marginBottom: "20px" }}>
          {error}{" "}
          <Link href="/scenarios/practice-bank/" style={{ textDecoration: "underline", fontWeight: 700 }}>
            Open Westford Bank
          </Link>
        </div>
      ) : null}

      <div className="council-grid">
        <section className="council-panel" aria-labelledby="permit-details-heading">
          <h2 id="permit-details-heading">Your resident permit</h2>
          <dl className="council-list" style={{ marginTop: "12px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", padding: "6px 0", borderBottom: "1px solid rgba(0,0,0,0.08)" }}>
              <dt style={{ fontWeight: 700 }}>Permit number</dt>
              <dd>{permit.permitNumber}</dd>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", padding: "6px 0", borderBottom: "1px solid rgba(0,0,0,0.08)" }}>
              <dt style={{ fontWeight: 700 }}>Parking zone</dt>
              <dd>{permit.zone}</dd>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", padding: "6px 0", borderBottom: "1px solid rgba(0,0,0,0.08)" }}>
              <dt style={{ fontWeight: 700 }}>Status</dt>
              <dd>{permit.status === "renewal_due" ? "Due for renewal" : "Active"}</dd>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", padding: "6px 0", borderBottom: "1px solid rgba(0,0,0,0.08)" }}>
              <dt style={{ fontWeight: 700 }}>Expires on</dt>
              <dd>{formatCouncilDate(permit.expiresOn)}</dd>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", padding: "6px 0", borderBottom: "1px solid rgba(0,0,0,0.08)" }}>
              <dt style={{ fontWeight: 700 }}>Renewal fee</dt>
              <dd>{formatMoney(permit.renewalFeePence)}</dd>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", padding: "6px 0" }}>
              <dt style={{ fontWeight: 700 }}>Visitor vouchers left</dt>
              <dd>{permit.visitorVouchers}</dd>
            </div>
          </dl>

          <form onSubmit={handleRenew} style={{ marginTop: "18px" }}>
            <p style={{ fontSize: "0.92rem", marginBottom: "12px" }}>{PARAGRAPH_MONEY_HINT}</p>
            <button
              type="submit"
              className="council-button council-button--primary"
              disabled={busy !== null || permit.status === "active"}
            >
              {busy === "renew"
                ? "Renewing…"
                : permit.status === "active"
                  ? "Permit already renewed"
                  : `Renew permit (${formatMoney(PARKING_RENEWAL_PENCE)})`}
            </button>
          </form>
        </section>

        <section className="council-panel" aria-labelledby="vouchers-heading">
          <h2 id="vouchers-heading">Visitor parking vouchers</h2>
          <p>
            Visitor vouchers let someone park in {permit.zone} for a full day. You currently have{" "}
            <strong>{permit.visitorVouchers} vouchers</strong> linked to {account.addressLine1}.
          </p>
          <p style={{ marginTop: "10px" }}>
            A pack of 10 digital visitor vouchers costs <strong>{formatMoney(PARKING_VOUCHER_PACK_PENCE)}</strong> and is paid from your Westford Bank account.
          </p>
          <div className="council-actions" style={{ marginTop: "16px" }}>
            <button
              type="button"
              className="council-button council-button--primary"
              onClick={handleVouchers}
              disabled={busy !== null}
            >
              {busy === "vouchers" ? "Ordering…" : `Order 10 visitor vouchers (${formatMoney(PARKING_VOUCHER_PACK_PENCE)})`}
            </button>
          </div>
          <p style={{ fontSize: "0.9rem", marginTop: "14px" }}>
            Need to check your balance?{" "}
            <Link href="/scenarios/practice-bank/" style={{ textDecoration: "underline", fontWeight: 700 }}>
              Open Westford Bank
            </Link>
          </p>
        </section>
      </div>

      <section className="council-section" aria-labelledby="parking-query-heading">
        <div className="council-panel">
          <h2 id="parking-query-heading">Have a question about your parking reminder?</h2>
          <p>
            If your vehicle has changed, you no longer need a resident permit, or you received a reminder you did not expect, send a message to the parking team.
          </p>
          {queryRef ? (
            <div className="council-success" role="status" style={{ marginTop: "12px" }}>
              Query sent to Westford Council Parking Services. Reference <strong>{queryRef}</strong>.
            </div>
          ) : null}
          {queryError ? (
            <p className="council-error" role="alert" style={{ marginTop: "12px" }}>
              {queryError}
            </p>
          ) : null}
          <form onSubmit={handleQuery} style={{ marginTop: "14px" }} noValidate>
            <div className="council-field">
              <label htmlFor="parking-query-msg" className="council-label">
                Your message to Parking Services
              </label>
              <textarea
                id="parking-query-msg"
                className="council-textarea"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="For example: I received a renewal reminder for my permit and would like to check whether I still need to renew."
                required
                minLength={10}
              />
            </div>
            <button type="submit" className="council-button council-button--primary" disabled={busy !== null}>
              {busy === "query" ? "Sending…" : "Send parking query"}
            </button>
          </form>
        </div>
      </section>

      <div className="council-actions">
        <Link href={`${COUNCIL_BASE}/account/`} className="council-btn council-btn--secondary">
          Back to My Account
        </Link>
      </div>
    </div>
  );
}
