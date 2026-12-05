import { describe, expect, it } from 'vitest';
import { getCellHighlight } from '@engine/highlight';
import { cellsFromPuzzle } from '@engine/grid';
import { KNOWN_SOLUTION } from '@/test/fixtures';

describe('highlight', () => {
	const cells = cellsFromPuzzle(KNOWN_SOLUTION.map((row) => [...row]));

	it('highlights peer row, column, and box', () => {
		const selected = { row: 4, col: 4 };
		expect(getCellHighlight(cells, selected, selected, null).region).toBe(
			'selected',
		);
		expect(getCellHighlight(cells, { row: 4, col: 0 }, selected, null).region).toBe(
			'peer',
		);
		expect(getCellHighlight(cells, { row: 0, col: 4 }, selected, null).region).toBe(
			'peer',
		);
		expect(getCellHighlight(cells, { row: 3, col: 3 }, selected, null).region).toBe(
			'peer',
		);
		expect(getCellHighlight(cells, { row: 8, col: 8 }, selected, null).region).toBe(
			'none',
		);
	});

	it('highlights same digit from selected cell and armed digit', () => {
		const selected = { row: 0, col: 0 };
		const h1 = getCellHighlight(cells, { row: 3, col: 1 }, selected, null);
		expect(h1.digit).toBe('sameDigit');

		const h2 = getCellHighlight(cells, { row: 3, col: 1 }, null, 5);
		expect(h2.digit).toBe('sameDigit');
	});

	it('highlights same digit in notes and wrong values', () => {
		const cells = cellsFromPuzzle(KNOWN_SOLUTION.map((row) => [...row]));
		cells[1][0].notes = [8];
		const noteHighlight = getCellHighlight(
			cells,
			{ row: 1, col: 0 },
			null,
			8,
		);
		expect(noteHighlight.digit).toBe('sameDigitNote');
		cells[4][4].value = 1;
		cells[4][4].isWrong = true;

		const wrongHighlight = getCellHighlight(cells, { row: 4, col: 4 }, null, 1);
		expect(wrongHighlight.digit).toBe('sameDigit');
	});

	it('treats killer cage mates as peers for region highlight', () => {
		const cells = cellsFromPuzzle(KNOWN_SOLUTION.map((row) => [...row]));
		const cageMap = Array.from({ length: 9 }, () => Array(9).fill(-1));
		cageMap[0][6] = 0;
		cageMap[8][8] = 0;
		const region = getCellHighlight(
			cells,
			{ row: 8, col: 8 },
			{ row: 0, col: 6 },
			null,
			cageMap,
		);
		expect(region.region).toBe('peer');
	});
});