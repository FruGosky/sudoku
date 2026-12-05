import { leaderboardSlotKey } from '@leaderboard/entryKey';
import type { LeaderboardEntry } from '@leaderboard/types';

function entrySlotKey(entry: LeaderboardEntry): string | null {
	return leaderboardSlotKey(
		entry.playerName,
		entry.gameVariant,
		entry.difficulty,
	);
}

/** Local device rows that are not already on the global board (by name × mode × difficulty). */
export function deviceOnlyLeaderboardEntries(
	globalEntries: LeaderboardEntry[],
	localEntries: LeaderboardEntry[],
): LeaderboardEntry[] {
	const onGlobal = new Set<string>();
	for (const entry of globalEntries) {
		const key = entrySlotKey(entry);
		if (key) onGlobal.add(key);
	}

	return localEntries
		.filter((entry) => {
			const key = entrySlotKey(entry);
			return key !== null && !onGlobal.has(key);
		})
		.map((entry) => ({ ...entry, excludedFromRank: true as const }));
}

export function mergeGlobalWithDeviceEntries(
	globalEntries: LeaderboardEntry[],
	localEntries: LeaderboardEntry[],
): LeaderboardEntry[] {
	return [...globalEntries, ...deviceOnlyLeaderboardEntries(globalEntries, localEntries)];
}