import type { Difficulty, GameVariant } from '@/types/game.types';

/**
 * Player-paced reference runs (`calibration.test.ts`).
 * Times come from owner playtesting (Dec 2025), not theoretical speedruns.
 */
export type ScoreCalibrationAnchor = {
	id: string;
	gameVariant: GameVariant;
	difficulty: Difficulty;
	solvedCount: number;
	elapsedMs: number;
	minScore?: number;
	maxScore?: number;
};

export const SCORE_CALIBRATION_ANCHORS: ScoreCalibrationAnchor[] = [
	{
		id: 'classic_easy_slow',
		gameVariant: 'classic',
		difficulty: 'easy',
		solvedCount: 35,
		elapsedMs: 8 * 60_000,
		minScore: 10_000,
		maxScore: 40_000,
	},
	{
		id: 'classic_easy_medium',
		gameVariant: 'classic',
		difficulty: 'easy',
		solvedCount: 38,
		elapsedMs: 4 * 60_000,
		minScore: 10_000,
		maxScore: 100_000,
	},
	{
		id: 'classic_easy_comfortable',
		gameVariant: 'classic',
		difficulty: 'easy',
		solvedCount: 38,
		elapsedMs: 160_000,
		minScore: 10_000,
		maxScore: 100_000,
	},
	{
		id: 'classic_easy_fast',
		gameVariant: 'classic',
		difficulty: 'easy',
		solvedCount: 41,
		elapsedMs: 110_000,
		minScore: 15_000,
		maxScore: 100_000,
	},
	{
		id: 'classic_medium',
		gameVariant: 'classic',
		difficulty: 'medium',
		solvedCount: 43,
		elapsedMs: 7 * 60_000,
		minScore: 10_000,
		maxScore: 100_000,
	},
	{
		id: 'classic_extreme_fast',
		gameVariant: 'classic',
		difficulty: 'extreme',
		solvedCount: 64,
		elapsedMs: 10 * 60_000,
		minScore: 10_000,
		maxScore: 99_999,
	},
	{
		id: 'killer_hard_fast',
		gameVariant: 'killer',
		difficulty: 'hard',
		solvedCount: 70,
		elapsedMs: 756_000,
		minScore: 10_000,
		maxScore: 100_000,
	},
	{
		id: 'killer_extreme_typical',
		gameVariant: 'killer',
		difficulty: 'extreme',
		solvedCount: 81,
		elapsedMs: 32 * 60_000,
		minScore: 10_000,
		maxScore: 100_000,
	},
	{
		id: 'killer_extreme_strong',
		gameVariant: 'killer',
		difficulty: 'extreme',
		solvedCount: 81,
		elapsedMs: 26 * 60_000,
		minScore: 10_000,
		maxScore: 100_000,
	},
	{
		id: 'killer_extreme_elite',
		gameVariant: 'killer',
		difficulty: 'extreme',
		solvedCount: 81,
		elapsedMs: 21 * 60_000,
		minScore: 100_001,
	},
];