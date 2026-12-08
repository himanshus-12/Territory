import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ConfirmAction {
  label: string;
  variant?: 'primary' | 'danger' | 'secondary';
  onClick: () => void;
}

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  actions: ConfirmAction[];
  onClose: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  description,
  actions,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <h2
            id="confirm-modal-title"
            className="font-display text-xl font-semibold text-[var(--text-primary)]"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)] transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          {description}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          {actions.map((action) => {
            const base =
              'px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer';
            const style =
              action.variant === 'danger'
                ? 'bg-rose-600 text-white hover:bg-rose-500'
                : action.variant === 'primary'
                  ? 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] hover:opacity-90';
            return (
              <button
                key={action.label}
                type="button"
                onClick={action.onClick}
                className={`${base} ${style}`}
              >
                {action.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
