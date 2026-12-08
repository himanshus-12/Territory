import type { BoardTopology, GameSnapshot, PlayerId } from '../../types/game';
import { buildBoardTopology, getAvailableEdgeIds } from '../boardEngine';
import { countBoxSelectedEdges } from '../scoring';
import {
  getCapturingMoves,
  getOrderedUnsafeMoves,
  getSafeMoves,
  simulateSacrificeChainSize,
} from './chainAnalysis';

interface CompactSearchState {
  edgeOwner: Int8Array; // 0 = unclaimed, 1 = p1, 2 = p2
  boxEdgeCount: Uint8Array; // 0..4
  boxOwner: Int8Array; // 0 = unclaimed, 1 = p1, 2 = p2
  score1: number;
  score2: number;
  currentPlayer: PlayerId;
  remainingEdges: number;
}

interface IndexedTopology {
  edgeIndexById: Map<string, number>;
  edgeIdByIndex: string[];
  edgeAdjBoxes: number[][];
  boxEdgeIndices: number[][];
  totalEdges: number;
  totalBoxes: number;
}

const indexedCache = new Map<number, IndexedTopology>();

function getIndexedTopology(topology: BoardTopology): IndexedTopology {
  const cached = indexedCache.get(topology.size);
  if (cached) return cached;

  const edgeIndexById = new Map<string, number>();
  const edgeIdByIndex: string[] = [];
  topology.edges.forEach((e, idx) => {
    edgeIndexById.set(e.id, idx);
    edgeIdByIndex.push(e.id);
  });

  const boxIndexById = new Map<string, number>();
  topology.boxes.forEach((b, idx) => {
    boxIndexById.set(b.id, idx);
  });

  const edgeAdjBoxes = topology.edges.map((e) =>
    e.adjacentBoxIds.map((bId) => boxIndexById.get(bId)!)
  );
  const boxEdgeIndices = topology.boxes.map((b) =>
    b.edgeIds.map((eId) => edgeIndexById.get(eId)!)
  );

  const indexed: IndexedTopology = {
    edgeIndexById,
    edgeIdByIndex,
    edgeAdjBoxes,
    boxEdgeIndices,
    totalEdges: topology.edges.length,
    totalBoxes: topology.boxes.length,
  };
  indexedCache.set(topology.size, indexed);
  return indexed;
}

function buildCompactState(
  state: GameSnapshot,
  topology: BoardTopology,
  indexed: IndexedTopology
): CompactSearchState {
  const edgeOwner = new Int8Array(indexed.totalEdges);
  let remainingEdges = 0;
  for (let i = 0; i < indexed.totalEdges; i++) {
    const owner = state.selectedEdges[indexed.edgeIdByIndex[i]];
    if (owner === 1 || owner === 2) {
      edgeOwner[i] = owner;
    } else {
      remainingEdges += 1;
    }
  }

  const boxEdgeCount = new Uint8Array(indexed.totalBoxes);
  const boxOwner = new Int8Array(indexed.totalBoxes);
  for (let b = 0; b < indexed.totalBoxes; b++) {
    const bId = topology.boxes[b].id;
    const owner = state.boxOwners[bId];
    if (owner === 1 || owner === 2) {
      boxOwner[b] = owner;
    }
    let count = 0;
    for (const eIdx of indexed.boxEdgeIndices[b]) {
      if (edgeOwner[eIdx] !== 0) count += 1;
    }
    boxEdgeCount[b] = count;
  }

  return {
    edgeOwner,
    boxEdgeCount,
    boxOwner,
    score1: state.scores[1],
    score2: state.scores[2],
    currentPlayer: state.currentPlayer,
    remainingEdges,
  };
}

