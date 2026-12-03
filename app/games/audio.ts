import { SOUND_NAMES, SOUND_RECIPES, type SoundName, type Tone } from "../../workers/games/src/shared/sounds";
import { GAMES_API_URL } from "./api";

let context: AudioContext | null = null;
const encoded = new Map<SoundName, ArrayBuffer>();
const decoded = new Map<SoundName, AudioBuffer>();

function audioContext(): AudioContext {
  if (!context) context = new AudioContext();
  return context;
}

function playBuffer(ctx: AudioContext, buffer: AudioBuffer) {
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);
  source.start();
}

function playRecipe(ctx: AudioContext, notes: readonly Tone[]) {
  let at = ctx.currentTime;
  for (const note of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = note.freq;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(Math.max(note.gain, 0.0001), at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + note.ms / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(at);
    osc.stop(at + note.ms / 1000 + 0.02);
    at += note.ms / 1000 + 0.02;
  }
}

/** Plays at once. Uses the R2 recording when it has arrived, and a matching tone until then. */
export function playSound(name: SoundName, enabled: boolean) {
  if (!enabled || typeof window === "undefined") return;
  const ctx = audioContext();
  void ctx.resume();
  const ready = decoded.get(name);
  if (ready) {
    playBuffer(ctx, ready);
    return;
  }
  playRecipe(ctx, SOUND_RECIPES[name]);
  const bytes = encoded.get(name);
  if (!bytes) return;
  void ctx.decodeAudioData(bytes.slice(0)).then((buffer) => {
    decoded.set(name, buffer);
  }).catch(() => undefined);
}

export function loadSounds() {
  for (const name of SOUND_NAMES) {
    void fetch(`${GAMES_API_URL}/sounds/${name}`, { cache: "force-cache" })
      .then((response) => (response.ok ? response.arrayBuffer() : null))
      .then((buffer) => {
        if (buffer) encoded.set(name, buffer);
      })
      .catch(() => undefined);
  }
}
