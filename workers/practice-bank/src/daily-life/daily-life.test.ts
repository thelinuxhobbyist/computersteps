import test from "node:test";
import assert from "node:assert/strict";

import type { ActivityEventRecord } from "../activity-events";
import { PRODUCTS } from "../../../../app/shop/shop-data";
import { parcelsFor } from "../shared/deliveries";
import { ukToday } from "../shared/rolling-dates";
import { LEISURE_ACTIVITIES } from "../shared/leisure";
import { DAILY_LIFE_CATEGORY_LABELS, type DailyLifeCategory } from "../shared/daily-life-types";
import { pageIdFor } from "../shared/sites";
import { DAILY_LIFE_SITUATIONS, DAILY_LIFE_TASKS, getDailyLifeTask } from "./bank";
import { evaluateSessionTasks, type SessionTaskInput } from "./evaluator";
import { generateDailyLifeSession, type DailyLifeHistory } from "./generator";
import { DAILY_LIFE_GUIDANCE, guidanceLevelFor, stepsFor } from "./guidance";

function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 2 ** 32;
    return state / 2 ** 32;
  };
}

function makeEvent(partial: Partial<ActivityEventRecord> & Pick<ActivityEventRecord, "id" | "eventType" | "sourceSite">): ActivityEventRecord {
  return {
    status: "completed",
    entityRef: null,
    metadata: {},
    createdAt: "2026-12-03T10:15:00.000Z",
    ...partial,
  };
}

function asInput(taskId: string, id = 1): SessionTaskInput {
  const template = getDailyLifeTask(taskId);
  assert.ok(template, `Missing task template ${taskId}`);
  return {
    id,
    taskId: template.id,
    title: template.title,
    dependsOnTaskId: template.dependsOnTaskId ?? null,
    rule: template.rule,
  };
}

test("task bank covers all 9 areas of everyday life with rich variety and valid references", () => {
  assert.ok(DAILY_LIFE_TASKS.length >= 40, `Expected at least 40 tasks, got ${DAILY_LIFE_TASKS.length}`);
  assert.ok(DAILY_LIFE_SITUATIONS.length >= 8, "Expected at least 8 varied situations");

  const ids = new Set<string>();
  const categories = new Set<DailyLifeCategory>();
  const productIds = new Set(PRODUCTS.map((p) => p.id));
  const leisureIds = new Set(LEISURE_ACTIVITIES.map((a) => a.id));
  const parcelCodes = new Set(parcelsFor(ukToday()).map((p) => p.code));

  for (const task of DAILY_LIFE_TASKS) {
    assert.equal(ids.has(task.id), false, `Duplicate task id ${task.id}`);
    ids.add(task.id);
    categories.add(task.category);
    assert.ok(pageIdFor(task.href), `Task href ${task.href} must resolve to a valid practice site`);
    if (task.dependsOnTaskId) {
      assert.ok(DAILY_LIFE_TASKS.some((other) => other.id === task.dependsOnTaskId), `Unknown dependency ${task.dependsOnTaskId}`);
    }
    if (task.rule.kind === "shop_products") {
      for (const pid of task.rule.productIds) assert.ok(productIds.has(pid), `Unknown product id ${pid}`);
    }
    if (task.rule.kind === "leisure_booking" && task.rule.activityIds) {
      for (const aid of task.rule.activityIds) assert.ok(leisureIds.has(aid), `Unknown leisure activity id ${aid}`);
    }
    if (task.rule.kind === "delivery_action" && task.rule.trackingCode) {
      assert.ok(parcelCodes.has(task.rule.trackingCode), `Unknown parcel code ${task.rule.trackingCode}`);
    }
  }

  for (const cat of Object.keys(DAILY_LIFE_CATEGORY_LABELS) as DailyLifeCategory[]) {
    assert.ok(categories.has(cat), `Missing tasks for category ${cat}`);
  }
});

test("situations and tasks stay neutral without assuming partners, spouses or children", () => {
  const familyAssumptions = /\b(husband|wife|spouse|partner|your kids|your children|your son|your daughter|your mum|your dad|school run)\b/i;
  for (const situation of DAILY_LIFE_SITUATIONS) {
    assert.equal(familyAssumptions.test(`${situation.headline} ${situation.intro}`), false, `Non-neutral intro: ${situation.id}`);
  }
  for (const task of DAILY_LIFE_TASKS) {
    assert.equal(familyAssumptions.test(`${task.title} ${task.description}`), false, `Non-neutral task: ${task.id}`);
  }
});

