import { gameSounds } from '@audio/gameSounds';
import { handleGameplayKeyDown } from '@engine/keyboardGameplay';
import { useSudokuStore } from '@stores/useSudokuStore';
import { useEffect } from 'react';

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
			gameSounds.warmUp();
			handleGameplayKeyDown(
				event,
				gameStatus,
				cells,
				selectedCell,
				{
					applyDigit,
					toggleNoteMode,
					moveSelection,
					clearSelection,
				},
			);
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