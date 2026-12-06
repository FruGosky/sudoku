import type { PuzzleSnapshot } from '@matchHistory/puzzleSnapshot';
import type {
	Cage,
	CellState,
	Difficulty,
	GameStatus,
	GameVariant,
	PlayMode,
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
	version: 2 | 3;
	difficulty: Difficulty;
	gameVariant: GameVariant;
	playMode?: PlayMode;
	/** Warsaw daily period id when playMode is daily. */
	dailyId?: string;
	/** When false, today's daily win does not post to the leaderboard. */
	dailyScoreEligible?: boolean;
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
	/** Starting layout for replay / match history. */
	puzzleSnapshot?: PuzzleSnapshot;
};

export interface GamePersistencePort {
	load(): SavedGame | null;
	save(game: SavedGame): void;
	clear(): void;
	hasSave(): boolean;
}