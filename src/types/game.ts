export type BoardSize = 4 | 6 | 8;

export type GameMode = 'ai' | 'local';

export type AIDifficulty = 'easy' | 'medium' | 'hard';

export type PlayerId = 1 | 2;

export type EdgeOrientation = 'h' | 'v';

export interface EdgeDef {
  id: string;
  orientation: EdgeOrientation;
  row: number;
  col: number;
  adjacentBoxIds: string[];
}

export interface BoxDef {
  id: string;
  row: number;
  col: number;
  edgeIds: [string, string, string, string]; // top, bottom, left, right
}

export interface BoardTopology {
  size: BoardSize;
  dotCount: number;
  edgeCount: number;
  boxCount: number;
  edges: EdgeDef[];
  edgesById: Record<string, EdgeDef>;
  boxes: BoxDef[];
  boxesById: Record<string, BoxDef>;
}

export interface PlayerNames {
  1: string;
  2: string;
}

export interface Scores {
  1: number;
  2: number;
}

export interface GameConfig {
  boardSize: BoardSize;
  mode: GameMode;
  difficulty: AIDifficulty;
  playerNames: PlayerNames;
}

export interface GameSnapshot {
  id: string;
  config: GameConfig;
  selectedEdges: Record<string, PlayerId>;
  boxOwners: Record<string, PlayerId>;
  scores: Scores;
  currentPlayer: PlayerId;
  lastEdgeId: string | null;
  lastClaimedBoxIds: string[];
  moveCount: number;
  isPaused: boolean;
  isFinished: boolean;
  winner: PlayerId | 'draw' | null;
  p1TrailedBehind: boolean;
  p1MaxBoxesInTurn: number;
  startedAt: number;
  updatedAt: number;
}

export interface MoveResult {
  valid: boolean;
  reason?: string;
  state: GameSnapshot;
  claimedBoxIds: string[];
  grantedExtraTurn: boolean;
  gameEnded: boolean;
}

export interface MatchRecord {
  id: string;
  mode: GameMode;
  difficulty?: AIDifficulty;
  boardSize: BoardSize;
  playerNames: PlayerNames;
  scores: Scores;
  winner: PlayerId | 'draw';
  totalBoxes: number;
  completedAt: number;
}

export interface PlayerStatistics {
  totalGames: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
  highestScore: number;
  totalBoxesClaimed: number;
  aiGames: number;
  localGames: number;
  recentMatches: MatchRecord[];
}

export type AchievementId =
  | 'first_territory'
  | 'strategist'
  | 'dominator'
  | 'perfect_capture'
  | 'comeback'
  | 'hard_challenger'
  | 'territory_master';

export interface AchievementDefinition {
  id: AchievementId;
  title: string;
  description: string;
}

export interface UnlockedAchievements {
  [key: string]: number | undefined; // timestamp unlocked
}

export type ThemePreference = 'navy' | 'obsidian' | 'light';
export type AnimationPreference = 'full' | 'minimal';

export interface UserSettings {
  theme: ThemePreference;
  animations: AnimationPreference;
  reducedMotion: boolean;
  soundEnabled: boolean;
  playerDisplayName: string;
  defaultBoardSize: BoardSize;
  defaultGameMode: GameMode;
  defaultDifficulty: AIDifficulty;
}

export type AppScreen =
  | 'lobby'
  | 'setup'
  | 'game'
  | 'results'
  | 'statistics'
  | 'settings';
