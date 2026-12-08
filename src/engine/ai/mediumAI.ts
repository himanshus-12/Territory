import type { GameSnapshot } from '../../types/game';
import { buildBoardTopology, getAvailableEdgeIds } from '../boardEngine';
import { countBoxSelectedEdges } from '../scoring';
import {
  getCapturingMoves,
  getOrderedUnsafeMoves,
  getSafeMoves,
} from './chainAnalysis';

export function chooseMediumMove(state: GameSnapshot, rng: () => number = Math.random): string | null {
  const topology = buildBoardTopology(state.config.boardSize);
  const available = getAvailableEdgeIds(topology, state.selectedEdges);
  if (available.length === 0) return null;

  // 1. Always complete available boxes, preferring double completions
  const capturing = getCapturingMoves(topology, state.selectedEdges);
  if (capturing.length > 0) {
    const bestCount = capturing[0].boxesCompleted;
    const topCaptures = capturing.filter((m) => m.boxesCompleted === bestCount);
    return topCaptures[Math.floor(rng() * topCaptures.length)].edgeId;
  }

  // 2. Pick a safe move that does not hand over a box; prefer 0-sided edges over 1-sided
  const safe = getSafeMoves(topology, state.selectedEdges);
  if (safe.length > 0) {
    const scoredSafe = safe.map((edgeId) => {
      const edge = topology.edgesById[edgeId];
      let adjSum = 0;
      for (const boxId of edge.adjacentBoxIds) {
        adjSum += countBoxSelectedEdges(topology, state.selectedEdges, boxId);
      }
      return { edgeId, adjSum };
    });
    scoredSafe.sort((a, b) => a.adjSum - b.adjSum);
    const minAdj = scoredSafe[0].adjSum;
    const bestSafe = scoredSafe.filter((s) => s.adjSum === minAdj);
    return bestSafe[Math.floor(rng() * bestSafe.length)].edgeId;
  }

  // 3. Forced to sacrifice: choose the edge opening the smallest chain
  const unsafe = getOrderedUnsafeMoves(topology, state.selectedEdges);
  if (unsafe.length > 0) {
    const smallest = unsafe[0].chainSize;
    const bestUnsafe = unsafe.filter((u) => u.chainSize === smallest);
    return bestUnsafe[Math.floor(rng() * bestUnsafe.length)].edgeId;
  }

  return available[0];
}
