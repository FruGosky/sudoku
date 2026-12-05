import { fetchUserLeaderboardEntries } from '@/cloud/leaderboardRemote';
import type { LeaderboardEntry } from '@leaderboard/types';

const cache = new Map<string, LeaderboardEntry[]>();
const inFlight = new Map<string, Promise<LeaderboardEntry[]>>();
const listeners = new Set<() => void>();

function notify(): void {
	for (const listener of listeners) listener();
}

export function subscribeUserLeaderboardEntries(
	listener: () => void,
): () => void {
	listeners.add(listener);
	return () => listeners.delete(listener);
}

export function getUserLeaderboardEntries(
	userId: string,
): LeaderboardEntry[] | null {
	return cache.get(userId) ?? null;
}

export function clearUserLeaderboardEntriesCache(): void {
	cache.clear();
	inFlight.clear();
	notify();
}

export function invalidateUserLeaderboardEntries(userId: string): void {
	cache.delete(userId);
	inFlight.delete(userId);
	notify();
}

export async function refreshUserLeaderboardEntries(
	userId: string,
	options?: { force?: boolean },
): Promise<LeaderboardEntry[]> {
	if (!options?.force && cache.has(userId)) {
		return cache.get(userId)!;
	}

	const pending = inFlight.get(userId);
	if (pending) return pending;

	const promise = fetchUserLeaderboardEntries(userId)
		.then((entries) => {
			cache.set(userId, entries);
			inFlight.delete(userId);
			notify();
			return entries;
		})
		.catch((err) => {
			inFlight.delete(userId);
			throw err;
		});

	inFlight.set(userId, promise);
	return promise;
}

/** Test helper */
export function resetUserLeaderboardEntriesForTests(): void {
	cache.clear();
	inFlight.clear();
	listeners.clear();
}