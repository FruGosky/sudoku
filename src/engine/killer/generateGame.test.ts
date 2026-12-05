import { describe, expect, it } from 'vitest';
import { generateGame } from '@engine/killer/generator';
import { puzzleHasUniqueSolution } from '@engine/sudokuRules';

describe('generateGame', () => {
	it('returns classic puzzles without cages', () => {
		const classic = generateGame('classic', 'easy');
		expect(classic.cages).toEqual([]);
		expect(puzzleHasUniqueSolution(classic.puzzle)).toBe(true);
	});

	it('returns killer puzzles with cages', () => {
		const killer = generateGame('killer', 'medium');
		expect(killer.cages.length).toBeGreaterThan(0);
		expect(killer.cageMap.flat().every((id) => id >= 0)).toBe(true);
	});
});