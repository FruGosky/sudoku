import { describe, expect, it } from 'vitest';
import {
	computeScore,
	computeTimeFineBonus,
	computeTimeMultiplier,
} from '@scoring/computeScore';

describe('computeTimeMultiplier', () => {
	it('is 1.0 at par time', () => {
		const n = 40;
		const parMs = n * 22 * 1000;
		expect(computeTimeMultiplier(n, parMs, 'medium')).toBeCloseTo(1, 5);
	});

	it('rewards faster solves up to the cap', () => {
		const n = 40;
		const halfParMs = n * 11 * 1000;
		expect(computeTimeMultiplier(n, halfParMs, 'medium')).toBeCloseTo(1.28, 5);
	});

	it('penalizes slow solves below par', () => {
		const n = 40;
		const slowMs = n * 30 * 22 * 1000;
		expect(computeTimeMultiplier(n, slowMs, 'medium')).toBeLessThan(1);
	});
});

describe('computeScore', () => {
	it('scales base with solved count (super-linear) and difficulty', () => {
		const score = computeScore(38, 38 * 28 * 1000, 'classic', 'easy');
		expect(score.baseScore).toBe(
			Math.round(400 * 38 ** 1.14 * 1 * 1),
		);
		expect(score.solvedCount).toBe(38);
	});

	it('harder puzzles beat easy speedruns at typical timings', () => {
		const easyFast = computeScore(38, 120_000, 'classic', 'easy').finalScore;
		const extremeTypical = computeScore(60, 600_000, 'classic', 'extreme')
			.finalScore;
		expect(extremeTypical).toBeGreaterThan(easyFast);
	});

	it('differs by at least 2 pts for the same solve count 2s apart', () => {
		const faster = computeScore(40, 200_000, 'classic', 'medium');
		const slower = computeScore(40, 202_000, 'classic', 'medium');
		expect(faster.finalScore - slower.finalScore).toBeGreaterThanOrEqual(2);
	});

	it('time fine awards 3 pts per second vs par when mult matches', () => {
		const parMs = 40 * 22 * 1000;
		expect(computeTimeFineBonus(40, parMs - 5_000, 'medium')).toBe(15);
		expect(computeTimeFineBonus(40, parMs - 7_000, 'medium')).toBe(21);
	});

	it('boosts killer base over classic for the same solve count', () => {
		const classic = computeScore(50, 400_000, 'classic', 'hard').baseScore;
		const killer = computeScore(50, 400_000, 'killer', 'hard').baseScore;
		expect(killer).toBeGreaterThan(classic);
	});
});