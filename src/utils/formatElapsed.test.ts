import { describe, expect, it } from 'vitest';
import {
	displayElapsedMs,
	formatElapsed,
	freezeTimer,
} from '@utils/formatElapsed';

describe('formatElapsed', () => {
	it('formats duration strings', () => {
		expect(formatElapsed(65_000)).toBe('1:05');
		expect(formatElapsed(3_661_000)).toBe('1:01:01');
	});

	it('accumulates and freezes running timer', () => {
		const now = 10_000;
		expect(displayElapsedMs(5000, 8000, now)).toBe(7000);
		const frozen = freezeTimer(5000, 8000, now);
		expect(frozen.timerElapsedMs).toBe(7000);
		expect(frozen.timerPlayingSince).toBeNull();
	});
});