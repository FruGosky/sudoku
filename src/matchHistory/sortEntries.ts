import type { MatchHistoryEntry } from '@matchHistory/types';

export function sortMatchHistoryEntries(
	entries: MatchHistoryEntry[],
): MatchHistoryEntry[] {
	return [...entries].sort(
		(a, b) =>
			new Date(b.finishedAt).getTime() - new Date(a.finishedAt).getTime(),
	);
}