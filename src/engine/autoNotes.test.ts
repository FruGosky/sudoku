import { autoFillNotesFromResolved, clearAllNotes } from '@engine/autoNotes';
import { cellsFromPuzzle } from '@engine/grid';
import { describe, expect, it } from 'vitest';

describe('autoFillNotesFromResolved', () => {
	it('fills candidates from locked peers in row, column, and box', () => {
		const cells = cellsFromPuzzle([
			[1, 2, 3, 0, 0, 0, 0, 0, 0],
			[4, 0, 0, 0, 0, 0, 0, 0, 0],
			[7, 0, 0, 0, 0, 0, 0, 0, 0],
			[0, 0, 0, 0, 0, 0, 0, 0, 0],
			[0, 0, 0, 0, 0, 0, 0, 0, 0],
			[0, 0, 0, 0, 0, 0, 0, 0, 0],
			[0, 0, 0, 0, 0, 0, 0, 0, 0],
			[0, 0, 0, 0, 0, 0, 0, 0, 0],
			[0, 0, 0, 0, 0, 0, 0, 0, 0],
		]);

		const next = autoFillNotesFromResolved(cells);
		expect(next[0][3].notes).toEqual([4, 5, 6, 7, 8, 9]);
		expect(next[1][1].notes).toEqual([5, 6, 8, 9]);
	});

	it('skips locked and wrong cells', () => {
		const cells = cellsFromPuzzle([
			[1, 0, 0, 0, 0, 0, 0, 0, 0],
			[0, 0, 0, 0, 0, 0, 0, 0, 0],
			[0, 0, 0, 0, 0, 0, 0, 0, 0],
			[0, 0, 0, 0, 0, 0, 0, 0, 0],
			[0, 0, 0, 0, 0, 0, 0, 0, 0],
			[0, 0, 0, 0, 0, 0, 0, 0, 0],
			[0, 0, 0, 0, 0, 0, 0, 0, 0],
			[0, 0, 0, 0, 0, 0, 0, 0, 0],
			[0, 0, 0, 0, 0, 0, 0, 0, 0],
		]);
		cells[1][1] = {
			given: null,
			value: 9,
			isLocked: false,
			isWrong: true,
			notes: [1, 2],
		};

		const next = autoFillNotesFromResolved(cells);
		expect(next[1][1].notes).toEqual([1, 2]);
	});

	it('clears notes on every cell', () => {
		const cells = cellsFromPuzzle([
			[1, 0, 0, 0, 0, 0, 0, 0, 0],
			[0, 0, 0, 0, 0, 0, 0, 0, 0],
			[0, 0, 0, 0, 0, 0, 0, 0, 0],
			[0, 0, 0, 0, 0, 0, 0, 0, 0],
			[0, 0, 0, 0, 0, 0, 0, 0, 0],
			[0, 0, 0, 0, 0, 0, 0, 0, 0],
			[0, 0, 0, 0, 0, 0, 0, 0, 0],
			[0, 0, 0, 0, 0, 0, 0, 0, 0],
			[0, 0, 0, 0, 0, 0, 0, 0, 0],
		]);
		cells[1][1].notes = [4, 5, 6];

		const next = clearAllNotes(cells);
		expect(next.every((row) => row.every((cell) => cell.notes.length === 0))).toBe(
			true,
		);
	});
});