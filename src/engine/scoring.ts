import type { BoardTopology, PlayerId, Scores } from '../types/game';

export function detectCompletedBoxes(
  topology: BoardTopology,
  selectedEdges: Record<string, PlayerId>,
  boxOwners: Record<string, PlayerId>,
  edgeId: string
): string[] {
  const edge = topology.edgesById[edgeId];
  if (!edge) return [];

  const completed: string[] = [];
  for (const boxId of edge.adjacentBoxIds) {
    if (boxOwners[boxId] !== undefined) continue;
    const box = topology.boxesById[boxId];
    if (!box) continue;
    const allSelected = box.edgeIds.every((id) => selectedEdges[id] !== undefined);
    if (allSelected) {
      completed.push(boxId);
    }
  }
  return completed;
}

export function calculateScores(
  boxOwners: Record<string, PlayerId>
): Scores {
  const scores: Scores = { 1: 0, 2: 0 };
  for (const owner of Object.values(boxOwners)) {
    if (owner === 1) scores[1] += 1;
    else if (owner === 2) scores[2] += 1;
  }
  return scores;
}

export function countBoxSelectedEdges(
  topology: BoardTopology,
  selectedEdges: Record<string, PlayerId>,
  boxId: string
): number {
  const box = topology.boxesById[boxId];
  if (!box) return 0;
  let count = 0;
  for (const id of box.edgeIds) {
    if (selectedEdges[id] !== undefined) count += 1;
  }
  return count;
}
