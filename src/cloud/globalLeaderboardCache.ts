import type { LeaderboardEntry } from '@leaderboard/types';

const STORAGE_KEY = 'sudoku.leaderboard.globalCache.v1';

export function readGlobalLeaderboardCache(): LeaderboardEntry[] {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw) as LeaderboardEntry[];
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}

export function writeGlobalLeaderboardCache(entries: LeaderboardEntry[]): void {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}