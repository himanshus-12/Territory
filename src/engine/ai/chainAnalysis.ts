import type { BoardTopology, PlayerId } from '../../types/game';
import { getAvailableEdgeIds } from '../boardEngine';
import { countBoxSelectedEdges } from '../scoring';

export interface CapturingMove {
  edgeId: string;
  boxesCompleted: number;
}

export function getCapturingMoves(
  topology: BoardTopology,
  selectedEdges: Record<string, PlayerId>
): CapturingMove[] {
  const result: CapturingMove[] = [];
  for (const edge of topology.edges) {
    if (selectedEdges[edge.id] !== undefined) continue;
    let boxesCompleted = 0;
    for (const boxId of edge.adjacentBoxIds) {
      if (countBoxSelectedEdges(topology, selectedEdges, boxId) === 3) {
        boxesCompleted += 1;
      }
    }
    if (boxesCompleted > 0) {
      result.push({ edgeId: edge.id, boxesCompleted });
    }
  }
  result.sort((a, b) => b.boxesCompleted - a.boxesCompleted);
  return result;
}

export function getSafeMoves(
  topology: BoardTopology,
  selectedEdges: Record<string, PlayerId>
): string[] {
  const safe: string[] = [];
  for (const edge of topology.edges) {
    if (selectedEdges[edge.id] !== undefined) continue;
    let createsThreeSided = false;
    for (const boxId of edge.adjacentBoxIds) {
      if (countBoxSelectedEdges(topology, selectedEdges, boxId) >= 2) {
        createsThreeSided = true;
        break;
      }
    }
    if (!createsThreeSided) {
      safe.push(edge.id);
    }
  }
  return safe;
}

/**
 * Simulates what happens if a player places `edgeId` (usually an unsafe move)
 * and the opponent greedily claims all resulting 3-sided boxes in that chain.
 * Returns the number of boxes exposed to the opponent.
 */
export function simulateSacrificeChainSize(
  topology: BoardTopology,
  selectedEdges: Record<string, PlayerId>,
  startEdgeId: string
): number {
  const simEdges: Record<string, PlayerId> = {
    ...selectedEdges,
    [startEdgeId]: 1,
  };

  let immediatelyCompleted = 0;
  const startEdge = topology.edgesById[startEdgeId];
  if (startEdge) {
    for (const boxId of startEdge.adjacentBoxIds) {
      if (countBoxSelectedEdges(topology, simEdges, boxId) === 4) {
        immediatelyCompleted += 1;
      }
    }
  }

  // If this edge itself completes a box, don't treat it as a pure sacrifice
  if (immediatelyCompleted > 0) {
    return 0;
  }

  let exposed = 0;
  let found = true;
  while (found) {
    found = false;
    for (const box of topology.boxes) {
      let count = 0;
      let missingEdgeId: string | null = null;
      for (const eId of box.edgeIds) {
        if (simEdges[eId] !== undefined) {
          count += 1;
        } else {
          missingEdgeId = eId;
        }
      }
      if (count === 3 && missingEdgeId) {
        simEdges[missingEdgeId] = 2;
        exposed += 1;
        // Check if closing missingEdgeId also simultaneously closed the adjacent box
        const closedEdge = topology.edgesById[missingEdgeId];
        if (closedEdge) {
          for (const adjId of closedEdge.adjacentBoxIds) {
            if (adjId !== box.id && countBoxSelectedEdges(topology, simEdges, adjId) === 4) {
              exposed += 1;
            }
          }
        }
        found = true;
        break;
      }
    }
  }

  return exposed;
}

export function getOrderedUnsafeMoves(
  topology: BoardTopology,
  selectedEdges: Record<string, PlayerId>
): { edgeId: string; chainSize: number }[] {
  const available = getAvailableEdgeIds(topology, selectedEdges);
  const scored = available.map((edgeId) => ({
    edgeId,
    chainSize: simulateSacrificeChainSize(topology, selectedEdges, edgeId),
  }));
  scored.sort((a, b) => a.chainSize - b.chainSize);
  return scored;
}
