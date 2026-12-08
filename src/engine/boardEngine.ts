import type { BoardSize, BoardTopology, BoxDef, EdgeDef } from '../types/game';

const topologyCache = new Map<BoardSize, BoardTopology>();

export function getBoardMetrics(size: BoardSize): {
  dots: number;
  edges: number;
  boxes: number;
} {
  const dots = size * size;
  const boxes = (size - 1) * (size - 1);
  const edges = 2 * size * (size - 1);
  return { dots, edges, boxes };
}

export function buildBoardTopology(size: BoardSize): BoardTopology {
  const cached = topologyCache.get(size);
  if (cached) {
    return cached;
  }

  const edges: EdgeDef[] = [];
  const edgesById: Record<string, EdgeDef> = {};
  const boxes: BoxDef[] = [];
  const boxesById: Record<string, BoxDef> = {};

  // Horizontal edges: size rows x (size - 1) cols
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size - 1; c++) {
      const id = `h-${r}-${c}`;
      const adjacentBoxIds: string[] = [];
      if (r > 0) adjacentBoxIds.push(`b-${r - 1}-${c}`);
      if (r < size - 1) adjacentBoxIds.push(`b-${r}-${c}`);
      const edge: EdgeDef = {
        id,
        orientation: 'h',
        row: r,
        col: c,
        adjacentBoxIds,
      };
      edges.push(edge);
      edgesById[id] = edge;
    }
  }

  // Vertical edges: (size - 1) rows x size cols
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size; c++) {
      const id = `v-${r}-${c}`;
      const adjacentBoxIds: string[] = [];
      if (c > 0) adjacentBoxIds.push(`b-${r}-${c - 1}`);
      if (c < size - 1) adjacentBoxIds.push(`b-${r}-${c}`);
      const edge: EdgeDef = {
        id,
        orientation: 'v',
        row: r,
        col: c,
        adjacentBoxIds,
      };
      edges.push(edge);
      edgesById[id] = edge;
    }
  }

  // Boxes: (size - 1) x (size - 1)
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const id = `b-${r}-${c}`;
      const box: BoxDef = {
        id,
        row: r,
        col: c,
        edgeIds: [
          `h-${r}-${c}`,
          `h-${r + 1}-${c}`,
          `v-${r}-${c}`,
          `v-${r}-${c + 1}`,
        ],
      };
      boxes.push(box);
      boxesById[id] = box;
    }
  }

  const metrics = getBoardMetrics(size);
  const topology: BoardTopology = {
    size,
    dotCount: metrics.dots,
    edgeCount: metrics.edges,
    boxCount: metrics.boxes,
    edges,
    edgesById,
    boxes,
    boxesById,
  };

  topologyCache.set(size, topology);
  return topology;
}

export function getAvailableEdgeIds(
  topology: BoardTopology,
  selectedEdges: Record<string, unknown>
): string[] {
  const available: string[] = [];
  for (const edge of topology.edges) {
    if (selectedEdges[edge.id] === undefined) {
      available.push(edge.id);
    }
  }
  return available;
}
