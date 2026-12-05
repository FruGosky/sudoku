import { computeScore } from '@scoring/computeScore';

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
): MatchScoreSnapshot {
	const breakdown = computeScore(solvedCount, elapsedMs);
	return {
		baseScore: breakdown.baseScore,
		timeMult: breakdown.timeMult,
		timeFineBonus: breakdown.timeFineBonus,
		finalScore: breakdown.finalScore,
	};
}