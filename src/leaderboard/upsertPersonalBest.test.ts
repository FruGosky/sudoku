import { describe, expect, it } from 'vitest';
import { upsertPersonalBestInList } from '@leaderboard/upsertPersonalBest';
import type { LeaderboardEntry } from '@leaderboard/types';

const baseInput = {
	playerName: 'Alice',
	gameVariant: 'classic' as const,
	difficulty: 'medium' as const,
	baseScore: 4000,
	timeMult: 1,
	timeFineBonus: 0,
	solvedCount: 40,
	elapsedMs: 400_000,
	achievedAt: '2026-01-01T00:00:00.000Z',
};

describe('upsertPersonalBestInList', () => {
	it('adds a new slot', () => {
		const { entries, result } = upsertPersonalBestInList([], {
			...baseInput,
			finalScore: 4200,
		});
		expect(entries).toHaveLength(1);
		expect(result.improved).toBe(true);
		expect(result.entry.finalScore).toBe(4200);
	});

	it('replaces when score improves', () => {
		const existing: LeaderboardEntry = {
			id: 'Alice|classic|medium',
			playerName: 'Alice',
			gameVariant: 'classic',
			difficulty: 'medium',
			finalScore: 4000,
			baseScore: 4000,
			timeMult: 1,
			timeFineBonus: 0,
			solvedCount: 40,
			elapsedMs: 400_000,
			achievedAt: '2026-01-01T00:00:00.000Z',
		};
		const { entries, result } = upsertPersonalBestInList([existing], {
			...baseInput,
			finalScore: 4500,
		});
		expect(entries[0].finalScore).toBe(4500);
		expect(result.improved).toBe(true);
		expect(result.previousBest?.finalScore).toBe(4000);
	});

	it('keeps existing when new run is worse', () => {
		const existing: LeaderboardEntry = {
			id: 'Alice|classic|medium',
			playerName: 'Alice',
			gameVariant: 'classic',
			difficulty: 'medium',
			finalScore: 5000,
			baseScore: 5000,
			timeMult: 1,
			timeFineBonus: 0,
			solvedCount: 40,
			elapsedMs: 300_000,
			achievedAt: '2026-01-01T00:00:00.000Z',
		};
		const { entries, result } = upsertPersonalBestInList([existing], {
			...baseInput,
			finalScore: 4200,
		});
		expect(entries[0].finalScore).toBe(5000);
		expect(result.improved).toBe(false);
		expect(result.entry.finalScore).toBe(5000);
	});

	it('allows up to eight slots per player across modes and difficulties', () => {
		let entries: LeaderboardEntry[] = [];
		const variants = ['classic', 'killer'] as const;
		const diffs = ['easy', 'medium', 'hard', 'extreme'] as const;
		for (const gameVariant of variants) {
			for (const difficulty of diffs) {
				({ entries } = upsertPersonalBestInList(entries, {
					...baseInput,
					gameVariant,
					difficulty,
					finalScore: 1000 + difficulty.length,
				}));
			}
		}
		expect(entries).toHaveLength(8);
	});
});