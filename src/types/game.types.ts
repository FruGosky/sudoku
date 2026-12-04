export type Difficulty = 'easy' | 'medium' | 'hard';

export type Coord = { row: number; col: number };

export type GameModal =
	| null
	| 'continue'
	| 'gameWon'
	| 'gameOver'
	| 'newGame';

export type GameStatus = 'playing' | 'won' | 'lost';

export type CellState = {
	given: number | null;
	value: number | null;
	isLocked: boolean;
	isWrong: boolean;
	notes: number[];
};