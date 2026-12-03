"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLearner } from "../../lib/learner-session";
import { formatMoney } from "../practice-bank/bank-data";
import {
  LEISURE_ACTIVITIES,
  LEISURE_CATEGORIES,
  type LeisureActivity,
  type LeisureCategory,
} from "../../../workers/practice-bank/src/shared/leisure";
import { cancelLeisureBooking, createLeisureBooking, getLeisure, type LeisureState } from "./leisure-api";

type Filter = "all" | LeisureCategory;

function categoryLabel(category: LeisureCategory): string {
  return LEISURE_CATEGORIES.find((c) => c.id === category)?.label ?? category;
}

function makeLeisureKey(activityId: string): string {
  const id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now());
  return `leisure-${activityId}-${id}`;
}

export default function LeisureApp() {
  const username = useLearner();
  const [state, setState] = useState<LeisureState | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedDays, setSelectedDays] = useState<Record<string, string>>(() =>
    Object.fromEntries(LEISURE_ACTIVITIES.map((a) => [a.id, a.days[0]])),
  );
  const [selectedTimes, setSelectedTimes] = useState<Record<string, string>>(() =>
    Object.fromEntries(LEISURE_ACTIVITIES.map((a) => [a.id, a.slots[0]])),
  );
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!username) return;
    let active = true;
    void getLeisure(username).then((result) => {
      if (!active) return;
      setLoading(false);
      if (result.status === "ready") {
        setState(result.leisure);
        setLoadError(null);
      } else {
        setLoadError("We could not load Westford Leisure right now. Try refreshing in a moment.");
      }
    });
    return () => {
      active = false;
    };
  }, [username]);

  const handleBook = async (activity: LeisureActivity) => {
    if (!username || busyKey) return;
    const dayLabel = selectedDays[activity.id] ?? activity.days[0];
    const slotTime = selectedTimes[activity.id] ?? activity.slots[0];
    setBusyKey(activity.id);
    setNotice(null);
    setError(null);
    const key = makeLeisureKey(activity.id);
    const result = await createLeisureBooking(username, {
      activityId: activity.id,
      dayLabel,
      slotTime,
      idempotencyKey: key,
    });
    setBusyKey(null);
    if (result.ok) {
      setState((prev) =>
        prev
          ? {
              identity: {
                ...prev.identity,
                balancePence: result.balancePence ?? prev.identity.balancePence,
              },
              bookings: result.bookings,
            }
          : prev,
      );
      setNotice(
        `Booked ${activity.name} (${dayLabel} at ${slotTime}). Reference ${result.reference}. Paid ${formatMoney(activity.pricePence)} from Westford Bank, and a confirmation email is in Westford Mail.`,
      );
      return;
    }
    if (result.reason === "insufficient-funds") {
      setState((prev) =>
        prev ? { ...prev, identity: { ...prev.identity, balancePence: result.balancePence } } : prev,
      );
      setError(
        `Your Westford Bank balance (${formatMoney(result.balancePence)}) is too low for this booking. Add practice money in Westford Bank and try again.`,
      );
      return;
    }
    setError(result.reason === "invalid" ? result.message : "We could not complete your booking right now. Please try again.");
  };

  const handleCancel = async (reference: string, activityName: string, pricePence: number) => {
    if (!username || busyKey) return;
    setBusyKey(reference);
    setNotice(null);
    setError(null);
    const result = await cancelLeisureBooking(username, reference);
    setBusyKey(null);
    if (result.ok) {
      setState((prev) =>
        prev
          ? {
              identity: {
                ...prev.identity,
                balancePence: result.balancePence ?? prev.identity.balancePence,
              },
              bookings: result.bookings,
            }
          : prev,
      );
      setNotice(
        `Cancelled ${activityName} (${reference}). ${formatMoney(pricePence)} has been refunded to your Westford Bank account.`,
      );
    } else {
      setError(result.message);
    }
  };

  const visibleActivities =
    filter === "all" ? LEISURE_ACTIVITIES : LEISURE_ACTIVITIES.filter((a) => a.category === filter);

  const confirmedCount = state ? state.bookings.filter((b) => b.status === "confirmed").length : 0;

  return (
    <>
      <section className="wl-hero">
        <div className="ps-wrap wl-hero__grid">
          <div>
            <h1>Book swimming, fitness classes and courts</h1>
            <p>
              Choose a session at Westford Leisure Centre, pick a day and time that suits you and pay with your practice Westford Bank balance.
              Confirmations are sent straight to Westford Mail.
            </p>
          </div>
          <div className="wl-balance-card">
            <span>Westford Bank balance</span>
            <strong>
              {state ? formatMoney(state.identity.balancePence) : loading ? "Loading…" : "—"}
            </strong>
            <span>
              {confirmedCount} active {confirmedCount === 1 ? "booking" : "bookings"}
            </span>
            <Link href="/scenarios/practice-bank/">Check balance or add practice money</Link>
          </div>
        </div>
      </section>

      <div className="ps-wrap" style={{ marginTop: "24px" }}>
        {loadError ? (
          <div className="wl-banner wl-banner--err" role="alert">
            {loadError}
          </div>
        ) : null}

        {notice ? (
          <div className="wl-banner wl-banner--ok" role="status">
            {notice}
          </div>
        ) : null}

        {error ? (
          <div className="wl-banner wl-banner--err" role="alert">
            {error}{" "}
            <Link href="/scenarios/practice-bank/">Open Westford Bank</Link>
          </div>
        ) : null}

        <section id="activities" aria-labelledby="wl-timetable-heading">
          <h2 id="wl-timetable-heading" style={{ marginBottom: "12px" }}>
            Activities &amp; timetable
          </h2>

          <div className="wl-tabs" role="tablist" aria-label="Filter leisure activities">
            {LEISURE_CATEGORIES.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                className={`wl-tab ${filter === tab.id ? "is-active" : ""}`}
                onClick={() => setFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="wl-grid">
            {visibleActivities.map((activity) => (
              <article key={activity.id} className="wl-card">
                <div className="wl-card__top">
                  <span className="wl-tag">{categoryLabel(activity.category)}</span>
                  <span className="wl-price">{formatMoney(activity.pricePence)}</span>
                </div>
                <h3>{activity.name}</h3>
                <p>{activity.summary}</p>
                <p className="wl-meta">
                  Location: {activity.location} · {activity.durationMinutes} mins · {activity.level}
                </p>

                <div className="wl-slot-row">
                  <label htmlFor={`day-${activity.id}`}>Choose a day</label>
                  <select
                    id={`day-${activity.id}`}
                    value={selectedDays[activity.id] ?? activity.days[0]}
                    onChange={(e) =>
                      setSelectedDays((prev) => ({
                        ...prev,
                        [activity.id]: e.target.value,
                      }))
                    }
                  >
                    {activity.days.map((day) => (
                      <option key={day} value={day}>
                        {day}
                      </option>
                    ))}
                  </select>

                  <label htmlFor={`time-${activity.id}`}>Choose a time</label>
                  <select
                    id={`time-${activity.id}`}
                    value={selectedTimes[activity.id] ?? activity.slots[0]}
                    onChange={(e) =>
                      setSelectedTimes((prev) => ({
                        ...prev,
                        [activity.id]: e.target.value,
                      }))
                    }
                  >
                    {activity.slots.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    className="wl-btn"
                    disabled={busyKey !== null}
                    onClick={() => void handleBook(activity)}
                  >
                    {busyKey === activity.id ? "Booking…" : `Book & pay ${formatMoney(activity.pricePence)}`}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="my-bookings" className="wl-bookings" aria-labelledby="wl-bookings-heading">
          <h2 id="wl-bookings-heading">My bookings</h2>
          <p className="wl-bookings__lead">
            Your confirmed and cancelled Westford Leisure bookings are listed below. Cancelling a confirmed booking refunds your practice Westford Bank balance straight away.
          </p>

          {!state || state.bookings.length === 0 ? (
            <p>You have not booked any leisure sessions yet. Choose an activity above to make a booking.</p>
          ) : (
            <ul className="wl-booking-list">
              {state.bookings.map((booking) => (
                <li
                  key={booking.reference}
                  className={`wl-booking-item ${booking.status === "cancelled" ? "is-cancelled" : ""}`}
                >
                  <div>
                    <h3>{booking.activityName}</h3>
                    <p>
                      <span className={`wl-status wl-status--${booking.status}`}>
                        {booking.status === "confirmed" ? "Confirmed" : "Cancelled"}
                      </span>
                      {booking.dayLabel} at {booking.slotTime} · Reference <strong>{booking.reference}</strong> ·{" "}
                      {formatMoney(booking.pricePence)}
                    </p>
                  </div>
                  {booking.status === "confirmed" ? (
                    <button
                      type="button"
                      className="wl-btn wl-btn--danger"
                      disabled={busyKey !== null}
                      onClick={() => void handleCancel(booking.reference, booking.activityName, booking.pricePence)}
                    >
                      {busyKey === booking.reference ? "Cancelling…" : "Cancel booking"}
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
