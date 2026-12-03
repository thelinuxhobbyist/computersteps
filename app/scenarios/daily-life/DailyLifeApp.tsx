"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRotateLeft,
  faArrowUpRightFromSquare,
  faCheck,
  faChevronDown,
  faCircleExclamation,
  faClock,
  faPlay,
  faPlus,
  faRotate,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import { ScenarioSignIn } from "../../components/ScenarioSignIn";
import { clearLearner, useLearner } from "../../lib/learner-session";
import { DATA_CHANGED_EVENT } from "../practice-bank/bank-api";
import {
  type DailyLifeTaskStatus,
  type DailyLifeTaskView,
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
  completed: "Done",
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

function ProgressRing({ percent, done, total }: { percent: number; done: number; total: number }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  return (
    <div
      className="dl-ring"
      role="progressbar"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`${done} of ${total} tasks done`}
    >
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle className="dl-ring__track" cx="50" cy="50" r={radius} />
        <circle
          className="dl-ring__fill"
          cx="50"
          cy="50"
          r={radius}
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - percent / 100)}
        />
      </svg>
      <div className="dl-ring__text">
        <strong>
          {done}/{total}
        </strong>
        <span>done</span>
      </div>
    </div>
  );
}

function StepNode({ task }: { task: DailyLifeTaskView }) {
  return (
    <span className={`dl-step__node dl-step__node--${task.status}`} aria-hidden="true">
      {task.status === "completed" ? (
        <FontAwesomeIcon icon={faCheck} />
      ) : task.status === "needs_attention" ? (
        <FontAwesomeIcon icon={faCircleExclamation} />
      ) : task.status === "waiting" ? (
        <FontAwesomeIcon icon={faClock} />
      ) : (
        task.position
      )}
    </span>
  );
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
  // undefined = open the next task automatically. A number = the task the learner chose. 0 = everything closed.
  const [chosenTask, setChosenTask] = useState<number | undefined>(undefined);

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
      setChosenTask(undefined);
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
      setChosenTask(undefined);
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
  const nextTask = session?.tasks.find((task) => task.status === "needs_attention" || task.status === "pending") ?? null;
  const openId = chosenTask === undefined ? nextTask?.id ?? 0 : chosenTask;
  const busy = busyAction !== null || loading;

  const startNewFromBrief = () => {
    if (!session || allComplete || session.completedCount === 0) void handleNewSession();
    else setConfirmMode("new");
  };

  return (
    <div className="dl-page">
      <header className="dl-hero">
        <div className="dl-wrap dl-hero__inner">
          <div>
            <h1>Daily Life</h1>
            <p className="dl-hero__lead">A realistic set of everyday jobs across the Westford websites. Tasks tick off by themselves when you really do them.</p>
          </div>
          {username ? (
            <div className="dl-hero__user">
              <span className="dl-account-pill">
                <FontAwesomeIcon icon={faUser} aria-hidden="true" /> {data?.username ?? username}
              </span>
              {data ? (
                <span className="dl-hero__count">
                  {data.completedSessionsCount === 1 ? "1 session completed" : `${data.completedSessionsCount} sessions completed`}
                </span>
              ) : null}
              <button type="button" className="dl-link-btn" onClick={() => clearLearner()}>
                Switch username
              </button>
            </div>
          ) : null}
        </div>
      </header>

      <div className="dl-wrap dl-content">
        {!username ? (
          <section className="dl-signin-box" aria-label="Sign in to Daily Life">
            <h2>Use your Computer Steps username</h2>
            <p>
              Daily Life shares the same username as Westford Bank, Westford Foods, Westford Mail and all other Computer Steps scenarios.
              Sign in or create a username below to resume or begin your session.
            </p>
            <ScenarioSignIn />
          </section>
        ) : (
          <>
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
              <p className="dl-loading">Loading your Daily Life progress…</p>
            ) : !session ? (
              <section className="dl-empty" aria-labelledby="dl-empty-heading">
                <div>
                  <h2 id="dl-empty-heading">Ready for a realistic everyday session?</h2>
                  <p>
                    You will get a fresh situation and 5–6 varied tasks across shopping, bills, bookings, emails, deliveries and online
                    safety. Progress saves automatically, so you can leave and come back any time.
                  </p>
                  <button type="button" className="dl-btn dl-btn--primary" onClick={() => void handleNewSession()} disabled={busyAction !== null}>
                    <FontAwesomeIcon icon={faPlay} aria-hidden="true" />
                    {busyAction === "new" ? "Creating your session…" : "Start a new session"}
                  </button>
                </div>
                <ol className="dl-empty__how">
                  <li>
                    <strong>Do the real thing</strong>
                    Open a website and carry out the task. Opening a page never counts.
                  </li>
                  <li>
                    <strong>It ticks itself</strong>
                    Payments, bookings and messages are spotted automatically.
                  </li>
                  <li>
                    <strong>Pick up later</strong>
                    Your session is saved when you leave.
                  </li>
                </ol>
              </section>
            ) : (
              <div className="dl-board">
                <aside className="dl-side" aria-label="Session">
                  <section className="dl-brief" aria-labelledby="dl-situation-heading">
                    <span className="dl-brief__badge">
                      {resumedNotice ? "Resumed session" : "Current session"} · {formatTimeShort(session.createdAt)}
                    </span>
                    <h2 id="dl-situation-heading">{session.headline}</h2>
                    <p>{session.intro}</p>
                    <div className="dl-brief__progress" aria-live="polite">
                      <ProgressRing percent={percent} done={session.completedCount} total={session.taskCount} />
                      <p>
                        {allComplete
                          ? "Everything is done."
                          : nextTask
                            ? `Next: ${nextTask.title}`
                            : "Finish the earlier task to unlock the next."}
                      </p>
                    </div>
                    <div className="dl-brief__actions">
                      <button type="button" className="dl-btn dl-btn--light" onClick={() => void load(true)} disabled={syncing || busy}>
                        <FontAwesomeIcon icon={faRotate} spin={syncing} aria-hidden="true" />
                        {syncing ? "Checking…" : "Check progress"}
                      </button>
                      <button type="button" className="dl-btn dl-btn--gold" onClick={startNewFromBrief} disabled={busy}>
                        <FontAwesomeIcon icon={faPlus} aria-hidden="true" />
                        {busyAction === "new" ? "Starting…" : "New session"}
                      </button>
                    </div>
                    <button type="button" className="dl-brief__reset" onClick={() => setConfirmMode("reset")} disabled={busy}>
                      <FontAwesomeIcon icon={faArrowRotateLeft} aria-hidden="true" />
                      {busyAction === "reset" ? "Resetting…" : "Reset session"}
                    </button>
                  </section>

                  <details className="dl-fold">
                    <summary>All Westford websites</summary>
                    <div className="dl-shortcuts__links">
                      {QUICK_SITES.map((site) => (
                        <Link key={site.href} href={site.href} target="_blank" rel="noopener noreferrer" className="dl-shortcut">
                          {site.label}
                        </Link>
                      ))}
                    </div>
                  </details>
                </aside>

                <section className="dl-list" aria-labelledby="dl-list-heading">
                  <div className="dl-list__head">
                    <h2 id="dl-list-heading">Your list</h2>
                    <p>Open a site, do the task, then come back. It ticks itself.</p>
                  </div>

                  {allComplete ? (
                    <div className="dl-all-done" role="status">
                      <div>
                        <h3>Everything on today’s list is complete</h3>
                        <p>Well done. Every task was checked automatically from what you did on the Westford websites.</p>
                      </div>
                      <button type="button" className="dl-btn dl-btn--primary" onClick={() => void handleNewSession()} disabled={busyAction !== null}>
                        <FontAwesomeIcon icon={faPlus} aria-hidden="true" /> New session
                      </button>
                    </div>
                  ) : null}

                  <ol className="dl-steps">
                    {session.tasks.map((task) => {
                      const isOpen = openId === task.id;
                      const isDone = task.status === "completed";
                      const isWaiting = task.status === "waiting";
                      const panelId = `dl-step-${task.id}`;
                      return (
                        <li key={task.id} className={`dl-step dl-step--${task.status}${isOpen ? " is-open" : ""}`}>
                          <StepNode task={task} />
                          <div className="dl-step__main">
                            <button
                              type="button"
                              className="dl-step__head"
                              aria-expanded={isOpen}
                              aria-controls={panelId}
                              onClick={() => setChosenTask(isOpen ? 0 : task.id)}
                            >
                              <span className="dl-step__heading">
                                <span className="dl-step__title">{task.title}</span>
                                <span className="dl-step__sub">
                                  {task.siteName}
                                  {task.id === nextTask?.id && !isOpen ? " · Up next" : ""}
                                </span>
                              </span>
                              <span className={`dl-chip dl-chip--${task.status}`}>{STATUS_LABEL[task.status]}</span>
                              <FontAwesomeIcon icon={faChevronDown} className="dl-step__chevron" aria-hidden="true" />
                            </button>

                            {isOpen ? (
                              <div className="dl-step__body" id={panelId}>
                                <p className="dl-step__desc">{task.description}</p>
                                {task.statusNote ? (
                                  <p className={`dl-task__note dl-task__note--${task.status}`}>
                                    {task.statusNote}
                                    {isDone && task.completedAt ? ` · Verified ${formatTimeShort(task.completedAt)}` : ""}
                                  </p>
                                ) : null}
                                {!isDone && !isWaiting ? <TaskGuide guidance={task.guidance} /> : null}
                                <div className="dl-step__action">
                                  {isWaiting ? (
                                    <span className="dl-step__locked">Finish the earlier task first</span>
                                  ) : (
                                    <Link
                                      href={task.href}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className={`dl-btn ${isDone ? "dl-btn--secondary" : "dl-btn--primary"}`}
                                    >
                                      {isDone ? `View ${task.siteName}` : `Open ${task.siteName}`}
                                      <FontAwesomeIcon icon={faArrowUpRightFromSquare} aria-hidden="true" style={{ fontSize: "0.82em" }} />
                                    </Link>
                                  )}
                                </div>
                              </div>
                            ) : null}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </section>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
