import React from 'react';

interface TerritoryLogoProps {
  compact?: boolean;
}

export const TerritoryLogo: React.FC<TerritoryLogoProps> = ({ compact = false }) => {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width={compact ? 24 : 28}
        height={compact ? 24 : 28}
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="5"
          y="5"
          width="18"
          height="18"
          rx="2"
          fill="rgba(34, 211, 238, 0.14)"
        />
        <line
          x1="5"
          y1="5"
          x2="23"
          y2="5"
          stroke="#22D3EE"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <line
          x1="5"
          y1="5"
          x2="5"
          y2="23"
          stroke="#22D3EE"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <line
          x1="23"
          y1="5"
          x2="23"
          y2="23"
          stroke="#A78BFA"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <line
          x1="5"
          y1="23"
          x2="23"
          y2="23"
          stroke="#A78BFA"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="5" cy="5" r="2.6" fill="#F8FAFC" />
        <circle cx="23" cy="5" r="2.6" fill="#F8FAFC" />
        <circle cx="5" cy="23" r="2.6" fill="#F8FAFC" />
        <circle cx="23" cy="23" r="2.6" fill="#F8FAFC" />
      </svg>
      <span className="font-display font-bold tracking-[0.14em] text-[var(--text-primary)] text-base sm:text-lg">
        TERRITORY
      </span>
    </span>
  );
};
