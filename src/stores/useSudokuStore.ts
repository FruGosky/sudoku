import { gameSounds } from '@audio/gameSounds';
import { isDigitComplete } from '@engine/completedDigits';
import { GRID_SIZE } from '@engine/constants';
import { generatePuzzle } from '@engine/generator';
import {
	clearWrongValue,
	initialLives,
	stampDigitOnCell,
} from '@engine/moves';
import { gamePersistence } from '@persistence/index';
import type { SavedGame } from '@persistence/types';
import { create } from 'zustand';
import type {
	CellState,
	Coord,
	Difficulty,
	GameModal,
	GameStatus,
} from '@/types/game.types';

type SudokuState = {
	cells: CellState[][];
	solution: number[][];
	difficulty: Difficulty;
	selectedCell: Coord | null;
	armedDigit: number | null;
	isNoteMode: boolean;
	livesLeft: number;
	livesShakeNonce: number;
	gameStatus: GameStatus;
	openedModal: GameModal;
	isGenerating: boolean;

	bootstrap: () => void;
	continueSavedGame: () => void;
	discardSaveAndNewGame: () => void;
	startNewGame: (difficulty?: Difficulty) => void;
	requestNewGame: () => void;
	confirmNewGame: (difficulty?: Difficulty) => void;
	setDifficulty: (difficulty: Difficulty) => void;
	setSelectedCell: (coord: Coord | null) => void;
	clearSelection: () => void;
	toggleArmedDigit: (digit: number) => void;
	clearArmedDigit: () => void;
	toggleNoteMode: () => void;
	handleCellClick: (coord: Coord) => void;
	applyDigit: (digit: number) => void;
	applyDigitAt: (coord: Coord, digit: number) => void;
	moveSelection: (deltaRow: number, deltaCol: number) => void;
	closeModal: () => void;
	playAgain: () => void;
	persist: () => void;
};

function buildSaveSnapshot(state: SudokuState): SavedGame | null {
	if (state.gameStatus !== 'playing' || state.isGenerating) return null;
	return {
		version: 1,
		difficulty: state.difficulty,
		cells: state.cells,
		solution: state.solution,
		livesLeft: state.livesLeft,
		isNoteMode: state.isNoteMode,
		gameStatus: state.gameStatus,
		savedAt: new Date().toISOString(),
	};
}

function loadIntoState(saved: SavedGame): Partial<SudokuState> {
	return {
		cells: saved.cells,
		solution: saved.solution,
		difficulty: saved.difficulty,
		livesLeft: saved.livesLeft,
		isNoteMode: saved.isNoteMode,
		gameStatus: saved.gameStatus,
		selectedCell: null,
		armedDigit: null,
		openedModal: null,
		isGenerating: false,
	};
}

