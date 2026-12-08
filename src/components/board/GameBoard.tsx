import React, { useState } from 'react';
import type { BoardTopology, PlayerId, PlayerNames } from '../../types/game';

interface GameBoardProps {
  topology: BoardTopology;
  selectedEdges: Record<string, PlayerId>;
  boxOwners: Record<string, PlayerId>;
  currentPlayer: PlayerId;
  playerNames: PlayerNames;
  lastEdgeId: string | null;
  lastClaimedBoxIds: string[];
  disabled: boolean;
  onSelectEdge: (edgeId: string) => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  topology,
  selectedEdges,
  boxOwners,
  currentPlayer,
  playerNames,
  lastEdgeId,
  lastClaimedBoxIds,
  disabled,
  onSelectEdge,
}) => {
  const [hoveredEdgeId, setHoveredEdgeId] = useState<string | null>(null);

  const cell =
    topology.size === 4 ? 104 : topology.size === 6 ? 76 : 58;
  const pad = topology.size === 4 ? 36 : topology.size === 6 ? 32 : 28;
  const viewSize = pad * 2 + (topology.size - 1) * cell;
  const hitWidth = topology.size === 4 ? 32 : topology.size === 6 ? 26 : 22;
  const lineStroke = topology.size === 4 ? 6.5 : topology.size === 6 ? 5.5 : 4.5;
  const dotRadius = topology.size === 4 ? 7 : topology.size === 6 ? 6 : 5;

  const p1Initial = (playerNames[1]?.trim()?.[0] || '1').toUpperCase();
  const p2Initial = (playerNames[2]?.trim()?.[0] || '2').toUpperCase();
  const sameInitial = p1Initial === p2Initial;

  const activeColor =
    currentPlayer === 1 ? 'var(--p1-color)' : 'var(--p2-color)';

  const handleEdgeActivate = (edgeId: string) => {
    if (disabled || selectedEdges[edgeId] !== undefined) return;
    setHoveredEdgeId(null);
    onSelectEdge(edgeId);
  };

  return (
    <div
      data-testid="territory-board"
      className="relative w-full max-w-[540px] mx-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 sm:p-5 shadow-2xl"
    >
      <svg
        viewBox={`0 0 ${viewSize} ${viewSize}`}
        className="w-full h-auto block select-none touch-manipulation"
        role="grid"
        aria-label={`${topology.size} by ${topology.size} Dots and Boxes game board`}
      >
        {/* Subtle guide grid */}
        {topology.boxes.map((box) => {
          const x = pad + box.col * cell;
          const y = pad + box.row * cell;
          const owner = boxOwners[box.id];
          const isJustClaimed = lastClaimedBoxIds.includes(box.id);
          const inset = topology.size === 8 ? 5 : 6.5;

          if (!owner) {
            return (
              <rect
                key={`bg-${box.id}`}
                x={x + inset}
                y={y + inset}
                width={cell - inset * 2}
                height={cell - inset * 2}
                rx={topology.size === 8 ? 5 : 8}
                fill="transparent"
              />
            );
          }

          const label = sameInitial
            ? owner === 1
              ? 'P1'
              : 'P2'
            : owner === 1
              ? p1Initial
              : p2Initial;

          return (
            <g
              key={box.id}
              data-box-owner={owner}
              className={isJustClaimed ? 'animate-box-pop' : undefined}
            >
              <rect
                x={x + inset}
                y={y + inset}
                width={cell - inset * 2}
                height={cell - inset * 2}
                rx={topology.size === 8 ? 5 : 8}
                fill={owner === 1 ? 'var(--p1-fill)' : 'var(--p2-fill)'}
                stroke={owner === 1 ? 'var(--p1-color)' : 'var(--p2-color)'}
                strokeOpacity={isJustClaimed ? 0.85 : 0.45}
                strokeWidth={isJustClaimed ? 2 : 1.25}
              />
              <text
                x={x + cell / 2}
                y={y + cell / 2 + (topology.size === 8 ? 5 : 6.5)}
                textAnchor="middle"
                fill={owner === 1 ? 'var(--p1-color)' : 'var(--p2-color)'}
                className="font-display font-bold pointer-events-none"
                fontSize={topology.size === 4 ? 22 : topology.size === 6 ? 17 : 13}
              >
                {label}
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
          const owner = selectedEdges[edge.id];
          const isOccupied = owner !== undefined;
          const isHovered = !disabled && !isOccupied && hoveredEdgeId === edge.id;
          const isLatest = lastEdgeId === edge.id;
          const accessibleName = `${
            edge.orientation === 'h' ? 'Horizontal' : 'Vertical'
          } edge row ${edge.row + 1} column ${edge.col + 1}${
            isOccupied ? ` claimed by Player ${owner}` : ''
          }`;
          const edgeColor = owner === 1 ? 'var(--p1-color)' : 'var(--p2-color)';

          return (
            <g
              key={edge.id}
              role="button"
              tabIndex={disabled || isOccupied ? -1 : 0}
              aria-label={accessibleName}
              aria-disabled={disabled || isOccupied}
              data-edge-id={edge.id}
              data-edge-owner={owner ?? ''}
              onClick={() => handleEdgeActivate(edge.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleEdgeActivate(edge.id);
                }
              }}
              onMouseEnter={() => !disabled && !isOccupied && setHoveredEdgeId(edge.id)}
              onMouseLeave={() => hoveredEdgeId === edge.id && setHoveredEdgeId(null)}
              className={
                disabled || isOccupied
                  ? 'focus:outline-none'
                  : 'cursor-pointer focus:outline-none'
              }
            >
              {/* Wide non-overlapping hit area for mouse, touch, and accessibility */}
              {edge.orientation === 'h' ? (
                <rect
                  x={x1 + 10}
                  y={y1 - hitWidth / 2}
                  width={Math.max(12, cell - 20)}
                  height={hitWidth}
                  rx={hitWidth / 2}
                  fill="transparent"
                />
              ) : (
                <rect
                  x={x1 - hitWidth / 2}
                  y={y1 + 10}
                  width={hitWidth}
                  height={Math.max(12, cell - 20)}
                  rx={hitWidth / 2}
                  fill="transparent"
                />
              )}

              {/* Subtle unclaimed baseline */}
              {!isOccupied && (
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={isHovered ? activeColor : 'var(--edge-idle)'}
                  strokeOpacity={isHovered ? 0.85 : 1}
                  strokeWidth={isHovered ? lineStroke : 2.5}
                  strokeDasharray={isHovered ? undefined : '4 5'}
                  strokeLinecap="round"
                  className="transition-colors duration-150"
                />
              )}

              {/* Claimed edge with soft halo + crisp core */}
              {isOccupied && (
                <>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={edgeColor}
                    strokeOpacity={0.28}
                    strokeWidth={lineStroke + 6}
                    strokeLinecap="round"
                    className="pointer-events-none"
                  />
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    pathLength={1}
                    stroke={edgeColor}
                    strokeWidth={lineStroke}
                    strokeLinecap="round"
                    className={isLatest ? 'animate-edge-draw' : undefined}
                  />
                  {isLatest && (
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke="#ffffff"
                      strokeOpacity={0.65}
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      className="pointer-events-none"
                    />
                  )}
                </>
              )}
            </g>
          );
        })}

        {/* Grid Dots */}
        {Array.from({ length: topology.size }).map((_, r) =>
          Array.from({ length: topology.size }).map((__, c) => (
            <circle
              key={`dot-${r}-${c}`}
              cx={pad + c * cell}
              cy={pad + r * cell}
              r={dotRadius}
              fill="var(--dot-color)"
              stroke="var(--bg-surface)"
              strokeWidth={2}
              className="pointer-events-none"
            />
          ))
        )}
      </svg>
    </div>
  );
};
