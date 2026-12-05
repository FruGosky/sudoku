export type SyncStatus = {
	syncing: boolean;
	pendingCount: number;
	lastError: string | null;
};

let status: SyncStatus = {
	syncing: false,
	pendingCount: 0,
	lastError: null,
};

const listeners = new Set<() => void>();

export function getSyncStatus(): SyncStatus {
	return status;
}

export function subscribeSyncStatus(listener: () => void): () => void {
	listeners.add(listener);
	return () => listeners.delete(listener);
}

export function patchSyncStatus(patch: Partial<SyncStatus>): void {
	status = { ...status, ...patch };
	for (const listener of listeners) listener();
}