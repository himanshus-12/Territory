import React from 'react';
import { Cpu, User } from 'lucide-react';
import type { PlayerId } from '../../types/game';

interface PlayerCardProps {
  player: PlayerId;
  name: string;
  score: number;
  isActive: boolean;
  isAI?: boolean;
  isThinking?: boolean;
}

export const PlayerCard: React.FC<PlayerCardProps> = ({
  player,
  name,
  score,
  isActive,
  isAI = false,
  isThinking = false,
}) => {
  const isP1 = player === 1;
  const accentBorder = isActive
    ? isP1
      ? 'border-cyan-400 shadow-[0_0_24px_-8px_rgba(34,211,238,0.45)]'
      : 'border-violet-400 shadow-[0_0_24px_-8px_rgba(167,139,250,0.45)]'
    : 'border-[var(--border-subtle)]';

  const statusLabel = isActive
    ? isThinking
      ? 'Calculating'
      : 'Active Turn'
    : 'Waiting';

  return (
    <div
      data-testid={`player-card-${player}`}
      data-active={isActive ? 'true' : 'false'}
      className={`rounded-xl border bg-[var(--bg-surface)] px-4 py-3.5 transition-all duration-200 ${accentBorder}`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
              isP1
                ? 'bg-cyan-400/15 text-cyan-400'
                : 'bg-violet-400/15 text-violet-400'
            }`}
          >
            {isAI ? <Cpu className="h-4 w-4" /> : <User className="h-4 w-4" />}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className={`h-2.5 w-2.5 rounded-xs shrink-0 ${
                  isP1 ? 'bg-cyan-400' : 'bg-violet-400'
                }`}
                aria-hidden="true"
              />
              <span className="truncate font-display text-sm sm:text-base font-semibold text-[var(--text-primary)]">
                {name}
              </span>
            </div>
            <div
              className={`mt-0.5 text-xs font-medium ${
                isActive
                  ? isP1
                    ? 'text-cyan-400'
                    : 'text-violet-400'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              {statusLabel}
            </div>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="text-[11px] text-[var(--text-muted)]">Score</div>
          <div
            data-testid={`player-score-${player}`}
            className="font-mono-tabular text-2xl sm:text-3xl font-bold leading-none text-[var(--text-primary)]"
          >
            {score}
          </div>
        </div>
      </div>
    </div>
  );
};
