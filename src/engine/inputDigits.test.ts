import { describe, expect, it } from 'vitest';
import { digitFromKeyboardEvent } from '@engine/inputDigits';

describe('digitFromKeyboardEvent', () => {
	it('reads top-row digits', () => {
		expect(
			digitFromKeyboardEvent(new KeyboardEvent('keydown', { key: '5' })),
		).toBe(5);
	});

	it('reads numpad digits via key or code', () => {
		expect(
			digitFromKeyboardEvent(
				new KeyboardEvent('keydown', { key: '9', code: 'Numpad9' }),
			),
		).toBe(9);
		expect(
			digitFromKeyboardEvent(
				new KeyboardEvent('keydown', { key: 'Unidentified', code: 'Numpad3' }),
			),
		).toBe(3);
	});

	it('ignores non-digit keys', () => {
		expect(
			digitFromKeyboardEvent(new KeyboardEvent('keydown', { key: 'a' })),
		).toBeNull();
	});
});