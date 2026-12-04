import { generatePuzzle, generateSolution } from '@engine/generator';
import type { GameVariant } from '@/types/game.types';
import { cellsFromPuzzle } from '@engine/grid';
import {
	GRID_SIZE,
	KILLER_DIFFICULTY_CLUE_RANGES,
	KILLER_MAX_CAGE_CELLS,
	KILLER_MAX_SIZE_FOUR_CAGES_PER_GAME,
} from '@engine/constants';
import { buildCageMap } from '@engine/killer/cageMap';
import type { GeneratedPuzzle } from '@engine/generator';
import type { Cage, Coord, Difficulty } from '@/types/game.types';

function shuffle<T>(array: T[]): T[] {
	const copy = [...array];
	for (let i = copy.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[copy[i], copy[j]] = [copy[j], copy[i]];
	}
	return copy;
}

function orthNeighbors(row: number, col: number): Coord[] {
	const out: Coord[] = [];
	if (row > 0) out.push({ row: row - 1, col });
	if (row < GRID_SIZE - 1) out.push({ row: row + 1, col });
	if (col > 0) out.push({ row, col: col - 1 });
	if (col < GRID_SIZE - 1) out.push({ row, col: col + 1 });
	return out;
}

function cageContaining(cages: Cage[], coord: Coord): Cage | undefined {
	return cages.find((c) =>
		c.cells.some((cell) => cell.row === coord.row && cell.col === coord.col),
	);
}

function recomputeSum(cage: Cage, solution: number[][]): number {
	let sum = 0;
	for (const { row, col } of cage.cells) {
		sum += solution[row][col];
	}
	return sum;
}

function renumberCages(cages: Cage[]): Cage[] {
	return cages.map((cage, index) => ({ ...cage, id: index }));
}

/** No 1-cell cages: merge into smallest adjacent cage (max size 4). */
function mergeSingletonCages(cages: Cage[], solution: number[][]): Cage[] {
	let list = cages.map((c) => ({ ...c, cells: [...c.cells] }));

	for (;;) {
		const singleton = list.find((c) => c.cells.length === 1);
		if (!singleton) break;

		const cell = singleton.cells[0];
		const neighborCages = shuffle(orthNeighbors(cell.row, cell.col))
			.map((n) => cageContaining(list, n))
			.filter((c): c is Cage => c !== undefined && c.id !== singleton.id);

		const target = neighborCages
			.filter((c) => c.cells.length < KILLER_MAX_CAGE_CELLS)
			.sort((a, b) => a.cells.length - b.cells.length)[0];

		if (!target) break;

		target.cells.push(cell);
		target.sum = recomputeSum(target, solution);
		list = list.filter((c) => c.id !== singleton.id);
	}

	return renumberCages(list);
}

function validateCages(cages: Cage[], maxFourCellCages: number): boolean {
	let sizeFour = 0;
	for (const cage of cages) {
		const size = cage.cells.length;
		if (size < 2 || size > KILLER_MAX_CAGE_CELLS) return false;
		if (size === KILLER_MAX_CAGE_CELLS) sizeFour++;
	}
	return sizeFour <= maxFourCellCages;
}

