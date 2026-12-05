import { computeTimeFineBonus } from '@scoring/computeScore';
import type { LeaderboardEntry } from '@leaderboard/types';

export function normalizeLeaderboardEntry(
	raw: LeaderboardEntry,
): LeaderboardEntry {
	const timeFineBonus =
		typeof raw.timeFineBonus === 'number'
			? raw.timeFineBonus
			: computeTimeFineBonus(raw.solvedCount, raw.elapsedMs, raw.difficulty);
	return { ...raw, timeFineBonus };
}