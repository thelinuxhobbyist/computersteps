"use client";

import { useEffect, useRef, useState } from "react";
import { loadSave } from "../api";
import { playSound } from "../audio";
import GameFrame from "../GameFrame";
import { noteActivity } from "../progress";
import SetBreak from "../SetBreak";
import { useGamesSave } from "../useGamesSave";

const FLAGS = [
  { id: "japan", name: "Japan" },
  { id: "brazil", name: "Brazil" },
  { id: "france", name: "France" },
  { id: "sweden", name: "Sweden" },
  { id: "germany", name: "Germany" },
  { id: "china", name: "China" },
  { id: "greece", name: "Greece" },
  { id: "spain", name: "Spain" },
  { id: "turkey", name: "Turkey" },
  { id: "nigeria", name: "Nigeria" },
  { id: "india", name: "India" },
  { id: "switzerland", name: "Switzerland" },
  { id: "united-kingdom", name: "United Kingdom" },
  { id: "ukraine", name: "Ukraine" },
  { id: "canada", name: "Canada" },
  { id: "italy", name: "Italy" },
  { id: "norway", name: "Norway" },
  { id: "netherlands", name: "Netherlands" },
  { id: "bangladesh", name: "Bangladesh" },
  { id: "afghanistan", name: "Afghanistan" },
] as const;

type FlagId = (typeof FLAGS)[number]["id"];

type Round = { target: FlagId; choices: FlagId[] };

type FlagSet = {
  title: string;
  intro: string;
  list: boolean;
  rounds: Round[];
};

function flagAt(index: number): FlagId {
  return FLAGS[index % FLAGS.length]?.id ?? FLAGS[0].id;
}

function roundsFor(count: number, choiceCount: 3 | 4, salt: number): Round[] {
  return Array.from({ length: count }, (_, index) => {
    const targetIndex = index + salt;
    const target = flagAt(targetIndex);
    const distractors: FlagId[] = [];
    let step = 1;
    while (distractors.length < choiceCount - 1) {
      const id = flagAt(targetIndex + 4 + index * 3 + step);
      if (id !== target && !distractors.includes(id)) distractors.push(id);
      step += 1;
    }
    const picked = [target, ...distractors];
    const shift = (index * 2 + salt) % picked.length;
    return { target, choices: [...picked.slice(shift), ...picked.slice(0, shift)] };
  });
}

const SETS: readonly FlagSet[] = [
  {
    title: "Match the flag",
    intro: "A flag is shown with its name. Click the same flag.",
    list: false,
    rounds: roundsFor(20, 3, 0),
  },
  {
    title: "Match the flag again",
    intro: "The same flags come back. Click the matching flag.",
    list: false,
    rounds: roundsFor(20, 3, 5),
  },
  {
    title: "Four flags",
    intro: "Same match, with four flags to choose from.",
    list: false,
    rounds: roundsFor(20, 4, 11),
  },
  {
    title: "Find the name",
    intro: "A flag is shown. Find its name in the list.",
    list: true,
    rounds: roundsFor(20, 4, 2),
  },
  {
    title: "Find the name again",
    intro: "The same names come back. Click the name in the list.",
    list: true,
    rounds: roundsFor(20, 4, 8),
  },
];

function flagById(id: string) {
  return FLAGS.find((flag) => flag.id === id) ?? FLAGS[0];
}

function Flag({ id }: { id: FlagId }) {
  return (
    <span className={`flag flag-${id}`} aria-hidden="true">
      {id === "china" ? (
        <>
          <span className="star star-lg" />
          <span className="star star-sm star-s1" />
          <span className="star star-sm star-s2" />
          <span className="star star-sm star-s3" />
          <span className="star star-sm star-s4" />
        </>
      ) : null}
      {id === "turkey" ? (
        <>
          <span className="crescent" />
          <span className="star star-tr" />
        </>
      ) : null}
    </span>
  );
}

