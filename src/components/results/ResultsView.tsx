import React from 'react';
import { Award, Home, RotateCcw, Scale, Trophy } from 'lucide-react';
import { useGame } from '../../context/GameContext';
import { buildBoardTopology } from '../../engine/boardEngine';

export const ResultsView: React.FC = () => {
  const { lastCompletedGame, newlyUnlocked, rematch, navigate } = useGame();

  if (!lastCompletedGame) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          No Match Results Available
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Complete a match to view the territory breakdown.
        </p>
        <button
          type="button"
          onClick={() => navigate('lobby')}
          className="rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-bold text-slate-950 cursor-pointer"
        >
          Return to Lobby
        </button>
      </main>
    );
  }

  const { config, scores, winner } = lastCompletedGame;
  const topology = buildBoardTopology(config.boardSize);
  const isDraw = winner === 'draw';
  const winnerId = winner === 1 || winner === 2 ? winner : 1;
  const loserId = winnerId === 1 ? 2 : 1;

  const headline = isDraw
    ? 'Match Drawn'
    : `${config.playerNames[winnerId]} Claims Victory`;

  const subtitle = isDraw
    ? 'Both tacticians claimed equal territory across the grid.'
    : `${config.playerNames[winnerId]} controlled ${scores[winnerId]} of ${topology.boxCount} boxes.`;

  const modeLabel =
    config.mode === 'ai'
      ? `vs Computer (${
          config.difficulty.charAt(0).toUpperCase() + config.difficulty.slice(1)
        })`
      : 'Local Multiplayer';

  return (
    <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 shadow-2xl space-y-8">
        {/* Outcome Banner */}
        <div className="text-center space-y-3">
          <div
            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
              isDraw
                ? 'bg-slate-500/15 text-[var(--text-secondary)]'
                : winnerId === 1
                  ? 'bg-cyan-400/15 text-cyan-400'
                  : 'bg-violet-400/15 text-violet-400'
            }`}
          >
            {isDraw ? (
              <Scale className="h-7 w-7" />
            ) : (
              <Trophy className="h-7 w-7" />
            )}
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)] text-balance">
            {headline}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">{subtitle}</p>
        </div>

        {/* Score Comparison */}
        <div className="grid grid-cols-2 gap-4">
          <div
            className={`rounded-xl border p-4 sm:p-5 text-center ${
              !isDraw && winnerId === 1
                ? 'border-cyan-400 bg-cyan-400/10'
                : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/40'
            }`}
          >
            <div className="text-xs font-medium text-cyan-400">
              {!isDraw && winnerId === 1 ? 'Winner' : isDraw ? 'Player 1' : 'Runner-Up'}
            </div>
            <div className="mt-1 font-display text-base font-semibold text-[var(--text-primary)] truncate">
              {config.playerNames[1]}
            </div>
            <div className="mt-2 font-mono-tabular text-4xl font-bold text-[var(--text-primary)]">
              {scores[1]}
            </div>
          </div>

          <div
            className={`rounded-xl border p-4 sm:p-5 text-center ${
              !isDraw && winnerId === 2
                ? 'border-violet-400 bg-violet-400/10'
                : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/40'
            }`}
          >
            <div className="text-xs font-medium text-violet-400">
              {!isDraw && winnerId === 2 ? 'Winner' : isDraw ? 'Player 2' : 'Runner-Up'}
            </div>
            <div className="mt-1 font-display text-base font-semibold text-[var(--text-primary)] truncate">
              {config.playerNames[2]}
            </div>
            <div className="mt-2 font-mono-tabular text-4xl font-bold text-[var(--text-primary)]">
              {scores[2]}
            </div>
          </div>
        </div>

        {/* Match Metadata */}
        <div className="grid grid-cols-3 divide-x divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/40 py-3 text-center">
          <div className="px-2">
            <div className="text-[11px] text-[var(--text-muted)]">Mode</div>
            <div className="mt-0.5 text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
              {modeLabel}
            </div>
          </div>
          <div className="px-2">
            <div className="text-[11px] text-[var(--text-muted)]">Board Size</div>
            <div className="mt-0.5 font-mono-tabular text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
              {config.boardSize} × {config.boardSize}
            </div>
          </div>
          <div className="px-2">
            <div className="text-[11px] text-[var(--text-muted)]">Margin</div>
            <div className="mt-0.5 font-mono-tabular text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
              {isDraw
                ? '0'
                : `+${Math.abs(scores[winnerId] - scores[loserId])} boxes`}
            </div>
          </div>
        </div>

        {/* Newly Unlocked Achievements */}
        {newlyUnlocked.length > 0 && (
          <div className="rounded-xl border border-amber-400/40 bg-amber-400/10 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
              <Award className="h-4 w-4" />
              <span>
                {newlyUnlocked.length} Achievement
                {newlyUnlocked.length > 1 ? 's' : ''} Unlocked
              </span>
            </div>
            <div className="space-y-1.5">
              {newlyUnlocked.map((ach) => (
                <div
                  key={ach.id}
                  className="text-sm text-[var(--text-primary)] flex items-center justify-between gap-2"
                >
                  <span className="font-semibold">{ach.title}</span>
                  <span className="text-xs text-[var(--text-secondary)]">
                    {ach.description}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            data-start="true"
            onClick={rematch}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-6 py-3 text-sm font-bold text-slate-950 hover:bg-cyan-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4" />
            Rematch
          </button>

          <button
            type="button"
            onClick={() => navigate('lobby')}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
          >
            <Home className="h-4 w-4" />
            Return to Lobby
          </button>
        </div>
      </div>
    </main>
  );
};
