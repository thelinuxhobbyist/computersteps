"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import SiteFooter from "../../components/SiteFooter";
import SiteHeader from "../../components/SiteHeader";
import { GAMES_PATH } from "../catalog";
import PlaySettings from "../PlaySettings";
import { isStoredPlayer } from "../api";
import { playSound } from "../audio";
import { useGamesSave } from "../useGamesSave";
import { matchesProducedCharacter, shownKey } from "../../../workers/games/src/shared/keys";
import {
  completedLevelIds,
  isLevelUnlocked,
  mergeQuest,
  nextQuestLevel,
  pointsForPrompt,
  QUEST_LEVELS,
  type QuestLevel,
} from "../../../workers/games/src/shared/quest";
import type { PlayerState } from "../../../workers/games/src/shared/player";

const LETTER_ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["Z", "X", "C", "V", "B", "N", "M"],
];
const NUMBER_ROW = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];
const SYMBOL_ROW = ["-", "=", "[", "]", "#", "'", ";", ",", ".", "/"];

type View = "play" | "done" | "choose";

function rowsFor(level: QuestLevel): string[][] {
  if (level.keys === "letters") return LETTER_ROWS;
  if (level.keys === "numbers") return [NUMBER_ROW];
  if (level.keys === "symbols") return [SYMBOL_ROW];
  return [["Shift"], NUMBER_ROW, SYMBOL_ROW];
}

