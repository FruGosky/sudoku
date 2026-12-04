import type { GamePersistencePort, SavedGame } from '@persistence/types';

const STORAGE_KEY = 'sudoku.savedGame.v1';

export const localStorageAdapter: GamePersistencePort = {
	load(): SavedGame | null {
		try {
			const raw = localStorage.getItem(STORAGE_KEY);
			if (!raw) return null;
			const parsed = JSON.parse(raw) as SavedGame;
			if (parsed.version !== 1) return null;
			return parsed;
		} catch {
			return null;
		}
	},
	save(game: SavedGame): void {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(game));
	},
	clear(): void {
		localStorage.removeItem(STORAGE_KEY);
	},
	hasSave(): boolean {
		return this.load() !== null;
	},
};