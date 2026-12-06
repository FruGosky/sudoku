import { sortMatchHistoryEntries } from '@matchHistory/sortEntries';
import type {
	AppendMatchInput,
	MatchHistoryEntry,
	MatchHistoryPort,
} from '@matchHistory/types';

const STORAGE_KEY = 'sudoku.matchHistory.v1';

function newEntryId(): string {
	if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
		return crypto.randomUUID();
	}
	return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

function readAll(): MatchHistoryEntry[] {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw) as MatchHistoryEntry[];
		if (!Array.isArray(parsed)) return [];
		return parsed.map((entry) => ({
			...entry,
			puzzleSnapshot: entry.puzzleSnapshot ?? null,
		}));
	} catch {
		return [];
	}
}

function writeAll(entries: MatchHistoryEntry[]): void {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

export const localStorageMatchHistoryAdapter: MatchHistoryPort = {
	list(): MatchHistoryEntry[] {
		return sortMatchHistoryEntries(readAll());
	},
	append(input: AppendMatchInput): MatchHistoryEntry {
		const entry: MatchHistoryEntry = {
			id: newEntryId(),
			playerName: input.playerName,
			gameVariant: input.gameVariant,
			difficulty: input.difficulty,
			outcome: input.outcome,
			elapsedMs: input.elapsedMs,
			solvedCount: input.solvedCount,
			score: input.score,
			finishedAt: input.finishedAt ?? new Date().toISOString(),
			puzzleSnapshot: input.puzzleSnapshot ?? null,
		};
		writeAll([...readAll(), entry]);
		return entry;
	},
	clear(): void {
		localStorage.removeItem(STORAGE_KEY);
	},
};

/** Merge remote + local without re-issuing ids. */
export function replaceMatchHistoryEntries(entries: MatchHistoryEntry[]): void {
	writeAll(sortMatchHistoryEntries(entries));
}

export function patchMatchHistoryEntry(
	clientId: string,
	patch: Partial<Pick<MatchHistoryEntry, 'serverId'>>,
): void {
	const all = readAll();
	const next = all.map((entry) =>
		entry.id === clientId ? { ...entry, ...patch } : entry,
	);
	writeAll(next);
}

export function findLocalMatchHistoryEntry(
	matchId: string,
): MatchHistoryEntry | null {
	const all = readAll();
	return (
		all.find(
			(entry) => entry.serverId === matchId || entry.id === matchId,
		) ?? null
	);
}