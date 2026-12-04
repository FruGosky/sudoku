import { BOX_SIZE, DIFFICULTY_CLUE_RANGES, GRID_SIZE } from '@engine/constants';
import { cellsFromPuzzle } from '@engine/grid';
import type { CellState } from '@/types/game.types';
import type { Difficulty } from '@/types/game.types';

function shuffle<T>(array: T[]): T[] {
	const copy = [...array];
	for (let i = copy.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[copy[i], copy[j]] = [copy[j], copy[i]];
	}
	return copy;
}

function isValidPlacement(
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

function fillGrid(grid: number[][]): boolean {
	for (let row = 0; row < GRID_SIZE; row++) {
		for (let col = 0; col < GRID_SIZE; col++) {
			if (grid[row][col] !== 0) continue;
			for (const num of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) {
				if (!isValidPlacement(grid, row, col, num)) continue;
				grid[row][col] = num;
				if (fillGrid(grid)) return true;
				grid[row][col] = 0;
			}
			return false;
		}
	}
	return true;
}

function countSolutions(grid: number[][], limit = 2): number {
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

export function generateSolution(): number[][] {
	const grid = Array.from({ length: GRID_SIZE }, () =>
		Array(GRID_SIZE).fill(0),
	);
	fillGrid(grid);
	return grid;
}

function carvePuzzle(
	solution: number[][],
	difficulty: Difficulty,
): number[][] {
	const range = DIFFICULTY_CLUE_RANGES[difficulty];
	const targetClues =
		range.min +
		Math.floor(Math.random() * (range.max - range.min + 1));

	const puzzle = solution.map((row) => [...row]);
	const positions = shuffle(
		Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => ({
			row: Math.floor(i / GRID_SIZE),
			col: i % GRID_SIZE,
		})),
	);

	let clues = GRID_SIZE * GRID_SIZE;
	for (const { row, col } of positions) {
		if (clues <= targetClues) break;
		const backup = puzzle[row][col];
		puzzle[row][col] = 0;
		const testGrid = puzzle.map((r) => [...r]);
		if (countSolutions(testGrid, 2) !== 1) {
			puzzle[row][col] = backup;
		} else {
			clues--;
		}
	}

	return puzzle;
}

export type GeneratedPuzzle = {
	puzzle: number[][];
	solution: number[][];
	cells: CellState[][];
};

export function generatePuzzle(difficulty: Difficulty): GeneratedPuzzle {
	const solution = generateSolution();
	const puzzle = carvePuzzle(solution, difficulty);
	return {
		puzzle,
		solution,
		cells: cellsFromPuzzle(puzzle),
	};
}