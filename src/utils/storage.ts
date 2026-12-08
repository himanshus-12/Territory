import { buildBoardTopology } from '../engine/boardEngine';
import { determineWinner } from '../engine/gameRules';
import { calculateScores } from '../engine/scoring';
import type {
  AIDifficulty,
  BoardSize,
  GameMode,
  GameSnapshot,
  MatchRecord,
  PlayerId,
  PlayerStatistics,
  UnlockedAchievements,
  UserSettings,
} from '../types/game';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const KEYS = {
  ACTIVE_GAME: 'territory.activeGame.v1',
  STATS: 'territory.stats.v1',
  ACHIEVEMENTS: 'territory.achievements.v1',
  SETTINGS: 'territory.settings.v1',
} as const;

export const DEFAULT_STATS: PlayerStatistics = {
  totalGames: 0,
  wins: 0,
  losses: 0,
  draws: 0,
  winRate: 0,
  highestScore: 0,
  totalBoxesClaimed: 0,
  aiGames: 0,
  localGames: 0,
  recentMatches: [],
};

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'navy',
  animations: 'full',
  reducedMotion: false,
  soundEnabled: true,
  playerDisplayName: 'Commander',
  defaultBoardSize: 4,
  defaultGameMode: 'ai',
  defaultDifficulty: 'medium',
};

