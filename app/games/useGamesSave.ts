"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { mergeSaves, type Journal, type PlayerState } from "../../workers/games/src/shared/player";
import { isStoredPlayer, loadSave, pullSave, pushSave, serverSaveSnapshot, subscribeSave, writeSave } from "./api";
import { loadSounds } from "./audio";

export function useGamesSave() {
  const save = useSyncExternalStore(subscribeSave, loadSave, serverSaveSnapshot);
  const seq = useRef(0);
  const live = isStoredPlayer(save);

  useEffect(() => {
    if (!live) return;
    loadSounds();
    let cancel = false;
    void pullSave(save.playerId).then((remote) => {
      if (cancel || !remote) return;
      writeSave(mergeSaves(loadSave(), remote));
    });
    return () => {
      cancel = true;
    };
  }, [live, save.playerId]);

  const update = useCallback((recipe: (current: PlayerState) => PlayerState, journal?: Journal) => {
    const current = loadSave();
    if (!isStoredPlayer(current)) return;
    const next = recipe(current);
    writeSave(next);
    const id = ++seq.current;
    void pushSave(next, journal ?? null).then((remote) => {
      if (!remote || seq.current !== id) return;
      writeSave(mergeSaves(loadSave(), remote));
    });
  }, []);

  return { save, update, ready: live };
}
