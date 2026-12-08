import React, { useState } from 'react';
import { Award, Lock, Trash2, Trophy } from 'lucide-react';
import { useGame } from '../../context/GameContext';
import { ACHIEVEMENTS } from '../../utils/achievements';
import { ConfirmModal } from '../common/ConfirmModal';

export const StatisticsView: React.FC = () => {
  const { stats, achievements, resetStats } = useGame();
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const unlockedCount = Object.values(achievements).filter(Boolean).length;
  const winWidth =
    stats.totalGames > 0 ? (stats.wins / stats.totalGames) * 100 : 0;
  const drawWidth =
    stats.totalGames > 0 ? (stats.draws / stats.totalGames) * 100 : 0;
  const lossWidth =
    stats.totalGames > 0 ? (stats.losses / stats.totalGames) * 100 : 0;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[var(--text-primary)]">
            Statistics &amp; Achievements
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Completed match performance and earned milestones stored locally on
            this device.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setConfirmResetOpen(true)}
          disabled={stats.totalGames === 0}
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/10 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Reset Statistics
        </button>
      </div>

      {/* Primary KPI Grid */}
      <section
        aria-label="Key metrics"
        className="grid grid-cols-2 gap-4 sm:grid-cols-4"
      >
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <div className="text-xs text-[var(--text-muted)]">Total Matches</div>
          <div className="mt-2 font-mono-tabular text-3xl font-bold text-[var(--text-primary)]">
            {stats.totalGames}
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <div className="text-xs text-[var(--text-muted)]">Win Rate</div>
          <div className="mt-2 font-mono-tabular text-3xl font-bold text-cyan-400">
            {stats.winRate}%
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <div className="text-xs text-[var(--text-muted)]">Highest Score</div>
          <div className="mt-2 font-mono-tabular text-3xl font-bold text-[var(--text-primary)]">
            {stats.highestScore}
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <div className="text-xs text-[var(--text-muted)]">
            Total Boxes Claimed
          </div>
          <div className="mt-2 font-mono-tabular text-3xl font-bold text-violet-400">
            {stats.totalBoxesClaimed}
          </div>
        </div>
      </section>

      {/* Win-Rate Breakdown + Mode Split */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Outcome Distribution
            </h2>
            <span className="font-mono-tabular text-xs text-[var(--text-muted)]">
              {stats.wins}W · {stats.draws}D · {stats.losses}L
            </span>
          </div>

          <div
            className="h-3.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-elevated)] flex"
            role="img"
            aria-label={`Wins ${stats.wins}, Draws ${stats.draws}, Losses ${stats.losses}`}
          >
            {stats.totalGames > 0 && (
              <>
                <div
                  className="h-full bg-cyan-400 transition-all duration-300"
                  style={{ width: `${winWidth}%` }}
                />
                <div
                  className="h-full bg-slate-400 transition-all duration-300"
                  style={{ width: `${drawWidth}%` }}
                />
                <div
                  className="h-full bg-violet-400 transition-all duration-300"
                  style={{ width: `${lossWidth}%` }}
                />
              </>
            )}
          </div>

          <div className="grid grid-cols-3 gap-4 pt-1 text-xs">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[var(--text-muted)]">
                <span className="h-2.5 w-2.5 rounded-xs bg-cyan-400" />
                <span>Wins</span>
              </div>
              <div className="font-mono-tabular text-lg font-bold text-[var(--text-primary)]">
                {stats.wins}
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[var(--text-muted)]">
                <span className="h-2.5 w-2.5 rounded-xs bg-slate-400" />
                <span>Draws</span>
              </div>
              <div className="font-mono-tabular text-lg font-bold text-[var(--text-primary)]">
                {stats.draws}
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[var(--text-muted)]">
                <span className="h-2.5 w-2.5 rounded-xs bg-violet-400" />
                <span>Losses</span>
              </div>
              <div className="font-mono-tabular text-lg font-bold text-[var(--text-primary)]">
                {stats.losses}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5">
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Mode Breakdown
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <div>
                <div className="text-sm font-medium text-[var(--text-primary)]">
                  vs Computer
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  Single-player tactical matches
                </div>
              </div>
              <div className="font-mono-tabular text-xl font-bold text-cyan-400">
                {stats.aiGames}
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-[var(--text-primary)]">
                  Local Multiplayer
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  Pass-and-play matches
                </div>
              </div>
              <div className="font-mono-tabular text-xl font-bold text-violet-400">
                {stats.localGames}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Achievements */}
      <section aria-labelledby="achievements-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2
            id="achievements-heading"
            className="font-display text-xl font-semibold text-[var(--text-primary)]"
          >
            Achievements
          </h2>
          <span className="font-mono-tabular text-sm text-[var(--text-secondary)]">
            {unlockedCount} / {ACHIEVEMENTS.length} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ACHIEVEMENTS.map((ach) => {
            const unlockedAt = achievements[ach.id];
            const isUnlocked = unlockedAt !== undefined;
            return (
              <div
                key={ach.id}
                data-achievement={ach.id}
                data-unlocked={isUnlocked ? 'true' : 'false'}
                className={`rounded-xl border p-5 transition-colors ${
                  isUnlocked
                    ? 'border-cyan-400/50 bg-[var(--bg-surface)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]/55 opacity-75'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                      isUnlocked
                        ? 'bg-cyan-400/15 text-cyan-400'
                        : 'bg-[var(--bg-surface-elevated)] text-[var(--text-muted)]'
                    }`}
                  >
                    {isUnlocked ? (
                      <Award className="h-5 w-5" />
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      isUnlocked ? 'text-cyan-400' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {isUnlocked ? 'Unlocked' : 'Locked'}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-base font-semibold text-[var(--text-primary)]">
                  {ach.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {ach.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Match History */}
      <section aria-labelledby="history-heading" className="space-y-4">
        <h2
          id="history-heading"
          className="font-display text-xl font-semibold text-[var(--text-primary)]"
        >
          Match History
        </h2>

        {stats.recentMatches.length === 0 ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
            <Trophy className="mx-auto h-7 w-7 text-[var(--text-muted)]" />
            <p className="mt-3 text-sm font-medium text-[var(--text-primary)]">
              No completed games recorded
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Abandoned matches are excluded. Complete a match to log your
              results.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
            {stats.recentMatches.map((m) => {
              const resultLabel =
                m.winner === 'draw'
                  ? 'Draw'
                  : m.winner === 1
                    ? `${m.playerNames[1]} Won`
                    : `${m.playerNames[2]} Won`;
              return (
                <div
                  key={m.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 text-sm"
                >
                  <div className="space-y-0.5">
                    <div className="font-semibold text-[var(--text-primary)]">
                      {resultLabel}
                    </div>
                    <div className="text-xs text-[var(--text-muted)]">
                      {m.playerNames[1]} vs {m.playerNames[2]} · {m.boardSize}×
                      {m.boardSize} ·{' '}
                      {m.mode === 'ai'
                        ? `Computer (${m.difficulty})`
                        : 'Local 2P'}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono-tabular text-base font-bold text-[var(--text-primary)]">
                      {m.scores[1]} – {m.scores[2]}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {new Date(m.completedAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <ConfirmModal
        open={confirmResetOpen}
        title="Reset All Statistics?"
        description="This permanently clears your match history, win rate, and score records. Unlocked achievements remain intact unless you wipe all local data in Settings."
        onClose={() => setConfirmResetOpen(false)}
        actions={[
          {
            label: 'Cancel',
            variant: 'secondary',
            onClick: () => setConfirmResetOpen(false),
          },
          {
            label: 'Reset Statistics',
            variant: 'danger',
            onClick: () => {
              resetStats();
              setConfirmResetOpen(false);
            },
          },
        ]}
      />
    </main>
  );
};
