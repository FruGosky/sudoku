import { describe, expect, it } from 'vitest';
import { generateDailyPuzzle } from '@/daily/generateDailyPuzzle';

describe('generateDailyPuzzle', () => {
	it('is deterministic for a daily id', () => {
		const a = generateDailyPuzzle('2025-12-06');
		const b = generateDailyPuzzle('2025-12-06');
		expect(a.gameVariant).toBe(b.gameVariant);
		expect(a.difficulty).toBe(b.difficulty);
		expect(a.cells).toEqual(b.cells);
		expect(a.solution).toEqual(b.solution);
	});

	it('differs across daily ids', () => {
		const a = generateDailyPuzzle('2025-12-06');
		const b = generateDailyPuzzle('2025-12-07');
		const same =
			a.cells === b.cells ||
			JSON.stringify(a.cells) === JSON.stringify(b.cells);
		expect(same).toBe(false);
	});
});