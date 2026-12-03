"use client";

import { useRef, useState, type CSSProperties } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFileArrowUp, faStar } from "@fortawesome/free-solid-svg-icons";
import EmailClient from "./EmailClient";
import { uploadFileToWorker } from "../lib/upload";
import { isAnswerCorrect, isFileSafeForUpload } from "../lesson-utils";
import type { LessonStep } from "../lessons/types";

const BALLOON_COLORS: Record<string, string> = {
  red: "#e53e3e",
  blue: "#3182ce",
  yellow: "#ecc94b",
  green: "#38a169",
  purple: "#805ad5",
  pink: "#ed64a6",
};

const BALLOON_COLOR_NAMES = Object.keys(BALLOON_COLORS);

const SKY_SLOTS: { left: string; top: string; scale: number; delay: string }[] = [
  { left: "2%", top: "4%", scale: 0.84, delay: "0s" },
  { left: "14%", top: "20%", scale: 1, delay: "0.45s" },
  { left: "26%", top: "3%", scale: 0.74, delay: "1.15s" },
  { left: "38%", top: "16%", scale: 0.92, delay: "0.2s" },
  { left: "50%", top: "1%", scale: 0.78, delay: "1.55s" },
  { left: "62%", top: "14%", scale: 0.98, delay: "0.75s" },
  { left: "74%", top: "5%", scale: 0.7, delay: "1.35s" },
  { left: "86%", top: "18%", scale: 0.88, delay: "0.5s" },
  { left: "7%", top: "44%", scale: 0.86, delay: "1.7s" },
  { left: "20%", top: "38%", scale: 0.72, delay: "0.25s" },
  { left: "34%", top: "48%", scale: 1.02, delay: "1.05s" },
  { left: "48%", top: "40%", scale: 0.8, delay: "0.6s" },
  { left: "62%", top: "46%", scale: 0.9, delay: "1.45s" },
  { left: "76%", top: "36%", scale: 0.76, delay: "0.9s" },
  { left: "28%", top: "64%", scale: 0.84, delay: "0.15s" },
  { left: "56%", top: "62%", scale: 0.73, delay: "1.25s" },
];

function skyBalloons(stepId: string, target: string) {
  const offset = [...stepId].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const others = BALLOON_COLOR_NAMES.filter((color) => color !== target);
  const palette = others.length > 0 ? others : BALLOON_COLOR_NAMES;
  const targetSlots = new Set(
    Array.from({ length: 5 }, (_, index) => (offset + index * 3) % SKY_SLOTS.length),
  );

  return SKY_SLOTS.map((slot, index) => ({
    ...slot,
    id: `${stepId}-${index}`,
    color: targetSlots.has(index) ? target : palette[(index + offset) % palette.length],
  }));
}

