import { describe, expect, it } from 'vitest';
import { formatTimeAgo } from '@utils/formatTimeAgo';

const NOW = Date.parse('2026-01-15T12:00:00.000Z');

describe('formatTimeAgo', () => {
	it('steps through units', () => {
		expect(formatTimeAgo('2026-01-15T11:59:30.000Z', NOW)).toBe('Just now');
		expect(formatTimeAgo('2026-01-15T11:58:00.000Z', NOW)).toBe('2 minutes ago');
		expect(formatTimeAgo('2026-01-15T10:00:00.000Z', NOW)).toBe('2 hours ago');
		expect(formatTimeAgo('2026-01-13T12:00:00.000Z', NOW)).toBe('2 days ago');
	});
});