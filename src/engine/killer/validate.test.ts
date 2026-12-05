import { describe, expect, it } from 'vitest';
import {
	cageSumsMatchGrid,
	cagesPartitionGrid,
	everyCellHasCage,
} from '@engine/killer/validate';
import { buildCageMap, NO_CAGE } from '@engine/killer/cageMap';
import { GRID_SIZE } from '@engine/constants';
import { KNOWN_SOLUTION } from '@/test/fixtures';
import type { Cage } from '@/types/game.types';

describe('killer validate', () => {
	const cage: Cage = {
		id: 0,
		sum: KNOWN_SOLUTION[0][0] + KNOWN_SOLUTION[0][1],
		cells: [
			{ row: 0, col: 0 },
			{ row: 0, col: 1 },
		],
	};

	it('detects sum mismatches and invalid partitions', () => {
		expect(cageSumsMatchGrid([cage], KNOWN_SOLUTION)).toBe(true);
		const badSum = { ...cage, sum: cage.sum + 1 };
		expect(cageSumsMatchGrid([badSum], KNOWN_SOLUTION)).toBe(false);

		const cageMap = buildCageMap([cage]);
		expect(cagesPartitionGrid(cageMap, [cage])).toBe(false);

		const fullMap = Array.from({ length: GRID_SIZE }, (_, row) =>
			Array.from({ length: GRID_SIZE }, (_, col) =>
				row === 0 && col <= 1 ? 0 : NO_CAGE,
			),
		);
		expect(everyCellHasCage(fullMap)).toBe(false);
	});
});