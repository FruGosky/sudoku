import { describe, expect, it } from 'vitest';
import {
	cellsFromPuzzle,
	cloneCells,
	createEmptyCells,
	lockedDigitAt,
} from '@engine/grid';
import { KNOWN_SOLUTION, puzzleFromSolution } from '@/test/fixtures';

describe('grid', () => {
	it('creates givens as locked with matching values', () => {
		const cells = cellsFromPuzzle(KNOWN_SOLUTION.map((row) => [...row]));
		expect(cells[0][0].given).toBe(5);
		expect(cells[0][0].isLocked).toBe(true);
		expect(cells[0][0].notes).toEqual([]);
	});

	it('clones cells without sharing note arrays', () => {
		const cells = createEmptyCells();
		cells[0][0].notes = [1, 2];
		const copy = cloneCells(cells);
		copy[0][0].notes.push(3);
		expect(cells[0][0].notes).toEqual([1, 2]);
	});

	it('lockedDigitAt ignores wrong values and empty cells', () => {
		const cells = cellsFromPuzzle(
			puzzleFromSolution(KNOWN_SOLUTION, [{ row: 0, col: 2 }]),
		);
		expect(lockedDigitAt(cells, 0, 0)).toBe(5);
		expect(lockedDigitAt(cells, 0, 2)).toBeNull();
		cells[0][2].value = 9;
		cells[0][2].isWrong = true;
		expect(lockedDigitAt(cells, 0, 2)).toBeNull();
	});
});