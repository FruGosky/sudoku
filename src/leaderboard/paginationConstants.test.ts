import { describe, expect, it } from 'vitest';
import {
	leaderboardTableMaxHeight,
	leaderboardVisibleRowCount,
	LEADERBOARD_ROW_HEIGHT_PX,
	LEADERBOARD_TABLE_HEADER_PX,
} from '@leaderboard/paginationConstants';

describe('paginationConstants', () => {
	it('picks fewer visible rows on short viewports', () => {
		expect(leaderboardVisibleRowCount(500)).toBe(5);
		expect(leaderboardVisibleRowCount(700)).toBe(8);
		expect(leaderboardVisibleRowCount(1200)).toBe(10);
	});

	it('sizes table max height from visible rows', () => {
		const rows = 5;
		expect(leaderboardTableMaxHeight(rows)).toBe(
			LEADERBOARD_TABLE_HEADER_PX + rows * LEADERBOARD_ROW_HEIGHT_PX,
		);
	});
});