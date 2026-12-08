import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useGame } from '../../context/GameContext';
import type { AppScreen } from '../../types/game';
import { TerritoryLogo } from '../common/TerritoryLogo';

const NAV_ITEMS: { id: AppScreen; label: string }[] = [
  { id: 'lobby', label: 'Lobby' },
  { id: 'setup', label: 'New Match' },
  { id: 'statistics', label: 'Statistics' },
  { id: 'settings', label: 'Settings' },
];

export const Navbar: React.FC = () => {
  const { screen, navigate, activeGame, continueSavedGame } = useGame();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id: AppScreen) => {
    setMobileOpen(false);
    navigate(id);
  };

  const handlePrimaryCTA = () => {
    setMobileOpen(false);
    if (activeGame && !activeGame.isFinished) {
      continueSavedGame();
    } else {
      navigate('setup');
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={() => handleNav('lobby')}
          className="text-left focus-visible:outline-2 focus-visible:outline-cyan-400 rounded-md cursor-pointer"
        >
          <TerritoryLogo />
        </button>

        <nav
          aria-label="Main navigation"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const active = screen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-cyan-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handlePrimaryCTA}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {activeGame && !activeGame.isFinished ? 'Continue Match' : 'Play Now'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] p-2 text-[var(--text-primary)]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const active = screen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-left rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-cyan-400/10 text-cyan-400'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={handlePrimaryCTA}
            className="mt-2 w-full rounded-lg bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950"
          >
            {activeGame && !activeGame.isFinished ? 'Continue Match' : 'Play Now'}
          </button>
        </nav>
      )}
    </header>
  );
};
