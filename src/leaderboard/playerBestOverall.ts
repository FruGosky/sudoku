import { leaderboard } from '@leaderboard/index';
import type { LeaderboardEntry } from '@leaderboard/types';

export function getPlayerBestOverallScore(
	playerName: string,
): LeaderboardEntry | null {
	const mine = leaderboard
		.list()
		.filter((e) => e.playerName === playerName);
	if (mine.length === 0) return null;
	return mine.reduce((best, entry) =>
		entry.finalScore > best.finalScore ? entry : best,
	);
}