function resolveStorage(customStorage?: StorageLike): StorageLike | null {
  if (customStorage) return customStorage;
  try {
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function isValidBoardSize(size: unknown): size is BoardSize {
  return size === 4 || size === 6 || size === 8;
}

function isValidGameMode(mode: unknown): mode is GameMode {
  return mode === 'ai' || mode === 'local';
}

function isValidDifficulty(diff: unknown): diff is AIDifficulty {
  return diff === 'easy' || diff === 'medium' || diff === 'hard';
}

function isValidPlayerId(p: unknown): p is PlayerId {
  return p === 1 || p === 2;
}

export function validateGameSnapshot(raw: unknown): GameSnapshot | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Record<string, unknown>;

  if (typeof candidate.id !== 'string' || !candidate.id) return null;
  if (!candidate.config || typeof candidate.config !== 'object') return null;

  const cfg = candidate.config as Record<string, unknown>;
  if (!isValidBoardSize(cfg.boardSize)) return null;
  if (!isValidGameMode(cfg.mode)) return null;
  if (!isValidDifficulty(cfg.difficulty)) return null;
  if (!cfg.playerNames || typeof cfg.playerNames !== 'object') return null;

  const names = cfg.playerNames as Record<string, unknown>;
  if (typeof names['1'] !== 'string' || typeof names['2'] !== 'string') return null;

  if (!candidate.selectedEdges || typeof candidate.selectedEdges !== 'object') return null;
  if (!candidate.boxOwners || typeof candidate.boxOwners !== 'object') return null;
  if (!isValidPlayerId(candidate.currentPlayer)) return null;

  const topology = buildBoardTopology(cfg.boardSize);
  const validatedEdges: Record<string, PlayerId> = {};
  for (const [edgeId, owner] of Object.entries(
    candidate.selectedEdges as Record<string, unknown>
  )) {
    if (!topology.edgesById[edgeId] || !isValidPlayerId(owner)) {
      return null;
    }
    validatedEdges[edgeId] = owner;
  }

  const validatedBoxes: Record<string, PlayerId> = {};
  for (const [boxId, owner] of Object.entries(
    candidate.boxOwners as Record<string, unknown>
  )) {
    const box = topology.boxesById[boxId];
    if (!box || !isValidPlayerId(owner)) {
      return null;
    }
    // Ensure all 4 edges of claimed box are actually selected
    const allEdgesPresent = box.edgeIds.every((eId) => validatedEdges[eId] !== undefined);
    if (!allEdgesPresent) {
      return null;
    }
    validatedBoxes[boxId] = owner;
  }

  const recomputedScores = calculateScores(validatedBoxes);
  const recomputedWinner = determineWinner(recomputedScores, topology.boxCount);
  const isFinished = recomputedWinner !== null;

  if (isFinished) {
    // Do not restore already-finished games as active continuable games
    return null;
  }

  return {
    id: candidate.id,
    config: {
      boardSize: cfg.boardSize,
      mode: cfg.mode,
      difficulty: cfg.difficulty,
      playerNames: {
        1: names['1'].trim() || 'Player 1',
        2: names['2'].trim() || (cfg.mode === 'ai' ? 'TERRITORY AI' : 'Player 2'),
      },
    },
    selectedEdges: validatedEdges,
    boxOwners: validatedBoxes,
    scores: recomputedScores,
    currentPlayer: candidate.currentPlayer,
    lastEdgeId:
      typeof candidate.lastEdgeId === 'string' && validatedEdges[candidate.lastEdgeId]
        ? candidate.lastEdgeId
        : null,
    lastClaimedBoxIds: Array.isArray(candidate.lastClaimedBoxIds)
      ? candidate.lastClaimedBoxIds.filter(
          (id): id is string => typeof id === 'string' && validatedBoxes[id] !== undefined
        )
      : [],
    moveCount: Object.keys(validatedEdges).length,
    isPaused: Boolean(candidate.isPaused),
    isFinished: false,
    winner: null,
    p1TrailedBehind: Boolean(candidate.p1TrailedBehind),
    p1MaxBoxesInTurn:
      typeof candidate.p1MaxBoxesInTurn === 'number' && candidate.p1MaxBoxesInTurn >= 0
        ? candidate.p1MaxBoxesInTurn
        : 0,
    startedAt:
      typeof candidate.startedAt === 'number' ? candidate.startedAt : Date.now(),
    updatedAt:
      typeof candidate.updatedAt === 'number' ? candidate.updatedAt : Date.now(),
  };
}

export function saveActiveGame(
  state: GameSnapshot | null,
  customStorage?: StorageLike
): void {
  const storage = resolveStorage(customStorage);
  if (!storage) return;
  try {
    if (!state || state.isFinished) {
      storage.removeItem(KEYS.ACTIVE_GAME);
    } else {
      storage.setItem(KEYS.ACTIVE_GAME, JSON.stringify(state));
    }
  } catch {
    // Ignore storage quota errors safely
  }
}

export function loadActiveGame(customStorage?: StorageLike): GameSnapshot | null {
  const storage = resolveStorage(customStorage);
  if (!storage) return null;
  try {
    const raw = storage.getItem(KEYS.ACTIVE_GAME);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const validated = validateGameSnapshot(parsed);
    if (!validated) {
      storage.removeItem(KEYS.ACTIVE_GAME);
      return null;
    }
    return validated;
  } catch {
    return null;
  }
}

export function loadStatistics(customStorage?: StorageLike): PlayerStatistics {
  const storage = resolveStorage(customStorage);
  if (!storage) return { ...DEFAULT_STATS, recentMatches: [] };
  try {
    const raw = storage.getItem(KEYS.STATS);
    if (!raw) return { ...DEFAULT_STATS, recentMatches: [] };
    const parsed = JSON.parse(raw) as Partial<PlayerStatistics>;
    const totalGames = typeof parsed.totalGames === 'number' ? parsed.totalGames : 0;
    const wins = typeof parsed.wins === 'number' ? parsed.wins : 0;
    const losses = typeof parsed.losses === 'number' ? parsed.losses : 0;
    const draws = typeof parsed.draws === 'number' ? parsed.draws : 0;
    const winRate = totalGames > 0 ? Math.round((wins / totalGames) * 100) : 0;
    return {
      totalGames,
      wins,
      losses,
      draws,
      winRate,
      highestScore: typeof parsed.highestScore === 'number' ? parsed.highestScore : 0,
      totalBoxesClaimed:
        typeof parsed.totalBoxesClaimed === 'number' ? parsed.totalBoxesClaimed : 0,
      aiGames: typeof parsed.aiGames === 'number' ? parsed.aiGames : 0,
      localGames: typeof parsed.localGames === 'number' ? parsed.localGames : 0,
      recentMatches: Array.isArray(parsed.recentMatches) ? parsed.recentMatches.slice(0, 15) : [],
    };
  } catch {
    return { ...DEFAULT_STATS, recentMatches: [] };
  }
}

export function saveStatistics(
  stats: PlayerStatistics,
  customStorage?: StorageLike
): void {
  const storage = resolveStorage(customStorage);
  if (!storage) return;
  try {
    storage.setItem(KEYS.STATS, JSON.stringify(stats));
  } catch {
    // ignore
  }
}

export function recordCompletedMatch(
  stats: PlayerStatistics,
  finishedGame: GameSnapshot,
  customStorage?: StorageLike
): PlayerStatistics {
  if (!finishedGame.isFinished || !finishedGame.winner) {
    return stats;
  }
  // Prevent duplicate recording of the exact same match id
  if (stats.recentMatches.some((m) => m.id === finishedGame.id)) {
    return stats;
  }

  const totalGames = stats.totalGames + 1;
  const p1Won = finishedGame.winner === 1;
  const isDraw = finishedGame.winner === 'draw';
  const wins = stats.wins + (p1Won ? 1 : 0);
  const draws = stats.draws + (isDraw ? 1 : 0);
  const losses = stats.losses + (!p1Won && !isDraw ? 1 : 0);
  const winRate = totalGames > 0 ? Math.round((wins / totalGames) * 100) : 0;
  const highestScore = Math.max(stats.highestScore, finishedGame.scores[1]);
  const totalBoxesClaimed =
    stats.totalBoxesClaimed + finishedGame.scores[1] + finishedGame.scores[2];

  const record: MatchRecord = {
    id: finishedGame.id,
    mode: finishedGame.config.mode,
    difficulty:
      finishedGame.config.mode === 'ai' ? finishedGame.config.difficulty : undefined,
    boardSize: finishedGame.config.boardSize,
    playerNames: finishedGame.config.playerNames,
    scores: finishedGame.scores,
    winner: finishedGame.winner,
    totalBoxes: buildBoardTopology(finishedGame.config.boardSize).boxCount,
    completedAt: Date.now(),
  };

  const nextStats: PlayerStatistics = {
    totalGames,
    wins,
    losses,
    draws,
    winRate,
    highestScore,
    totalBoxesClaimed,
    aiGames: stats.aiGames + (finishedGame.config.mode === 'ai' ? 1 : 0),
    localGames: stats.localGames + (finishedGame.config.mode === 'local' ? 1 : 0),
    recentMatches: [record, ...stats.recentMatches].slice(0, 15),
  };

  saveStatistics(nextStats, customStorage);
  return nextStats;
}

export function resetStatisticsStorage(customStorage?: StorageLike): PlayerStatistics {
  const empty: PlayerStatistics = { ...DEFAULT_STATS, recentMatches: [] };
  saveStatistics(empty, customStorage);
  return empty;
}

export function loadAchievements(customStorage?: StorageLike): UnlockedAchievements {
  const storage = resolveStorage(customStorage);
  if (!storage) return {};
  try {
    const raw = storage.getItem(KEYS.ACHIEVEMENTS);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveAchievements(
  unlocked: UnlockedAchievements,
  customStorage?: StorageLike
): void {
  const storage = resolveStorage(customStorage);
  if (!storage) return;
  try {
    storage.setItem(KEYS.ACHIEVEMENTS, JSON.stringify(unlocked));
  } catch {
    // ignore
  }
}

export function loadSettings(customStorage?: StorageLike): UserSettings {
  const storage = resolveStorage(customStorage);
  if (!storage) return { ...DEFAULT_SETTINGS };
  try {
    const raw = storage.getItem(KEYS.SETTINGS);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    return {
      theme:
        parsed.theme === 'navy' ||
        parsed.theme === 'obsidian' ||
        parsed.theme === 'light'
          ? parsed.theme
          : DEFAULT_SETTINGS.theme,
      animations:
        parsed.animations === 'full' || parsed.animations === 'minimal'
          ? parsed.animations
          : DEFAULT_SETTINGS.animations,
      reducedMotion:
        typeof parsed.reducedMotion === 'boolean'
          ? parsed.reducedMotion
          : DEFAULT_SETTINGS.reducedMotion,
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean'
          ? parsed.soundEnabled
          : DEFAULT_SETTINGS.soundEnabled,
      playerDisplayName:
        typeof parsed.playerDisplayName === 'string' && parsed.playerDisplayName.trim()
          ? parsed.playerDisplayName.slice(0, 24)
          : DEFAULT_SETTINGS.playerDisplayName,
      defaultBoardSize: isValidBoardSize(parsed.defaultBoardSize)
        ? parsed.defaultBoardSize
        : DEFAULT_SETTINGS.defaultBoardSize,
      defaultGameMode: isValidGameMode(parsed.defaultGameMode)
        ? parsed.defaultGameMode
        : DEFAULT_SETTINGS.defaultGameMode,
      defaultDifficulty: isValidDifficulty(parsed.defaultDifficulty)
        ? parsed.defaultDifficulty
        : DEFAULT_SETTINGS.defaultDifficulty,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(
  settings: UserSettings,
  customStorage?: StorageLike
): void {
  const storage = resolveStorage(customStorage);
  if (!storage) return;
  try {
    storage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function resetAllLocalData(customStorage?: StorageLike): void {
  const storage = resolveStorage(customStorage);
  if (!storage) return;
  try {
    storage.removeItem(KEYS.ACTIVE_GAME);
    storage.removeItem(KEYS.STATS);
    storage.removeItem(KEYS.ACHIEVEMENTS);
    storage.removeItem(KEYS.SETTINGS);
  } catch {
    // ignore
  }
}
