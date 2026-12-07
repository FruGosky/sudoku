export type Difficulty = 'easy' | 'medium' | 'hard' | 'extreme';

export type GameVariant = 'classic' | 'killer';

export type Coord = { row: number; col: number };

export type Cage = {
	id: number;
	sum: number;
	cells: Coord[];
};

export type GameModal =
	| null
	| 'continue'
	| 'gameWon'
	| 'gameOver'
	| 'newGame'
	| 'leaveHome'
	| 'leaveForProfile';

export type ProfileViewTarget =
	| { kind: 'self' }
	| { kind: 'user'; userId: string };

export type AdminView = 'emails' | 'users';

export type AppScreen = 'home' | 'game' | 'daily' | 'leaderboard';

export type PlayMode = 'free' | 'daily' | 'replay';

export type GameStatus = 'playing' | 'won' | 'lost';

export type CellState = {
	given: number | null;
	value: number | null;
	isLocked: boolean;
	isWrong: boolean;
	notes: number[];
};