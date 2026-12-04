import { MAX_LIVES } from '@engine/constants';
import { cloneCells } from '@engine/grid';
import {
	pruneNoteFromCage,
	pruneNoteFromPeers,
	toggleNoteInCell,
} from '@engine/notes';
import type { CellState } from '@/types/game.types';

export type ApplyValueResult = {
	cells: CellState[][];
	livesLost: number;
	won: boolean;
};

export function clearWrongValue(
	cells: CellState[][],
	row: number,
	col: number,
): CellState[][] {
	const next = cloneCells(cells);
	const cell = next[row][col];
	if (!cell.isWrong) return next;
	cell.value = null;
	cell.isWrong = false;
	return next;
}

export function applyValueToCell(
	cells: CellState[][],
	solution: number[][],
	row: number,
	col: number,
	digit: number,
	cageMap?: number[][],
): ApplyValueResult {
	const cell = cells[row][col];
	if (cell.isLocked) {
		return { cells, livesLost: 0, won: false };
	}

	let next = cloneCells(cells);
	const target = next[row][col];

	const correct = solution[row][col] === digit;
	if (correct) {
		target.value = digit;
		target.isWrong = false;
		target.isLocked = true;
		target.notes = [];
		pruneNoteFromPeers(next, row, col, digit);
		if (cageMap) pruneNoteFromCage(next, cageMap, row, col, digit);
		const won = next.every((rowCells) =>
			rowCells.every((c) => c.isLocked && !c.isWrong),
		);
		return { cells: next, livesLost: 0, won };
	}

	target.value = digit;
	target.isWrong = true;
	return { cells: next, livesLost: 1, won: false };
}

export function applyNoteToCell(
	cells: CellState[][],
	row: number,
	col: number,
	digit: number,
): CellState[][] {
	const next = cloneCells(cells);
	toggleNoteInCell(next, row, col, digit);
	return next;
}

export function stampDigitOnCell(
	cells: CellState[][],
	solution: number[][],
	row: number,
	col: number,
	digit: number,
	livesLeft: number,
	isNoteMode: boolean,
	cageMap?: number[][],
): { cells: CellState[][]; livesLost: number; won: boolean; lost: boolean } {
	if (isNoteMode) {
		return {
			cells: applyNoteToCell(cells, row, col, digit),
			livesLost: 0,
			won: false,
			lost: false,
		};
	}

	const cell = cells[row][col];
	if (cell.isWrong) {
		return {
			cells: clearWrongValue(cells, row, col),
			livesLost: 0,
			won: false,
			lost: false,
		};
	}

	const result = applyValueToCell(
		cells,
		solution,
		row,
		col,
		digit,
		cageMap,
	);
	const newLives = livesLeft - result.livesLost;
	const lost =
		result.livesLost > 0 && newLives <= 0 && !result.won;
	return {
		cells: result.cells,
		livesLost: result.livesLost,
		won: result.won,
		lost,
	};
}

export function initialLives(): number {
	return MAX_LIVES;
}