import { NoteCell } from '@components/NoteCell';
import { getCellHighlight } from '@engine/highlight';
import { isCageSumLabelCell } from '@engine/killer/cageMap';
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
	const cages = useSudokuStore((s) => s.cages);
	const cageMap = useSudokuStore((s) => s.cageMap);
	const gameVariant = useSudokuStore((s) => s.gameVariant);
	const selectedCell = useSudokuStore((s) => s.selectedCell);
	const armedDigit = useSudokuStore((s) => s.armedDigit);
	const handleCellClick = useSudokuStore((s) => s.handleCellClick);
	const applyDigitAt = useSudokuStore((s) => s.applyDigitAt);
	const highlightDigit = useHighlightDigit();
	if (!cell) return null;

	const killer = gameVariant === 'killer';

	const invalidNotes = getInvalidNotesForCell(
		cells,
		row,
		col,
		killer ? cageMap : undefined,
	);
	const { region, digit } = getCellHighlight(
		cells,
		{ row, col },
		selectedCell,
		armedDigit,
		killer ? cageMap : undefined,
	);

	const showValue =
		cell.isLocked || cell.isWrong ? (cell.value ?? null) : null;
	const showNotes = !showValue && cell.notes.length > 0;
	const cageLabelCell =
		killer && isCageSumLabelCell(cages, cageMap, row, col);

	const thickRight = col === 2 || col === 5;
	const thickBottom = row === 2 || row === 5;

	return (
		<button
			type="button"
			data-cell-row={row}
			data-cell-col={col}
			className={cn(
				'sudoku-cell',
				cell.isWrong && 'sudoku-cell--wrong',
				region === 'selected' && 'sudoku-cell--selected',
				region === 'peer' && 'sudoku-cell--peer',
				digit === 'sameDigit' && 'sudoku-cell--same-digit',
				thickRight && 'sudoku-cell--thick-right',
				thickBottom && 'sudoku-cell--thick-bottom',
				cageLabelCell && 'sudoku-cell--cage-label',
			)}
			onMouseDown={(event) => {
				if (event.button === 2) event.preventDefault();
			}}
			onClick={(event) => {
				handleCellClick({ row, col });
				event.currentTarget.blur();
			}}
			onContextMenuCapture={(event) => {
				event.preventDefault();
				event.stopPropagation();
				const digit = highlightDigit;
				if (digit === null) return;
				applyDigitAt({ row, col }, digit, { asNote: true });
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