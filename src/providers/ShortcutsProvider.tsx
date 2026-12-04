import { gameSounds } from '@audio/gameSounds';
import { isDigitComplete } from '@engine/completedDigits';
import { useSudokuStore } from '@stores/useSudokuStore';
import { useEffect } from 'react';

function isTypingTarget(target: EventTarget | null): boolean {
	if (!(target instanceof HTMLElement)) return false;
	const tag = target.tagName;
	return (
		tag === 'INPUT' ||
		tag === 'TEXTAREA' ||
		tag === 'SELECT' ||
		target.isContentEditable
	);
}

export function ShortcutsProvider({ children }: { children: React.ReactNode }) {
	const applyDigit = useSudokuStore((s) => s.applyDigit);
	const toggleNoteMode = useSudokuStore((s) => s.toggleNoteMode);
	const moveSelection = useSudokuStore((s) => s.moveSelection);
	const clearSelection = useSudokuStore((s) => s.clearSelection);
	const gameStatus = useSudokuStore((s) => s.gameStatus);
	const cells = useSudokuStore((s) => s.cells);
	const selectedCell = useSudokuStore((s) => s.selectedCell);

	useEffect(() => {
		const onKeyDown = (event: KeyboardEvent) => {
			if (isTypingTarget(event.target)) return;
			if (gameStatus !== 'playing') return;

			gameSounds.warmUp();

			const key = event.key.toLowerCase();

			if (key === 'n' || key === 'tab') {
				event.preventDefault();
				toggleNoteMode();
				return;
			}

			if (
				event.key === 'ArrowUp' ||
				event.key === 'ArrowDown' ||
				event.key === 'ArrowLeft' ||
				event.key === 'ArrowRight'
			) {
				event.preventDefault();
				const map: Record<string, [number, number]> = {
					ArrowUp: [-1, 0],
					ArrowDown: [1, 0],
					ArrowLeft: [0, -1],
					ArrowRight: [0, 1],
				};
				const [dr, dc] = map[event.key];
				moveSelection(dr, dc);
				return;
			}

			if (event.key === 'Escape') {
				clearSelection();
				return;
			}

			const digit = Number.parseInt(event.key, 10);
			if (digit >= 1 && digit <= 9) {
				event.preventDefault();
				const cell = selectedCell
					? cells[selectedCell.row]?.[selectedCell.col]
					: null;
				if (cell?.isWrong || !isDigitComplete(cells, digit)) {
					applyDigit(digit);
				}
			}
		};

		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, [
		applyDigit,
		toggleNoteMode,
		moveSelection,
		clearSelection,
		gameStatus,
		cells,
		selectedCell,
	]);

	return children;
}