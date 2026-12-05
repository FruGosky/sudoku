import { gameSounds } from '@audio/gameSounds';
import { isDigitComplete } from '@engine/completedDigits';
import { GRID_SIZE } from '@engine/constants';
import { generateGame } from '@engine/killer/generator';
import { NO_CAGE } from '@engine/killer/cageMap';
import {
	clearWrongValue,
	initialLives,
	stampDigitOnCell,
} from '@engine/moves';
import { gamePersistence } from '@persistence/index';
import type { SavedGame } from '@persistence/types';
import { displayElapsedMs, freezeTimer } from '@utils/formatElapsed';
import { create } from 'zustand';
import type {
	Cage,
	CellState,
	Coord,
	Difficulty,
	GameModal,
	GameStatus,
	GameVariant,
} from '@/types/game.types';

function emptyCageMap(): number[][] {
	return Array.from({ length: GRID_SIZE }, () =>
		Array(GRID_SIZE).fill(NO_CAGE),
	);
}

type SudokuState = {
	cells: CellState[][];
	solution: number[][];
	cages: Cage[];
	cageMap: number[][];
	gameVariant: GameVariant;
	difficulty: Difficulty;
	selectedCell: Coord | null;
	armedDigit: number | null;
	isNoteMode: boolean;
	livesLeft: number;
	livesShakeNonce: number;
	timerElapsedMs: number;
	timerPlayingSince: number | null;
	gameStatus: GameStatus;
	openedModal: GameModal;
	isGenerating: boolean;

	bootstrap: () => void;
	continueSavedGame: () => void;
	discardSaveAndNewGame: () => void;
	startNewGame: (difficulty?: Difficulty, variant?: GameVariant) => void;
	requestNewGame: () => void;
	confirmNewGame: (difficulty: Difficulty, variant: GameVariant) => void;
	setDifficulty: (difficulty: Difficulty) => void;
	setGameVariant: (variant: GameVariant) => void;
	setSelectedCell: (coord: Coord | null) => void;
	clearSelection: () => void;
	toggleArmedDigit: (digit: number) => void;
	clearArmedDigit: () => void;
	toggleNoteMode: () => void;
	handleCellClick: (coord: Coord) => void;
	applyDigit: (digit: number) => void;
	applyDigitAt: (
		coord: Coord,
		digit: number,
		options?: { asNote?: boolean },
	) => void;
	moveSelection: (deltaRow: number, deltaCol: number) => void;
	closeModal: () => void;
	previewLostBoard: () => void;
	playAgain: () => void;
	persist: () => void;
};

function buildSaveSnapshot(state: SudokuState): SavedGame | null {
	if (state.gameStatus !== 'playing' || state.isGenerating) return null;
	return {
		version: 2,
		difficulty: state.difficulty,
		gameVariant: state.gameVariant,
		cells: state.cells,
		solution: state.solution,
		cages: state.cages,
		cageMap: state.cageMap,
		livesLeft: state.livesLeft,
		isNoteMode: state.isNoteMode,
		gameStatus: state.gameStatus,
		savedAt: new Date().toISOString(),
		timerElapsedMs: displayElapsedMs(
			state.timerElapsedMs,
			state.timerPlayingSince,
		),
	};
}

function loadIntoState(saved: SavedGame): Partial<SudokuState> {
	return {
		cells: saved.cells,
		solution: saved.solution,
		cages: saved.cages,
		cageMap: saved.cageMap,
		gameVariant: saved.gameVariant,
		difficulty: saved.difficulty,
		livesLeft: saved.livesLeft,
		isNoteMode: saved.isNoteMode,
		gameStatus: saved.gameStatus,
		selectedCell: null,
		armedDigit: null,
		openedModal: null,
		isGenerating: false,
		timerElapsedMs: saved.timerElapsedMs ?? 0,
		timerPlayingSince: null,
	};
}

