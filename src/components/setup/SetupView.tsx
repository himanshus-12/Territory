import React, { useState } from 'react';
import { ArrowLeft, Cpu, Play, Users } from 'lucide-react';
import { useGame } from '../../context/GameContext';
import { getBoardMetrics } from '../../engine/boardEngine';
import type { AIDifficulty, BoardSize, GameMode } from '../../types/game';

const BOARD_SIZES: BoardSize[] = [4, 6, 8];
const DIFFICULTIES: { id: AIDifficulty; label: string; summary: string }[] = [
  {
    id: 'easy',
    label: 'Easy',
    summary: 'Relaxed pace with occasional missed captures and openings.',
  },
  {
    id: 'medium',
    label: 'Medium',
    summary: 'Captures open boxes and avoids obvious 3-sided giveaways.',
  },
  {
    id: 'hard',
    label: 'Hard',
    summary: 'Chain evaluation, double-cross tactics, and alpha-beta search.',
  },
];

export const SetupView: React.FC = () => {
  const { settings, startNewGame, navigate } = useGame();

  const [mode, setMode] = useState<GameMode>(settings.defaultGameMode);
  const [boardSize, setBoardSize] = useState<BoardSize>(
    settings.defaultBoardSize
  );
  const [difficulty, setDifficulty] = useState<AIDifficulty>(
    settings.defaultDifficulty
  );
  const [player1Name, setPlayer1Name] = useState(
    settings.playerDisplayName || 'Player 1'
  );
  const [player2Name, setPlayer2Name] = useState('Player 2');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startNewGame({
      boardSize,
      mode,
      difficulty,
      playerNames: {
        1: player1Name.trim() || 'Player 1',
        2:
          mode === 'ai'
            ? `TERRITORY AI (${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)})`
            : player2Name.trim() || 'Player 2',
      },
    });
  };

  const metrics = getBoardMetrics(boardSize);

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="mb-6">
        <button
          type="button"
          onClick={() => navigate('lobby')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Lobby
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-8 shadow-xl"
      >
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            Configure Match
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Select your opponent, grid dimensions, and player identities before
            entering the arena.
          </p>
        </div>

        {/* Game Mode */}
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-[var(--text-primary)]">
            Game Mode
          </legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setMode('ai')}
              aria-pressed={mode === 'ai'}
              className={`flex items-start gap-3.5 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                mode === 'ai'
                  ? 'border-cyan-400 bg-cyan-400/10'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/40 hover:border-[var(--text-muted)]'
              }`}
            >
              <Cpu
                className={`h-5 w-5 mt-0.5 shrink-0 ${
                  mode === 'ai' ? 'text-cyan-400' : 'text-[var(--text-muted)]'
                }`}
              />
              <div>
                <div className="text-sm font-semibold text-[var(--text-primary)]">
                  Player vs Computer
                </div>
                <div className="mt-1 text-xs text-[var(--text-muted)]">
                  Challenge the tactical AI across three skill tiers.
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setMode('local')}
              aria-pressed={mode === 'local'}
              className={`flex items-start gap-3.5 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                mode === 'local'
                  ? 'border-violet-400 bg-violet-400/10'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/40 hover:border-[var(--text-muted)]'
              }`}
            >
              <Users
                className={`h-5 w-5 mt-0.5 shrink-0 ${
                  mode === 'local'
                    ? 'text-violet-400'
                    : 'text-[var(--text-muted)]'
                }`}
              />
              <div>
                <div className="text-sm font-semibold text-[var(--text-primary)]">
                  Local Multiplayer
                </div>
                <div className="mt-1 text-xs text-[var(--text-muted)]">
                  Head-to-head strategy on the same screen.
                </div>
              </div>
            </button>
          </div>
        </fieldset>

        {/* AI Difficulty */}
        {mode === 'ai' && (
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-[var(--text-primary)]">
              Computer Difficulty
            </legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {DIFFICULTIES.map((diff) => {
                const selected = difficulty === diff.id;
                return (
                  <button
                    key={diff.id}
                    type="button"
                    onClick={() => setDifficulty(diff.id)}
                    aria-pressed={selected}
                    className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-cyan-400 bg-cyan-400/10'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/40 hover:border-[var(--text-muted)]'
                    }`}
                  >
                    <div className="text-sm font-semibold text-[var(--text-primary)]">
                      {diff.label}
                    </div>
                    <div className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                      {diff.summary}
                    </div>
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        {/* Board Size */}
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-[var(--text-primary)]">
            Board Dimensions
          </legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {BOARD_SIZES.map((size) => {
              const info = getBoardMetrics(size);
              const selected = boardSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => setBoardSize(size)}
                  aria-pressed={selected}
                  className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'border-cyan-400 bg-cyan-400/10'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/40 hover:border-[var(--text-muted)]'
                  }`}
                >
                  <div className="font-display text-lg font-bold text-[var(--text-primary)]">
                    {size} × {size} Dots
                  </div>
                  <div className="mt-1 font-mono-tabular text-xs text-[var(--text-muted)]">
                    {info.boxes} boxes · {info.edges} edges
                  </div>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Player Names */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="p1-name-input"
              className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
            >
              Player 1 Name (Cyan)
            </label>
            <input
              id="p1-name-input"
              type="text"
              maxLength={24}
              value={player1Name}
              onChange={(e) => setPlayer1Name(e.target.value)}
              placeholder="Player 1"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-cyan-400 focus:outline-none"
            />
          </div>

          {mode === 'local' && (
            <div>
              <label
                htmlFor="p2-name-input"
                className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
              >
                Player 2 Name (Violet)
              </label>
              <input
                id="p2-name-input"
                type="text"
                maxLength={24}
                value={player2Name}
                onChange={(e) => setPlayer2Name(e.target.value)}
                placeholder="Player 2"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-violet-400 focus:outline-none"
              />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-6">
          <div className="text-xs text-[var(--text-muted)] font-mono-tabular">
            {metrics.dots} dots · {metrics.edges} edges · {metrics.boxes} boxes
          </div>
          <button
            type="submit"
            data-start="true"
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-6 py-3 text-sm font-bold text-slate-950 hover:bg-cyan-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Play className="h-4 w-4 fill-current" />
            Start Match
          </button>
        </div>
      </form>
    </main>
  );
};
