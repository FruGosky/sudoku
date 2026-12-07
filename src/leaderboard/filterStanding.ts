import {
	formatGameModeLine,
	DIFFICULTY_LABELS,
	VARIANT_LABELS,
} from '@/constants/gameLabels';
import {
	filterLeaderboardEntries,
	sortLeaderboardEntries,
} from '@leaderboard/filterEntries';
import type { LeaderboardEntry, LeaderboardFilter } from '@leaderboard/types';

export type LeaderboardFilterStanding = {
	entry: LeaderboardEntry;
	/** Global rank in the filtered board; null when unranked or not in pool. */
	rank: number | null;
};

export function formatLeaderboardFilterScope(filter: LeaderboardFilter): string {
	const { gameVariant, difficulty } = filter;
	if (gameVariant === 'all' && difficulty === 'all') {
		return 'all modes';
	}
	if (gameVariant === 'all' && difficulty !== 'all') {
		return `all modes · ${DIFFICULTY_LABELS[difficulty]}`;
	}
	if (difficulty === 'all' && gameVariant !== 'all') {
		return `${VARIANT_LABELS[gameVariant]} · any difficulty`;
	}
	if (gameVariant !== 'all' && difficulty !== 'all') {
		return formatGameModeLine(gameVariant, difficulty);
	}
	return 'all modes';
}

export function bestEntryForFilter(
	userEntries: LeaderboardEntry[],
	filter: LeaderboardFilter,
): LeaderboardEntry | null {
	const matches = filterLeaderboardEntries(userEntries, filter);
	if (matches.length === 0) return null;
	return sortLeaderboardEntries(matches)[0];
}

function sameLeaderboardSlot(
	a: LeaderboardEntry,
	b: LeaderboardEntry,
): boolean {
	if (a.id === b.id) return true;
	if (
		a.userId &&
		b.userId &&
		a.userId === b.userId &&
		a.gameVariant === b.gameVariant &&
		a.difficulty === b.difficulty
	) {
		return true;
	}
	return false;
}

/** Same rank rules as the leaderboard table (`excludedFromRank` → no #). */
export function rankOfEntryInFilteredPool(
	pool: LeaderboardEntry[],
	filter: LeaderboardFilter,
	entry: LeaderboardEntry,
): number | null {
	if (entry.excludedFromRank) return null;

	const sorted = sortLeaderboardEntries(filterLeaderboardEntries(pool, filter));
	let rank = 0;
	for (const row of sorted) {
		if (!row.excludedFromRank) rank++;
		if (sameLeaderboardSlot(row, entry)) {
			return rank;
		}
	}
	return null;
}

export function resolveLeaderboardFilterStanding(
	userEntries: LeaderboardEntry[],
	pool: LeaderboardEntry[],
	filter: LeaderboardFilter,
): LeaderboardFilterStanding | null {
	const entry = bestEntryForFilter(userEntries, filter);
	if (!entry) return null;
	const rank = rankOfEntryInFilteredPool(pool, filter, entry);
	return { entry, rank };
}