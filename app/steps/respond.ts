import { linksFor } from "./activities";
import { bestTopic } from "./knowledge";
import { planFor } from "./plans";
import type { LanguageId } from "./text";
import { copy, normalise, prompts, ui } from "./text";
import type { StepsContext, StepsReply, StepsResponder } from "./types";

const GREETINGS = [
  "hello",
  "hi",
  "hey",
  "hiya",
  "helo",
  "good morning",
  "good afternoon",
  "good evening",
  "czesc",
  "dzien dobry",
  "hola",
  "buenos dias",
  "buenas tardes",
  "hello steps",
  "hi steps",
  "helo steps",
];

const THANKS = ["thanks", "thank you", "thank you steps", "diolch", "diolch yn fawr", "dziekuje", "dzieki", "gracias", "muchas gracias"];

function blank(id: string, text: string, suggestions: string[], language?: LanguageId): StepsReply {
  return { id, text, steps: [], links: [], suggestions, source: "rules", language };
}

function suggestionSet(language: LanguageId, items = [prompts.website, prompts.start, prompts.scenario]): string[] {
  return items.map((item) => copy(item, language));
}

/** True when the message looks like a real password, card, or account number. The reply must not repeat it. */
export function looksLikeSecret(message: string): boolean {
  const text = message.trim();
  if (/\d(?:[ -]?\d){12,}/.test(text)) return true;
  if (/\b(?:my\s+)?(?:password|passcode|pin|sort code|card number|cvv|cvc|account number)\s*(?:is|:)\s*\S+/i.test(text)) return true;
  return false;
}

function onlyPhrase(message: string, phrases: string[]): boolean {
  const text = normalise(message);
  return phrases.some((phrase) => normalise(phrase) === text);
}

export function stepsContext(partial: Partial<StepsContext> = {}): StepsContext {
  return {
    language: "en",
    pathname: "/",
    username: null,
    practisedIds: [],
    ...partial,
  };
}

export function replyTo(message: string, context: StepsContext): StepsReply {
  const text = message.trim().slice(0, 500);
  const language = context.language;
  if (!text) {
    return blank("fallback", copy(ui.fallback, language), suggestionSet(language));
  }
  if (looksLikeSecret(text)) {
    return blank("privacy", copy(ui.privacy, language), suggestionSet(language));
  }
  if (onlyPhrase(text, THANKS)) {
    return blank("thanks", copy(ui.thanks, language), suggestionSet(language));
  }
  if (onlyPhrase(text, GREETINGS)) {
    return blank("welcome", copy(ui.welcome, language), suggestionSet(language));
  }

  const plan = planFor(text, context);
  if (plan) return plan;

  const match = bestTopic(text);
  if (match) {
    return {
      id: `topic:${match.topic.id}`,
      text: copy(match.topic.answer, language),
      steps: [],
      links: linksFor(match.topic.activityIds),
      suggestions: match.topic.suggestions.map((item) => copy(item, language)),
      source: "rules",
    };
  }

  return blank("fallback", copy(ui.fallback, language), suggestionSet(language));
}

export const rulesResponder: StepsResponder = {
  id: "rules",
  reply: replyTo,
};

/**
 * The only function the widget calls.
 * A future model can answer first and call `rulesResponder` when it has
 * nothing useful to say, or when there is no API. The widget stays the same.
 */
export async function askSteps(message: string, context: StepsContext): Promise<StepsReply> {
  return rulesResponder.reply(message, context);
}