function evaluateLeaf(
  cs: CompactSearchState,
  indexed: IndexedTopology,
  maximizingPlayer: PlayerId
): number {
  const myScore = maximizingPlayer === 1 ? cs.score1 : cs.score2;
  const oppScore = maximizingPlayer === 1 ? cs.score2 : cs.score1;
  const scoreDiff = myScore - oppScore;

  if (cs.remainingEdges === 0) {
    return scoreDiff * 1000;
  }

  // Count safe edges, 3-sided threats, and 2-sided chain boxes
  let threeSided = 0;
  let twoSided = 0;
  for (let b = 0; b < indexed.totalBoxes; b++) {
    if (cs.boxOwner[b] !== 0) continue;
    if (cs.boxEdgeCount[b] === 3) threeSided += 1;
    else if (cs.boxEdgeCount[b] === 2) twoSided += 1;
  }

  let safeCount = 0;
  for (let e = 0; e < indexed.totalEdges; e++) {
    if (cs.edgeOwner[e] !== 0) continue;
    let unsafe = false;
    for (const b of indexed.edgeAdjBoxes[e]) {
      if (cs.boxEdgeCount[b] >= 2) {
        unsafe = true;
        break;
      }
    }
    if (!unsafe) safeCount += 1;
  }

  const turnSign = cs.currentPlayer === maximizingPlayer ? 1 : -1;
  // Immediate 3-sided boxes favor whoever moves now; safe-move parity favors the controller
  let heuristic = scoreDiff * 100 + turnSign * threeSided * 28;
  if (threeSided === 0 && safeCount > 0) {
    // Parity: odd number of safe moves remaining favors the player about to move
    heuristic += (safeCount % 2 === 1 ? 14 : -14) * turnSign;
  } else if (threeSided === 0 && safeCount === 0 && twoSided > 0) {
    // Forced to sacrifice when safeCount === 0: bad for current player
    heuristic -= turnSign * 35;
  }

  return heuristic;
}

function getCandidateEdgeIndices(
  cs: CompactSearchState,
  indexed: IndexedTopology
): number[] {
  const captures: number[] = [];
  const safe: number[] = [];
  const unsafe: number[] = [];

  for (let e = 0; e < indexed.totalEdges; e++) {
    if (cs.edgeOwner[e] !== 0) continue;
    let completes = 0;
    let createsThree = false;
    for (const b of indexed.edgeAdjBoxes[e]) {
      const cnt = cs.boxEdgeCount[b];
      if (cnt === 3) completes += 1;
      else if (cnt === 2) createsThree = true;
    }
    if (completes > 0) {
      captures.push(e);
    } else if (!createsThree) {
      safe.push(e);
    } else {
      unsafe.push(e);
    }
  }

  // If captures exist, prioritize captures, but also keep at most 2 double-cross
  // candidates (unsafe edges in 2-sided boxes) when remainingEdges is small
  if (captures.length > 0) {
    if (safe.length === 0 && cs.remainingEdges <= 16 && unsafe.length > 0) {
      return [...captures, ...unsafe.slice(0, 3)];
    }
    return captures;
  }

  if (safe.length > 0) {
    // Sort safe moves to prefer 0-sided neighbors first for better pruning
    safe.sort((a, b) => {
      let sumA = 0;
      for (const box of indexed.edgeAdjBoxes[a]) sumA += cs.boxEdgeCount[box];
      let sumB = 0;
      for (const box of indexed.edgeAdjBoxes[b]) sumB += cs.boxEdgeCount[box];
      return sumA - sumB;
    });
    return safe.slice(0, 12);
  }

  return unsafe.slice(0, 10);
}

function applyInPlace(
  cs: CompactSearchState,
  indexed: IndexedTopology,
  edgeIdx: number
): { prevPlayer: PlayerId; claimedBoxes: number[] } {
  const prevPlayer = cs.currentPlayer;
  cs.edgeOwner[edgeIdx] = prevPlayer;
  cs.remainingEdges -= 1;

  const claimedBoxes: number[] = [];
  for (const b of indexed.edgeAdjBoxes[edgeIdx]) {
    cs.boxEdgeCount[b] += 1;
    if (cs.boxEdgeCount[b] === 4 && cs.boxOwner[b] === 0) {
      cs.boxOwner[b] = prevPlayer;
      claimedBoxes.push(b);
      if (prevPlayer === 1) cs.score1 += 1;
      else cs.score2 += 1;
    }
  }

  if (claimedBoxes.length === 0) {
    cs.currentPlayer = prevPlayer === 1 ? 2 : 1;
  }

  return { prevPlayer, claimedBoxes };
}

function undoInPlace(
  cs: CompactSearchState,
  indexed: IndexedTopology,
  edgeIdx: number,
  undoInfo: { prevPlayer: PlayerId; claimedBoxes: number[] }
): void {
  cs.edgeOwner[edgeIdx] = 0;
  cs.remainingEdges += 1;
  cs.currentPlayer = undoInfo.prevPlayer;

  for (const b of indexed.edgeAdjBoxes[edgeIdx]) {
    cs.boxEdgeCount[b] -= 1;
  }
  for (const b of undoInfo.claimedBoxes) {
    cs.boxOwner[b] = 0;
    if (undoInfo.prevPlayer === 1) cs.score1 -= 1;
    else cs.score2 -= 1;
  }
}

