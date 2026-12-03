type StepsMascotProps = {
  waving?: boolean;
};

/** A small companion: a wave, a blink, and two steps on its front. */
export default function StepsMascot({ waving = false }: StepsMascotProps) {
  return (
    <svg className={waving ? "steps-svg is-waving" : "steps-svg"} viewBox="0 0 80 80" aria-hidden="true">
      <ellipse className="steps-shadow" cx="40" cy="74" rx="16" ry="3" />
      <g className="steps-figure">
        <ellipse cx="31" cy="69" rx="6.5" ry="3.1" fill="#0B1F4B" />
        <ellipse cx="50" cy="69" rx="6.5" ry="3.1" fill="#0B1F4B" />
        <rect x="23" y="40" width="34" height="27" rx="13" fill="#1A57D6" />
        <path
          d="M32 57.5 h7 v-3.4 h7 v-3.4 h8"
          fill="none"
          stroke="#f6f1e8"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="40" cy="28" r="16" fill="#ffe7d0" />
        <ellipse cx="30.5" cy="32.5" rx="3.1" ry="1.8" fill="#f0b4a0" />
        <ellipse cx="49.5" cy="32.5" rx="3.1" ry="1.8" fill="#f0b4a0" />
        <g className="steps-eyes">
          <ellipse cx="34" cy="27" rx="1.9" ry="2.4" fill="#1e2430" />
          <ellipse cx="46" cy="27" rx="1.9" ry="2.4" fill="#1e2430" />
        </g>
        <path d="M33.5 34.2 q6.5 5.2 13 0" fill="none" stroke="#1e2430" strokeWidth="1.7" strokeLinecap="round" />
        <g className="steps-arm">
          <path d="M55 47 c6 -1 11 -8 10 -15" fill="none" stroke="#ffe7d0" strokeWidth="5.2" strokeLinecap="round" />
          <circle cx="65" cy="30" r="3.7" fill="#ffe7d0" />
        </g>
      </g>
    </svg>
  );
}
