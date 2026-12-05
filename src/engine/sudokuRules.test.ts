import { describe, expect, it } from 'vitest';
import {
	countSolutions,
	isValidPlacement,
	isValidSolutionGrid,
	puzzleHasUniqueSolution,
} from '@engine/sudokuRules';
import { KNOWN_SOLUTION, puzzleFromSolution } from '@/test/fixtures';

describe('sudokuRules', () => {
	it('accepts a valid completed grid', () => {
		const grid = KNOWN_SOLUTION.map((row) => [...row]);
		expect(isValidSolutionGrid(grid)).toBe(true);
	});

	it('rejects duplicate in a row', () => {
		const grid = KNOWN_SOLUTION.map((row) => [...row]);
		grid[0][0] = grid[0][1];
		expect(isValidSolutionGrid(grid)).toBe(false);
	});

	it('isValidPlacement blocks row, column, and box conflicts', () => {
		const grid = KNOWN_SOLUTION.map((row) => [...row]);
		expect(isValidPlacement(grid, 0, 2, 5)).toBe(false);
		expect(isValidPlacement(grid, 2, 0, 5)).toBe(false);
		expect(isValidPlacement(grid, 1, 1, 5)).toBe(false);
	});

	it('detects unique vs multiple solutions', () => {
		const puzzle = puzzleFromSolution(KNOWN_SOLUTION, [{ row: 0, col: 2 }]);
		expect(puzzleHasUniqueSolution(puzzle)).toBe(true);
		expect(countSolutions(puzzle, 2)).toBe(1);

		const loose = Array.from({ length: 9 }, () => Array(9).fill(0));
		for (let r = 0; r < 9; r++) loose[r][0] = r + 1;
		expect(countSolutions(loose, 2)).toBeGreaterThan(1);
	});
});