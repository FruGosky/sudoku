import { describe, expect, it } from 'vitest';
import { MAX_LIVES } from '@engine/constants';
import {
	applyNoteToCell,
	applyValueToCell,
	clearWrongValue,
	stampDigitOnCell,
} from '@engine/moves';
import { cellsFromPuzzle } from '@engine/grid';
import { KNOWN_SOLUTION, puzzleFromSolution } from '@/test/fixtures';

describe('moves', () => {
	const solution = KNOWN_SOLUTION;
	const emptyAt = { row: 0, col: 2 };

	function board() {
		return cellsFromPuzzle(puzzleFromSolution(solution, [emptyAt]));
	}

	it('loses a life and marks wrong value red on incorrect entry', () => {
		const wrongDigit = solution[0][2] === 4 ? 5 : 4;
		const result = applyValueToCell(board(), solution, 0, 2, wrongDigit);
		expect(result.livesLost).toBe(1);
		expect(result.cells[0][2].isWrong).toBe(true);
		expect(result.cells[0][2].value).toBe(wrongDigit);
	});

	it('locks correct value without losing a life', () => {
		const digit = solution[0][2];
		const result = applyValueToCell(board(), solution, 0, 2, digit);
		expect(result.livesLost).toBe(0);
		expect(result.cells[0][2].isLocked).toBe(true);
		expect(result.cells[0][2].value).toBe(digit);
	});

	it('clears wrong value without life cost via stamp (any digit)', () => {
		const wrongDigit = solution[0][2] === 4 ? 5 : 4;
		let cells = applyValueToCell(board(), solution, 0, 2, wrongDigit).cells;
		const stamped = stampDigitOnCell(
			cells,
			solution,
			0,
			2,
			1,
			MAX_LIVES - 1,
			false,
		);
		expect(stamped.livesLost).toBe(0);
		expect(stamped.cells[0][2].isWrong).toBe(false);
		expect(stamped.cells[0][2].value).toBeNull();
	});

	it('declares game lost on third mistake', () => {
		const wrongDigit = solution[0][2] === 4 ? 5 : 4;
		const lost = stampDigitOnCell(
			board(),
			solution,
			0,
			2,
			wrongDigit,
			1,
			false,
		);
		expect(lost.lost).toBe(true);
		expect(lost.livesLost).toBe(1);
	});

	it('toggles notes in note mode without affecting lives', () => {
		const noted = stampDigitOnCell(board(), solution, 0, 2, 7, MAX_LIVES, true);
		expect(noted.livesLost).toBe(0);
		expect(noted.cells[0][2].notes).toContain(7);
		const removed = stampDigitOnCell(
			noted.cells,
			solution,
			0,
			2,
			7,
			MAX_LIVES,
			true,
		);
		expect(removed.cells[0][2].notes).not.toContain(7);
	});

	it('clearWrongValue only affects wrong cells', () => {
		const wrongDigit = solution[0][2] === 4 ? 5 : 4;
		let cells = applyValueToCell(board(), solution, 0, 2, wrongDigit).cells;
		cells = clearWrongValue(cells, 0, 2);
		expect(cells[0][2].isWrong).toBe(false);
	});

	it('applyNoteToCell does not modify locked cells', () => {
		const digit = solution[0][2];
		const locked = applyValueToCell(board(), solution, 0, 2, digit).cells;
		const next = applyNoteToCell(locked, 0, 2, 1);
		expect(next[0][2].notes).toEqual([]);
	});

	it('skips locked cells and wins when the last cell is correct', () => {
		const cells = board();
		const noop = applyValueToCell(cells, solution, 0, 0, 1);
		expect(noop.livesLost).toBe(0);
		expect(noop.cells[0][0].value).toBe(5);

		const digit = solution[0][2];
		const won = applyValueToCell(board(), solution, 0, 2, digit);
		expect(won.won).toBe(true);
	});

	it('clears notes on correct placement', () => {
		let cells = board();
		cells[0][2].notes = [4, 7];
		const digit = solution[0][2];
		const result = applyValueToCell(cells, solution, 0, 2, digit);
		expect(result.cells[0][2].notes).toEqual([]);
	});
});