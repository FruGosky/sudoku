import { beforeEach, describe, expect, it } from 'vitest';
import { localStorageMatchHistoryAdapter } from '@matchHistory/localStorageAdapter';

describe('localStorageMatchHistoryAdapter', () => {
	beforeEach(() => {
		localStorageMatchHistoryAdapter.clear();
	});

	it('appends every finished match and sorts newest first', () => {
		const older = localStorageMatchHistoryAdapter.append({
			playerName: 'Pat',
			gameVariant: 'classic',
			difficulty: 'easy',
			outcome: 'won',
			elapsedMs: 60_000,
			solvedCount: 40,
			score: {
				baseScore: 4000,
				timeMult: 1.1,
				timeFineBonus: -5,
				finalScore: 4395,
			},
			finishedAt: '2026-01-01T10:00:00.000Z',
		});
		localStorageMatchHistoryAdapter.append({
			playerName: 'Pat',
			gameVariant: 'killer',
			difficulty: 'hard',
			outcome: 'lost',
			elapsedMs: 120_000,
			solvedCount: 12,
			score: null,
			finishedAt: '2026-01-02T10:00:00.000Z',
		});

		const list = localStorageMatchHistoryAdapter.list();
		expect(list).toHaveLength(2);
		expect(list[0].gameVariant).toBe('killer');
		expect(list[1].id).toBe(older.id);
		expect(list[1].solvedCount).toBe(40);
	});
});