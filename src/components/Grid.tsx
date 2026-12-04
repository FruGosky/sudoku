import { KillerCageOverlay } from '@components/KillerCageOverlay';
import { Row } from '@components/Row';
import { GRID_SIZE } from '@engine/constants';
import { useSudokuStore } from '@stores/useSudokuStore';

export function Grid() {
	const isGenerating = useSudokuStore((s) => s.isGenerating);
	const gameVariant = useSudokuStore((s) => s.gameVariant);
	const killer = gameVariant === 'killer';

	return (
		<div
			className={
				killer ? 'sudoku-grid sudoku-grid--killer' : 'sudoku-grid'
			}
			role="grid"
			aria-busy={isGenerating}
			aria-label="Sudoku board"
			onContextMenu={(event) => event.preventDefault()}
		>
			<div className="sudoku-grid__surface">
				{Array.from({ length: GRID_SIZE }, (_, row) => (
					<Row key={row} row={row} />
				))}
				{killer && <KillerCageOverlay />}
			</div>
		</div>
	);
}