function BalloonSky({
  stepId,
  targetColor,
  stepComplete,
  onSuccess,
  onError,
}: {
  stepId: string;
  targetColor: string;
  stepComplete: boolean;
  onSuccess: () => void;
  onError: () => void;
}) {
  const [poppedIds, setPoppedIds] = useState<string[]>([]);
  const [shakingId, setShakingId] = useState<string | null>(null);
  const balloons = skyBalloons(stepId, targetColor);
  const targetIds = balloons.filter((balloon) => balloon.color === targetColor).map((balloon) => balloon.id);

  return (
    <div className="task-panel play-sky" role="group" aria-label="Balloons">
      <span className="play-sky__sun" aria-hidden="true" />
      <span className="play-sky__cloud play-sky__cloud--a" aria-hidden="true" />
      <span className="play-sky__cloud play-sky__cloud--b" aria-hidden="true" />
      <span className="play-sky__cloud play-sky__cloud--c" aria-hidden="true" />
      <span className="play-sky__ground" aria-hidden="true" />
      {balloons.map((balloon) => {
        const popped = poppedIds.includes(balloon.id);
        const balloonColor = BALLOON_COLORS[balloon.color] ?? BALLOON_COLORS.red;
        return (
          <button
            key={balloon.id}
            type="button"
            aria-label={`${balloon.color} balloon`}
            onClick={() => {
              if (stepComplete || popped) return;
              if (balloon.color === targetColor) {
                const next = [...poppedIds, balloon.id];
                setPoppedIds(next);
                if (targetIds.every((id) => next.includes(id))) onSuccess();
                return;
              }
              setShakingId(balloon.id);
              onError();
            }}
            onAnimationEnd={() => {
              if (shakingId === balloon.id) setShakingId(null);
            }}
            className={`play-balloon ${popped ? "is-popped is-success" : ""} ${shakingId === balloon.id ? "is-shake" : ""}`}
            style={{
              "--balloon-color": balloonColor,
              "--balloon-left": balloon.left,
              "--balloon-top": balloon.top,
              "--balloon-scale": balloon.scale,
              "--float-delay": balloon.delay,
              zIndex: Math.round(balloon.scale * 10),
            } as CSSProperties}
          >
            <span className="play-balloon__float">
              <span className="play-balloon__body" aria-hidden="true" />
              <span className="play-balloon__shine" aria-hidden="true" />
              <span className="play-balloon__string" aria-hidden="true" />
            </span>
            {popped ? <span className="play-balloon__pop" aria-hidden="true">Pop!</span> : null}
          </button>
        );
      })}
    </div>
  );
}

const GIFT_COLORS: Record<string, string> = {
  red: "#c53030",
  blue: "#2b6cb0",
  green: "#2f855a",
  yellow: "#b7791f",
  purple: "#6b46c1",
  pink: "#d53f8c",
};

const SNACK_EMOJI: Record<string, string> = {
  Apple: "🍎",
  Banana: "🍌",
  Orange: "🍊",
  Cake: "🎂",
  Cookie: "🍪",
  "Ice cream": "🍦",
  Dog: "🐶",
  Cat: "🐱",
  Rabbit: "🐰",
  Fish: "🐠",
  Flower: "🌸",
  Rose: "🌹",
  Sunflower: "🌻",
  Umbrella: "☂️",
  Boots: "🥾",
  Coat: "🧥",
};

type PlayDropKind = "box" | "basket" | "pot" | "parking" | "postbox" | "bin" | "shelf" | "hook" | "bed";

const PLAY_DROP_LABELS: Record<string, string> = {
  Basket: "Basket",
  Pot: "Flower pot",
  "Toy box": "Toy box",
  "Parking space": "Parking space",
  "Post box": "Post box",
  Bin: "Bin",
  Bookshelf: "Bookshelf",
  "Coat hook": "Coat hook",
  "Dog bed": "Dog bed",
};

function getPlayDropKind(dropLabel?: string): PlayDropKind {
  if (dropLabel === "Basket") return "basket";
  if (dropLabel === "Pot") return "pot";
  if (dropLabel === "Parking space") return "parking";
  if (dropLabel === "Post box") return "postbox";
  if (dropLabel === "Bin") return "bin";
  if (dropLabel === "Bookshelf") return "shelf";
  if (dropLabel === "Coat hook") return "hook";
  if (dropLabel === "Dog bed") return "bed";
  return "box";
}

function getPlayDropLabel(dropLabel?: string) {
  if (!dropLabel) return "Drop here";
  return PLAY_DROP_LABELS[dropLabel] ?? dropLabel;
}

