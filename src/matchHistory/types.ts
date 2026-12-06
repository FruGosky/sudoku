import type { PuzzleSnapshot } from '@matchHistory/puzzleSnapshot';
import type { MatchScoreSnapshot } from '@scoring/matchScoreSnapshot';
import type { Difficulty, GameVariant } from '@/types/game.types';

export type MatchOutcome = 'won' | 'lost';

export type MatchHistoryEntry = {
	id: string;
	/** Postgres row id — used in /replay/<id> share links. */
	serverId?: string;
	playerName: string | null;
	gameVariant: GameVariant;
	difficulty: Difficulty;
	outcome: MatchOutcome;
	elapsedMs: number;
	/** User-locked correct cells (excludes givens); used when rescoring changes. */
	solvedCount: number;
	score: MatchScoreSnapshot | null;
	finishedAt: string;
	puzzleSnapshot: PuzzleSnapshot | null;
};

export type AppendMatchInput = {
	playerName: string | null;
	gameVariant: GameVariant;
	difficulty: Difficulty;
	outcome: MatchOutcome;
	elapsedMs: number;
	solvedCount: number;
	score: MatchScoreSnapshot | null;
	finishedAt?: string;
	puzzleSnapshot?: PuzzleSnapshot | null;
};

/** Local adapter today; swap implementation when a history API exists. */
export interface MatchHistoryPort {
	list(): MatchHistoryEntry[];
	append(input: AppendMatchInput): MatchHistoryEntry;
	clear(): void;
}