import { localStorageMatchHistoryAdapter } from '@matchHistory/localStorageAdapter';
import type {
	AppendMatchInput,
	MatchHistoryPort,
	MatchHistoryEntry,
} from '@matchHistory/types';
import { cloudSync } from '@/cloud/sync/cloudSync';

export const hybridMatchHistoryAdapter: MatchHistoryPort = {
	list(): MatchHistoryEntry[] {
		return localStorageMatchHistoryAdapter.list();
	},
	append(input: AppendMatchInput): MatchHistoryEntry {
		const entry = localStorageMatchHistoryAdapter.append(input);
		void cloudSync.queueMatchSync(input, entry.id);
		return entry;
	},
	clear(): void {
		localStorageMatchHistoryAdapter.clear();
	},
};