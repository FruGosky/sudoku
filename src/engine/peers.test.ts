import { describe, expect, it } from 'vitest';
import { boxIndex, forEachPeer, isPeer, isSameBox } from '@engine/peers';

describe('peers', () => {
	it('identifies same box and peer relationships', () => {
		expect(isSameBox({ row: 0, col: 0 }, { row: 2, col: 2 })).toBe(true);
		expect(isSameBox({ row: 0, col: 0 }, { row: 0, col: 3 })).toBe(false);
		expect(isPeer({ row: 0, col: 0 }, { row: 0, col: 5 })).toBe(true);
		expect(isPeer({ row: 0, col: 0 }, { row: 5, col: 5 })).toBe(false);
		expect(boxIndex(4, 5)).toBe(4);
	});

	it('forEachPeer visits row, column, and box except self', () => {
		const peers: string[] = [];
		forEachPeer(4, 4, (r, c) => peers.push(`${r},${c}`));
		expect(new Set(peers).size).toBe(20);
		expect(peers).not.toContain('4,4');
		expect(peers).toContain('4,0');
		expect(peers).toContain('0,4');
		expect(peers).toContain('3,3');
	});
});