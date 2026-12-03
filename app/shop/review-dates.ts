import { addDays, daysBetween, formatLongDay, makeDay } from "../../workers/practice-bank/src/shared/rolling-dates";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** The newest review in the data was written on this day. */
const NEWEST_REVIEW = makeDay(2026, 8, 31);

/** The newest review always reads as about a week old. */
const NEWEST_REVIEW_AGE_DAYS = 6;

/**
 * Turns a review date such as "12 August 2026" into a date counted back from today,
 * keeping the gaps between reviews, so reviews never look months or years old.
 */
export function reviewDate(written: string, today: string): string {
  const [day, monthName, year] = written.split(" ");
  const month = MONTHS.indexOf(monthName) + 1;
  if (!day || month < 1 || !year) return written;
  const ageAtWriting = daysBetween(makeDay(Number(year), month, Number(day)), NEWEST_REVIEW);
  return formatLongDay(addDays(today, -(NEWEST_REVIEW_AGE_DAYS + ageAtWriting)));
}
