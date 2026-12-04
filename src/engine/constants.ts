import type { Difficulty } from '@/types/game.types';

export const GRID_SIZE = 9;
export const BOX_SIZE = 3;
export const MAX_LIVES = 3;

export const DIFFICULTY_CLUE_RANGES: Record<
	Difficulty,
	{ min: number; max: number }
> = {
	easy: { min: 40, max: 46 },
	medium: { min: 32, max: 39 },
	hard: { min: 24, max: 31 },
};