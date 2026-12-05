/** Approximate table body row height for sizing the scroll viewport. */
export const LEADERBOARD_ROW_HEIGHT_PX = 44;

export const LEADERBOARD_TABLE_HEADER_PX = 42;

/** Rows requested per Supabase `range` (and local “load more” step). */
export const LEADERBOARD_FETCH_CHUNK = 25;

export function leaderboardVisibleRowCount(viewportHeight: number): number {
	if (viewportHeight < 640) return 5;
	if (viewportHeight < 900) return 8;
	return 10;
}

export function leaderboardTableMaxHeight(visibleRows: number): number {
	return (
		LEADERBOARD_TABLE_HEADER_PX + visibleRows * LEADERBOARD_ROW_HEIGHT_PX
	);
}