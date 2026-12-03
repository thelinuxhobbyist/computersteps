"use client";

import { useState } from "react";
import type { DailyLifeGuidanceView } from "../../../workers/practice-bank/src/shared/daily-life-types";

const LEVEL_NOTE: Record<DailyLifeGuidanceView["level"], string> = {
  1: "Full steps, one at a time. Help gets lighter each time you complete a task.",
  2: "Short steps. You have done this task before, so the help is lighter.",
  3: "Goal only. You have done this task several times, so only the goal is shown.",
};

/** A step-by-step guide for one task. The level is fixed for the session, so the learner sees the same level throughout. */
export default function TaskGuide({ guidance }: { guidance: DailyLifeGuidanceView }) {
  const [step, setStep] = useState(0);
  const total = guidance.steps.length;
  const current = Math.min(step, total - 1);

  return (
    <div className="dl-guide">
      <div className="dl-guide__head">
        <span className="dl-guide__title">How to do it</span>
        <span className="dl-guide__label">{guidance.label}</span>
        {total > 1 ? (
          <span className="dl-guide__count" aria-live="polite">
            Step {current + 1} of {total}
          </span>
        ) : null}
      </div>
      <p className="dl-guide__step">{guidance.steps[current]}</p>
      {total > 1 ? (
        <div className="dl-guide__nav">
          <button type="button" className="dl-btn dl-btn--secondary dl-btn--small" onClick={() => setStep(current - 1)} disabled={current === 0}>
            Previous step
          </button>
          <button
            type="button"
            className="dl-btn dl-btn--primary dl-btn--small"
            onClick={() => setStep(current + 1)}
            disabled={current === total - 1}
          >
            Next step
          </button>
        </div>
      ) : null}
      <p className="dl-guide__note">{LEVEL_NOTE[guidance.level]}</p>
    </div>
  );
}
