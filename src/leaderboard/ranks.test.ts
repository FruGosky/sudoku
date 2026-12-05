import { describe, expect, it } from 'vitest';
import {
	bestEntryOverall,
	bestScorePerPlayer,
	globalStandingRank,
	rankOnBoard,
} from '@leaderboard/ranks';
import type { LeaderboardEntry } from '@leaderboard/types';

const mk = (
	overrides: Partial<LeaderboardEntry> & Pick<LeaderboardEntry, 'id'>,
): LeaderboardEntry => ({
	playerName: 'A',
	gameVariant: 'classic',
	difficulty: 'medium',
	finalScore: 1000,
	baseScore: 1000,
	timeMult: 1,
	timeFineBonus: 0,
	solvedCount: 10,
	elapsedMs: 100_000,
	achievedAt: '2026-01-01T00:00:00.000Z',
	...overrides,
});

describe('rankOnBoard', () => {
	it('ranks by score then time', () => {
		const all = [
			mk({ id: '1', userId: 'u1', finalScore: 2000 }),
			mk({ id: '2', userId: 'u2', finalScore: 3000 }),
			mk({ id: '3', userId: 'u3', finalScore: 3000, elapsedMs: 50_000 }),
		];
		expect(rankOnBoard(all, 'classic', 'medium', 'u3')).toBe(1);
		expect(rankOnBoard(all, 'classic', 'medium', 'u2')).toBe(2);
		expect(rankOnBoard(all, 'classic', 'medium', 'u1')).toBe(3);
	});
});

describe('globalStandingRank', () => {
	it('uses each player’s best score only', () => {
		const all = [
			mk({ id: '1', userId: 'a', finalScore: 5000, difficulty: 'easy' }),
			mk({ id: '2', userId: 'a', finalScore: 8000, difficulty: 'hard' }),
			mk({ id: '3', userId: 'b', finalScore: 7000 }),
		];
		expect(globalStandingRank(all, 'a')).toBe(1);
		expect(globalStandingRank(all, 'b')).toBe(2);
		expect(bestEntryOverall(all.filter((e) => e.userId === 'a'))!.finalScore).toBe(
			8000,
		);
		expect(bestScorePerPlayer(all)).toHaveLength(2);
	});
});