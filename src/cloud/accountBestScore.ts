import { refreshUserLeaderboardEntries } from '@/cloud/userLeaderboardEntriesStore';
import { getAuthSnapshot } from '@/cloud/auth/session';
import { isSupabaseConfigured } from '@/cloud/env';

let cachedBestScore: number | null = null;
const listeners = new Set<() => void>();

function notify(): void {
	for (const listener of listeners) listener();
}

export function getAccountBestScore(): number | null {
	return cachedBestScore;
}

export function subscribeAccountBestScore(listener: () => void): () => void {
	listeners.add(listener);
	return () => listeners.delete(listener);
}

export function clearAccountBestScore(): void {
	cachedBestScore = null;
	notify();
}

export async function refreshAccountBestScore(): Promise<number | null> {
	if (!isSupabaseConfigured()) {
		clearAccountBestScore();
		return null;
	}
	const { user } = getAuthSnapshot();
	if (!user) {
		clearAccountBestScore();
		return null;
	}

	const entries = await refreshUserLeaderboardEntries(user.id);
	if (entries.length === 0) {
		cachedBestScore = null;
	} else {
		cachedBestScore = Math.max(...entries.map((e) => e.finalScore));
	}
	notify();
	return cachedBestScore;
}

/** Test helper */
export function resetAccountBestScoreForTests(): void {
	cachedBestScore = null;
	listeners.clear();
}