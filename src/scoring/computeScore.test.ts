import { describe, expect, it } from 'vitest';
import {
	computeScore,
	computeTimeFineBonus,
	computeTimeMultiplier,
} from '@scoring/computeScore';

describe('computeTimeMultiplier', () => {
	it('is 1.0 at par time', () => {
		const n = 40;
		const parMs = n * 10 * 1000;
		expect(computeTimeMultiplier(n, parMs)).toBeCloseTo(1, 5);
	});

	it('rewards faster solves up to the cap', () => {
		const n = 40;
		const halfParMs = n * 5 * 1000;
		expect(computeTimeMultiplier(n, halfParMs)).toBeCloseTo(1.25, 5);
	});

	it('penalizes slow solves down to the floor', () => {
		const n = 40;
		const doubleParMs = n * 20 * 1000;
		expect(computeTimeMultiplier(n, doubleParMs)).toBeCloseTo(0.875, 5);
	});
});

describe('computeScore', () => {
	it('scales base with solved count', () => {
		const score = computeScore(38, 380_000);
		expect(score.baseScore).toBe(3800);
		expect(score.solvedCount).toBe(38);
	});

	it('harder puzzles beat easy speedruns at typical timings', () => {
		const easyFast = computeScore(38, 120_000).finalScore;
		const extremeTypical = computeScore(60, 600_000).finalScore;
		expect(extremeTypical).toBeGreaterThan(easyFast);
	});

	it('differs by at least 2 pts for the same solve count 2s apart', () => {
		const faster = computeScore(40, 200_000);
		const slower = computeScore(40, 202_000);
		expect(faster.finalScore - slower.finalScore).toBeGreaterThanOrEqual(2);
	});

	it('time fine awards 1 pt per second vs par when mult matches', () => {
		const parMs = 40 * 10 * 1000;
		expect(computeTimeFineBonus(40, parMs - 5_000)).toBe(5);
		expect(computeTimeFineBonus(40, parMs - 7_000)).toBe(7);
	});
});