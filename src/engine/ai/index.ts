import type { AIDifficulty, GameSnapshot } from '../../types/game';
import { chooseEasyMove } from './easyAI';
import { chooseHardMove } from './hardAI';
import { chooseMediumMove } from './mediumAI';

export function selectAIMove(
  state: GameSnapshot,
  difficulty: AIDifficulty = state.config.difficulty
): string | null {
  if (state.isFinished || state.isPaused) return null;

  switch (difficulty) {
    case 'easy':
      return chooseEasyMove(state);
    case 'medium':
      return chooseMediumMove(state);
    case 'hard':
      return chooseHardMove(state);
    default:
      return chooseMediumMove(state);
  }
}
