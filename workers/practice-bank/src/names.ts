/** The learner's first name, for greetings in messages. Falls back to the username. */
export function firstName(fullName: string, username: string): string {
  const word = fullName.trim().split(/\s+/)[0];
  return word || username;
}
