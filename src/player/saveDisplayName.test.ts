import { describe, expect, it } from 'vitest';
import { isDisplayNameUnchanged } from '@/player/saveDisplayName';

describe('isDisplayNameUnchanged', () => {
	it('treats normalized spacing as unchanged', () => {
		expect(isDisplayNameUnchanged('  Ada   Lovelace ', 'Ada Lovelace')).toBe(
			true,
		);
	});

	it('detects real changes', () => {
		expect(isDisplayNameUnchanged('Ada', 'Bob')).toBe(false);
	});
});