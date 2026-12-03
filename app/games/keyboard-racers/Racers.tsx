"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import SiteFooter from "../../components/SiteFooter";
import SiteHeader from "../../components/SiteHeader";
import { GAMES_PATH } from "../catalog";
import PlaySettings from "../PlaySettings";
import { playSound } from "../audio";
import { useGamesSave } from "../useGamesSave";
import { ignoresCase, matchesProducedCharacter } from "../../../workers/games/src/shared/keys";
import type { PlayerState } from "../../../workers/games/src/shared/player";
import { applyRace, dealPair, raceTier, stepsForPace } from "../../../workers/games/src/shared/racers";
import type { RacePace } from "../../../workers/games/src/shared/settings";

const MEET = 8;

type SideName = "left" | "right";

type Racer = {
  char: string;
  steps: number;
  moved: boolean;
};

type Race = {
  phase: "race" | "won";
  total: number;
  left: Racer;
  right: Racer;
  winner: SideName | null;
};

function makeRace(tier: number, pace: RacePace, deck: readonly string[]): { race: Race; deck: string[] } {
  const dealt = dealPair(raceTier(tier).pool, deck, Math.random);
  return {
    deck: dealt.deck,
    race: {
      phase: "race",
      total: stepsForPace(pace),
      left: { char: dealt.pair[0], steps: 0, moved: false },
      right: { char: dealt.pair[1], steps: 0, moved: false },
      winner: null,
    },
  };
}

function hitSide(race: Race, key: string): SideName | null {
  if (matchesProducedCharacter(race.left.char, key, { ignoreCase: ignoresCase(race.left.char) })) return "left";
  if (matchesProducedCharacter(race.right.char, key, { ignoreCase: ignoresCase(race.right.char) })) return "right";
  return null;
}

export default function Racers() {
  const { save, update, ready } = useGamesSave();
  const [race, setRace] = useState<Race | null>(null);
  const [heat, setHeat] = useState(1);
  const [miss, setMiss] = useState(false);
  const [startedFor, setStartedFor] = useState<string | null>(null);
  const recorded = useRef(false);
  const againRef = useRef<HTMLButtonElement>(null);
  const raceRef = useRef(race);
  const saveRef = useRef(save);
  const deckRef = useRef<{ tier: number; letters: string[] }>({ tier: 0, letters: [] });
  const openedFor = useRef<string | null>(null);

  const nextRace = (tier: number, pace: RacePace) => {
    const letters = deckRef.current.tier === tier ? deckRef.current.letters : [];
    const dealt = makeRace(tier, pace, letters);
    deckRef.current = { tier, letters: dealt.deck };
    return dealt.race;
  };

  if (ready && save && startedFor !== save.playerId) {
    if (openedFor.current !== save.playerId) {
      openedFor.current = save.playerId;
      setRace(nextRace(save.race.tier, save.racePace));
    }
    setStartedFor(save.playerId);
  }

  useEffect(() => {
    raceRef.current = race;
    saveRef.current = save;
  }, [race, save]);

  useEffect(() => {
    if (race?.phase === "won") againRef.current?.focus();
  }, [race]);

  useEffect(() => {
    if (!race || race.phase !== "won" || recorded.current || !save) return;
    recorded.current = true;
    const both = race.left.moved && race.right.moved;
    const winner = race.winner === "right" ? race.right.char : race.left.char;
    playSound("win", save.soundOn);
    update((current) => ({ ...current, race: applyRace(current.race, both) }), {
      kind: "race",
      bothMoved: both,
      winner,
    });
  }, [race, save, update]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      const current = raceRef.current;
      const stored = saveRef.current;
      if (!current || current.phase !== "race" || !stored) return;
      if (event.key === " ") event.preventDefault();
      if (event.key.length !== 1 || event.key === " ") return;
      const side = hitSide(current, event.key);
      if (!side) {
        setMiss(true);
        window.setTimeout(() => setMiss(false), 280);
        playSound("again", stored.soundOn);
        return;
      }
      playSound("move", stored.soundOn);
      setRace((latest) => {
        if (!latest || latest.phase !== "race") return latest;
        const chosen = hitSide(latest, event.key);
        if (!chosen) return latest;
        const steps = Math.min(latest.total, latest[chosen].steps + 1);
        const winner = steps >= latest.total ? chosen : null;
        return {
          ...latest,
          [chosen]: { ...latest[chosen], steps, moved: true },
          winner,
          phase: winner ? "won" : "race",
        };
      });
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [ready]);

  const changeSettings = (patch: Partial<Pick<PlayerState, "soundOn" | "textScale" | "contrast" | "racePace">>) => {
    update((current) => ({ ...current, ...patch }));
  };

  const raceAgain = () => {
    const stored = saveRef.current;
    if (!stored || !ready) return;
    recorded.current = false;
    setMiss(false);
    setHeat((current) => (current >= MEET ? 1 : current + 1));
    setRace(nextRace(stored.race.tier, stored.racePace));
  };

  const tier = raceTier(save?.race.tier ?? 1);
  const winnerChar = race?.winner === "right" ? race.right.char : race?.left.char;

  return (
    <div className="site">
      <SiteHeader />
      <main
        className="play-shell race-shell"
        data-contrast={save?.contrast ?? "standard"}
        data-scale={save?.textScale ?? "large"}
      >
        <div className="wrap race">
          <div className="play-top">
            <div>
              <Link href={GAMES_PATH} className="play-back">
                All games
              </Link>
              <h1 className="race-brand">Keyboard Racers</h1>
            </div>
            {save ? <PlaySettings save={save} onChange={changeSettings} showPace /> : null}
          </div>

          <p className="race-tier">{tier.name}</p>
          <p className="race-help">Press a key to move that racer. Each letter comes around before it comes back.</p>
          <p className="games-hidden" aria-live="polite">
            {race?.phase === "won" ? `${winnerChar} wins` : race ? `${race.left.char} and ${race.right.char}` : "Get ready"}
          </p>

          <div className={`race-track ${miss ? "is-miss" : ""}`}>
            {race ? (
              <>
                <Lane name="left" racer={race.left} total={race.total} won={race.winner === "left"} />
                <Lane name="right" racer={race.right} total={race.total} won={race.winner === "right"} />
              </>
            ) : null}

            {race?.phase === "won" ? (
              <div className="race-win" role="status">
                <p className="race-win__char">{winnerChar}</p>
                <p className="race-win__text">{winnerChar} wins</p>
                <button ref={againRef} type="button" className="btn btn-primary race-again" onClick={raceAgain}>
                  {heat < MEET ? "Next race" : "Race again"}
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function Lane({ name, racer, total, won }: { name: SideName; racer: Racer; total: number; won: boolean }) {
  return (
    <div className={`race-lane race-lane--${name} ${won ? "is-won" : ""}`} aria-hidden="true">
      <span
        className="race-token"
        style={{ ["--step" as string]: racer.steps, ["--steps" as string]: total }}
      >
        {racer.char}
      </span>
      <span className="race-flag" />
    </div>
  );
}
