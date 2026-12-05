import { describe, expect, it } from 'vitest';
import { DIFFICULTY_CLUE_RANGES, GRID_SIZE } from '@engine/constants';
import { generatePuzzle, generateSolution } from '@engine/generator';
import {
	isValidSolutionGrid,
	puzzleHasUniqueSolution,
} from '@engine/sudokuRules';
import type { Difficulty } from '@/types/game.types';

const difficulties: Difficulty[] = ['easy', 'medium', 'hard', 'extreme'];

function countClues(puzzle: number[][]): number {
	let n = 0;
	for (const row of puzzle) {
		for (const cell of row) {
			if (cell !== 0) n++;
		}
	}
	return n;
}

describe('classic generator', () => {
	it('builds valid solvable puzzles for each difficulty', () => {
		for (const difficulty of difficulties) {
			for (let i = 0; i < 4; i++) {
				const { puzzle, solution } = generatePuzzle(difficulty);
				expect(isValidSolutionGrid(solution.map((r) => [...r]))).toBe(true);
				expect(puzzleHasUniqueSolution(puzzle)).toBe(true);

				const clues = countClues(puzzle);
				const range = DIFFICULTY_CLUE_RANGES[difficulty];
				expect(clues).toBeGreaterThanOrEqual(range.min);
				expect(clues).toBeLessThanOrEqual(GRID_SIZE * GRID_SIZE);
			}
		}
	});

	it('cells mirror puzzle givens', () => {
		const { puzzle, cells } = generatePuzzle('medium');
		for (let r = 0; r < 9; r++) {
			for (let c = 0; c < 9; c++) {
				if (puzzle[r][c] === 0) {
					expect(cells[r][c].isLocked).toBe(false);
				} else {
					expect(cells[r][c].value).toBe(puzzle[r][c]);
					expect(cells[r][c].isLocked).toBe(true);
				}
			}
		}
	});

	it('generateSolution fills every cell', () => {
		const solution = generateSolution();
		for (const row of solution) {
			for (const cell of row) {
				expect(cell).toBeGreaterThanOrEqual(1);
				expect(cell).toBeLessThanOrEqual(9);
			}
		}
		expect(isValidSolutionGrid(solution.map((r) => [...r]))).toBe(true);
	});
});