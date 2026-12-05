import { isDigitComplete } from '@engine/completedDigits';
import { digitFromKeyboardEvent } from '@engine/inputDigits';
import type { CellState, Coord, GameStatus } from '@/types/game.types';

export type KeyboardGameplayActions = {
	applyDigit: (digit: number) => void;
	toggleNoteMode: () => void;
	moveSelection: (deltaRow: number, deltaCol: number) => void;
	clearSelection: () => void;
};

export function isTypingTarget(target: EventTarget | null): boolean {
	if (!(target instanceof HTMLElement)) return false;
	const tag = target.tagName;
	return (
		tag === 'INPUT' ||
		tag === 'TEXTAREA' ||
		tag === 'SELECT' ||
		target.isContentEditable
	);
}

export function handleGameplayKeyDown(
	event: KeyboardEvent,
	gameStatus: GameStatus,
	cells: CellState[][],
	selectedCell: Coord | null,
	actions: KeyboardGameplayActions,
): void {
	if (isTypingTarget(event.target)) return;

	const key = event.key.toLowerCase();

	if (gameStatus === 'lost') {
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
			actions.moveSelection(dr, dc);
		} else if (event.key === 'Escape') {
			actions.clearSelection();
		}
		return;
	}

	if (gameStatus !== 'playing') return;

	if (key === 'n' || key === 'tab') {
		event.preventDefault();
		actions.toggleNoteMode();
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
		actions.moveSelection(dr, dc);
		return;
	}

	if (event.key === 'Escape') {
		actions.clearSelection();
		return;
	}

	const digit = digitFromKeyboardEvent(event);
	if (digit !== null) {
		event.preventDefault();
		const cell = selectedCell
			? cells[selectedCell.row]?.[selectedCell.col]
			: null;
		if (cell?.isWrong || !isDigitComplete(cells, digit)) {
			actions.applyDigit(digit);
		}
	}
}