test("session generator produces varied combinations and avoids repeating recent tasks", () => {
  const random = seeded(42);
  let history: DailyLifeHistory = { recentSituationIds: [], recentTaskIds: [], olderTaskIds: [] };

  const session1 = generateDailyLifeSession(history, random);
  assert.ok(session1.tasks.length >= 5 && session1.tasks.length <= 6);

  history = {
    recentSituationIds: [session1.situation.id],
    recentTaskIds: session1.tasks.map((t) => t.id),
    olderTaskIds: [],
  };
  const session2 = generateDailyLifeSession(history, random);
  assert.notEqual(session2.situation.id, session1.situation.id);

  const ids1 = new Set(session1.tasks.map((t) => t.id));
  const overlap = session2.tasks.filter((t) => ids1.has(t.id));
  assert.equal(overlap.length, 0, `Expected fresh session with no repeated tasks, overlapped: ${overlap.map((t) => t.id).join(", ")}`);
});

test("opening a site never completes a task; only real objective events complete it", () => {
  const startedAt = "2026-12-03T10:00:00.000Z";
  const tasks = [asInput("shop-breakfast-essentials", 1), asInput("leisure-swim-beginner", 2), asInput("council-parking-reminder", 3)];

  // Unrelated / prior events cannot complete tasks.
  const evaluatedBefore = evaluateSessionTasks(
    tasks,
    [
      makeEvent({ id: 1, eventType: "shop.order_completed", sourceSite: "shop", createdAt: "2026-12-03T09:00:00.000Z", metadata: { items: [{ id: "eggs" }, { id: "butter" }, { id: "orange-juice" }] } }),
      makeEvent({ id: 2, eventType: "shop.order_completed", sourceSite: "shop", createdAt: "2026-12-03T10:05:00.000Z", metadata: { items: [{ id: "eggs" }] } }),
    ],
    startedAt,
  );
  assert.deepEqual(
    evaluatedBefore.map((t) => t.status),
    ["pending", "pending", "pending"],
  );

  // Real objective completions mark each corresponding task completed automatically.
  const evaluatedAfter = evaluateSessionTasks(
    tasks,
    [
      makeEvent({
        id: 10,
        eventType: "shop.order_completed",
        sourceSite: "shop",
        entityRef: "CS-100001",
        metadata: { amountPence: 570, items: [{ id: "eggs" }, { id: "butter" }, { id: "orange-juice" }] },
      }),
      makeEvent({
        id: 11,
        eventType: "leisure.booking_confirmed",
        sourceSite: "leisure",
        entityRef: "WL-2026-1001",
        metadata: { activityId: "swim-beginner", activityName: "Adult Beginner Swimming Lesson", category: "swimming" },
      }),
      makeEvent({
        id: 12,
        eventType: "council.parking_renewed",
        sourceSite: "council",
        entityRef: "WP1234567",
        metadata: { permitNumber: "WP-48219" },
      }),
    ],
    startedAt,
  );
  assert.deepEqual(
    evaluatedAfter.map((t) => t.status),
    ["completed", "completed", "completed"],
  );
});

test("cancelled booking reverts completion to needs_attention until rebooked", () => {
  const startedAt = "2026-12-03T10:00:00.000Z";
  const tasks = [asInput("leisure-swim-beginner", 1)];

  const confirmed = makeEvent({
    id: 1,
    eventType: "leisure.booking_confirmed",
    sourceSite: "leisure",
    entityRef: "WL-2026-1001",
    createdAt: "2026-12-03T10:05:00.000Z",
    metadata: { activityId: "swim-beginner", activityName: "Adult Beginner Swimming Lesson", category: "swimming" },
  });
  const cancelled = makeEvent({
    id: 2,
    eventType: "leisure.booking_cancelled",
    sourceSite: "leisure",
    status: "cancelled",
    entityRef: "WL-2026-1001",
    createdAt: "2026-12-03T10:10:00.000Z",
    metadata: { activityId: "swim-beginner" },
  });

  const afterCancel = evaluateSessionTasks(tasks, [confirmed, cancelled], startedAt);
  assert.equal(afterCancel[0].status, "needs_attention");
  assert.match(afterCancel[0].statusNote ?? "", /cancelled/i);

  const rebooked = makeEvent({
    id: 3,
    eventType: "leisure.booking_confirmed",
    sourceSite: "leisure",
    entityRef: "WL-2026-1002",
    createdAt: "2026-12-03T10:15:00.000Z",
    metadata: { activityId: "swim-improver", activityName: "Adult Improver Swimming Lesson", category: "swimming" },
  });
  const afterRebook = evaluateSessionTasks(tasks, [confirmed, cancelled, rebooked], startedAt);
  assert.equal(afterRebook[0].status, "completed");
});

