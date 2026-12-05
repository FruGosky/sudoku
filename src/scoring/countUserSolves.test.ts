import { describe, expect, it } from 'vitest';
import { cellsFromPuzzle } from '@engine/grid';
import {
	KNOWN_SOLUTION,
	lockUserCell,
	puzzleFromSolution,
} from '@/test/fixtures';
import { countUserSolves } from '@scoring/countUserSolves';

describe('countUserSolves', () => {
	it('ignores givens and counts user-locked cells', () => {
		const cells = cellsFromPuzzle(
			puzzleFromSolution(KNOWN_SOLUTION, [
				{ row: 0, col: 2 },
				{ row: 3, col: 0 },
			]),
		);
		expect(countUserSolves(cells)).toBe(0);
		lockUserCell(cells, 0, 2, KNOWN_SOLUTION[0][2]);
		expect(countUserSolves(cells)).toBe(1);
	});
});