import React, { useMemo, useState } from 'react';
import { buildBoardTopology } from '../../engine/boardEngine';
import type { PlayerId } from '../../types/game';

const INITIAL_PREVIEW_EDGES: Record<string, PlayerId> = {
  'h-0-0': 1,
  'v-0-0': 1,
  'v-0-1': 1,
  'h-1-0': 1,
  'h-1-1': 2,
  'v-1-1': 2,
  'v-1-2': 2,
  'h-2-1': 2,
  'h-0-2': 1,
  'v-0-3': 2,
  'h-2-0': 1,
  'v-2-2': 2,
};

export const BoardPreview: React.FC = () => {
  const topology = useMemo(() => buildBoardTopology(4), []);
  const [hoveredEdge, setHoveredEdge] = useState<string | null>('h-1-2');

  const cell = 84;
  const pad = 34;
  const dim = pad * 2 + (topology.size - 1) * cell;

  const boxOwners: Record<string, PlayerId> = {
    'b-0-0': 1,
    'b-1-1': 2,
  };

  return (
    <div className="relative rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-xl">
      <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-3">
        <span className="font-medium text-[var(--text-secondary)]">
          Tactical Grid Preview
        </span>
        <span className="font-mono-tabular">4 × 4 · 9 Boxes</span>
      </div>

      <svg
        viewBox={`0 0 ${dim} ${dim}`}
        className="w-full h-auto max-w-[340px] mx-auto select-none"
        role="img"
        aria-label="Interactive preview of a 4 by 4 TERRITORY board showing claimed cyan and violet boxes"
      >

        {/* Claimed preview boxes */}
        {topology.boxes.map((box) => {
          const owner = boxOwners[box.id];
          if (!owner) return null;
          const x = pad + box.col * cell;
          const y = pad + box.row * cell;
          const inset = 6;
          return (
            <g key={box.id}>
              <rect
                x={x + inset}
                y={y + inset}
                width={cell - inset * 2}
                height={cell - inset * 2}
                rx={8}
                fill={owner === 1 ? 'var(--p1-fill)' : 'var(--p2-fill)'}
                stroke={owner === 1 ? 'var(--p1-color)' : 'var(--p2-color)'}
                strokeOpacity={0.45}
                strokeWidth={1.5}
              />
              <text
                x={x + cell / 2}
                y={y + cell / 2 + 6}
                textAnchor="middle"
                className="font-display font-bold text-lg"
                fill={owner === 1 ? 'var(--p1-color)' : 'var(--p2-color)'}
              >
                {owner === 1 ? 'P1' : 'AI'}
              </text>
            </g>
          );
        })}

        {/* Edges */}
        {topology.edges.map((edge) => {
          const x1 = pad + edge.col * cell;
          const y1 = pad + edge.row * cell;
          const x2 = edge.orientation === 'h' ? x1 + cell : x1;
          const y2 = edge.orientation === 'v' ? y1 + cell : y1;
          const owner = INITIAL_PREVIEW_EDGES[edge.id];
          const isHovered = !owner && hoveredEdge === edge.id;
          const color =
            owner === 1
              ? 'var(--p1-color)'
              : owner === 2
                ? 'var(--p2-color)'
                : isHovered
                  ? 'var(--p1-color)'
                  : 'var(--edge-idle)';

          return (
            <g
              key={edge.id}
              onMouseEnter={() => !owner && setHoveredEdge(edge.id)}
              onMouseLeave={() => hoveredEdge === edge.id && setHoveredEdge(null)}
            >
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="transparent"
                strokeWidth={22}
                className={owner ? '' : 'cursor-pointer'}
              />
              {owner && (
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={color}
                  strokeOpacity={0.28}
                  strokeWidth={11}
                  strokeLinecap="round"
                />
              )}
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={color}
                strokeOpacity={owner ? 1 : isHovered ? 0.75 : 1}
                strokeWidth={owner ? 5 : isHovered ? 4 : 2.5}
                strokeDasharray={owner ? undefined : isHovered ? '6 4' : undefined}
                strokeLinecap="round"
              />
            </g>
          );
        })}

        {/* Dots */}
        {Array.from({ length: topology.size }).map((_, r) =>
          Array.from({ length: topology.size }).map((__, c) => (
            <circle
              key={`dot-${r}-${c}`}
              cx={pad + c * cell}
              cy={pad + r * cell}
              r={5.5}
              fill="var(--dot-color)"
              stroke="var(--bg-surface)"
              strokeWidth={2}
            />
          ))
        )}
      </svg>

      <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-muted)]">
        <span className="flex items-center gap-2">
          <span
            className="inline-block h-2.5 w-2.5 rounded-xs bg-cyan-400"
            aria-hidden="true"
          />
          <span>Player 1 · Cyan</span>
        </span>
        <span className="flex items-center gap-2">
          <span
            className="inline-block h-2.5 w-2.5 rounded-xs bg-violet-400"
            aria-hidden="true"
          />
          <span>Opponent · Violet</span>
        </span>
      </div>
    </div>
  );
};
