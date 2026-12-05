import type { LeaderboardEntry, LeaderboardFilter } from '@leaderboard/types';

export function filterLeaderboardEntries(
	entries: LeaderboardEntry[],
	filter: LeaderboardFilter,
): LeaderboardEntry[] {
	return entries.filter((entry) => {
		if (
			filter.gameVariant !== 'all' &&
			entry.gameVariant !== filter.gameVariant
		) {
			return false;
		}
		if (
			filter.difficulty !== 'all' &&
			entry.difficulty !== filter.difficulty
		) {
			return false;
		}
		return true;
	});
}

export function sortLeaderboardEntries(
	entries: LeaderboardEntry[],
): LeaderboardEntry[] {
	return [...entries].sort((a, b) => {
		if (b.finalScore !== a.finalScore) return b.finalScore - a.finalScore;
		if (a.elapsedMs !== b.elapsedMs) return a.elapsedMs - b.elapsedMs;
		return b.achievedAt.localeCompare(a.achievedAt);
	});
}