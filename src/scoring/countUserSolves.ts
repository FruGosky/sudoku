import type { CellState } from '@/types/game.types';

/** Cells the player locked correctly (excludes starting givens). */
export function countUserSolves(cells: CellState[][]): number {
	let count = 0;
	for (const row of cells) {
		for (const cell of row) {
			if (cell.given !== null) continue;
			if (cell.isLocked && !cell.isWrong) count += 1;
		}
	}
	return count;
}