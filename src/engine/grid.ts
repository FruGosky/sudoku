import { GRID_SIZE } from '@engine/constants';
import type { CellState } from '@/types/game.types';

export function createEmptyCells(): CellState[][] {
	return Array.from({ length: GRID_SIZE }, () =>
		Array.from({ length: GRID_SIZE }, () => ({
			given: null,
			value: null,
			isLocked: false,
			isWrong: false,
			notes: [],
		})),
	);
}

export function cloneCells(cells: CellState[][]): CellState[][] {
	return cells.map((row) =>
		row.map((cell) => ({
			...cell,
			notes: [...cell.notes],
		})),
	);
}

export function cellsFromPuzzle(puzzle: number[][]): CellState[][] {
	const cells = createEmptyCells();
	for (let r = 0; r < GRID_SIZE; r++) {
		for (let c = 0; c < GRID_SIZE; c++) {
			const n = puzzle[r][c];
			if (n !== 0) {
				cells[r][c] = {
					given: n,
					value: n,
					isLocked: true,
					isWrong: false,
					notes: [],
				};
			}
		}
	}
	return cells;
}

export function lockedDigitAt(
	cells: CellState[][],
	row: number,
	col: number,
): number | null {
	const cell = cells[row][col];
	if (!cell.isLocked || cell.isWrong) return null;
	return cell.value;
}