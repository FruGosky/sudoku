import { createEmptyCells, cellsFromPuzzle } from '@engine/grid';
import { initialLives } from '@engine/moves';
import { NO_CAGE } from '@engine/killer/cageMap';
import { GRID_SIZE } from '@engine/constants';
import { useSudokuStore } from '@stores/useSudokuStore';
import type { CellState, Cage } from '@/types/game.types';

/** Well-known valid completed grid. */
export const KNOWN_SOLUTION: number[][] = [
	[5, 3, 4, 6, 7, 8, 9, 1, 2],
	[6, 7, 2, 1, 9, 5, 3, 4, 8],
	[1, 9, 8, 3, 4, 2, 5, 6, 7],
	[8, 5, 9, 7, 6, 1, 4, 2, 3],
	[4, 2, 6, 8, 5, 3, 7, 9, 1],
	[7, 1, 3, 9, 2, 4, 8, 5, 6],
	[9, 6, 1, 5, 3, 7, 2, 8, 4],
	[2, 8, 7, 4, 1, 9, 6, 3, 5],
	[3, 4, 5, 2, 8, 6, 1, 7, 9],
];

export function puzzleFromSolution(
	solution: number[][],
	clearCoords: { row: number; col: number }[],
): number[][] {
	const puzzle = solution.map((row) => [...row]);
	for (const { row, col } of clearCoords) {
		puzzle[row][col] = 0;
	}
	return puzzle;
}

export function lockUserCell(
	cells: CellState[][],
	row: number,
	col: number,
	digit: number,
): void {
	cells[row][col] = {
		given: null,
		value: digit,
		isLocked: true,
		isWrong: false,
		notes: [],
	};
}

export function setCellNotes(
	cells: CellState[][],
	row: number,
	col: number,
	notes: number[],
): void {
	const cell = cells[row][col];
	cell.notes = [...notes].sort((a, b) => a - b);
}

function emptyCageMap(): number[][] {
	return Array.from({ length: GRID_SIZE }, () =>
		Array(GRID_SIZE).fill(NO_CAGE),
	);
}

export function seedPlayingClassic(
	solution = KNOWN_SOLUTION,
	clearCoords = [{ row: 0, col: 2 }],
): void {
	const puzzle = puzzleFromSolution(solution, clearCoords);
	const cells = cellsFromPuzzle(puzzle);
	useSudokuStore.setState({
		screen: 'game',
		isBootstrapped: true,
		cells,
		solution,
		cages: [],
		cageMap: emptyCageMap(),
		gameVariant: 'classic',
		difficulty: 'medium',
		selectedCell: null,
		armedDigit: null,
		isNoteMode: false,
		livesLeft: initialLives(),
		livesShakeNonce: 0,
		gameStatus: 'playing',
		openedModal: null,
		isGenerating: false,
		timerElapsedMs: 0,
		timerPlayingSince: null,
		profileTarget: null,
		leaveForProfileTarget: null,
	});
}

export function seedKillerRegressionCage(
	solution = KNOWN_SOLUTION,
): { cells: CellState[][]; cageMap: number[][]; cages: Cage[] } {
	const a = { row: 0, col: 6 };
	const b = { row: 8, col: 8 };
	const cells = cellsFromPuzzle(puzzleFromSolution(solution, [b]));
	setCellNotes(cells, b.row, b.col, [9]);

	const cages: Cage[] = [
		{
			id: 0,
			sum: solution[a.row][a.col] + solution[b.row][b.col],
			cells: [a, b],
		},
	];
	const cageMap = emptyCageMap();
	for (const cage of cages) {
		for (const { row, col } of cage.cells) {
			cageMap[row][col] = cage.id;
		}
	}
	return { cells, cageMap, cages };
}

export function emptyBoardCells(): CellState[][] {
	return createEmptyCells();
}