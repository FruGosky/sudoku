import { BOX_SIZE, GRID_SIZE } from '@engine/constants';
import type { Coord } from '@/types/game.types';

export function boxIndex(row: number, col: number): number {
	return Math.floor(row / BOX_SIZE) * BOX_SIZE + Math.floor(col / BOX_SIZE);
}

export function isSameBox(a: Coord, b: Coord): boolean {
	return boxIndex(a.row, a.col) === boxIndex(b.row, b.col);
}

export function isPeer(a: Coord, b: Coord): boolean {
	if (a.row === b.row && a.col === b.col) return false;
	return (
		a.row === b.row || a.col === b.col || isSameBox(a, b)
	);
}

export function forEachPeer(
	row: number,
	col: number,
	callback: (r: number, c: number) => void,
): void {
	for (let c = 0; c < GRID_SIZE; c++) {
		if (c !== col) callback(row, c);
	}
	for (let r = 0; r < GRID_SIZE; r++) {
		if (r !== row) callback(r, col);
	}
	const boxRow = Math.floor(row / BOX_SIZE) * BOX_SIZE;
	const boxCol = Math.floor(col / BOX_SIZE) * BOX_SIZE;
	for (let r = boxRow; r < boxRow + BOX_SIZE; r++) {
		for (let c = boxCol; c < boxCol + BOX_SIZE; c++) {
			if (r !== row || c !== col) callback(r, c);
		}
	}
}