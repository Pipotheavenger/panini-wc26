interface StatBadgeProps {
  label: string;
  value: number | string;
  tone?: "neutral" | "good" | "warn" | "danger";
  hint?: string;
}

export function StatBadge({ label, value, hint }: StatBadgeProps) {
  return (
    <div
      className="stamp-card bg-paper dark:bg-dark-800 p-3"
      style={{ borderRadius: "4px" }}
    >
      <div className="font-display text-2xl font-bold tabular-nums text-ink dark:text-gray-100 leading-none">
        {value}
      </div>
      <div className="mt-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-ink-400 dark:text-gray-500">
        {label}
      </div>
      {hint && (
        <div className="mt-0.5 text-[10px] font-mono text-ink-300 dark:text-gray-600">{hint}</div>
      )}
    </div>
  );
}