export default function ColourPots() {
  const { save, update } = useGamesSave();
  const [setIndex, setSetIndex] = useState(0);
  const [round, setRound] = useState(0);
  const [wrong, setWrong] = useState<FlagId | null>(null);
  const [paused, setPaused] = useState(false);
  const again = useRef<HTMLButtonElement>(null);
  const lock = useRef(false);
  const set = SETS[setIndex] ?? SETS[0];
  const next = SETS[setIndex + 1];
  const current = set.rounds[round] ?? set.rounds[0];
  const sample = flagById(current?.target ?? FLAGS[0].id);
  const last = round >= set.rounds.length - 1;
  const guide = wrong
    ? set.list
      ? `Not that name. Click ${sample.name}.`
      : `Not that flag. Click the flag of ${sample.name}.`
    : round === 0
      ? set.intro
      : last
        ? set.list
          ? `Last one. Click ${sample.name} in the list. Then you can continue.`
          : "Last one in this set. Click the matching flag. Then you can continue."
        : set.list
          ? `Click ${sample.name} in the list.`
          : `Click the flag of ${sample.name}.`;

  useEffect(() => {
    if (paused) again.current?.focus();
  }, [paused, setIndex]);

  const changeSettings = (patch: Partial<Pick<NonNullable<typeof save>, "soundOn" | "textScale" | "contrast" | "racePace">>) => {
    update((currentSave) => ({ ...currentSave, ...patch }));
  };

  const choose = (id: FlagId) => {
    if (lock.current || paused || !current) return;
    if (id !== current.target) {
      setWrong(id);
      playSound("again", loadSave().soundOn);
      return;
    }
    lock.current = true;
    setWrong(null);
    if (round + 1 >= set.rounds.length) {
      setPaused(true);
      playSound("win", loadSave().soundOn);
      try {
        noteActivity(update, "colour-pots", setIndex + 1, set.rounds.length);
      } catch {
        // The next step still appears if progress cannot be saved.
      }
      return;
    }
    playSound("success", loadSave().soundOn);
    window.setTimeout(() => {
      setRound((value) => value + 1);
      lock.current = false;
    }, 220);
  };

  const continueSet = () => {
    lock.current = false;
    setWrong(null);
    setRound(0);
    setPaused(false);
    if (next) setSetIndex((value) => value + 1);
    else setSetIndex(0);
  };

  return (
    <GameFrame title="Flags" shellClass="pot-shell" save={save} onChange={changeSettings}>
      {paused ? (
        <SetBreak
          buttonRef={again}
          title={`${set.title} is done`}
          body={
            next
              ? `${next.title} is next. ${next.intro}`
              : "You have matched the flags and found the names. You can play again, or go back to the other games."
          }
          primary={next ? `Continue to ${next.title}` : "Play again"}
          onPrimary={continueSet}
        />
      ) : (
        <section className="scene" aria-label="Flags">
          <p className="scene-status">{set.title}</p>
          <h1 className="scene-title">{sample.name}</h1>
          <p className="scene-guide" aria-live="polite">
            {guide}
          </p>
          <div className="flag-sample" aria-label={`Flag of ${sample.name}`}>
            <Flag id={sample.id} />
          </div>
          {set.list ? (
            <div className="flag-list">
              {current?.choices.map((id) => {
                const flag = flagById(id);
                return (
                  <button
                    key={id}
                    type="button"
                    className={`flag-word ${wrong === id ? "is-wrong" : ""}`}
                    onClick={() => choose(id)}
                  >
                    {flag.name}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flag-row">
              {current?.choices.map((id) => {
                const flag = flagById(id);
                return (
                  <button
                    key={id}
                    type="button"
                    className={`flag-choice ${wrong === id ? "is-wrong" : ""}`}
                    aria-label={flag.name}
                    onClick={() => choose(id)}
                  >
                    <Flag id={flag.id} />
                    <span>{flag.name}</span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}
    </GameFrame>
  );
}
