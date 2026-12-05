import { GRID_SIZE } from '@engine/constants';
import { cloneCells, lockedDigitAt } from '@engine/grid';
import { forEachPeer } from '@engine/peers';
import type { CellState } from '@/types/game.types';

const ALL_DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

/** Pencil marks from locked givens/solves only — does not use the solution grid. */
export function autoFillNotesFromResolved(cells: CellState[][]): CellState[][] {
	const next = cloneCells(cells);
	for (let row = 0; row < GRID_SIZE; row++) {
		for (let col = 0; col < GRID_SIZE; col++) {
			const cell = next[row][col];
			if (cell.isLocked || cell.isWrong || cell.value !== null) continue;

			const blocked = new Set<number>();
			forEachPeer(row, col, (peerRow, peerCol) => {
				const digit = lockedDigitAt(next, peerRow, peerCol);
				if (digit !== null) blocked.add(digit);
			});
			cell.notes = ALL_DIGITS.filter((d) => !blocked.has(d));
		}
	}
	return next;
}

export function clearAllNotes(cells: CellState[][]): CellState[][] {
	const next = cloneCells(cells);
	for (let row = 0; row < GRID_SIZE; row++) {
		for (let col = 0; col < GRID_SIZE; col++) {
			next[row][col].notes = [];
		}
	}
	return next;
}