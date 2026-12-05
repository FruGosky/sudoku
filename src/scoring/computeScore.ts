import {
	PAR_SECONDS_PER_CELL,
	POINTS_PER_CELL,
	TIME_MULT_AT_PAR,
	TIME_MULT_MAX,
	TIME_MULT_MIN,
	TIME_MULT_SLOPE,
} from '@scoring/constants';
import type { Difficulty, GameVariant } from '@/types/game.types';

export type ScoreBreakdown = {
	solvedCount: number;
	baseScore: number;
	timeMult: number;
	/** Integer adjustment from seconds vs par time (see computeTimeFineBonus). */
	timeFineBonus: number;
	finalScore: number;
	elapsedMs: number;
};

export type WinScoreSnapshot = ScoreBreakdown & {
	gameVariant: GameVariant;
	difficulty: Difficulty;
	leaderboardSaved: boolean;
	personalBestImproved: boolean;
	/** Best score stored for this mode + difficulty after upsert (if saved). */
	storedBestScore: number | null;
	/** Points above previous personal best; null if first record or not improved. */
	beatPreviousBy: number | null;
	/** Admin testing tools were used on this run. */
	leaderboardExcluded?: boolean;
};

function clamp(value: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, value));
}

export function computeTimeMultiplier(
	solvedCount: number,
	elapsedMs: number,
): number {
	if (solvedCount <= 0) return TIME_MULT_AT_PAR;
	const elapsedSeconds = Math.max(elapsedMs / 1000, 1);
	const parSeconds = solvedCount * PAR_SECONDS_PER_CELL;
	const ratio = parSeconds / elapsedSeconds;
	const raw = TIME_MULT_AT_PAR + TIME_MULT_SLOPE * (ratio - 1);
	return clamp(raw, TIME_MULT_MIN, TIME_MULT_MAX);
}

export function computeTimeFineBonus(
	solvedCount: number,
	elapsedMs: number,
): number {
	if (solvedCount <= 0) return 0;
	const parMs = solvedCount * PAR_SECONDS_PER_CELL * 1000;
	const secFromPar = Math.trunc((elapsedMs - parMs) / 1000);
	/** Within the same whole second, slower elapsed loses up to 9 pts. */
	const subSecondTiebreak = Math.trunc((elapsedMs % 1000) / 100);
	return -secFromPar - subSecondTiebreak;
}

export function computeScore(
	solvedCount: number,
	elapsedMs: number,
): ScoreBreakdown {
	const baseScore = solvedCount * POINTS_PER_CELL;
	const timeMult = computeTimeMultiplier(solvedCount, elapsedMs);
	const timeFineBonus = computeTimeFineBonus(solvedCount, elapsedMs);
	const multComponent = Math.round(baseScore * timeMult);
	const finalScore = multComponent + timeFineBonus;
	return {
		solvedCount,
		baseScore,
		timeMult,
		timeFineBonus,
		finalScore,
		elapsedMs,
	};
}