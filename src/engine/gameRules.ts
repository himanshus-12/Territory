import type {
  GameConfig,
  GameSnapshot,
  MoveResult,
  PlayerId,
} from '../types/game';
import { buildBoardTopology } from './boardEngine';
import { validateMove } from './moveValidation';
import { calculateScores, detectCompletedBoxes } from './scoring';

export function createMatchId(): string {
  return `match-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createInitialGameState(config: GameConfig): GameSnapshot {
  const now = Date.now();
  return {
    id: createMatchId(),
    config: {
      ...config,
      playerNames: {
        1: config.playerNames[1].trim() || 'Player 1',
        2:
          config.mode === 'ai'
            ? config.playerNames[2].trim() || 'TERRITORY AI'
            : config.playerNames[2].trim() || 'Player 2',
      },
    },
    selectedEdges: {},
    boxOwners: {},
    scores: { 1: 0, 2: 0 },
    currentPlayer: 1,
    lastEdgeId: null,
    lastClaimedBoxIds: [],
    moveCount: 0,
    isPaused: false,
    isFinished: false,
    winner: null,
    p1TrailedBehind: false,
    p1MaxBoxesInTurn: 0,
    startedAt: now,
    updatedAt: now,
  };
}

export function determineWinner(
  scores: { 1: number; 2: number },
  totalBoxes: number
): PlayerId | 'draw' | null {
  if (scores[1] + scores[2] < totalBoxes) {
    return null;
  }
  if (scores[1] > scores[2]) return 1;
  if (scores[2] > scores[1]) return 2;
  return 'draw';
}

export function applyMove(state: GameSnapshot, edgeId: string): MoveResult {
  const topology = buildBoardTopology(state.config.boardSize);
  const validation = validateMove(state, topology, edgeId);

  if (!validation.valid) {
    return {
      valid: false,
      reason: validation.reason,
      state,
      claimedBoxIds: [],
      grantedExtraTurn: false,
      gameEnded: state.isFinished,
    };
  }

  const activePlayer = state.currentPlayer;
  const nextSelectedEdges: Record<string, PlayerId> = {
    ...state.selectedEdges,
    [edgeId]: activePlayer,
  };

  const claimedBoxIds = detectCompletedBoxes(
    topology,
    nextSelectedEdges,
    state.boxOwners,
    edgeId
  );

  const nextBoxOwners: Record<string, PlayerId> = { ...state.boxOwners };
  for (const boxId of claimedBoxIds) {
    nextBoxOwners[boxId] = activePlayer;
  }

  const nextScores = calculateScores(nextBoxOwners);
  const grantedExtraTurn = claimedBoxIds.length > 0;
  const winner = determineWinner(nextScores, topology.boxCount);
  const isFinished = winner !== null;

  const nextPlayer: PlayerId = isFinished
    ? activePlayer
    : grantedExtraTurn
      ? activePlayer
      : activePlayer === 1
        ? 2
        : 1;

  const p1TrailedBehind =
    state.p1TrailedBehind || nextScores[1] < nextScores[2];

  const p1MaxBoxesInTurn =
    activePlayer === 1
      ? Math.max(state.p1MaxBoxesInTurn, claimedBoxIds.length)
      : state.p1MaxBoxesInTurn;

  const nextState: GameSnapshot = {
    ...state,
    selectedEdges: nextSelectedEdges,
    boxOwners: nextBoxOwners,
    scores: nextScores,
    currentPlayer: nextPlayer,
    lastEdgeId: edgeId,
    lastClaimedBoxIds: claimedBoxIds,
    moveCount: state.moveCount + 1,
    isFinished,
    winner,
    p1TrailedBehind,
    p1MaxBoxesInTurn,
    updatedAt: Date.now(),
  };

  return {
    valid: true,
    state: nextState,
    claimedBoxIds,
    grantedExtraTurn,
    gameEnded: isFinished,
  };
}
