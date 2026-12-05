import { sortLeaderboardEntries } from '@leaderboard/filterEntries';
import type { LeaderboardEntry } from '@leaderboard/types';
import type { Difficulty, GameVariant } from '@/types/game.types';

export function compareLeaderboardEntries(
	a: LeaderboardEntry,
	b: LeaderboardEntry,
): number {
	if (b.finalScore !== a.finalScore) return b.finalScore - a.finalScore;
	if (a.elapsedMs !== b.elapsedMs) return a.elapsedMs - b.elapsedMs;
	return b.achievedAt.localeCompare(a.achievedAt);
}

export function entryIdentity(entry: LeaderboardEntry): string {
	return entry.userId ?? `name:${entry.playerName}`;
}

export function rankOnBoard(
	allEntries: LeaderboardEntry[],
	variant: GameVariant,
	difficulty: Difficulty,
	identity: string,
): number | null {
	const board = allEntries.filter(
		(e) => e.gameVariant === variant && e.difficulty === difficulty,
	);
	const sorted = sortLeaderboardEntries(board);
	const idx = sorted.findIndex((e) => entryIdentity(e) === identity);
	return idx >= 0 ? idx + 1 : null;
}

export function bestEntryOverall(
	entries: LeaderboardEntry[],
): LeaderboardEntry | null {
	if (entries.length === 0) return null;
	return entries.reduce((best, entry) =>
		compareLeaderboardEntries(entry, best) < 0 ? entry : best,
	);
}

/** Each player's single best score across all boards (for global standing). */
export function bestScorePerPlayer(
	allEntries: LeaderboardEntry[],
): LeaderboardEntry[] {
	const byPlayer = new Map<string, LeaderboardEntry>();
	for (const entry of allEntries) {
		const id = entryIdentity(entry);
		const prev = byPlayer.get(id);
		if (!prev || compareLeaderboardEntries(entry, prev) < 0) {
			byPlayer.set(id, entry);
		}
	}
	return [...byPlayer.values()];
}

export function globalStandingRank(
	allEntries: LeaderboardEntry[],
	identity: string,
): number | null {
	const standings = sortLeaderboardEntries(bestScorePerPlayer(allEntries));
	const idx = standings.findIndex((e) => entryIdentity(e) === identity);
	return idx >= 0 ? idx + 1 : null;
}