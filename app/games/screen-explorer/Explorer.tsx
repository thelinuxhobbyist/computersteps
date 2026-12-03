"use client";

import { useEffect, useRef, useState } from "react";
import GameFrame from "../GameFrame";
import { noteActivity } from "../progress";
import SetBreak from "../SetBreak";
import { useGamesSave } from "../useGamesSave";

const ICONS = [
  { id: "letters", title: "Letters", body: "Monday. The form is on the desk." },
  { id: "photos", title: "Photos", body: "Harbour, last spring." },
  { id: "bin", title: "Bin", body: "Nothing in here." },
  { id: "settings", title: "Settings", body: "Letter size is at the top of this page." },
] as const;

type IconId = (typeof ICONS)[number]["id"];
type Task =
  | { kind: "once"; icon: IconId }
  | { kind: "twice"; icon: IconId }
  | { kind: "close"; icon: IconId }
  | { kind: "move"; icon: IconId };

type DeskWindow = { id: IconId; title: string; x: number; y: number };

function iconName(id: IconId) {
  return ICONS.find((icon) => icon.id === id)?.title ?? "";
}

function onceEach(): Task[] {
  return ICONS.map((icon) => ({ kind: "once", icon: icon.id }));
}

function openAndClose(id: IconId): Task[] {
  return [
    { kind: "twice", icon: id },
    { kind: "close", icon: id },
  ];
}

function openMoveClose(id: IconId): Task[] {
  return [
    { kind: "twice", icon: id },
    { kind: "move", icon: id },
    { kind: "close", icon: id },
  ];
}

const SETS: readonly { title: string; intro: string; tasks: Task[] }[] = [
  {
    title: "Click once",
    intro: "Click each icon once. The same icons come back.",
    tasks: [...onceEach(), ...onceEach(), ...onceEach()],
  },
  {
    title: "Click twice",
    intro: "Click an icon twice to open it, then click the cross. The same icons come back.",
    tasks: [...ICONS, ...ICONS, ...ICONS].flatMap((icon) => openAndClose(icon.id)),
  },
  {
    title: "Move the window",
    intro: "Click twice to open it, drag the title bar, then click the cross.",
    tasks: (["photos", "letters", "bin", "settings", "photos", "letters"] as const).flatMap((id) => openMoveClose(id)),
  },
];

function promptFor(task: Task, wrong: boolean): string {
  const name = iconName(task.icon);
  if (task.kind === "once") return wrong ? `Not that icon. Click ${name} once.` : `Click ${name} once.`;
  if (task.kind === "twice") return wrong ? `Not that icon. Click ${name} twice.` : `Click ${name} twice.`;
  if (task.kind === "close") return "Click the cross.";
  return "Drag the title bar.";
}

export default function Explorer() {
  const { save, update } = useGamesSave();
  const [setIndex, setSetIndex] = useState(0);
  const [taskIndex, setTaskIndex] = useState(0);
  const [selected, setSelected] = useState<IconId | null>(null);
  const [windows, setWindows] = useState<DeskWindow[]>([]);
  const [wrong, setWrong] = useState(false);
  const [paused, setPaused] = useState(false);
  const taps = useRef(0);
  const lock = useRef(false);
  const again = useRef<HTMLButtonElement>(null);
  const set = SETS[setIndex] ?? SETS[0];
  const next = SETS[setIndex + 1];
  const task = set.tasks[taskIndex] ?? set.tasks[0];
  const guide = task
    ? taskIndex === 0 && !wrong
      ? `${set.intro} ${promptFor(task, false)}`
      : promptFor(task, wrong)
    : "";

  useEffect(() => {
    if (paused) again.current?.focus();
  }, [paused, setIndex]);

  useEffect(() => {
    lock.current = false;
    taps.current = 0;
  }, [setIndex, taskIndex]);

  const changeSettings = (patch: Partial<Pick<NonNullable<typeof save>, "soundOn" | "textScale" | "contrast" | "racePace">>) => {
    update((current) => ({ ...current, ...patch }));
  };

  const finish = () => {
    if (lock.current || !task) return;
    lock.current = true;
    taps.current = 0;
    setWrong(false);
    if (taskIndex + 1 >= set.tasks.length) {
      setPaused(true);
      try {
        noteActivity(update, "screen-explorer", setIndex + 1, set.tasks.length);
      } catch {
        // The next step still appears if progress cannot be saved.
      }
      return;
    }
    setTaskIndex((current) => current + 1);
  };

  const openWindow = (id: IconId) => {
    const icon = ICONS.find((item) => item.id === id);
    if (!icon) return;
    setWindows([{ id, title: icon.title, x: 128, y: 28 }]);
  };

  const pressIcon = (id: IconId) => {
    if (paused || !task || lock.current) return;
    if (task.kind !== "once" && task.kind !== "twice") return;
    if (task.icon !== id) {
      taps.current = 0;
      setWrong(true);
      return;
    }
    setSelected(id);
    setWrong(false);
    if (task.kind === "once") {
      finish();
      return;
    }
    taps.current += 1;
    if (taps.current >= 2) {
      openWindow(id);
      finish();
    }
  };

  const closeIcon = (id: IconId) => {
    if (!task || task.kind !== "close" || task.icon !== id) return;
    setWindows([]);
    finish();
  };

  const placeIcon = (id: IconId, x: number, y: number) => {
    setWindows((list) => list.map((item) => (item.id === id ? { ...item, x, y } : item)));
  };

  const movedIcon = (id: IconId) => {
    if (!task || task.kind !== "move" || task.icon !== id) return;
    finish();
  };

  const continueSet = () => {
    lock.current = false;
    taps.current = 0;
    setWrong(false);
    setSelected(null);
    setWindows([]);
    setTaskIndex(0);
    setPaused(false);
    if (next) setSetIndex((value) => value + 1);
    else setSetIndex(0);
  };

  return (
    <GameFrame title="Screen Explorer" shellClass="desk-shell" save={save} onChange={changeSettings}>
      {paused ? (
        <SetBreak
          buttonRef={again}
          title={`${set.title} is done`}
          body={
            next
              ? `${next.title} is next. ${next.intro}`
              : "You can go through the desktop again, or go back to the other games."
          }
          primary={next ? `Continue to ${next.title}` : "Play again"}
          onPrimary={continueSet}
        />
      ) : (
        <section className="scene" aria-label="Desktop">
          <p className="scene-status">{set.title}</p>
          <h1 className="scene-title">Find your way</h1>
          <p className="scene-live" aria-live="polite">
            {guide}
          </p>
          <div className="monitor">
            <div className="desk-top">
              {ICONS.map((icon) => (
                <button
                  key={icon.id}
                  type="button"
                  className={`desk-icon ${selected === icon.id ? "is-selected" : ""}`}
                  aria-pressed={selected === icon.id}
                  onClick={() => pressIcon(icon.id)}
                >
                  <IconGlyph id={icon.id} />
                  <span>{icon.title}</span>
                </button>
              ))}
              {windows.map((win, index) => (
                <Window
                  key={win.id}
                  win={win}
                  layer={index + 1}
                  onClose={closeIcon}
                  onPlace={placeIcon}
                  onMoved={movedIcon}
                />
              ))}
            </div>
            <div className="desk-bar">
              <span>Computer</span>
              {windows.map((win) => (
                <span key={win.id}>{win.title}</span>
              ))}
            </div>
          </div>
        </section>
      )}
    </GameFrame>
  );
}

