/**
 * Rolling dates. Every date a learner sees on the practice sites is worked out from today's date,
 * never typed in as a fixed day. That way a job is always "posted last week", a parcel is always
 * "out for delivery today", and nothing ever shows a date that has already gone by.
 *
 * Dates are calendar days written "YYYY-MM-DD", using the UK calendar (Europe/London).
 */

/** A calendar day, "YYYY-MM-DD". */
export type Day = string;

const pad = (value: number) => String(value).padStart(2, "0");

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Months count from 1 and may overflow: month 0 is December of the year before. */
export function makeDay(year: number, month: number, day: number): Day {
  const date = new Date(Date.UTC(year, month - 1, day));
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

export function splitDay(day: Day): { year: number; month: number; day: number } {
  const [year, month, date] = day.split("-").map(Number);
  return { year, month, day: date };
}

export function addDays(day: Day, count: number): Day {
  const { year, month, day: date } = splitDay(day);
  return makeDay(year, month, date + count);
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Today's date in the UK, whatever time zone the server or the learner's computer is in. */
export function ukToday(now: Date = new Date()): Day {
  const parts = new Intl.DateTimeFormat("en-GB", { year: "numeric", month: "numeric", day: "numeric", timeZone: "Europe/London" }).formatToParts(now);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return makeDay(get("year"), get("month"), get("day"));
}

/** Whole days from one day to another. Positive when `to` is later. */
export function daysBetween(from: Day, to: Day): number {
  const a = splitDay(from);
  const b = splitDay(to);
  return Math.round((Date.UTC(b.year, b.month - 1, b.day) - Date.UTC(a.year, a.month - 1, a.day)) / 86_400_000);
}

/** 0 is Sunday, 6 is Saturday. */
export function weekdayOf(day: Day): number {
  const { year, month, day: date } = splitDay(day);
  return new Date(Date.UTC(year, month - 1, date)).getUTCDay();
}

/** The first day on or after `from` plus `minDaysAhead` that falls on the given weekday (0 is Sunday). */
export function nextWeekday(from: Day, weekday: number, minDaysAhead = 1): Day {
  let candidate = addDays(from, minDaysAhead);
  while (weekdayOf(candidate) !== weekday) candidate = addDays(candidate, 1);
  return candidate;
}

export function firstOfNextMonth(day: Day): Day {
  const { year, month } = splitDay(day);
  return makeDay(year, month + 1, 1);
}

export function monthNameOf(day: Day): string {
  return MONTHS[splitDay(day).month - 1];
}

/** "December 2026" */
export function monthYearOf(day: Day): string {
  return `${monthNameOf(day)} ${splitDay(day).year}`;
}

/** The month before the month this day falls in, such as "November 2026". */
export function previousMonthYearOf(day: Day): string {
  const { year, month } = splitDay(day);
  return monthYearOf(makeDay(year, month - 1, 1));
}

/** "13 October 2026" */
export function formatLongDay(day: Day): string {
  const { year, month, day: date } = splitDay(day);
  return `${date} ${MONTHS[month - 1]} ${year}`;
}

/** "Wednesday 14 October" */
export function formatWeekdayDay(day: Day): string {
  const { month, day: date } = splitDay(day);
  return `${WEEKDAYS[weekdayOf(day)]} ${date} ${MONTHS[month - 1]}`;
}

/** A small number from text. The same text always gives the same number. */
export function hashString(text: string): number {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * A steady number of days between `min` and `max` (both included) for one item.
 * Each job or parcel gets its own, so they do not all show the same date, and it never changes between visits.
 */
export function stableDays(key: string, min: number, max: number): number {
  return min + (hashString(key) % (max - min + 1));
}

/**
 * Moves a stored date forward in whole cycles until it is at least `minDaysAhead` days away.
 * Used for dates saved when an account was opened, such as a bill due date, so they never fall into the past.
 */
export function rollForward(day: Day, today: Day, minDaysAhead = 3, cycleDays = 30): Day {
  return addDays(day, rollOffsetDays(day, today, minDaysAhead, cycleDays));
}

/** How many days `rollForward` moves a date. Zero when the date is already far enough ahead. */
export function rollOffsetDays(day: Day, today: Day, minDaysAhead = 3, cycleDays = 30): number {
  const behind = daysBetween(day, addDays(today, minDaysAhead));
  return behind <= 0 ? 0 : Math.ceil(behind / cycleDays) * cycleDays;
}
