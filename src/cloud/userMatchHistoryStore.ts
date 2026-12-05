import { fetchUserMatchHistory } from '@/cloud/matchHistoryRemote';
import type { MatchHistoryEntry } from '@matchHistory/types';

const cache = new Map<string, MatchHistoryEntry[]>();
const inFlight = new Map<string, Promise<MatchHistoryEntry[]>>();
const listeners = new Set<() => void>();

function notify(): void {
	for (const listener of listeners) listener();
}

export function subscribeUserMatchHistory(listener: () => void): () => void {
	listeners.add(listener);
	return () => listeners.delete(listener);
}

export function getUserMatchHistory(userId: string): MatchHistoryEntry[] | null {
	return cache.get(userId) ?? null;
}

export function clearUserMatchHistoryCache(): void {
	cache.clear();
	inFlight.clear();
	notify();
}

export async function refreshUserMatchHistory(
	userId: string,
	options?: { force?: boolean },
): Promise<MatchHistoryEntry[]> {
	if (!options?.force && cache.has(userId)) {
		return cache.get(userId)!;
	}

	const pending = inFlight.get(userId);
	if (pending) return pending;

	const promise = fetchUserMatchHistory(userId)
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
export function resetUserMatchHistoryForTests(): void {
	cache.clear();
	inFlight.clear();
	listeners.clear();
}