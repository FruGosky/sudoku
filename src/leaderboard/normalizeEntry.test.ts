import { describe, expect, it } from 'vitest';
import { normalizeLeaderboardEntry } from '@leaderboard/normalizeEntry';
import type { LeaderboardEntry } from '@leaderboard/types';

describe('normalizeLeaderboardEntry', () => {
	it('fills missing timeFineBonus from elapsed time', () => {
		const legacy = {
			id: 'x',
			playerName: 'A',
			gameVariant: 'classic',
			difficulty: 'medium',
			finalScore: 4000,
			baseScore: 4000,
			timeMult: 1,
			solvedCount: 40,
			elapsedMs: 400_000,
			achievedAt: '2026-01-01T00:00:00.000Z',
		} as LeaderboardEntry;

		const normalized = normalizeLeaderboardEntry(legacy);
		expect(typeof normalized.timeFineBonus).toBe('number');
	});
});