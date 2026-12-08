import type { BoardTopology, GameSnapshot } from '../types/game';

export interface ValidationResult {
  valid: boolean;
  reason?: string;
}

export function validateMove(
  state: GameSnapshot,
  topology: BoardTopology,
  edgeId: string
): ValidationResult {
  if (state.isFinished) {
    return { valid: false, reason: 'Match is already finished.' };
  }
  if (state.isPaused) {
    return { valid: false, reason: 'Game is currently paused.' };
  }
  if (!topology.edgesById[edgeId]) {
    return { valid: false, reason: 'Edge does not exist on this board.' };
  }
  if (state.selectedEdges[edgeId] !== undefined) {
    return { valid: false, reason: 'Edge has already been claimed.' };
  }
  return { valid: true };
}
