import { gameSounds } from '@audio/gameSounds';
import {
	autoFillNotesFromResolved,
	clearAllNotes,
} from '@engine/autoNotes';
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
import { leaderboard } from '@leaderboard/index';
import { matchHistory } from '@matchHistory/index';
import { computeScore, type WinScoreSnapshot } from '@scoring/computeScore';
import { countUserSolves } from '@scoring/countUserSolves';
import {
	buildMatchScoreSnapshot,
	type MatchScoreSnapshot,
} from '@scoring/matchScoreSnapshot';
import { getLeaderboardSaveName } from '@/player/leaderboardSaveName';
import { getPlayerName } from '@/player/playerName';
import { displayElapsedMs, freezeTimer } from '@utils/formatElapsed';
import { create } from 'zustand';
import type {
	AppScreen,
	Cage,
	CellState,
	Coord,
	Difficulty,
	GameModal,
	GameStatus,
	GameVariant,
	ProfileViewTarget,
} from '@/types/game.types';

function emptyCageMap(): number[][] {
	return Array.from({ length: GRID_SIZE }, () =>
		Array(GRID_SIZE).fill(NO_CAGE),
	);
}

function recordFinishedMatch(params: {
	playerName: string | null;
	gameVariant: GameVariant;
	difficulty: Difficulty;
	outcome: 'won' | 'lost';
	cells: CellState[][];
	elapsedMs: number;
	score: MatchScoreSnapshot | null;
}): void {
	matchHistory.append({
		playerName: params.playerName,
		gameVariant: params.gameVariant,
		difficulty: params.difficulty,
		outcome: params.outcome,
		elapsedMs: params.elapsedMs,
		solvedCount: countUserSolves(params.cells),
		score: params.score,
	});
}

type SudokuState = {
	screen: AppScreen;
	isBootstrapped: boolean;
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
	lastWinScore: WinScoreSnapshot | null;
	/** Win on this run is not submitted to the leaderboard (admin testing). */
	leaderboardExcluded: boolean;
	profileTarget: ProfileViewTarget | null;
	leaveForProfileTarget: ProfileViewTarget | null;
	adminPanelOpen: boolean;

	bootstrap: () => void;
	continueSavedGame: () => void;
	discardSaveAndNewGame: () => void;
	startNewGame: (difficulty?: Difficulty, variant?: GameVariant) => void;
	requestNewGame: () => void;
	confirmNewGame: (difficulty: Difficulty, variant: GameVariant) => void;
	requestLeaveHome: () => void;
	confirmLeaveHome: () => void;
	requestOpenProfile: (target: ProfileViewTarget) => void;
	/** Leaderboard name tap — no leave confirm; abandons in-progress game. */
	openProfileFromLeaderboard: (userId: string) => void;
	/** Deep link / route sync — same abandon rules as leaderboard profile. */
	openProfileFromRoute: (target: ProfileViewTarget) => void;
	confirmLeaveForProfile: () => void;
	cancelLeaveForProfile: () => void;
	closeProfile: () => void;
	openAdminPanel: () => void;
	closeAdminPanel: () => void;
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
	adminAutoFillNotes: () => void;
	adminClearAllNotes: () => void;
};

function hasActiveGameBoard(
	state: Pick<SudokuState, 'screen' | 'cells'>,
): boolean {
	return state.screen === 'game' && state.cells.length > 0;
}

function homeIdleState(): Partial<SudokuState> {
	return {
		screen: 'home',
		cells: [],
		solution: [],
		cages: [],
		cageMap: emptyCageMap(),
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
		lastWinScore: null,
		leaderboardExcluded: false,
	};
}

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
		leaderboardExcluded: state.leaderboardExcluded,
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
		leaderboardExcluded: saved.leaderboardExcluded ?? false,
	};
}

