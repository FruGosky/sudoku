import { describe, expect, it, vi } from 'vitest';
import { handleGameplayKeyDown } from '@engine/keyboardGameplay';
import { cellsFromPuzzle } from '@engine/grid';
import { KNOWN_SOLUTION, puzzleFromSolution } from '@/test/fixtures';

describe('handleGameplayKeyDown', () => {
	const cells = cellsFromPuzzle(
		puzzleFromSolution(KNOWN_SOLUTION, [
			{ row: 0, col: 2 },
			{ row: 3, col: 0 },
		]),
	);

	function actions() {
		return {
			applyDigit: vi.fn(),
			toggleNoteMode: vi.fn(),
			moveSelection: vi.fn(),
			clearSelection: vi.fn(),
		};
	}

	it('toggles note mode on N and Tab', () => {
		const a = actions();
		handleGameplayKeyDown(
			new KeyboardEvent('keydown', { key: 'n' }),
			'playing',
			cells,
			null,
			a,
		);
		expect(a.toggleNoteMode).toHaveBeenCalledOnce();
		a.toggleNoteMode.mockClear();
		handleGameplayKeyDown(
			new KeyboardEvent('keydown', { key: 'Tab' }),
			'playing',
			cells,
			null,
			a,
		);
		expect(a.toggleNoteMode).toHaveBeenCalledOnce();
	});

	it('arms or applies digits from main keyboard and numpad', () => {
		const a = actions();
		handleGameplayKeyDown(
			new KeyboardEvent('keydown', { key: '4' }),
			'playing',
			cells,
			null,
			a,
		);
		expect(a.applyDigit).toHaveBeenCalledWith(4);
		a.applyDigit.mockClear();
		handleGameplayKeyDown(
			new KeyboardEvent('keydown', { key: '8', code: 'Numpad8' }),
			'playing',
			cells,
			{ row: 0, col: 2 },
			a,
		);
		expect(a.applyDigit).toHaveBeenCalledWith(8);
	});

	it('moves selection on arrows and clears on Escape', () => {
		const a = actions();
		handleGameplayKeyDown(
			new KeyboardEvent('keydown', { key: 'ArrowRight' }),
			'playing',
			cells,
			{ row: 1, col: 1 },
			a,
		);
		expect(a.moveSelection).toHaveBeenCalledWith(0, 1);
		handleGameplayKeyDown(
			new KeyboardEvent('keydown', { key: 'Escape' }),
			'playing',
			cells,
			{ row: 1, col: 1 },
			a,
		);
		expect(a.clearSelection).toHaveBeenCalledOnce();
	});

	it('still routes digit keys when selected cell is wrong (clear flow)', () => {
		const cells = cellsFromPuzzle(
			puzzleFromSolution(KNOWN_SOLUTION, [{ row: 0, col: 2 }]),
		);
		cells[0][2].value = 1;
		cells[0][2].isWrong = true;
		const a = actions();
		handleGameplayKeyDown(
			new KeyboardEvent('keydown', { key: '5' }),
			'playing',
			cells,
			{ row: 0, col: 2 },
			a,
		);
		expect(a.applyDigit).toHaveBeenCalledWith(5);
	});

	it('ignores keys when typing in form fields', () => {
		const a = actions();
		const input = document.createElement('input');
		const event = new KeyboardEvent('keydown', { key: '4' });
		Object.defineProperty(event, 'target', { value: input });
		handleGameplayKeyDown(event, 'playing', cells, null, a);
		expect(a.applyDigit).not.toHaveBeenCalled();
	});

	it('ignores input when game is not playing', () => {
		const a = actions();
		handleGameplayKeyDown(
			new KeyboardEvent('keydown', { key: '5' }),
			'won',
			cells,
			null,
			a,
		);
		expect(a.applyDigit).not.toHaveBeenCalled();
	});

	it('allows arrow navigation when lost for board preview', () => {
		const a = actions();
		handleGameplayKeyDown(
			new KeyboardEvent('keydown', { key: 'ArrowRight' }),
			'lost',
			cells,
			{ row: 0, col: 0 },
			a,
		);
		expect(a.moveSelection).toHaveBeenCalledWith(0, 1);
		expect(a.applyDigit).not.toHaveBeenCalled();
	});
});