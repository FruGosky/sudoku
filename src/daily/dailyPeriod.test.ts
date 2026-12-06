import { describe, expect, it } from 'vitest';
import {
	getCurrentDailyId,
	msUntilDailyReset,
	shiftDailyId,
} from '@/daily/dailyPeriod';

describe('daily period (Europe/Warsaw, reset 01:00)', () => {
	it('uses previous calendar day before 01:00 Warsaw', () => {
		const beforeReset = new Date('2025-12-06T00:30:00+01:00');
		expect(getCurrentDailyId(beforeReset)).toBe('2025-12-05');
	});

	it('uses same calendar day from 01:00 Warsaw', () => {
		const afterReset = new Date('2025-12-06T01:15:00+01:00');
		expect(getCurrentDailyId(afterReset)).toBe('2025-12-06');
	});

	it('shifts daily ids by whole days', () => {
		expect(shiftDailyId('2025-12-06', 1)).toBe('2025-12-07');
		expect(shiftDailyId('2025-12-06', -1)).toBe('2025-12-05');
	});

	it('counts down to a future reset', () => {
		const noon = new Date('2025-12-06T12:00:00+01:00');
		const ms = msUntilDailyReset(noon);
		expect(ms).toBeGreaterThan(0);
		expect(ms).toBeLessThanOrEqual(13 * 60 * 60 * 1000);
	});
});