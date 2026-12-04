import { Grid } from '@components/Grid';
import { useSudokuStore } from '@stores/useSudokuStore';

export function SudokuBoard() {
	const clearSelection = useSudokuStore((s) => s.clearSelection);
	const isGenerating = useSudokuStore((s) => s.isGenerating);

	return (
		<div
			className="sudoku-board-wrap"
			onPointerDown={(e) => {
				if (e.target === e.currentTarget) clearSelection();
			}}
		>
			{isGenerating ? (
				<p className="sudoku-loading">Building puzzle…</p>
			) : (
				<Grid />
			)}
		</div>
	);
}