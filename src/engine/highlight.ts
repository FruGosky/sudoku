import { isSameCage } from '@engine/killer/cageMap';
import { isPeer } from '@engine/peers';
import { lockedDigitAt } from '@engine/grid';
import type { CellState, Coord } from '@/types/game.types';

export type CellHighlight =
	| 'none'
	| 'selected'
	| 'peer'
	| 'sameDigit'
	| 'sameDigitNote';

export function getCellHighlight(
	cells: CellState[][],
	coord: Coord,
	selectedCell: Coord | null,
	armedDigit: number | null,
	cageMap?: number[][],
): { region: 'none' | 'peer' | 'selected'; digit: CellHighlight } {
	const { row, col } = coord;
	let region: 'none' | 'peer' | 'selected' = 'none';

	if (selectedCell) {
		if (selectedCell.row === row && selectedCell.col === col) {
			region = 'selected';
		} else if (
			isPeer(selectedCell, coord) ||
			(cageMap !== undefined && isSameCage(cageMap, selectedCell, coord))
		) {
			region = 'peer';
		}
	}

	const highlightDigit = armedDigit ?? getSelectedCellDigit(cells, selectedCell);
	let digit: CellHighlight = 'none';
	if (highlightDigit !== null) {
		const cell = cells[row][col];
		const locked = lockedDigitAt(cells, row, col);
		const wrongVal = cell.isWrong ? cell.value : null;
		const displayVal = locked ?? wrongVal;

		if (displayVal === highlightDigit) {
			digit = 'sameDigit';
		} else if (cell.notes.includes(highlightDigit)) {
			digit = 'sameDigitNote';
		}
	}

	return { region, digit };
}

function getSelectedCellDigit(
	cells: CellState[][],
	selected: Coord | null,
): number | null {
	if (!selected) return null;
	const cell = cells[selected.row][selected.col];
	if (cell.isLocked && cell.value) return cell.value;
	if (cell.isWrong && cell.value) return cell.value;
	return null;
}