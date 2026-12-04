import { NoteCell } from '@components/NoteCell';
import { BOX_SIZE } from '@engine/constants';
import { getCellHighlight } from '@engine/highlight';
import { getInvalidNotesForCell } from '@engine/notes';
import { useHighlightDigit } from '@hooks/useHighlightDigit';
import { useSudokuStore } from '@stores/useSudokuStore';
import { cn } from '@utils/cn';

type Props = {
	row: number;
	col: number;
};

export function Cell({ row, col }: Props) {
	const cell = useSudokuStore((s) => s.cells[row]?.[col]);
	const cells = useSudokuStore((s) => s.cells);
	const selectedCell = useSudokuStore((s) => s.selectedCell);
	const armedDigit = useSudokuStore((s) => s.armedDigit);
	const handleCellClick = useSudokuStore((s) => s.handleCellClick);
	const highlightDigit = useHighlightDigit();

	if (!cell) return null;

	const invalidNotes = getInvalidNotesForCell(cells, row, col);
	const { region, digit } = getCellHighlight(
		cells,
		{ row, col },
		selectedCell,
		armedDigit,
	);

	const showValue =
		cell.isLocked || cell.isWrong ? (cell.value ?? null) : null;
	const showNotes = !showValue && cell.notes.length > 0;

	const thickRight = col === 2 || col === 5;
	const thickBottom = row === 2 || row === 5;
	const thickLeft = col === 0 || col % BOX_SIZE === 0;

	return (
		<button
			type="button"
			className={cn(
				'sudoku-cell',
				cell.isWrong && 'sudoku-cell--wrong',
				region === 'selected' && 'sudoku-cell--selected',
				region === 'peer' && 'sudoku-cell--peer',
				digit === 'sameDigit' && 'sudoku-cell--same-digit',
				thickRight && 'sudoku-cell--thick-right',
				thickBottom && 'sudoku-cell--thick-bottom',
				thickLeft && 'sudoku-cell--thick-left',
			)}
			onClick={(event) => {
				handleCellClick({ row, col });
				event.currentTarget.blur();
			}}
			aria-label={`Row ${row + 1} column ${col + 1}`}
			aria-selected={region === 'selected'}
		>
			{showValue !== null && (
				<span
					className={cn(
						'sudoku-cell__value',
						digit === 'sameDigit' && 'sudoku-cell__value--match',
					)}
				>
					{showValue}
				</span>
			)}
			{showNotes && (
				<div className="sudoku-cell__notes" aria-hidden>
					{Array.from({ length: 9 }, (_, i) => {
						const noteDigit = i + 1;
						const has = cell.notes.includes(noteDigit);
						return (
							<NoteCell
								key={noteDigit}
								digit={has ? noteDigit : 0}
								isInvalid={has && invalidNotes.has(noteDigit)}
								highlight={
									has &&
									highlightDigit !== null &&
									highlightDigit === noteDigit
								}
							/>
						);
					})}
				</div>
			)}
		</button>
	);
}