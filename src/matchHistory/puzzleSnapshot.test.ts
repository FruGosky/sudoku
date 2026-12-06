import { cellsFromPuzzle } from '@engine/grid';
import {
	capturePuzzleSnapshot,
	cellsFromPuzzleSnapshot,
	isPuzzleSnapshot,
} from '@matchHistory/puzzleSnapshot';
import { KNOWN_SOLUTION, puzzleFromSolution } from '@/test/fixtures';
import { describe, expect, it } from 'vitest';

describe('puzzleSnapshot', () => {
	it('round-trips initial classic layout', () => {
		const puzzle = puzzleFromSolution(KNOWN_SOLUTION, [
			{ row: 0, col: 2 },
			{ row: 1, col: 1 },
		]);
		const cells = cellsFromPuzzle(puzzle);
		const snapshot = capturePuzzleSnapshot({
			gameVariant: 'classic',
			difficulty: 'medium',
			cells,
			solution: KNOWN_SOLUTION,
			cages: [],
			cageMap: Array.from({ length: 9 }, () => Array(9).fill(-1)),
		});
		expect(isPuzzleSnapshot(snapshot)).toBe(true);
		const loaded = cellsFromPuzzleSnapshot(snapshot);
		expect(loaded[0][0].given).toBe(5);
		expect(loaded[0][2].given).toBe(null);
	});
});