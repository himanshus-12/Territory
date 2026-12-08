import type { GameSnapshot } from '../../types/game';
import { buildBoardTopology, getAvailableEdgeIds } from '../boardEngine';
import { getCapturingMoves, getSafeMoves } from './chainAnalysis';

export function chooseEasyMove(state: GameSnapshot, rng: () => number = Math.random): string | null {
  const topology = buildBoardTopology(state.config.boardSize);
  const available = getAvailableEdgeIds(topology, state.selectedEdges);
  if (available.length === 0) return null;

  // Easy AI notices free boxes only ~55% of the time
  const capturing = getCapturingMoves(topology, state.selectedEdges);
  if (capturing.length > 0 && rng() < 0.55) {
    return capturing[0].edgeId;
  }

  // Mild preference (35%) for safe moves so it feels natural while still making mistakes
  const safe = getSafeMoves(topology, state.selectedEdges);
  if (safe.length > 0 && rng() < 0.35) {
    return safe[Math.floor(rng() * safe.length)];
  }

  return available[Math.floor(rng() * available.length)];
}
