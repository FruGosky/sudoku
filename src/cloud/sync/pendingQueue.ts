import type { UpsertDailyScoreInput } from '@/cloud/dailyRemote';
import type { UpsertPersonalBestInput } from '@leaderboard/types';
import type { AppendMatchInput } from '@matchHistory/types';

const STORAGE_KEY = 'sudoku.cloudSync.pending.v1';

export type PendingLeaderboardOp = {
	type: 'leaderboard';
	input: UpsertPersonalBestInput;
};

export type PendingMatchOp = {
	type: 'match';
	clientId: string;
	input: AppendMatchInput;
};

export type PendingDailyOp = {
	type: 'daily';
	input: UpsertDailyScoreInput;
};

export type PendingOp = PendingLeaderboardOp | PendingMatchOp | PendingDailyOp;

function readAll(): PendingOp[] {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw) as PendingOp[];
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}

function writeAll(ops: PendingOp[]): void {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(ops));
}

export function pendingQueueSize(): number {
	return readAll().length;
}

export function enqueuePending(op: PendingOp): void {
	writeAll([...readAll(), op]);
}

export function dequeuePending(): PendingOp | null {
	const all = readAll();
	if (all.length === 0) return null;
	const [head, ...rest] = all;
	writeAll(rest);
	return head ?? null;
}

export function clearPendingQueue(): void {
	localStorage.removeItem(STORAGE_KEY);
}