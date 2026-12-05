import { localStorageLeaderboardAdapter } from '@leaderboard/localStorageAdapter';
import type {
	LeaderboardPort,
	UpsertPersonalBestInput,
	UpsertPersonalBestResult,
} from '@leaderboard/types';
import { cloudSync } from '@/cloud/sync/cloudSync';

export const hybridLeaderboardAdapter: LeaderboardPort = {
	list() {
		return localStorageLeaderboardAdapter.list();
	},
	upsertPersonalBest(input: UpsertPersonalBestInput): UpsertPersonalBestResult {
		const result = localStorageLeaderboardAdapter.upsertPersonalBest(input);
		void cloudSync.queueLeaderboardUpsert(input);
		return result;
	},
	clear() {
		localStorageLeaderboardAdapter.clear();
	},
};