import type { Difficulty, GameVariant } from '@/types/game.types';

export type LeaderboardEntry = {
	id: string;
	/** Set for global (cloud) rows — used to highlight the signed-in user. */
	userId?: string;
	/** Resolved public avatar URL (cloud rows); absent for device-only scores. */
	avatarUrl?: string | null;
	/** Shown on the board but not assigned a global rank (signed-out device scores). */
	excludedFromRank?: boolean;
	playerName: string;
	gameVariant: GameVariant;
	difficulty: Difficulty;
	finalScore: number;
	baseScore: number;
	timeMult: number;
	timeFineBonus: number;
	solvedCount: number;
	elapsedMs: number;
	achievedAt: string;
};

export type LeaderboardFilter = {
	gameVariant: GameVariant | 'all';
	difficulty: Difficulty | 'all';
};

export type UpsertPersonalBestInput = {
	playerName: string;
	gameVariant: GameVariant;
	difficulty: Difficulty;
	finalScore: number;
	baseScore: number;
	timeMult: number;
	timeFineBonus: number;
	solvedCount: number;
	elapsedMs: number;
	achievedAt?: string;
};

export type UpsertPersonalBestResult = {
	entry: LeaderboardEntry;
	improved: boolean;
	previousBest: LeaderboardEntry | null;
};

export interface LeaderboardPort {
	list(): LeaderboardEntry[];
	upsertPersonalBest(
		input: UpsertPersonalBestInput,
	): UpsertPersonalBestResult;
	clear(): void;
}