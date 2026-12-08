/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React from 'react';
import { GameView } from './components/game/GameView';
import { Navbar } from './components/layout/Navbar';
import { LobbyView } from './components/lobby/LobbyView';
import { ResultsView } from './components/results/ResultsView';
import { SettingsView } from './components/settings/SettingsView';
import { SetupView } from './components/setup/SetupView';
import { StatisticsView } from './components/statistics/StatisticsView';
import { GameProvider, useGame } from './context/GameContext';

const AppShell: React.FC = () => {
  const { screen } = useGame();

  if (screen === 'game') {
    return (
      <div className="min-h-screen territory-ambient">
        <GameView />
      </div>
    );
  }

  return (
    <div className="min-h-screen territory-ambient flex flex-col">
      <Navbar />
      <div className="flex-1">
        {screen === 'lobby' && <LobbyView />}
        {screen === 'setup' && <SetupView />}
        {screen === 'results' && <ResultsView />}
        {screen === 'statistics' && <StatisticsView />}
        {screen === 'settings' && <SettingsView />}
      </div>
    </div>
  );
};

export default function App() {
  return (
    <GameProvider>
      <AppShell />
    </GameProvider>
  );
}
