import { GRID_SIZE, KILLER_MAX_CAGE_CELLS } from '@engine/constants';
import { NO_CAGE } from '@engine/killer/cageMap';
import type { Cage } from '@/types/game.types';

export function cageSumsMatchGrid(cages: Cage[], grid: number[][]): boolean {
	return cages.every((cage) => {
		let sum = 0;
		for (const { row, col } of cage.cells) {
			sum += grid[row][col];
		}
		return sum === cage.sum;
	});
}

export function cagesPartitionGrid(cageMap: number[][], cages: Cage[]): boolean {
	const seen = new Set<number>();
	for (const cage of cages) {
		const size = cage.cells.length;
		if (size < 2 || size > KILLER_MAX_CAGE_CELLS) return false;
		for (const { row, col } of cage.cells) {
			const key = row * GRID_SIZE + col;
			if (seen.has(key)) return false;
			seen.add(key);
			if (cageMap[row][col] !== cage.id) return false;
		}
	}
	return seen.size === GRID_SIZE * GRID_SIZE;
}

export function everyCellHasCage(cageMap: number[][]): boolean {
	for (let r = 0; r < GRID_SIZE; r++) {
		for (let c = 0; c < GRID_SIZE; c++) {
			if (cageMap[r][c] === NO_CAGE) return false;
		}
	}
	return true;
}