function partitionCages(
	solution: number[][],
	maxFourCellCages: number,
): Cage[] {
	const unassigned = new Set(
		Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => i),
	);
	const cages: Cage[] = [];
	let cageId = 0;
	let fourCellsLeft = maxFourCellCages;

	const pickSize = (): number => {
		if (fourCellsLeft > 0 && Math.random() < 0.12) {
			fourCellsLeft--;
			return KILLER_MAX_CAGE_CELLS;
		}
		return Math.random() < 0.42 ? 2 : 3;
	};

	while (unassigned.size > 0) {
		if (unassigned.size === 1) {
			const lastIndex = [...unassigned][0];
			const row = Math.floor(lastIndex / GRID_SIZE);
			const col = lastIndex % GRID_SIZE;
			const neighbor = orthNeighbors(row, col)
				.map((n) => cageContaining(cages, n))
				.find(Boolean);
			if (neighbor && neighbor.cells.length < KILLER_MAX_CAGE_CELLS) {
				unassigned.delete(lastIndex);
				neighbor.cells.push({ row, col });
				neighbor.sum = recomputeSum(neighbor, solution);
				continue;
			}
		}

		const startIndex = [...unassigned][Math.floor(Math.random() * unassigned.size)];
		const startRow = Math.floor(startIndex / GRID_SIZE);
		const startCol = startIndex % GRID_SIZE;

		let target = Math.min(pickSize(), unassigned.size);
		if (target < 2 && unassigned.size >= 2) target = 2;

		const cageCells: Coord[] = [{ row: startRow, col: startCol }];
		unassigned.delete(startIndex);

		const queue = [{ row: startRow, col: startCol }];
		while (cageCells.length < target && queue.length > 0) {
			const current = queue.shift()!;
			const neighbors = shuffle(orthNeighbors(current.row, current.col));
			for (const n of neighbors) {
				if (cageCells.length >= target) break;
				const idx = n.row * GRID_SIZE + n.col;
				if (!unassigned.has(idx)) continue;
				unassigned.delete(idx);
				cageCells.push(n);
				queue.push(n);
			}
		}

		while (cageCells.length < 2) {
			const seed = cageCells[cageCells.length - 1];
			const grow = orthNeighbors(seed.row, seed.col).find((n) => {
				const idx = n.row * GRID_SIZE + n.col;
				return unassigned.has(idx);
			});
			if (!grow) {
				const fromExisting = orthNeighbors(seed.row, seed.col)
					.map((n) => cageContaining(cages, n))
					.sort((a, b) => a!.cells.length - b!.cells.length)[0];
				if (
					fromExisting &&
					fromExisting.cells.length + cageCells.length <= KILLER_MAX_CAGE_CELLS
				) {
					fromExisting.cells.push(...cageCells);
					fromExisting.sum = recomputeSum(fromExisting, solution);
					cageCells.length = 0;
				}
				break;
			}
			unassigned.delete(grow.row * GRID_SIZE + grow.col);
			cageCells.push(grow);
		}

		if (cageCells.length === 0) continue;

		let sum = 0;
		for (const { row, col } of cageCells) {
			sum += solution[row][col];
		}

		cages.push({ id: cageId++, sum, cells: cageCells });
	}

	return mergeSingletonCages(cages, solution);
}

function carveKillerGivens(
	solution: number[][],
	difficulty: Difficulty,
): number[][] {
	const range = KILLER_DIFFICULTY_CLUE_RANGES[difficulty];
	const targetClues =
		range.min +
		Math.floor(Math.random() * (range.max - range.min + 1));

	const puzzle = Array.from({ length: GRID_SIZE }, () =>
		Array(GRID_SIZE).fill(0),
	);

	const positions = shuffle(
		Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => ({
			row: Math.floor(i / GRID_SIZE),
			col: i % GRID_SIZE,
		})),
	);

	for (let i = 0; i < targetClues; i++) {
		const { row, col } = positions[i];
		puzzle[row][col] = solution[row][col];
	}

	return puzzle;
}

export type GeneratedKillerPuzzle = GeneratedPuzzle & {
	cages: Cage[];
	cageMap: number[][];
};

export function generateKillerPuzzle(difficulty: Difficulty): GeneratedKillerPuzzle {
	const maxFourCellCages =
		Math.random() < 0.5
			? 1
			: Math.min(2, KILLER_MAX_SIZE_FOUR_CAGES_PER_GAME);

	for (let attempt = 0; attempt < 40; attempt++) {
		const solution = generateSolution();
		const cages = partitionCages(solution, maxFourCellCages);
		if (!validateCages(cages, maxFourCellCages)) continue;

		const cageMap = buildCageMap(cages);
		const puzzle = carveKillerGivens(solution, difficulty);

		return {
			puzzle,
			solution,
			cells: cellsFromPuzzle(puzzle),
			cages,
			cageMap,
		};
	}

	const solution = generateSolution();
	const cages = partitionCages(solution, 0);
	const merged = mergeSingletonCages(cages, solution);
	const cageMap = buildCageMap(merged);
	const puzzle = carveKillerGivens(solution, difficulty);

	return {
		puzzle,
		solution,
		cells: cellsFromPuzzle(puzzle),
		cages: merged,
		cageMap,
	};
}

export function generateGame(
	variant: GameVariant,
	difficulty: Difficulty,
): GeneratedKillerPuzzle {
	if (variant === 'killer') {
		return generateKillerPuzzle(difficulty);
	}
	const classic = generatePuzzle(difficulty);
	return {
		...classic,
		cages: [],
		cageMap: Array.from({ length: GRID_SIZE }, () =>
			Array(GRID_SIZE).fill(-1),
		),
	};
}