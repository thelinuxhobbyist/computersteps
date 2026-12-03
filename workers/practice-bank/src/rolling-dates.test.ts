import test from "node:test";
import assert from "node:assert/strict";

import {
  addDays,
  daysBetween,
  formatLongDay,
  formatWeekdayDay,
  nextWeekday,
  rollForward,
  stableDays,
  ukToday,
  weekdayOf,
} from "./shared/rolling-dates";
import { parcelsFor } from "./shared/deliveries";
import { seededBillDates, usageFor } from "./shared/mobile";
import { newsFor } from "../../../app/scenarios/gp-surgery/surgery-data";
import { reviewDate } from "../../../app/shop/review-dates";

test("calendar maths crosses months, years and leap days", () => {
  assert.equal(addDays("2026-12-30", 3), "2027-01-02");
  assert.equal(addDays("2028-02-28", 1), "2028-02-29");
  assert.equal(addDays("2027-03-01", -1), "2027-02-28");
  assert.equal(daysBetween("2026-12-01", "2026-12-25"), 24);
  assert.equal(formatLongDay("2026-12-03"), "3 December 2026");
  assert.equal(formatWeekdayDay("2026-12-09"), "Wednesday 9 December");
});

test("ukToday follows the London calendar", () => {
  assert.equal(ukToday(new Date("2026-07-01T23:30:00Z")), "2026-07-02");
  assert.equal(ukToday(new Date("2026-12-01T23:30:00Z")), "2026-12-01");
});

test("nextWeekday is always at least the asked number of days ahead", () => {
  for (let offset = 0; offset < 60; offset += 1) {
    const today = addDays("2026-12-03", offset);
    const next = nextWeekday(today, 3, 2);
    assert.equal(weekdayOf(next), 3);
    assert.ok(daysBetween(today, next) >= 2 && daysBetween(today, next) <= 8);
  }
});

test("stableDays gives the same answer every time and stays in range", () => {
  for (const key of ["wfj-1001", "wfj-1002", "wfj-2004", "x"]) {
    const first = stableDays(key, 5, 10);
    assert.equal(stableDays(key, 5, 10), first);
    assert.ok(first >= 5 && first <= 10);
  }
});

test("rollForward only moves a date that has run out, and keeps it ahead of today", () => {
  const today = "2026-12-03";
  assert.equal(rollForward("2026-12-20", today), "2026-12-20");
  for (const old of ["2026-10-21", "2026-11-30", "2026-12-04", "2025-01-01"]) {
    const rolled = rollForward(old, today);
    assert.ok(daysBetween(today, rolled) >= 3, `${old} rolled to ${rolled}`);
    assert.equal(rolled, rollForward(rolled, today));
  }
});

test("parcels always have delivery estimates that are today or still to come", () => {
  for (const today of ["2026-12-03", "2027-06-15", "2031-02-28"]) {
    const parcels = parcelsFor(today);
    assert.equal(parcels.find((parcel) => parcel.code === "WF48271936")!.estimatedDelivery, addDays(today, 2));
    for (const parcel of parcels) {
      if (parcel.estimatedDelivery) assert.ok(parcel.estimatedDelivery >= today, `${parcel.code} due ${parcel.estimatedDelivery} on ${today}`);
    }
  }
});

test("mobile bills are dated around today", () => {
  const today = "2026-12-03";
  const newest = seededBillDates(1, 2, today);
  const older = seededBillDates(0, 2, today);
  assert.ok(newest.dueOn > today, "the current bill is not due yet");
  assert.ok(older.dueOn <= today, "the earlier bill has already been issued");
  assert.ok(older.issuedOn < newest.issuedOn);
  assert.ok(usageFor("standard", today).resetsOn > today);
});

test("surgery news and shop reviews read as recent", () => {
  const today = "2026-12-03";
  const closed = newsFor(today)[0];
  assert.match(closed.date, /^Wednesday \d{1,2} \w+$/);
  assert.equal(reviewDate("31 August 2026", today), formatLongDay(addDays(today, -6)));
  assert.equal(reviewDate("1 August 2026", today), formatLongDay(addDays(today, -6 - 30)));
});
