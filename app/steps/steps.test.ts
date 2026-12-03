import test from "node:test";
import assert from "node:assert/strict";

import { activity } from "./activities";
import { askSteps, looksLikeSecret, replyTo, stepsContext } from "./respond";
import { SCENARIOS } from "../scenarios/scenarios";
import { LANGUAGES, prompts } from "./text";

const home = stepsContext();

function hrefs(reply: { steps: { href: string }[]; links: { href: string }[] }): string[] {
  return [...reply.steps.map((step) => step.href), ...reply.links.map((link) => link.href)];
}

test("answers a new visitor who asks how the website works", () => {
  const reply = replyTo("Hello, I'm new to computers. How do I use this website?", home);
  assert.equal(reply.id, "topic:how-to-use");
  assert.match(reply.text, /Computer basics/);
  assert.match(reply.text, /no timer/i);
  assert.ok(hrefs(reply).includes("/courses/computer-basics/"));
});

test("recommends pretend websites when the basics already feel comfortable", () => {
  const reply = replyTo(
    "I know how to use a keyboard and mouse and I can browse the internet, but I want to become more confident using computers. What would you recommend?",
    home,
  );
  assert.equal(reply.id, "plan:confidence");
  const links = hrefs(reply);
  assert.ok(links.includes("/shop/"));
  assert.ok(links.includes("/scenarios/mail/"));
  assert.ok(links.includes("/scenarios/practice-bank/"));
  assert.match(reply.text, /pretend|real money/i);
});

test("suggests dragging after the balloon game", () => {
  const reply = replyTo(
    "I've just completed the Balloon Game and I'm getting better at controlling my mouse. What should I do next?",
    home,
  );
  assert.equal(reply.id, "plan:mouse-next");
  const links = hrefs(reply);
  assert.ok(links.includes("/?course=put-in-place"));
  assert.ok(links.includes("/games/screen-explorer/"));
  assert.ok(links.includes("/shop/"));
});

test("builds an everyday plan for banking, shopping, and email", () => {
  const reply = replyTo(
    "I'm reasonably comfortable using a keyboard and mouse and I know how to browse the internet, but I've never really used online banking, shopping or email. I'd like to become more confident.",
    home,
  );
  assert.equal(reply.id, "plan:everyday");
  const links = hrefs(reply);
  assert.ok(links.includes("/courses/computer-basics/"));
  assert.ok(links.includes("/courses/keyboard-skills/"));
  assert.ok(links.includes("/scenarios/mail/"));
  assert.ok(links.includes("/shop/"));
  assert.ok(links.includes("/scenarios/practice-bank/"));
  assert.ok(links.includes("/scenarios/energy/"));
  assert.ok(links.includes("/scenarios/council/"));
  assert.match(reply.text, /no real money|not real|pretend/i);
});

test("explains a scenario without treating Westford as real", () => {
  const reply = replyTo("What is a scenario?", home);
  assert.equal(reply.id, "topic:scenario");
  assert.match(reply.text, /pretend/i);
  assert.match(reply.text, /real money|real password|real bank/i);
});

test("explains Westford Bank and links to it", () => {
  const reply = replyTo("How do I use Westford Bank?", home);
  assert.equal(reply.id, "topic:bank");
  assert.match(reply.text, /pretend|not real/i);
  assert.ok(hrefs(reply).includes("/scenarios/practice-bank/"));
});

test("explains the difference between a course and a game", () => {
  const reply = replyTo("What is the difference between a course and a game?", home);
  assert.equal(reply.id, "topic:difference");
  assert.match(reply.text, /course/i);
  assert.match(reply.text, /game/i);
  assert.match(reply.text, /scenario/i);
});

test("shows where to practise email", () => {
  const reply = replyTo("How do I practise sending an email?", home);
  assert.equal(reply.id, "topic:mail");
  const links = hrefs(reply);
  assert.ok(links.includes("/scenarios/mail/"));
  assert.ok(links.some((href) => href.includes("email")));
});

test("starts a new learner at computer basics", () => {
  const reply = replyTo("Where should I start?", home);
  assert.equal(reply.id, "plan:beginner");
  assert.ok(hrefs(reply).includes("/courses/computer-basics/"));
});

test("drafts a one-hour banking lesson from the scenarios", () => {
  const reply = replyTo("Can you create a one-hour lesson for someone who has never used online banking?", home);
  assert.equal(reply.id, "lesson:banking");
  assert.match(reply.text, /hour/i);
  assert.ok(hrefs(reply).includes("/scenarios/practice-bank/"));
  assert.match(reply.text, /pretend|real money/i);
});

test("uses the current page when someone asks what to do next", () => {
  const reply = replyTo("What should I do next?", stepsContext({ pathname: "/scenarios/practice-bank/account/", username: "sam-private" }));
  assert.equal(reply.id, "plan:place:bank");
  assert.match(reply.text, /balance/i);
  assert.equal(reply.text.includes("sam-private"), false);
  assert.match(reply.text, /signed in/i);
});

test("skips a game the learner has already practised", () => {
  const reply = replyTo(
    "I've just completed the Balloon Game and I'm getting better at controlling my mouse. What should I do next?",
    stepsContext({ practisedIds: ["game:screen-explorer"] }),
  );
  assert.equal(hrefs(reply).includes("/games/screen-explorer/"), false);
  assert.ok(hrefs(reply).includes("/?course=put-in-place"));
});

test("refuses secrets and does not repeat them", () => {
  assert.equal(looksLikeSecret("my password is hunter2"), true);
  const reply = replyTo("my password is hunter2 and my card is 4111111111111111", home);
  assert.equal(reply.id, "privacy");
  assert.equal(reply.text.includes("hunter2"), false);
  assert.equal(reply.text.includes("4111"), false);
  assert.match(reply.text, /won't ask|will never|never type/i);
});

test("does not treat a question about passwords as a secret", () => {
  const reply = replyTo("What is a password?", home);
  assert.equal(reply.id, "topic:safety");
  assert.match(reply.text, /never ask/i);
});

test("still answers when there is no username", () => {
  const reply = replyTo("Where should I start?", stepsContext({ username: null }));
  assert.equal(reply.id, "plan:beginner");
  assert.equal(reply.text.includes("signed in"), false);
});

test("says so when it does not know", () => {
  const reply = replyTo("What is the weather today?", home);
  assert.equal(reply.id, "fallback");
  assert.match(reply.text, /ComputerSteps/);
});

test("welcome questions work in every language", () => {
  const questions = [prompts.website, prompts.start, prompts.scenario] as const;
  for (const language of LANGUAGES) {
    for (const question of questions) {
      const text = question[language.id];
      assert.ok(text, `${language.id} is missing a welcome question`);
      const reply = replyTo(text, stepsContext({ language: language.id }));
      assert.notEqual(reply.id, "fallback", `${language.id}: ${text}`);
      assert.equal(reply.source, "rules");
    }
  }
});

test("stays in English when asked to change language", async () => {
  const reply = await askSteps("Speak Welsh please", home);
  assert.equal(reply.language, undefined);
  assert.doesNotMatch(reply.text, /Cymraeg|iaith/);
});

test("every scenario can be opened from the catalog", () => {
  for (const scenario of SCENARIOS) {
    const item = activity(`scenario:${scenario.id}`);
    assert.ok(item, scenario.id);
    assert.equal(item?.href, scenario.href);
  }
});
