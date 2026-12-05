import { localStorageLeaderboardAdapter } from '@leaderboard/localStorageAdapter';

export type {
	LeaderboardEntry,
	LeaderboardFilter,
	LeaderboardPort,
	UpsertPersonalBestInput,
	UpsertPersonalBestResult,
} from '@leaderboard/types';
export { filterLeaderboardEntries, sortLeaderboardEntries } from '@leaderboard/filterEntries';
export { localStorageLeaderboardAdapter };

/** Swap for an API-backed adapter later. */
export const leaderboard = localStorageLeaderboardAdapter;