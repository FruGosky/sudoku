import { localStorageMatchHistoryAdapter } from '@matchHistory/localStorageAdapter';

export type {
	AppendMatchInput,
	MatchHistoryEntry,
	MatchHistoryPort,
	MatchOutcome,
} from '@matchHistory/types';
export { localStorageMatchHistoryAdapter };
export { sortMatchHistoryEntries } from '@matchHistory/sortEntries';

/** Replace with an API-backed adapter when the server history endpoint ships. */
export const matchHistory = localStorageMatchHistoryAdapter;