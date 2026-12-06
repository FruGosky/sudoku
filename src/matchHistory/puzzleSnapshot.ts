import { cloneCells } from '@engine/grid';
import type { Cage, CellState, Difficulty, GameVariant } from '@/types/game.types';

export type PuzzleSnapshot = {
	version: 1;
	gameVariant: GameVariant;
	difficulty: Difficulty;
	cells: CellState[][];
	solution: number[][];
	cages: Cage[];
	cageMap: number[][];
};

export function capturePuzzleSnapshot(params: {
	gameVariant: GameVariant;
	difficulty: Difficulty;
	cells: CellState[][];
	solution: number[][];
	cages: Cage[];
	cageMap: number[][];
}): PuzzleSnapshot {
	return {
		version: 1,
		gameVariant: params.gameVariant,
		difficulty: params.difficulty,
		cells: cloneCells(params.cells),
		solution: params.solution.map((row) => [...row]),
		cages: params.cages.map((cage) => ({
			...cage,
			cells: cage.cells.map((c) => ({ ...c })),
		})),
		cageMap: params.cageMap.map((row) => [...row]),
	};
}

export function isPuzzleSnapshot(value: unknown): value is PuzzleSnapshot {
	if (!value || typeof value !== 'object') return false;
	const v = value as PuzzleSnapshot;
	return (
		v.version === 1 &&
		(v.gameVariant === 'classic' || v.gameVariant === 'killer') &&
		typeof v.difficulty === 'string' &&
		Array.isArray(v.cells) &&
		Array.isArray(v.solution) &&
		Array.isArray(v.cages) &&
		Array.isArray(v.cageMap)
	);
}

export function cellsFromPuzzleSnapshot(snapshot: PuzzleSnapshot): CellState[][] {
	return cloneCells(snapshot.cells);
}