export const useSudokuStore = create<SudokuState>((set, get) => ({
	cells: [],
	solution: [],
	cages: [],
	cageMap: emptyCageMap(),
	gameVariant: 'classic',
	difficulty: 'medium',
	selectedCell: null,
	armedDigit: null,
	isNoteMode: false,
	livesLeft: initialLives(),
	livesShakeNonce: 0,
	timerElapsedMs: 0,
	timerPlayingSince: null,
	gameStatus: 'playing',
	openedModal: null,
	isGenerating: false,

	bootstrap: () => {
		const saved = gamePersistence.load();
		if (saved && saved.gameStatus === 'playing') {
			set({ openedModal: 'continue', ...loadIntoState(saved) });
			return;
		}
		get().startNewGame('medium', 'classic');
	},

	continueSavedGame: () => {
		const saved = gamePersistence.load();
		if (!saved) {
			get().startNewGame();
			return;
		}
		const awayMs = Math.max(
			0,
			Date.now() - new Date(saved.savedAt).getTime(),
		);
		const baseMs = saved.timerElapsedMs ?? 0;
		set({
			...loadIntoState(saved),
			openedModal: null,
			timerElapsedMs: baseMs + awayMs,
			timerPlayingSince: Date.now(),
		});
	},

	discardSaveAndNewGame: () => {
		gamePersistence.clear();
		set({ openedModal: null });
		get().startNewGame(get().difficulty, get().gameVariant);
	},

	startNewGame: (difficulty, variant) => {
		const diff = difficulty ?? get().difficulty;
		const gameVariant = variant ?? get().gameVariant;
		set({ isGenerating: true, difficulty: diff, gameVariant, openedModal: null });
		const generated = generateGame(gameVariant, diff);
		set({
			cells: generated.cells,
			solution: generated.solution,
			cages: generated.cages,
			cageMap: generated.cageMap,
			gameVariant,
			difficulty: diff,
			selectedCell: null,
			armedDigit: null,
			isNoteMode: false,
			livesLeft: initialLives(),
			livesShakeNonce: 0,
			timerElapsedMs: 0,
			timerPlayingSince: Date.now(),
			gameStatus: 'playing',
			openedModal: null,
			isGenerating: false,
		});
		gamePersistence.clear();
		get().persist();
	},

	requestNewGame: () => {
		set({ openedModal: 'newGame' });
	},

	confirmNewGame: (difficulty, variant) => {
		gamePersistence.clear();
		get().startNewGame(difficulty, variant);
	},

	setDifficulty: (difficulty) => set({ difficulty }),

	setGameVariant: (variant) => set({ gameVariant: variant }),

	setSelectedCell: (coord) => set({ selectedCell: coord }),

	clearSelection: () => set({ selectedCell: null, armedDigit: null }),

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
		if (state.isGenerating) return;

		if (state.gameStatus === 'lost') {
			set({ selectedCell: coord, armedDigit: null });
			return;
		}

		if (state.gameStatus !== 'playing') return;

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

	applyDigitAt: (coord, digit, options) => {
		const state = get();
		if (state.gameStatus !== 'playing' || state.isGenerating) return;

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

		const noteMode = options?.asNote === true ? true : state.isNoteMode;

		const result = stampDigitOnCell(
			state.cells,
			state.solution,
			row,
			col,
			digit,
			state.livesLeft,
			noteMode,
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
		} else if (!noteMode) {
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

		const timerUpdate =
			result.won || result.lost
				? freezeTimer(state.timerElapsedMs, state.timerPlayingSince)
				: {};

		set({
			cells: result.cells,
			livesLeft,
			gameStatus,
			openedModal,
			armedDigit,
			...timerUpdate,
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

	previewLostBoard: () =>
		set({ openedModal: null, selectedCell: null, armedDigit: null }),

	playAgain: () => get().startNewGame(),

	persist: () => {
		const snapshot = buildSaveSnapshot(get());
		if (snapshot) gamePersistence.save(snapshot);
	},
}));