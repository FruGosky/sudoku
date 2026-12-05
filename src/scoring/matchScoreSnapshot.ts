import { computeScore } from '@scoring/computeScore';
import type { Difficulty, GameVariant } from '@/types/game.types';

/** Raw facts stored with each finished match for score recomputation later. */
export type MatchScoreSnapshot = {
	baseScore: number;
	timeMult: number;
	timeFineBonus: number;
	finalScore: number;
};

export function buildMatchScoreSnapshot(
	solvedCount: number,
	elapsedMs: number,
	gameVariant: GameVariant,
	difficulty: Difficulty,
): MatchScoreSnapshot {
	const breakdown = computeScore(solvedCount, elapsedMs, gameVariant, difficulty);
	return {
		baseScore: breakdown.baseScore,
		timeMult: breakdown.timeMult,
		timeFineBonus: breakdown.timeFineBonus,
		finalScore: breakdown.finalScore,
	};
}