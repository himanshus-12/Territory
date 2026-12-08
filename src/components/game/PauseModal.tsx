import React from 'react';
import { LogOut, Play, RotateCcw, Trash2 } from 'lucide-react';

interface PauseModalProps {
  open: boolean;
  onResume: () => void;
  onRestart: () => void;
  onSaveAndExit: () => void;
  onAbandon: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  open,
  onResume,
  onRestart,
  onSaveAndExit,
  onAbandon,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
    >
      <div className="w-full max-w-sm rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-2xl space-y-5">
        <div>
          <h2
            id="pause-modal-title"
            className="font-display text-2xl font-bold text-[var(--text-primary)]"
          >
            Match Paused
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Board interactions are locked while paused.
          </p>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 py-3 text-sm font-bold text-slate-950 hover:bg-cyan-300 transition-colors cursor-pointer"
          >
            <Play className="h-4 w-4 fill-current" />
            Resume Match
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:opacity-90 transition-opacity cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Restart Match
          </button>

          <button
            type="button"
            onClick={onSaveAndExit}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] px-4 py-2.5 text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Save &amp; Exit to Lobby
          </button>

          <button
            type="button"
            onClick={onAbandon}
            className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Abandon Saved Match
          </button>
        </div>
      </div>
    </div>
  );
};
