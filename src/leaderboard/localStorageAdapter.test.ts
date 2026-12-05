import { beforeEach, describe, expect, it } from 'vitest';
import { localStorageLeaderboardAdapter } from '@leaderboard/localStorageAdapter';

describe('localStorageLeaderboardAdapter', () => {
	beforeEach(() => {
		localStorageLeaderboardAdapter.clear();
	});

	it('persists personal bests', () => {
		const r1 = localStorageLeaderboardAdapter.upsertPersonalBest({
			playerName: 'Bob',
			gameVariant: 'classic',
			difficulty: 'easy',
			finalScore: 3000,
			baseScore: 3000,
			timeMult: 1,
			timeFineBonus: 0,
			solvedCount: 30,
			elapsedMs: 300_000,
		});
		expect(r1.improved).toBe(true);
		expect(localStorageLeaderboardAdapter.list()).toHaveLength(1);

		const r2 = localStorageLeaderboardAdapter.upsertPersonalBest({
			playerName: 'Bob',
			gameVariant: 'classic',
			difficulty: 'easy',
			finalScore: 2500,
			baseScore: 2500,
			timeMult: 1,
			timeFineBonus: -10,
			solvedCount: 30,
			elapsedMs: 400_000,
		});
		expect(r2.improved).toBe(false);
		expect(localStorageLeaderboardAdapter.list()[0].finalScore).toBe(3000);
	});
});