test("failed payments flag needs_attention until a subsequent payment succeeds", () => {
  const startedAt = "2026-12-03T10:00:00.000Z";
  const tasks = [asInput("energy-pay-bill", 1)];

  const failed = makeEvent({
    id: 1,
    eventType: "energy.payment_failed",
    sourceSite: "energy",
    status: "failed",
    createdAt: "2026-12-03T10:05:00.000Z",
    metadata: { reason: "insufficient_funds", amountPence: 9000 },
  });
  const resFailed = evaluateSessionTasks(tasks, [failed], startedAt);
  assert.equal(resFailed[0].status, "needs_attention");
  assert.match(resFailed[0].statusNote ?? "", /balance/i);

  const paid = makeEvent({
    id: 2,
    eventType: "energy.bill_paid",
    sourceSite: "energy",
    entityRef: "WE-999",
    createdAt: "2026-12-03T10:12:00.000Z",
    metadata: { amountPence: 9000, method: "card_online" },
  });
  const resPaid = evaluateSessionTasks(tasks, [failed, paid], startedAt);
  assert.equal(resPaid[0].status, "completed");
});

test("dependencies stay waiting until prerequisite finishes and require events afterwards", () => {
  const startedAt = "2026-12-03T10:00:00.000Z";
  const tasks = [asInput("shop-breakfast-essentials", 1), asInput("bank-verify-shop-payment", 2)];

  // Inspecting an old Westford Foods transaction before finishing the shop order must NOT unlock/complete task 2.
  const earlyCheck = makeEvent({
    id: 1,
    eventType: "bank.transaction_inspected",
    sourceSite: "bank",
    createdAt: "2026-12-03T10:02:00.000Z",
    metadata: { transactionId: 7, description: "Westford Foods" },
  });
  const step1 = evaluateSessionTasks(tasks, [earlyCheck], startedAt);
  assert.equal(step1[0].status, "pending");
  assert.equal(step1[1].status, "waiting");

  // Completing the shop order unlocks task 2 (still pending because earlyCheck happened before the order).
  const order = makeEvent({
    id: 2,
    eventType: "shop.order_completed",
    sourceSite: "shop",
    entityRef: "CS-100002",
    createdAt: "2026-12-03T10:10:00.000Z",
    metadata: { items: [{ id: "eggs" }, { id: "butter" }, { id: "orange-juice" }] },
  });
  const step2 = evaluateSessionTasks(tasks, [earlyCheck, order], startedAt);
  assert.equal(step2[0].status, "completed");
  assert.equal(step2[1].status, "pending");

  // Inspecting Westford Foods transaction AFTER the order completes task 2 automatically.
  const laterCheck = makeEvent({
    id: 3,
    eventType: "bank.transaction_inspected",
    sourceSite: "bank",
    createdAt: "2026-12-03T10:14:00.000Z",
    metadata: { transactionId: 8, description: "Westford Foods" },
  });
  const step3 = evaluateSessionTasks(tasks, [earlyCheck, order, laterCheck], startedAt);
  assert.equal(step3[0].status, "completed");
  assert.equal(step3[1].status, "completed");
});

test("every Daily Life task has step-by-step help at all three levels, and no extra help entries", () => {
  const bankIds = new Set(DAILY_LIFE_TASKS.map((task) => task.id));
  for (const id of bankIds) {
    const guide = DAILY_LIFE_GUIDANCE[id];
    assert.ok(guide, `missing guidance for ${id}`);
    for (const level of [1, 2, 3] as const) {
      assert.ok(guide[level].length >= 1, `${id} has no steps at level ${level}`);
      for (const step of guide[level]) assert.ok(step.trim().length > 0, `${id} has an empty step`);
    }
    assert.ok(guide[1].length >= guide[2].length, `${id}: full steps should be at least as long as short steps`);
  }
  for (const id of Object.keys(DAILY_LIFE_GUIDANCE)) {
    assert.ok(bankIds.has(id), `guidance for ${id} has no matching task in the bank`);
  }
});

test("guidance level follows the learner's repeat history: first time full, one repeat short, two or more goal only", () => {
  assert.equal(guidanceLevelFor(0), 1);
  assert.equal(guidanceLevelFor(1), 2);
  assert.equal(guidanceLevelFor(2), 3);
  assert.equal(guidanceLevelFor(9), 3);
});

test("stepsFor returns the chosen level and falls back to the goal for an unknown task", () => {
  const [firstLevelOne] = DAILY_LIFE_GUIDANCE[DAILY_LIFE_TASKS[0].id][1];
  assert.equal(stepsFor(DAILY_LIFE_TASKS[0].id, 1, "goal")[0], firstLevelOne);
  assert.deepEqual(stepsFor("not-a-real-task", 2, "Do the thing"), ["Do the thing"]);
});

