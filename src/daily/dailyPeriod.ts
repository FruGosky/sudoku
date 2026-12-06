/** Daily window resets at 01:00 Europe/Warsaw. */
export const DAILY_RESET_TIMEZONE = 'Europe/Warsaw';
export const DAILY_RESET_HOUR = 1;

type WarsawParts = {
	year: string;
	month: string;
	day: string;
	hour: number;
};

function warsawParts(date: Date): WarsawParts {
	const parts = new Intl.DateTimeFormat('en-US', {
		timeZone: DAILY_RESET_TIMEZONE,
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
		hour: '2-digit',
		hour12: false,
	}).formatToParts(date);

	const pick = (type: string) =>
		parts.find((p) => p.type === type)?.value ?? '0';

	let hour = parseInt(pick('hour'), 10);
	if (hour === 24) hour = 0;

	return {
		year: pick('year'),
		month: pick('month'),
		day: pick('day'),
		hour,
	};
}

export function formatDailyId(year: string, month: string, day: string): string {
	return `${year}-${month}-${day}`;
}

/** Calendar id for the active daily period (YYYY-MM-DD, Warsaw). */
export function shiftDailyId(dailyId: string, dayDelta: number): string {
	const [y, m, d] = dailyId.split('-').map((x) => parseInt(x, 10));
	const anchor = new Date(Date.UTC(y, m - 1, d + dayDelta, 12, 0, 0));
	const parts = warsawParts(anchor);
	return formatDailyId(parts.year, parts.month, parts.day);
}

export function getCurrentDailyId(now: Date = new Date()): string {
	const parts = warsawParts(now);
	const calendar = formatDailyId(parts.year, parts.month, parts.day);
	if (parts.hour < DAILY_RESET_HOUR) {
		return shiftDailyId(calendar, -1);
	}
	return calendar;
}

function warsawOffsetMs(at: Date): number {
	const parts = new Intl.DateTimeFormat('en-US', {
		timeZone: DAILY_RESET_TIMEZONE,
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
		hour: '2-digit',
		minute: '2-digit',
		second: '2-digit',
		hour12: false,
	}).formatToParts(at);
	const pick = (type: string) =>
		parseInt(parts.find((p) => p.type === type)?.value ?? '0', 10);
	let hour = pick('hour');
	if (hour === 24) hour = 0;
	const asUtc = Date.UTC(
		pick('year'),
		pick('month') - 1,
		pick('day'),
		hour,
		pick('minute'),
		pick('second'),
	);
	return asUtc - at.getTime();
}

function wallTimeToUtcMs(
	year: number,
	month: number,
	day: number,
	hour: number,
	minute: number,
): number {
	const guess = Date.UTC(year, month - 1, day, hour, minute, 0);
	let utc = guess;
	for (let i = 0; i < 3; i++) {
		const offset = warsawOffsetMs(new Date(utc));
		utc = guess - offset;
	}
	return utc;
}

/** Milliseconds until the next daily reset (01:00 Warsaw). */
export function msUntilDailyReset(now: Date = new Date()): number {
	const dailyId = getCurrentDailyId(now);
	const nextId = shiftDailyId(dailyId, 1);
	const [y, m, d] = nextId.split('-').map((x) => parseInt(x, 10));
	const resetAt = wallTimeToUtcMs(y, m, d, DAILY_RESET_HOUR, 0);
	return Math.max(0, resetAt - now.getTime());
}