function alphaBeta(
  cs: CompactSearchState,
  indexed: IndexedTopology,
  depth: number,
  alpha: number,
  beta: number,
  maximizingPlayer: PlayerId,
  deadlineMs: number,
  nodeCounter: { count: number }
): number {
  nodeCounter.count += 1;
  if (
    depth === 0 ||
    cs.remainingEdges === 0 ||
    (nodeCounter.count & 127) === 0 && Date.now() >= deadlineMs
  ) {
    return evaluateLeaf(cs, indexed, maximizingPlayer);
  }

  const candidates = getCandidateEdgeIndices(cs, indexed);
  if (candidates.length === 0) {
    return evaluateLeaf(cs, indexed, maximizingPlayer);
  }

  const isMax = cs.currentPlayer === maximizingPlayer;
  let best = isMax ? -Infinity : Infinity;

  for (const edgeIdx of candidates) {
    const undo = applyInPlace(cs, indexed, edgeIdx);
    // Do not consume full depth on forced single-choice captures so chain lookahead goes deeper
    const nextDepth =
      undo.claimedBoxes.length > 0 && candidates.length === 1
        ? depth
        : depth - 1;

    const val = alphaBeta(
      cs,
      indexed,
      nextDepth,
      alpha,
      beta,
      maximizingPlayer,
      deadlineMs,
      nodeCounter
    );
    undoInPlace(cs, indexed, edgeIdx, undo);

    if (isMax) {
      if (val > best) best = val;
      if (best > alpha) alpha = best;
    } else {
      if (val < best) best = val;
      if (best < beta) beta = best;
    }
    if (beta <= alpha) break;
  }

  return best;
}

/**
 * Checks if a hard-hearted handout (double-dealing) sacrifice applies:
 * When AI is capturing a chain, no safe moves remain, and sacrificing the final 2 boxes
 * forces the opponent to open a longer remaining chain.
 */
function findDoubleCrossSacrifice(
  topology: BoardTopology,
  selectedEdges: Record<string, PlayerId>,
  capturingMoves: { edgeId: string; boxesCompleted: number }[]
): string | null {
  // Only consider double-crossing if there are no safe moves left
  if (getSafeMoves(topology, selectedEdges).length > 0) {
    return null;
  }
  // Only consider when exactly 1 capturing move remains in the active chain,
  // or when we are down to the 2nd-to-last box of a chain.
  if (capturingMoves.length !== 1 || capturingMoves[0].boxesCompleted !== 1) {
    return null;
  }

  const captureEdgeId = capturingMoves[0].edgeId;
  const captureEdge = topology.edgesById[captureEdgeId];
  if (!captureEdge) return null;

  // Find the 3-sided box that captureEdgeId completes
  const targetBoxId = captureEdge.adjacentBoxIds.find(
    (bId) => countBoxSelectedEdges(topology, selectedEdges, bId) === 3
  );
  if (!targetBoxId) return null;

  // Simulate taking this box: does taking it leave another 3-sided box (meaning chain length >= 2)?
  const afterCapture: Record<string, PlayerId> = {
    ...selectedEdges,
    [captureEdgeId]: 2,
  };
  const nextCaptures = getCapturingMoves(topology, afterCapture);
  if (nextCaptures.length !== 1) {
    return null;
  }

  // Check the box after nextCaptures[0]: if IT has no further 3-sided box after it,
  // then the current chain has exactly 2 boxes left!
  const secondEdgeId = nextCaptures[0].edgeId;
  const afterSecond: Record<string, PlayerId> = {
    ...afterCapture,
    [secondEdgeId]: 2,
  };
  const thirdCaptures = getCapturingMoves(topology, afterSecond);

  // If taking the 2nd box leaves 0 capturing moves AND there are still other unclaimed boxes
  // whose smallest chain is > 2, then playing `secondEdgeId` right now sacrifices 2 boxes
  // so the opponent must open the bigger chain!
  if (thirdCaptures.length === 0) {
    const remainingOtherEdges = getAvailableEdgeIds(topology, afterSecond);
    if (remainingOtherEdges.length >= 4) {
      const nextChains = getOrderedUnsafeMoves(topology, afterSecond);
      if (nextChains.length > 0 && nextChains[0].chainSize >= 3) {
        return secondEdgeId;
      }
    }
  }

  return null;
}

