interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  action?: React.ReactNode;
}

export function SectionHeader({ eyebrow, title, action }: SectionHeaderProps) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div>
        {eyebrow && (
          <div className="text-[9px] font-bold uppercase tracking-[0.28em] text-ink-400 dark:text-gray-600 mb-0.5">
            {eyebrow}
          </div>
        )}
        <h2 className="font-display text-lg font-bold text-ink dark:text-gray-100 leading-tight">
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}