function PlayDropTarget({ kind, label, ready }: { kind: PlayDropKind; label: string; ready: boolean }) {
  if (kind === "basket") {
    return (
      <div className={`play-drop play-drop--basket ${ready ? "is-ready" : ""}`}>
        <div className="play-drop__basket" aria-hidden="true">
          <div className="play-drop__basket-handle" />
          <div className="play-drop__basket-rim" />
          <div className="play-drop__basket-body">
            <span className="play-drop__basket-line" />
            <span className="play-drop__basket-line" />
            <span className="play-drop__basket-line" />
          </div>
        </div>
        <p className="play-drop__label">{label}</p>
      </div>
    );
  }

  if (kind === "pot") {
    return (
      <div className={`play-drop play-drop--pot ${ready ? "is-ready" : ""}`}>
        <div className="play-drop__pot" aria-hidden="true">
          <div className="play-drop__pot-soil" />
          <div className="play-drop__pot-rim" />
          <div className="play-drop__pot-body" />
        </div>
        <p className="play-drop__label">{label}</p>
      </div>
    );
  }

  if (kind === "parking") {
    return (
      <div className={`play-drop play-drop--parking ${ready ? "is-ready" : ""}`}>
        <div className="play-drop__parking" aria-hidden="true">
          <div className="play-drop__parking-bay">
            <span className="play-drop__parking-mark">P</span>
          </div>
        </div>
        <p className="play-drop__label">{label}</p>
      </div>
    );
  }

  if (kind === "postbox") {
    return (
      <div className={`play-drop play-drop--postbox ${ready ? "is-ready" : ""}`}>
        <div className="play-drop__postbox" aria-hidden="true">
          <div className="play-drop__postbox-slot" />
          <div className="play-drop__postbox-body" />
          <div className="play-drop__postbox-base" />
        </div>
        <p className="play-drop__label">{label}</p>
      </div>
    );
  }

  if (kind === "bin") {
    return (
      <div className={`play-drop play-drop--bin ${ready ? "is-ready" : ""}`}>
        <div className="play-drop__bin" aria-hidden="true">
          <div className="play-drop__bin-lid" />
          <div className="play-drop__bin-body" />
        </div>
        <p className="play-drop__label">{label}</p>
      </div>
    );
  }

  if (kind === "shelf") {
    return (
      <div className={`play-drop play-drop--shelf ${ready ? "is-ready" : ""}`}>
        <div className="play-drop__shelf" aria-hidden="true">
          <div className="play-drop__shelf-board" />
          <div className="play-drop__shelf-board" />
          <div className="play-drop__shelf-board" />
        </div>
        <p className="play-drop__label">{label}</p>
      </div>
    );
  }

  if (kind === "hook") {
    return (
      <div className={`play-drop play-drop--hook ${ready ? "is-ready" : ""}`}>
        <div className="play-drop__hook" aria-hidden="true">
          <div className="play-drop__hook-plate" />
          <div className="play-drop__hook-peg" />
        </div>
        <p className="play-drop__label">{label}</p>
      </div>
    );
  }

  if (kind === "bed") {
    return (
      <div className={`play-drop play-drop--bed ${ready ? "is-ready" : ""}`}>
        <div className="play-drop__bed" aria-hidden="true">
          <div className="play-drop__bed-cushion" />
          <div className="play-drop__bed-rim" />
        </div>
        <p className="play-drop__label">{label}</p>
      </div>
    );
  }

  return (
    <div className={`play-drop play-drop--box ${ready ? "is-ready" : ""}`}>
      <div className="play-drop__box-scene" aria-hidden="true">
        <div className="play-drop__box-flap play-drop__box-flap--back" />
        <div className="play-drop__box-flap play-drop__box-flap--left" />
        <div className="play-drop__box-flap play-drop__box-flap--right" />
        <div className="play-drop__box-inner" />
        <div className="play-drop__box-panel play-drop__box-panel--front" />
        <div className="play-drop__box-panel play-drop__box-panel--side" />
        <div className="play-drop__box-panel play-drop__box-panel--bottom" />
      </div>
      <p className="play-drop__label">{label}</p>
    </div>
  );
}

type ExercisePanelProps = {
  step: LessonStep;
  stepComplete: boolean;
  onSuccess: () => void;
  onError: () => void;
};

function successLabel(label: string, stepComplete: boolean) {
  return stepComplete ? `✓ ${label}` : label;
}

