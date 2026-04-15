"use client";

interface Props {
  score: number;
}

export default function CompatibilityCircle({ score }: Props) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    /* M3 Circular Progress Indicator
       Track: outline-variant  |  Active indicator: primary */
    <div className="flex flex-col items-center justify-center py-6">
      <div className="relative w-36 h-36 flex items-center justify-center">
        <svg
          className="-rotate-90"
          width="144"
          height="144"
          viewBox="0 0 144 144"
          aria-hidden="true"
        >
          {/* M3 track — outline-variant */}
          <circle
            cx="72"
            cy="72"
            r={radius}
            fill="none"
            stroke="var(--m3-outline-variant)"
            strokeWidth="10"
          />
          {/* M3 active indicator — primary */}
          <circle
            cx="72"
            cy="72"
            r={radius}
            fill="none"
            stroke="var(--m3-primary)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 1s cubic-bezier(.4,0,.2,1)" }}
          />
        </svg>
        {/* Center label */}
        <div className="absolute flex flex-col items-center">
          <span
            className="text-2xl font-bold tabular-nums"
            style={{ color: "var(--m3-on-surface)" }}
          >
            {score}%
          </span>
        </div>
      </div>
      <p
        className="mt-2 m3-label-medium uppercase tracking-widest"
        style={{ color: "var(--m3-on-surface-variant)" }}
      >
        Nutrition Quality
      </p>
    </div>
  );
}
