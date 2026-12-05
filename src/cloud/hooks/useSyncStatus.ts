import {
	getSyncStatus,
	subscribeSyncStatus,
} from '@/cloud/sync/syncStatus';
import { useSyncExternalStore } from 'react';

export function useSyncStatus() {
	return useSyncExternalStore(subscribeSyncStatus, getSyncStatus, () => ({
		syncing: false,
		pendingCount: 0,
		lastError: null,
	}));
}