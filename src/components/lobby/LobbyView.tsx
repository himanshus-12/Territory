import React, { useEffect } from 'react';
import { Cpu, Play, RotateCcw, Trophy, Users } from 'lucide-react';
import { useGame } from '../../context/GameContext';
import { ACHIEVEMENTS } from '../../utils/achievements';
import { BoardPreview } from './BoardPreview';

export const LobbyView: React.FC = () => {
  const {
    activeGame,
    stats,
    achievements,
    settings,
    navigate,
    startNewGame,
    continueSavedGame,
  } = useGame();

  // Keyboard start shortcut on Title/Lobby when no interactive element is focused
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const activeTag = document.activeElement?.tagName;
      if (activeTag && activeTag !== 'BODY') return;
      e.preventDefault();
      if (activeGame && !activeGame.isFinished) {
        continueSavedGame();
      } else {
        navigate('setup');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeGame, continueSavedGame, navigate]);

  const unlockedCount = Object.values(achievements).filter(Boolean).length;

  const quickStartAI = () => {
    startNewGame({
      boardSize: settings.defaultBoardSize,
      mode: 'ai',
      difficulty: settings.defaultDifficulty,
      playerNames: {
        1: settings.playerDisplayName || 'Player 1',
        2: 'TERRITORY AI',
      },
    });
  };

  const quickStartLocal = () => {
    startNewGame({
      boardSize: settings.defaultBoardSize,
      mode: 'local',
      difficulty: settings.defaultDifficulty,
      playerNames: {
        1: settings.playerDisplayName || 'Player 1',
        2: 'Player 2',
      },
    });
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12 space-y-12">
      {/* Hero Split */}
      <section className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <p className="text-sm font-medium tracking-wide text-cyan-400">
              Precision Dots &amp; Boxes Strategy
            </p>
            <h1 className="font-display text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-6xl text-balance">
              Every line claims a legacy.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
              Connect adjacent nodes, complete enclosures to earn bonus turns,
              and control chain sacrifices across 4 × 4, 6 × 6, and 8 × 8 tactical
              grids.
            </p>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <button
              type="button"
              data-start="true"
              onClick={() => navigate('setup')}
              className="inline-flex items-center gap-2.5 rounded-xl bg-cyan-400 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 hover:bg-cyan-300 active:scale-[0.99] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              Play Now
            </button>

            {activeGame && !activeGame.isFinished && (
              <button
                type="button"
                onClick={continueSavedGame}
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/50 bg-cyan-400/10 px-5 py-3.5 text-sm font-semibold text-cyan-300 hover:bg-cyan-400/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Continue Game ({activeGame.config.boardSize}×
                {activeGame.config.boardSize} · {activeGame.scores[1]}–
                {activeGame.scores[2]})
              </button>
            )}
          </div>

          {/* Quick Mode Access */}
          <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2 max-w-xl">
            <button
              type="button"
              onClick={quickStartAI}
              className="group flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5 text-left hover:border-cyan-400/45 transition-colors cursor-pointer"
            >
              <div>
                <div className="text-sm font-semibold text-[var(--text-primary)]">
                  Quick vs Computer
                </div>
                <div className="text-xs text-[var(--text-muted)] mt-0.5 capitalize">
                  {settings.defaultBoardSize}×{settings.defaultBoardSize} ·{' '}
                  {settings.defaultDifficulty} AI
                </div>
              </div>
              <Cpu className="h-5 w-5 text-cyan-400 shrink-0 group-hover:scale-105 transition-transform" />
            </button>

            <button
              type="button"
              onClick={quickStartLocal}
              className="group flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5 text-left hover:border-violet-400/45 transition-colors cursor-pointer"
            >
              <div>
                <div className="text-sm font-semibold text-[var(--text-primary)]">
                  Quick Local 2P
                </div>
                <div className="text-xs text-[var(--text-muted)] mt-0.5">
                  {settings.defaultBoardSize}×{settings.defaultBoardSize} · Same
                  Device
                </div>
              </div>
              <Users className="h-5 w-5 text-violet-400 shrink-0 group-hover:scale-105 transition-transform" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <BoardPreview />
        </div>
      </section>

      {/* Stats Summary Strip */}
      <section aria-labelledby="lobby-stats-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2
            id="lobby-stats-heading"
            className="font-display text-lg font-semibold text-[var(--text-primary)]"
          >
            Career Overview
          </h2>
          <button
            type="button"
            onClick={() => navigate('statistics')}
            className="text-sm font-medium text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer"
          >
            Full Statistics &amp; Achievements
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
            <div className="text-xs text-[var(--text-muted)]">Total Games</div>
            <div className="mt-1.5 font-mono-tabular text-2xl font-bold text-[var(--text-primary)]">
              {stats.totalGames}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
            <div className="text-xs text-[var(--text-muted)]">Win Rate</div>
            <div className="mt-1.5 font-mono-tabular text-2xl font-bold text-cyan-400">
              {stats.winRate}%
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
            <div className="text-xs text-[var(--text-muted)]">Best Score</div>
            <div className="mt-1.5 font-mono-tabular text-2xl font-bold text-[var(--text-primary)]">
              {stats.highestScore}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
            <div className="text-xs text-[var(--text-muted)]">Achievements</div>
            <div className="mt-1.5 font-mono-tabular text-2xl font-bold text-violet-400">
              {unlockedCount}/{ACHIEVEMENTS.length}
            </div>
          </div>
        </div>
      </section>

      {/* Recent Match History */}
      <section aria-labelledby="recent-matches-heading" className="space-y-4">
        <h2
          id="recent-matches-heading"
          className="font-display text-lg font-semibold text-[var(--text-primary)]"
        >
          Recent Matches
        </h2>

        {stats.recentMatches.length === 0 ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
            <Trophy className="mx-auto h-7 w-7 text-[var(--text-muted)]" />
            <p className="mt-3 text-sm font-medium text-[var(--text-primary)]">
              No completed matches yet
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Finish a game against the computer or in local multiplayer to
              record your match history.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
            {stats.recentMatches.slice(0, 5).map((match) => {
              const outcomeText =
                match.winner === 'draw'
                  ? 'Draw'
                  : match.winner === 1
                    ? `${match.playerNames[1]} Won`
                    : `${match.playerNames[2]} Won`;
              const outcomeClass =
                match.winner === 1
                  ? 'text-cyan-400'
                  : match.winner === 2
                    ? 'text-violet-400'
                    : 'text-[var(--text-secondary)]';
              return (
                <div
                  key={match.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 text-sm"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`font-semibold ${outcomeClass}`}>
                      {outcomeText}
                    </span>
                    <span className="text-[var(--text-muted)]" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-[var(--text-secondary)]">
                      {match.boardSize} × {match.boardSize}
                    </span>
                    <span className="text-[var(--text-muted)]" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-[var(--text-muted)] capitalize">
                      {match.mode === 'ai'
                        ? `vs AI (${match.difficulty})`
                        : 'Local 2P'}
                    </span>
                  </div>
                  <div className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                    {match.scores[1]} – {match.scores[2]}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
};