export function chooseHardMove(state: GameSnapshot): string | null {
  const topology = buildBoardTopology(state.config.boardSize);
  const available = getAvailableEdgeIds(topology, state.selectedEdges);
  if (available.length === 0) return null;
  if (available.length === 1) return available[0];

  const capturing = getCapturingMoves(topology, state.selectedEdges);
  const safe = getSafeMoves(topology, state.selectedEdges);

  // 1. Check for double-cross / hard-hearted handout tactic when in endgame chains
  if (capturing.length > 0 && safe.length === 0) {
    const sacrifice = findDoubleCrossSacrifice(
      topology,
      state.selectedEdges,
      capturing
    );
    if (sacrifice) {
      return sacrifice;
    }
  }

  // 2. If there are multiple capturing moves or safe moves exist, prefer double-box captures immediately
  if (capturing.length > 0 && (safe.length > 0 || capturing[0].boxesCompleted >= 2)) {
    return capturing[0].edgeId;
  }

  // 3. Use Alpha-Beta Minimax in midgame/endgame (<= 20 edges left) or shallow strategic lookahead
  const indexed = getIndexedTopology(topology);
  const compact = buildCompactState(state, topology, indexed);

  if (compact.remainingEdges <= 20 || (capturing.length === 0 && safe.length === 0)) {
    const maxDepth =
      compact.remainingEdges <= 10
        ? 10
        : compact.remainingEdges <= 16
          ? 7
          : 5;
    const deadlineMs = Date.now() + 45;
    const nodeCounter = { count: 0 };
    const candidates = getCandidateEdgeIndices(compact, indexed);

    let bestEdgeIdx = candidates[0];
    let bestVal = -Infinity;

    for (const edgeIdx of candidates) {
      const undo = applyInPlace(compact, indexed, edgeIdx);
      const val = alphaBeta(
        compact,
        indexed,
        maxDepth - 1,
        -Infinity,
        Infinity,
        state.currentPlayer,
        deadlineMs,
        nodeCounter
      );
      undoInPlace(compact, indexed, edgeIdx, undo);
      if (val > bestVal) {
        bestVal = val;
        bestEdgeIdx = edgeIdx;
      }
    }

    if (bestEdgeIdx !== undefined) {
      return indexed.edgeIdByIndex[bestEdgeIdx];
    }
  }

  // 4. If capturing moves exist and we didn't double-cross, take the best capture
  if (capturing.length > 0) {
    return capturing[0].edgeId;
  }

  // 5. Opening / early-midgame safe move selection:
  // Prefer safe edges touching 0-sided boxes and keeping balanced board control
  if (safe.length > 0) {
    let bestEdge = safe[0];
    let bestScore = -Infinity;
    const center = (topology.size - 1) / 2;

    for (const edgeId of safe) {
      const edge = topology.edgesById[edgeId];
      let score = 0;
      for (const boxId of edge.adjacentBoxIds) {
        const count = countBoxSelectedEdges(topology, state.selectedEdges, boxId);
        // Strongly prefer keeping boxes at 0->1 rather than 1->2 (which begins forming chains)
        score += count === 0 ? 15 : -8;
      }
      // Subtle positional preference near center to avoid predictable corner chains
      const dist = Math.abs(edge.row - center) + Math.abs(edge.col - center);
      score -= dist * 0.5;

      if (score > bestScore) {
        bestScore = score;
        bestEdge = edgeId;
      }
    }
    return bestEdge;
  }

  // 6. Forced sacrifice: pick the edge that minimizes the chain exposed to opponent
  const unsafe = getOrderedUnsafeMoves(topology, state.selectedEdges);
  if (unsafe.length > 0) {
    return unsafe[0].edgeId;
  }

  // Fallback: compute minimal sacrifice directly
  let fallbackEdge = available[0];
  let minExposed = Infinity;
  for (const edgeId of available) {
    const exposed = simulateSacrificeChainSize(topology, state.selectedEdges, edgeId);
    if (exposed < minExposed) {
      minExposed = exposed;
      fallbackEdge = edgeId;
    }
  }
  return fallbackEdge;
}
