function pluralize(count: number, unit: string): string {
	return count === 1 ? `${count} ${unit}` : `${count} ${unit}s`;
}

/** Relative join time for admin user lists. */
export function formatTimeAgo(isoDate: string, nowMs = Date.now()): string {
	const then = Date.parse(isoDate);
	if (Number.isNaN(then)) return '—';

	const diffSec = Math.max(0, Math.floor((nowMs - then) / 1000));
	if (diffSec < 45) return 'Just now';

	const minutes = Math.floor(diffSec / 60);
	if (minutes < 60) return `${pluralize(minutes, 'minute')} ago`;

	const hours = Math.floor(diffSec / 3600);
	if (hours < 24) return `${pluralize(hours, 'hour')} ago`;

	const days = Math.floor(diffSec / 86400);
	return `${pluralize(days, 'day')} ago`;
}