"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useLearner } from "../lib/learner-session";
import { askSteps, looksLikeSecret } from "./respond";
import StepsMascot from "./StepsMascot";
import { dismissHello, GAMES_EVENT, readHelloDismissed, readHidden, readPractisedIds, writeHidden } from "./storage";
import { copy, prompts, ui } from "./text";
import type { StepsLink, StepsStep } from "./types";
import "./steps.css";

type ChatMessage = {
  id: string;
  role: "user" | "steps";
  text: string;
  steps: StepsStep[];
  links: StepsLink[];
  suggestions: string[];
};

function welcomeMessage(): ChatMessage {
  return {
    id: "welcome",
    role: "steps",
    text: copy(ui.welcome, "en"),
    steps: [],
    links: [],
    suggestions: [prompts.website, prompts.start, prompts.scenario].map((item) => copy(item, "en")),
  };
}

export default function StepsCompanion() {
  const pathname = usePathname() || "/";
  const learner = useLearner();
  const panelId = useId();
  const titleId = useId();
  const inputId = useId();
  const dockRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);
  const idRef = useRef(0);

  const [ready, setReady] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [bubble, setBubble] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [practisedIds, setPractisedIds] = useState<string[]>([]);

  useEffect(() => {
    setHidden(readHidden());
    setBubble(!readHelloDismissed());
    setPractisedIds(readPractisedIds());
    setReady(true);
    const onSave = () => setPractisedIds(readPractisedIds());
    window.addEventListener(GAMES_EVENT, onSave);
    return () => window.removeEventListener(GAMES_EVENT, onSave);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Node && dockRef.current && !dockRef.current.contains(target)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  useEffect(() => {
    if (!ready) return;
    if (open) inputRef.current?.focus();
    else if (wasOpen.current) launcherRef.current?.focus();
    wasOpen.current = open;
  }, [open, ready]);

  useEffect(() => {
    const log = logRef.current;
    if (!log || !open) return;
    const frame = requestAnimationFrame(() => {
      const last = log.lastElementChild;
      if (!(last instanceof HTMLElement)) return;
      const top = last.getBoundingClientRect().top - log.getBoundingClientRect().top;
      log.scrollTop += top - 8;
    });
    return () => cancelAnimationFrame(frame);
  }, [messages, pending, open]);

  if (!ready) return null;

  const nextId = () => {
    idRef.current += 1;
    return `steps-msg-${idRef.current}`;
  };

  const openChat = () => {
    setBubble(false);
    dismissHello();
    setMessages((current) => (current.length === 0 ? [welcomeMessage()] : current));
    setOpen(true);
  };

  const hide = () => {
    setOpen(false);
    setBubble(false);
    setHidden(true);
    writeHidden(true);
    dismissHello();
  };

  const show = () => {
    setHidden(false);
    writeHidden(false);
  };

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || pending) return;
    setDraft("");
    setBubble(false);
    dismissHello();
    const shown = looksLikeSecret(trimmed) ? copy(ui.hiddenSecret, "en") : trimmed;
    const userId = nextId();
    setMessages((current) => {
      const base = current.length === 0 ? [welcomeMessage()] : current;
      return [...base, { id: userId, role: "user", text: shown, steps: [], links: [], suggestions: [] }];
    });
    setPending(true);
    try {
      const reply = await askSteps(trimmed, {
        language: "en",
        pathname,
        username: learner ?? null,
        practisedIds,
      });
      setMessages((current) => [
        ...current,
        {
          id: nextId(),
          role: "steps",
          text: reply.text,
          steps: reply.steps,
          links: reply.links,
          suggestions: reply.suggestions,
        },
      ]);
    } finally {
      setPending(false);
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void send(draft);
  };

  if (hidden) {
    return (
      <div className="steps-dock">
        <button type="button" className="steps-restore" onClick={show}>
          {copy(ui.showLabel, "en")}
        </button>
      </div>
    );
  }

  const latestSteps = [...messages].reverse().find((message) => message.role === "steps");
  const asked = messages.some((message) => message.role === "user");
  const suggestions = pending || asked ? [] : (latestSteps?.suggestions ?? []);

  return (
    <div className="steps-dock" ref={dockRef}>
      {open && (
        <div
          className="steps-panel"
          id={panelId}
          role="dialog"
          aria-labelledby={titleId}
          aria-modal="false"
        >
          <div className="steps-panel__head">
            <h2 className="steps-panel__title" id={titleId}>
              <StepsMascot />
              <span>
                {copy(ui.title, "en")}
                <small>{copy(ui.role, "en")}</small>
              </span>
            </h2>
            <div className="steps-panel__actions">
              <button type="button" className="steps-head-btn" onClick={() => setOpen(false)}>
                {copy(ui.closeLabel, "en")}
              </button>
              <button type="button" className="steps-head-btn" onClick={hide}>
                {copy(ui.hideLabel, "en")}
              </button>
            </div>
          </div>

          <div className="steps-log" ref={logRef}>
            {messages.map((message) => (
              <div key={message.id} className={`steps-msg steps-msg--${message.role}`}>
                <span className="steps-msg__who">{message.role === "user" ? copy(ui.you, "en") : copy(ui.stepsSaid, "en")}</span>
                <p>{message.text}</p>
                {message.steps.length > 0 && (
                  <ol className="steps-plan">
                    {message.steps.map((step) => (
                      <li key={step.href}>
                        <Link className="steps-link" href={step.href} onClick={() => setOpen(false)}>
                          {step.title}
                        </Link>
                        <p>{step.note}</p>
                      </li>
                    ))}
                  </ol>
                )}
                {message.links.length > 0 && (
                  <div className="steps-links">
                    {message.links.map((link) => (
                      <Link key={link.href} className="steps-link" href={link.href} onClick={() => setOpen(false)}>
                        {link.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {pending && (
              <div className="steps-msg steps-msg--steps" aria-hidden="true">
                <span className="steps-msg__who">{copy(ui.stepsSaid, "en")}</span>
                <p>…</p>
              </div>
            )}
          </div>

          {suggestions.length > 0 && (
            <div className="steps-suggestions">
              {suggestions.map((suggestion) => (
                <button key={suggestion} type="button" onClick={() => void send(suggestion)}>
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          <p className="steps-note">{copy(ui.privacyNote, "en")}</p>
          <form className="steps-form" onSubmit={onSubmit}>
            <label className="steps-sr" htmlFor={inputId}>
              {copy(ui.placeholder, "en")}
            </label>
            <input
              id={inputId}
              ref={inputRef}
              value={draft}
              maxLength={500}
              autoComplete="off"
              enterKeyHint="send"
              placeholder={copy(ui.placeholder, "en")}
              onChange={(event) => setDraft(event.target.value)}
            />
            <button type="submit" disabled={pending || draft.trim().length === 0}>
              {copy(ui.sendLabel, "en")}
            </button>
          </form>
        </div>
      )}

      {bubble && !open && (
        <div className="steps-bubble">
          <button type="button" className="steps-bubble__open" onClick={openChat}>
            {copy(ui.bubble, "en")}
          </button>
          <button
            type="button"
            className="steps-bubble__dismiss"
            aria-label={copy(ui.dismissBubble, "en")}
            onClick={() => {
              setBubble(false);
              dismissHello();
            }}
          >
            ×
          </button>
        </div>
      )}

      <button
        type="button"
        className="steps-launcher"
        ref={launcherRef}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => (open ? setOpen(false) : openChat())}
      >
        <StepsMascot waving={!open || bubble} />
        <span className="steps-sr">{copy(open ? ui.closeLabel : ui.openLabel, "en")}</span>
      </button>
      <div className="steps-sr" aria-live="polite">
        {latestSteps?.text ?? ""}
      </div>
    </div>
  );
}
