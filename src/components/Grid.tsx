import { Row } from '@components/Row';
import { GRID_SIZE } from '@engine/constants';
import { useSudokuStore } from '@stores/useSudokuStore';

export function Grid() {
	const isGenerating = useSudokuStore((s) => s.isGenerating);

	return (
		<div
			className="sudoku-grid"
			role="grid"
			aria-busy={isGenerating}
			aria-label="Sudoku board"
		>
			{Array.from({ length: GRID_SIZE }, (_, row) => (
				<Row key={row} row={row} />
			))}
		</div>
	);
}