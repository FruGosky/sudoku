import { beforeEach, describe, expect, it } from 'vitest';
import {
	KNOWN_SOLUTION,
	puzzleFromSolution,
	seedPlayingClassic,
} from '@/test/fixtures';
import { cellsFromPuzzle } from '@engine/grid';
import { useSudokuStore } from '@stores/useSudokuStore';

describe('useSudokuStore', () => {
	beforeEach(() => {
		seedPlayingClassic();
	});

	it('arms digit for speed mode and stamps on cell click', () => {
		const store = useSudokuStore.getState();
		store.applyDigit(4);
		expect(useSudokuStore.getState().armedDigit).toBe(4);
		expect(useSudokuStore.getState().selectedCell).toBeNull();

		store.handleCellClick({ row: 0, col: 2 });
		const cell = useSudokuStore.getState().cells[0][2];
		if (KNOWN_SOLUTION[0][2] === 4) {
			expect(cell.isLocked).toBe(true);
		} else {
			expect(cell.isWrong).toBe(true);
		}
	});

	it('selects cell and highlights its value on pad', () => {
		useSudokuStore.getState().setSelectedCell({ row: 0, col: 0 });
		expect(useSudokuStore.getState().selectedCell).toEqual({ row: 0, col: 0 });
		expect(useSudokuStore.getState().armedDigit).toBeNull();
	});

	it('places via applyDigitAt when cell selected', () => {
		const digit = KNOWN_SOLUTION[0][2];
		useSudokuStore.getState().setSelectedCell({ row: 0, col: 2 });
		useSudokuStore.getState().applyDigit(digit);
		expect(useSudokuStore.getState().cells[0][2].isLocked).toBe(true);
	});

	it('toggles note with asNote option regardless of note mode', () => {
		useSudokuStore.getState().applyDigitAt({ row: 0, col: 2 }, 4, { asNote: true });
		expect(useSudokuStore.getState().cells[0][2].notes).toContain(4);
	});

	it('deducts life on wrong placement and clears wrong without extra life', () => {
		const cells = cellsFromPuzzle(
			puzzleFromSolution(KNOWN_SOLUTION, [
				{ row: 0, col: 2 },
				{ row: 3, col: 0 },
			]),
		);
		useSudokuStore.setState({ cells, livesLeft: 3, gameStatus: 'playing' });
		const wrong = 8;
		useSudokuStore.getState().applyDigitAt({ row: 0, col: 2 }, wrong);
		expect(useSudokuStore.getState().livesLeft).toBe(2);
		expect(useSudokuStore.getState().cells[0][2].isWrong).toBe(true);

		useSudokuStore.getState().applyDigitAt({ row: 0, col: 2 }, 1);
		expect(useSudokuStore.getState().livesLeft).toBe(2);
		expect(useSudokuStore.getState().cells[0][2].isWrong).toBe(false);
	});

	it('refuses to arm a digit that is already complete', () => {
		useSudokuStore.getState().toggleArmedDigit(5);
		expect(useSudokuStore.getState().armedDigit).toBeNull();
	});

	it('wins on last correct cell and freezes timer', () => {
		useSudokuStore.setState({
			timerElapsedMs: 1000,
			timerPlayingSince: 5000,
		});
		const digit = KNOWN_SOLUTION[0][2];
		useSudokuStore.getState().applyDigitAt({ row: 0, col: 2 }, digit);
		const state = useSudokuStore.getState();
		expect(state.gameStatus).toBe('won');
		expect(state.openedModal).toBe('gameWon');
		expect(state.timerPlayingSince).toBeNull();
		expect(state.timerElapsedMs).toBeGreaterThanOrEqual(1000);
	});

	it('opens new game picker after loss instead of skipping straight to generate', () => {
		useSudokuStore.setState({ gameStatus: 'lost', openedModal: null });
		useSudokuStore.getState().requestNewGame();
		expect(useSudokuStore.getState().openedModal).toBe('newGame');
		expect(useSudokuStore.getState().gameStatus).toBe('lost');
	});

	it('play again opens new game picker after win or loss', () => {
		useSudokuStore.setState({ gameStatus: 'won', openedModal: 'gameWon' });
		useSudokuStore.getState().playAgain();
		expect(useSudokuStore.getState().openedModal).toBe('newGame');
		expect(useSudokuStore.getState().gameStatus).toBe('won');

		useSudokuStore.setState({ gameStatus: 'lost', openedModal: 'gameOver' });
		useSudokuStore.getState().playAgain();
		expect(useSudokuStore.getState().openedModal).toBe('newGame');
		expect(useSudokuStore.getState().gameStatus).toBe('lost');
	});

	it('closes game over modal for board preview while staying lost', () => {
		useSudokuStore.setState({
			gameStatus: 'lost',
			openedModal: 'gameOver',
			selectedCell: { row: 1, col: 1 },
			armedDigit: 4,
		});
		useSudokuStore.getState().previewLostBoard();
		const state = useSudokuStore.getState();
		expect(state.openedModal).toBeNull();
		expect(state.gameStatus).toBe('lost');
		expect(state.selectedCell).toBeNull();
		expect(state.armedDigit).toBeNull();
	});

	it('allows selecting cells after loss for read-only preview', () => {
		useSudokuStore.setState({ gameStatus: 'lost' });
		useSudokuStore.getState().handleCellClick({ row: 0, col: 2 });
		expect(useSudokuStore.getState().selectedCell).toEqual({ row: 0, col: 2 });
		const before = useSudokuStore.getState().cells[0][2];
		useSudokuStore.getState().applyDigitAt({ row: 0, col: 2 }, 4);
		expect(useSudokuStore.getState().cells[0][2]).toEqual(before);
	});

	it('declares game over after three mistakes', () => {
		const cells = cellsFromPuzzle(
			puzzleFromSolution(KNOWN_SOLUTION, [
				{ row: 0, col: 2 },
				{ row: 3, col: 0 },
				{ row: 4, col: 4 },
			]),
		);
		useSudokuStore.setState({ cells, livesLeft: 3, gameStatus: 'playing' });
		useSudokuStore.getState().applyDigitAt({ row: 0, col: 2 }, 8);
		useSudokuStore.getState().applyDigitAt({ row: 3, col: 0 }, 4);
		useSudokuStore.getState().applyDigitAt({ row: 4, col: 4 }, 4);
		const state = useSudokuStore.getState();
		expect(state.livesLeft).toBe(0);
		expect(state.gameStatus).toBe('lost');
		expect(state.openedModal).toBe('gameOver');
	});

	it('ignores edits on givens and when not playing', () => {
		useSudokuStore.getState().applyDigitAt({ row: 0, col: 0 }, 9);
		expect(useSudokuStore.getState().cells[0][0].value).toBe(5);
		useSudokuStore.setState({ gameStatus: 'won' });
		useSudokuStore.getState().applyDigitAt({ row: 0, col: 2 }, 4);
		expect(useSudokuStore.getState().cells[0][2].isLocked).toBe(false);
	});

	it('wraps selection and disarms speed mode on move', () => {
		useSudokuStore.getState().toggleArmedDigit(4);
		useSudokuStore.getState().setSelectedCell({ row: 0, col: 8 });
		useSudokuStore.getState().moveSelection(0, 1);
		expect(useSudokuStore.getState().selectedCell).toEqual({ row: 0, col: 0 });
		expect(useSudokuStore.getState().armedDigit).toBeNull();
	});

	it('disarms on second pad press of same digit', () => {
		useSudokuStore.getState().toggleArmedDigit(4);
		useSudokuStore.getState().toggleArmedDigit(4);
		expect(useSudokuStore.getState().armedDigit).toBeNull();
	});

	it('prompts before opening profile from an active game', () => {
		seedPlayingClassic();
		useSudokuStore.getState().requestOpenProfile({ kind: 'self' });
		expect(useSudokuStore.getState().openedModal).toBe('leaveForProfile');
		expect(useSudokuStore.getState().profileTarget).toBeNull();
	});

	it('opens profile without prompt when not in a game', () => {
		useSudokuStore.setState({ screen: 'home', cells: [] });
		useSudokuStore.getState().requestOpenProfile({ kind: 'self' });
		expect(useSudokuStore.getState().openedModal).toBeNull();
		expect(useSudokuStore.getState().profileTarget).toEqual({ kind: 'self' });
	});

	it('clears admin view when opening profile from account menu', () => {
		useSudokuStore.setState({
			screen: 'home',
			cells: [],
			adminView: 'users',
		});
		useSudokuStore.getState().requestOpenProfile({ kind: 'self' });
		const state = useSudokuStore.getState();
		expect(state.adminView).toBeNull();
		expect(state.profileTarget).toEqual({ kind: 'self' });
	});

	it('abandons game and opens profile when confirmed', () => {
		seedPlayingClassic();
		const target = { kind: 'user' as const, userId: 'abc' };
		useSudokuStore.getState().requestOpenProfile(target);
		useSudokuStore.getState().confirmLeaveForProfile();
		const state = useSudokuStore.getState();
		expect(state.screen).toBe('home');
		expect(state.cells).toHaveLength(0);
		expect(state.openedModal).toBeNull();
		expect(state.profileTarget).toEqual(target);
	});

	it('opens another user profile from leaderboard without confirm', () => {
		seedPlayingClassic();
		useSudokuStore.getState().openProfileFromLeaderboard('abc');
		const state = useSudokuStore.getState();
		expect(state.openedModal).toBeNull();
		expect(state.screen).toBe('home');
		expect(state.profileTarget).toEqual({ kind: 'user', userId: 'abc' });
		expect(state.profileReturnScreen).toBe('leaderboard');
	});

	it('closing another user profile returns to home', () => {
		useSudokuStore.setState({
			profileTarget: { kind: 'user', userId: 'x' },
			profileReturnScreen: null,
		});
		useSudokuStore.getState().closeProfile();
		expect(useSudokuStore.getState().screen).toBe('home');
		expect(useSudokuStore.getState().profileTarget).toBeNull();
	});

	it('closing another user profile returns to leaderboard when opened from there', () => {
		useSudokuStore.setState({
			profileTarget: { kind: 'user', userId: 'x' },
			profileReturnScreen: 'leaderboard',
		});
		useSudokuStore.getState().closeProfile();
		expect(useSudokuStore.getState().screen).toBe('leaderboard');
		expect(useSudokuStore.getState().profileTarget).toBeNull();
	});

	it('cancelling leave-for-profile keeps the game', () => {
		seedPlayingClassic();
		const cellsBefore = useSudokuStore.getState().cells;
		useSudokuStore.getState().requestOpenProfile({ kind: 'self' });
		useSudokuStore.getState().cancelLeaveForProfile();
		expect(useSudokuStore.getState().openedModal).toBeNull();
		expect(useSudokuStore.getState().cells).toBe(cellsBefore);
		expect(useSudokuStore.getState().profileTarget).toBeNull();
	});
});