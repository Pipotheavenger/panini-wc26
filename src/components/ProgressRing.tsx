interface ProgressRingProps {
  pct: number;
  size?: number;
  stroke?: number;
  label?: string;
  sublabel?: string;
}

export function ProgressRing({ pct, size = 168, stroke = 14, label, sublabel }: ProgressRingProps) {
  const radius = (size - stroke) / 2;
  const circ   = 2 * Math.PI * radius;
  const safe   = Math.max(0, Math.min(100, pct));
  const offset = circ - (safe / 100) * circ;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%"   stopColor="var(--grad-from)" />
            <stop offset="100%" stopColor="var(--grad-to)" />
          </linearGradient>
        </defs>
        {/* Track */}
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          stroke="currentColor" strokeWidth={stroke} fill="none"
          className="text-ink-100 dark:text-dark-600"
        />
        {/* Fill */}
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          stroke="url(#ring-grad)" strokeWidth={stroke}
          strokeLinecap="butt" fill="none"
          strokeDasharray={circ} strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 700ms cubic-bezier(.2,.8,.2,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <div className="font-display text-4xl font-bold tabular-nums text-ink dark:text-neon-400">
          {safe}<span className="text-xl text-ink-300 dark:text-dark-500">%</span>
        </div>
        {label && (
          <div className="mt-1 text-[9px] font-bold uppercase tracking-[0.22em] text-ink-400 dark:text-gray-600">
            {label}
          </div>
        )}
        {sublabel && (
          <div className="mt-0.5 text-xs font-mono text-ink-300 dark:text-gray-500">{sublabel}</div>
        )}
      </div>
    </div>
  );
}