export const useSudokuStore = create<SudokuState>((set, get) => ({
	screen: 'home',
	isBootstrapped: false,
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
	lastWinScore: null,
	leaderboardExcluded: false,
	profileTarget: null,
	leaveForProfileTarget: null,
	adminPanelOpen: false,

	bootstrap: () => {
		const saved = gamePersistence.load();
		if (saved && saved.gameStatus === 'playing') {
			set({
				isBootstrapped: true,
				screen: 'game',
				openedModal: 'continue',
				...loadIntoState(saved),
			});
			return;
		}
		set({ isBootstrapped: true, ...homeIdleState() });
	},

	continueSavedGame: () => {
		const saved = gamePersistence.load();
		if (!saved) {
			set(homeIdleState());
			return;
		}
		const awayMs = Math.max(
			0,
			Date.now() - new Date(saved.savedAt).getTime(),
		);
		const baseMs = saved.timerElapsedMs ?? 0;
		set({
			screen: 'game',
			...loadIntoState(saved),
			openedModal: null,
			timerElapsedMs: baseMs + awayMs,
			timerPlayingSince: Date.now(),
		});
	},

	discardSaveAndNewGame: () => {
		gamePersistence.clear();
		set({ ...homeIdleState(), openedModal: 'newGame' });
	},

	startNewGame: (difficulty, variant) => {
		const diff = difficulty ?? get().difficulty;
		const gameVariant = variant ?? get().gameVariant;
		set({
			isGenerating: true,
			difficulty: diff,
			gameVariant,
			openedModal: null,
			lastWinScore: null,
			leaderboardExcluded: false,
		});
		const generated = generateGame(gameVariant, diff);
		set({
			screen: 'game',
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

	requestLeaveHome: () => {
		if (!hasActiveGameBoard(get())) {
			get().confirmLeaveHome();
			return;
		}
		set({ openedModal: 'leaveHome' });
	},

	confirmLeaveHome: () => {
		gamePersistence.clear();
		set({ ...homeIdleState(), profileTarget: null, adminPanelOpen: false });
	},

	requestOpenProfile: (target) => {
		if (hasActiveGameBoard(get())) {
			set({
				openedModal: 'leaveForProfile',
				leaveForProfileTarget: target,
			});
			return;
		}
		set({ profileTarget: target });
	},

	openProfileFromLeaderboard: (userId) => {
		get().openProfileFromRoute({ kind: 'user', userId });
	},

	openProfileFromRoute: (target) => {
		if (hasActiveGameBoard(get())) {
			gamePersistence.clear();
			set({
				...homeIdleState(),
				profileTarget: target,
				adminPanelOpen: false,
			});
			return;
		}
		set({ profileTarget: target, adminPanelOpen: false });
	},

	openAdminPanel: () => {
		if (hasActiveGameBoard(get())) {
			gamePersistence.clear();
			set({ ...homeIdleState(), profileTarget: null, adminPanelOpen: true });
			return;
		}
		set({ profileTarget: null, adminPanelOpen: true });
	},

	closeAdminPanel: () => {
		set({ adminPanelOpen: false });
	},

	confirmLeaveForProfile: () => {
		const target = get().leaveForProfileTarget;
		if (!target) {
			set({ openedModal: null, leaveForProfileTarget: null });
			return;
		}
		gamePersistence.clear();
		set({
			...homeIdleState(),
			openedModal: null,
			leaveForProfileTarget: null,
			profileTarget: target,
		});
	},

	cancelLeaveForProfile: () => {
		set({ openedModal: null, leaveForProfileTarget: null });
	},

	closeProfile: () => {
		const target = get().profileTarget;
		if (target?.kind === 'user') {
			gamePersistence.clear();
			set({ ...homeIdleState(), profileTarget: null, adminPanelOpen: false });
			return;
		}
		set({ profileTarget: null, adminPanelOpen: false });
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
		let lastWinScore: WinScoreSnapshot | null = null;

		const timerUpdate =
			result.won || result.lost
				? freezeTimer(state.timerElapsedMs, state.timerPlayingSince)
				: null;

		if (result.won) {
			gameStatus = 'won';
			openedModal = 'gameWon';
			gamePersistence.clear();
			gameSounds.win();

			const elapsedMs = timerUpdate?.timerElapsedMs ?? 0;
			const solvedCount = countUserSolves(result.cells);
			const breakdown = computeScore(
				solvedCount,
				elapsedMs,
				state.gameVariant,
				state.difficulty,
			);
			const playerName = getLeaderboardSaveName() ?? getPlayerName();
			recordFinishedMatch({
				playerName,
				gameVariant: state.gameVariant,
				difficulty: state.difficulty,
				outcome: 'won',
				cells: result.cells,
				elapsedMs,
				score: buildMatchScoreSnapshot(
					solvedCount,
					elapsedMs,
					state.gameVariant,
					state.difficulty,
				),
			});
			lastWinScore = {
				...breakdown,
				gameVariant: state.gameVariant,
				difficulty: state.difficulty,
				leaderboardSaved: false,
				personalBestImproved: false,
				storedBestScore: null,
				beatPreviousBy: null,
				leaderboardExcluded: state.leaderboardExcluded,
			};
			const saveName = getLeaderboardSaveName();
			if (saveName && !state.leaderboardExcluded) {
				const upsert = leaderboard.upsertPersonalBest({
					playerName: saveName,
					gameVariant: state.gameVariant,
					difficulty: state.difficulty,
					finalScore: breakdown.finalScore,
					baseScore: breakdown.baseScore,
					timeMult: breakdown.timeMult,
					timeFineBonus: breakdown.timeFineBonus,
					solvedCount: breakdown.solvedCount,
					elapsedMs: breakdown.elapsedMs,
				});
				const beatPreviousBy =
					upsert.improved && upsert.previousBest !== null
						? breakdown.finalScore - upsert.previousBest.finalScore
						: null;
				lastWinScore = {
					...lastWinScore,
					leaderboardSaved: true,
					personalBestImproved: upsert.improved,
					storedBestScore: upsert.entry.finalScore,
					beatPreviousBy,
				};
			}
		} else if (result.lost) {
			gameStatus = 'lost';
			openedModal = 'gameOver';
			gamePersistence.clear();
			gameSounds.lose();
			const elapsedMs = timerUpdate?.timerElapsedMs ?? 0;
			recordFinishedMatch({
				playerName: getPlayerName(),
				gameVariant: state.gameVariant,
				difficulty: state.difficulty,
				outcome: 'lost',
				cells: result.cells,
				elapsedMs,
				score: null,
			});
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

		set({
			cells: result.cells,
			livesLeft,
			gameStatus,
			openedModal,
			armedDigit,
			lastWinScore: result.won ? lastWinScore : state.lastWinScore,
			...(timerUpdate ?? {}),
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

	playAgain: () => get().requestNewGame(),

	persist: () => {
		const snapshot = buildSaveSnapshot(get());
		if (snapshot) gamePersistence.save(snapshot);
	},

	adminAutoFillNotes: () => {
		const state = get();
		if (
			state.gameStatus !== 'playing' ||
			state.isGenerating ||
			state.cells.length === 0
		) {
			return;
		}
		set({
			cells: autoFillNotesFromResolved(state.cells),
			leaderboardExcluded: true,
		});
		get().persist();
	},

	adminClearAllNotes: () => {
		const state = get();
		if (
			state.gameStatus !== 'playing' ||
			state.isGenerating ||
			state.cells.length === 0
		) {
			return;
		}
		set({ cells: clearAllNotes(state.cells) });
		get().persist();
	},
}));