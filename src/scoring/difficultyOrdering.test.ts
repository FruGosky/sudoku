import { describe, expect, it } from 'vitest';
import { computeScore } from '@scoring/computeScore';
import {
	nextDifficulty,
	referenceRunsFor,
	type ReferencePace,
} from '@scoring/difficultyReferenceRuns';
import type { Difficulty, GameVariant } from '@/types/game.types';

function finalScore(
	variant: GameVariant,
	difficulty: Difficulty,
	pace: ReferencePace,
): number {
	const run = referenceRunsFor(variant)[difficulty][pace];
	return computeScore(
		run.solvedCount,
		run.elapsedMs,
		variant,
		difficulty,
	).finalScore;
}

function common(variant: GameVariant, d: Difficulty) {
	return finalScore(variant, d, 'common');
}

function fast(variant: GameVariant, d: Difficulty) {
	return finalScore(variant, d, 'fast');
}

describe.each(['classic', 'killer'] as const)(
	'%s difficulty ladder',
	(variant) => {
		const levels: Difficulty[] = ['easy', 'medium', 'hard', 'extreme'];

		it('common pace scores rise with difficulty', () => {
			expect(common(variant, 'easy')).toBeLessThan(common(variant, 'medium'));
			expect(common(variant, 'medium')).toBeLessThan(common(variant, 'hard'));
			expect(common(variant, 'hard')).toBeLessThan(common(variant, 'extreme'));
		});

		it('fast run beats common on exactly one tier higher, not two', () => {
			for (const d of levels) {
				const up = nextDifficulty(d);
				const up2 = up ? nextDifficulty(up) : null;
				const fastScore = fast(variant, d);
				if (up) {
					expect(fastScore).toBeGreaterThan(common(variant, up));
				}
				if (up2) {
					expect(fastScore).toBeLessThan(common(variant, up2));
				}
			}
		});
	},
);

describe('killer extreme ceiling', () => {
	it('strong killer extreme clears 100k; classic extreme fast does not', () => {
		const killerElite = computeScore(81, 21 * 60_000, 'killer', 'extreme')
			.finalScore;
		const classicExtremeFast = computeScore(
			64,
			10 * 60_000,
			'classic',
			'extreme',
		).finalScore;
		expect(killerElite).toBeGreaterThan(100_000);
		expect(classicExtremeFast).toBeLessThan(100_000);
	});
});