import type { Difficulty, GameVariant } from '@/types/game.types';

export type GameBoardKey = {
	gameVariant: GameVariant;
	difficulty: Difficulty;
};

export const ALL_GAME_BOARDS: GameBoardKey[] = [
	{ gameVariant: 'classic', difficulty: 'easy' },
	{ gameVariant: 'classic', difficulty: 'medium' },
	{ gameVariant: 'classic', difficulty: 'hard' },
	{ gameVariant: 'classic', difficulty: 'extreme' },
	{ gameVariant: 'killer', difficulty: 'easy' },
	{ gameVariant: 'killer', difficulty: 'medium' },
	{ gameVariant: 'killer', difficulty: 'hard' },
	{ gameVariant: 'killer', difficulty: 'extreme' },
];

export function boardKey(variant: GameVariant, difficulty: Difficulty): string {
	return `${variant}|${difficulty}`;
}