import test from "node:test";
import assert from "node:assert/strict";

import { mergeActivities } from "./shared/activities";
import { ignoresCase, matchesProducedCharacter } from "./shared/keys";
import { freshRace, mergeSaves, parseJournal, parsePlayerState, type PlayerState } from "./shared/player";
import { isLevelUnlocked, mergeQuest, pointsForPrompt, QUEST_LEVELS } from "./shared/quest";
import { applyRace, clampRace, dealPair, pickPair, stepsForPace } from "./shared/racers";
import { renderWav, SOUND_RECIPES } from "./shared/sounds";

test("recognises the character a keyboard produced, including UK Shift symbols", () => {
  assert.equal(matchesProducedCharacter("@", "@"), true);
  assert.equal(matchesProducedCharacter("@", '"'), false);
  assert.equal(matchesProducedCharacter("@", "2"), false);
  assert.equal(matchesProducedCharacter("@", "Shift"), false);
  assert.equal(matchesProducedCharacter("£", "£"), true);
  assert.equal(matchesProducedCharacter("£", "3"), false);
  assert.equal(matchesProducedCharacter("A", "a"), false);
  assert.equal(matchesProducedCharacter("A", "a", { ignoreCase: true }), true);
  assert.equal(ignoresCase("a"), true);
  assert.equal(ignoresCase("A"), false);
  assert.equal(ignoresCase("@"), false);
});

test("scores a first try higher than a corrected try", () => {
  assert.equal(pointsForPrompt(0), 10);
  assert.equal(pointsForPrompt(2), 5);
});

test("unlocks the next Key Quest challenge only after the one before it", () => {
  assert.equal(isLevelUnlocked("letters", []), true);
  assert.equal(isLevelUnlocked("numbers", []), false);
  assert.equal(isLevelUnlocked("numbers", [{ levelId: "letters", score: 100, misses: 0, completed: true }]), true);
  assert.equal(isLevelUnlocked("shift", [{ levelId: "letters", score: 100, misses: 0, completed: true }]), false);
});

test("keeps the better Key Quest score", () => {
  const merged = mergeQuest(
    [{ levelId: "letters", score: 80, misses: 2, completed: true }],
    [{ levelId: "letters", score: 50, misses: 9, completed: true }],
  );
  assert.equal(merged[0]?.score, 80);
  assert.equal(merged[0]?.misses, 2);
});

test("picks two different racers", () => {
  const values = [0.1, 0.1, 0.5];
  let index = 0;
  const pair = pickPair(["a", "b", "c", "d"], () => values[index++] ?? 0);
  assert.deepEqual(pair, ["a", "c"]);
});

test("deals every letter once before any letter races again", () => {
  const pool = ["q", "p", "z", "x", "m", "v", "c", "n"];
  let deck: string[] = [];
  let state = 1;
  const random = () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
  const seen: string[] = [];
  for (let round = 0; round < pool.length / 2; round += 1) {
    const dealt = dealPair(pool, deck, random);
    deck = dealt.deck;
    assert.notEqual(dealt.pair[0], dealt.pair[1]);
    seen.push(...dealt.pair);
  }
  assert.deepEqual(seen.sort(), [...pool].sort());
  assert.deepEqual(deck, []);

  const next = dealPair(pool, deck, random);
  assert.equal(pool.includes(next.pair[0]), true);
  assert.equal(pool.includes(next.pair[1]), true);
});

test("moves to the next race tier after three races where both characters moved", () => {
  let progress = freshRace();
  progress = applyRace(progress, true);
  progress = applyRace(progress, false);
  assert.equal(progress.tier, 1);
  assert.equal(progress.racesAtTier, 1);
  progress = applyRace(progress, true);
  progress = applyRace(progress, true);
  assert.deepEqual(progress, { tier: 2, racesAtTier: 0, racesTotal: 4 });
});

