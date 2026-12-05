import type {
	Cage,
	CellState,
	Difficulty,
	GameStatus,
	GameVariant,
} from '@/types/game.types';

export type SavedGameV1 = {
	version: 1;
	difficulty: Difficulty;
	cells: CellState[][];
	solution: number[][];
	livesLeft: number;
	isNoteMode: boolean;
	gameStatus: GameStatus;
	savedAt: string;
	timerElapsedMs?: number;
};

export type SavedGame = {
	version: 2;
	difficulty: Difficulty;
	gameVariant: GameVariant;
	cells: CellState[][];
	solution: number[][];
	cages: Cage[];
	cageMap: number[][];
	livesLeft: number;
	isNoteMode: boolean;
	gameStatus: GameStatus;
	savedAt: string;
	/** Total elapsed ms when saved (clock paused until continue). */
	timerElapsedMs: number;
	/** Set when admin testing tools were used — win does not post to leaderboard. */
	leaderboardExcluded?: boolean;
};

export interface GamePersistencePort {
	load(): SavedGame | null;
	save(game: SavedGame): void;
	clear(): void;
	hasSave(): boolean;
}