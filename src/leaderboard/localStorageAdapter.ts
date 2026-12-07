import { normalizeLeaderboardEntry } from '@leaderboard/normalizeEntry';
import { upsertPersonalBestInList } from '@leaderboard/upsertPersonalBest';
import type {
	LeaderboardEntry,
	LeaderboardPort,
	UpsertPersonalBestInput,
	UpsertPersonalBestResult,
} from '@leaderboard/types';

const STORAGE_KEY = 'sudoku.leaderboard.v1';

function readAll(): LeaderboardEntry[] {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw) as LeaderboardEntry[];
		if (!Array.isArray(parsed)) return [];
		return parsed.map((entry) => normalizeLeaderboardEntry(entry));
	} catch {
		return [];
	}
}

function writeAll(entries: LeaderboardEntry[]): void {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

export function removeLocalLeaderboardEntryById(id: string): boolean {
	const entries = readAll();
	const next = entries.filter((entry) => entry.id !== id);
	if (next.length === entries.length) return false;
	writeAll(next);
	return true;
}

export const localStorageLeaderboardAdapter: LeaderboardPort = {
	list(): LeaderboardEntry[] {
		return readAll();
	},
	upsertPersonalBest(
		input: UpsertPersonalBestInput,
	): UpsertPersonalBestResult {
		const { entries, result } = upsertPersonalBestInList(readAll(), input);
		if (result.improved) writeAll(entries);
		return result;
	},
	clear(): void {
		localStorage.removeItem(STORAGE_KEY);
	},
};