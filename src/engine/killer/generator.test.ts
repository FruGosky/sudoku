import { describe, expect, it } from 'vitest';
import { generateKillerPuzzle } from '@engine/killer/generator';
import {
	cageSumsMatchGrid,
	cagesPartitionGrid,
	everyCellHasCage,
} from '@engine/killer/validate';
import { isValidSolutionGrid } from '@engine/sudokuRules';
import type { Difficulty } from '@/types/game.types';

const difficulties: Difficulty[] = ['easy', 'medium', 'hard'];

describe('killer generator', () => {
	it('produces valid cages, sums, and sudoku solutions', () => {
		for (const difficulty of difficulties) {
			for (let i = 0; i < 4; i++) {
				const generated = generateKillerPuzzle(difficulty);
				expect(isValidSolutionGrid(generated.solution.map((r) => [...r]))).toBe(
					true,
				);
				expect(everyCellHasCage(generated.cageMap)).toBe(true);
				expect(cagesPartitionGrid(generated.cageMap, generated.cages)).toBe(
					true,
				);
				expect(
					cageSumsMatchGrid(generated.cages, generated.solution),
				).toBe(true);
			}
		}
	});
});