export const useSudokuStore = create<SudokuState>((set, get) => ({
	cells: [],
	solution: [],
	difficulty: 'medium',
	selectedCell: null,
	armedDigit: null,
	isNoteMode: false,
	livesLeft: initialLives(),
	livesShakeNonce: 0,
	gameStatus: 'playing',
	openedModal: null,
	isGenerating: false,

	bootstrap: () => {
		const saved = gamePersistence.load();
		if (saved && saved.gameStatus === 'playing') {
			set({ openedModal: 'continue', ...loadIntoState(saved) });
			return;
		}
		get().startNewGame('medium');
	},

	continueSavedGame: () => {
		const saved = gamePersistence.load();
		if (!saved) {
			get().startNewGame();
			return;
		}
		set({ ...loadIntoState(saved), openedModal: null });
	},

	discardSaveAndNewGame: () => {
		gamePersistence.clear();
		set({ openedModal: null });
		get().startNewGame(get().difficulty);
	},

	startNewGame: (difficulty) => {
		const diff = difficulty ?? get().difficulty;
		set({ isGenerating: true, difficulty: diff, openedModal: null });
		const { cells, solution } = generatePuzzle(diff);
		set({
			cells,
			solution,
			difficulty: diff,
			selectedCell: null,
			armedDigit: null,
			isNoteMode: false,
			livesLeft: initialLives(),
			livesShakeNonce: 0,
			gameStatus: 'playing',
			openedModal: null,
			isGenerating: false,
		});
		gamePersistence.clear();
		get().persist();
	},

	requestNewGame: () => {
		if (get().gameStatus !== 'playing') {
			get().startNewGame();
			return;
		}
		set({ openedModal: 'newGame' });
	},

	confirmNewGame: (difficulty) => {
		gamePersistence.clear();
		get().startNewGame(difficulty);
	},

	setDifficulty: (difficulty) => set({ difficulty }),

	setSelectedCell: (coord) => set({ selectedCell: coord }),

	clearSelection: () => set({ selectedCell: null }),

	toggleArmedDigit: (digit) => {
		if (isDigitComplete(get().cells, digit)) return;
		set((s) => ({
			armedDigit: s.armedDigit === digit ? null : digit,
			selectedCell: null,
		}));
	},

	clearArmedDigit: () => set({ armedDigit: null }),

	toggleNoteMode: () => set((s) => ({ isNoteMode: !s.isNoteMode })),

	handleCellClick: (coord) => {
		const state = get();
		if (state.gameStatus !== 'playing' || state.isGenerating) return;

		if (state.armedDigit !== null) {
			get().applyDigitAt(coord, state.armedDigit);
			return;
		}

		set({ selectedCell: coord, armedDigit: null });
	},

	applyDigit: (digit) => {
		const state = get();
		if (state.gameStatus !== 'playing') return;

		const selected = state.selectedCell;
		if (selected) {
			const cell = state.cells[selected.row]?.[selected.col];
			if (cell?.isWrong || !isDigitComplete(state.cells, digit)) {
				get().applyDigitAt(selected, digit);
			}
			return;
		}

		if (isDigitComplete(state.cells, digit)) return;
		get().toggleArmedDigit(digit);
	},

	applyDigitAt: (coord, digit) => {
		const state = get();
		const { row, col } = coord;
		const cell = state.cells[row]?.[col];
		if (!cell || cell.isLocked) return;

		if (cell.isWrong) {
			const cleared = clearWrongValue(state.cells, row, col);
			set({ cells: cleared });
			get().persist();
			return;
		}

		if (isDigitComplete(state.cells, digit)) return;

		const result = stampDigitOnCell(
			state.cells,
			state.solution,
			row,
			col,
			digit,
			state.livesLeft,
			state.isNoteMode,
		);

		const livesLeft = state.livesLeft - result.livesLost;
		let gameStatus: GameStatus = state.gameStatus;
		let openedModal: GameModal = null;

		if (result.won) {
			gameStatus = 'won';
			openedModal = 'gameWon';
			gamePersistence.clear();
			gameSounds.win();
		} else if (result.lost) {
			gameStatus = 'lost';
			openedModal = 'gameOver';
			gamePersistence.clear();
			gameSounds.lose();
		} else if (result.livesLost > 0) {
			gameSounds.wrong();
		} else if (!state.isNoteMode) {
			gameSounds.place();
			const wasComplete = isDigitComplete(state.cells, digit);
			const nowComplete = isDigitComplete(result.cells, digit);
			if (!wasComplete && nowComplete) {
				setTimeout(() => gameSounds.digitComplete(), 60);
			}
		}

		const armedDigit =
			state.armedDigit !== null &&
			isDigitComplete(result.cells, state.armedDigit)
				? null
				: state.armedDigit;

		const shouldShake = result.livesLost > 0 || result.lost;

		set({
			cells: result.cells,
			livesLeft,
			gameStatus,
			openedModal,
			armedDigit,
			livesShakeNonce: shouldShake
				? get().livesShakeNonce + 1
				: get().livesShakeNonce,
		});
		get().persist();
	},

	moveSelection: (deltaRow, deltaCol) => {
		const { selectedCell } = get();
		const start = selectedCell ?? { row: 0, col: 0 };
		const row = (start.row + deltaRow + GRID_SIZE) % GRID_SIZE;
		const col = (start.col + deltaCol + GRID_SIZE) % GRID_SIZE;
		const active = document.activeElement;
		if (active instanceof HTMLElement && active.classList.contains('sudoku-cell')) {
			active.blur();
		}
		set({ selectedCell: { row, col }, armedDigit: null });
	},

	closeModal: () => set({ openedModal: null }),

	playAgain: () => get().startNewGame(),

	persist: () => {
		const snapshot = buildSaveSnapshot(get());
		if (snapshot) gamePersistence.save(snapshot);
	},
}));