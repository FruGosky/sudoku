import { GRID_SIZE } from '@engine/constants';
import { NO_CAGE } from '@engine/killer/cageMap';
import type { GamePersistencePort, SavedGame, SavedGameV1 } from '@persistence/types';

const STORAGE_KEY = 'sudoku.savedGame.v2';

function emptyCageMap(): number[][] {
	return Array.from({ length: GRID_SIZE }, () =>
		Array(GRID_SIZE).fill(NO_CAGE),
	);
}

function migrateV1(saved: SavedGameV1): SavedGame {
	return {
		version: 2,
		difficulty: saved.difficulty,
		gameVariant: 'classic',
		cells: saved.cells,
		solution: saved.solution,
		cages: [],
		cageMap: emptyCageMap(),
		livesLeft: saved.livesLeft,
		isNoteMode: saved.isNoteMode,
		gameStatus: saved.gameStatus,
		savedAt: saved.savedAt,
		timerElapsedMs: saved.timerElapsedMs ?? 0,
	};
}

export const localStorageAdapter: GamePersistencePort = {
	load(): SavedGame | null {
		try {
			const raw =
				localStorage.getItem(STORAGE_KEY) ??
				localStorage.getItem('sudoku.savedGame.v1');
			if (!raw) return null;
			const parsed = JSON.parse(raw) as SavedGame | SavedGameV1;
			if (parsed.version === 2 || parsed.version === 3) {
				return {
					...parsed,
					timerElapsedMs: parsed.timerElapsedMs ?? 0,
				};
			}
			if (parsed.version === 1) return migrateV1(parsed);
			return null;
		} catch {
			return null;
		}
	},
	save(game: SavedGame): void {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(game));
	},
	clear(): void {
		localStorage.removeItem(STORAGE_KEY);
		localStorage.removeItem('sudoku.savedGame.v1');
	},
	hasSave(): boolean {
		return this.load() !== null;
	},
};