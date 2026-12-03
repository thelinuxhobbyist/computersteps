"use client";

import { TEXT_SCALES, type Contrast, type RacePace, type TextScale } from "../../workers/games/src/shared/settings";
import type { PlayerState } from "../../workers/games/src/shared/player";

const SIZE_LABELS: Record<TextScale, string> = {
  large: "Large letters",
  larger: "Larger letters",
  largest: "Largest letters",
};

type SettingsPatch = Partial<Pick<PlayerState, "soundOn" | "textScale" | "contrast" | "racePace">>;

type PlaySettingsProps = {
  save: PlayerState;
  onChange: (patch: SettingsPatch) => void;
  showPace?: boolean;
};

export default function PlaySettings({ save, onChange, showPace = false }: PlaySettingsProps) {
  const setContrast = (contrast: Contrast) => onChange({ contrast });
  const setPace = (racePace: RacePace) => onChange({ racePace });

  return (
    <div className="play-settings">
      <button
        type="button"
        className="play-toggle"
        aria-pressed={save.soundOn}
        onClick={() => onChange({ soundOn: !save.soundOn })}
      >
        {save.soundOn ? "Sound on" : "Sound off"}
      </button>

      <div className="play-sizes" role="group" aria-label="Letter size">
        {TEXT_SCALES.map((scale) => (
          <button
            key={scale}
            type="button"
            className={`play-size play-size--${scale}`}
            aria-pressed={save.textScale === scale}
            aria-label={SIZE_LABELS[scale]}
            onClick={() => onChange({ textScale: scale })}
          >
            A
          </button>
        ))}
      </div>

      <button
        type="button"
        className="play-toggle"
        aria-pressed={save.contrast === "high"}
        onClick={() => setContrast(save.contrast === "high" ? "standard" : "high")}
      >
        {save.contrast === "high" ? "High contrast" : "Contrast"}
      </button>

      {showPace ? (
        <button
          type="button"
          className="play-toggle"
          aria-pressed={save.racePace === "slow"}
          onClick={() => setPace(save.racePace === "slow" ? "steady" : "slow")}
        >
          {save.racePace === "slow" ? "Slower" : "Slow down"}
        </button>
      ) : null}
    </div>
  );
}