export default function KeyQuest() {
  const { save, update, ready } = useGamesSave();
  const [levelId, setLevelId] = useState(QUEST_LEVELS[0].id);
  const [openedFor, setOpenedFor] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [misses, setMisses] = useState(0);
  const [totalMisses, setTotalMisses] = useState(0);
  const [score, setScore] = useState(0);
  const [view, setView] = useState<View>("play");
  const [feedback, setFeedback] = useState<"idle" | "yes" | "no">("idle");
  const [pressed, setPressed] = useState<string | null>(null);
  const [shiftHeld, setShiftHeld] = useState(false);
  const lock = useRef(false);
  const timer = useRef<number | null>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const level = QUEST_LEVELS.find((item) => item.id === levelId) ?? QUEST_LEVELS[0];
  const target = level.prompts[index] ?? level.prompts[0];
  const play = useRef({ level, target, index, misses, totalMisses, score, view, save });

  if (ready && save && openedFor !== save.playerId) {
    const done = completedLevelIds(save.quest);
    const pending = QUEST_LEVELS.find((item) => isLevelUnlocked(item.id, save.quest) && !done.includes(item.id));
    setOpenedFor(save.playerId);
    setLevelId((pending ?? QUEST_LEVELS[QUEST_LEVELS.length - 1]).id);
  }

  useEffect(() => {
    play.current = { level, target, index, misses, totalMisses, score, view, save };
  }, [level, target, index, misses, totalMisses, score, view, save]);

  useEffect(() => {
    if (view === "done") primaryRef.current?.focus();
  }, [view, levelId]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Shift") setShiftHeld(true);
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      const snap = play.current;
      if (!snap.save || !isStoredPlayer(snap.save) || snap.view !== "play" || lock.current) return;
      const label = shownKey(event.key);
      if (label) {
        setPressed(label);
        window.setTimeout(() => setPressed((current) => (current === label ? null : current)), 180);
      }
      if (event.key === " ") event.preventDefault();
      if (event.key.length !== 1 || event.key === " ") return;
      const hit = matchesProducedCharacter(snap.target, event.key, { ignoreCase: snap.level.ignoreCase });
      if (!hit) {
        snap.misses += 1;
        snap.totalMisses += 1;
        setMisses(snap.misses);
        setTotalMisses(snap.totalMisses);
        setFeedback("no");
        playSound("again", snap.save.soundOn);
        return;
      }

      lock.current = true;
      const gained = pointsForPrompt(snap.misses);
      const nextScore = snap.score + gained;
      const nextIndex = snap.index + 1;
      const finished = nextIndex >= snap.level.prompts.length;
      const levelFinished = snap.level;
      const missesFinished = snap.totalMisses;
      setScore(nextScore);
      setFeedback("yes");
      playSound("success", snap.save.soundOn);
      if (finished) {
        update(
          (current) => ({
            ...current,
            quest: mergeQuest(current.quest, [
              { levelId: levelFinished.id, score: nextScore, misses: missesFinished, completed: true },
            ]),
          }),
          { kind: "quest", levelId: levelFinished.id, score: nextScore, misses: missesFinished },
        );
      }
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        if (finished) {
          play.current.view = "done";
          setView("done");
          playSound("win", play.current.save?.soundOn ?? true);
        } else {
          play.current.index = nextIndex;
          play.current.misses = 0;
          play.current.score = nextScore;
          play.current.target = levelFinished.prompts[nextIndex] ?? levelFinished.prompts[0];
          setIndex(nextIndex);
          setMisses(0);
          setFeedback("idle");
        }
        lock.current = false;
      }, 420);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === "Shift") setShiftHeld(false);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [ready, update]);

  const begin = (id: string) => {
    const nextLevel = QUEST_LEVELS.find((item) => item.id === id) ?? QUEST_LEVELS[0];
    lock.current = false;
    if (timer.current) window.clearTimeout(timer.current);
    setLevelId(nextLevel.id);
    setIndex(0);
    setMisses(0);
    setTotalMisses(0);
    setScore(0);
    setFeedback("idle");
    setView("play");
    play.current.level = nextLevel;
    play.current.target = nextLevel.prompts[0];
    play.current.index = 0;
    play.current.misses = 0;
    play.current.totalMisses = 0;
    play.current.score = 0;
    play.current.view = "play";
  };

  const changeSettings = (patch: Partial<Pick<PlayerState, "soundOn" | "textScale" | "contrast" | "racePace">>) => {
    update((current) => ({ ...current, ...patch }));
  };

  const next = nextQuestLevel(level.id);

  return (
    <div className="site">
      <SiteHeader />
      <main
        className="play-shell quest-shell"
        data-contrast={save?.contrast ?? "standard"}
        data-scale={save?.textScale ?? "large"}
      >
        <div className="wrap quest">
          <div className="play-top">
            <div>
              <Link href={GAMES_PATH} className="play-back">
                All games
              </Link>
              <p className="quest-brand">Key Quest</p>
            </div>
            {save ? <PlaySettings save={save} onChange={changeSettings} /> : null}
          </div>

          {view === "choose" && save ? (
            <section className="quest-choose" aria-label="Challenges">
              <h1>Challenges</h1>
              <ol>
                {QUEST_LEVELS.map((item) => {
                  const open = isLevelUnlocked(item.id, save.quest);
                  const done = completedLevelIds(save.quest).includes(item.id);
                  return (
                    <li key={item.id}>
                      <button type="button" disabled={!open} onClick={() => begin(item.id)}>
                        <span>
                          {item.number}. {item.title}
                        </span>
                        <span>{done ? "Done" : open ? "Play" : "Locked"}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              <button type="button" className="btn btn-outline" onClick={() => setView("play")}>
                Back
              </button>
            </section>
          ) : null}

          {view === "done" ? (
            <section className="quest-done" aria-live="polite">
              <p className="quest-level">Level {level.number} complete</p>
              <h1>{level.title}</h1>
              <p className="quest-hint">{score} points</p>
              <div className="quest-actions">
                {next ? (
                  <button ref={primaryRef} type="button" className="btn btn-primary" onClick={() => begin(next.id)}>
                    Next challenge
                  </button>
                ) : (
                  <button ref={primaryRef} type="button" className="btn btn-primary" onClick={() => begin(level.id)}>
                    Play again
                  </button>
                )}
                {next ? (
                  <button type="button" className="btn btn-outline" onClick={() => begin(level.id)}>
                    Play again
                  </button>
                ) : (
                  <Link href="/games/keyboard-racers/" className="btn btn-outline">
                    Try Keyboard Racers
                  </Link>
                )}
              </div>
            </section>
          ) : null}

          {ready && view === "play" ? (
            <section className="quest-stage" aria-label={`${level.title}. ${level.instruction(target)}`}>
              <p className="quest-level">Level {level.number}</p>
              <h1>{level.title}</h1>
              <p className={`quest-target ${feedback === "yes" ? "is-yes" : ""} ${feedback === "no" ? "is-no" : ""}`}>
                {target}
              </p>
              <p className="quest-hint" aria-live="polite">
                {feedback === "no" ? "Try again." : level.instruction(target)}
                <span className="games-hidden"> {target}</span>
              </p>
              <div className="quest-board" aria-hidden="true">
                {rowsFor(level).map((row) => (
                  <div className="quest-row" key={row.join("")}>
                    {row.map((key) => {
                      const active = key === "Shift" ? shiftHeld : pressed === key;
                      return (
                        <span key={key} className={`quest-key ${key === "Shift" ? "quest-key--wide" : ""} ${active ? "is-pressed" : ""}`}>
                          {key}
                        </span>
                      );
                    })}
                  </div>
                ))}
              </div>
              <div className="quest-progress">
                <p>{level.progress}</p>
                <button type="button" className="play-back quest-challenges" onClick={() => setView("choose")}>
                  Challenges
                </button>
              </div>
            </section>
          ) : null}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
