import React, { useEffect, useMemo, useState } from 'react';
import {
  LogOut,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useGame } from '../../context/GameContext';
import { buildBoardTopology } from '../../engine/boardEngine';
import { GameBoard } from '../board/GameBoard';
import { ConfirmModal } from '../common/ConfirmModal';
import { TerritoryLogo } from '../common/TerritoryLogo';
import { PauseModal } from './PauseModal';
import { PlayerCard } from './PlayerCard';

export const GameView: React.FC = () => {
  const {
    activeGame,
    isAIThinking,
    settings,
    playEdge,
    togglePause,
    setPaused,
    restartGame,
    exitToLobby,
    updateSettings,
    navigate,
  } = useGame();

  const [confirmExitOpen, setConfirmExitOpen] = useState(false);
  const [confirmRestartOpen, setConfirmRestartOpen] = useState(false);

  const topology = useMemo(
    () =>
      activeGame
        ? buildBoardTopology(activeGame.config.boardSize)
        : buildBoardTopology(4),
    [activeGame]
  );

  // Keyboard shortcuts: Escape / P for Pause, M for Mute
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (confirmExitOpen || confirmRestartOpen) return;
      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        e.preventDefault();
        togglePause();
      } else if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        updateSettings({ soundEnabled: !settings.soundEnabled });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    confirmExitOpen,
    confirmRestartOpen,
    settings.soundEnabled,
    togglePause,
    updateSettings,
  ]);

  if (!activeGame) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          No Active Match
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Start a new game from Setup or return to the Lobby.
        </p>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('setup')}
            className="rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-bold text-slate-950 cursor-pointer"
          >
            New Match
          </button>
          <button
            type="button"
            onClick={() => navigate('lobby')}
            className="rounded-xl border border-[var(--border-subtle)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] cursor-pointer"
          >
            Lobby
          </button>
        </div>
      </main>
    );
  }

  const claimedTotal = activeGame.scores[1] + activeGame.scores[2];
  const remainingBoxes = topology.boxCount - claimedTotal;
  const p1Percent = (activeGame.scores[1] / topology.boxCount) * 100;
  const p2Percent = (activeGame.scores[2] / topology.boxCount) * 100;

  const boardLocked =
    activeGame.isPaused ||
    activeGame.isFinished ||
    (activeGame.config.mode === 'ai' && activeGame.currentPlayer === 2);

  const modeLabel =
    activeGame.config.mode === 'ai'
      ? `vs Computer · ${
          activeGame.config.difficulty.charAt(0).toUpperCase() +
          activeGame.config.difficulty.slice(1)
        }`
      : 'Local Multiplayer';

  const statusText = activeGame.isPaused
    ? 'Paused'
    : isAIThinking
      ? 'Computer Thinking...'
      : activeGame.lastClaimedBoxIds.length > 0
        ? `${activeGame.config.playerNames[activeGame.currentPlayer]} Claimed ${
            activeGame.lastClaimedBoxIds.length
          } Box${activeGame.lastClaimedBoxIds.length > 1 ? 'es' : ''} · Bonus Turn`
        : `${activeGame.config.playerNames[activeGame.currentPlayer]}'s Turn`;

  const contextualHint = activeGame.isPaused
    ? 'Game is paused. Resume to continue claiming edges.'
    : isAIThinking
      ? 'Evaluating chains and optimal placements...'
      : activeGame.lastClaimedBoxIds.length > 0
        ? 'Completing a box grants an immediate extra turn.'
        : 'Click or tap any dashed edge to claim a line between two nodes.';

  const handleExitClick = () => {
    if (activeGame.moveCount === 0 || activeGame.isFinished) {
      exitToLobby(true);
      return;
    }
    setConfirmExitOpen(true);
  };

  const handleRestartClick = () => {
    if (activeGame.moveCount === 0) {
      restartGame();
      return;
    }
    setConfirmRestartOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Compact Game Top Bar */}
      <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3">
          <div className="flex items-center gap-4 min-w-0">
            <TerritoryLogo compact />
            <div className="hidden sm:flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <span className="font-medium text-[var(--text-primary)]">
                {modeLabel}
              </span>
              <span aria-hidden="true" className="text-[var(--text-muted)]">
                ·
              </span>
              <span className="font-mono-tabular">
                {activeGame.config.boardSize} × {activeGame.config.boardSize}
              </span>
              <span aria-hidden="true" className="text-[var(--text-muted)]">
                ·
              </span>
              <span
                data-testid="game-status-text"
                className={
                  activeGame.currentPlayer === 1
                    ? 'text-cyan-400 font-medium'
                    : 'text-violet-400 font-medium'
                }
              >
                {statusText}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                updateSettings({ soundEnabled: !settings.soundEnabled })
              }
              aria-label={settings.soundEnabled ? 'Mute sound' : 'Enable sound'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              {settings.soundEnabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={togglePause}
              aria-label={activeGame.isPaused ? 'Resume game' : 'Pause game'}
              className="inline-flex h-9 sm:h-auto items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 sm:px-3 sm:py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {activeGame.isPaused ? (
                <>
                  <Play className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Resume</span>
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Pause</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleRestartClick}
              aria-label="Restart game"
              className="inline-flex h-9 sm:h-auto items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 sm:px-3 sm:py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Restart</span>
            </button>

            <button
              type="button"
              onClick={handleExitClick}
              aria-label="Exit to lobby"
              className="inline-flex h-9 sm:h-auto items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 sm:px-3 sm:py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-rose-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Exit</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Arena */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6 lg:py-8 flex flex-col justify-between gap-6">
        {/* Mobile Status Line */}
        <div className="sm:hidden flex items-center justify-between text-xs text-[var(--text-secondary)]">
          <span>
            {modeLabel} · {activeGame.config.boardSize}×
            {activeGame.config.boardSize}
          </span>
          <span
            className={
              activeGame.currentPlayer === 1
                ? 'text-cyan-400 font-semibold'
                : 'text-violet-400 font-semibold'
            }
          >
            {activeGame.isPaused
              ? 'Paused'
              : isAIThinking
                ? 'AI Thinking'
                : `${activeGame.config.playerNames[activeGame.currentPlayer]}'s Turn`}
          </span>
        </div>

        {/* Players + Board Layout */}
        <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-12">
          <div className="lg:col-span-3 order-1">
            <PlayerCard
              player={1}
              name={activeGame.config.playerNames[1]}
              score={activeGame.scores[1]}
              isActive={activeGame.currentPlayer === 1 && !activeGame.isPaused}
            />
          </div>

          <div className="lg:col-span-6 order-3 lg:order-2">
            <GameBoard
              topology={topology}
              selectedEdges={activeGame.selectedEdges}
              boxOwners={activeGame.boxOwners}
              currentPlayer={activeGame.currentPlayer}
              playerNames={activeGame.config.playerNames}
              lastEdgeId={activeGame.lastEdgeId}
              lastClaimedBoxIds={activeGame.lastClaimedBoxIds}
              disabled={boardLocked}
              onSelectEdge={playEdge}
            />
          </div>

          <div className="lg:col-span-3 order-2 lg:order-3">
            <PlayerCard
              player={2}
              name={activeGame.config.playerNames[2]}
              score={activeGame.scores[2]}
              isActive={activeGame.currentPlayer === 2 && !activeGame.isPaused}
              isAI={activeGame.config.mode === 'ai'}
              isThinking={isAIThinking}
            />
          </div>
        </div>

        {/* Bottom Progress & Contextual Bar */}
        <section
          aria-label="Board progress"
          className="mx-auto w-full max-w-2xl rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5 space-y-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-3 font-mono-tabular text-[var(--text-primary)]">
              <span>
                Claimed: <strong>{claimedTotal}</strong> / {topology.boxCount}
              </span>
              <span className="text-[var(--text-muted)]" aria-hidden="true">
                ·
              </span>
              <span className="text-[var(--text-secondary)]">
                Remaining: <strong>{remainingBoxes}</strong>
              </span>
            </div>
            <span className="text-[var(--text-muted)]">{contextualHint}</span>
          </div>

          <div
            className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-elevated)] flex"
            role="progressbar"
            aria-valuenow={claimedTotal}
            aria-valuemin={0}
            aria-valuemax={topology.boxCount}
            aria-label="Boxes claimed progress"
          >
            <div
              className="h-full bg-cyan-400 transition-all duration-300"
              style={{ width: `${p1Percent}%` }}
            />
            <div
              className="h-full bg-violet-400 transition-all duration-300"
              style={{ width: `${p2Percent}%` }}
            />
          </div>
        </section>
      </main>

      <PauseModal
        open={activeGame.isPaused && !confirmExitOpen && !confirmRestartOpen}
        onResume={() => setPaused(false)}
        onRestart={() => {
          setPaused(false);
          restartGame();
        }}
        onSaveAndExit={() => exitToLobby(false)}
        onAbandon={() => exitToLobby(true)}
      />

      <ConfirmModal
        open={confirmRestartOpen}
        title="Restart Current Match?"
        description="This will reset all claimed lines and scores to zero for this board."
        onClose={() => setConfirmRestartOpen(false)}
        actions={[
          {
            label: 'Keep Playing',
            variant: 'secondary',
            onClick: () => setConfirmRestartOpen(false),
          },
          {
            label: 'Restart Match',
            variant: 'primary',
            onClick: () => {
              setConfirmRestartOpen(false);
              restartGame();
            },
          },
        ]}
      />

      <ConfirmModal
        open={confirmExitOpen}
        title="Leave Active Match?"
        description="You can save your current board progress to resume later from the Lobby, or abandon this match entirely."
        onClose={() => setConfirmExitOpen(false)}
        actions={[
          {
            label: 'Cancel',
            variant: 'secondary',
            onClick: () => setConfirmExitOpen(false),
          },
          {
            label: 'Abandon Match',
            variant: 'danger',
            onClick: () => {
              setConfirmExitOpen(false);
              exitToLobby(true);
            },
          },
          {
            label: 'Save & Exit',
            variant: 'primary',
            onClick: () => {
              setConfirmExitOpen(false);
              exitToLobby(false);
            },
          },
        ]}
      />
    </div>
  );
};
