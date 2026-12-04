import type { CellState } from '@/types/game.types';

export function getCompletedDigits(cells: CellState[][]): Set<number> {
	const counts = new Array<number>(10).fill(0);

	for (const row of cells) {
		for (const cell of row) {
			if (!cell.isLocked || cell.isWrong || cell.value === null) continue;
			counts[cell.value]++;
		}
	}

	const completed = new Set<number>();
	for (let d = 1; d <= 9; d++) {
		if (counts[d] >= 9) completed.add(d);
	}
	return completed;
}

export function isDigitComplete(cells: CellState[][], digit: number): boolean {
	return getCompletedDigits(cells).has(digit);
}