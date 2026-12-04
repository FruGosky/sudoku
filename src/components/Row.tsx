import { Cell } from '@components/Cell';
import { GRID_SIZE } from '@engine/constants';

type Props = {
	row: number;
};

export function Row({ row }: Props) {
	return (
		<div className="sudoku-row" role="row">
			{Array.from({ length: GRID_SIZE }, (_, col) => (
				<Cell key={col} row={row} col={col} />
			))}
		</div>
	);
}