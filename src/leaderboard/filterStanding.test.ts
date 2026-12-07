import { describe, expect, it } from 'vitest';
import {
	bestEntryForFilter,
	formatLeaderboardFilterScope,
	rankOfEntryInFilteredPool,
	resolveLeaderboardFilterStanding,
} from '@leaderboard/filterStanding';
import type { LeaderboardEntry } from '@leaderboard/types';

function entry(
	overrides: Partial<LeaderboardEntry> & Pick<LeaderboardEntry, 'id' | 'finalScore'>,
): LeaderboardEntry {
	return {
		playerName: 'Ada',
		gameVariant: 'classic',
		difficulty: 'medium',
		baseScore: 0,
		timeMult: 1,
		timeFineBonus: 0,
		solvedCount: 1,
		elapsedMs: 60_000,
		achievedAt: '2025-01-01T00:00:00.000Z',
		...overrides,
	};
}

describe('filterStanding', () => {
	it('describes filter scope', () => {
		expect(
			formatLeaderboardFilterScope({ gameVariant: 'all', difficulty: 'all' }),
		).toBe('all modes');
		expect(
			formatLeaderboardFilterScope({
				gameVariant: 'classic',
				difficulty: 'all',
			}),
		).toBe('Classic · any difficulty');
	});

	it('picks the user best row under the active filter', () => {
		const mine = [
			entry({ id: 'a', finalScore: 100, gameVariant: 'classic', difficulty: 'easy' }),
			entry({ id: 'b', finalScore: 500, gameVariant: 'classic', difficulty: 'hard' }),
			entry({ id: 'c', finalScore: 900, gameVariant: 'killer', difficulty: 'medium' }),
		];
		expect(
			bestEntryForFilter(mine, {
				gameVariant: 'classic',
				difficulty: 'all',
			})?.id,
		).toBe('b');
	});

	it('ranks within the filtered pool', () => {
		const pool = [
			entry({ id: '1', finalScore: 1000, playerName: 'Top' }),
			entry({ id: '2', finalScore: 800, playerName: 'Ada' }),
			entry({ id: '3', finalScore: 700, playerName: 'Other', gameVariant: 'killer' }),
		];
		const mine = entry({ id: '2', finalScore: 800 });
		expect(
			rankOfEntryInFilteredPool(
				pool,
				{ gameVariant: 'classic', difficulty: 'medium' },
				mine,
			),
		).toBe(2);
	});

	it('returns null rank for excluded-from-rank rows', () => {
		const pool = [
			entry({ id: '1', finalScore: 1000, playerName: 'Top' }),
			entry({
				id: '2',
				finalScore: 900,
				playerName: 'Ada',
				excludedFromRank: true,
			}),
		];
		const mine = entry({ id: '2', finalScore: 900, excludedFromRank: true });
		expect(
			resolveLeaderboardFilterStanding(
				[mine],
				pool,
				{ gameVariant: 'classic', difficulty: 'medium' },
			),
		).toEqual({ entry: mine, rank: null });
	});
});