test("rejects a race tier the player has not earned", () => {
  assert.equal(clampRace({ tier: 6, racesAtTier: 0, racesTotal: 0 }), null);
  assert.deepEqual(clampRace({ tier: 2, racesAtTier: 1, racesTotal: 4 }), { tier: 2, racesAtTier: 1, racesTotal: 4 });
});

test("gives a slower race more key presses", () => {
  assert.equal(stepsForPace("steady"), 5);
  assert.equal(stepsForPace("slow"), 9);
});

test("merges two saves without rewinding progress", () => {
  const local: PlayerState = {
    playerId: "11111111-1111-4111-8111-111111111111",
    soundOn: false,
    textScale: "largest",
    contrast: "high",
    racePace: "slow",
    quest: [{ levelId: "letters", score: 90, misses: 1, completed: true }],
    race: { tier: 1, racesAtTier: 2, racesTotal: 2 },
    activities: [{ gameId: "postbox", stage: 1, rounds: 6 }],
  };
  const remote: PlayerState = {
    ...local,
    soundOn: true,
    textScale: "large",
    quest: [{ levelId: "letters", score: 70, misses: 4, completed: true }],
    race: { tier: 2, racesAtTier: 0, racesTotal: 3 },
    activities: [{ gameId: "postbox", stage: 2, rounds: 4 }],
  };
  const merged = mergeSaves(local, remote);
  assert.equal(merged.soundOn, false);
  assert.equal(merged.textScale, "largest");
  assert.equal(merged.quest[0]?.score, 90);
  assert.equal(merged.race.tier, 2);
  assert.equal(merged.race.racesTotal, 3);
  assert.equal(merged.activities[0]?.stage, 2);
  assert.equal(merged.activities[0]?.rounds, 6);
});

test("keeps an older save that has no activity list yet", () => {
  const id = "11111111-1111-4111-8111-111111111111";
  const parsed = parsePlayerState(id, {
    soundOn: true,
    textScale: "large",
    contrast: "standard",
    racePace: "steady",
    quest: [],
    race: freshRace(),
  });
  assert.deepEqual(parsed?.activities, []);
  assert.equal(
    parsePlayerState(id, {
      soundOn: true,
      textScale: "large",
      contrast: "standard",
      racePace: "steady",
      quest: [],
      race: freshRace(),
      activities: [{ gameId: "made-up", stage: 1, rounds: 0 }],
    }),
    null,
  );
  assert.deepEqual(parseJournal({ kind: "activity", gameId: "colour-pots", stage: 1, rounds: 3 }), {
    kind: "activity",
    gameId: "colour-pots",
    stage: 1,
    rounds: 3,
  });
  assert.deepEqual(
    mergeActivities(
      [{ gameId: "mouse-mission", stage: 2, rounds: 2 }],
      [{ gameId: "mouse-mission", stage: 4, rounds: 1 }],
    ),
    [{ gameId: "mouse-mission", stage: 4, rounds: 2 }],
  );
});

test("rejects a player record with a bad id or an unknown level", () => {
  assert.equal(parsePlayerState("nope", { soundOn: true }), null);
  const body = {
    soundOn: true,
    textScale: "large",
    contrast: "standard",
    racePace: "steady",
    quest: [{ levelId: "made-up", score: 0, misses: 0, completed: true }],
    race: freshRace(),
  };
  assert.equal(parsePlayerState("11111111-1111-4111-8111-111111111111", body), null);
});

test("builds a wav the browser can store in R2", () => {
  const wav = renderWav(SOUND_RECIPES.win);
  assert.equal(String.fromCharCode(...wav.slice(0, 4)), "RIFF");
  assert.equal(String.fromCharCode(...wav.slice(8, 12)), "WAVE");
  assert.ok(wav.length > 44);
});

test("covers the four prototype challenges", () => {
  assert.deepEqual(
    QUEST_LEVELS.map((level) => level.id),
    ["letters", "numbers", "symbols", "shift"],
  );
  assert.equal(QUEST_LEVELS[0]?.prompts[0], "A");
  assert.equal(QUEST_LEVELS[3]?.prompts[0], "@");
});
