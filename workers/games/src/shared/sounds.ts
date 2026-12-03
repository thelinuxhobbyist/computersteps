export const SOUND_NAMES = ["move", "success", "again", "win"] as const;
export type SoundName = (typeof SOUND_NAMES)[number];

export type Tone = { freq: number; ms: number; gain: number };

export const SOUND_RECIPES: Record<SoundName, readonly Tone[]> = {
  move: [{ freq: 587.33, ms: 70, gain: 0.2 }],
  success: [
    { freq: 523.25, ms: 80, gain: 0.18 },
    { freq: 659.25, ms: 120, gain: 0.18 },
  ],
  again: [{ freq: 220, ms: 90, gain: 0.07 }],
  win: [
    { freq: 523.25, ms: 90, gain: 0.18 },
    { freq: 659.25, ms: 90, gain: 0.18 },
    { freq: 783.99, ms: 180, gain: 0.2 },
  ],
};

export function isSoundName(value: string): value is SoundName {
  return SOUND_NAMES.some((name) => name === value);
}

function writeString(view: DataView, offset: number, value: string) {
  for (let index = 0; index < value.length; index += 1) view.setUint8(offset + index, value.charCodeAt(index));
}

/** A short PCM WAV the worker can store in R2 and the browser can play. */
export function renderWav(notes: readonly Tone[], sampleRate = 22050): Uint8Array {
  const gap = Math.floor(sampleRate * 0.02);
  const samples: number[] = [];

  notes.forEach((note, noteIndex) => {
    const count = Math.max(1, Math.floor((sampleRate * note.ms) / 1000));
    for (let index = 0; index < count; index += 1) {
      const attack = Math.min(1, index / (sampleRate * 0.01));
      const release = Math.min(1, (count - 1 - index) / (sampleRate * 0.025));
      samples.push(Math.sin((2 * Math.PI * note.freq * index) / sampleRate) * note.gain * Math.max(0, Math.min(attack, release)));
    }
    if (noteIndex < notes.length - 1) {
      for (let index = 0; index < gap; index += 1) samples.push(0);
    }
  });

  const bytes = new Uint8Array(44 + samples.length * 2);
  const view = new DataView(bytes.buffer);
  writeString(view, 0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(view, 8, "WAVE");
  writeString(view, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, "data");
  view.setUint32(40, samples.length * 2, true);
  samples.forEach((sample, index) => {
    const clamped = Math.max(-1, Math.min(1, sample));
    view.setInt16(44 + index * 2, Math.round(clamped * 32767), true);
  });
  return bytes;
}
