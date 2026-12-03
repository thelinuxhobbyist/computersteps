"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRotateLeft,
  faArrowUpRightFromSquare,
  faCheck,
  faCircleExclamation,
  faClock,
  faListCheck,
  faPlay,
  faPlus,
  faRotate,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import { ScenarioSignIn } from "../../components/ScenarioSignIn";
import { clearLearner, useLearner } from "../../lib/learner-session";
import { DATA_CHANGED_EVENT } from "../practice-bank/bank-api";
import {
  DAILY_LIFE_CATEGORY_LABELS,
  type DailyLifeTaskStatus,
} from "../../../workers/practice-bank/src/shared/daily-life-types";
import {
  getDailyLife,
  resetDailyLifeSession,
  startNewDailyLifeSession,
  type DailyLifePayload,
} from "./daily-life-api";
import TaskGuide from "./TaskGuide";
import "./daily-life.css";

const STATUS_LABEL: Record<DailyLifeTaskStatus, string> = {
  pending: "To do",
  waiting: "Waiting",
  needs_attention: "Needs attention",
  completed: "Completed",
};

const QUICK_SITES = [
  { label: "Westford Mail", href: "/scenarios/mail/" },
  { label: "Westford Bank", href: "/scenarios/practice-bank/" },
  { label: "Westford Foods", href: "/shop/" },
  { label: "Westford Leisure", href: "/scenarios/leisure/" },
  { label: "Westford Energy", href: "/scenarios/energy/" },
  { label: "Westford Council", href: "/scenarios/council/" },
  { label: "Westford Surgery", href: "/scenarios/gp-surgery/" },
  { label: "Westford Mobile", href: "/scenarios/mobile/" },
  { label: "Westford Deliveries", href: "/scenarios/deliveries/" },
  { label: "Westford Travel", href: "/scenarios/travel/" },
  { label: "Westford Jobs", href: "/scenarios/jobs/" },
];

