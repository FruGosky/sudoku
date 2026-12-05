import type { MatchScoreSnapshot } from '@scoring/matchScoreSnapshot';
import type { Difficulty, GameVariant } from '@/types/game.types';

export type MatchOutcome = 'won' | 'lost';

export type MatchHistoryEntry = {
	id: string;
	playerName: string | null;
	gameVariant: GameVariant;
	difficulty: Difficulty;
	outcome: MatchOutcome;
	elapsedMs: number;
	/** User-locked correct cells (excludes givens); used when rescoring changes. */
	solvedCount: number;
	score: MatchScoreSnapshot | null;
	finishedAt: string;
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
};

/** Local adapter today; swap implementation when a history API exists. */
export interface MatchHistoryPort {
	list(): MatchHistoryEntry[];
	append(input: AppendMatchInput): MatchHistoryEntry;
	clear(): void;
}