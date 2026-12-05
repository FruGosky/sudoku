import { hybridMatchHistoryAdapter } from '@matchHistory/hybridAdapter';
import { localStorageMatchHistoryAdapter } from '@matchHistory/localStorageAdapter';

export type {
	AppendMatchInput,
	MatchHistoryEntry,
	MatchHistoryPort,
	MatchOutcome,
} from '@matchHistory/types';
export { localStorageMatchHistoryAdapter };
export { sortMatchHistoryEntries } from '@matchHistory/sortEntries';

export const matchHistory = hybridMatchHistoryAdapter;