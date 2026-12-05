import { describe, expect, it } from 'vitest';
import {
	getInvalidNotesForCell,
	pruneNoteFromPeers,
	toggleNoteInCell,
} from '@engine/notes';
import { cloneCells } from '@engine/grid';
import {
	KNOWN_SOLUTION,
	lockUserCell,
	puzzleFromSolution,
	seedKillerRegressionCage,
	setCellNotes,
} from '@/test/fixtures';
import { cellsFromPuzzle } from '@engine/grid';

describe('notes', () => {
	it('marks notes invalid only from locked peers in row/col/box', () => {
		const cells = cellsFromPuzzle(
			puzzleFromSolution(KNOWN_SOLUTION, [{ row: 0, col: 2 }]),
		);
		lockUserCell(cells, 0, 3, 6);
		setCellNotes(cells, 0, 2, [6, 4]);
		const invalid = getInvalidNotesForCell(cells, 0, 2);
		expect(invalid.has(6)).toBe(true);
		expect(invalid.has(4)).toBe(false);
	});

	it('does not mark cage-mate digit invalid when only cage overlaps (killer regression)', () => {
		const { cells } = seedKillerRegressionCage();
		const invalid = getInvalidNotesForCell(cells, 8, 8);
		expect(invalid.has(9)).toBe(false);
	});

	it('allows toggling all digits 1–9 as notes', () => {
		const cells = cellsFromPuzzle(
			puzzleFromSolution(KNOWN_SOLUTION, [{ row: 4, col: 4 }]),
		);
		for (let d = 1; d <= 9; d++) {
			expect(toggleNoteInCell(cells, 4, 4, d)).toBe(true);
		}
		expect(cells[4][4].notes).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
	});

	it('does not treat wrong values as invalidating peer notes', () => {
		const cells = cellsFromPuzzle(
			puzzleFromSolution(KNOWN_SOLUTION, [{ row: 4, col: 4 }]),
		);
		setCellNotes(cells, 4, 4, [5]);
		cells[4][5].value = 5;
		cells[4][5].isWrong = true;
		expect(getInvalidNotesForCell(cells, 4, 4).has(5)).toBe(false);
	});

	it('refuses notes on locked or wrong cells', () => {
		const cells = cellsFromPuzzle(
			puzzleFromSolution(KNOWN_SOLUTION, [{ row: 0, col: 2 }]),
		);
		expect(toggleNoteInCell(cells, 0, 0, 1)).toBe(false);
		cells[0][2].value = 7;
		cells[0][2].isWrong = true;
		expect(toggleNoteInCell(cells, 0, 2, 1)).toBe(false);
	});

	it('prunes note from peers after a correct placement', () => {
		const cells = cellsFromPuzzle(
			puzzleFromSolution(KNOWN_SOLUTION, [
				{ row: 0, col: 2 },
				{ row: 0, col: 3 },
			]),
		);
		setCellNotes(cells, 0, 3, [4, 6]);
		const next = cloneCells(cells);
		lockUserCell(next, 0, 2, KNOWN_SOLUTION[0][2]);
		pruneNoteFromPeers(next, 0, 2, KNOWN_SOLUTION[0][2]);
		expect(next[0][3].notes).not.toContain(KNOWN_SOLUTION[0][2]);
	});
});