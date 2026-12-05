import type { Difficulty } from '@/types/game.types';

export const GRID_SIZE = 9;
export const BOX_SIZE = 3;
export const MAX_LIVES = 3;

/** Extra gap (px) between solid cell border and dashed cage, after border width. */
export const KILLER_CAGE_INSET_GAP_PX = 2;

export const KILLER_MAX_CAGE_CELLS = 4;
export const KILLER_MAX_SIZE_FOUR_CAGES_PER_GAME = 2;

export const DIFFICULTY_CLUE_RANGES: Record<
	Difficulty,
	{ min: number; max: number }
> = {
	easy: { min: 40, max: 46 },
	medium: { min: 32, max: 39 },
	hard: { min: 24, max: 31 },
	/** Fewer givens than hard; carving keeps a unique solution. */
	extreme: { min: 17, max: 23 },
};

/** Killer givens: fewer than classic; easy ≈ classic hard clue count. */
export const KILLER_DIFFICULTY_CLUE_RANGES: Record<
	Difficulty,
	{ min: number; max: number }
> = {
	easy: { min: 24, max: 31 },
	medium: { min: 17, max: 23 },
	hard: { min: 10, max: 16 },
	extreme: { min: 0, max: 0 },
};