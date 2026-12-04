import { useSudokuStore } from '@stores/useSudokuStore';

export function useHighlightDigit(): number | null {
	const armedDigit = useSudokuStore((s) => s.armedDigit);
	const selectedCell = useSudokuStore((s) => s.selectedCell);
	const cells = useSudokuStore((s) => s.cells);

	if (armedDigit !== null) return armedDigit;
	if (!selectedCell) return null;

	const cell = cells[selectedCell.row]?.[selectedCell.col];
	if (!cell) return null;
	if (cell.isLocked && cell.value) return cell.value;
	if (cell.isWrong && cell.value) return cell.value;
	return null;
}