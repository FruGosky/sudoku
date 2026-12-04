/** Format milliseconds as M:SS or H:MM:SS. */
export function formatElapsed(ms: number): string {
	const totalSec = Math.max(0, Math.floor(ms / 1000));
	const h = Math.floor(totalSec / 3600);
	const m = Math.floor((totalSec % 3600) / 60);
	const s = totalSec % 60;
	if (h > 0) {
		return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
	}
	return `${m}:${String(s).padStart(2, '0')}`;
}

export function displayElapsedMs(
	timerElapsedMs: number,
	timerPlayingSince: number | null,
	now = Date.now(),
): number {
	if (timerPlayingSince === null) return timerElapsedMs;
	return timerElapsedMs + Math.max(0, now - timerPlayingSince);
}

export function freezeTimer(
	timerElapsedMs: number,
	timerPlayingSince: number | null,
	now = Date.now(),
): { timerElapsedMs: number; timerPlayingSince: null } {
	return {
		timerElapsedMs: displayElapsedMs(timerElapsedMs, timerPlayingSince, now),
		timerPlayingSince: null,
	};
}