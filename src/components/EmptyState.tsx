interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div
      className="flex flex-col items-center justify-center bg-paper dark:bg-dark-800 px-6 py-12 text-center"
      style={{
        borderRadius: "4px",
        border: "2px dashed rgba(28,18,8,0.18)",
      }}
    >
      {icon && <div className="mb-3 text-ink-200 dark:text-dark-500">{icon}</div>}
      <h3 className="font-display text-base font-bold text-ink dark:text-gray-300">{title}</h3>
      {description && (
        <p className="mt-1 max-w-xs text-sm font-mono text-ink-300 dark:text-gray-600">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