function formatTimeShort(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export default function DailyLifeApp() {
  const username = useLearner();
  const [data, setData] = useState<DailyLifePayload | null>(null);
  const [resumedNotice, setResumedNotice] = useState(false);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [busyAction, setBusyAction] = useState<"new" | "reset" | null>(null);
  const [confirmMode, setConfirmMode] = useState<"new" | "reset" | null>(null);
  const [banner, setBanner] = useState<{ tone: "info" | "success" | "error"; text: string } | null>(null);

  const load = useCallback(
    async (silent = false) => {
      if (!username) return;
      if (silent) setSyncing(true);
      else setLoading(true);
      const result = await getDailyLife(username);
      setLoading(false);
      setSyncing(false);
      if (result.status === "ready") {
        setData(result.data);
        if (!silent) {
          setResumedNotice(Boolean(result.data.session));
          setBanner(null);
        }
      } else if (result.status === "not-found") {
        setData(null);
        setBanner({
          tone: "error",
          text: "We could not find that Computer Steps username. Sign in again with an existing username or create one below.",
        });
      } else {
        setBanner({
          tone: "error",
          text: "We could not connect to your Daily Life progress right now. Try checking again in a moment.",
        });
      }
    },
    [username],
  );

  // Initial load when signed in — automatically resumes any active saved session
  useEffect(() => {
    if (!username) return;
    let active = true;
    void getDailyLife(username).then((result) => {
      if (!active) return;
      setLoading(false);
      if (result.status === "ready") {
        setData(result.data);
        setResumedNotice(Boolean(result.data.session));
        setBanner(null);
      } else if (result.status === "not-found") {
        setData(null);
        setBanner({
          tone: "error",
          text: "We could not find that Computer Steps username. Sign in again with an existing username or create one below.",
        });
      } else {
        setBanner({
          tone: "error",
          text: "We could not connect to your Daily Life progress right now. Try checking again in a moment.",
        });
      }
    });
    return () => {
      active = false;
    };
  }, [username]);

  // Automatic event-based sync when returning from another practice site or when data changes
  useEffect(() => {
    if (!username) return;
    const onFocus = () => void load(true);
    const onVisible = () => {
      if (document.visibilityState === "visible") void load(true);
    };
    const onDataChanged = () => void load(true);
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener(DATA_CHANGED_EVENT, onDataChanged);
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") void load(true);
    }, 12000);
    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener(DATA_CHANGED_EVENT, onDataChanged);
      window.clearInterval(interval);
    };
  }, [username, load]);

  const handleNewSession = async () => {
    if (!username || busyAction) return;
    setBusyAction("new");
    setConfirmMode(null);
    const result = await startNewDailyLifeSession(username);
    setBusyAction(null);
    if (result.status === "ready") {
      setData(result.data);
      setResumedNotice(false);
      setBanner({
        tone: "success",
        text: "Started a new Daily Life session with a fresh situation and new combination of everyday tasks.",
      });
    } else {
      setBanner({ tone: "error", text: "Could not start a new session right now. Please try again." });
    }
  };

  const handleResetSession = async () => {
    if (!username || busyAction) return;
    setBusyAction("reset");
    setConfirmMode(null);
    const result = await resetDailyLifeSession(username);
    setBusyAction(null);
    if (result.status === "ready") {
      setData(result.data);
      setResumedNotice(false);
      setBanner({
        tone: "info",
        text: "Your previous session was reset. Press “Start a new session” whenever you are ready for a fresh everyday situation.",
      });
    } else {
      setBanner({ tone: "error", text: "Could not reset the session right now. Please try again." });
    }
  };

  const session = data?.session ?? null;
  const percent = session && session.taskCount > 0 ? Math.round((session.completedCount / session.taskCount) * 100) : 0;
  const allComplete = Boolean(session && session.taskCount > 0 && session.completedCount === session.taskCount);

  return (
    <div className="dl-page">
      <div className="dl-wrap">
        <section className="dl-intro-card" aria-labelledby="dl-title">
          <p className="dl-eyebrow">
            <FontAwesomeIcon icon={faListCheck} aria-hidden="true" /> Everyday practice
          </p>
          <h1 id="dl-title">Daily Life</h1>
          <p>
            Work through a realistic set of everyday online jobs across Westford’s practice websites — shopping, bills, bookings,
            emails, deliveries and banking — all using your existing Computer Steps username.
          </p>
          <div className="dl-how-it-works">
            <div className="dl-how-item">
              <strong>Real actions only</strong>
              Tasks tick off automatically once you actually complete them on the Westford websites — never by opening a page or ticking a box manually.
            </div>
            <div className="dl-how-item">
              <strong>Connected across sites</strong>
              Payments use your shared Westford Bank balance and confirmations arrive in Westford Mail. Failed payments or cancelled bookings are spotted too.
            </div>
            <div className="dl-how-item">
              <strong>Resume any time</strong>
              Your progress stays saved across refreshes and sign-outs. Start a new session whenever you want a fresh situation.
            </div>
          </div>
        </section>

        {!username ? (
          <section className="dl-signin-box" aria-label="Sign in to Daily Life">
            <h2 style={{ marginTop: 0, color: "#0b1f4b" }}>Use your Computer Steps username</h2>
            <p style={{ color: "#3f4f68", marginBottom: "18px" }}>
              Daily Life shares the same username as Westford Bank, Westford Foods, Westford Mail and all other Computer Steps scenarios.
              Sign in or create a username below to resume or begin your session.
            </p>
            <ScenarioSignIn />
          </section>
        ) : (
          <>
            <div className="dl-account-bar">
              <div className="dl-account-meta">
                <span className="dl-account-pill">
                  <FontAwesomeIcon icon={faUser} aria-hidden="true" /> {data?.username ?? username}
                </span>
                {data ? (
                  <span>
                    {session ? (resumedNotice ? "Resumed your saved session" : "Active session") : "No active session"} ·{" "}
                    {data.completedSessionsCount === 1
                      ? "1 session completed"
                      : `${data.completedSessionsCount} sessions completed`}
                  </span>
                ) : null}
                <button
                  type="button"
                  className="dl-btn dl-btn--secondary"
                  style={{ minHeight: "34px", padding: "5px 11px", fontSize: "0.84rem" }}
                  onClick={() => clearLearner()}
                >
                  Switch username
                </button>
              </div>

              <div className="dl-session-actions">
                {session ? (
                  <button
                    type="button"
                    className="dl-btn dl-btn--secondary"
                    onClick={() => void load(true)}
                    disabled={syncing || loading || busyAction !== null}
                  >
                    <FontAwesomeIcon icon={faRotate} spin={syncing} aria-hidden="true" />
                    {syncing ? "Checking…" : "Check progress"}
                  </button>
                ) : null}
                <button
                  type="button"
                  className="dl-btn dl-btn--primary"
                  onClick={() => {
                    if (!session || allComplete || session.completedCount === 0) {
                      void handleNewSession();
                    } else {
                      setConfirmMode("new");
                    }
                  }}
                  disabled={busyAction !== null || loading}
                >
                  <FontAwesomeIcon icon={faPlus} aria-hidden="true" />
                  {busyAction === "new" ? "Starting…" : "Start new session"}
                </button>
                {session ? (
                  <button
                    type="button"
                    className="dl-btn dl-btn--warn"
                    onClick={() => setConfirmMode("reset")}
                    disabled={busyAction !== null || loading}
                  >
                    <FontAwesomeIcon icon={faArrowRotateLeft} aria-hidden="true" />
                    {busyAction === "reset" ? "Resetting…" : "Reset session"}
                  </button>
                ) : null}
              </div>
            </div>

            {confirmMode === "new" ? (
              <div className="dl-confirm-bar" role="alertdialog" aria-label="Confirm starting a new session">
                <p>
                  <strong>Start a new session?</strong> This keeps your previous sessions in your history and generates a fresh everyday
                  situation with a new combination of tasks.
                </p>
                <div className="dl-session-actions">
                  <button type="button" className="dl-btn dl-btn--primary" onClick={() => void handleNewSession()}>
                    Yes, start a new session
                  </button>
                  <button type="button" className="dl-btn dl-btn--secondary" onClick={() => setConfirmMode(null)}>
                    Resume current session
                  </button>
                </div>
              </div>
            ) : null}

            {confirmMode === "reset" ? (
              <div className="dl-confirm-bar" role="alertdialog" aria-label="Confirm resetting current session">
                <p>
                  <strong>Reset this session?</strong> This abandons your current situation so you can start again cleanly. Your Westford Bank
                  balance and past emails stay on your account.
                </p>
                <div className="dl-session-actions">
                  <button type="button" className="dl-btn dl-btn--warn" onClick={() => void handleResetSession()}>
                    Yes, reset session
                  </button>
                  <button type="button" className="dl-btn dl-btn--secondary" onClick={() => setConfirmMode(null)}>
                    Keep current session
                  </button>
                </div>
              </div>
            ) : null}

            {banner ? (
              <div className={`dl-banner dl-banner--${banner.tone}`} role="status">
                {banner.text}
              </div>
            ) : null}

            {loading && !data ? (
              <div className="dl-situation">
                <p style={{ margin: 0, color: "#3f4f68" }}>Loading your Daily Life progress…</p>
              </div>
            ) : !session ? (
              <section className="dl-situation" aria-labelledby="dl-empty-heading">
                <h2 id="dl-empty-heading">Ready for a realistic everyday session?</h2>
                <p className="dl-situation__intro">
                  Start a Daily Life session to receive a fresh situation and a varied set of 5–6 everyday tasks across shopping, bills,
                  bookings, emails, deliveries and online safety. Progress saves automatically so you can leave and come back any time.
                </p>
                <div style={{ marginTop: "18px" }}>
                  <button
                    type="button"
                    className="dl-btn dl-btn--primary"
                    onClick={() => void handleNewSession()}
                    disabled={busyAction !== null}
                  >
                    <FontAwesomeIcon icon={faPlay} aria-hidden="true" />
                    {busyAction === "new" ? "Creating your session…" : "Start a new session"}
                  </button>
                </div>
              </section>
            ) : (
              <>
                <section className="dl-situation" aria-labelledby="dl-situation-heading">
                  <div className="dl-situation__top">
                    <div>
                      <span className="dl-situation__badge">
                        {resumedNotice ? "Resumed session" : "Current session"} · Started {formatTimeShort(session.createdAt)}
                      </span>
                      <h2 id="dl-situation-heading">{session.headline}</h2>
                      <p className="dl-situation__intro">{session.intro}</p>
                    </div>
                    <div className="dl-progress-box" aria-live="polite">
                      <div className="dl-progress-box__numbers">
                        <strong>
                          {session.completedCount} / {session.taskCount}
                        </strong>
                        <span>{percent}% done</span>
                      </div>
                      <div className="dl-progress-track" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
                        <div className="dl-progress-fill" style={{ width: `${percent}%` }} />
                      </div>
                    </div>
                  </div>
                  <p className="dl-auto-note">
                    <span>
                      Open each website below to carry out the task. When you come back to this tab, completed tasks update automatically.
                    </span>
                    <span>Manual ticking is disabled — progress reflects real actions.</span>
                  </p>
                </section>

                {allComplete ? (
                  <section className="dl-all-done" role="status">
                    <div>
                      <h3>Everything on today’s list is complete</h3>
                      <p>
                        Well done — every task was verified automatically from your actions across Westford’s practice websites.
                        Ready for another day?
                      </p>
                    </div>
                    <button
                      type="button"
                      className="dl-btn dl-btn--primary"
                      onClick={() => void handleNewSession()}
                      disabled={busyAction !== null}
                    >
                      <FontAwesomeIcon icon={faPlus} aria-hidden="true" /> Start a new session
                    </button>
                  </section>
                ) : null}

                <ol className="dl-tasks" aria-label="Everyday tasks">
                  {session.tasks.map((task) => {
                    const isCompleted = task.status === "completed";
                    const isWaiting = task.status === "waiting";
                    const isAttention = task.status === "needs_attention";
                    return (
                      <li key={task.id} className={`dl-task dl-task--${task.status}`}>
                        <span className={`dl-task__icon dl-task__icon--${task.status}`} aria-hidden="true">
                          {isCompleted ? (
                            <FontAwesomeIcon icon={faCheck} />
                          ) : isAttention ? (
                            <FontAwesomeIcon icon={faCircleExclamation} />
                          ) : isWaiting ? (
                            <FontAwesomeIcon icon={faClock} />
                          ) : (
                            task.position
                          )}
                        </span>

                        <div>
                          <div className="dl-task__meta">
                            <span className={`dl-chip dl-chip--status-${task.status}`}>{STATUS_LABEL[task.status]}</span>
                            <span className="dl-chip dl-chip--category">{DAILY_LIFE_CATEGORY_LABELS[task.category]}</span>
                            <span className="dl-chip dl-chip--site">{task.siteName}</span>
                          </div>
                          <h3>{task.title}</h3>
                          <p className="dl-task__desc">{task.description}</p>
                          {!isCompleted && !isWaiting ? <TaskGuide guidance={task.guidance} /> : null}
                          {task.statusNote ? (
                            <p className={`dl-task__note dl-task__note--${task.status}`}>
                              {task.statusNote}
                              {isCompleted && task.completedAt ? ` · Verified ${formatTimeShort(task.completedAt)}` : ""}
                            </p>
                          ) : null}
                        </div>

                        <div className="dl-task__action">
                          {isWaiting ? (
                            <span className="dl-btn dl-btn--secondary" aria-disabled="true" style={{ opacity: 0.65, cursor: "default" }}>
                              Finish earlier task first
                            </span>
                          ) : (
                            <Link
                              href={task.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`dl-btn ${isCompleted ? "dl-btn--secondary" : "dl-btn--primary"}`}
                            >
                              {isCompleted ? `View ${task.siteName}` : `Open ${task.siteName}`}
                              <FontAwesomeIcon icon={faArrowUpRightFromSquare} aria-hidden="true" style={{ fontSize: "0.82em" }} />
                            </Link>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>

                <section className="dl-shortcuts" aria-label="Quick access to Westford websites">
                  <h3>All Westford practice websites</h3>
                  <div className="dl-shortcuts__links">
                    {QUICK_SITES.map((site) => (
                      <Link
                        key={site.href}
                        href={site.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="dl-shortcut"
                      >
                        {site.label}
                      </Link>
                    ))}
                  </div>
                </section>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
