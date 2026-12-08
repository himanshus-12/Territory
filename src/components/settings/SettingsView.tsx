import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useGame } from '../../context/GameContext';
import type {
  AIDifficulty,
  BoardSize,
  GameMode,
  ThemePreference,
} from '../../types/game';
import { ConfirmModal } from '../common/ConfirmModal';

export const SettingsView: React.FC = () => {
  const { settings, updateSettings, resetStats, resetAllData } = useGame();
  const [confirmStatsOpen, setConfirmStatsOpen] = useState(false);
  const [confirmWipeOpen, setConfirmWipeOpen] = useState(false);

  const themes: { id: ThemePreference; label: string; desc: string }[] = [
    { id: 'navy', label: 'Arcade Navy', desc: 'Deep slate navy backdrop' },
    { id: 'obsidian', label: 'Void Obsidian', desc: 'High-contrast near-black' },
    { id: 'light', label: 'Arctic Light', desc: 'Crisp daylight surface' },
  ];

  const boardSizes: BoardSize[] = [4, 6, 8];
  const difficulties: AIDifficulty[] = ['easy', 'medium', 'hard'];

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:py-12 space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-[var(--text-primary)]">
          Settings
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Customize visual presentation, default match setup, audio, and motion
          preferences. Changes apply immediately.
        </p>
      </div>

      {/* Appearance & Motion */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-6">
        <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
          Display &amp; Feedback
        </h2>

        {/* Theme Preference */}
        <div className="space-y-2.5">
          <div className="text-sm font-medium text-[var(--text-primary)]">
            Theme Preference
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {themes.map((t) => {
              const active = settings.theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateSettings({ theme: t.id })}
                  className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-cyan-400 bg-cyan-400/10'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/40 hover:border-[var(--text-muted)]'
                  }`}
                >
                  <div className="text-sm font-semibold text-[var(--text-primary)]">
                    {t.label}
                  </div>
                  <div className="mt-0.5 text-xs text-[var(--text-muted)]">
                    {t.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Animation Style */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-5">
          <div>
            <div className="text-sm font-medium text-[var(--text-primary)]">
              Animation Level
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              Choose full board transitions or minimal instant updates.
            </div>
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-[var(--bg-canvas)] p-1 border border-[var(--border-subtle)]">
            {(['full', 'minimal'] as const).map((anim) => (
              <button
                key={anim}
                type="button"
                aria-pressed={settings.animations === anim}
                onClick={() => updateSettings({ animations: anim })}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors cursor-pointer ${
                  settings.animations === anim
                    ? 'bg-cyan-400 text-slate-950'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {anim}
              </button>
            ))}
          </div>
        </div>

        {/* Reduced Motion Toggle */}
        <div className="flex items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-5">
          <div>
            <label
              htmlFor="reduced-motion-toggle"
              className="text-sm font-medium text-[var(--text-primary)] cursor-pointer"
            >
              Reduced Motion
            </label>
            <div className="text-xs text-[var(--text-muted)]">
              Disables edge-drawing and box-pop animations across all screens.
            </div>
          </div>
          <button
            id="reduced-motion-toggle"
            type="button"
            role="switch"
            aria-checked={settings.reducedMotion}
            onClick={() =>
              updateSettings({ reducedMotion: !settings.reducedMotion })
            }
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
              settings.reducedMotion
                ? 'bg-cyan-400'
                : 'bg-[var(--bg-surface-elevated)]'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                settings.reducedMotion ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Sound Toggle */}
        <div className="flex items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-5">
          <div>
            <label
              htmlFor="sound-fx-toggle"
              className="text-sm font-medium text-[var(--text-primary)] cursor-pointer"
            >
              Arcade Audio Effects
            </label>
            <div className="text-xs text-[var(--text-muted)]">
              Synthesized audio feedback for edges, captures, and match wins.
            </div>
          </div>
          <button
            id="sound-fx-toggle"
            type="button"
            role="switch"
            aria-checked={settings.soundEnabled}
            onClick={() =>
              updateSettings({ soundEnabled: !settings.soundEnabled })
            }
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
              settings.soundEnabled
                ? 'bg-cyan-400'
                : 'bg-[var(--bg-surface-elevated)]'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                settings.soundEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Player & Match Defaults */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-6">
        <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
          Player &amp; Match Defaults
        </h2>

        <div>
          <label
            htmlFor="default-player-name"
            className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
          >
            Player Display Name
          </label>
          <input
            id="default-player-name"
            type="text"
            maxLength={24}
            value={settings.playerDisplayName}
            onChange={(e) =>
              updateSettings({ playerDisplayName: e.target.value })
            }
            placeholder="Commander"
            className="w-full max-w-sm rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-cyan-400 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 border-t border-[var(--border-subtle)] pt-5">
          <div className="space-y-2">
            <div className="text-sm font-medium text-[var(--text-primary)]">
              Default Board Size
            </div>
            <div className="flex gap-2">
              {boardSizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  aria-pressed={settings.defaultBoardSize === size}
                  onClick={() => updateSettings({ defaultBoardSize: size })}
                  className={`flex-1 rounded-lg border py-2 font-mono-tabular text-xs font-semibold transition-colors cursor-pointer ${
                    settings.defaultBoardSize === size
                      ? 'border-cyan-400 bg-cyan-400/15 text-cyan-400'
                      : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {size}×{size}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-sm font-medium text-[var(--text-primary)]">
              Default Game Mode
            </div>
            <div className="flex gap-2">
              {(
                [
                  { id: 'ai', label: 'vs Computer' },
                  { id: 'local', label: 'Local 2P' },
                ] as { id: GameMode; label: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={settings.defaultGameMode === m.id}
                  onClick={() => updateSettings({ defaultGameMode: m.id })}
                  className={`flex-1 rounded-lg border py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    settings.defaultGameMode === m.id
                      ? 'border-cyan-400 bg-cyan-400/15 text-cyan-400'
                      : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-2 border-t border-[var(--border-subtle)] pt-5">
          <div className="text-sm font-medium text-[var(--text-primary)]">
            Default AI Difficulty
          </div>
          <div className="flex gap-2 max-w-sm">
            {difficulties.map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={settings.defaultDifficulty === d}
                onClick={() => updateSettings({ defaultDifficulty: d })}
                className={`flex-1 rounded-lg border py-2 text-xs font-semibold capitalize transition-colors cursor-pointer ${
                  settings.defaultDifficulty === d
                    ? 'border-cyan-400 bg-cyan-400/15 text-cyan-400'
                    : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Data Management */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
          Local Data Management
        </h2>
        <p className="text-xs text-[var(--text-muted)]">
          Manage your saved career metrics, unlocked achievements, and active
          match storage.
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={() => setConfirmStatsOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] hover:border-rose-400/50 hover:text-rose-400 transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Reset Statistics
          </button>

          <button
            type="button"
            onClick={() => setConfirmWipeOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-400 hover:bg-rose-500/20 transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Reset All Local Game Data
          </button>
        </div>
      </section>

      <ConfirmModal
        open={confirmStatsOpen}
        title="Reset Statistics?"
        description="This clears your match history, win rate, and box counts. Settings and unlocked achievements will remain."
        onClose={() => setConfirmStatsOpen(false)}
        actions={[
          {
            label: 'Cancel',
            variant: 'secondary',
            onClick: () => setConfirmStatsOpen(false),
          },
          {
            label: 'Reset Statistics',
            variant: 'danger',
            onClick: () => {
              resetStats();
              setConfirmStatsOpen(false);
            },
          },
        ]}
      />

      <ConfirmModal
        open={confirmWipeOpen}
        title="Reset All Local Data?"
        description="This deletes all saved matches, statistics, unlocked achievements, and restores default settings."
        onClose={() => setConfirmWipeOpen(false)}
        actions={[
          {
            label: 'Cancel',
            variant: 'secondary',
            onClick: () => setConfirmWipeOpen(false),
          },
          {
            label: 'Wipe Everything',
            variant: 'danger',
            onClick: () => {
              setConfirmWipeOpen(false);
              resetAllData();
            },
          },
        ]}
      />
    </main>
  );
};
