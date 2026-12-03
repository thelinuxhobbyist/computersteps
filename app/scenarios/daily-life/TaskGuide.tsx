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
    <details className="dl-guide">
      <summary className="dl-guide__summary">
        How to do it <span className="dl-guide__label">{guidance.label}</span>
      </summary>
      <div className="dl-guide__body">
        <p className="dl-guide__note">{LEVEL_NOTE[guidance.level]}</p>
        {total > 1 ? <p className="dl-guide__count">Step {current + 1} of {total}</p> : null}
        <p className="dl-guide__step">{guidance.steps[current]}</p>
        {total > 1 ? (
          <div className="dl-guide__nav">
            <button type="button" className="dl-btn dl-btn--secondary" onClick={() => setStep(current - 1)} disabled={current === 0}>
              Previous step
            </button>
            <button
              type="button"
              className="dl-btn dl-btn--primary"
              onClick={() => setStep(current + 1)}
              disabled={current === total - 1}
            >
              Next step
            </button>
          </div>
        ) : null}
      </div>
    </details>
  );
}
