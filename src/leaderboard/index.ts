import { hybridLeaderboardAdapter } from '@leaderboard/hybridAdapter';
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

export const leaderboard = hybridLeaderboardAdapter;