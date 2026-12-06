import {
	TIME_MULT_AT_PAR,
	TIME_MULT_MAX,
	TIME_MULT_MIN,
	TIME_MULT_SLOPE,
	TIME_FINE_POINTS_PER_SECOND,
	computeRawBaseScore,
	parSecondsPerCell,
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
	/** Present when the win was on today's daily puzzle. */
	dailyLeaderboardSaved?: boolean;
	dailyPersonalBestImproved?: boolean;
	dailyCountedTowardTotal?: boolean;
	dailiesPlayedTotal?: number | null;
	/** Today's daily already scored; this win was for fun only. */
	dailyForFun?: boolean;
};

function clamp(value: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, value));
}

export function computeTimeMultiplier(
	solvedCount: number,
	elapsedMs: number,
	difficulty: Difficulty,
): number {
	if (solvedCount <= 0) return TIME_MULT_AT_PAR;
	const elapsedSeconds = Math.max(elapsedMs / 1000, 1);
	const parSeconds = solvedCount * parSecondsPerCell(difficulty);
	const ratio = parSeconds / elapsedSeconds;
	const raw = TIME_MULT_AT_PAR + TIME_MULT_SLOPE * (ratio - 1);
	return clamp(raw, TIME_MULT_MIN, TIME_MULT_MAX);
}

export function computeTimeFineBonus(
	solvedCount: number,
	elapsedMs: number,
	difficulty: Difficulty,
): number {
	if (solvedCount <= 0) return 0;
	const parCell = parSecondsPerCell(difficulty);
	const parMs = solvedCount * parCell * 1000;
	const secFromPar = Math.trunc((elapsedMs - parMs) / 1000);
	const subSecondTiebreak = Math.trunc((elapsedMs % 1000) / 100);
	return (-secFromPar - subSecondTiebreak) * TIME_FINE_POINTS_PER_SECOND;
}

export function computeScore(
	solvedCount: number,
	elapsedMs: number,
	gameVariant: GameVariant = 'classic',
	difficulty: Difficulty = 'medium',
): ScoreBreakdown {
	const rawBase = computeRawBaseScore(solvedCount, gameVariant, difficulty);
	const baseScore = Math.round(rawBase);
	const timeMult = computeTimeMultiplier(solvedCount, elapsedMs, difficulty);
	const timeFineBonus = computeTimeFineBonus(solvedCount, elapsedMs, difficulty);
	const multComponent = Math.round(rawBase * timeMult);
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