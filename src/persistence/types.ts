import type {
	CellState,
	Difficulty,
	GameStatus,
} from '@/types/game.types';

export type SavedGame = {
	version: 1;
	difficulty: Difficulty;
	cells: CellState[][];
	solution: number[][];
	livesLeft: number;
	isNoteMode: boolean;
	gameStatus: GameStatus;
	savedAt: string;
};

export interface GamePersistencePort {
	load(): SavedGame | null;
	save(game: SavedGame): void;
	clear(): void;
	hasSave(): boolean;
}