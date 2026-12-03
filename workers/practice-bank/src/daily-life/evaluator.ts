import type { ActivityEventRecord } from "../activity-events";
import type { DailyLifeTaskStatus } from "../shared/daily-life-types";
import type { DailyLifeRule } from "./bank";

export type SessionTaskInput = {
  id: number;
  taskId: string;
  title: string;
  dependsOnTaskId: string | null;
  rule: DailyLifeRule;
};

export type EvaluatedTask = {
  id: number;
  taskId: string;
  status: DailyLifeTaskStatus;
  statusNote: string | null;
  completedEventId: number | null;
  completedAt: string | null;
};

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function num(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function includesCI(haystack: string, needle: string): boolean {
  return haystack.toLowerCase().includes(needle.toLowerCase());
}

function failMessageFor(event: ActivityEventRecord): string {
  const reason = str(event.metadata.reason);
  if (reason === "insufficient_funds") {
    return "Your last payment did not go through because your Westford Bank balance was too low. Add practice money in Westford Bank, then try again.";
  }
  if (reason === "card_details_wrong") {
    return "Your last payment did not go through because some card or address details did not match. Check My Card in Westford Bank and try again.";
  }
  return "Your last payment attempt did not go through. Check your details and try again.";
}

function matchingFailure(rule: DailyLifeRule, events: ActivityEventRecord[]): ActivityEventRecord | undefined {
  const failures = events.filter((event) => event.status === "failed");
  if (failures.length === 0) return undefined;

  let candidates: ActivityEventRecord[] = [];
  switch (rule.kind) {
    case "shop_products":
    case "shop_min_total":
      candidates = failures.filter((event) => event.eventType === "shop.payment_failed");
      break;
    case "bank_transfer":
      candidates = failures.filter((event) => event.eventType === "bank.payment_failed");
      break;
    case "energy_bill_paid":
      candidates = failures.filter((event) => event.eventType === "energy.payment_failed");
      break;
    case "council_tax_paid":
      candidates = failures.filter((event) => event.eventType === "council.payment_failed" && str(event.metadata.kind) === "council_tax");
      break;
    case "council_parking_resolved":
      candidates = failures.filter((event) => event.eventType === "council.payment_failed" && str(event.metadata.kind) === "parking");
      break;
    case "council_parking_vouchers":
      candidates = failures.filter((event) => event.eventType === "council.payment_failed" && str(event.metadata.kind) === "parking_vouchers");
      break;
    case "leisure_booking":
      candidates = failures.filter((event) => {
        if (event.eventType !== "leisure.payment_failed") return false;
        if (rule.activityIds && !rule.activityIds.includes(str(event.metadata.activityId))) return false;
        if (rule.category && str(event.metadata.category) !== rule.category) return false;
        return true;
      });
      break;
    case "mobile_bill_paid":
      candidates = failures.filter((event) => event.eventType === "mobile.payment_failed");
      break;
    case "travel_booking":
      candidates = failures.filter((event) => event.eventType === "travel.payment_failed");
      break;
    default:
      return undefined;
  }
  return candidates.at(-1);
}

type SingleEvaluation = {
  status: DailyLifeTaskStatus;
  statusNote: string | null;
  completedEventId: number | null;
  completedAt: string | null;
};

function evaluateRule(rule: DailyLifeRule, events: ActivityEventRecord[]): SingleEvaluation {
  const completed = events.filter((event) => event.status === "completed");

  const done = (event: ActivityEventRecord, note: string): SingleEvaluation => ({
    status: "completed",
    statusNote: note,
    completedEventId: event.id,
    completedAt: event.createdAt,
  });

  switch (rule.kind) {
    case "shop_products": {
      const match = completed.find((event) => {
        if (event.eventType !== "shop.order_completed") return false;
        if (rule.minTotalPence && num(event.metadata.amountPence) < rule.minTotalPence) return false;
        const items = Array.isArray(event.metadata.items) ? event.metadata.items : [];
        const ids = new Set(
          items.flatMap((item) => (item && typeof item === "object" && "id" in item && typeof item.id === "string" ? [item.id] : [])),
        );
        return rule.productIds.every((id) => ids.has(id));
      });
      if (match) return done(match, `Completed via Westford Foods${match.entityRef ? ` (order ${match.entityRef})` : ""}.`);
      break;
    }

    case "shop_min_total": {
      const match = completed.find((event) => {
        if (event.eventType !== "shop.order_completed") return false;
        if (num(event.metadata.amountPence) < rule.minTotalPence) return false;
        if (rule.minDistinctItems) {
          const items = Array.isArray(event.metadata.items) ? event.metadata.items : [];
          if (items.length < rule.minDistinctItems) return false;
        }
        return true;
      });
      if (match) return done(match, `Completed via Westford Foods${match.entityRef ? ` (order ${match.entityRef})` : ""}.`);
      break;
    }

    case "bank_transaction_inspected": {
      const match = completed.find((event) => {
        if (event.eventType !== "bank.transaction_inspected") return false;
        if (rule.descriptionIncludes && !includesCI(str(event.metadata.description), rule.descriptionIncludes)) return false;
        return true;
      });
      if (match) return done(match, `Checked "${str(match.metadata.description)}" in Westford Bank.`);
      break;
    }

    case "bank_statement_downloaded": {
      const match = completed.find((event) => event.eventType === "bank.statement_downloaded");
      if (match) return done(match, `Downloaded bank statement ${str(match.metadata.title) || "PDF"}.`);
      break;
    }

    case "bank_transfer": {
      const match = completed.find((event) => {
        if (event.eventType !== "bank.transfer_completed" && event.eventType !== "energy.bill_paid") return false;
        if (event.eventType === "energy.bill_paid" && str(event.metadata.method) !== "bank_transfer") return false;
        if (rule.minAmountPence && num(event.metadata.amountPence) < rule.minAmountPence) return false;
        return true;
      });
      if (match) return done(match, `Bank transfer confirmed${match.entityRef ? ` (ref ${match.entityRef})` : ""}.`);
      break;
    }

    case "bank_top_up": {
      const match = completed.find((event) => event.eventType === "bank.top_up_completed");
      if (match) return done(match, "Practice money added to Westford Bank.");
      break;
    }

    case "energy_bill_inspected": {
      const match = completed.find((event) => event.eventType === "energy.bill_inspected" || event.eventType === "energy.bill_paid");
      if (match) {
        return done(
          match,
          match.eventType === "energy.bill_paid"
            ? `Electricity bill paid${match.entityRef ? ` (ref ${match.entityRef})` : ""}.`
            : `Reviewed electricity bill${match.entityRef ? ` (${match.entityRef})` : ""}.`,
        );
      }
      break;
    }

    case "energy_bill_paid": {
      const match = completed.find((event) => event.eventType === "energy.bill_paid");
      if (match) return done(match, `Electricity payment confirmed${match.entityRef ? ` (ref ${match.entityRef})` : ""}.`);
      break;
    }

    case "energy_meter_reading": {
      const match = completed.find((event) => event.eventType === "energy.meter_reading_submitted");
      if (match) return done(match, `Meter reading ${str(match.entityRef)} submitted to Westford Energy.`);
      break;
    }

    case "energy_direct_debit": {
      const created = completed.filter((event) => event.eventType === "energy.direct_debit_created");
      const cancelled = events.filter((event) => event.eventType === "energy.direct_debit_cancelled" && event.status === "cancelled");
      const latestCreated = created.at(-1);
      const latestCancelled = cancelled.at(-1);
      if (latestCreated && (!latestCancelled || latestCreated.id > latestCancelled.id)) {
        return done(latestCreated, "Direct Debit set up on Westford Energy.");
      }
      if (latestCancelled && latestCreated && latestCancelled.id > latestCreated.id) {
        return {
          status: "needs_attention",
          statusNote: "You cancelled your electricity Direct Debit. Set it up again on Westford Energy if you want to complete this task.",
          completedEventId: null,
          completedAt: null,
        };
      }
      break;
    }

    case "energy_message": {
      const match = completed.find((event) => event.eventType === "energy.message_sent");
      if (match) return done(match, `Enquiry sent to Westford Energy${match.entityRef ? ` (ref ${match.entityRef})` : ""}.`);
      break;
    }

    case "council_tax_paid": {
      const match = completed.find((event) => event.eventType === "council.tax_paid");
      if (match) return done(match, `Council Tax instalment paid${match.entityRef ? ` (ref ${match.entityRef})` : ""}.`);
      break;
    }

    case "council_parking_resolved": {
      const renewed = completed.find((event) => event.eventType === "council.parking_renewed");
      if (renewed) return done(renewed, `Parking permit renewed${renewed.entityRef ? ` (ref ${renewed.entityRef})` : ""}.`);
      if (!rule.requireRenewal) {
        const queried = completed.find(
          (event) =>
            event.eventType === "council.request_submitted" &&
            (str(event.metadata.kind) === "parking" || includesCI(str(event.metadata.topic), "parking")),
        );
        if (queried) return done(queried, `Parking permit query submitted${queried.entityRef ? ` (ref ${queried.entityRef})` : ""}.`);
      }
      break;
    }

    case "council_parking_vouchers": {
      const match = completed.find((event) => event.eventType === "council.parking_vouchers_ordered");
      if (match) return done(match, `Visitor parking vouchers ordered${match.entityRef ? ` (ref ${match.entityRef})` : ""}.`);
      break;
    }

    case "council_request": {
      const match = completed.find((event) => {
        if (event.eventType !== "council.request_submitted") return false;
        if (rule.requestKind && str(event.metadata.kind) !== rule.requestKind) return false;
        return true;
      });
      if (match) return done(match, `Request saved with Westford Council${match.entityRef ? ` (ref ${match.entityRef})` : ""}.`);
      break;
    }

    case "leisure_booking": {
      const cancelledRefs = new Set(
        events
          .filter((event) => event.eventType === "leisure.booking_cancelled" && event.status === "cancelled" && event.entityRef)
          .map((event) => event.entityRef as string),
      );
      const matchingConfirmed = completed.filter((event) => {
        if (event.eventType !== "leisure.booking_confirmed") return false;
        if (rule.activityIds && !rule.activityIds.includes(str(event.metadata.activityId))) return false;
        if (rule.category && str(event.metadata.category) !== rule.category) return false;
        return true;
      });
      const active = matchingConfirmed.find((event) => !event.entityRef || !cancelledRefs.has(event.entityRef));
      if (active) {
        const activityName = str(active.metadata.activityName);
        return done(active, `Booked ${activityName || "session"} at Westford Leisure${active.entityRef ? ` (ref ${active.entityRef})` : ""}.`);
      }
      const cancelledOne = matchingConfirmed.at(-1);
      if (cancelledOne) {
        return {
          status: "needs_attention",
          statusNote: `You cancelled your Westford Leisure booking${cancelledOne.entityRef ? ` (${cancelledOne.entityRef})` : ""}. Book another slot to complete this task.`,
          completedEventId: null,
          completedAt: null,
        };
      }
      break;
    }

    case "gp_prescription": {
      const match = completed.find((event) => {
        if (event.eventType !== "gp.prescription_ordered") return false;
        if (rule.orderKind && str(event.metadata.kind) !== rule.orderKind) return false;
        return true;
      });
      if (match) return done(match, `Prescription requested at Westford Surgery${match.entityRef ? ` (ref ${match.entityRef})` : ""}.`);
      break;
    }

    case "gp_consultation": {
      const match = completed.find((event) => event.eventType === "gp.consultation_submitted");
      if (match) return done(match, `Online consultation sent to Westford Surgery${match.entityRef ? ` (ref ${match.entityRef})` : ""}.`);
      break;
    }

    case "mobile_bill_paid": {
      const match = completed.find((event) => event.eventType === "mobile.bill_paid");
      if (match) return done(match, `Westford Mobile bill paid${match.entityRef ? ` (ref ${match.entityRef})` : ""}.`);
      break;
    }

    case "mobile_plan_changed": {
      const match = completed.find((event) => event.eventType === "mobile.plan_changed");
      if (match) return done(match, `Switched Westford Mobile plan to ${str(match.metadata.planName) || "a new plan"}.`);
      break;
    }

    case "mobile_message": {
      const match = completed.find((event) => event.eventType === "mobile.message_sent");
      if (match) return done(match, `Support message sent to Westford Mobile${match.entityRef ? ` (ref ${match.entityRef})` : ""}.`);
      break;
    }

    case "delivery_action": {
      const match = completed.find((event) => {
        if (event.eventType !== "deliveries.request_saved") return false;
        if (rule.trackingCode && str(event.metadata.trackingCode).toUpperCase() !== rule.trackingCode.toUpperCase()) return false;
        if (rule.actions && !rule.actions.includes(str(event.metadata.action))) return false;
        return true;
      });
      if (match) return done(match, `Delivery update saved${match.entityRef ? ` (ref ${match.entityRef})` : ""}.`);
      break;
    }

    case "travel_booking": {
      const cancelledRefs = new Set(
        events
          .filter((event) => event.eventType === "travel.booking_cancelled" && event.status === "cancelled" && event.entityRef)
          .map((event) => event.entityRef as string),
      );
      const matchingConfirmed = completed.filter((event) => {
        if (event.eventType !== "travel.booking_confirmed") return false;
        if (rule.requireFlight && !event.metadata.hasFlight) return false;
        if (rule.requireStay && !event.metadata.hasStay) return false;
        if (rule.stayKind && str(event.metadata.stayKind) !== rule.stayKind) return false;
        if (rule.city) {
          const matchesCity =
            includesCI(str(event.metadata.flightTo), rule.city) || includesCI(str(event.metadata.stayCity), rule.city);
          if (!matchesCity) return false;
        }
        return true;
      });
      const active = matchingConfirmed.find((event) => !event.entityRef || !cancelledRefs.has(event.entityRef));
      if (active) return done(active, `Trip confirmed on Westford Travel${active.entityRef ? ` (ref ${active.entityRef})` : ""}.`);
      const cancelledOne = matchingConfirmed.at(-1);
      if (cancelledOne) {
        return {
          status: "needs_attention",
          statusNote: `Your Westford Travel booking${cancelledOne.entityRef ? ` (${cancelledOne.entityRef})` : ""} was cancelled. Book another trip to complete this task.`,
          completedEventId: null,
          completedAt: null,
        };
      }
      break;
    }

    case "mail_reply": {
      const match = completed.find((event) => {
        if (event.eventType !== "mail.sent") return false;
        if (!event.metadata.isReply) return false;
        if (rule.orgId && str(event.metadata.orgId) !== rule.orgId) return false;
        if (rule.subjectIncludes && !includesCI(str(event.metadata.subject), rule.subjectIncludes)) return false;
        return true;
      });
      if (match) return done(match, `Reply sent via Westford Mail ("${str(match.metadata.subject)}").`);
      break;
    }

    case "mail_send": {
      const match = completed.find((event) => {
        if (event.eventType !== "mail.sent") return false;
        if (rule.orgId && str(event.metadata.orgId) !== rule.orgId) return false;
        if (rule.requireAttachment && num(event.metadata.attachmentCount) < 1) return false;
        return true;
      });
      if (match) return done(match, `Email sent via Westford Mail ("${str(match.metadata.subject)}").`);
      break;
    }

    case "mail_read": {
      const match = completed.find((event) => {
        if (event.eventType !== "mail.read") return false;
        if (rule.scenario && str(event.metadata.scenario) !== rule.scenario) return false;
        const subject = str(event.metadata.subject);
        return rule.subjectIncludes.every((part) => includesCI(subject, part));
      });
      if (match) return done(match, `Opened "${str(match.metadata.subject)}" in Westford Mail.`);
      break;
    }

    case "mail_spam_binned": {
      const match = completed.find((event) => {
        if (event.eventType !== "mail.updated") return false;
        if (str(event.metadata.fromFolder) !== "spam" || str(event.metadata.toFolder) !== "bin") return false;
        if (rule.eventKeyIncludes && !includesCI(str(event.metadata.eventKey), rule.eventKeyIncludes)) return false;
        return true;
      });
      if (match) return done(match, `Moved suspicious email "${str(match.metadata.subject)}" to the Bin.`);
      break;
    }

    case "job_saved": {
      const match = completed.find((event) => event.eventType === "jobs.job_saved");
      if (match) return done(match, "Saved a vacancy on Westford Jobs.");
      break;
    }

    case "job_applied": {
      const match = completed.find((event) => event.eventType === "jobs.application_submitted");
      if (match) return done(match, `Practice job application submitted${match.entityRef ? ` (ref ${match.entityRef})` : ""}.`);
      break;
    }
  }

  // Not yet completed — check if a recent failed payment happened for this task.
  const failed = matchingFailure(rule, events);
  if (failed) {
    return {
      status: "needs_attention",
      statusNote: failMessageFor(failed),
      completedEventId: null,
      completedAt: null,
    };
  }

  return {
    status: "pending",
    statusNote: null,
    completedEventId: null,
    completedAt: null,
  };
}

/**
 * Evaluates every task in a Daily Life session strictly against verified activity events.
 * Respects task dependencies (prerequisite must be completed first, and dependent events must happen after).
 */
export function evaluateSessionTasks(
  tasks: SessionTaskInput[],
  allEvents: ActivityEventRecord[],
  sessionStartedAt: string,
): EvaluatedTask[] {
  const sessionEvents = allEvents.filter((event) => event.createdAt >= sessionStartedAt);
  const titleById = new Map(tasks.map((task) => [task.taskId, task.title]));
  const results = new Map<string, EvaluatedTask>();

  // First evaluate independent tasks, then dependent tasks (supports chains too).
  const remaining = [...tasks];
  for (let pass = 0; pass < 3 && remaining.length > 0; pass += 1) {
    for (let i = remaining.length - 1; i >= 0; i -= 1) {
      const task = remaining[i];
      if (task.dependsOnTaskId && !results.has(task.dependsOnTaskId) && titleById.has(task.dependsOnTaskId)) {
        continue;
      }
      remaining.splice(i, 1);

      if (task.dependsOnTaskId && titleById.has(task.dependsOnTaskId)) {
        const prereq = results.get(task.dependsOnTaskId);
        if (!prereq || prereq.status !== "completed" || !prereq.completedAt) {
          const prereqTitle = titleById.get(task.dependsOnTaskId) ?? "the earlier task";
          results.set(task.taskId, {
            id: task.id,
            taskId: task.taskId,
            status: "waiting",
            statusNote: `Complete "${prereqTitle}" first — this task unlocks automatically afterwards.`,
            completedEventId: null,
            completedAt: null,
          });
          continue;
        }
        const afterEvents = sessionEvents.filter((event) => event.createdAt >= prereq.completedAt!);
        const evaluated = evaluateRule(task.rule, afterEvents);
        results.set(task.taskId, { id: task.id, taskId: task.taskId, ...evaluated });
        continue;
      }

      const evaluated = evaluateRule(task.rule, sessionEvents);
      results.set(task.taskId, { id: task.id, taskId: task.taskId, ...evaluated });
    }
  }

  return tasks.map(
    (task) =>
      results.get(task.taskId) ?? {
        id: task.id,
        taskId: task.taskId,
        status: "pending",
        statusNote: null,
        completedEventId: null,
        completedAt: null,
      },
  );
}
