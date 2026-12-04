import { GRID_SIZE } from '@engine/constants';
import type { Cage, Coord } from '@/types/game.types';

export const NO_CAGE = -1;

export function buildCageMap(cages: Cage[]): number[][] {
	const map = Array.from({ length: GRID_SIZE }, () =>
		Array(GRID_SIZE).fill(NO_CAGE),
	);
	for (const cage of cages) {
		for (const { row, col } of cage.cells) {
			map[row][col] = cage.id;
		}
	}
	return map;
}

export function getCageById(cages: Cage[], id: number): Cage | undefined {
	return cages.find((c) => c.id === id);
}

export function forEachCageMate(
	cageMap: number[][],
	row: number,
	col: number,
	callback: (r: number, c: number) => void,
): void {
	const cageId = cageMap[row]?.[col] ?? NO_CAGE;
	if (cageId === NO_CAGE) return;
	for (let r = 0; r < GRID_SIZE; r++) {
		for (let c = 0; c < GRID_SIZE; c++) {
			if (cageMap[r][c] === cageId && (r !== row || c !== col)) {
				callback(r, c);
			}
		}
	}
}

export function cageSumLabelCoord(cage: Cage): Coord {
	return cage.cells.reduce((best, cell) => {
		if (cell.row < best.row) return cell;
		if (cell.row === best.row && cell.col < best.col) return cell;
		return best;
	});
}

export function isCageSumLabelCell(
	cages: Cage[],
	cageMap: number[][],
	row: number,
	col: number,
): boolean {
	const cageId = cageMap[row]?.[col] ?? NO_CAGE;
	if (cageId === NO_CAGE) return false;
	const cage = getCageById(cages, cageId);
	if (!cage) return false;
	const label = cageSumLabelCoord(cage);
	return label.row === row && label.col === col;
}

export function isSameCage(
	cageMap: number[][],
	a: Coord,
	b: Coord,
): boolean {
	const idA = cageMap[a.row]?.[a.col] ?? NO_CAGE;
	const idB = cageMap[b.row]?.[b.col] ?? NO_CAGE;
	return idA !== NO_CAGE && idA === idB;
}