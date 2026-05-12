import { useEffect } from "react";

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  hint?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  message,
  hint,
  confirmLabel = "Desmarcar",
  cancelLabel = "Cancelar",
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onCancel();
      if (e.key === "Enter") onConfirm();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onCancel, onConfirm]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/50 dark:bg-black/60 backdrop-blur-[2px]"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="stamp-card bg-paper dark:bg-dark-800 mx-4 mb-4 sm:mb-0 w-full max-w-sm p-5 animate-pop"
        style={{ borderRadius: "4px" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-[9px] font-bold uppercase tracking-[0.28em] text-ink-400 dark:text-gray-600 mb-2">
          Confirmar
        </div>
        <h3 className="font-display text-xl font-bold text-ink dark:text-gray-100 leading-tight">
          {title}
        </h3>
        <p className="mt-2 text-sm font-mono text-ink-500 dark:text-gray-400 leading-snug">
          {message}
        </p>
        {hint && (
          <p className="mt-1.5 text-[10px] font-mono text-ink-300 dark:text-gray-600 uppercase tracking-wider">
            {hint}
          </p>
        )}

        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="stamp-card-sm bg-paper dark:bg-dark-700 px-3 py-2.5 font-display text-sm font-bold text-ink dark:text-gray-200 transition-shadow hover:shadow-card-lg"
            style={{ borderRadius: "3px" }}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="stamp-card-sm bg-ink dark:bg-neon-500 px-3 py-2.5 font-display text-sm font-bold text-paper dark:text-dark-900 transition-shadow hover:shadow-card-lg"
            style={{ borderRadius: "3px" }}
            autoFocus
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
