import { describe, expect, it } from 'vitest';
import {
	buildCageMap,
	cageSumLabelCoord,
	isCageSumLabelCell,
	isSameCage,
	NO_CAGE,
} from '@engine/killer/cageMap';
import type { Cage } from '@/types/game.types';

describe('cageMap', () => {
	const cages: Cage[] = [
		{
			id: 0,
			sum: 10,
			cells: [
				{ row: 0, col: 0 },
				{ row: 0, col: 1 },
			],
		},
		{
			id: 1,
			sum: 7,
			cells: [
				{ row: 8, col: 8 },
				{ row: 8, col: 7 },
			],
		},
	];

	const cageMap = buildCageMap(cages);

	it('maps cage ids and detects same cage', () => {
		expect(cageMap[0][0]).toBe(0);
		expect(cageMap[8][8]).toBe(1);
		expect(cageMap[4][4]).toBe(NO_CAGE);
		expect(
			isSameCage(cageMap, { row: 0, col: 0 }, { row: 0, col: 1 }),
		).toBe(true);
		expect(
			isSameCage(cageMap, { row: 0, col: 0 }, { row: 8, col: 8 }),
		).toBe(false);
	});

	it('places sum label on top-left cell of cage', () => {
		const label = cageSumLabelCoord(cages[1]);
		expect(label).toEqual({ row: 8, col: 7 });
		expect(isCageSumLabelCell(cages, cageMap, 8, 7)).toBe(true);
		expect(isCageSumLabelCell(cages, cageMap, 8, 8)).toBe(false);
	});
});