import type {
  AchievementDefinition,
  AchievementId,
  GameSnapshot,
  PlayerStatistics,
  UnlockedAchievements,
} from '../types/game';

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first_territory',
    title: 'First Territory',
    description: 'Win your first completed match.',
  },
  {
    id: 'strategist',
    title: 'Strategist',
    description: 'Achieve 5 total victories.',
  },
  {
    id: 'dominator',
    title: 'Dominator',
    description: 'Achieve 10 total victories.',
  },
  {
    id: 'perfect_capture',
    title: 'Perfect Capture',
    description: 'Claim 2 or more boxes in a single turn.',
  },
  {
    id: 'comeback',
    title: 'Comeback',
    description: 'Win a match after trailing behind your opponent.',
  },
  {
    id: 'hard_challenger',
    title: 'Hard Challenger',
    description: 'Defeat the computer on Hard difficulty.',
  },
  {
    id: 'territory_master',
    title: 'Territory Master',
    description: 'Win a match on the 8 × 8 board.',
  },
];

export function evaluateUnlockedAchievements(
  currentUnlocked: UnlockedAchievements,
  finishedGame: GameSnapshot,
  updatedStats: PlayerStatistics
): {
  nextUnlocked: UnlockedAchievements;
  newlyUnlocked: AchievementDefinition[];
} {
  const now = Date.now();
  const nextUnlocked: UnlockedAchievements = { ...currentUnlocked };
  const newlyUnlocked: AchievementDefinition[] = [];

  const p1Won = finishedGame.winner === 1;
  // In local mode, a win by either player counts if we track P1 or local wins;
  // wait: in AI mode user is always P1. In local mode, user is P1 as primary profile,
  // or if P1 won. Let's check: statistics track Player 1 vs AI & overall.
  // Let's also grant p1 achievements when Player 1 wins (and Perfect Capture if P1 claimed >=2 boxes in a turn).
  const check = (id: AchievementId, condition: boolean) => {
    if (condition && nextUnlocked[id] === undefined) {
      nextUnlocked[id] = now;
      const def = ACHIEVEMENTS.find((a) => a.id === id);
      if (def) newlyUnlocked.push(def);
    }
  };

  check('first_territory', updatedStats.wins >= 1);
  check('strategist', updatedStats.wins >= 5);
  check('dominator', updatedStats.wins >= 10);
  check('perfect_capture', finishedGame.p1MaxBoxesInTurn >= 2);
  check('comeback', p1Won && finishedGame.p1TrailedBehind);
  check(
    'hard_challenger',
    p1Won &&
      finishedGame.config.mode === 'ai' &&
      finishedGame.config.difficulty === 'hard'
  );
  check(
    'territory_master',
    p1Won && finishedGame.config.boardSize === 8
  );

  return { nextUnlocked, newlyUnlocked };
}
