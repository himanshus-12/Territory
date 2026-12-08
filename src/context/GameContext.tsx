import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { selectAIMove } from '../engine/ai';
import { applyMove, createInitialGameState } from '../engine/gameRules';
import type {
  AchievementDefinition,
  AppScreen,
  GameConfig,
  GameSnapshot,
  PlayerStatistics,
  UnlockedAchievements,
  UserSettings,
} from '../types/game';
import { evaluateUnlockedAchievements } from '../utils/achievements';
import { playBoxClaimSound, playEdgeSound, playVictorySound } from '../utils/sound';
import {
  DEFAULT_SETTINGS,
  loadAchievements,
  loadActiveGame,
  loadSettings,
  loadStatistics,
  recordCompletedMatch,
  resetAllLocalData,
  resetStatisticsStorage,
  saveAchievements,
  saveActiveGame,
  saveSettings,
} from '../utils/storage';

interface GameContextValue {
  screen: AppScreen;
  navigate: (next: AppScreen) => void;
  activeGame: GameSnapshot | null;
  lastCompletedGame: GameSnapshot | null;
  newlyUnlocked: AchievementDefinition[];
  stats: PlayerStatistics;
  achievements: UnlockedAchievements;
  settings: UserSettings;
  isAIThinking: boolean;
  startNewGame: (config: GameConfig) => void;
  continueSavedGame: () => void;
  playEdge: (edgeId: string) => void;
  togglePause: () => void;
  setPaused: (paused: boolean) => void;
  restartGame: () => void;
  rematch: () => void;
  exitToLobby: (abandon: boolean) => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
  resetStats: () => void;
  resetAllData: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());
  const [stats, setStats] = useState<PlayerStatistics>(() => loadStatistics());
  const [achievements, setAchievements] = useState<UnlockedAchievements>(() =>
    loadAchievements()
  );
  const [isAutostart] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  });

  const [activeGame, setActiveGame] = useState<GameSnapshot | null>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        const s = loadSettings();
        return createInitialGameState({
          boardSize: s.defaultBoardSize,
          mode: s.defaultGameMode,
          difficulty: s.defaultDifficulty,
          playerNames: {
            1: s.playerDisplayName || 'Player 1',
            2: s.defaultGameMode === 'ai' ? 'TERRITORY AI' : 'Player 2',
          },
        });
      }
    }
    return loadActiveGame();
  });
  const [lastCompletedGame, setLastCompletedGame] = useState<GameSnapshot | null>(
    null
  );
  const [newlyUnlocked, setNewlyUnlocked] = useState<AchievementDefinition[]>([]);
  const [screen, setScreen] = useState<AppScreen>(() =>
    isAutostart ? 'game' : 'lobby'
  );
  const [isAIThinking, setIsAIThinking] = useState(false);

  const aiTimerRef = useRef<number | null>(null);
  const moveLockRef = useRef(false);

  const clearAITimer = useCallback(() => {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    setIsAIThinking(false);
  }, []);

  // Apply theme & reduced-motion attributes to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'light') {
      root.classList.remove('dark');
      root.removeAttribute('data-theme');
    } else {
      root.classList.add('dark');
      root.setAttribute('data-theme', settings.theme);
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const isReduced =
      settings.reducedMotion ||
      settings.animations === 'minimal' ||
      prefersReduced;
    root.setAttribute('data-reduced-motion', isReduced ? 'true' : 'false');
  }, [settings]);

  // Sync document.body.dataset.state for predictable game state tracking
  useEffect(() => {
    const stateValue =
      screen === 'lobby'
        ? 'title'
        : screen === 'game'
          ? activeGame?.isPaused
            ? 'paused'
            : 'playing'
          : screen === 'results'
            ? 'gameover'
            : screen;
    document.body.dataset.state = stateValue;
  }, [screen, activeGame?.isPaused]);

  // Persist active game whenever it updates
  useEffect(() => {
    saveActiveGame(activeGame);
  }, [activeGame]);

  const finalizeGame = useCallback(
    (finished: GameSnapshot) => {
      clearAITimer();
      setLastCompletedGame(finished);
      setActiveGame(null);
      saveActiveGame(null);

      setStats((prevStats) => {
        const nextStats = recordCompletedMatch(prevStats, finished);
        setAchievements((prevUnlocked) => {
          const { nextUnlocked: updated, newlyUnlocked: earned } =
            evaluateUnlockedAchievements(prevUnlocked, finished, nextStats);
          saveAchievements(updated);
          setNewlyUnlocked(earned);
          return updated;
        });
        return nextStats;
      });

      playVictorySound(settings.soundEnabled, finished.winner === 'draw');
      setScreen('results');
    },
    [clearAITimer, settings.soundEnabled]
  );

  const executeEdgeMove = useCallback(
    (edgeId: string, expectedPlayer?: 1 | 2) => {
      if (moveLockRef.current) return;
      moveLockRef.current = true;
      try {
        setActiveGame((current) => {
          if (!current || current.isPaused || current.isFinished) {
            return current;
          }
          if (expectedPlayer && current.currentPlayer !== expectedPlayer) {
            return current;
          }
          const result = applyMove(current, edgeId);
          if (!result.valid) {
            return current;
          }

          if (result.claimedBoxIds.length > 0) {
            playBoxClaimSound(
              settings.soundEnabled,
              result.claimedBoxIds.length,
              current.currentPlayer === 1
            );
          } else {
            playEdgeSound(settings.soundEnabled, current.currentPlayer === 1);
          }

          if (result.gameEnded) {
            window.setTimeout(() => finalizeGame(result.state), 340);
          }
          return result.state;
        });
      } finally {
        moveLockRef.current = false;
      }
    },
    [finalizeGame, settings.soundEnabled]
  );

  // Trigger AI move when it is Player 2's turn in AI mode
  useEffect(() => {
    if (
      screen !== 'game' ||
      !activeGame ||
      activeGame.isPaused ||
      activeGame.isFinished ||
      activeGame.config.mode !== 'ai' ||
      activeGame.currentPlayer !== 2
    ) {
      clearAITimer();
      return;
    }

    setIsAIThinking(true);
    const delay = activeGame.config.difficulty === 'hard' ? 460 : 380;
    const gameId = activeGame.id;
    const snapshot = activeGame;

    aiTimerRef.current = window.setTimeout(() => {
      aiTimerRef.current = null;
      const chosenEdge = selectAIMove(snapshot, snapshot.config.difficulty);
      setIsAIThinking(false);
      if (chosenEdge) {
        setActiveGame((latest) => {
          if (!latest || latest.id !== gameId || latest.isPaused || latest.isFinished) {
            return latest;
          }
          if (latest.currentPlayer !== 2) return latest;
          const res = applyMove(latest, chosenEdge);
          if (!res.valid) return latest;

          if (res.claimedBoxIds.length > 0) {
            playBoxClaimSound(
              settings.soundEnabled,
              res.claimedBoxIds.length,
              false
            );
          } else {
            playEdgeSound(settings.soundEnabled, false);
          }

          if (res.gameEnded) {
            window.setTimeout(() => finalizeGame(res.state), 360);
          }
          return res.state;
        });
      }
    }, delay);

    return () => {
      if (aiTimerRef.current !== null) {
        window.clearTimeout(aiTimerRef.current);
        aiTimerRef.current = null;
      }
    };
  }, [
    screen,
    activeGame,
    clearAITimer,
    finalizeGame,
    settings.soundEnabled,
  ]);

  const navigate = useCallback(
    (next: AppScreen) => {
      if (next !== 'game') {
        clearAITimer();
      }
      setScreen(next);
    },
    [clearAITimer]
  );

  const startNewGame = useCallback(
    (config: GameConfig) => {
      clearAITimer();
      const fresh = createInitialGameState(config);
      setActiveGame(fresh);
      setLastCompletedGame(null);
      setNewlyUnlocked([]);
      setScreen('game');
    },
    [clearAITimer]
  );

  const continueSavedGame = useCallback(() => {
    if (!activeGame || activeGame.isFinished) return;
    setScreen('game');
  }, [activeGame]);

  const playEdge = useCallback(
    (edgeId: string) => {
      if (!activeGame || activeGame.isPaused || activeGame.isFinished) return;
      if (activeGame.config.mode === 'ai' && activeGame.currentPlayer === 2) {
        return; // Prevent human click during AI turn
      }
      executeEdgeMove(edgeId, activeGame.currentPlayer);
    },
    [activeGame, executeEdgeMove]
  );

  const setPaused = useCallback(
    (paused: boolean) => {
      if (paused) clearAITimer();
      setActiveGame((prev) =>
        prev && !prev.isFinished ? { ...prev, isPaused: paused } : prev
      );
    },
    [clearAITimer]
  );

  const togglePause = useCallback(() => {
    setActiveGame((prev) => {
      if (!prev || prev.isFinished) return prev;
      const nextPaused = !prev.isPaused;
      if (nextPaused) clearAITimer();
      return { ...prev, isPaused: nextPaused };
    });
  }, [clearAITimer]);

  const restartGame = useCallback(() => {
    clearAITimer();
    setActiveGame((prev) => {
      if (!prev) return prev;
      return createInitialGameState(prev.config);
    });
    setLastCompletedGame(null);
    setNewlyUnlocked([]);
  }, [clearAITimer]);

  const rematch = useCallback(() => {
    clearAITimer();
    const basis = lastCompletedGame || activeGame;
    if (!basis) {
      setScreen('setup');
      return;
    }
    const fresh = createInitialGameState(basis.config);
    setActiveGame(fresh);
    setLastCompletedGame(null);
    setNewlyUnlocked([]);
    setScreen('game');
  }, [activeGame, clearAITimer, lastCompletedGame]);

  const exitToLobby = useCallback(
    (abandon: boolean) => {
      clearAITimer();
      if (abandon) {
        setActiveGame(null);
        saveActiveGame(null);
      } else {
        setActiveGame((prev) =>
          prev ? { ...prev, isPaused: true } : null
        );
      }
      setScreen('lobby');
    },
    [clearAITimer]
  );

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const resetStats = useCallback(() => {
    const empty = resetStatisticsStorage();
    setStats(empty);
  }, []);

  const resetAllData = useCallback(() => {
    clearAITimer();
    resetAllLocalData();
    setActiveGame(null);
    setLastCompletedGame(null);
    setNewlyUnlocked([]);
    setStats(loadStatistics());
    setAchievements({});
    setSettings({ ...DEFAULT_SETTINGS });
    setScreen('lobby');
  }, [clearAITimer]);

  return (
    <GameContext.Provider
      value={{
        screen,
        navigate,
        activeGame,
        lastCompletedGame,
        newlyUnlocked,
        stats,
        achievements,
        settings,
        isAIThinking,
        startNewGame,
        continueSavedGame,
        playEdge,
        togglePause,
        setPaused,
        restartGame,
        rematch,
        exitToLobby,
        updateSettings,
        resetStats,
        resetAllData,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error('useGame must be used inside GameProvider');
  }
  return ctx;
}
