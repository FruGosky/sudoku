import { BOX_SIZE, GRID_SIZE } from '@engine/constants';

export function isValidPlacement(
	grid: number[][],
	row: number,
	col: number,
	num: number,
): boolean {
	for (let c = 0; c < GRID_SIZE; c++) {
		if (grid[row][c] === num) return false;
	}
	for (let r = 0; r < GRID_SIZE; r++) {
		if (grid[r][col] === num) return false;
	}
	const boxRow = Math.floor(row / BOX_SIZE) * BOX_SIZE;
	const boxCol = Math.floor(col / BOX_SIZE) * BOX_SIZE;
	for (let r = boxRow; r < boxRow + BOX_SIZE; r++) {
		for (let c = boxCol; c < boxCol + BOX_SIZE; c++) {
			if (grid[r][c] === num) return false;
		}
	}
	return true;
}

export function countSolutions(grid: number[][], limit = 2): number {
	let count = 0;
	const work = grid.map((row) => [...row]);

	function solve(): void {
		if (count >= limit) return;
		for (let row = 0; row < GRID_SIZE; row++) {
			for (let col = 0; col < GRID_SIZE; col++) {
				if (work[row][col] !== 0) continue;
				for (let num = 1; num <= 9; num++) {
					if (!isValidPlacement(work, row, col, num)) continue;
					work[row][col] = num;
					solve();
					work[row][col] = 0;
					if (count >= limit) return;
				}
				return;
			}
		}
		count++;
	}

	solve();
	return count;
}

export function isValidSolutionGrid(grid: number[][]): boolean {
	for (let row = 0; row < GRID_SIZE; row++) {
		for (let col = 0; col < GRID_SIZE; col++) {
			const num = grid[row][col];
			if (num < 1 || num > 9) return false;
			grid[row][col] = 0;
			const ok = isValidPlacement(grid, row, col, num);
			grid[row][col] = num;
			if (!ok) return false;
		}
	}
	return true;
}

export function puzzleHasUniqueSolution(puzzle: number[][]): boolean {
	return countSolutions(
		puzzle.map((row) => [...row]),
		2,
	) === 1;
}