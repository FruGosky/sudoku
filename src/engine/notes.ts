import { forEachCageMate, NO_CAGE } from '@engine/killer/cageMap';
import { forEachPeer } from '@engine/peers';
import { lockedDigitAt } from '@engine/grid';
import type { CellState } from '@/types/game.types';

export function getInvalidNotesForCell(
	cells: CellState[][],
	row: number,
	col: number,
	cageMap?: number[][],
): Set<number> {
	const invalid = new Set<number>();
	const cell = cells[row][col];
	if (!cell.notes.length) return invalid;

	forEachPeer(row, col, (r, c) => {
		const digit = lockedDigitAt(cells, r, c);
		if (digit !== null) invalid.add(digit);
	});

	if (cageMap && cageMap[row]?.[col] !== NO_CAGE) {
		forEachCageMate(cageMap, row, col, (r, c) => {
			const digit = lockedDigitAt(cells, r, c);
			if (digit !== null) invalid.add(digit);
		});
	}

	return invalid;
}

export function pruneNoteFromCage(
	cells: CellState[][],
	cageMap: number[][],
	row: number,
	col: number,
	digit: number,
): void {
	if (cageMap[row]?.[col] === NO_CAGE) return;
	forEachCageMate(cageMap, row, col, (r, c) => {
		const peer = cells[r][c];
		if (peer.isLocked) return;
		peer.notes = peer.notes.filter((n) => n !== digit);
	});
}

export function pruneNoteFromPeers(
	cells: CellState[][],
	row: number,
	col: number,
	digit: number,
): void {
	forEachPeer(row, col, (r, c) => {
		const peer = cells[r][c];
		if (peer.isLocked) return;
		peer.notes = peer.notes.filter((n) => n !== digit);
	});
}

export function toggleNoteInCell(
	cells: CellState[][],
	row: number,
	col: number,
	digit: number,
): boolean {
	const cell = cells[row][col];
	if (cell.isLocked || cell.isWrong) return false;

	if (cell.notes.includes(digit)) {
		cell.notes = cell.notes.filter((n) => n !== digit);
	} else {
		cell.notes = [...cell.notes, digit].sort((a, b) => a - b);
	}
	return true;
}