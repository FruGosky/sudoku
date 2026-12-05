import { act, render } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { ShortcutsProvider } from '@providers/ShortcutsProvider';
import { seedPlayingClassic, KNOWN_SOLUTION } from '@/test/fixtures';
import { useSudokuStore } from '@stores/useSudokuStore';

function pressKey(init: KeyboardEventInit) {
	act(() => {
		window.dispatchEvent(
			new KeyboardEvent('keydown', { bubbles: true, ...init }),
		);
	});
}

describe('ShortcutsProvider', () => {
	beforeEach(() => {
		seedPlayingClassic();
	});

	it('places with keyboard 1–9', () => {
		render(<ShortcutsProvider>{null}</ShortcutsProvider>);
		useSudokuStore.getState().setSelectedCell({ row: 0, col: 2 });
		const digit = KNOWN_SOLUTION[0][2];
		pressKey({ key: String(digit) });
		expect(useSudokuStore.getState().cells[0][2].isLocked).toBe(true);
	});

	it('places with numpad keys', () => {
		render(<ShortcutsProvider>{null}</ShortcutsProvider>);
		useSudokuStore.getState().setSelectedCell({ row: 0, col: 2 });
		const digit = KNOWN_SOLUTION[0][2];
		pressKey({ key: String(digit), code: `Numpad${digit}` });
		expect(useSudokuStore.getState().cells[0][2].isLocked).toBe(true);
	});

	it('arms digit when nothing selected', () => {
		render(<ShortcutsProvider>{null}</ShortcutsProvider>);
		pressKey({ key: '4' });
		expect(useSudokuStore.getState().armedDigit).toBe(4);
	});

	it('clears armed digit on Escape', () => {
		render(<ShortcutsProvider>{null}</ShortcutsProvider>);
		pressKey({ key: '4' });
		expect(useSudokuStore.getState().armedDigit).toBe(4);
		pressKey({ key: 'Escape' });
		expect(useSudokuStore.getState().armedDigit).toBeNull();
	});
});