function Window({
  win,
  layer,
  onClose,
  onPlace,
  onMoved,
}: {
  win: DeskWindow;
  layer: number;
  onClose: (id: IconId) => void;
  onPlace: (id: IconId, x: number, y: number) => void;
  onMoved: (id: IconId) => void;
}) {
  const start = useRef({ x: 0, y: 0, ox: 0, oy: 0, moved: false });
  const body = ICONS.find((icon) => icon.id === win.id)?.body ?? "";

  const shift = (x: number, y: number) => {
    onPlace(win.id, Math.min(280, Math.max(8, x)), Math.min(168, Math.max(8, y)));
  };

  return (
    <article className="desk-window" style={{ left: win.x, top: win.y, zIndex: layer }}>
      <div
        className="desk-title"
        tabIndex={0}
        aria-label={`${win.title} window`}
        onPointerDown={(event) => {
          if ((event.target as HTMLElement).closest("button")) return;
          start.current = { x: event.clientX, y: event.clientY, ox: win.x, oy: win.y, moved: false };
          try {
            event.currentTarget.setPointerCapture(event.pointerId);
          } catch {
            // The window still follows the pointer when capture is unavailable.
          }
        }}
        onPointerMove={(event) => {
          if (start.current.x === 0 && start.current.ox === 0 && !start.current.moved) return;
          if (Math.hypot(event.clientX - start.current.x, event.clientY - start.current.y) > 24) start.current.moved = true;
          shift(start.current.ox + event.clientX - start.current.x, start.current.oy + event.clientY - start.current.y);
        }}
        onPointerUp={() => {
          if (start.current.moved) onMoved(win.id);
        }}
        onKeyDown={(event) => {
          const nudge = 28;
          if (event.key === "ArrowRight") shift(win.x + nudge, win.y);
          else if (event.key === "ArrowLeft") shift(win.x - nudge, win.y);
          else if (event.key === "ArrowDown") shift(win.x, win.y + nudge);
          else if (event.key === "ArrowUp") shift(win.x, win.y - nudge);
          else return;
          event.preventDefault();
          onMoved(win.id);
        }}
      >
        <span>{win.title}</span>
        <button
          type="button"
          aria-label={`Close ${win.title}`}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={() => onClose(win.id)}
        >
          ×
        </button>
      </div>
      <p>{body}</p>
    </article>
  );
}

function IconGlyph({ id }: { id: IconId }) {
  if (id === "photos") {
    return (
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <rect x="6" y="10" width="36" height="28" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M8 32 L18 20 L26 28 L32 22 L40 32" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  }
  if (id === "bin") {
    return (
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path d="M16 16 H32 L30 38 H18 Z" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M14 16 H34 M20 12 H28" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  }
  if (id === "settings") {
    return (
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="6" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M24 8 V14 M24 34 V40 M8 24 H14 M34 24 H40 M12 12 L16 16 M32 32 L36 36 M36 12 L32 16 M16 32 L12 36" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="6" y="14" width="36" height="24" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M8 16 L24 28 L40 16" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}
