import type { Difficulty, GameVariant } from '@/types/game.types';

/**
 * Scales `solvedCount ** SCORE_SIZE_EXPONENT` into the 5-digit score band.
 * Recalibrate via `scoring/calibration.test.ts` and `difficultyOrdering.test.ts`.
 */
export const POINTS_PER_CELL = 400;

export const SCORE_SIZE_EXPONENT = 1.14;

export const KILLER_BASE_SCORE_MULT = 1.14;

/** Extra base weight by difficulty (classic & killer). */
export const DIFFICULTY_SCORE_MULT: Record<Difficulty, number> = {
	easy: 1,
	medium: 1.14,
	hard: 1.32,
	extreme: 1.54,
};

/**
 * Par pace per cell for time mult / fine bonus — easier modes use a longer par
 * so raw speed on easy does not dominate harder difficulties.
 */
export const PAR_SECONDS_PER_CELL_BY_DIFFICULTY: Record<Difficulty, number> = {
	easy: 28,
	medium: 22,
	hard: 19,
	extreme: 16,
};

export const TIME_MULT_MIN = 0.72;
export const TIME_MULT_MAX = 1.6;
export const TIME_MULT_AT_PAR = 1;
export const TIME_MULT_SLOPE = 0.28;

export const TIME_FINE_POINTS_PER_SECOND = 3;

export function parSecondsPerCell(difficulty: Difficulty): number {
	return PAR_SECONDS_PER_CELL_BY_DIFFICULTY[difficulty];
}

export function computeRawBaseScore(
	solvedCount: number,
	gameVariant: GameVariant,
	difficulty: Difficulty,
): number {
	if (solvedCount <= 0) return 0;
	const raw =
		POINTS_PER_CELL *
		solvedCount ** SCORE_SIZE_EXPONENT *
		DIFFICULTY_SCORE_MULT[difficulty];
	return gameVariant === 'killer' ? raw * KILLER_BASE_SCORE_MULT : raw;
}