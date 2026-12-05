import { describe, expect, it } from 'vitest';
import {
	deviceOnlyLeaderboardEntries,
	mergeGlobalWithDeviceEntries,
} from '@leaderboard/mergeDeviceEntries';
import type { LeaderboardEntry } from '@leaderboard/types';

function entry(
	overrides: Partial<LeaderboardEntry> & Pick<LeaderboardEntry, 'id' | 'playerName'>,
): LeaderboardEntry {
	return {
		gameVariant: 'classic',
		difficulty: 'medium',
		finalScore: 10_000,
		baseScore: 10_000,
		timeMult: 1,
		timeFineBonus: 0,
		solvedCount: 40,
		elapsedMs: 60_000,
		achievedAt: '2025-01-01T00:00:00.000Z',
		...overrides,
	};
}

describe('mergeDeviceEntries', () => {
	it('marks local-only rows excludedFromRank and skips duplicates on global', () => {
		const global = [
			entry({
				id: 'u1|classic|medium',
				userId: 'u1',
				playerName: 'Ada',
				finalScore: 9000,
			}),
		];
		const local = [
			entry({
				id: 'Ada|classic|medium',
				playerName: 'Ada',
				finalScore: 8000,
			}),
			entry({
				id: 'Bob|classic|easy',
				playerName: 'Bob',
				finalScore: 5000,
				difficulty: 'easy',
			}),
		];

		const deviceOnly = deviceOnlyLeaderboardEntries(global, local);
		expect(deviceOnly).toHaveLength(1);
		expect(deviceOnly[0]?.playerName).toBe('Bob');
		expect(deviceOnly[0]?.excludedFromRank).toBe(true);

		const merged = mergeGlobalWithDeviceEntries(global, local);
		expect(merged).toHaveLength(2);
		expect(merged.some((e) => e.playerName === 'Ada')).toBe(true);
		expect(merged.find((e) => e.playerName === 'Bob')?.excludedFromRank).toBe(
			true,
		);
	});
});