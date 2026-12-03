import type { LanguageId } from "./text";

/**
 * Steps, the ComputerSteps learning companion.
 *
 * The widget talks only to `askSteps`. Today that is a rules responder with
 * no network call. A later model can wrap the same function, return this
 * same reply shape, and fall back to the rules when it is unavailable.
 * Add fields to `StepsContext` when a new source of progress exists.
 * A visitor with no username still gets a full reply.
 */

export type StepsLink = {
  label: string;
  href: string;
};

export type StepsStep = {
  title: string;
  href: string;
  note: string;
};

export type StepsReply = {
  /** Which rule, or a future model, produced this reply. */
  id: string;
  text: string;
  steps: StepsStep[];
  links: StepsLink[];
  suggestions: string[];
  source: "rules" | "ai";
  /** Set when the person asked to change language. */
  language?: LanguageId;
};

export type StepsContext = {
  language: LanguageId;
  pathname: string;
  /** ComputerSteps username on this device, when there is one. */
  username: string | null;
  /** Activities already practised on this device, such as "game:screen-explorer". */
  practisedIds: string[];
};

export type StepsResponder = {
  id: string;
  reply(message: string, context: StepsContext): StepsReply | Promise<StepsReply>;
};
