const STORAGE_PREFIX = 'sudoku.dailyScored.';

export function hasLocalDailyScored(dailyId: string): boolean {
	try {
		return localStorage.getItem(`${STORAGE_PREFIX}${dailyId}`) === '1';
	} catch {
		return false;
	}
}

export function markLocalDailyScored(dailyId: string): void {
	try {
		localStorage.setItem(`${STORAGE_PREFIX}${dailyId}`, '1');
	} catch {
		/* ignore */
	}
}

export function isDailyScoreEligible(dailyId: string): boolean {
	return !hasLocalDailyScored(dailyId);
}