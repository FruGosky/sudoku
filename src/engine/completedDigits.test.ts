import { describe, expect, it } from 'vitest';
import { getCompletedDigits, isDigitComplete } from '@engine/completedDigits';
import { cellsFromPuzzle } from '@engine/grid';
import { KNOWN_SOLUTION, lockUserCell, puzzleFromSolution } from '@/test/fixtures';

describe('completedDigits', () => {
	it('marks digit complete when nine locked correct cells exist', () => {
		const cells = cellsFromPuzzle(KNOWN_SOLUTION.map((row) => [...row]));
		expect(isDigitComplete(cells, 5)).toBe(true);
		expect(getCompletedDigits(cells).has(9)).toBe(true);
	});

	it('ignores wrong cells and requires nine locked placements', () => {
		const cleared = KNOWN_SOLUTION.flatMap((row, r) =>
			row.map((_, c) => ({ row: r, col: c })),
		).filter(({ row, col }) => KNOWN_SOLUTION[row][col] === 9);
		const cells = cellsFromPuzzle(
			puzzleFromSolution(KNOWN_SOLUTION, cleared),
		);
		for (let i = 0; i < cleared.length - 1; i++) {
			const { row, col } = cleared[i];
			lockUserCell(cells, row, col, 9);
		}
		expect(isDigitComplete(cells, 9)).toBe(false);
		lockUserCell(
			cells,
			cleared[cleared.length - 1].row,
			cleared[cleared.length - 1].col,
			9,
		);
		expect(isDigitComplete(cells, 9)).toBe(true);
	});
});