export default function ExercisePanel({ step, stepComplete, onSuccess, onError }: ExercisePanelProps) {
  const [inputValue, setInputValue] = useState("");
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [visibleFiles, setVisibleFiles] = useState<string[]>(step.options ?? []);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [dropReady, setDropReady] = useState(false);
  const [browserOpen, setBrowserOpen] = useState(
    step.type === "openBrowser" || step.type === "browserAddress" || step.type === "searchInternet" || step.type === "clickLink" || step.type === "browserBack" || step.type === "browserForward",
  );
  const [browserAddress, setBrowserAddress] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchDone, setSearchDone] = useState(false);
  const [pageHistory] = useState<string[]>(step.type === "browserBack" || step.type === "browserForward" ? ["Home", "Search results", "Article page"] : ["Home"]);
  const [historyIndex, setHistoryIndex] = useState(step.type === "browserBack" ? 2 : step.type === "browserForward" ? 1 : 0);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [scrollReached, setScrollReached] = useState(false);
  const [playAnimating, setPlayAnimating] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(false);

  const succeed = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onSuccess();
  };

  const fail = () => {
    if (completedRef.current) return;
    onError();
  };

  const checkTyped = (value: string, expected?: string, type?: string) => {
    if (isAnswerCorrect(value, expected, type)) {
      succeed();
    } else {
      fail();
    }
  };

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el || scrollReached) return;
    const nearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 24;
    if (nearBottom) {
      setScrollReached(true);
      succeed();
    }
  };

  switch (step.type) {
    case "click":
      if (step.theme === "balloon") {
        return (
          <BalloonSky
            stepId={step.id}
            targetColor={step.themeColor ?? "red"}
            stepComplete={stepComplete}
            onSuccess={succeed}
            onError={fail}
          />
        );
      }

      if (step.theme === "star") {
        return (
          <div className="task-panel flex justify-center py-6 sm:py-8">
            <button
              type="button"
              onClick={succeed}
              className={`play-star ${stepComplete ? "is-success" : ""}`}
              aria-label={step.buttonLabel ?? "Star"}
            >
              <span className="play-star__icon" aria-hidden="true">
                <FontAwesomeIcon icon={faStar} />
              </span>
            </button>
          </div>
        );
      }

      return (
        <div className="task-panel flex justify-center py-6 sm:py-8">
          <button
            type="button"
            onClick={succeed}
            className={`task-button secondary px-6 py-4 text-xl sm:px-8 sm:py-5 sm:text-2xl ${stepComplete ? "is-success" : ""}`}
          >
            {successLabel(step.buttonLabel ?? "Click me", stepComplete)}
          </button>
        </div>
      );

    case "doubleClick":
      if (step.theme === "gift") {
        const giftColor = GIFT_COLORS[step.themeColor ?? "blue"] ?? GIFT_COLORS.blue;
        return (
          <div className="task-panel flex justify-center py-6 sm:py-8">
            <button
              type="button"
              aria-label={step.buttonLabel ?? "Present"}
              onDoubleClick={() => {
                setPlayAnimating(true);
                succeed();
              }}
              className={`play-gift ${playAnimating || stepComplete ? "is-open" : ""} ${stepComplete ? "is-success" : ""}`}
              style={{ "--gift-color": giftColor } as CSSProperties}
            >
              <span className="play-gift__lid" aria-hidden="true" />
              <span className="play-gift__box" aria-hidden="true" />
              <span className="play-gift__ribbon-v" aria-hidden="true" />
              <span className="play-gift__ribbon-h" aria-hidden="true" />
              <span className="play-gift__bow" aria-hidden="true">🎀</span>
              {playAnimating || stepComplete ? (
                <span className="play-gift__surprise" aria-hidden="true">🎉</span>
              ) : null}
            </button>
          </div>
        );
      }

      return (
        <div className="task-panel flex justify-center py-6 sm:py-8">
          <button
            type="button"
            onDoubleClick={succeed}
            className={`task-button px-6 py-4 text-xl sm:px-8 sm:py-5 sm:text-2xl ${stepComplete ? "is-success" : ""}`}
          >
            {successLabel(step.buttonLabel ?? "Click twice", stepComplete)}
          </button>
        </div>
      );

    case "selectFile":
      return (
        <div className="task-panel task-list">
          {(step.options ?? []).map((file) => (
            <button
              key={file}
              type="button"
              onClick={() => {
                setSelectedFile(file);
                if (file === step.expected) succeed();
                else fail();
              }}
              className={`task-option ${selectedFile === file ? "is-selected" : ""} ${stepComplete && file === step.expected ? "is-success" : ""}`}
            >
              {step.theme === "playground" ? `${SNACK_EMOJI[file] ?? "🍎"} ${file}` : `📄 ${file}`}
            </button>
          ))}
        </div>
      );

    case "deleteFile":
      return (
        <div className="task-panel task-list">
          {visibleFiles.map((file) => (
            <div key={file} className="file-row">
              <span className="text-base font-medium sm:text-lg">📄 {file}</span>
              <button
                type="button"
                onClick={() => {
                  if (file === step.expected) {
                    setVisibleFiles((current) => current.filter((item) => item !== file));
                    succeed();
                  } else {
                    fail();
                  }
                }}
                className="task-button warn px-3 py-2 text-sm sm:px-4"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      );

    case "openFolder":
      return (
        <div className="task-panel task-list">
          {(step.options ?? []).map((folder) => (
            <button
              key={folder}
              type="button"
              onClick={() => {
                if (folder === step.expected) succeed();
                else fail();
              }}
              className={`task-option ${stepComplete && folder === step.expected ? "is-success" : ""}`}
            >
              📁 {folder}
            </button>
          ))}
        </div>
      );

    case "dragDrop":
      if (step.theme === "playground") {
        const dropKind = getPlayDropKind(step.dropLabel);
        const dropLabelText = getPlayDropLabel(step.dropLabel);

        return (
          <div className="task-panel task-panel--play-drop">
            <div
              draggable
              onDragStart={() => setDraggedItem(step.dragItem ?? "Toy")}
              className="drag-item drag-item--play drag-item--toy"
            >
              <span className="drag-item__emoji" aria-hidden="true">{step.themeEmoji ?? "🧸"}</span>
              <span className="drag-item__name">{step.dragItem ?? "Toy"}</span>
            </div>
            <div
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                if (draggedItem === step.dragItem) {
                  setDropReady(true);
                  succeed();
                } else {
                  fail();
                }
              }}
              className={`drop-zone drop-zone--play-target ${dropReady ? "is-ready" : ""} ${stepComplete ? "is-success" : ""}`}
              aria-label={dropLabelText}
            >
              <PlayDropTarget kind={dropKind} label={dropLabelText} ready={dropReady || stepComplete} />
            </div>
          </div>
        );
      }

      return (
        <div className="task-panel grid gap-4 sm:grid-cols-2 sm:gap-5">
          <div
            draggable
            onDragStart={() => setDraggedItem(step.dragItem ?? "File")}
            className="drag-item"
          >
            📄 {step.dragItem ?? "File"}
          </div>
          <div
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              if (draggedItem === step.dragItem) {
                setDropReady(true);
                succeed();
              } else {
                fail();
              }
            }}
            className={`drop-zone ${dropReady ? "is-ready" : ""} ${stepComplete ? "is-success" : ""}`}
          >
            📁 {step.dropLabel ?? "Folder"}
          </div>
        </div>
      );

    case "scroll":
      return (
        <div className="task-panel">
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className={`scroll-practice ${step.theme === "treasure" ? "scroll-practice--treasure" : ""}`}
          >
            <p className="scroll-note">
              {step.theme === "treasure" ? "Keep scrolling to find the treasure…" : "Scroll down to continue…"}
            </p>
            {Array.from({ length: 8 }).map((_, index) => (
              <p key={index} className="scroll-filler">
                {step.theme === "treasure"
                  ? "Keep going — the gold star is further down."
                  : `Keep scrolling — you are looking for the ${step.scrollTarget} button.`}
              </p>
            ))}
            {step.theme === "treasure" ? (
              <button
                type="button"
                onClick={() => {
                  if (scrollReached) succeed();
                  else fail();
                }}
                className={`play-star play-star--scroll mt-4 ${stepComplete ? "is-success" : ""}`}
                aria-label={step.scrollTarget ?? "Gold star"}
              >
                <span className="play-star__icon" aria-hidden="true">
                  <FontAwesomeIcon icon={faStar} />
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (scrollReached) succeed();
                  else fail();
                }}
                className={`task-button secondary mt-4 ${stepComplete ? "is-success" : ""}`}
              >
                {successLabel(step.scrollTarget ?? "Continue", stepComplete)}
              </button>
            )}
          </div>
        </div>
      );

    case "typeText":
      return (
        <div className="task-panel space-y-4">
          <input
            value={inputValue}
            onChange={(event) => setInputValue(event.target.value)}
            placeholder={step.expected === "your-name" ? "Type your name" : "Type here"}
            className={`task-input ${stepComplete ? "is-success" : ""}`}
            autoComplete="off"
            spellCheck={false}
          />
          <button
            type="button"
            onClick={() =>
              checkTyped(
                inputValue,
                step.expected,
                step.expected === "your-name" ? "your-name" : undefined,
              )
            }
            className="task-button"
            disabled={stepComplete}
          >
            Check answer
          </button>
        </div>
      );

    case "deleteText":
      return (
        <div className="task-panel space-y-4">
          <input
            value={inputValue || step.target || "computer"}
            onChange={(event) => setInputValue(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Backspace") {
                const current = inputValue || step.target || "computer";
                setInputValue(current.slice(0, -1));
              }
            }}
            className={`task-input ${stepComplete ? "is-success" : ""}`}
            autoComplete="off"
            spellCheck={false}
          />
          <button
            type="button"
            onClick={() => checkTyped(inputValue || step.target || "computer", step.expected)}
            className="task-button"
            disabled={stepComplete}
          >
            Check answer
          </button>
        </div>
      );

    case "pressEnter":
      return (
        <div className="task-panel space-y-4">
          <input
            value={inputValue}
            onChange={(event) => setInputValue(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") checkTyped(inputValue, step.expected);
            }}
            placeholder="Type here and press Enter"
            className={`task-input ${stepComplete ? "is-success" : ""}`}
            autoComplete="off"
            spellCheck={false}
          />
          <p className="task-hint-inline">Press Enter on your keyboard when you have typed the answer.</p>
        </div>
      );

    case "openBrowser":
      return (
        <div className="task-panel flex justify-center py-6 sm:py-8">
          <button
            type="button"
            onClick={() => { setBrowserOpen(true); succeed(); }}
            className={`task-button px-6 py-4 text-xl sm:px-8 sm:py-5 sm:text-2xl ${stepComplete ? "is-success" : ""}`}
          >
            {successLabel("Open browser", stepComplete)}
          </button>
        </div>
      );

    case "browserAddress":
      return (
        <div className="task-panel space-y-4">
          <div className="browser-window">
            <div className="browser-bar">
              <span className="browser-dot" />
              <span className="browser-dot" />
              <span className="browser-dot" />
              <div className="browser-address">{browserOpen ? "Address bar" : "Browser closed"}</div>
            </div>
          </div>
          <input
            value={browserAddress}
            onChange={(event) => setBrowserAddress(event.target.value)}
            placeholder={`Type ${step.expected ?? "address"}`}
            className={`task-input ${stepComplete ? "is-success" : ""}`}
            autoComplete="off"
            spellCheck={false}
          />
          <button type="button" onClick={() => checkTyped(browserAddress, step.expected)} className="task-button" disabled={stepComplete}>
            Go to website
          </button>
        </div>
      );

    case "searchInternet":
      return (
        <div className="task-panel space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search the web"
              className="task-input flex-1"
              autoComplete="off"
              spellCheck={false}
            />
            <button
              type="button"
              onClick={() => {
                if (searchTerm.trim().toLowerCase() === (step.searchQuery ?? step.expected ?? "").toLowerCase()) {
                  setSearchDone(true);
                  succeed();
                } else {
                  fail();
                }
              }}
              className={`task-button warn sm:shrink-0 ${stepComplete ? "is-success" : ""}`}
            >
              {successLabel("Search", stepComplete)}
            </button>
          </div>
          {searchDone && (
            <p className="task-hint-inline">Search results are ready. Click Next step to continue.</p>
          )}
        </div>
      );

    case "clickLink":
      return (
        <div className="task-panel task-list">
          {(step.linkLabel ? [step.linkLabel, "Other result", "More results"] : ["Result"]).map((label) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                if (label === step.linkLabel) succeed();
                else fail();
              }}
              className={`task-option ${stepComplete && label === step.linkLabel ? "is-success" : ""}`}
            >
              🔗 {label}
            </button>
          ))}
        </div>
      );

    case "browserBack":
      return (
        <div className="task-panel space-y-4">
          <div className="browser-toolbar">
            <button
              type="button"
              disabled={historyIndex <= 0}
              onClick={() => {
                setHistoryIndex((current) => Math.max(0, current - 1));
                succeed();
              }}
              className={`task-button secondary btn-compact ${stepComplete ? "is-success" : ""}`}
            >
              {successLabel("← Back", stepComplete)}
            </button>
            <button type="button" disabled className="task-button secondary btn-compact opacity-50">
              Forward →
            </button>
          </div>
          <p className="browser-page-label">Current page: {pageHistory[historyIndex]}</p>
        </div>
      );

    case "browserForward":
      return (
        <div className="task-panel space-y-4">
          <div className="browser-toolbar">
            <button type="button" disabled className="task-button secondary btn-compact opacity-50">
              ← Back
            </button>
            <button
              type="button"
              disabled={historyIndex >= pageHistory.length - 1}
              onClick={() => {
                setHistoryIndex((current) => Math.min(pageHistory.length - 1, current + 1));
                succeed();
              }}
              className={`task-button secondary btn-compact ${stepComplete ? "is-success" : ""}`}
            >
              {successLabel("Forward →", stepComplete)}
            </button>
          </div>
          <p className="browser-page-label">Current page: {pageHistory[historyIndex]}</p>
        </div>
      );

    case "downloadAttachment":
    case "openInbox":
    case "openEmail":
    case "backToInbox":
    case "replyEmail":
    case "composeEmail":
      return (
        <div className="task-panel">
          <EmailClient
            step={step}
            stepComplete={stepComplete}
            onSuccess={succeed}
            onError={fail}
          />
        </div>
      );

    case "uploadFile":
      return (
        <div className="task-panel">
          <label className={`upload-label ${stepComplete ? "is-success" : ""}`}>
            <input
              type="file"
              className="hidden"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;

                if (!isFileSafeForUpload(file)) {
                  fail();
                  return;
                }

                const uploaded = await uploadFileToWorker(file);
                if (!uploaded) {
                  fail();
                  return;
                }

                setUploadedFileName(file.name);
                succeed();
              }}
            />
            <span className="upload-icon">
              <FontAwesomeIcon icon={faFileArrowUp} />
            </span>
            {uploadedFileName ? `Chosen: ${uploadedFileName}` : "Select a file from your computer"}
          </label>
        </div>
      );

    default:
      return <div className="task-panel text-lg">Practice task ready.</div>;
  }
}
