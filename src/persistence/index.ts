import { localStorageAdapter } from '@persistence/localStorageAdapter';

export type { GamePersistencePort, SavedGame } from '@persistence/types';
export { localStorageAdapter };

/** Swap this implementation when adding cloud save. */
export const gamePersistence = localStorageAdapter;