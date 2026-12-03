/**
 * Match the character the keyboard produced, not the physical key position.
 * `event.key` is that character. Shift+2 is "@" on a US keyboard and `"` on a UK
 * keyboard. On a UK keyboard, "@" comes from Shift and the quote key, and "£"
 * comes from Shift+3. Comparing the produced character works for both layouts.
 */
export function matchesProducedCharacter(
  target: string,
  produced: string,
  options?: { ignoreCase?: boolean },
): boolean {
  if (produced.length !== 1) return false;
  if (options?.ignoreCase) return produced.toLocaleLowerCase("en-GB") === target.toLocaleLowerCase("en-GB");
  return produced === target;
}

/** Lowercase letter targets also accept the capital, so Caps Lock does not stall an early race. */
export function ignoresCase(target: string): boolean {
  return /^[a-z]$/.test(target);
}

export function shownKey(produced: string): string | null {
  if (produced === "Shift") return "Shift";
  if (produced.length !== 1) return null;
  if (/^[a-z]$/i.test(produced)) return produced.toLocaleUpperCase("en-GB");
  return produced;
}
