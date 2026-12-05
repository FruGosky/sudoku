import { isScoreBetter, leaderboardSlotKey } from '@leaderboard/entryKey';
import type {
	LeaderboardEntry,
	UpsertPersonalBestInput,
	UpsertPersonalBestResult,
} from '@leaderboard/types';
import { normalizePlayerName } from '@/player/playerName';

export function upsertPersonalBestInList(
	entries: LeaderboardEntry[],
	input: UpsertPersonalBestInput,
): { entries: LeaderboardEntry[]; result: UpsertPersonalBestResult } {
	const playerName = normalizePlayerName(input.playerName);
	if (!playerName) {
		throw new Error('Invalid player name');
	}
	const slotKey = leaderboardSlotKey(
		playerName,
		input.gameVariant,
		input.difficulty,
	);
	if (!slotKey) {
		throw new Error('Invalid leaderboard slot');
	}

	const achievedAt = input.achievedAt ?? new Date().toISOString();
	const candidate: LeaderboardEntry = {
		id: slotKey,
		playerName,
		gameVariant: input.gameVariant,
		difficulty: input.difficulty,
		finalScore: input.finalScore,
		baseScore: input.baseScore,
		timeMult: input.timeMult,
		timeFineBonus: input.timeFineBonus,
		solvedCount: input.solvedCount,
		elapsedMs: input.elapsedMs,
		achievedAt,
	};

	const index = entries.findIndex((e) => e.id === slotKey);
	if (index === -1) {
		return {
			entries: [...entries, candidate],
			result: {
				entry: candidate,
				improved: true,
				previousBest: null,
			},
		};
	}

	const previousBest = entries[index];
	if (!isScoreBetter(candidate, previousBest)) {
		return {
			entries,
			result: {
				entry: previousBest,
				improved: false,
				previousBest,
			},
		};
	}

	const next = [...entries];
	next[index] = { ...candidate, achievedAt };
	return {
		entries: next,
		result: {
			entry: candidate,
			improved: true,
			previousBest,
		},
	};
}