import { describe, expect, it } from 'vitest';
import {
	filterLeaderboardEntries,
	sortLeaderboardEntries,
} from '@leaderboard/filterEntries';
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

describe('filterLeaderboardEntries', () => {
	it('filters by mode and difficulty', () => {
		const entries = [
			mk({ id: '1', gameVariant: 'classic', difficulty: 'easy' }),
			mk({ id: '2', gameVariant: 'killer', difficulty: 'easy' }),
			mk({ id: '3', gameVariant: 'classic', difficulty: 'medium' }),
		];
		expect(
			filterLeaderboardEntries(entries, {
				gameVariant: 'classic',
				difficulty: 'all',
			}),
		).toHaveLength(2);
		expect(
			filterLeaderboardEntries(entries, {
				gameVariant: 'classic',
				difficulty: 'medium',
			}),
		).toHaveLength(1);
	});
});

describe('sortLeaderboardEntries', () => {
	it('orders by score then time', () => {
		const sorted = sortLeaderboardEntries([
			mk({ id: '1', finalScore: 2000, elapsedMs: 100 }),
			mk({ id: '2', finalScore: 3000, elapsedMs: 500 }),
			mk({ id: '3', finalScore: 3000, elapsedMs: 200 }),
		]);
		expect(sorted.map((e) => e.id)).toEqual(['3', '2', '1']);
	});
});